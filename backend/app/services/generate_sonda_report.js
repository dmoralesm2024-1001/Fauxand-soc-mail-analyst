/**
 * GuardSEO — Generador de Reporte SONDA
 * Genera un .docx fiel al diseño de la plantilla SONDA de análisis de correo.
 *
 * Uso: node generate_sonda_report.js <data.json> <output.docx>
 */

const fs   = require('fs')
const path = require('path')
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, AlignmentType, WidthType, BorderStyle, ShadingType,
  VerticalAlign, PageNumber, Header, Footer,
} = require('docx')

// ── Colores SONDA ─────────────────────────────────────────────────────────────
const C = {
  azul_oscuro:  '0A1A3B',   // header background
  azul_medio:   '1B3A8C',   // section titles
  azul_claro:   'E8F0FB',   // section backgrounds
  rojo:         'D32F2F',   // MALICIOSO / CRÍTICO
  naranja:      'E65100',   // SOSPECHOSO / ALTO
  amarillo:     'F57F17',   // MEDIO
  verde:        '2E7D32',   // LIMPIO / BAJO
  gris_header:  'F5F5F5',   // table header rows
  gris_border:  'CCCCCC',   // borders
  blanco:       'FFFFFF',
  texto_body:   '212121',
  texto_muted:  '757575',
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const b = (style = BorderStyle.SINGLE, sz = 1, color = C.gris_border) =>
  ({ style, size: sz, color })

const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }

function cell(children, opts = {}) {
  const {
    fill = C.blanco, bold = false, size = 18, color = C.texto_body,
    align = AlignmentType.LEFT, vAlign = VerticalAlign.CENTER,
    colSpan, rowSpan, borders, margins, width,
  } = opts

  const cellChildren = Array.isArray(children) ? children : [
    new Paragraph({
      alignment: align,
      children: [new TextRun({
        text: String(children ?? ''),
        bold,
        size,
        color,
        font: 'Arial',
      })],
    }),
  ]

  return new TableCell({
    children: cellChildren,
    shading: { fill, type: ShadingType.CLEAR },
    verticalAlign: vAlign,
    columnSpan: colSpan,
    rowSpan,
    margins: margins ?? { top: 80, bottom: 80, left: 120, right: 120 },
    width: width ? { size: width, type: WidthType.DXA } : undefined,
    borders: borders ?? {
      top:    b(), bottom: b(), left: b(), right: b(),
    },
  })
}

function txt(text, opts = {}) {
  const { bold = false, size = 18, color = C.texto_body, italic = false } = opts
  return new TextRun({ text: String(text ?? ''), bold, size, color, font: 'Arial', italic })
}

function sectionTitle(number, label) {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    children: [
      new TextRun({
        text: `${number}. ${label.toUpperCase()}`,
        bold: true, size: 20, color: C.azul_medio, font: 'Arial',
      }),
    ],
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: C.azul_medio, space: 2 },
    },
  })
}

function severityColor(sev) {
  const s = (sev || '').toLowerCase()
  if (s === 'critical' || s === 'crítico')  return C.rojo
  if (s === 'high'     || s === 'alto')     return C.naranja
  if (s === 'medium'   || s === 'medio')    return C.amarillo
  return C.verde
}

function verdictColor(type) {
  const t = (type || '').toLowerCase()
  if (t.includes('malware') || t.includes('phishing') || t.includes('ransomware')) return C.rojo
  if (t.includes('spam'))     return C.naranja
  return C.verde
}

function scoreColor(score) {
  if (score >= 70) return C.rojo
  if (score >= 40) return C.naranja
  return C.verde
}

function safeList(v) {
  if (!v) return []
  return Array.isArray(v) ? v.filter(Boolean) : [String(v)]
}

function safe(v, fallback = '—') {
  if (!v) return fallback
  return String(v).trim() || fallback
}

// ── Generador principal ───────────────────────────────────────────────────────
async function generate(data, logoPath, outputPath) {
  const W = 9360  // content width DXA (A4 1" margins)

  const score = Math.round(data.threat_score || 0)
  const threatType  = safe(data.threat_type, 'DESCONOCIDO').toUpperCase()
  const threatSubtype = safe(data.threat_subtype, '')
  const vColor      = verdictColor(threatType)
  const sColor      = scoreColor(score)
  const reportDate  = safe(data.report_date, new Date().toLocaleDateString('es-CO'))
  const analyst     = safe(data.analyzed_by, 'Fauxand SOC')
  const spf   = safe(data.spf_result, 'N/A').toUpperCase()
  const dkim  = safe(data.dkim_result, 'N/A').toUpperCase()
  const dmarc = safe(data.dmarc_result, 'N/A').toUpperCase()
  const headerAn = data.header_analysis || {}

  const attachments = safeList(data.attachments_info)
  const urls        = safeList(data.urls).slice(0, 6)
  const ips         = safeList(data.source_ips).slice(0, 5)
  const domains     = safeList(data.domains).slice(0, 5)

  const sha256List  = attachments.filter(a => a.sha256).map(a => a.sha256)
  const sha1List    = attachments.filter(a => a.sha1).map(a => a.sha1)
  const md5List     = attachments.filter(a => a.md5).map(a => a.md5)
  const fileHash    = safe(data.file_hash, '')
  const fullSha256  = fileHash ? [`[Email] ${fileHash}`, ...sha256List] : sha256List

  const recs = safeList(data.recommendations).length > 0
    ? safeList(data.recommendations)
    : [
        'Bloquear los indicadores de compromiso en las herramientas de seguridad.',
        'Eliminar el correo de todos los buzones y evitar su propagación.',
        'No hacer clic en enlaces ni proporcionar credenciales.',
        'Reportar el incidente al equipo de seguridad.',
        'Mantener las soluciones de seguridad y filtros de correo actualizados.',
      ]

  // Resumen ejecutivo
  const aiSummary = data.case_study?.ai_executive_summary || ''
  const builtSummary = data.summary || data.verdict_reason || ''
  const execSummary = aiSummary || builtSummary || 'El correo fue analizado por el motor GuardSEO. Revisar los hallazgos detallados a continuación.'

  // Veredicto textual
  const verdictLabel = (() => {
    const t = (threatType || '').toLowerCase()
    if (t.includes('malware') || t.includes('phishing') || t.includes('ransomware')) return 'MALICIOSO'
    if (t.includes('spam')) return 'SOSPECHOSO'
    return 'LIMPIO'
  })()

  // Nivel de riesgo
  const riskLabel = score >= 70 ? 'ALTO' : score >= 40 ? 'MEDIO' : 'BAJO'
  const riskColor = scoreColor(score)

  // Logo SONDA
  let logoRun = null
  if (fs.existsSync(logoPath)) {
    const logoData = fs.readFileSync(logoPath)
    logoRun = new ImageRun({
      data: logoData, type: 'png',
      transformation: { width: 110, height: 38 },
    })
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 0: Encabezado
  // ─────────────────────────────────────────────────────────────────────────────
  const headerTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [2400, 4500, 2460],
    borders: {
      top: noBorder, bottom: noBorder, left: noBorder, right: noBorder,
      insideH: noBorder, insideV: noBorder,
    },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          // Logo + tagline
          new TableCell({
            shading: { fill: C.azul_oscuro, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 200, right: 100 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: logoRun
                  ? [logoRun]
                  : [new TextRun({ text: 'SONDA', bold: true, size: 40, color: C.blanco, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ text: 'make it easy', italic: true, size: 16, color: 'AACCEE', font: 'Arial' })],
              }),
            ],
          }),
          // Título
          new TableCell({
            shading: { fill: C.azul_oscuro, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 200, right: 200 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'REPORTE DE ANÁLISIS', bold: true, size: 32, color: C.blanco, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'DE CORREO SOSPECHOSO', bold: true, size: 32, color: C.blanco, font: 'Arial' })],
              }),
            ],
          }),
          // Fecha
          new TableCell({
            shading: { fill: C.azul_oscuro, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '📅  Fecha de Reporte', size: 16, color: 'AACCEE', font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: reportDate, bold: true, size: 18, color: C.blanco, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'Zona Horaria: GMT-5', size: 15, color: 'AACCEE', font: 'Arial' })],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 1: Fila de veredicto
  // ─────────────────────────────────────────────────────────────────────────────

  // Score circle (texto con score en circulo aproximado)
  const scoreCircleChildren = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 0 },
      children: [new TextRun({ text: String(score), bold: true, size: 52, color: sColor, font: 'Arial' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [new TextRun({ text: '/ 100', size: 18, color: C.texto_muted, font: 'Arial' })],
    }),
  ]

  // Barra de nivel de riesgo (5 bloques de color)
  const riskBars = [C.rojo, C.rojo, C.naranja, C.naranja, C.gris_border].slice(
    0, score >= 70 ? 5 : score >= 40 ? 3 : 1
  )
  const riskBarsFull = [
    ...(score >= 70 ? [C.rojo, C.rojo, C.naranja, C.naranja, C.gris_border] :
        score >= 40 ? [C.naranja, C.naranja, C.naranja, C.gris_border, C.gris_border] :
                      [C.verde, C.gris_border, C.gris_border, C.gris_border, C.gris_border])
  ]

  const verdictRow = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [2000, 1800, 1800, 1880, 1880],
    rows: [
      new TableRow({
        children: [
          // Veredicto
          new TableCell({
            shading: { fill: vColor, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'VEREDICTO', size: 14, color: 'FFEEEE', font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `⚠ ${verdictLabel}`, bold: true, size: 28, color: C.blanco, font: 'Arial' })],
              }),
            ],
          }),
          // Nivel de riesgo
          new TableCell({
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'NIVEL DE RIESGO', size: 14, color: C.texto_muted, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: riskLabel, bold: true, size: 32, color: riskColor, font: 'Arial' })],
              }),
            ],
          }),
          // Tipo de amenaza
          new TableCell({
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'TIPO DE AMENAZA', size: 14, color: C.texto_muted, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '📨', size: 28, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: threatType, bold: true, size: 20, color: C.azul_medio, font: 'Arial' })],
              }),
              ...(threatSubtype ? [new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: threatSubtype, size: 15, color: C.texto_muted, font: 'Arial', italic: true })],
              })] : []),
            ],
          }),
          // Puntaje
          new TableCell({
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'PUNTAJE DE RIESGO', size: 14, color: C.texto_muted, font: 'Arial' })],
              }),
              ...scoreCircleChildren,
            ],
          }),
          // Analizado por
          new TableCell({
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'ANALIZADO POR', size: 14, color: C.texto_muted, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '✉', size: 28, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: analyst, bold: true, size: 18, color: C.texto_body, font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'Mail Analyst', size: 15, color: C.texto_muted, font: 'Arial' })],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 2: Resumen ejecutivo + Impacto potencial
  // ─────────────────────────────────────────────────────────────────────────────
  const impactLines = (() => {
    const t = (threatType || '').toLowerCase()
    const impacts = []
    if (t.includes('phishing') || t.includes('malware')) impacts.push('👤  Robo de credenciales')
    if (t.includes('malware') || t.includes('ransomware')) impacts.push('💻  Compromiso de cuentas')
    impacts.push('🔓  Acceso no autorizado')
    if (t.includes('phishing') || t.includes('spam')) impacts.push('📢  Propagación interna')
    return impacts.slice(0, 4)
  })()

  const execTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [6200, 3160],
    rows: [
      new TableRow({
        children: [
          // Resumen izquierda
          new TableCell({
            shading: { fill: 'F0F6FF', type: ShadingType.CLEAR },
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            margins: { top: 150, bottom: 150, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: '✦ ', bold: true, size: 20, color: C.azul_medio, font: 'Arial' }),
                  new TextRun({ text: '1. RESUMEN EJECUTIVO', bold: true, size: 20, color: C.azul_medio, font: 'Arial' }),
                  ...(aiSummary ? [new TextRun({ text: '  (GENERADO POR IA)', size: 16, color: C.texto_muted, font: 'Arial', italic: true })] : []),
                ],
                spacing: { after: 100 },
              }),
              new Paragraph({
                children: [new TextRun({ text: execSummary, size: 18, color: C.texto_body, font: 'Arial' })],
                spacing: { after: 100 },
              }),
              new Paragraph({
                shading: { fill: 'D6E8FF', type: ShadingType.CLEAR },
                border: { left: { style: BorderStyle.SINGLE, size: 8, color: C.azul_medio, space: 4 } },
                indent: { left: 100 },
                children: [new TextRun({
                  text: `Acción recomendada: Bloquear los indicadores identificados, eliminar el mensaje y reportar al equipo de seguridad.`,
                  bold: true, size: 17, color: C.azul_medio, font: 'Arial',
                })],
              }),
            ],
          }),
          // Impacto potencial derecha
          new TableCell({
            shading: { fill: 'F8F9FA', type: ShadingType.CLEAR },
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            margins: { top: 150, bottom: 150, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'IMPACTO POTENCIAL', bold: true, size: 18, color: C.azul_medio, font: 'Arial' })],
                spacing: { after: 80 },
                border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: C.azul_medio, space: 2 } },
              }),
              ...impactLines.map(line => new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [new TextRun({ text: line, size: 17, color: C.texto_body, font: 'Arial' })],
              })),
            ],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 3: Información general del correo
  // ─────────────────────────────────────────────────────────────────────────────

  function infoRow(icon, label, value, icon2, label2, value2) {
    return new TableRow({
      children: [
        cell([new Paragraph({ children: [txt(`${icon} `, { size: 18 }), txt(label, { bold: true, size: 18, color: C.azul_medio })] })],
          { borders: { top: noBorder, bottom: b(), left: noBorder, right: noBorder }, width: 900 }),
        cell(safe(value), { borders: { top: noBorder, bottom: b(), left: noBorder, right: noBorder }, width: 3300, size: 17 }),
        cell([new Paragraph({ children: [txt(`${icon2} `, { size: 18 }), txt(label2, { bold: true, size: 18, color: C.azul_medio })] })],
          { borders: { top: noBorder, bottom: b(), left: noBorder, right: noBorder }, width: 900 }),
        cell(safe(value2), { borders: { top: noBorder, bottom: b(), left: noBorder, right: noBorder }, width: 4260, size: 17 }),
      ],
    })
  }

  const infoTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [900, 3300, 900, 4260],
    borders: { top: b(), bottom: b(), left: b(), right: b(), insideH: b(), insideV: b() },
    rows: [
      infoRow('👤', 'Remitente:', data.sender, '✉', 'Asunto:', data.subject),
      infoRow('↩', 'Reply-To:', headerAn.reply_to || data.sender, '📅', 'Fecha:', data.email_date),
      infoRow('📩', 'Para:', data.recipient, '#', 'ID del Mensaje:', headerAn.message_id || data.file_hash),
      ...(data.cc ? [infoRow('📋', 'CC:', data.cc, '', '', '')] : []),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 4 + 5: Autenticación y Hallazgos críticos (lado a lado)
  // ─────────────────────────────────────────────────────────────────────────────

  function authRow(validacion, resultado, detalle) {
    const isPass = resultado.toLowerCase().includes('pass')
    const isFail = resultado.toLowerCase().includes('fail')
    const isMiss = resultado.toLowerCase().includes('miss') || resultado.toLowerCase().includes('none')
    const resColor = isPass ? C.verde : isFail ? C.rojo : C.naranja
    const resIcon  = isPass ? '✅' : isFail ? '❌' : '⚠'
    return new TableRow({
      children: [
        cell(validacion, { size: 17, bold: true }),
        cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [
          txt(`${resIcon} `, { size: 18 }),
          txt(resultado.toUpperCase(), { bold: true, size: 17, color: resColor }),
        ]})], { align: AlignmentType.CENTER }),
        cell(detalle, { size: 16, color: C.texto_muted }),
      ],
    })
  }

  const authTable = new Table({
    width: { size: 4500, type: WidthType.DXA },
    columnWidths: [900, 1000, 2600],
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          cell('VALIDACIÓN', { fill: C.azul_medio, color: C.blanco, bold: true, size: 16 }),
          cell('RESULTADO',  { fill: C.azul_medio, color: C.blanco, bold: true, size: 16, align: AlignmentType.CENTER }),
          cell('DETALLE',    { fill: C.azul_medio, color: C.blanco, bold: true, size: 16 }),
        ],
      }),
      authRow('SPF', spf, spf.includes('FAIL') ? 'La IP del remitente no está autorizada en el SPF.' : `Resultado SPF: ${spf}`),
      authRow('DKIM', dkim, dkim.includes('FAIL') || dkim === 'N/A' ? 'No se encontró firma DKIM.' : `Firma DKIM: ${dkim}`),
      authRow('DMARC', dmarc, dmarc.includes('FAIL') ? 'El dominio no tiene política DMARC.' : `Política DMARC: ${dmarc}`),
      authRow('DMARC Policy', safe(headerAn.dmarc_policy, 'none'), `Política DMARC del dominio: ${safe(headerAn.dmarc_policy, 'none')}`),
      authRow('From Alignment', safe(headerAn.from_alignment, 'N/A'), headerAn.reply_to_mismatch ? 'El dominio From no está alineado.' : 'Alineación verificada.'),
    ],
  })

  // Hallazgos críticos
  const evidence = safeList(data.evidence).slice(0, 5)
  function findingRow(hallazgo, severidad, detalle) {
    const sc = severityColor(severidad)
    return new TableRow({
      children: [
        cell(hallazgo, { size: 17, bold: true }),
        cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [
          new TextRun({ text: severidad.toUpperCase(), bold: true, size: 15, color: C.blanco, font: 'Arial',
            shading: { type: ShadingType.CLEAR, fill: sc } }),
        ]})], {
          fill: sc, align: AlignmentType.CENTER,
          borders: { top: b(), bottom: b(), left: b(), right: b() },
          margins: { top: 60, bottom: 60, left: 80, right: 80 },
        }),
        cell(detalle, { size: 15, color: C.texto_muted }),
      ],
    })
  }

  const findingsRows = evidence.length > 0
    ? evidence.map(ev => findingRow(
        safe(ev.type, 'Hallazgo'),
        safe(ev.severity, 'medium'),
        safe(ev.reason || ev.value, '').slice(0, 80)
      ))
    : [findingRow('Sin hallazgos críticos', 'low', 'No se detectaron indicadores críticos.')]

  const findingsTable = new Table({
    width: { size: 4760, type: WidthType.DXA },
    columnWidths: [1800, 900, 2060],
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          cell('HALLAZGO',  { fill: C.azul_medio, color: C.blanco, bold: true, size: 16 }),
          cell('SEVERIDAD', { fill: C.azul_medio, color: C.blanco, bold: true, size: 16, align: AlignmentType.CENTER }),
          cell('DETALLE',   { fill: C.azul_medio, color: C.blanco, bold: true, size: 16 }),
        ],
      }),
      ...findingsRows,
    ],
  })

  // Tabla contenedora de autenticación + hallazgos
  const authFindingsTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [4500, 4860],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            margins: { top: 0, bottom: 0, left: 0, right: 80 },
            children: [authTable],
          }),
          new TableCell({
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            margins: { top: 0, bottom: 0, left: 80, right: 0 },
            children: [findingsTable],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 6: IOCs
  // ─────────────────────────────────────────────────────────────────────────────

  function iocColumn(icon, label, items) {
    return new TableCell({
      shading: { fill: 'FAFAFA', type: ShadingType.CLEAR },
      borders: { top: b(), bottom: b(), left: b(), right: b() },
      margins: { top: 120, bottom: 120, left: 120, right: 120 },
      children: [
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: `${icon}  ${label}`, bold: true, size: 17, color: C.azul_medio, font: 'Arial' })],
        }),
        ...(items.length > 0
          ? items.map(item => new Paragraph({
              spacing: { before: 40, after: 40 },
              children: [new TextRun({ text: String(item).slice(0, 55), size: 15, color: C.texto_body, font: 'Courier New' })],
            }))
          : [new Paragraph({ children: [new TextRun({ text: 'No se encontraron.', size: 15, color: C.texto_muted, font: 'Arial', italic: true })] })]
        ),
      ],
    })
  }

  const hashes = fullSha256.slice(0, 2).map((h, i) => {
    const label = i === 0 && fileHash ? '[Email]' : `SHA256`
    return `${label}: ${String(h).slice(0, 40)}...`
  })
  if (sha1List[0]) hashes.push(`SHA1: ${sha1List[0].slice(0, 40)}...`)
  if (md5List[0]) hashes.push(`MD5: ${md5List[0].slice(0, 30)}...`)

  const attachmentItems = attachments.length > 0
    ? attachments.map(a => `${a.filename || '?'} [${(a.extension || '?').toUpperCase()}]`)
    : ['No se encontraron adjuntos.']

  const iocsTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [1950, 1800, 1800, 1900, 1910],
    rows: [
      new TableRow({
        children: [
          iocColumn('🔗', 'URLS', urls),
          iocColumn('🌐', 'DIRECCIONES IP', ips),
          iocColumn('🔵', 'DOMINIOS', domains),
          iocColumn('#', 'HASHES', hashes),
          iocColumn('📎', 'ADJUNTOS', attachmentItems),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // SECCIÓN 7 + 8: Resumen técnico + Recomendaciones
  // ─────────────────────────────────────────────────────────────────────────────

  const ipRep = data.ip_reputation || {}
  const firstIp = ips[0] || ''
  const ipData  = ipRep[firstIp] || {}

  function techRow(label, value, highlight = false) {
    return new TableRow({
      children: [
        cell(label, { bold: true, size: 17, color: C.texto_muted, borders: { top: noBorder, bottom: b(BorderStyle.SINGLE, 1, 'EEEEEE'), left: noBorder, right: noBorder } }),
        highlight
          ? new TableCell({
              shading: { fill: value === 'MALICIOSO' ? C.rojo : value.includes('MALA') ? C.naranja : C.verde, type: ShadingType.CLEAR },
              borders: { top: noBorder, bottom: b(BorderStyle.SINGLE, 1, 'EEEEEE'), left: noBorder, right: noBorder },
              margins: { top: 60, bottom: 60, left: 100, right: 100 },
              children: [new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: value, bold: true, size: 16, color: C.blanco, font: 'Arial' })] })],
            })
          : cell(value, { size: 17, color: C.texto_body, borders: { top: noBorder, bottom: b(BorderStyle.SINGLE, 1, 'EEEEEE'), left: noBorder, right: noBorder } }),
      ],
    })
  }

  const abuseScore = ipData.abuse_score || ipData.abuseConfidenceScore || 0
  const abuseLabel = abuseScore > 60 ? `MALA (${abuseScore}%)` : abuseScore > 0 ? `MEDIA (${abuseScore}%)` : 'No reportada'
  const domainVtBad = (data.domain_reputation && Object.values(data.domain_reputation).some(r => r.is_malicious || r.is_known_threat)) ? 'MALICIOSO' : 'Sin reportes'

  const techTable = new Table({
    width: { size: 4400, type: WidthType.DXA },
    columnWidths: [2200, 2200],
    rows: [
      techRow('Servidor de envío (IP):', firstIp || '—'),
      techRow('Reputación IP (AbuseIPDB):', abuseLabel, abuseScore > 60),
      techRow('Reputación Dominio (VirusTotal):', domainVtBad, domainVtBad === 'MALICIOSO'),
      techRow('Protocolo seguro:', spf === 'PASS' ? 'TLS' : 'Sin TLS confirmado'),
      techRow('Resultado antivirus (Adjuntos):', attachments.some(a => (a.virustotal || {}).malicious > 0) ? `DETECTADO (${attachments.find(a => (a.virustotal||{}).malicious > 0)?.virustotal?.malicious} motores)` : 'No aplica',
        attachments.some(a => (a.virustotal || {}).malicious > 0)),
      techRow('Redirects detectadas:', String(urls.length > 1 ? urls.length - 1 : 0)),
      techRow('Links total en el correo:', String(urls.length)),
    ],
  })

  const recsItems = recs.slice(0, 5).map(r => new Paragraph({
    spacing: { before: 80, after: 80 },
    children: [
      new TextRun({ text: '✅  ', size: 18, font: 'Arial' }),
      new TextRun({ text: String(r), size: 17, color: C.texto_body, font: 'Arial' }),
    ],
  }))

  const techRecsTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [4400, 4960],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            margins: { top: 120, bottom: 120, left: 150, right: 150 },
            children: [
              new Paragraph({
                spacing: { after: 80 },
                children: [new TextRun({ text: '6. RESUMEN TÉCNICO', bold: true, size: 18, color: C.azul_medio, font: 'Arial' })],
                border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: C.azul_medio, space: 2 } },
              }),
              techTable,
            ],
          }),
          new TableCell({
            borders: { top: b(), bottom: b(), left: b(), right: b() },
            margins: { top: 120, bottom: 120, left: 150, right: 150 },
            children: [
              new Paragraph({
                spacing: { after: 80 },
                children: [
                  new TextRun({ text: '7. RECOMENDACIONES', bold: true, size: 18, color: C.azul_medio, font: 'Arial' }),
                  ...(aiSummary ? [new TextRun({ text: '  (IA)', size: 14, color: C.texto_muted, font: 'Arial', italic: true })] : []),
                ],
                border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: C.azul_medio, space: 2 } },
              }),
              ...recsItems,
            ],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // FOOTER
  // ─────────────────────────────────────────────────────────────────────────────
  const footerTable = new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [4680, 4680],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: C.azul_oscuro, type: ShadingType.CLEAR },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            margins: { top: 100, bottom: 100, left: 160, right: 160 },
            children: [
              new Paragraph({ children: [new TextRun({ text: 'SONDA', bold: true, size: 22, color: C.blanco, font: 'Arial' })] }),
              new Paragraph({ children: [new TextRun({ text: 'www.sonda.com', size: 16, color: 'AACCEE', font: 'Arial' })] }),
            ],
          }),
          new TableCell({
            shading: { fill: C.azul_oscuro, type: ShadingType.CLEAR },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            margins: { top: 100, bottom: 100, left: 160, right: 160 },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'Cualquier copia impresa del documento, se considera no controlada', size: 14, color: 'AACCEE', font: 'Arial' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'DOCUMENTO PRIVADO — PROPIEDAD DE SONDA DE COLOMBIA S.A.', bold: true, size: 15, color: C.blanco, font: 'Arial' })],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  // ─────────────────────────────────────────────────────────────────────────────
  // ENSAMBLAR DOCUMENTO
  // ─────────────────────────────────────────────────────────────────────────────
  const children = [
    headerTable,
    new Paragraph({ spacing: { before: 80, after: 80 }, children: [] }),
    verdictRow,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    execTable,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    sectionTitle(2, 'Información general del correo'),
    infoTable,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    new Paragraph({ spacing: { before: 0, after: 60 }, children: [
      txt('3. VALIDACIONES DE AUTENTICACIÓN     |     4. HALLAZGOS CRÍTICOS',
        { bold: true, size: 20, color: C.azul_medio }),
    ], border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.azul_medio, space: 2 } } }),
    authFindingsTable,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    sectionTitle(5, 'Indicadores de compromiso (IOCs)'),
    iocsTable,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    techRecsTable,
    new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
    footerTable,
  ]

  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: 'Arial', size: 18 } },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 720, right: 720, bottom: 720, left: 720 },
        },
      },
      children,
    }],
  })

  const buffer = await Packer.toBuffer(doc)
  fs.writeFileSync(outputPath, buffer)
  console.log(`OK:${outputPath}`)
}

// ── Entry point ────────────────────────────────────────────────────────────────
const [,, dataFile, outputFile] = process.argv

if (!dataFile || !outputFile) {
  console.error('Usage: node generate_sonda_report.js <data.json> <output.docx>')
  process.exit(1)
}

const data     = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
const logoPath = path.join(__dirname, '..', 'assets', 'logo_sonda.png')

generate(data, logoPath, outputFile).catch(err => {
  console.error('ERROR:', err.message)
  process.exit(1)
})

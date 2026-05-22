"""
GuardSEO — Generador de Reporte SONDA en Python puro (python-docx).
Replica fielmente el diseño de la plantilla SONDA de análisis de correo sospechoso.
No requiere Node.js ni dependencias externas — python-docx ya está en requirements.txt.
"""

import os
from datetime import datetime
from typing import Any, Dict, List, Optional

from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor


# ── Paleta SONDA ──────────────────────────────────────────────────────────────
class C:
    azul_oscuro  = RGBColor(0x0A, 0x1A, 0x3B)
    azul_medio   = RGBColor(0x1B, 0x3A, 0x8C)
    azul_claro   = RGBColor(0xE8, 0xF0, 0xFB)
    rojo         = RGBColor(0xD3, 0x2F, 0x2F)
    naranja      = RGBColor(0xE6, 0x51, 0x00)
    amarillo     = RGBColor(0xF5, 0x7F, 0x17)
    verde        = RGBColor(0x2E, 0x7D, 0x32)
    gris_claro   = RGBColor(0xF5, 0xF5, 0xF5)
    gris_border  = RGBColor(0xCC, 0xCC, 0xCC)
    blanco       = RGBColor(0xFF, 0xFF, 0xFF)
    texto        = RGBColor(0x21, 0x21, 0x21)
    texto_muted  = RGBColor(0x75, 0x75, 0x75)


# ── Helpers XML ───────────────────────────────────────────────────────────────

def _rgb_hex(color: RGBColor) -> str:
    return f"{color[0]:02X}{color[1]:02X}{color[2]:02X}"


def _set_cell_bg(cell, color: RGBColor):
    """Fija el color de fondo de una celda."""
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd  = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  _rgb_hex(color))
    existing = tcPr.find(qn("w:shd"))
    if existing is not None:
        tcPr.remove(existing)
    tcPr.append(shd)


def _set_cell_border(cell, **sides):
    """Fija bordes de celda. sides = top/bottom/left/right con dict {color, sz, val}"""
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = tcPr.find(qn("w:tcBorders"))
    if tcBorders is None:
        tcBorders = OxmlElement("w:tcBorders")
        tcPr.append(tcBorders)
    for side, opts in sides.items():
        tag = OxmlElement(f"w:{side}")
        tag.set(qn("w:val"),   opts.get("val", "single"))
        tag.set(qn("w:sz"),    str(opts.get("sz", 4)))
        tag.set(qn("w:color"), opts.get("color", "CCCCCC"))
        tag.set(qn("w:space"), "0")
        existing = tcBorders.find(qn(f"w:{side}"))
        if existing is not None:
            tcBorders.remove(existing)
        tcBorders.append(tag)


def _no_border(cell):
    _set_cell_border(cell,
        top    ={"val": "none", "sz": 0, "color": "FFFFFF"},
        bottom ={"val": "none", "sz": 0, "color": "FFFFFF"},
        left   ={"val": "none", "sz": 0, "color": "FFFFFF"},
        right  ={"val": "none", "sz": 0, "color": "FFFFFF"},
    )


def _set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        tag = OxmlElement(f"w:{side}")
        tag.set(qn("w:w"),    str(val))
        tag.set(qn("w:type"), "dxa")
        tcMar.append(tag)
    existing = tcPr.find(qn("w:tcMar"))
    if existing is not None:
        tcPr.remove(existing)
    tcPr.append(tcMar)


def _set_col_widths(table, widths_cm: List[float]):
    """Fija anchos de columna en centímetros."""
    tbl  = table._tbl
    tblGrid = tbl.find(qn("w:tblGrid"))
    if tblGrid is None:
        tblGrid = OxmlElement("w:tblGrid")
        tbl.insert(0, tblGrid)
    else:
        for child in list(tblGrid):
            tblGrid.remove(child)
    for w in widths_cm:
        gc = OxmlElement("w:gridCol")
        gc.set(qn("w:w"), str(int(w * 567)))   # cm → dxa
        tblGrid.append(gc)


def _table_no_border(table):
    tbl  = table._tbl
    tblPr = tbl.find(qn("w:tblPr"))
    if tblPr is None:
        tblPr = OxmlElement("w:tblPr")
        tbl.insert(0, tblPr)
    tblBorders = OxmlElement("w:tblBorders")
    for side in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        tag = OxmlElement(f"w:{side}")
        tag.set(qn("w:val"),   "none")
        tag.set(qn("w:sz"),    "0")
        tag.set(qn("w:color"), "FFFFFF")
        tblBorders.append(tag)
    existing = tblPr.find(qn("w:tblBorders"))
    if existing is not None:
        tblPr.remove(existing)
    tblPr.append(tblBorders)


def _para(cell, text: str, bold=False, size=9, color: RGBColor = None,
          align=WD_ALIGN_PARAGRAPH.LEFT, italic=False, space_before=0, space_after=0):
    """Agrega un párrafo con formato a una celda."""
    if color is None:
        color = C.texto
    p = cell.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after  = Pt(space_after)
    run = p.add_run(str(text or ""))
    run.bold      = bold
    run.italic    = italic
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.name = "Arial"
    return p


def _clear_cell(cell):
    for p in list(cell.paragraphs):
        p._element.getparent().remove(p._element)


def _safe(v, fallback="—"):
    if not v:
        return fallback
    s = str(v).strip()
    return s if s else fallback


def _safe_list(v) -> List[str]:
    if not v:
        return []
    if isinstance(v, list):
        return [str(x) for x in v if x]
    return [str(v)]


def _score_color(score: float) -> RGBColor:
    if score >= 70: return C.rojo
    if score >= 40: return C.naranja
    return C.verde


def _verdict_color(threat_type: str) -> RGBColor:
    t = (threat_type or "").lower()
    if any(x in t for x in ["malware", "phishing", "ransomware"]): return C.rojo
    if "spam" in t: return C.naranja
    return C.verde


def _severity_color(sev: str) -> RGBColor:
    s = (sev or "").lower()
    if s in ("critical", "crítico"):    return C.rojo
    if s in ("high", "alto"):           return C.naranja
    if s in ("medium", "medio"):        return C.amarillo
    return C.verde


# ── Generador principal ───────────────────────────────────────────────────────

def build_sonda_report(analysis_data: Dict[str, Any]) -> bytes:
    """
    Genera el DOCX con el diseño SONDA y retorna los bytes del archivo.
    Compatible con python-docx >= 1.1.
    """
    doc = Document()

    # Márgenes de página
    for section in doc.sections:
        section.top_margin    = Cm(1.5)
        section.bottom_margin = Cm(1.5)
        section.left_margin   = Cm(1.5)
        section.right_margin  = Cm(1.5)
        section.page_width    = Cm(21.0)
        section.page_height   = Cm(29.7)

    # Fuente por defecto
    doc.styles["Normal"].font.name = "Arial"
    doc.styles["Normal"].font.size = Pt(9)

    # ── Datos ─────────────────────────────────────────────────────────────────
    d            = analysis_data
    score        = float(d.get("threat_score") or 0)
    threat_type  = str(d.get("threat_type") or "DESCONOCIDO").upper()
    threat_sub   = _safe(d.get("threat_subtype"), "")
    report_date  = _safe(d.get("report_date"), datetime.now().strftime("%d/%m/%Y %H:%M"))
    analyst      = _safe(d.get("analyzed_by"), "Fauxand SOC")
    spf          = _safe(d.get("spf_result"), "N/A").upper()
    dkim         = _safe(d.get("dkim_result"), "N/A").upper()
    dmarc        = _safe(d.get("dmarc_result"), "N/A").upper()
    header_an    = d.get("header_analysis") or {}
    attachments  = _safe_list(d.get("attachments_info"))
    urls         = _safe_list(d.get("urls"))[:6]
    ips          = _safe_list(d.get("source_ips"))[:5]
    domains      = _safe_list(d.get("domains"))[:5]
    recs         = _safe_list(d.get("recommendations")) or [
        "Bloquear los indicadores de compromiso en las herramientas de seguridad.",
        "Eliminar el correo de todos los buzones y evitar su propagación.",
        "No hacer clic en enlaces ni proporcionar credenciales.",
        "Reportar el incidente al equipo de seguridad.",
        "Mantener las soluciones de seguridad y filtros de correo actualizados.",
    ]
    exec_summary = (
        (d.get("case_study") or {}).get("ai_executive_summary")
        or _safe(d.get("verdict_reason"), "")
        or "El correo fue analizado por el motor GuardSEO. Revisar los hallazgos."
    )
    is_ai_summary = bool((d.get("case_study") or {}).get("ai_executive_summary"))

    file_hash   = _safe(d.get("file_hash"), "")
    sha256_list = [a.get("sha256", "") for a in (d.get("attachments_info") or [])
                   if isinstance(a, dict) and a.get("sha256")]
    sha1_list   = [a.get("sha1", "") for a in (d.get("attachments_info") or [])
                   if isinstance(a, dict) and a.get("sha1")]
    md5_list    = [a.get("md5", "") for a in (d.get("attachments_info") or [])
                   if isinstance(a, dict) and a.get("md5")]
    full_sha256 = ([f"[Email] {file_hash[:48]}..."] if file_hash else []) + \
                  [f"{h[:48]}..." for h in sha256_list]
    hash_lines  = full_sha256[:2] + \
                  ([f"SHA1: {sha1_list[0][:40]}..."] if sha1_list else []) + \
                  ([f"MD5:  {md5_list[0][:32]}..."]  if md5_list  else [])

    verdict_label = ("MALICIOSO" if any(x in threat_type.lower()
                      for x in ["malware","phishing","ransomware"])
                     else "SOSPECHOSO" if "spam" in threat_type.lower()
                     else "LIMPIO")
    risk_label  = "ALTO" if score >= 70 else "MEDIO" if score >= 40 else "BAJO"
    v_color     = _verdict_color(threat_type)
    s_color     = _score_color(score)

    logo_path   = os.path.join(os.path.dirname(__file__), "..", "assets", "logo_sonda.png")

    # ── SECCIÓN 0: ENCABEZADO ─────────────────────────────────────────────────
    tbl = doc.add_table(rows=1, cols=3)
    _table_no_border(tbl)
    _set_col_widths(tbl, [4.5, 8.5, 5.0])
    row = tbl.rows[0]

    # Celda logo
    c0 = row.cells[0]
    _set_cell_bg(c0, C.azul_oscuro)
    _clear_cell(c0)
    _set_cell_margins(c0, 120, 120, 200, 100)
    if os.path.exists(logo_path):
        try:
            p_logo = c0.add_paragraph()
            p_logo.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = p_logo.add_run()
            run.add_picture(logo_path, width=Cm(3.8))
        except Exception:
            _para(c0, "SONDA", bold=True, size=18, color=C.blanco)
    else:
        _para(c0, "SONDA", bold=True, size=18, color=C.blanco)
    _para(c0, "make it easy", italic=True, size=8, color=RGBColor(0xAA, 0xCC, 0xEE))

    # Celda título
    c1 = row.cells[1]
    _set_cell_bg(c1, C.azul_oscuro)
    _clear_cell(c1)
    _set_cell_margins(c1, 140, 140, 200, 200)
    c1.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(c1, "REPORTE DE ANÁLISIS", bold=True, size=17,
          color=C.blanco, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(c1, "DE CORREO SOSPECHOSO", bold=True, size=17,
          color=C.blanco, align=WD_ALIGN_PARAGRAPH.CENTER)

    # Celda fecha
    c2 = row.cells[2]
    _set_cell_bg(c2, C.azul_oscuro)
    _clear_cell(c2)
    _set_cell_margins(c2, 120, 120, 120, 120)
    c2.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(c2, "📅  Fecha de Reporte", size=8,
          color=RGBColor(0xAA, 0xCC, 0xEE), align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(c2, report_date, bold=True, size=10,
          color=C.blanco, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(c2, "Zona Horaria: GMT-5", size=7,
          color=RGBColor(0xAA, 0xCC, 0xEE), align=WD_ALIGN_PARAGRAPH.CENTER)

    doc.add_paragraph()

    # ── SECCIÓN 1: FILA DE VEREDICTO ─────────────────────────────────────────
    tbl2 = doc.add_table(rows=1, cols=5)
    _set_col_widths(tbl2, [3.8, 3.5, 3.5, 3.5, 3.7])
    row2 = tbl2.rows[0]

    # Veredicto
    cv = row2.cells[0]
    _set_cell_bg(cv, v_color)
    _clear_cell(cv)
    _set_cell_margins(cv, 100, 100, 100, 100)
    cv.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(cv, "VEREDICTO", size=7,
          color=RGBColor(0xFF, 0xEE, 0xEE), align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(cv, f"⚠  {verdict_label}", bold=True, size=14,
          color=C.blanco, align=WD_ALIGN_PARAGRAPH.CENTER)

    # Nivel de riesgo
    cr = row2.cells[1]
    _clear_cell(cr)
    _set_cell_margins(cr, 100, 100, 100, 100)
    cr.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(cr, "NIVEL DE RIESGO", size=7,
          color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(cr, risk_label, bold=True, size=18,
          color=s_color, align=WD_ALIGN_PARAGRAPH.CENTER)

    # Tipo de amenaza
    ct = row2.cells[2]
    _clear_cell(ct)
    _set_cell_margins(ct, 100, 100, 100, 100)
    ct.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(ct, "TIPO DE AMENAZA", size=7,
          color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(ct, "📨", size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(ct, threat_type, bold=True, size=11,
          color=C.azul_medio, align=WD_ALIGN_PARAGRAPH.CENTER)
    if threat_sub:
        _para(ct, threat_sub, size=7, italic=True,
              color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)

    # Puntaje — círculo aproximado con texto grande
    cs = row2.cells[3]
    _clear_cell(cs)
    _set_cell_margins(cs, 80, 80, 100, 100)
    cs.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(cs, "PUNTAJE DE RIESGO", size=7,
          color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)
    # Círculo: usamos un carácter de círculo + score grande dentro
    p_score = cs.add_paragraph()
    p_score.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_score = p_score.add_run(f"{int(score)}")
    run_score.bold = True
    run_score.font.size = Pt(26)
    run_score.font.color.rgb = s_color
    run_score.font.name = "Arial"
    p_sub = cs.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = p_sub.add_run("/ 100")
    r2.font.size = Pt(8)
    r2.font.color.rgb = C.texto_muted
    r2.font.name = "Arial"

    # Analizado por
    ca = row2.cells[4]
    _clear_cell(ca)
    _set_cell_margins(ca, 100, 100, 100, 100)
    ca.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(ca, "ANALIZADO POR", size=7,
          color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(ca, "✉", size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(ca, analyst, bold=True, size=9,
          color=C.texto, align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(ca, "Mail Analyst", size=7,
          color=C.texto_muted, align=WD_ALIGN_PARAGRAPH.CENTER)

    for cell in row2.cells:
        _set_cell_border(cell,
            top={"val":"single","sz":4,"color":"CCCCCC"},
            bottom={"val":"single","sz":4,"color":"CCCCCC"},
            left={"val":"single","sz":4,"color":"CCCCCC"},
            right={"val":"single","sz":4,"color":"CCCCCC"},
        )

    doc.add_paragraph()

    # ── SECCIÓN 2: RESUMEN EJECUTIVO + IMPACTO ────────────────────────────────
    _section_title(doc, "1. RESUMEN EJECUTIVO" +
                   ("  (GENERADO POR IA)" if is_ai_summary else ""))

    tbl3 = doc.add_table(rows=1, cols=2)
    _table_no_border(tbl3)
    _set_col_widths(tbl3, [12.0, 6.0])
    r3 = tbl3.rows[0]

    cl = r3.cells[0]
    _set_cell_bg(cl, RGBColor(0xF0, 0xF6, 0xFF))
    _clear_cell(cl)
    _set_cell_margins(cl, 140, 140, 180, 180)
    _para(cl, exec_summary, size=9, color=C.texto, space_after=4)
    _para(cl,
          "Acción recomendada: Bloquear los indicadores identificados, eliminar el "
          "mensaje y reportar al equipo de seguridad.",
          bold=True, size=8, color=C.azul_medio)

    cr2 = r3.cells[1]
    _set_cell_bg(cr2, RGBColor(0xF8, 0xF9, 0xFA))
    _clear_cell(cr2)
    _set_cell_margins(cr2, 140, 140, 160, 160)
    _para(cr2, "IMPACTO POTENCIAL", bold=True, size=9, color=C.azul_medio, space_after=4)

    t = threat_type.lower()
    impacts = []
    if "phishing" in t or "malware" in t: impacts.append("👤  Robo de credenciales")
    if "malware" in t or "ransomware" in t: impacts.append("💻  Compromiso de cuentas")
    impacts.append("🔓  Acceso no autorizado")
    if "phishing" in t or "spam" in t: impacts.append("📢  Propagación interna")
    for imp in impacts[:4]:
        _para(cr2, imp, size=8, color=C.texto, space_before=2, space_after=2)

    doc.add_paragraph()

    # ── SECCIÓN 3: INFORMACIÓN GENERAL ───────────────────────────────────────
    _section_title(doc, "2. INFORMACIÓN GENERAL DEL CORREO")

    tbl4 = doc.add_table(rows=4, cols=4)
    _set_col_widths(tbl4, [2.0, 6.5, 2.0, 7.5])
    info_rows = [
        ("👤", "Remitente:",    d.get("sender"),     "✉",  "Asunto:",        d.get("subject")),
        ("↩",  "Reply-To:",    header_an.get("reply_to") or d.get("sender"),
                                                     "📅", "Fecha:",         d.get("email_date")),
        ("📩", "Para:",         d.get("recipient"),  "#",  "ID del Mensaje:", header_an.get("message_id") or d.get("file_hash")),
        ("📋", "CC:",           d.get("cc") or "—",  "",   "",               ""),
    ]
    for i, (ic1, lb1, v1, ic2, lb2, v2) in enumerate(info_rows):
        r = tbl4.rows[i]
        _clear_cell(r.cells[0])
        _clear_cell(r.cells[1])
        _clear_cell(r.cells[2])
        _clear_cell(r.cells[3])
        _set_cell_margins(r.cells[0], 60,60,80,60)
        _set_cell_margins(r.cells[1], 60,60,60,60)
        _set_cell_margins(r.cells[2], 60,60,80,60)
        _set_cell_margins(r.cells[3], 60,60,60,60)
        p0 = r.cells[0].add_paragraph()
        p0.add_run(f"{ic1} ").font.size = Pt(9)
        r0 = p0.add_run(lb1)
        r0.bold = True; r0.font.size = Pt(9); r0.font.color.rgb = C.azul_medio
        _para(r.cells[1], _safe(v1), size=8, color=C.texto)
        if lb2:
            p2 = r.cells[2].add_paragraph()
            p2.add_run(f"{ic2} ").font.size = Pt(9)
            r2 = p2.add_run(lb2)
            r2.bold = True; r2.font.size = Pt(9); r2.font.color.rgb = C.azul_medio
            _para(r.cells[3], _safe(v2), size=8, color=C.texto)
        for c in r.cells:
            _set_cell_border(c,
                bottom={"val":"single","sz":2,"color":"DDDDDD"},
                top={"val":"none","sz":0,"color":"FFFFFF"},
                left={"val":"none","sz":0,"color":"FFFFFF"},
                right={"val":"none","sz":0,"color":"FFFFFF"},
            )

    doc.add_paragraph()

    # ── SECCIONES 4 + 5: AUTENTICACIÓN Y HALLAZGOS (lado a lado) ─────────────
    _section_title(doc, "3. VALIDACIONES DE AUTENTICACIÓN    |    4. HALLAZGOS CRÍTICOS")

    tbl5 = doc.add_table(rows=1, cols=2)
    _table_no_border(tbl5)
    _set_col_widths(tbl5, [9.0, 9.0])
    r5 = tbl5.rows[0]

    # Auth table
    auth_tbl = _nested_table(r5.cells[0], doc, rows=6, cols=3,
                              widths=[2.0, 2.2, 4.8])
    _header_row(auth_tbl.rows[0], ["VALIDACIÓN", "RESULTADO", "DETALLE"])

    auth_rows = [
        ("SPF",            spf,   "IP del remitente no autorizada." if "FAIL" in spf else f"SPF: {spf}"),
        ("DKIM",           dkim,  "No se encontró firma DKIM."      if dkim in ("FAIL","N/A","NONE") else f"DKIM: {dkim}"),
        ("DMARC",          dmarc, "Sin política DMARC."             if "FAIL" in dmarc else f"DMARC: {dmarc}"),
        ("DMARC Policy",   _safe(header_an.get("dmarc_policy"), "none"), f"Política: {_safe(header_an.get('dmarc_policy'),'none')}"),
        ("From Alignment", _safe(header_an.get("from_alignment"), "N/A"),
         "Dominio From no alineado." if header_an.get("reply_to_mismatch") else "Alineación OK."),
    ]
    for i, (val, res, det) in enumerate(auth_rows, 1):
        if i >= len(auth_tbl.rows):
            break
        row_a = auth_tbl.rows[i]
        _clear_cell(row_a.cells[0]); _clear_cell(row_a.cells[1]); _clear_cell(row_a.cells[2])
        _set_cell_margins(row_a.cells[0], 50,50,80,60)
        _set_cell_margins(row_a.cells[1], 50,50,60,60)
        _set_cell_margins(row_a.cells[2], 50,50,60,60)
        _para(row_a.cells[0], val, bold=True, size=8, color=C.texto)
        is_pass = "PASS" in res
        is_fail = "FAIL" in res or res in ("N/A", "NONE")
        res_color = C.verde if is_pass else (C.rojo if is_fail else C.naranja)
        res_icon  = "✅ " if is_pass else ("❌ " if is_fail else "⚠ ")
        p_res = row_a.cells[1].add_paragraph()
        p_res.alignment = WD_ALIGN_PARAGRAPH.CENTER
        rr = p_res.add_run(f"{res_icon}{res}")
        rr.bold = True; rr.font.size = Pt(8); rr.font.color.rgb = res_color
        _para(row_a.cells[2], det, size=7, color=C.texto_muted)
        for cc in row_a.cells:
            _set_cell_border(cc,
                bottom={"val":"single","sz":2,"color":"EEEEEE"},
                top={"val":"none","sz":0,"color":"FFFFFF"},
                left={"val":"none","sz":0,"color":"FFFFFF"},
                right={"val":"none","sz":0,"color":"FFFFFF"},
            )

    # Findings table
    evidence = _safe_list(d.get("evidence"))[:5]
    n_rows = max(len(evidence) + 1, 3)
    find_tbl = _nested_table(r5.cells[1], doc, rows=n_rows, cols=3,
                              widths=[3.5, 1.8, 3.7])
    _header_row(find_tbl.rows[0], ["HALLAZGO", "SEVERIDAD", "DETALLE"])

    if not evidence:
        evidence = [{"type": "Sin hallazgos", "severity": "low",
                     "reason": "No se detectaron indicadores críticos."}]
    for i, ev in enumerate(evidence[:n_rows-1], 1):
        if i >= len(find_tbl.rows):
            break
        rf = find_tbl.rows[i]
        _clear_cell(rf.cells[0]); _clear_cell(rf.cells[1]); _clear_cell(rf.cells[2])
        _set_cell_margins(rf.cells[0], 50,50,80,60)
        _set_cell_margins(rf.cells[1], 50,50,60,60)
        _set_cell_margins(rf.cells[2], 50,50,60,60)
        ev_type = ev.get("type") if isinstance(ev, dict) else str(ev)
        ev_sev  = ev.get("severity", "low") if isinstance(ev, dict) else "low"
        ev_det  = (ev.get("reason") or ev.get("value") or "") if isinstance(ev, dict) else ""
        _para(rf.cells[0], _safe(ev_type), bold=True, size=8, color=C.texto)
        sev_c = _severity_color(ev_sev)
        _set_cell_bg(rf.cells[1], sev_c)
        p_sev = rf.cells[1].add_paragraph()
        p_sev.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_sev = p_sev.add_run(ev_sev.upper()[:6])
        r_sev.bold = True; r_sev.font.size = Pt(7); r_sev.font.color.rgb = C.blanco
        _para(rf.cells[2], str(ev_det)[:80], size=7, color=C.texto_muted)

    doc.add_paragraph()

    # ── SECCIÓN 6: IOCs ───────────────────────────────────────────────────────
    _section_title(doc, "5. INDICADORES DE COMPROMISO (IOCs)")

    tbl6 = doc.add_table(rows=1, cols=5)
    _set_col_widths(tbl6, [3.8, 3.6, 3.6, 3.6, 3.4])
    r6 = tbl6.rows[0]

    attach_items = ([f"{a.get('filename','?')} [{(a.get('extension') or '?').upper()}]"
                     for a in (d.get("attachments_info") or [])
                     if isinstance(a, dict)]
                    or ["Sin adjuntos."])

    ioc_cols = [
        ("🔗  URLS",           urls),
        ("🌐  DIRECCIONES IP", ips),
        ("🔵  DOMINIOS",       domains),
        ("#   HASHES",         hash_lines),
        ("📎  ADJUNTOS",       attach_items),
    ]
    for i, (label, items) in enumerate(ioc_cols):
        c = r6.cells[i]
        _set_cell_bg(c, RGBColor(0xFA, 0xFA, 0xFA))
        _clear_cell(c)
        _set_cell_margins(c, 100,100,100,100)
        _set_cell_border(c,
            top={"val":"single","sz":4,"color":"CCCCCC"},
            bottom={"val":"single","sz":4,"color":"CCCCCC"},
            left={"val":"single","sz":4,"color":"CCCCCC"},
            right={"val":"single","sz":4,"color":"CCCCCC"},
        )
        _para(c, label, bold=True, size=8, color=C.azul_medio, space_after=3)
        for item in (items or ["—"])[:6]:
            _para(c, str(item)[:55], size=7, color=C.texto, space_before=1, space_after=1)

    doc.add_paragraph()

    # ── SECCIONES 7 + 8: RESUMEN TÉCNICO Y RECOMENDACIONES ───────────────────
    tbl7 = doc.add_table(rows=1, cols=2)
    _table_no_border(tbl7)
    _set_col_widths(tbl7, [9.0, 9.0])
    r7 = tbl7.rows[0]

    # Resumen técnico
    ct_l = r7.cells[0]
    _set_cell_border(ct_l,
        top={"val":"single","sz":4,"color":"CCCCCC"},
        bottom={"val":"single","sz":4,"color":"CCCCCC"},
        left={"val":"single","sz":4,"color":"CCCCCC"},
        right={"val":"single","sz":4,"color":"CCCCCC"},
    )
    _clear_cell(ct_l)
    _set_cell_margins(ct_l, 120,120,150,150)
    _para(ct_l, "6. RESUMEN TÉCNICO", bold=True, size=10,
          color=C.azul_medio, space_after=4)

    ip_rep = d.get("ip_reputation") or {}
    first_ip = ips[0] if ips else ""
    ip_data  = ip_rep.get(first_ip, {}) if isinstance(ip_rep, dict) else {}
    abuse_sc = ip_data.get("abuse_score", 0) or ip_data.get("abuseConfidenceScore", 0) or 0
    abuse_lbl = (f"MALA ({abuse_sc}%)" if abuse_sc > 60
                 else f"MEDIA ({abuse_sc}%)" if abuse_sc > 0
                 else "Sin reportes")
    dom_rep = d.get("domain_reputation") or {}
    dom_vt  = ("MALICIOSO" if isinstance(dom_rep, dict) and any(
                v.get("is_malicious") or v.get("is_known_threat")
                for v in dom_rep.values() if isinstance(v, dict))
               else "Sin reportes")
    att_vt  = next((
        f"DETECTADO ({a.get('virustotal',{}).get('malicious',0)} motores)"
        for a in (d.get("attachments_info") or [])
        if isinstance(a, dict) and (a.get("virustotal") or {}).get("malicious", 0) > 0
    ), "No aplica")

    tech_data = [
        ("Servidor de envío (IP):",          first_ip or "—",   False),
        ("Reputación IP (AbuseIPDB):",        abuse_lbl,         abuse_sc > 60),
        ("Reputación Dominio (VirusTotal):",  dom_vt,            dom_vt == "MALICIOSO"),
        ("Protocolos seguros:",               "TLS" if spf == "PASS" else "Sin TLS confirmado", False),
        ("Resultado antivirus (Adjuntos):",   att_vt,            att_vt.startswith("DETECTADO")),
        ("Redirecciones detectadas:",         str(max(0, len(urls)-1)), False),
        ("Links total en el correo:",         str(len(urls)),    False),
    ]
    for label, val, highlight in tech_data:
        p = ct_l.add_paragraph()
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after  = Pt(1)
        rl = p.add_run(f"{label}  ")
        rl.bold = True; rl.font.size = Pt(8); rl.font.color.rgb = C.texto_muted
        rv = p.add_run(val)
        rv.bold = highlight
        rv.font.size = Pt(8)
        rv.font.color.rgb = (C.rojo if highlight and "MAL" in val.upper()
                             else C.naranja if highlight
                             else C.texto)

    # Recomendaciones
    ct_r = r7.cells[1]
    _set_cell_border(ct_r,
        top={"val":"single","sz":4,"color":"CCCCCC"},
        bottom={"val":"single","sz":4,"color":"CCCCCC"},
        left={"val":"single","sz":4,"color":"CCCCCC"},
        right={"val":"single","sz":4,"color":"CCCCCC"},
    )
    _clear_cell(ct_r)
    _set_cell_margins(ct_r, 120,120,150,150)
    _para(ct_r, "7. RECOMENDACIONES" + (" (IA)" if is_ai_summary else ""),
          bold=True, size=10, color=C.azul_medio, space_after=4)
    for rec in recs[:5]:
        p_rec = ct_r.add_paragraph()
        p_rec.paragraph_format.space_before = Pt(2)
        p_rec.paragraph_format.space_after  = Pt(2)
        r_chk = p_rec.add_run("✅  ")
        r_chk.font.size = Pt(9)
        r_txt = p_rec.add_run(str(rec))
        r_txt.font.size = Pt(8)
        r_txt.font.color.rgb = C.texto

    doc.add_paragraph()

    # ── FOOTER ────────────────────────────────────────────────────────────────
    tblf = doc.add_table(rows=1, cols=2)
    _table_no_border(tblf)
    _set_col_widths(tblf, [9.0, 9.0])
    rf = tblf.rows[0]

    cf1 = rf.cells[0]
    _set_cell_bg(cf1, C.azul_oscuro)
    _clear_cell(cf1)
    _set_cell_margins(cf1, 100, 100, 160, 160)
    _para(cf1, "SONDA", bold=True, size=12, color=C.blanco)
    _para(cf1, "www.sonda.com", size=8, color=RGBColor(0xAA, 0xCC, 0xEE))

    cf2 = rf.cells[1]
    _set_cell_bg(cf2, C.azul_oscuro)
    _clear_cell(cf2)
    _set_cell_margins(cf2, 100, 100, 160, 160)
    cf2.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    _para(cf2, "Cualquier copia impresa del documento, se considera no controlada",
          size=7, color=RGBColor(0xAA, 0xCC, 0xEE), align=WD_ALIGN_PARAGRAPH.CENTER)
    _para(cf2, "DOCUMENTO PRIVADO — PROPIEDAD DE SONDA DE COLOMBIA S.A.",
          bold=True, size=8, color=C.blanco, align=WD_ALIGN_PARAGRAPH.CENTER)

    # Serializar a bytes
    import io
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.read()


# ── Helpers de secciones ──────────────────────────────────────────────────────

def _section_title(doc: Document, text: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after  = Pt(3)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bdr = OxmlElement("w:bottom")
    bdr.set(qn("w:val"),   "single")
    bdr.set(qn("w:sz"),    "6")
    bdr.set(qn("w:color"), "1B3A8C")
    bdr.set(qn("w:space"), "2")
    pBdr.append(bdr)
    pPr.append(pBdr)
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(10)
    run.font.color.rgb = C.azul_medio
    run.font.name = "Arial"


def _header_row(row, labels: List[str]):
    for i, label in enumerate(labels):
        if i >= len(row.cells):
            break
        c = row.cells[i]
        _set_cell_bg(c, C.azul_medio)
        _clear_cell(c)
        _set_cell_margins(c, 60, 60, 80, 80)
        _para(c, label, bold=True, size=8, color=C.blanco)


def _nested_table(cell, doc: Document, rows: int, cols: int,
                  widths: List[float]) -> Any:
    """Inserta una tabla anidada en una celda."""
    _no_border(cell)
    _clear_cell(cell)
    _set_cell_margins(cell, 0, 0, 0, 60)
    tbl = cell.add_table(rows=rows, cols=cols)
    _set_col_widths(tbl, widths)
    return tbl

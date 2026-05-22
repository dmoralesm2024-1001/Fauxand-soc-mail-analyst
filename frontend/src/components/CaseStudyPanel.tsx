import { Shield, AlertTriangle, FileText, Network, Target, CheckCircle, Globe, Server, Lock, Unlock, ArrowRight } from 'lucide-react'

interface CaseStudyPanelProps {
  caseStudy: any
}

export default function CaseStudyPanel({ caseStudy }: CaseStudyPanelProps) {
  if (!caseStudy) return null

  const severityColors: Record<string, string> = {
    CRITICAL: 'bg-accent-red/10 border-accent-red text-accent-red',
    HIGH:     'bg-accent-orange/10 border-accent-orange text-accent-orange',
    MEDIUM:   'bg-accent-yellow/10 border-accent-yellow text-accent-yellow',
    LOW:      'bg-accent-blue/10 border-accent-blue text-accent-blue',
  }
  const panelCls  = 'bg-surface-panel border border-surface-border rounded-xl mb-4 overflow-hidden'
  const headCls   = 'font-bold text-ink-primary text-sm mb-3 flex items-center gap-2'
  const labelCls  = 'text-xs font-bold text-ink-muted uppercase tracking-wider mb-1'

  const severityColor = severityColors[caseStudy.severity as string] || severityColors.LOW
  const hasSummary    = !!caseStudy.case_summary
  const hasRules      = caseStudy.structural_rules?.length > 0
  const hasVisual     = caseStudy.visual_indicators?.length > 0
  const hasHeaders    = caseStudy.header_forensics?.length > 0
  const hasReceived   = caseStudy.received_chain?.length > 0
  const hasInternet   = !!caseStudy.internet_header_analysis?.summary
  const hasContent    = caseStudy.content_analysis?.length > 0
  const hasCorrel     = caseStudy.correlation_findings?.length > 0
  const hasIntent     = !!caseStudy.intent_analysis?.objetivo_primario
  const hasMismatch   = caseStudy.url_mismatch_findings?.length > 0

  return (
    <div className="space-y-4">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className={`rounded-xl border-2 p-5 ${severityColor}`}>
        <div className="flex items-start gap-3">
          <Shield size={28} className="flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">Análisis Forense — Case Study</h2>
            <p className="text-sm font-semibold mb-1">{caseStudy.classification}</p>
            <div className="flex flex-wrap gap-4 text-xs mt-2 opacity-90">
              <span>Severidad: <strong>{caseStudy.severity}</strong></span>
              <span>Score anomalía: <strong>{caseStudy.anomaly_score}/100</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Resumen ejecutivo ───────────────────────────────────────────── */}
      {hasSummary && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><FileText size={15} /> Resumen Ejecutivo</h3>
            <pre className="text-xs text-ink-secondary whitespace-pre-wrap font-mono bg-surface-secondary p-3 rounded-lg leading-relaxed">
              {caseStudy.case_summary}
            </pre>
          </div>
        </div>
      )}

      {/* ── Reglas estructurales ────────────────────────────────────────── */}
      {hasRules && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><AlertTriangle size={15} className="text-accent-red" /> Reglas Estructurales Disparadas</h3>
            <div className="space-y-3">
              {caseStudy.structural_rules.map((rule: any, idx: number) => (
                <div key={idx} className="bg-accent-red/10 border border-accent-red/30 rounded-lg p-3">
                  <div className="flex items-start justify-between mb-1 flex-wrap gap-2">
                    <p className="font-bold text-accent-red text-sm">{rule.finding}</p>
                    <span className="text-xs font-mono bg-accent-red/20 text-accent-red px-2 py-0.5 rounded">
                      +{rule.score_impact} pts
                    </span>
                  </div>
                  <p className="text-xs text-ink-secondary">{rule.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── URL visible ≠ destino real ──────────────────────────────────── */}
      {hasMismatch && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><AlertTriangle size={15} className="text-accent-orange" /> Discrepancia URL Visible vs Destino Real</h3>
            <p className="text-xs text-ink-muted mb-3">
              El texto visible de los enlaces no coincide con su destino real — técnica clásica de phishing para engañar al receptor.
            </p>
            <div className="space-y-2">
              {caseStudy.url_mismatch_findings.map((m: any, i: number) => (
                <div key={i} className="bg-accent-orange/10 border border-accent-orange/30 rounded-lg p-3">
                  <p className="text-xs font-semibold text-accent-orange mb-2">{m.reason}</p>
                  <div className="grid grid-cols-1 gap-1.5 text-xs">
                    <div className="flex items-start gap-2">
                      <span className="text-ink-muted font-semibold w-20 flex-shrink-0">Visible:</span>
                      <span className="font-mono text-ink-primary">{m.visible_text}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-ink-muted font-semibold w-20 flex-shrink-0">Destino real:</span>
                      <span className="font-mono text-accent-red break-all">{m.real_url}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Análisis de cabeceras de email ──────────────────────────────── */}
      {hasHeaders && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><Network size={15} /> Análisis de Cabeceras (Campo por Campo)</h3>
            <p className="text-xs text-ink-muted mb-3">
              Comparación entre lo que ve el usuario y lo que realmente viaja en las cabeceras del correo.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[520px]">
                <thead>
                  <tr className="border-b border-surface-border text-left">
                    <th className="pb-2 pr-3 font-bold text-ink-secondary w-28">Campo</th>
                    <th className="pb-2 pr-3 font-bold text-ink-secondary">Qué ve el usuario</th>
                    <th className="pb-2 pr-3 font-bold text-ink-secondary">Qué llega realmente</th>
                    <th className="pb-2 font-bold text-ink-secondary">Anomalía</th>
                  </tr>
                </thead>
                <tbody>
                  {caseStudy.header_forensics.map((h: any, idx: number) => (
                    <tr key={idx} className={`border-b border-surface-border/50 ${h.anomalia ? 'bg-accent-red/5' : ''}`}>
                      <td className="py-2 pr-3 font-mono font-bold text-ink-primary">{h.campo}</td>
                      <td className="py-2 pr-3 text-ink-secondary max-w-xs truncate">{h.usuario_ve}</td>
                      <td className="py-2 pr-3 font-mono text-ink-primary break-all">{h.realidad}</td>
                      <td className="py-2">
                        {h.anomalia ? (
                          <span className="text-accent-red font-semibold flex items-start gap-1">
                            <AlertTriangle size={11} className="mt-0.5 flex-shrink-0" /> {h.anomalia}
                          </span>
                        ) : (
                          <span className="text-accent-green flex items-center gap-1">
                            <CheckCircle size={11} /> OK
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Análisis de cabeceras de internet (Received chain) ─────────── */}
      {(hasReceived || hasInternet) && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><Server size={15} /> Estructura de Cabeceras de Internet (Received Chain)</h3>

            {/* Resumen de infraestructura */}
            {hasInternet && (
              <div className="mb-4 bg-accent-blue/10 border border-accent-blue/30 rounded-lg p-3">
                <p className="text-xs text-accent-blue font-semibold mb-2">📡 Resumen de Infraestructura</p>
                <p className="text-xs text-ink-secondary">{caseStudy.internet_header_analysis.summary}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs">
                  <span className="text-ink-muted">
                    Saltos totales: <strong className="text-ink-primary">{caseStudy.internet_header_analysis.hop_count}</strong>
                  </span>
                  <span className="text-ink-muted">
                    Saltos con TLS: <strong className={caseStudy.internet_header_analysis.tls_hops > 0 ? 'text-accent-green' : 'text-accent-red'}>
                      {caseStudy.internet_header_analysis.tls_hops}
                    </strong>
                  </span>
                  {caseStudy.internet_header_analysis.first_hop_ip && (
                    <span className="text-ink-muted">
                      IP origen: <strong className="text-ink-primary font-mono">{caseStudy.internet_header_analysis.first_hop_ip}</strong>
                    </span>
                  )}
                </div>

                {caseStudy.internet_header_analysis.anomalies?.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {caseStudy.internet_header_analysis.anomalies.map((anomaly: string, i: number) => (
                      <div key={i} className="flex items-start gap-1.5 text-xs text-accent-orange">
                        <AlertTriangle size={11} className="mt-0.5 flex-shrink-0" />
                        <span>{anomaly}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Cadena Received paso a paso */}
            {hasReceived && (
              <>
                <p className="text-xs text-ink-muted mb-3">
                  Recorrido del correo de origen a destino (cada fila = un salto de servidor):
                </p>
                <div className="space-y-2">
                  {caseStudy.received_chain.map((hop: any, i: number) => (
                    <div key={i} className="relative">
                      {i < caseStudy.received_chain.length - 1 && (
                        <div className="absolute left-4 top-full w-0.5 h-2 bg-surface-border z-10" />
                      )}
                      <div className="bg-surface-secondary border border-surface-border rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="text-xs bg-accent-blue/20 text-accent-blue border border-accent-blue/30 px-1.5 py-0.5 rounded font-bold">
                            Salto {i + 1}
                          </span>
                          {i === 0 && <span className="text-xs text-accent-orange font-semibold">← Origen</span>}
                          {i === caseStudy.received_chain.length - 1 && (
                            <span className="text-xs text-accent-green font-semibold">← Destino final</span>
                          )}
                          {hop.tls ? (
                            <span className="text-xs flex items-center gap-1 text-accent-green"><Lock size={10} /> TLS</span>
                          ) : (
                            <span className="text-xs flex items-center gap-1 text-accent-yellow"><Unlock size={10} /> Sin TLS</span>
                          )}
                          {hop.protocol && (
                            <span className="text-xs font-mono text-ink-muted">{hop.protocol}</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                          {hop.from_host && (
                            <div>
                              <span className={labelCls}>FROM</span>
                              <span className="font-mono text-ink-primary">{hop.from_host}</span>
                            </div>
                          )}
                          {hop.by_host && (
                            <div>
                              <span className={labelCls}>BY</span>
                              <span className="font-mono text-ink-primary">{hop.by_host}</span>
                            </div>
                          )}
                          {hop.ip && (
                            <div>
                              <span className={labelCls}>IP</span>
                              <span className="font-mono text-accent-blue">{hop.ip}</span>
                            </div>
                          )}
                          {hop.timestamp && (
                            <div>
                              <span className={labelCls}>Timestamp</span>
                              <span className="text-ink-muted">{hop.timestamp}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Indicadores visuales ────────────────────────────────────────── */}
      {hasVisual && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><FileText size={15} /> Indicadores Visuales (Qué ve el usuario a simple vista)</h3>
            <div className="space-y-2">
              {caseStudy.visual_indicators.map((ind: any, idx: number) => (
                <div key={idx} className="border-l-4 border-accent-orange/60 bg-accent-orange/5 rounded-r-lg p-3">
                  <p className="font-bold text-ink-primary text-xs mb-1">{ind.indicator}</p>
                  <p className="text-xs text-ink-secondary mb-1">{ind.detail}</p>
                  <p className="text-xs text-ink-muted italic">💡 {ind.impact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Análisis de contenido ───────────────────────────────────────── */}
      {hasContent && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><FileText size={15} /> Análisis de Contenido</h3>
            <div className="space-y-2">
              {caseStudy.content_analysis.map((item: any, idx: number) => (
                <div key={idx} className="bg-surface-secondary border border-surface-border rounded-lg p-3">
                  <p className="font-bold text-xs text-ink-primary mb-1">{item.elemento}</p>
                  <p className="text-xs text-ink-secondary mb-1">{item.observacion}</p>
                  <p className="text-xs text-ink-muted italic">{item.interpretacion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Correlación dominio/IP/ASN ──────────────────────────────────── */}
      {hasCorrel && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><Globe size={15} /> Correlación (Dominio / IP / ASN / País)</h3>
            <div className="space-y-2">
              {caseStudy.correlation_findings.map((corr: any, idx: number) => (
                <div key={idx} className="bg-accent-blue/5 border-l-4 border-accent-blue/50 rounded-r-lg p-3">
                  <p className="text-xs font-bold text-accent-blue mb-1">{corr.tipo}</p>
                  <p className="text-sm font-mono text-ink-primary">{corr.valor}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{corr.nota}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Análisis de intención ───────────────────────────────────────── */}
      {hasIntent && (
        <div className={panelCls}>
          <div className="px-4 pt-4 pb-4">
            <h3 className={headCls}><Target size={15} /> Análisis de Intención</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {caseStudy.intent_analysis.objetivo_primario && (
                <div className="bg-accent-purple/10 border border-accent-purple/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-accent-purple mb-1">OBJETIVO PRIMARIO</p>
                  <p className="text-xs text-ink-secondary">{caseStudy.intent_analysis.objetivo_primario}</p>
                </div>
              )}
              {caseStudy.intent_analysis.tactica && (
                <div className="bg-accent-purple/10 border border-accent-purple/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-accent-purple mb-1">TÁCTICA</p>
                  <p className="text-xs text-ink-secondary">{caseStudy.intent_analysis.tactica}</p>
                </div>
              )}
              {caseStudy.intent_analysis.vector_inicial && (
                <div className="bg-accent-purple/10 border border-accent-purple/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-accent-purple mb-1">VECTOR INICIAL</p>
                  <p className="text-xs text-ink-secondary">{caseStudy.intent_analysis.vector_inicial}</p>
                </div>
              )}
              {caseStudy.intent_analysis.siguiente_paso && (
                <div className="bg-accent-purple/10 border border-accent-purple/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-accent-purple mb-1">SIGUIENTE PASO ESPERADO</p>
                  <p className="text-xs text-ink-secondary">{caseStudy.intent_analysis.siguiente_paso}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

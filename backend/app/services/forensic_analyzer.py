"""
Módulo de Análisis Forense Detallado - Email Case Study
Genera un reporte técnico completo del por qué un correo es malicioso
"""

from typing import Dict, List, Any, Optional
import re


class ForensicAnalyzer:
    """Analiza correos como caso de estudio técnico"""
    
    # Reglas estructurales críticas
    STRUCTURAL_RULES = {
        "BEC_MIRROR": {
            "condition": lambda data: (
                data.get('sender', '').lower().strip() == data.get('recipient', '').lower().strip()
            ),
            "score": 70,
            "severity": "CRITICAL",
            "finding": "🚨 REGLA BEC ESPEJO: From == To (auto-envío)",
            "explanation": "El remitente y destinatario son idénticos. Esto es imposible en comunicación legítima y es la firma característica de BEC (Business Email Compromise)."
        },
        
        "RETURN_PATH_MISMATCH": {
            "condition": lambda data: (
                data.get('header_analysis', {}).get('return_path_mismatch', False)
            ),
            "score": 40,
            "severity": "HIGH",
            "finding": "⚠️ Return-Path ≠ From",
            "explanation": "El Return-Path no coincide con el From. Indica que el correo rebotará a una dirección diferente del remitente visible."
        },
        
        "REPLY_TO_MISMATCH": {
            "condition": lambda data: (
                data.get('header_analysis', {}).get('reply_to_mismatch', False)
            ),
            "score": 35,
            "severity": "HIGH",
            "finding": "⚠️ Reply-To ≠ From",
            "explanation": "Las respuestas irán a una dirección diferente del remitente aparente. Táctica común en phishing para capturar respuestas."
        },
    }
    
    @staticmethod
    def analyze_case_study(
        subject: str,
        body_text: str,
        sender: str,
        recipient: str,
        headers: Dict,
        header_analysis: Dict,
        urls: List[str],
        domains: List[str],
        source_ips: List[str],
        threat_type: str,
        threat_score: float,
        received_chain: Optional[List[Dict]] = None,
        url_anchor_mismatches: Optional[List[Dict]] = None,
        ip_reputation: Optional[Dict] = None,
    ) -> Dict[str, Any]:
        """
        Genera análisis forense completo como caso de estudio técnico
        """
        
        case_study = {
            "classification": "",
            "severity": "",
            "visual_indicators": [],      # Qué se ve a simple vista
            "header_forensics": [],       # Análisis de cabeceras (From, Reply-To, etc.)
            "received_chain": [],         # Cadena Received: recorrido del correo
            "internet_header_analysis": {},  # Análisis técnico de infraestructura
            "content_analysis": [],       # Análisis del cuerpo
            "correlation_findings": [],   # Correlación dominio/IP/ASN
            "structural_rules": [],       # Reglas estructurales disparadas
            "intent_analysis": {},        # Análisis de intención
            "url_mismatch_findings": [],  # URLs con texto visible ≠ destino real
            "anomaly_score": 0,
            "case_summary": "",
        }
        
        # ══════════════════════════════════════════════════════════════
        # 1. CLASIFICACIÓN PRECISA
        # ══════════════════════════════════════════════════════════════
        case_study["classification"] = ForensicAnalyzer._classify_precise(
            sender, recipient, subject, body_text, threat_type, threat_score
        )
        
        # ══════════════════════════════════════════════════════════════
        # 2. INDICADORES VISUALES (qué ve el usuario a simple vista)
        # ══════════════════════════════════════════════════════════════
        case_study["visual_indicators"] = ForensicAnalyzer._analyze_visual(
            subject, body_text, sender
        )
        
        # ══════════════════════════════════════════════════════════════
        # 3. ANÁLISIS DE CABECERAS (campo por campo)
        # ══════════════════════════════════════════════════════════════
        case_study["header_forensics"] = ForensicAnalyzer._analyze_headers(
            sender, recipient, headers, header_analysis
        )
        
        # ══════════════════════════════════════════════════════════════
        # 4. ANÁLISIS DE CONTENIDO
        # ══════════════════════════════════════════════════════════════
        case_study["content_analysis"] = ForensicAnalyzer._analyze_content(
            subject, body_text
        )
        
        # ══════════════════════════════════════════════════════════════
        # 5. CORRELACIÓN (Dominio / IP / ASN / País)
        # ══════════════════════════════════════════════════════════════
        case_study["correlation_findings"] = ForensicAnalyzer._correlate_origin(
            sender, source_ips, domains, headers, ip_reputation or {}
        )

        # ══════════════════════════════════════════════════════════════
        # 5b. CADENA RECEIVED (recorrido del correo en internet)
        # ══════════════════════════════════════════════════════════════
        if received_chain:
            case_study["received_chain"] = received_chain
            case_study["internet_header_analysis"] = ForensicAnalyzer._analyze_internet_headers(
                received_chain, headers, header_analysis, source_ips, ip_reputation or {}
            )

        # ══════════════════════════════════════════════════════════════
        # 5c. URL VISIBLE ≠ URL REAL (anchor text mismatch)
        # ══════════════════════════════════════════════════════════════
        if url_anchor_mismatches:
            case_study["url_mismatch_findings"] = url_anchor_mismatches
            for mismatch in url_anchor_mismatches:
                case_study["anomaly_score"] = min(case_study["anomaly_score"] + 20, 100)
        
        # ══════════════════════════════════════════════════════════════
        # 6. REGLAS ESTRUCTURALES
        # ══════════════════════════════════════════════════════════════
        data_context = {
            'sender': sender,
            'recipient': recipient,
            'header_analysis': header_analysis,
        }
        
        for rule_name, rule in ForensicAnalyzer.STRUCTURAL_RULES.items():
            if rule['condition'](data_context):
                case_study["structural_rules"].append({
                    "rule": rule_name,
                    "finding": rule['finding'],
                    "explanation": rule['explanation'],
                    "severity": rule['severity'],
                    "score_impact": rule['score'],
                })
                case_study["anomaly_score"] += rule['score']
        
        # ══════════════════════════════════════════════════════════════
        # 7. ANÁLISIS DE INTENCIÓN
        # ══════════════════════════════════════════════════════════════
        case_study["intent_analysis"] = ForensicAnalyzer._analyze_intent(
            subject, body_text
        )
        
        # ══════════════════════════════════════════════════════════════
        # 8. RESUMEN EJECUTIVO
        # ══════════════════════════════════════════════════════════════
        case_study["case_summary"] = ForensicAnalyzer._generate_summary(case_study)
        
        case_study["severity"] = ForensicAnalyzer._determine_severity(case_study["anomaly_score"])
        
        return case_study
    
    @staticmethod
    def _classify_precise(sender, recipient, subject, body, threat_type, score):
        """Clasificación precisa del tipo de amenaza"""
        
        # BEC Detection - PRIORIDAD MÁXIMA
        if sender and recipient:
            sender_email = sender.split('<')[-1].rstrip('>').strip().lower() if '<' in sender else sender.strip().lower()
            recipient_email = recipient.split('<')[-1].rstrip('>').strip().lower() if '<' in recipient else recipient.strip().lower()
            
            if sender_email == recipient_email:
                return "Malicious – Phishing (BEC / Business Email Compromise)"
        
        # Supplier fraud keywords
        bec_keywords = ['tender', 'invitation', 'supplier', 'vendor', 'procurement', 'quotation', 'rfq', 'rfp', 'eoi']
        if any(kw in body.lower() for kw in bec_keywords):
            return "Malicious – Phishing (BEC / Supplier Fraud)"
        
        if score >= 70:
            return f"Malicious – {threat_type}"
        elif score >= 50:
            return f"Highly Suspicious – Likely {threat_type}"
        else:
            return f"Suspicious – Potential {threat_type}"
    
    @staticmethod
    def _analyze_visual(subject, body, sender):
        """Analiza qué se ve a simple vista en el contenido"""
        findings = []
        
        # Lenguaje genérico
        generic_greetings = ['dear sir/madam', 'dear customer', 'dear user', 'hello', 'greetings']
        if any(g in body.lower() for g in generic_greetings):
            findings.append({
                "indicator": "Lenguaje genérico",
                "detail": "Saludo impersonal ('Dear Sir/Madam') — ausencia de personalización",
                "impact": "Correos legítimos B2B usan nombres específicos"
            })
        
        # Invitación a registrarse
        if 'register' in body.lower() or 'invitation' in subject.lower():
            findings.append({
                "indicator": "Invitación no solicitada",
                "detail": "Invitación a registrarse como proveedor para proyectos internacionales",
                "impact": "Táctica común en fraude a proveedores (supplier fraud)"
            })
        
        # Proyectos atractivos
        if re.search(r'202[4-9]|203[0-9]', body):
            findings.append({
                "indicator": "Horizonte temporal atractivo",
                "detail": "Menciona proyectos futuros (2025/2026) para generar urgencia e interés",
                "impact": "Gancho emocional típico de estafas"
            })
        
        # Llamado a acción indirecto
        if 'request' in body.lower() or 'eoi' in body.lower():
            findings.append({
                "indicator": "Llamado a acción indirecto",
                "detail": "'Request the Vendors Questionnaire / EOI' — solicita que la víctima inicie contacto",
                "impact": "Evita levantar sospechas al no incluir enlaces directos en primera instancia"
            })
        
        # Contenido duplicado — umbral real: bloque >=40 chars repetido >=2 veces
        from collections import Counter
        body_lines_meaningful = [
            l for l in body.split('\n')
            if len(l.strip()) >= 40
            and not all(c in ' -=_*#>' for c in l.strip())
        ]
        if body_lines_meaningful:
            line_counts = Counter(body_lines_meaningful)
            repeated = [(l, c) for l, c in line_counts.items() if c >= 2]
            if repeated:
                findings.append({
                    "indicator": "Contenido duplicado",
                    "detail": (
                        f"Se detectaron {len(repeated)} bloque(s) de texto identico "
                        f"repetido(s) {repeated[0][1]} o mas veces"
                    ),
                    "impact": "Indicio de correo generado por script automatizado de spam o phishing"
                })
        
        # Falta de dominio corporativo verificable
        if '@' in sender:
            domain = sender.split('@')[-1].lower()
            display = sender.split('<')[0].strip() if '<' in sender else ''
            
            if display and domain:
                # Extraer marca del display name
                display_lower = display.lower()
                corporate_brands = ['aramco', 'shell', 'exxon', 'microsoft', 'google', 'apple']
                
                for brand in corporate_brands:
                    if brand in display_lower and brand not in domain:
                        findings.append({
                            "indicator": "Dominio corporativo no verificable",
                            "detail": f"Display name menciona '{brand.upper()}' pero dominio es '{domain}'",
                            "impact": "Dominio real no corresponde a la empresa mencionada"
                        })
                        break
        
        return findings
    
    @staticmethod
    def _analyze_headers(sender, recipient, headers, header_analysis):
        """Análisis forense de cabeceras campo por campo"""
        findings = []
        
        # Tabla comparativa: Qué ve el usuario vs Qué llega realmente
        from_display = sender.split('<')[0].strip() if '<' in sender else ''
        from_email = sender.split('<')[1].rstrip('>') if '<' in sender else sender
        
        findings.append({
            "campo": "From",
            "usuario_ve": from_display or from_email,
            "realidad": from_email,
            "anomalia": "Display name no coincide con dominio" if from_display and ('@' in from_email) else None
        })
        
        # Return-Path
        return_path = header_analysis.get('return_path', '')
        if return_path:
            findings.append({
                "campo": "Return-Path",
                "usuario_ve": "(oculto al usuario)",
                "realidad": return_path,
                "anomalia": "No coincide con From" if header_analysis.get('return_path_mismatch') else None
            })
        
        # Reply-To
        reply_to = header_analysis.get('reply_to', '')
        if reply_to:
            findings.append({
                "campo": "Reply-To",
                "usuario_ve": from_email,
                "realidad": reply_to,
                "anomalia": "Respuestas van a dirección diferente" if header_analysis.get('reply_to_mismatch') else None
            })
        
        # X-Mailer
        x_mailer = header_analysis.get('x_mailer', '')
        if x_mailer:
            suspicious = header_analysis.get('x_mailer_suspicious', False)
            findings.append({
                "campo": "X-Mailer",
                "usuario_ve": "(oculto)",
                "realidad": x_mailer,
                "anomalia": "Herramienta de envío masivo detectada" if suspicious else None
            })
        
        return findings
    
    @staticmethod
    def _analyze_content(subject, body):
        """Análisis de estructura y consistencia del contenido"""
        findings = []
        
        # Análisis de asunto
        subject_lower = subject.lower()
        if '[external]' in subject_lower:
            findings.append({
                "elemento": "Asunto con tag [EXTERNAL]",
                "observacion": "Tag agregado automáticamente por sistemas de correo",
                "interpretacion": "Si el correo es 'externo' pero From == To (mismo dominio), hay inconsistencia"
            })
        
        # Análisis de estructura
        if len(body) < 300:
            findings.append({
                "elemento": "Cuerpo breve y genérico",
                "observacion": f"{len(body)} caracteres totales",
                "interpretacion": "Contenido minimalista típico de phishing masivo"
            })
        
        # Nombres/títulos sospechosos
        suspicious_names = ['sultan', 'sheikh', 'prince', 'minister', 'director general']
        for name in suspicious_names:
            if name in body.lower():
                findings.append({
                    "elemento": f"Nombre sospechoso: '{name.title()}'",
                    "observacion": "Nombre genérico de autoridad",
                    "interpretacion": "Táctica de ingeniería social para dar falsa credibilidad"
                })
                break
        
        return findings
    
    @staticmethod
    def _correlate_origin(sender, source_ips, domains, headers, ip_reputation: Dict = None):
        """Correlaciona dominio del From, IP del primer Received, ASN/país con datos reales de GeoIP"""
        correlations = []
        ip_reputation = ip_reputation or {}

        sender_domain = sender.split('@')[-1].lower() if '@' in sender else ''

        if sender_domain:
            correlations.append({
                "tipo": "Dominio del From",
                "valor": sender_domain,
                "nota": "Dominio que aparece en el campo From visible"
            })

        if source_ips:
            first_ip = source_ips[0]
            ip_data = ip_reputation.get(first_ip, {})
            country = ip_data.get('country') or ip_data.get('country_code') or 'Desconocido'
            city = ip_data.get('city') or ''
            isp = ip_data.get('isp') or ip_data.get('org') or ''
            asn = ip_data.get('asn') or ''
            abuse = ip_data.get('abuse_score', 0) or 0

            location_str = ', '.join(filter(None, [city, country]))
            isp_str = f" — ISP: {isp}" if isp else ''
            asn_str = f" — ASN: {asn}" if asn else ''

            correlations.append({
                "tipo": "IP de origen (primer Received)",
                "valor": first_ip,
                "nota": f"Ubicación: {location_str}{isp_str}{asn_str}" if location_str != 'Desconocido' else "Sin datos de geolocalización disponibles"
            })

            if abuse > 0:
                correlations.append({
                    "tipo": "Score de abuso IP",
                    "valor": f"{abuse}% (AbuseIPDB)",
                    "nota": "Historial de actividad maliciosa reportada" if abuse > 30 else "Historial de abuso bajo"
                })

            if sender_domain and country and country != 'Desconocido':
                domain_tld = sender_domain.split('.')[-1].upper()
                correlations.append({
                    "tipo": "Consistencia dominio ↔ país IP",
                    "valor": f"TLD .{domain_tld} — IP en {country}",
                    "nota": "Verificar si el país del servidor corresponde al TLD del dominio"
                })

        if domains:
            correlations.append({
                "tipo": "Dominios en enlaces",
                "valor": ", ".join(domains[:3]),
                "nota": "Verificar si coinciden con el dominio del remitente"
            })

        return correlations

    @staticmethod
    def _analyze_internet_headers(received_chain: List[Dict], headers: Dict,
                                   header_analysis: Dict, source_ips: List[str],
                                   ip_reputation: Dict) -> Dict:
        """Análisis técnico de la infraestructura de entrega del correo (cabeceras de internet)."""
        result = {
            "hop_count": len(received_chain),
            "first_hop_ip": None,
            "first_hop_host": None,
            "last_hop_host": None,
            "tls_hops": 0,
            "anomalies": [],
            "summary": "",
        }

        if not received_chain:
            return result

        # Primer salto = origen real
        first = received_chain[0]
        last = received_chain[-1]

        result["first_hop_ip"] = first.get("ip")
        result["first_hop_host"] = first.get("from_host")
        result["last_hop_host"] = last.get("by_host")
        result["tls_hops"] = sum(1 for h in received_chain if h.get("tls"))

        # Anomalías
        if len(received_chain) > 6:
            result["anomalies"].append(
                f"Cadena inusualmente larga: {len(received_chain)} saltos (normal: 2-4). "
                "Puede indicar relaying a través de servidores intermediarios o comprometidos."
            )

        if result["tls_hops"] == 0:
            result["anomalies"].append(
                "Ningún salto usa TLS/SSL. El correo viajó sin cifrado entre servidores."
            )
        elif result["tls_hops"] < len(received_chain):
            no_tls = len(received_chain) - result["tls_hops"]
            result["anomalies"].append(
                f"{no_tls} de {len(received_chain)} saltos sin cifrado TLS."
            )

        # Verificar si el primer salto IP coincide con las IPs detectadas en headers
        if first.get("ip") and source_ips and first["ip"] not in source_ips:
            result["anomalies"].append(
                f"La IP del primer salto ({first['ip']}) no coincide con las IPs extraídas de los headers."
            )

        # Detección de saltos con IPs privadas en cadena pública
        private_in_chain = []
        for hop in received_chain:
            ip = hop.get("ip")
            if ip:
                parts = ip.split(".")
                try:
                    f, s = int(parts[0]), int(parts[1])
                    if f in [10, 127] or (f == 172 and 16 <= s <= 31) or (f == 192 and s == 168):
                        private_in_chain.append(ip)
                except Exception:
                    pass

        if private_in_chain:
            result["anomalies"].append(
                f"IPs privadas en cadena Received: {', '.join(private_in_chain)}. "
                "Indica que el correo pasó por infraestructura interna."
            )

        # TLS coverage percentage and quality
        total = len(received_chain)
        tls_hops = result["tls_hops"]
        tls_pct = round((tls_hops / total) * 100) if total > 0 else 0
        result["tls_coverage_pct"] = tls_pct
        result["tls_quality"] = (
            "Excelente" if tls_pct == 100 else
            "Buena"     if tls_pct >= 75  else
            "Parcial"   if tls_pct >= 50  else
            "Baja"      if tls_pct > 0    else
            "Ninguna"
        )

        # Hop quality per hop
        result["hop_quality"] = [
            {
                "hop":       i + 1,
                "role":      "Origen" if i == 0 else ("Destino" if i == total - 1 else f"Relay {i}"),
                "from":      h.get("from_host") or h.get("ip") or "desconocido",
                "by":        h.get("by_host") or "desconocido",
                "ip":        h.get("ip"),
                "tls":       bool(h.get("tls")),
                "timestamp": h.get("timestamp"),
                "flags":     (["TLS"] if h.get("tls") else ["Sin TLS"]),
            }
            for i, h in enumerate(received_chain)
        ]

        # Resumen
        first_info = first.get('from_host') or first.get('ip') or 'origen desconocido'
        last_info  = last.get('by_host') or 'destino desconocido'
        result["summary"] = (
            f"El correo recorrio {total} servidor(es) desde {first_info} hasta {last_info}. "
            f"Calidad TLS: {result['tls_quality']} ({tls_hops}/{total} saltos cifrados)."
        )

        return result
    
    @staticmethod
    def _analyze_intent(subject, body):
        """Analiza la intención del correo"""
        
        intent = {
            "objetivo_primario": "",
            "tactica": "",
            "vector_inicial": "",
            "siguiente_paso": "",
        }
        
        body_lower = body.lower()
        
        # Detectar objetivo
        if 'register' in body_lower or 'supplier' in body_lower:
            intent["objetivo_primario"] = "Establecer contacto inicial con víctima potencial"
            intent["tactica"] = "Supplier Fraud / Invoice Fraud (fraude a proveedores)"
            intent["vector_inicial"] = "Invitación aparentemente legítima a oportunidad de negocio"
            intent["siguiente_paso"] = "Solicitar información confidencial, datos bancarios, o pago adelantado"
        
        if 'request' in body_lower:
            intent["objetivo_primario"] = "Hacer que la víctima inicie contacto"
            intent["tactica"] = "Phishing indirecto (evita enlaces sospechosos en primer mensaje)"
        
        return intent
    
    @staticmethod
    def _generate_summary(case_study):
        """Genera resumen ejecutivo del caso"""
        
        summary_parts = []
        
        # Clasificación
        summary_parts.append(f"CLASIFICACIÓN: {case_study['classification']}")
        
        # Reglas estructurales disparadas
        if case_study['structural_rules']:
            summary_parts.append(f"REGLAS CRÍTICAS DISPARADAS: {len(case_study['structural_rules'])}")
            for rule in case_study['structural_rules']:
                summary_parts.append(f"  - {rule['finding']}")
        
        # Indicadores visuales
        if case_study['visual_indicators']:
            summary_parts.append(f"INDICADORES VISUALES: {len(case_study['visual_indicators'])} detectados")
        
        # Score de anomalía
        summary_parts.append(f"SCORE DE ANOMALÍA ESTRUCTURAL: {case_study['anomaly_score']}/100")
        
        return "\n".join(summary_parts)
    
    @staticmethod
    def _determine_severity(anomaly_score):
        """Determina severidad basado en score de anomalía"""
        if anomaly_score >= 70:
            return "CRITICAL"
        elif anomaly_score >= 50:
            return "HIGH"
        elif anomaly_score >= 30:
            return "MEDIUM"
        else:
            return "LOW"

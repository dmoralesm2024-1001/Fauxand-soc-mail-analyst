--
-- PostgreSQL database dump
--

\restrict zuFB5H3CK3ikyKobDZtYgaaeB5o0qOUHOhfvTBJyzilzEyYR2hapRrW4fULZqyl

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: analysisstatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.analysisstatus AS ENUM (
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED'
);


ALTER TYPE public.analysisstatus OWNER TO postgres;

--
-- Name: threattype; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.threattype AS ENUM (
    'MALWARE',
    'PHISHING',
    'SPAM',
    'MARKETING',
    'CLEAN',
    'UNKNOWN'
);


ALTER TYPE public.threattype OWNER TO postgres;

--
-- Name: userrole; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.userrole AS ENUM (
    'ADMIN',
    'ANALYST',
    'USER'
);


ALTER TYPE public.userrole OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: api_configs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.api_configs (
    id integer NOT NULL,
    service_key character varying NOT NULL,
    display_name character varying NOT NULL,
    category character varying NOT NULL,
    description character varying,
    api_key_1 character varying,
    api_key_2 character varying,
    active_slot integer,
    supports_dual_key boolean,
    is_enabled boolean,
    free_tier boolean,
    website_url character varying,
    last_tested_at timestamp without time zone,
    last_test_status character varying,
    last_test_message character varying,
    updated_at timestamp without time zone DEFAULT now(),
    updated_by character varying,
    is_custom boolean
);


ALTER TABLE public.api_configs OWNER TO postgres;

--
-- Name: api_configs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.api_configs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.api_configs_id_seq OWNER TO postgres;

--
-- Name: api_configs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.api_configs_id_seq OWNED BY public.api_configs.id;


--
-- Name: email_analyses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_analyses (
    id integer NOT NULL,
    filename character varying(255) NOT NULL,
    file_size integer,
    file_hash character varying(64),
    subject text,
    sender character varying(255),
    recipient text,
    date_sent timestamp with time zone,
    status public.analysisstatus,
    threat_type public.threattype,
    threat_score double precision,
    source_ips json,
    destination_ips json,
    urls json,
    domains json,
    has_attachments boolean,
    attachment_count integer,
    attachments_info json,
    ip_reputation json,
    domain_reputation json,
    spf_result character varying(50),
    dkim_result character varying(50),
    dmarc_result character varying(50),
    headers_raw text,
    body_text text,
    body_html text,
    phishing_indicators json,
    malware_indicators json,
    spam_indicators json,
    threat_subtype character varying(100),
    verdict_reason text,
    confidence_score double precision,
    recommendations json,
    url_screenshots json,
    header_analysis json,
    spelling_analysis json,
    manual_iocs json,
    case_study json,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone,
    processing_time double precision
);


ALTER TABLE public.email_analyses OWNER TO postgres;

--
-- Name: email_analyses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.email_analyses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.email_analyses_id_seq OWNER TO postgres;

--
-- Name: email_analyses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.email_analyses_id_seq OWNED BY public.email_analyses.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role public.userrole NOT NULL,
    is_active boolean,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: api_configs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_configs ALTER COLUMN id SET DEFAULT nextval('public.api_configs_id_seq'::regclass);


--
-- Name: email_analyses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_analyses ALTER COLUMN id SET DEFAULT nextval('public.email_analyses_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: api_configs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.api_configs (id, service_key, display_name, category, description, api_key_1, api_key_2, active_slot, supports_dual_key, is_enabled, free_tier, website_url, last_tested_at, last_test_status, last_test_message, updated_at, updated_by, is_custom) FROM stdin;
1	virustotal	VirusTotal	threat_intel	Análisis de hashes de archivos y URLs contra 70+ motores antivirus.	8404a0bd554e896a0d313387432cf7a13835cf2a116b2f5ecfc2bbc5e7d3e993	\N	1	t	t	f	https://virustotal.com	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
2	shodan	Shodan	threat_intel	Reconocimiento de puertos, OS y CVEs por IP.	UE04XlRNsAQeHm7Mjf9k3srjMs3AOVpD	\N	1	f	t	f	https://shodan.io	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
3	abuseipdb	AbuseIPDB	reputation	Base de datos de IPs reportadas por abuso (spam, ataques, bots).		\N	1	f	f	f	https://abuseipdb.com	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
4	otx	AlienVault OTX	threat_intel	Threat intelligence de la comunidad: IPs, dominios y hashes con pulses.		\N	1	f	t	t	https://otx.alienvault.com	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
5	urlscan	URLScan.io	threat_intel	Escaneo y captura de pantalla de URLs sospechosas.		\N	1	f	f	f	https://urlscan.io	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
6	ipwho	ipwho.is	geo	Geolocalización de IPs: país, ciudad, ISP, coordenadas. Gratuito, sin key.	\N	\N	1	f	t	t	https://ipwho.is	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
7	openai	OpenAI (GPT-4)	ai_analysis	Enriquece el análisis con GPT-4: resumen ejecutivo, intención del atacante y recomendaciones contextuales.	\N	\N	1	f	f	f	https://platform.openai.com/api-keys	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
8	claude	Anthropic Claude	ai_analysis	Enriquece el análisis con Claude: clasificación contextual, extracción de IOCs y reportes narrativos.	\N	\N	1	f	f	f	https://console.anthropic.com/settings/keys	\N	\N	\N	2026-05-19 14:09:41.445122	\N	f
\.


--
-- Data for Name: email_analyses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_analyses (id, filename, file_size, file_hash, subject, sender, recipient, date_sent, status, threat_type, threat_score, source_ips, destination_ips, urls, domains, has_attachments, attachment_count, attachments_info, ip_reputation, domain_reputation, spf_result, dkim_result, dmarc_result, headers_raw, body_text, body_html, phishing_indicators, malware_indicators, spam_indicators, threat_subtype, verdict_reason, confidence_score, recommendations, url_screenshots, header_analysis, spelling_analysis, manual_iocs, case_study, created_at, updated_at, processing_time) FROM stdin;
1	EXTERNAL TENDER INVITATION.msg	87552	0a768d6b7fef8abbcee620e0f553df1c49474fbdd806bb574c6938f02fbbb301	[EXTERNAL] TENDER INVITATION	ARAMCO UAE PROJECT <fernando_caviedes@coomeva.com.co>	fernando_caviedes@coomeva.com.co	\N	COMPLETED	PHISHING	70	[]	[]	[]	[]	f	0	[]	{}	\N	none	none	none	{}	Este Mensaje es de un Remitente Externo\r\n\r\nEste mensaje proviene de afuera de su organizacion. \r\n\r\n\r\nDear Sir/Madam,\r\n\r\nBest wishes for the day,\r\n\r\nWe invite your company to register as a potential supplier or partner for Aramco-UAE projects in 2025/2026. These projects are open to companies worldwide. \r\n\r\nTo register, please request the Vendors Questionnaire and Expression of Interest (EOI). \r\n\r\nWe appreciate your interest and look forward to hearing from you soon. \r\n\r\nKind Regards,\r\nSultan Khalifah\r\nHead of Business Development & Strategic Partnerships \r\n\r\nDear Sir/Madam,\r\n\r\nBest wishes for the day,\r\n\r\nWe invite your company to register as a potential supplier or partner for Aramco-UAE projects in 2025/2026. These projects are open to companies worldwide. \r\n\r\nTo register, please request the Vendors Questionnaire and Expression of Interest (EOI). \r\n\r\nWe appreciate your interest and look forward to hearing from you soon. \r\n\r\nKind Regards,\r\nSultan Khalifah\r\nHead of Business Development & Strategic Partnerships \r\n\r\n	<div><table class="MsoNormalTable" border="0" cellspacing="0" cellpadding="0" width="100%" style="width:100.0%;mso-cellspacing:0cm;mso-yfti-tbllook:1184;mso-padding-alt:\n 0cm 0cm 0cm 0cm">\n <tbody><tr>\n  <td style="padding:12.0pt 0cm 12.0pt 0cm">\n  <table class="MsoNormalTable" border="1" cellspacing="0" cellpadding="0" width="100%" style="width:100.0%;mso-cellspacing:0cm;background:#D0D8DC;border:none;\n   border-top:solid #90A4AE 3.0pt;mso-yfti-tbllook:1184;mso-padding-alt:0cm 0cm 0cm 0cm">\n   <tbody><tr>\n    <td valign="top" style="border:none;padding:0cm 7.5pt 3.75pt 4.5pt">\n    <table class="MsoNormalTable" border="0" cellspacing="0" cellpadding="0" align="left">\n     <tbody><tr>\n      <td style="padding:3.0pt 6.0pt 3.0pt 6.0pt">\n      <p class="MsoNormal"><span style="font-family: Arial, sans-serif; font-size: 14px; font-weight: 700;">Este Mensaje es de un Remitente Externo</span></p>\n      </td>\n     </tr>\n     <tr>\n      <td style="padding:3.0pt 6.0pt 3.0pt 6.0pt">\n      <p class="MsoNormal"><span style="font-size: 9pt; font-family: Arial, sans-serif;">Este mensaje proviene de afuera de su organizacion. <o:p></o:p></span></p>\n      </td>\n     </tr>\n    </tbody></table>\n    </td>\n   </tr>\n  </tbody></table>\n  </td>\n </tr>\n</tbody></table></div><div><br></div><!DOCTYPE html>\n<html>\n<head>\n\n<title>Supplier Invitation</title>\n</head>\n<body style="font-family: Arial, sans-serif; line-height: 1.6;">\n\n<p>Dear Sir/Madam,</p>\n\n<p>Best wishes for the day,</p>\n\n<p>\nWe invite your company to register as a potential supplier or partner for\n<strong>Aramco-UAE projects in 2025/2026</strong>. These projects are open to\ncompanies worldwide.\n</p>\n\n<p>\nTo register, please request the <strong>Vendors Questionnaire</strong> and\n<strong>Expression of Interest (EOI)</strong>.\n</p>\n\n<p>\nWe appreciate your interest and look forward to hearing from you soon.\n</p>\n\n<p>\nKind Regards,<br>\n<strong>Sultan Khalifah</strong><br>\nHead of Business Development &amp; Strategic Partnerships\n</p>\n\n</body>\n</html><!DOCTYPE html>\n<html>\n<head>\n\n<title>Supplier Invitation</title>\n</head>\n<body style="font-family: Arial, sans-serif; line-height: 1.6;">\n\n<p>Dear Sir/Madam,</p>\n\n<p>Best wishes for the day,</p>\n\n<p>\nWe invite your company to register as a potential supplier or partner for\n<strong>Aramco-UAE projects in 2025/2026</strong>. These projects are open to\ncompanies worldwide.\n</p>\n\n<p>\nTo register, please request the <strong>Vendors Questionnaire</strong> and\n<strong>Expression of Interest (EOI)</strong>.\n</p>\n\n<p>\nWe appreciate your interest and look forward to hearing from you soon.\n</p>\n\n<p>\nKind Regards,<br>\n<strong>Sultan Khalifah</strong><br>\nHead of Business Development &amp; Strategic Partnerships\n</p>\n\n</body>\n</html>	{"score": 70, "subject_analysis": {"score": 0, "findings": [], "is_suspicious": false}, "sender_analysis": {"score": 60, "findings": ["\\u26a0\\ufe0f BEC CR\\u00cdTICO: Remitente = Destinatario (auto-env\\u00edo)", "\\u26a0\\ufe0f SPOOFING: Display name 'ARAMCO UAE PROJECT' pero dominio 'coomeva.com.co' no coincide"], "is_suspicious": true, "display_name": "ARAMCO UAE PROJECT", "email": "fernando_caviedes@coomeva.com.co", "domain": "coomeva.com.co"}, "signature_analysis": {"score": 0, "findings": [], "has_signature": true, "signature_text": "Best wishes for the day,\\n\\nWe invite your company to register as a potential supplier or partner for Aramco-UAE projects in 2025/2026. These projects are open to companies worldwide. \\n\\nTo register, ple"}, "body_analysis": {"findings": [], "sensitive_keywords": []}, "header_findings": [], "typosquatting_findings": [], "is_newsletter": false, "ransomware_findings": [], "url_anchor_mismatches": []}	{"score": 0, "ransomware_score": 0, "ransomware_findings": []}	{"score": 5, "spam_findings": []}	BEC (Compromiso de email empresarial)	phishing. Score: 70/100. ⚠️ BEC CRÍTICO: Remitente = Destinatario (auto-envío); ⚠️ SPOOFING: Display name 'ARAMCO UAE PROJECT' pero dominio 'coomeva.com.co' no coincide; Autenticación: sin registros SPF/DKIM; Scores internos: phishing 70.	70	["NO hacer clic en ning\\u00fan enlace del correo", "NO ingresar credenciales en ninguna p\\u00e1gina vinculada desde este correo", "Verificar la solicitud por un canal alternativo (tel\\u00e9fono, portal oficial)", "ALERTA: posible BEC \\u2014 NO procesar ninguna transferencia bancaria solicitada por email", "Confirmar la solicitud directamente con la persona por tel\\u00e9fono antes de actuar", "Notificar al \\u00e1rea financiera y a la direcci\\u00f3n de la empresa"]	\N	{"reply_to": null, "return_path": null, "x_mailer": null, "x_originating_ip": null, "reply_to_mismatch": false, "return_path_mismatch": false, "x_mailer_suspicious": false, "findings": []}	{"available": true, "language_detected": "en", "global_error_rate": 0.064, "global_error_rate_pct": 6.4, "total_words_analyzed": 117, "total_misspelled": 3, "risk_level": "low", "spelling_score": 4, "analyses": [{"source": "body", "language_detected": "en", "total_words": 117, "words_checked": 47, "misspelled_count": 3, "error_rate": 0.064, "error_rate_pct": 6.4, "misspelled_words": ["afuera", "organizacion", "proviene"], "suggestions": {"afuera": ["after", "afters", "aludra"], "organizacion": ["organization"], "proviene": ["proline", "propene", "proven"]}, "writing_quality": {"sentence_count": 10, "avg_sentence_length": 15.1, "caps_words_count": 4, "caps_ratio": 0.026, "exclamation_count": 0, "question_count": 0, "language_mixing": false, "weird_punctuation": false}, "risk_level": "low"}]}	\N	{"classification": "Malicious \\u2013 Phishing (BEC / Business Email Compromise)", "severity": "LOW", "visual_indicators": [{"indicator": "Lenguaje gen\\u00e9rico", "detail": "Saludo impersonal ('Dear Sir/Madam') \\u2014 ausencia de personalizaci\\u00f3n", "impact": "Correos leg\\u00edtimos B2B usan nombres espec\\u00edficos"}, {"indicator": "Invitaci\\u00f3n no solicitada", "detail": "Invitaci\\u00f3n a registrarse como proveedor para proyectos internacionales", "impact": "T\\u00e1ctica com\\u00fan en fraude a proveedores (supplier fraud)"}, {"indicator": "Horizonte temporal atractivo", "detail": "Menciona proyectos futuros (2025/2026) para generar urgencia e inter\\u00e9s", "impact": "Gancho emocional t\\u00edpico de estafas"}, {"indicator": "Llamado a acci\\u00f3n indirecto", "detail": "'Request the Vendors Questionnaire / EOI' \\u2014 solicita que la v\\u00edctima inicie contacto", "impact": "Evita levantar sospechas al no incluir enlaces directos en primera instancia"}, {"indicator": "Contenido duplicado", "detail": "Se detectaron 4 bloque(s) de texto identico repetido(s) 2 o mas veces", "impact": "Indicio de correo generado por script automatizado de spam o phishing"}, {"indicator": "Dominio corporativo no verificable", "detail": "Display name menciona 'ARAMCO' pero dominio es 'coomeva.com.co>'", "impact": "Dominio real no corresponde a la empresa mencionada"}], "header_forensics": [{"campo": "From", "usuario_ve": "ARAMCO UAE PROJECT", "realidad": "fernando_caviedes@coomeva.com.co", "anomalia": "Display name no coincide con dominio"}], "received_chain": [], "internet_header_analysis": {}, "content_analysis": [{"elemento": "Asunto con tag [EXTERNAL]", "observacion": "Tag agregado autom\\u00e1ticamente por sistemas de correo", "interpretacion": "Si el correo es 'externo' pero From == To (mismo dominio), hay inconsistencia"}, {"elemento": "Nombre sospechoso: 'Sultan'", "observacion": "Nombre gen\\u00e9rico de autoridad", "interpretacion": "T\\u00e1ctica de ingenier\\u00eda social para dar falsa credibilidad"}], "correlation_findings": [{"tipo": "Dominio del From", "valor": "coomeva.com.co>", "nota": "Dominio que aparece en el campo From visible"}], "structural_rules": [], "intent_analysis": {"objetivo_primario": "Hacer que la v\\u00edctima inicie contacto", "tactica": "Phishing indirecto (evita enlaces sospechosos en primer mensaje)", "vector_inicial": "Invitaci\\u00f3n aparentemente leg\\u00edtima a oportunidad de negocio", "siguiente_paso": "Solicitar informaci\\u00f3n confidencial, datos bancarios, o pago adelantado"}, "url_mismatch_findings": [], "anomaly_score": 0, "case_summary": "CLASIFICACI\\u00d3N: Malicious \\u2013 Phishing (BEC / Business Email Compromise)\\nINDICADORES VISUALES: 6 detectados\\nSCORE DE ANOMAL\\u00cdA ESTRUCTURAL: 0/100"}	2026-05-19 14:59:43.956344+00	2026-05-19 14:59:46.061131+00	4.899232625961304
2	2015-11-06-traffic-analysis-exercise-email-03.eml	161587	01f3b8ef644a51da707a007ab74a57c28e0f08f642904abdec2483f5418faf03	Important Information About Your Card Membership!	American Express Alerts <AMEXPGNEUSCN0006006@verizon.net>		2015-11-06 19:47:06+00	COMPLETED	PHISHING	71	["134.96.214.28"]	[]	["http://www.w3c.org/TR/1999/REC-html401-19991224/loose.dtd", "http://www208.americanexpress.com/axp/bu_logos/2008/bluebox.gif", "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www.americanexpress.com/contactus", "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=http://www.americanexpress.com/privacy", "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www212.americanexpress.com/dsmlive/dsm/dom/us/addustoyouraddressbook.do?vgnextoid=46c001cc1e65b110VgnVCM100000defaad94RCRD"]	["www.w3c.org", "www208.americanexpress.com", "www.americanexpress.com"]	t	1	[{"filename": "AmericanExpress.html", "size": 109029, "extension": "html", "content_type": "application/octet-stream", "hash": "dca9c268a7552d530ba7e64954a2b97500295c4b17eca9f0736e272c281d5c01", "is_suspicious": false, "zip_contents": [], "virustotal": {"available": true, "found": true, "malicious": 3, "suspicious": 0, "harmless": 0, "undetected": 57, "total_engines": 60, "detected_by": ["Cynet", "F-Secure", "Avira"], "is_malicious": true, "threat_names": ["Phishing.PHISH/AmericanExpress.A", "Malicious (score: 99)", "PHISH/AmericanExpress.A"], "type_description": "HTML", "meaningful_name": "AmericanExpress.html"}, "forensics": {"file_type_detected": "HTML", "extension_claimed": "html", "extension_mismatch": false, "evidence": []}, "preview_b64": null, "preview_type": null}]	{"134.96.214.28": {"ip_address": "134.96.214.28", "abuse_score": 0, "is_malicious": false, "is_vpn": false, "is_tor": false, "country": "DE", "isp": "Verein Zur Foerderung Eines Deutschen Forschungsnetzes E.V.", "city": "Sankt Johann", "region": "Rhineland-Palatinate", "org": "Universitaet Des Saarlandes", "lat": 50.3476988, "lon": 7.1970293, "is_proxy": false, "is_hosting": false, "otx": {"available": true, "pulse_count": 0, "is_known_threat": false, "threat_names": [], "country": "DE", "asn": "AS680 verein zur foerderung eines deutschen forschungsnetzes e.v."}, "shodan": {"error": "Shodan lookup failed"}}}	{"http://www.w3c.org/TR/1999/REC-html401-19991224/loose.dtd": {"available": true, "found": true, "url": "http://www.w3c.org/TR/1999/REC-html401-19991224/loose.dtd", "malicious": 0, "suspicious": 0, "harmless": 60, "is_malicious": false, "categories": {"BitDefender": "computersandsoftware", "Sophos": "information technology", "Forcepoint ThreatSeeker": "information technology"}, "final_url": "https://www.w3.org/TR/1999/REC-html401-19991224/loose.dtd", "redirect_detected": true, "redirect_url": "https://www.w3.org/TR/1999/REC-html401-19991224/loose.dtd"}, "http://www208.americanexpress.com/axp/bu_logos/2008/bluebox.gif": {"available": true, "found": true, "url": "http://www208.americanexpress.com/axp/bu_logos/2008/bluebox.gif", "malicious": 0, "suspicious": 0, "harmless": 67, "is_malicious": false, "categories": {"BitDefender": "onlinepay", "Sophos": "financial services", "Forcepoint ThreatSeeker": "financial data and services", "Xcitium Verdict Cloud": "finance & investment"}, "final_url": "https://www.aexp-static.com/cdaas/axp/bu_logos/2008/bluebox.gif", "redirect_detected": true, "redirect_url": "https://www.aexp-static.com/cdaas/axp/bu_logos/2008/bluebox.gif"}, "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www.americanexpress.com/contactus": {"available": true, "found": true, "url": "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www.americanexpress.com/contactus", "malicious": 0, "suspicious": 0, "harmless": 59, "is_malicious": false, "categories": {"BitDefender": "financial", "Websense ThreatSeeker": "financial data and services"}, "final_url": "http://www.americanexpress.com/us/content/contact-us/personal-cards.html?page=1", "redirect_detected": true, "redirect_url": "http://www.americanexpress.com/us/content/contact-us/personal-cards.html?page=1"}, "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=http://www.americanexpress.com/privacy": {"available": true, "found": true, "url": "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=http://www.americanexpress.com/privacy", "malicious": 0, "suspicious": 0, "harmless": 60, "is_malicious": false, "categories": {"BitDefender": "financial", "Forcepoint ThreatSeeker": "financial data and services"}, "final_url": "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=http://www.americanexpress.com/privacy"}, "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www212.americanexpress.com/dsmlive/dsm/dom/us/addustoyouraddressbook.do?vgnextoid=46c001cc1e65b110VgnVCM100000defaad94RCRD": {"available": true, "found": true, "url": "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www212.americanexpress.com/dsmlive/dsm/dom/us/addustoyouraddressbook.do?vgnextoid=46c001cc1e65b110VgnVCM100000defaad94RCRD", "malicious": 0, "suspicious": 0, "harmless": 60, "is_malicious": false, "categories": {"BitDefender": "financial", "Forcepoint ThreatSeeker": "financial data and services"}, "final_url": "http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www212.americanexpress.com/dsmlive/dsm/dom/us/addustoyouraddressbook.do?vgnextoid=46c001cc1e65b110VgnVCM100000defaad94RCRD"}}	none	none	none	{'Received': 'from Unknown (e-gf-a.htw-saarland.de [134.96.214.28])\\tby itz-mail.htw-saarland.de (8.14.5/8.14.5) with ESMTP id tA6Jo19x008345;\\tFri, 6 Nov 2015 20:50:02 +0100 (CET)', 'Message-ID': '<54F3B54B83434CCFBAC29699E633E6A6@uvuu>', 'From': 'American Express Alerts <AMEXPGNEUSCN0006006@verizon.net>', 'Subject': 'Important Information About Your Card Membership!', 'Date': 'Fri, 06 Nov 2015 19:47:06 -0000', 'MIME-Version': '1.0', 'Content-Type': 'multipart/mixed; boundary="----=_NextPart_000_0412_01D11888.DCA9CEF0"', 'X-Mailer': 'Microsoft Windows Mail 6.0.6001.18000'}	\n\n\nImportant Information About Your Card Membership\nIntended For your security:\n\n\n\n\nDear Customer,\n\nPlease note that we have introduced a new online authentication procedures in order to protect the private information of our customers.\n\nYou are required to confirm your online details with us as you will not be able to have access to your accounts until this has been done.\n\nKindly open the attachment to confirm your online details.\n\nOnce you've completed this you'll be able to manage your money whenever you want, giving you more control of your finances.\n\nSincerely,\n\nAmerican Express Customer Care\n\n\n\n\n\n\nContact Customer Service|View Our Privacy Statement|Add Us to Your Address Book\n\n\n© 2015 American Express. All rights reserved.\n\nAGNEUSCN0006008\n	<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3c.org/TR/1999/REC-html401-19991224/loose.dtd">\n<HTML xmlns="http://www.w3.org/1999/xhtml"><HEAD><TITLE>AGNEUSCN0006002</TITLE>\n<META content="text/html; charset=utf-8" http-equiv=Content-Type>\n<STYLE type=text/css>.auto-style1 {\n\tFONT-FAMILY: Arial; COLOR: black; FONT-SIZE: 11pt\n}\n.auto-style2 {\n\tFONT-SIZE: 11pt\n}\n.auto-style3 {\n\tFONT-SIZE: 9pt\n}\n</STYLE>\n\n<META name=GENERATOR content="-[OUTLOOK_VER]-">\n<BODY>\n<TABLE border=0 cellSpacing=0 cellPadding=0 width=693>\n  <TBODY>\n  <TR>\n    <TD bgColor=#ddeefa height=25 width=693 colSpan=9></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=1 width=30>\n    <TD bgColor=#999999 height=1 width=629 colSpan=6>\n    <TD bgColor=#ddeefa height=1 width=34 colSpan=2></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=14 width=30>\n    <TD bgColor=#999999 height=14 width=1>\n    <TD bgColor=#ffffff height=14 width=458 colSpan=2>\n    <TD bgColor=#ebebeb height=14 width=170 colSpan=3>\n    <TD bgColor=#999999 height=14 width=4>\n    <TD bgColor=#ddeefa height=14 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=25 width=30>\n    <TD bgColor=#999999 height=25 width=1>\n    <TD bgColor=#ffffff height=25 width=30>\n    <TD bgColor=#ffffff height=25 width=398>\n      <P \n      style="LINE-HEIGHT: 14pt; FONT-FAMILY: Arial; COLOR: #0077c3; FONT-SIZE: 13.5pt">Important \n      Information About Your Card Membership</P></TD>\n    <TD bgColor=#ebebeb height=25 width=14>\n    <TD bgColor=#ebebeb height=30 width=142 align=left><IMG \n      style="BORDER-BOTTOM-STYLE: none; BORDER-RIGHT-STYLE: none; DISPLAY: block; BORDER-TOP-STYLE: none; BORDER-LEFT-STYLE: none" \n      alt="" \n      src="http://www208.americanexpress.com/axp/bu_logos/2008/bluebox.gif"></TD>\n    <TD bgColor=#ebebeb height=25 width=14>\n    <TD bgColor=#999999 height=25 width=4>\n    <TD bgColor=#ddeefa height=25 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=20 width=30>\n    <TD bgColor=#999999 height=20 width=1>\n    <TD bgColor=#ffffff height=20 width=458 colSpan=2>\n    <TD bgColor=#ebebeb height=20 width=14>\n    <TD bgColor=#ebebeb height=20 width=142 align=left>\n      <P style="FONT-FAMILY: Arial; padding-before: 10pt" \n      class=auto-style3><B>Intended For your security:<BR clear=none>\n      <HR color=#c2c2c2 SIZE=1 width=142 xmlns="">\n      </B>\n      <P></P></TD>\n    <TD bgColor=#ebebeb height=20 width=14>\n    <TD bgColor=#999999 height=20 width=4>\n    <TD bgColor=#ddeefa height=20 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=20 width=30>\n    <TD bgColor=#999999 height=20 width=1>\n    <TD bgColor=#ffffff height=20 width=30>\n    <TD bgColor=#ffffff height=20 vAlign=top width=398>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>Dear Customer,</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>&nbsp;</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>Please note that we have introduced a new online \n      authentication procedures in order to protect the private information of \n      our customers.</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>&nbsp;</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2 align=left>You are required to confirm your online \n      details with us as you will not be able to have access to your accounts \n      until this has been done.</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2 align=left>&nbsp;</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P style="MARGIN-TOP: 0px; MARGIN-BOTTOM: 0px" \n      class=auto-style1><STRONG>Kindly open the attachment to confirm your \n      online details.</STRONG></P>\n      <P style="MARGIN-TOP: 0px; MARGIN-BOTTOM: 0px" \nclass=auto-style1>&nbsp;</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>Once you've completed this you'll be able to manage your \n      money whenever you want, giving you more control of your finances.</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>&nbsp;</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black" \n      class=auto-style2>Sincerely,<BR clear=none><BR clear=none>American Express \n      Customer Care</P>\n      <P \n      style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: black; FONT-SIZE: 10pt"></P></TD>\n    <TD bgColor=#ebebeb height=20 width=14>\n    <TD bgColor=#ebebeb height=20 vAlign=top width=142><BR clear=none>\n      <HR color=#c2c2c2 SIZE=1 width=142 xmlns="">\n    </TD>\n    <TD bgColor=#ebebeb height=20 width=14>\n    <TD bgColor=#999999 height=20 width=4>\n    <TD bgColor=#ddeefa height=20 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=24 width=30>\n    <TD bgColor=#999999 height=24 width=1>\n    <TD bgColor=#ffffff height=24 width=458 colSpan=2>\n    <TD bgColor=#ebebeb height=24 width=170 colSpan=3>\n    <TD bgColor=#999999 height=24 width=4>\n    <TD bgColor=#ddeefa height=24 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=4 width=31 colSpan=2>\n    <TD bgColor=#999999 height=4 width=632 colSpan=6>\n    <TD bgColor=#ddeefa height=4 width=30></TD>\n  <TR>\n    <TD bgColor=#ddeefa height=25 width=693 colSpan=9></TD>\n  <TR>\n    <TD bgColor=#ffffff width=663 colSpan=9>\n      <TABLE width=663>\n        <TBODY>\n        <TR>\n          <TD bgColor=#ffffff height=20 width=61>\n          <TD bgColor=#ffffff height=20 width=572>\n            <P \n            style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: gray; FONT-SIZE: 8pt"></P>\n            <TABLE cellSpacing=0 cellPadding=0 width="100%">\n              <TBODY>\n              <TR height=0.529166658719381cm>\n                <TD width="27.71%">\n                  <P \n                  style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: gray; FONT-SIZE: 8pt"><A \n                  href="http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www.americanexpress.com/contactus" \n                  shape=rect>Contact Customer Service</A></P></TD>\n                <TD width="5.43%">\n                  <P \n                  style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: blue; FONT-SIZE: 8pt">|</P></TD>\n                <TD width="29.84%">\n                  <P \n                  style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: gray; FONT-SIZE: 8pt"><A \n                  href="http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=http://www.americanexpress.com/privacy" \n                  shape=rect>View Our Privacy Statement</A></P></TD>\n                <TD width="5.43%">\n                  <P \n                  style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: blue; FONT-SIZE: 8pt">|</P></TD>\n                <TD width="31.59%">\n                  <P \n                  style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: gray; FONT-SIZE: 8pt"><A \n                  href="http://www.americanexpress.com/Tracking?mid=RBC20150911062002SCN0002260&msrc=MYCA&url=https://www212.americanexpress.com/dsmlive/dsm/dom/us/addustoyouraddressbook.do?vgnextoid=46c001cc1e65b110VgnVCM100000defaad94RCRD" \n                  shape=rect>Add Us to Your Address \n            Book</A></P></TD></TR></TBODY></TABLE>\n            <P \n            style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; COLOR: gray; FONT-SIZE: 8pt"><BR \n            clear=none>© 2015 American Express. All rights reserved.</P>\n            <P \n            style="MARGIN-TOP: 0px; FONT-FAMILY: Arial; MARGIN-BOTTOM: 0px; FONT-SIZE: 8pt"><BR \n            clear=none>AGNEUSCN0006008</P></TD>\n          <TD bgColor=#ffffff height=20 \n  width=30></TD></TR></TBODY></TABLE></TD></TR></TBODY></TABLE></BODY></HTML>\n	{"score": 71, "subject_analysis": {"score": 0, "findings": [], "is_suspicious": false}, "sender_analysis": {"score": 40, "findings": ["\\u26a0\\ufe0f SPOOFING: Display name 'American Express Alerts' pero dominio 'verizon.net' no coincide"], "is_suspicious": true, "display_name": "American Express Alerts", "email": "AMEXPGNEUSCN0006006@verizon.net", "domain": "verizon.net"}, "signature_analysis": {"score": 0, "findings": [], "has_signature": true, "signature_text": "Sincerely,\\n\\nAmerican Express Customer Care\\n\\n\\n\\n\\n\\n\\nContact Customer Service|View Our Privacy Statement|Add Us to Your Address Book\\n\\n\\n\\u00a9 2015 American Express. All rights reserved.\\n\\nAGNEUSCN0006008"}, "body_analysis": {"findings": ["Saludo gen\\u00e9rico (no personalizado)"], "sensitive_keywords": []}, "header_findings": [], "typosquatting_findings": [], "is_newsletter": false, "ransomware_findings": [], "url_anchor_mismatches": []}	{"score": 15, "ransomware_score": 0, "ransomware_findings": []}	{"score": 19, "spam_findings": []}	Facturas o confirmaciones falsas	phishing. Score: 71/100. ⚠️ SPOOFING: Display name 'American Express Alerts' pero dominio 'verizon.net' no coincide; Autenticación: sin registros SPF/DKIM; Scores internos: phishing 71, malware 15, spam 19.	71	["NO hacer clic en ning\\u00fan enlace del correo", "NO ingresar credenciales en ninguna p\\u00e1gina vinculada desde este correo", "Verificar la solicitud por un canal alternativo (tel\\u00e9fono, portal oficial)", "Verificar la factura con el proveedor real por tel\\u00e9fono antes de pagar", "Comparar los datos bancarios con registros anteriores del proveedor", "Escanear los adjuntos con antivirus antes de abrir en caso de duda", "Verificar los enlaces en un servicio sandbox (ej: URLScan.io) antes de visitar"]	\N	{"reply_to": null, "return_path": null, "x_mailer": "Microsoft Windows Mail 6.0.6001.18000", "x_originating_ip": null, "reply_to_mismatch": false, "return_path_mismatch": false, "x_mailer_suspicious": false, "findings": []}	{"available": true, "language_detected": "en", "global_error_rate": 0.0, "global_error_rate_pct": 0.0, "total_words_analyzed": 96, "total_misspelled": 0, "risk_level": "low", "spelling_score": 0, "analyses": [{"source": "body", "language_detected": "en", "total_words": 96, "words_checked": 42, "misspelled_count": 0, "error_rate": 0.0, "error_rate_pct": 0.0, "misspelled_words": [], "suggestions": {}, "writing_quality": {"sentence_count": 7, "avg_sentence_length": 16.7, "caps_words_count": 0, "caps_ratio": 0.0, "exclamation_count": 0, "question_count": 0, "language_mixing": false, "weird_punctuation": false}, "risk_level": "low"}]}	\N	{"classification": "Malicious \\u2013 phishing", "severity": "LOW", "visual_indicators": [{"indicator": "Lenguaje gen\\u00e9rico", "detail": "Saludo impersonal ('Dear Sir/Madam') \\u2014 ausencia de personalizaci\\u00f3n", "impact": "Correos leg\\u00edtimos B2B usan nombres espec\\u00edficos"}], "header_forensics": [{"campo": "From", "usuario_ve": "American Express Alerts", "realidad": "AMEXPGNEUSCN0006006@verizon.net", "anomalia": "Display name no coincide con dominio"}, {"campo": "X-Mailer", "usuario_ve": "(oculto)", "realidad": "Microsoft Windows Mail 6.0.6001.18000", "anomalia": null}], "received_chain": [{"raw": "from Unknown (e-gf-a.htw-saarland.de [134.96.214.28])\\tby itz-mail.htw-saarland.de (8.14.5/8.14.5) with ESMTP id tA6Jo19x008345;\\tFri, 6 Nov 2015 20:50:02 +0100 (CET)", "from_host": "Unknown", "by_host": "itz-mail.htw-saarland.de", "ip": "134.96.214.28", "timestamp": "Fri, 6 Nov 2015 20:50:02 +0100 (CET)", "protocol": "ESMTP", "tls": false}], "internet_header_analysis": {"hop_count": 1, "first_hop_ip": "134.96.214.28", "first_hop_host": "Unknown", "last_hop_host": "itz-mail.htw-saarland.de", "tls_hops": 0, "anomalies": ["Ning\\u00fan salto usa TLS/SSL. El correo viaj\\u00f3 sin cifrado entre servidores."], "summary": "El correo recorrio 1 servidor(es) desde Unknown hasta itz-mail.htw-saarland.de. Calidad TLS: Ninguna (0/1 saltos cifrados).", "tls_coverage_pct": 0, "tls_quality": "Ninguna", "hop_quality": [{"hop": 1, "role": "Origen", "from": "Unknown", "by": "itz-mail.htw-saarland.de", "ip": "134.96.214.28", "tls": false, "timestamp": "Fri, 6 Nov 2015 20:50:02 +0100 (CET)", "flags": ["Sin TLS"]}]}, "content_analysis": [], "correlation_findings": [{"tipo": "Dominio del From", "valor": "verizon.net>", "nota": "Dominio que aparece en el campo From visible"}, {"tipo": "IP de origen (primer Received)", "valor": "134.96.214.28", "nota": "Ubicaci\\u00f3n: Sankt Johann, DE \\u2014 ISP: Verein Zur Foerderung Eines Deutschen Forschungsnetzes E.V."}, {"tipo": "Consistencia dominio \\u2194 pa\\u00eds IP", "valor": "TLD .NET> \\u2014 IP en DE", "nota": "Verificar si el pa\\u00eds del servidor corresponde al TLD del dominio"}, {"tipo": "Dominios en enlaces", "valor": "www.w3c.org, www208.americanexpress.com, www.americanexpress.com", "nota": "Verificar si coinciden con el dominio del remitente"}], "structural_rules": [], "intent_analysis": {"objetivo_primario": "", "tactica": "", "vector_inicial": "", "siguiente_paso": ""}, "url_mismatch_findings": [], "anomaly_score": 0, "case_summary": "CLASIFICACI\\u00d3N: Malicious \\u2013 phishing\\nINDICADORES VISUALES: 1 detectados\\nSCORE DE ANOMAL\\u00cdA ESTRUCTURAL: 0/100"}	2026-05-19 15:03:48.794065+00	2026-05-19 15:03:49.832386+00	21.135224103927612
3	2015-11-06-traffic-analysis-exercise-email-02.eml	123313	5716527a19b1ac67c2620e6910632533ef065b1f22908ffdedc1869cc69a33ee	Payment Notification	Mark Hoffa <messages.5373970.157964.7c0a97a59f@messages.netsuite.com>	Arthur Stoyt <arthur.stoyt@turkey-mania.com>	2015-11-06 11:37:24+00	COMPLETED	MALWARE	99	["180.155.37.168", "2.2.3.49"]	[]	["https://system.netsuite.com/"]	["system.netsuite.com"]	t	1	[{"filename": "Bill Payment_000010818.xls", "size": 88064, "extension": "xls", "content_type": "application/octet-stream", "hash": "5be589570751f4d8ead65ec9ce502637464568eca45f35dca61a195e6cb35f90", "is_suspicious": false, "zip_contents": [], "virustotal": {"available": true, "found": true, "malicious": 49, "suspicious": 0, "harmless": 0, "undetected": 15, "total_engines": 64, "detected_by": ["Lionic", "Elastic", "MicroWorld-eScan", "ClamAV", "CAT-QuickHeal", "Skyhigh", "ALYac", "VIPRE", "Sangfor", "Arcabit"], "is_malicious": true, "threat_names": ["Static AI - Malicious OLE", "Trojan.Downloader.XLS.gen", "Trojan-Downloader.VBA.Agent", "Malicious (score: 99)", "Xls.Dropper.Agent-5280581-0"], "type_description": "MS Excel Spreadsheet", "meaningful_name": "Bill Payment_000010818.xls"}, "forensics": {"file_type_detected": "OLE2 (Office antiguo/MSI)", "extension_claimed": "xls", "extension_mismatch": false, "evidence": []}, "detected_as": "OLE2 (Office antiguo/MSI)", "preview_b64": null, "preview_type": null}]	{"180.155.37.168": {"ip_address": "180.155.37.168", "abuse_score": 0, "is_malicious": false, "is_vpn": false, "is_tor": false, "country": "CN", "isp": "China Telecom group", "city": "Shanghai", "region": "Shanghai", "org": "CHINANET SHANGHAI PROVINCE NETWORK", "lat": 31.230416, "lon": 121.473701, "is_proxy": false, "is_hosting": false, "otx": {"available": true, "pulse_count": 0, "is_known_threat": false, "threat_names": [], "country": "CN", "asn": "AS4812 china telecom (group)"}, "shodan": {"error": "Shodan lookup failed"}}, "2.2.3.49": {"ip_address": "2.2.3.49", "abuse_score": 0, "is_malicious": false, "is_vpn": false, "is_tor": false, "country": "US", "isp": "Oracle America Inc", "city": "Washington", "region": "District of Columbia", "org": "Oracle America Inc", "lat": 38.9071923, "lon": -77.0368707, "is_proxy": false, "is_hosting": false, "shodan": {"error": "Shodan lookup failed"}}}	{"https://system.netsuite.com/": {"available": true, "found": true, "url": "https://system.netsuite.com/", "malicious": 0, "suspicious": 0, "harmless": 62, "is_malicious": false, "categories": {"BitDefender": "business", "Sophos": "information technology", "Forcepoint ThreatSeeker": "information technology"}, "final_url": "https://system.netsuite.com/pages/customerlogin.jsp", "redirect_detected": true, "redirect_url": "https://system.netsuite.com/pages/customerlogin.jsp"}}	none	none	none	{'Received': 'from [180.155.37.168] ([180.155.37.168:1342] helo=[180.155.37.168])\\tby smtp.turkey-mania.com (envelope-from <messages.5373970.157964.7c0a97a59f@messages.netsuite.com>)\\t(ecelerity 2.2.3.49 r(42060/42061)) with ESMTP\\tid 1B/D7-09314-BF09C365; Fri, 06 Nov 2015 06:37:32 -0500', 'From': 'Mark Hoffa <messages.5373970.157964.7c0a97a59f@messages.netsuite.com>', 'To': 'Arthur Stoyt <arthur.stoyt@turkey-mania.com>', 'Subject': 'Payment Notification', 'Thread-Topic': 'Payment Notification', 'Thread-Index': 'AQHRGIeH/zPgL9g7dUu3O9btecPQWA==', 'Date': 'Fri, 06 Nov 2015 11:37:24 -0000', 'Message-ID': '<259724656.934490.7085993440320.JavaMail.release@backend017.svale.netledger.com>', 'Content-Language': 'en-GB', 'Content-Type': 'multipart/mixed; boundary="_004_2597246569344907085993440320JavaMailreleasebackend017sv_"', 'MIME-Version': '1.0'}	Dear Supplier,\r\n\r\nPlease find attached remittance advice for payment to be processed in your account today.\r\n\r\nKind Regards,\r\nAccounts\r\nKind Regards Macarthur Gas Pty Ltd.\r\n	<html>\r\n<head>\r\n<meta http-equiv="Content-Type" content="text/html; charset=utf-8">\r\n<base href="https://system.netsuite.com/">\r\n</head>\r\n<body style="font-family:Verdana,Arial,Helvetica,sans-serif;font-size:10pt;">\r\nDear Supplier,<br>\r\n<br>\r\nPlease find attached remittance advice for payment to be processed in your account today.<br>\r\n<br>\r\nKind Regards,<br>\r\nAccountsKind Regards Macarthur Gas Pty Ltd.\r\n</body>\r\n</html>\r\n	{"score": 35, "subject_analysis": {"score": 0, "findings": [], "is_suspicious": false}, "sender_analysis": {"score": 0, "findings": [], "is_suspicious": false, "display_name": "Mark Hoffa", "email": "messages.5373970.157964.7c0a97a59f@messages.netsuite.com", "domain": "messages.netsuite.com"}, "signature_analysis": {"score": 0, "findings": [], "has_signature": true, "signature_text": "Kind Regards,\\nAccounts\\nKind Regards Macarthur Gas Pty Ltd."}, "body_analysis": {"findings": [], "sensitive_keywords": []}, "header_findings": [], "typosquatting_findings": [], "is_newsletter": false, "ransomware_findings": [], "url_anchor_mismatches": []}	{"score": 60, "ransomware_score": 10, "ransomware_findings": []}	{"score": 0, "spam_findings": []}	Malware por adjunto	Malware confirmado por VirusTotal (49 motores): Static AI - Malicious OLE, Trojan.Downloader.XLS.gen, Trojan-Downloader.VBA.Agent. Score: 99/100.	99	["NO abrir ni ejecutar ning\\u00fan archivo adjunto del correo", "Eliminar el correo sin interactuar con \\u00e9l y vaciarlo de la papelera", "Reportar el correo al equipo de seguridad con el archivo en cuarentena", "Ejecutar an\\u00e1lisis antivirus completo en el equipo receptor", "Escanear los adjuntos con antivirus antes de abrir en caso de duda", "Verificar los enlaces en un servicio sandbox (ej: URLScan.io) antes de visitar"]	\N	{"reply_to": null, "return_path": null, "x_mailer": null, "x_originating_ip": null, "reply_to_mismatch": false, "return_path_mismatch": false, "x_mailer_suspicious": false, "findings": []}	{"available": true, "language_detected": "en", "global_error_rate": 0.0, "global_error_rate_pct": 0.0, "total_words_analyzed": 22, "total_misspelled": 0, "risk_level": "low", "spelling_score": 0, "analyses": [{"source": "body", "language_detected": "en", "total_words": 22, "words_checked": 8, "misspelled_count": 0, "error_rate": 0.0, "error_rate_pct": 0.0, "misspelled_words": [], "suggestions": {}, "writing_quality": {"sentence_count": 2, "avg_sentence_length": 12.5, "caps_words_count": 0, "caps_ratio": 0.0, "exclamation_count": 0, "question_count": 0, "language_mixing": false, "weird_punctuation": false}, "risk_level": "low"}]}	\N	{"classification": "Malicious \\u2013 Phishing (BEC / Supplier Fraud)", "severity": "LOW", "visual_indicators": [], "header_forensics": [{"campo": "From", "usuario_ve": "Mark Hoffa", "realidad": "messages.5373970.157964.7c0a97a59f@messages.netsuite.com", "anomalia": "Display name no coincide con dominio"}], "received_chain": [{"raw": "from [180.155.37.168] ([180.155.37.168:1342] helo=[180.155.37.168])\\tby smtp.turkey-mania.com (envelope-from <messages.5373970.157964.7c0a97a59f@messages.netsuite.com>)\\t(ecelerity 2.2.3.49 r(42060/42061)) with ESMTP\\tid 1B/D7-09314-BF09C365; Fri, 06 Nov 2015 06:37:32 -0500", "from_host": null, "by_host": "smtp.turkey-mania.com", "ip": "180.155.37.168", "timestamp": "Fri, 06 Nov 2015 06:37:32 -0500", "protocol": "ESMTP", "tls": false}], "internet_header_analysis": {"hop_count": 1, "first_hop_ip": "180.155.37.168", "first_hop_host": null, "last_hop_host": "smtp.turkey-mania.com", "tls_hops": 0, "anomalies": ["Ning\\u00fan salto usa TLS/SSL. El correo viaj\\u00f3 sin cifrado entre servidores."], "summary": "El correo recorrio 1 servidor(es) desde 180.155.37.168 hasta smtp.turkey-mania.com. Calidad TLS: Ninguna (0/1 saltos cifrados).", "tls_coverage_pct": 0, "tls_quality": "Ninguna", "hop_quality": [{"hop": 1, "role": "Origen", "from": "180.155.37.168", "by": "smtp.turkey-mania.com", "ip": "180.155.37.168", "tls": false, "timestamp": "Fri, 06 Nov 2015 06:37:32 -0500", "flags": ["Sin TLS"]}]}, "content_analysis": [{"elemento": "Cuerpo breve y gen\\u00e9rico", "observacion": "173 caracteres totales", "interpretacion": "Contenido minimalista t\\u00edpico de phishing masivo"}], "correlation_findings": [{"tipo": "Dominio del From", "valor": "messages.netsuite.com>", "nota": "Dominio que aparece en el campo From visible"}, {"tipo": "IP de origen (primer Received)", "valor": "180.155.37.168", "nota": "Ubicaci\\u00f3n: Shanghai, CN \\u2014 ISP: China Telecom group"}, {"tipo": "Consistencia dominio \\u2194 pa\\u00eds IP", "valor": "TLD .COM> \\u2014 IP en CN", "nota": "Verificar si el pa\\u00eds del servidor corresponde al TLD del dominio"}, {"tipo": "Dominios en enlaces", "valor": "system.netsuite.com", "nota": "Verificar si coinciden con el dominio del remitente"}], "structural_rules": [], "intent_analysis": {"objetivo_primario": "Establecer contacto inicial con v\\u00edctima potencial", "tactica": "Supplier Fraud / Invoice Fraud (fraude a proveedores)", "vector_inicial": "Invitaci\\u00f3n aparentemente leg\\u00edtima a oportunidad de negocio", "siguiente_paso": "Solicitar informaci\\u00f3n confidencial, datos bancarios, o pago adelantado"}, "url_mismatch_findings": [], "anomaly_score": 0, "case_summary": "CLASIFICACI\\u00d3N: Malicious \\u2013 Phishing (BEC / Supplier Fraud)\\nSCORE DE ANOMAL\\u00cdA ESTRUCTURAL: 0/100"}	2026-05-19 16:41:50.566901+00	2026-05-19 16:41:53.799519+00	41.800079345703125
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password_hash, role, is_active, created_at) FROM stdin;
1	dmoralem	$2b$12$2AZB5RyR44oPe3IrPlpV5ekiztAmKRzTkTJ6ti30lL7HjvN3XCoxy	ADMIN	t	2026-05-19 14:09:39.487094+00
\.


--
-- Name: api_configs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.api_configs_id_seq', 8, true);


--
-- Name: email_analyses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.email_analyses_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: api_configs api_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_configs
    ADD CONSTRAINT api_configs_pkey PRIMARY KEY (id);


--
-- Name: api_configs api_configs_service_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_configs
    ADD CONSTRAINT api_configs_service_key_key UNIQUE (service_key);


--
-- Name: email_analyses email_analyses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_analyses
    ADD CONSTRAINT email_analyses_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_email_analyses_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_analyses_created_at ON public.email_analyses USING btree (created_at);


--
-- Name: ix_email_analyses_file_hash; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_analyses_file_hash ON public.email_analyses USING btree (file_hash);


--
-- Name: ix_email_analyses_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_analyses_id ON public.email_analyses USING btree (id);


--
-- Name: ix_email_analyses_sender; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_analyses_sender ON public.email_analyses USING btree (sender);


--
-- Name: ix_email_analyses_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_analyses_status ON public.email_analyses USING btree (status);


--
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- Name: ix_users_username; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_users_username ON public.users USING btree (username);


--
-- PostgreSQL database dump complete
--

\unrestrict zuFB5H3CK3ikyKobDZtYgaaeB5o0qOUHOhfvTBJyzilzEyYR2hapRrW4fULZqyl


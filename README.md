# email-final
bash
cat /mnt/user-data/outputs/README.md

Salida
# Fauxand — Plataforma de Análisis de Correo Sospechoso

![Estado](https://img.shields.io/badge/estado-producción-brightgreen)
![Python](https://img.shields.io/badge/Python-3.11%2B-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)

Plataforma SaaS de análisis forense de correos electrónicos desarrollada para equipos de operaciones de seguridad (SOC). Permite subir archivos `.eml` y `.msg`, analizarlos con un motor de detección multicapa, correlacionar con fuentes de inteligencia de amenazas externas y generar reportes profesionales con el diseño SONDA.

---

## Tabla de contenidos

- [Características principales](#características-principales)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Variables de entorno](#variables-de-entorno)
- [Flujo de análisis](#flujo-de-análisis)
- [Motor de detección](#motor-de-detección)
- [API Reference](#api-reference)
- [Roles y permisos](#roles-y-permisos)
- [Servicios de inteligencia de amenazas](#servicios-de-inteligencia-de-amenazas)
- [Generación de reportes](#generación-de-reportes)
- [Frontend](#frontend)
- [Guía de uso](#guía-de-uso)
- [Solución de problemas](#solución-de-problemas)

---

## Características principales

- **Análisis multicapa**: motor de heurísticas + correlación con VirusTotal, AbuseIPDB, AlienVault OTX, Shodan, URLScan.io
- **Detección de amenazas**: phishing, malware, ransomware, spam, BEC (Business Email Compromise)
- **Análisis forense**: case study completo con cadena Received, cobertura TLS, hallazgos de integridad
- **Análisis ortográfico** en español e inglés para detectar correos generados automáticamente
- **Mapa de geolocalización** de IPs origen
- **Reporte SONDA**: documento Word/PDF con diseño profesional generado con `python-docx`
- **Enriquecimiento con IA**: integración opcional con OpenAI GPT-4 y Anthropic Claude
- **Panel de progreso en tiempo real** vía Redis pub/sub durante el análisis
- **Multi-rol**: admin, analista y usuario básico con control de acceso granular
- **Docker Compose**: despliegue completo con un solo comando

---

## Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE                              │
│              React 18 + Vite + Tailwind CSS                 │
│                     (puerto 5173)                           │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP / REST + SSE (progreso)
┌────────────────────────▼────────────────────────────────────┐
│                    BACKEND (FastAPI)                        │
│                     (puerto 8000)                           │
│                                                             │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │  API v1      │  │  Auth JWT   │  │  Schemas Pydantic│   │
│  │  endpoints   │  │             │  │  + validaciones  │   │
│  └──────┬───────┘  └─────────────┘  └──────────────────┘   │
│         │                                                   │
│  ┌──────▼────────────────────────────────────────────────┐  │
│  │              CAPA DE SERVICIOS                        │  │
│  │                                                       │  │
│  │  EmailParser → ThreatAnalyzer → ForensicAnalyzer     │  │
│  │  SpellService → ReportService → ChartService         │  │
│  │  VirusTotal / AbuseIPDB / OTX / Shodan / URLScan     │  │
│  │  AIAnalysisService (OpenAI / Claude — opcional)      │  │
│  └──────────────────────────────────────────────────────┘  │
│         │                          │                        │
│  ┌──────▼──────┐          ┌────────▼────────┐              │
│  │  PostgreSQL │          │  Celery Worker  │              │
│  │  (puerto    │          │  (análisis      │              │
│  │   5432)     │          │   asíncrono)    │              │
│  └─────────────┘          └────────┬────────┘              │
│                                    │                        │
│                           ┌────────▼────────┐              │
│                           │     Redis        │              │
│                           │  Broker + Cache  │              │
│                           │  (puerto 6379)   │              │
│                           └─────────────────┘              │
└─────────────────────────────────────────────────────────────┘
```

### Componentes principales

| Componente | Tecnología | Rol |
|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, TanStack Query | Interfaz de usuario SPA |
| **Backend API** | FastAPI 0.115, Python 3.11, Uvicorn | API REST asíncrona |
| **Worker** | Celery 5.4, Python | Procesamiento asíncrono de análisis |
| **Base de datos** | PostgreSQL 16, SQLAlchemy async, Alembic | Persistencia de datos |
| **Caché / Broker** | Redis 7 | Cola de tareas + pub/sub de progreso |
| **Reportes** | python-docx, LibreOffice (PDF), python-pptx | Generación de documentos |

---

## Estructura del proyecto

```
fauxand/
├── docker-compose.yml              # Orquestación completa
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic/                    # Migraciones de base de datos
│   ├── app/
│   │   ├── main.py                 # Arranque FastAPI + seed de datos iniciales
│   │   ├── api/v1/
│   │   │   ├── auth.py             # Login, usuarios, cambio de contraseña
│   │   │   ├── endpoints.py        # Análisis, reportes, estadísticas
│   │   │   └── settings.py         # Configuración de APIs externas
│   │   ├── core/
│   │   │   ├── auth.py             # JWT, roles, helpers de autorización
│   │   │   ├── config.py           # Configuración vía pydantic-settings
│   │   │   ├── database.py         # Engine async PostgreSQL
│   │   │   └── redis.py            # Cliente Redis
│   │   ├── models/
│   │   │   ├── email.py            # EmailAnalysis, ThreatType, AnalysisStatus
│   │   │   ├── user.py             # User, UserRole
│   │   │   └── api_config.py       # ApiConfig (servicios externos)
│   │   ├── schemas/                # Modelos Pydantic de request/response
│   │   ├── services/
│   │   │   ├── email_parser.py         # Parseo .eml / .msg
│   │   │   ├── threat_analyzer.py      # Motor de clasificación de amenazas
│   │   │   ├── forensic_analyzer.py    # Análisis forense completo
│   │   │   ├── spell_service.py        # Detección de errores ortográficos
│   │   │   ├── virustotal_service.py   # VirusTotal API
│   │   │   ├── otx_service.py          # AlienVault OTX API
│   │   │   ├── reputation.py           # AbuseIPDB
│   │   │   ├── shodan_service.py       # Shodan API
│   │   │   ├── urlscan_service.py      # URLScan.io API
│   │   │   ├── ipgeo_service.py        # Geolocalización de IPs
│   │   │   ├── ai_analysis_service.py  # Enriquecimiento IA (OpenAI / Claude)
│   │   │   ├── report_service.py       # Orquestador de generación de reportes
│   │   │   ├── sonda_report_builder.py # Generador DOCX diseño SONDA
│   │   │   ├── chart_service.py        # Gráficas para reportes estadísticos
│   │   │   └── presentation_service.py # Reportes PowerPoint
│   │   ├── tasks/
│   │   │   ├── celery_app.py       # Configuración Celery
│   │   │   └── email_tasks.py      # Tarea principal de análisis (14 pasos)
│   │   └── assets/
│   │       ├── logo_sonda.png
│   │       └── template.docx
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── App.tsx
        ├── context/AuthContext.tsx
        ├── services/api.ts
        ├── pages/
        │   ├── LoginPage.tsx
        │   ├── UploadPage.tsx          # Subida y re-análisis de correos
        │   ├── AnalysesList.tsx        # Historial de análisis
        │   ├── AnalysisDetail.tsx      # Detalle completo + evidencia + IOCs
        │   ├── Dashboard.tsx           # Estadísticas y gráficas
        │   ├── UsersPage.tsx           # Gestión de usuarios (solo admin)
        │   ├── ConfiguracionesPage.tsx # APIs externas + servicios de pago
        │   └── StatsReportPage.tsx     # Reportes de período
        └── components/
            ├── Sidebar.tsx             # Navegación + panel de perfil
            ├── ChangePasswordModal.tsx # Cambio de contraseña con validación
            ├── AnalysisTimeline.tsx    # Progreso del análisis en tiempo real
            ├── CaseStudyPanel.tsx      # Análisis forense expandible
            ├── IocPanel.tsx            # Indicadores de compromiso
            ├── ThreatGauge.tsx         # Medidor de puntaje visual
            ├── ThreatBadge.tsx
            ├── StatusBadge.tsx
            └── MitreTags.tsx           # Tácticas MITRE ATT&CK
```

---

## Requisitos

### Con Docker (recomendado)

- [Docker](https://www.docker.com/) 24+
- [Docker Compose](https://docs.docker.com/compose/) v2+
- 4 GB de RAM disponibles
- 10 GB de espacio en disco

### Sin Docker (local)

| Herramienta | Versión mínima |
|---|---|
| Python | 3.11+ |
| Node.js | 18+ |
| PostgreSQL | 14+ |
| Redis | 6+ |
| LibreOffice | 7+ (solo para exportar PDF) |

---

## Instalación y ejecución

### Opción A — Docker Compose (recomendada)

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/fauxand.git
cd fauxand

# 2. Crear el archivo de entorno
cp backend/.env.example backend/.env
# Editar backend/.env con tus valores (ver sección Variables de entorno)

# 3. Levantar todos los servicios
docker compose up --build

# 4. En otra terminal, aplicar migraciones
docker compose exec backend alembic upgrade head
```

El sistema queda disponible en:

| Servicio | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API Backend | http://localhost:8000 |
| Documentación API (Swagger) | http://localhost:8000/docs |
| Flower — monitor Celery | http://localhost:5555 |

> Las credenciales iniciales se definen con `ADMIN_USERNAME` y `ADMIN_PASSWORD` en el `.env`.

---

### Opción B — Ejecución local

```bash
# ── Backend ──────────────────────────────────────────────────────
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Editar .env con DATABASE_URL y REDIS_URL de tus instancias locales

alembic upgrade head            # Crear tablas
uvicorn app.main:app --reload   # Iniciar API en puerto 8000

# ── Worker Celery (nueva terminal) ───────────────────────────────
cd backend
source venv/bin/activate
celery -A app.tasks.celery_app worker --loglevel=info -P solo

# ── Frontend (nueva terminal) ────────────────────────────────────
cd frontend
npm install
npm run dev                     # Inicia en puerto 5173
```

---

## Variables de entorno

Archivo: `backend/.env`

### Obligatorias

| Variable | Descripción | Ejemplo |
|---|---|---|
| `SECRET_KEY` | Clave secreta para firmar JWT. Generar con `openssl rand -hex 32` | `a1b2c3d4...` |
| `DATABASE_URL` | Conexión PostgreSQL async | `postgresql+asyncpg://postgres:postgres@postgres:5432/email_analyzer` |
| `REDIS_URL` | Conexión Redis para caché y pub/sub | `redis://redis:6379/0` |
| `CELERY_BROKER_URL` | Redis como broker de tareas | `redis://redis:6379/1` |
| `CELERY_RESULT_BACKEND` | Redis para resultados de tareas | `redis://redis:6379/2` |
| `ADMIN_USERNAME` | Usuario administrador inicial | `admin` |
| `ADMIN_PASSWORD` | Contraseña del administrador inicial | `Admin1234!` |

### APIs de inteligencia de amenazas (opcionales pero recomendadas)

| Variable | Servicio | Obtener clave |
|---|---|---|
| `VIRUSTOTAL_API_KEY` | VirusTotal — 70+ motores antivirus para hashes y URLs | https://virustotal.com |
| `SHODAN_API_KEY` | Shodan — puertos y servicios de IPs | https://shodan.io |
| `ABUSEIPDB_API_KEY` | AbuseIPDB — reputación de IPs | https://abuseipdb.com |
| `URLSCAN_API_KEY` | URLScan.io — capturas y análisis de URLs | https://urlscan.io |
| `OTX_API_KEY` | AlienVault OTX — pulses de amenazas | https://otx.alienvault.com |

> Sin estas claves el análisis funciona con heurísticas. Las claves activan correlación con inteligencia externa.

### Umbrales de clasificación (opcionales)

| Variable | Defecto | Descripción |
|---|---|---|
| `PHISHING_SCORE_THRESHOLD` | `70` | Puntaje mínimo para clasificar como phishing |
| `MALWARE_SCORE_THRESHOLD` | `80` | Puntaje mínimo para clasificar como malware |
| `SPAM_SCORE_THRESHOLD` | `60` | Puntaje mínimo para clasificar como spam |

---

## Flujo de análisis

Cada correo se procesa de forma asíncrona en Celery con **14 pasos secuenciales**. El progreso se transmite al frontend en tiempo real vía Redis pub/sub.

```
Paso  0 — Parseando correo (.eml / .msg → campos estructurados)
Paso  1 — Calculando hash SHA-256 del archivo (deduplicación)
Paso  2 — Extrayendo campos básicos (asunto, remitente, destinatario, fecha)
Paso  3 — Extrayendo IPs, URLs y dominios del cuerpo y cabeceras
Paso  4 — Analizando cabeceras (SPF, DKIM, DMARC, Reply-To, X-Mailer)
Paso  5 — Procesando adjuntos (tipo MIME, extensión, hash SHA-256/SHA-1/MD5)
Paso  6 — VirusTotal + OTX para hashes de adjuntos y archivos dentro de ZIPs
Paso  7 — Reputación de IPs (Shodan, AbuseIPDB, OTX)
Paso  8 — OTX para dominios (pulses de amenazas)
Paso  9 — VirusTotal para URLs
Paso 10 — URLScan.io (capturas de pantalla de URLs sospechosas)
Paso 11 — Análisis ortográfico (detección de texto generado automáticamente)
Paso 12 — Análisis de amenazas final (motor de clasificación + overrides)
Paso 13 — Análisis forense (case study, TLS coverage, hop quality)
          └── Enriquecimiento IA (si hay clave OpenAI o Claude configurada)
```

### Overrides de seguridad

Después del análisis heurístico se aplican tres overrides que garantizan que la clasificación refleje la evidencia externa confirmada:

1. **VT malware**: si VirusTotal detecta malware en algún adjunto (incluyendo archivos dentro de ZIPs), el correo se clasifica como `MALWARE` con score proporcional al número de motores que lo detectaron.
2. **Dominio en listas negras**: si OTX confirma que un dominio es malicioso, se clasifica como `PHISHING` con score mínimo de 65.
3. **URL maliciosa**: si VirusTotal marca una URL como maliciosa, se clasifica como `PHISHING` con score mínimo de 70.

---

## Motor de detección

### Tipos de amenaza

| Tipo | Descripción |
|---|---|
| `MALWARE` | Adjunto malicioso, código ejecutable detectado |
| `PHISHING` | Suplantación de identidad, robo de credenciales |
| `RANSOMWARE` | Extorsión, cifrado de archivos, demanda de pago |
| `SPAM` | Contenido comercial no solicitado |
| `BEC` | Business Email Compromise — fraude financiero dirigido |
| `CLEAN` | Sin indicadores de amenaza |

### Listas de detección

El motor evalúa tres listas de keywords de forma independiente:

- **`PHISHING_KW`**: patrones de phishing y urgencia en inglés y español, incluyendo patrones BEC (*wire transfer*, *transferencia bancaria*, *gift card*, *are you available*, *estoy en reunion*, etc.)
- **`RANSOMWARE_KW`**: términos de extorsión, cifrado y amenazas legales (*file encryption*, *will result in*, *within 12 hours*, *legal escalation*, *archivos cifrados*, etc.)
- **`SPAM_KW`**: vocabulario comercial agresivo

### Detección de archivos disfrazados

El parser identifica archivos que simulan ser documentos pero contienen código ejecutable:

- Ejecutables PE (Windows) y ELF (Linux)
- Scripts PowerShell, Python, JavaScript, VBScript, Batch/CMD
- Documentos OLE2 (Office antiguo con macros)

### Detección de typosquatting

Compara dominios contra marcas conocidas usando distancia de Levenshtein y detecta:

- Dominios con errores tipográficos (`paypa1.com`, `microssoft.com`)
- Subdomain tricks (`paypal.com.evil.xyz`)
- Marcas embebidas en subdominios (`secure-dropbox-support.com.verify.ru`)

---

## API Reference

**Base URL**: `http://localhost:8000/api/v1`

**Autenticación**: header `Authorization: Bearer <token>` en todos los endpoints excepto `/auth/login`.

### Autenticación y usuarios

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| `POST` | `/auth/login` | Obtener token JWT | Público |
| `GET` | `/auth/me` | Perfil del usuario actual | Cualquiera |
| `POST` | `/auth/change-password` | Cambiar contraseña propia | Cualquiera |
| `POST` | `/auth/users` | Crear usuario | Admin |
| `GET` | `/auth/users` | Listar usuarios | Admin |
| `DELETE` | `/auth/users/{id}` | Eliminar usuario | Admin |

### Análisis de correos

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| `POST` | `/upload` | Subir y analizar correo `.eml` / `.msg` | Cualquiera |
| `GET` | `/analyses` | Listar análisis (user ve solo los suyos) | Cualquiera |
| `GET` | `/analysis/{id}` | Detalle completo del análisis | Cualquiera |
| `GET` | `/analysis/{id}/progress` | Progreso en tiempo real (SSE) | Cualquiera |
| `POST` | `/analysis/{id}/iocs` | Agregar IOCs manuales | Analyst / Admin |
| `DELETE` | `/analysis/{id}` | Eliminar análisis | Admin |

### Reportes

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/analysis/{id}/report?format=pdf` | Reporte SONDA en PDF |
| `GET` | `/analysis/{id}/report?format=docx` | Reporte SONDA en Word |
| `POST` | `/report/batch` | Reporte de múltiples análisis en PDF |
| `POST` | `/report/batch-pptx` | Presentación PowerPoint de múltiples análisis |
| `GET` | `/stats/report` | Reporte estadístico de período en PDF |
| `GET` | `/stats/report-pptx` | Presentación estadística de período |

### Estadísticas y configuración

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/stats` | Estadísticas y gráficas del período |
| `GET` | `/geo` | Datos de geolocalización de IPs analizadas |
| `GET` | `/settings/apis` | Listar APIs externas configuradas |
| `PUT` | `/settings/apis/{service_key}` | Actualizar clave de API |
| `POST` | `/settings/apis/{service_key}/test` | Probar conectividad de API |

### Ejemplo de uso rápido

```bash
# 1. Login y obtener token
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@fauxand.io", "password": "Admin1234!"}'

# 2. Subir correo para análisis
curl -X POST http://localhost:8000/api/v1/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@correo_sospechoso.eml"

# 3. Descargar reporte Word
curl -o reporte.docx \
  "http://localhost:8000/api/v1/analysis/42/report?format=docx" \
  -H "Authorization: Bearer <token>"
```

---

## Roles y permisos

| Acción | Admin | Analyst | User |
|---|:---:|:---:|:---:|
| Ver Dashboard y estadísticas | ✅ | ✅ | ❌ |
| Subir y analizar correos | ✅ | ✅ | ✅ |
| Ver todos los análisis | ✅ | ✅ | ❌ |
| Ver sus propios análisis | ✅ | ✅ | ✅ |
| Agregar IOCs manuales | ✅ | ✅ | ❌ |
| Descargar reportes | ✅ | ✅ | ✅ |
| Resolver / clasificar eventos | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Configurar APIs externas | ✅ | ❌ | ❌ |
| Eliminar análisis | ✅ | ❌ | ❌ |

### Política de contraseñas

Todos los roles pueden cambiar su contraseña desde el panel de perfil (clic en el nombre de usuario en el sidebar). Requisitos obligatorios:

- Mínimo 8 caracteres
- Al menos una letra mayúscula
- Al menos una letra minúscula
- Al menos un número
- Al menos un carácter especial (`!@#$%^&*...`)

---

## Servicios de inteligencia de amenazas

### Incluido sin clave

| Servicio | Uso |
|---|---|
| **ipwho.is** | Geolocalización de IPs: país, ciudad, ISP, coordenadas |

### APIs externas configurables

| Servicio | Plan gratuito | Qué aporta |
|---|---|---|
| **VirusTotal** | 4 req/min | 70+ motores antivirus para hashes y URLs |
| **AlienVault OTX** | Sí | Pulses de amenazas para IPs, dominios y hashes |
| **AbuseIPDB** | 1000/día | Reputación y puntaje de abuso de IPs |
| **Shodan** | Limitado | Puertos abiertos, servicios, organización de IPs |
| **URLScan.io** | Sí | Capturas de pantalla y análisis de URLs sospechosas |

### Servicios de pago (campos disponibles en Configuraciones)

- **Hybrid Analysis** — sandbox de detonación de archivos
- **ANY.RUN** — sandbox interactivo en la nube
- **EmailRep.io** — reputación de direcciones de correo
- **Hunter.io** — verificación de correos corporativos
- **Spamhaus** — listas negras de IPs y dominios
- **MetaDefender (OPSWAT)** — análisis con 30+ motores antivirus
- **MxToolbox** — verificación de infraestructura de correo (SPF, DKIM, DMARC, MX)

### Enriquecimiento con IA (opcional)

Si se configura una clave de **OpenAI** o **Anthropic Claude** en Configuraciones, al finalizar cada análisis se genera automáticamente:

- Resumen ejecutivo narrativo en español
- Descripción de la intención del atacante
- Recomendaciones contextuales personalizadas

Estos aparecen en el reporte SONDA marcados con *(GENERADO POR IA)*.

---

## Generación de reportes

### Reporte SONDA

El reporte Word/PDF sigue el diseño corporativo de SONDA de Colombia e incluye:

1. **Encabezado** — logo SONDA, título y fecha del reporte
2. **Fila de veredicto** — MALICIOSO / SOSPECHOSO / LIMPIO con colores semafóricos, nivel de riesgo, tipo de amenaza, puntaje dinámico y analista
3. **Resumen ejecutivo** — narrativo del análisis e impacto potencial
4. **Información general** — remitente, destinatario, CC, asunto, fecha, ID de mensaje
5. **Validaciones de autenticación** — SPF, DKIM, DMARC con ✅ / ❌ / ⚠
6. **Hallazgos críticos** — tabla con severidad por colores (crítico, alto, medio, bajo)
7. **IOCs** — URLs, IPs, dominios, hashes SHA-256 / SHA-1 / MD5, adjuntos
8. **Resumen técnico** — servidor de envío, reputación IP/dominio, protocolos TLS
9. **Recomendaciones** — lista de acciones con checkmarks
10. **Footer** — `DOCUMENTO PRIVADO — PROPIEDAD DE SONDA DE COLOMBIA S.A.`

Generado completamente en Python con `python-docx` (sin dependencias de Node.js). El PDF se produce convirtiendo el DOCX con LibreOffice.

---

## Frontend

### Páginas

| Página | Descripción |
|---|---|
| **Login** | Autenticación con email y contraseña |
| **Subir correo** | Drag & drop de `.eml` / `.msg`, barra de progreso por pasos en tiempo real |
| **Historial** | Lista paginada con filtros por tipo de amenaza y estado |
| **Detalle de análisis** | Evidencia completa, IOCs, mapa de IPs, análisis forense, capturas de URLs |
| **Dashboard** | Estadísticas, gráficas de distribución de amenazas y tendencias temporales |
| **Configuraciones** | Gestión de APIs externas con prueba de conectividad |
| **Usuarios** | Alta, baja y gestión de roles (solo admin) |

### Panel de perfil

Accesible haciendo clic en el nombre/avatar en la parte inferior del sidebar. Muestra nombre de usuario, rol y contraseña enmascarada, con acceso directo al cambio de contraseña.

### Tema visual

- Modo oscuro exclusivo con paleta personalizada
- Colores de acento por severidad: cyan, rojo, naranja, amarillo, verde
- Tipografía: **DM Sans** para la UI, **JetBrains Mono** para hashes, IPs y valores técnicos

---

## Guía de uso

Esta sección describe el flujo operativo completo de la plataforma, desde el inicio de sesión hasta la generación del reporte final.

---

### 1. Primer acceso

1. Abrir el navegador en `http://localhost:5173`
2. Ingresar con las credenciales del administrador definidas en el `.env`
3. Al iniciar sesión por primera vez, ir a **Configuraciones** y agregar las claves de las APIs externas para obtener análisis completos

---

### 2. Configurar APIs externas

1. En el sidebar hacer clic en **Configuraciones**
2. Cada servicio muestra su estado (activo / inactivo) y un botón de prueba
3. Hacer clic en el ícono de edición de la API deseada
4. Pegar la clave obtenida desde el sitio del proveedor
5. Hacer clic en **Probar** para verificar que la conexión funciona
6. Guardar

> Las APIs con plan gratuito suficientes para comenzar: VirusTotal, AlienVault OTX, AbuseIPDB, URLScan.io.

---

### 3. Analizar un correo

#### Subida básica

1. Ir a **Analizar** en el sidebar
2. Arrastrar el archivo `.eml` o `.msg` al área de carga, o hacer clic para buscarlo
3. El análisis inicia automáticamente y muestra el progreso paso a paso en tiempo real
4. Al completarse, la plataforma redirige al detalle del análisis

#### Re-analizar un correo existente

Si el correo ya fue analizado previamente, el sistema muestra el mensaje **"Análisis existente"** con el veredicto previo y ofrece el botón **Re-analizar** para forzar un nuevo análisis completo.

---

### 4. Interpretar los resultados

El detalle del análisis está organizado en secciones:

#### Cabecera de veredicto

- **Tipo de amenaza**: MALWARE / PHISHING / RANSOMWARE / SPAM / CLEAN
- **Puntaje**: 0-100 donde >70 indica alto riesgo
- **Badges de severidad**: CRÍTICO (rojo), ALTO (naranja), MEDIO (amarillo), BAJO (azul)

#### Evidencia

Cada hallazgo incluye:

- **Tipo**: ADJUNTO, URL, DOMINIO, CABECERA, CUERPO, IP
- **Severidad** con código de color
- **Razón detallada** explicando por qué se marcó como sospechoso

#### IOCs (Indicadores de Compromiso)

Lista de todos los indicadores extraídos:

- URLs y dominios detectados
- IPs origen con geolocalización
- Hashes SHA-256, SHA-1 y MD5 de adjuntos
- Resultados de VirusTotal por adjunto

#### Análisis forense

Panel expandible con:

- Cadena de servidores Received con cobertura TLS por salto
- Análisis de cabeceras (SPF, DKIM, DMARC, Reply-To, X-Mailer)
- Hallazgos de comportamiento sospechoso en el cuerpo del correo

---

### 5. Gestionar eventos

Cuando se detectan amenazas, los hallazgos quedan en estado **Abierto**. El analista puede:

| Acción | Cuándo usarla |
|---|---|
| **Reconocer** | Confirmar que el evento fue revisado y está siendo investigado |
| **Resolver** | El incidente fue manejado y los IOCs bloqueados |
| **Falso positivo** | El hallazgo no representa una amenaza real |

Para agregar IOCs manuales identificados durante la investigación (dominios, IPs, hashes adicionales), usar el botón **+ Agregar IOC** en la vista de detalle.

---

### 6. Generar el reporte SONDA

1. Desde el detalle de cualquier análisis completado, hacer clic en **Descargar reporte**
2. Seleccionar el formato:
   - **Word (.docx)**: editable, para personalizar antes de entregar al cliente
   - **PDF**: para envío directo o archivo

El reporte incluye automáticamente todos los hallazgos, IOCs, veredicto, recomendaciones y, si hay clave de IA configurada, el resumen ejecutivo generado por IA.

#### Reporte de múltiples correos

1. Ir a **Historial**
2. Seleccionar los análisis deseados con las casillas
3. Hacer clic en **Reporte batch** o **Presentación batch**

---

### 7. Ver estadísticas del período

El **Dashboard** muestra:

- Distribución de tipos de amenaza
- Tendencia temporal de análisis por día/semana
- Top de remitentes, dominios e IPs sospechosos
- Tasa de detección por tipo

Para exportar las estadísticas del período:

1. Ir a **Dashboard**
2. Seleccionar el rango de fechas
3. Hacer clic en **Exportar reporte** (PDF) o **Exportar presentación** (PowerPoint)

---

### 8. Gestionar usuarios (solo admin)

1. Ir a **Usuarios** en el sidebar
2. Hacer clic en **Nuevo usuario**
3. Completar nombre, email, contraseña y rol
4. El rol determina qué secciones puede ver y qué acciones puede realizar

Para cambiar contraseña, cualquier usuario puede hacerlo desde el **panel de perfil** (clic en su nombre en la parte inferior del sidebar).

---

### 9. Flujo operativo recomendado para el SOC

```
Recepción del correo sospechoso
        │
        ▼
Subir a Fauxand (.eml / .msg)
        │
        ▼
Esperar análisis automático (14 pasos, ~30-90 segundos)
        │
        ▼
Revisar veredicto y puntaje
        │
    ┌───┴───────────────────────────┐
    │                               │
Score < 30                    Score ≥ 30
(CLEAN)                       (AMENAZA DETECTADA)
    │                               │
Cerrar como                  Revisar evidencia
falso positivo                y hallazgos
                                    │
                          Agregar IOCs adicionales
                          si se identifican en
                          la investigación
                                    │
                          Generar reporte SONDA
                          y entregar al cliente
                                    │
                          Bloquear IOCs confirmados
                          en las herramientas del SOC
                          (firewall, SIEM, EDR)
                                    │
                          Resolver el evento
                          en la plataforma
```

---

## Solución de problemas

### El análisis se queda cargando

```bash
# Verificar que el worker Celery está activo
docker compose ps celery_worker
docker compose logs celery_worker --tail=50

# Verificar que Redis responde
docker compose exec redis redis-cli ping
# Debe responder: PONG
```

### Error `ThreatType is not defined`

Verificar que `email_tasks.py` tiene el import correcto:

```python
from app.models.email import EmailAnalysis, AnalysisStatus, ThreatType
```

### Error al generar el reporte PDF

El PDF requiere LibreOffice instalado en el contenedor del backend:

```bash
docker compose exec backend libreoffice --version
```

Si no está disponible, usar siempre `?format=docx` que funciona sin LibreOffice.

### Error `key_1_label is an invalid keyword argument`

Una entrada de `ApiConfig` en `main.py` usa campos que no existen en el modelo. Los únicos campos válidos son: `service_key`, `display_name`, `category`, `description`, `api_key_1`, `api_key_2`, `free_tier`, `is_enabled`, `website_url`.

### El token expira durante el análisis

Aumentar `ACCESS_TOKEN_EXPIRE_MINUTES` en `.env` a un valor mayor (mínimo `120`). El análisis puede tardar varios minutos y si el token expira el stream de progreso se desconecta.

### Errores de conexión a PostgreSQL

```bash
# Verificar que la BD está sana
docker compose exec postgres pg_isready -U postgres

# Ver logs de la BD
docker compose logs postgres --tail=30

# Aplicar migraciones si es la primera vez
docker compose exec backend alembic upgrade head
```

---

## Contribuir

1. Fork del repositorio
2. Crear rama: `git checkout -b feature/nombre-feature`
3. Commit: `git commit -m 'feat: descripción del cambio'`
4. Push: `git push origin feature/nombre-feature`
5. Abrir Pull Request

### Convención de commits

| Prefijo | Uso |
|---|---|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de bug |
| `refactor:` | Cambio sin nueva funcionalidad |
| `docs:` | Cambios en documentación |
| `test:` | Tests nuevos o modificados |
| `chore:` | Configuración o build |

---

## Licencia

Propietario — Fauxand / SONDA de Colombia S.A. Todos los derechos reservados.

---

*Desarrollado para el equipo DefenceCenter SOC — Fauxand Security Platform v1.0*
Listo


El proyecto integra componentes modernos de desarrollo backend, visualización y ciberseguridad, permitiendo construir una plataforma escalable para análisis de amenazas por correo electrónico.

# email-final
Fauxand Security Platform – Email Threat Analyzer
Introducción

Fauxand Security Platform es una plataforma orientada al análisis de amenazas en correos electrónicos, diseñada para apoyar tareas SOC (Security Operations Center) mediante detección de phishing, malware, análisis de encabezados y validaciones de autenticación de correo.

La plataforma permite:

Analizar correos sospechosos.
Detectar amenazas como phishing y malware.
Revisar autenticación SPF, DKIM y DMARC.
Identificar URLs peligrosas.
Analizar adjuntos maliciosos.
Visualizar estadísticas y métricas de amenazas.

Repositorio oficial:

Repositorio GitHub - FAUXAND-SOC-MAIL-ANALYST

Características principales
Análisis de correos sospechosos
Detección de phishing
Identificación de malware en adjuntos
Validación SPF, DKIM y DMARC
Dashboard visual de amenazas
Historial de análisis
Geolocalización de IPs sospechosas
Clasificación automática de amenazas
Gestión de usuarios
Estadísticas y métricas SOC
Tecnologías utilizadas
Backend
Python
FastAPI
SQLAlchemy
Uvicorn
Frontend
HTML
CSS
JavaScript
Base de datos
SQLite / SQL compatible
Estructura general del proyecto
email-final/
│
├── app/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── models/
│   ├── database/
│   ├── templates/
│   └── static/
│
├── requirements.txt
├── README.md
└── venv/

Requisitos del sistema
Linux (Recomendado)
Debian / Ubuntu / Kali Linux
Python 3.10+
pip
virtualenv o venv
Windows
Windows 10 o superior
Python 3.10+
PowerShell o CMD
WSL recomendado para mejor compatibilidad
Instalación del proyecto
1. Clonar repositorio
   git clone https://github.com/dmoralesm2024-1001/FAUXAND-SOC-MAIL-ANALYST.git
2. Entrar a la carpeta del proyecto
   Entrar a la carpeta del proyecto

Crear entorno virtual
Linux
python3 -m venv venv

Activar entorno:
source venv/bin/activate

Windows
python -m venv venv

Activar entorno:

venv\Scripts\activate
Instalar dependencias
pip install -r requirements.txt
Dependencias principales
fastapi==0.115.0
uvicorn[standard]==0.32.0
python-multipart==0.0.12
sqlalchemy[asyncio]
Explicación de dependencias
FastAPI

Framework principal del backend.

Utilizado para:

APIs REST
Rutas
Procesamiento HTTP
Manejo del backend
Uvicorn

Servidor ASGI encargado de ejecutar FastAPI.

python-multipart

Permite manejar subida de archivos.

Utilizado para:

Correos .eml
Correos .msg
Adjuntos
SQLAlchemy

ORM para manejo de base de datos.

Funciones:

CRUD
Consultas SQL
Modelos
Persistencia de datos
Ejecutar el proyecto
Iniciar servidor
uvicorn app.main:app --reload
Explicación del comando
uvicorn app.main:app --reload
uvicorn

Ejecuta el servidor.

app.main:app

Indica:

app → carpeta principal
main → archivo principal
app → instancia FastAPI
--reload

Recarga automáticamente el servidor durante desarrollo.

Acceso a la aplicación

Una vez iniciado el servidor:

http://127.0.0.1:8000

o:

http://localhost:8000
Documentación automática FastAPI
Swagger UI
http://127.0.0.1:8000/docs
ReDoc
http://127.0.0.1:8000/redoc
Funcionalidades principales
Dashboard

Panel visual que muestra:

Total de análisis
Amenazas detectadas
Distribución de malware y phishing
Estadísticas SOC
Mapa geográfico de amenazas
Análisis de correos

Permite analizar:

Archivos .eml
Archivos .msg
Encabezados de correo
URLs sospechosas
Adjuntos maliciosos
Validaciones de seguridad
SPF

Verifica si el servidor remitente está autorizado.

Resultados posibles
PASS
FAIL
NONE
DKIM

Valida integridad criptográfica del mensaje.

Resultados posibles
PASS
FAIL
NONE
DMARC

Evalúa alineación entre SPF, DKIM y dominio.

Resultados posibles
PASS
FAIL
NONE
Tipos de amenazas detectadas
Phishing

Correos diseñados para robo de información.

Características:

URLs falsas
Formularios fraudulentos
Suplantación
Robo de credenciales
Malware

Archivos maliciosos enviados como adjuntos.

Ejemplos:

PDFs infectados
ZIP maliciosos
Scripts peligrosos
Ejecutables ocultos
BEC (Business Email Compromise)

Ataques dirigidos a empresas mediante suplantación.

Facturas falsas

Correos fraudulentos relacionados con pagos o transferencias.

Flujo de funcionamiento
1. Subida del correo

El usuario carga:

.eml
.msg
2. Procesamiento

El sistema:

Extrae encabezados
Analiza IPs
Revisa URLs
Evalúa autenticación
Detecta amenazas
3. Clasificación

El correo es clasificado como:

Limpio
Sospechoso
Malicioso
4. Visualización

Los resultados aparecen en:

Dashboard
Historial
Estadísticas
Mapas
Historial

Permite consultar análisis anteriores.

Incluye:

Fecha
Tipo de amenaza
Severidad
Resultado
Estado
Gestión de usuarios

La plataforma permite:

Crear usuarios
Asignar roles
Administrar permisos
Gestionar accesos
Compatibilidad
Sistemas compatibles
Linux
Windows
WSL
Entornos virtuales Python
Buenas prácticas
Utilizar entorno virtual
Mantener dependencias actualizadas
Validar archivos antes de procesarlos
No ejecutar adjuntos sospechosos
Implementar HTTPS en producción
Restringir permisos administrativos
Futuras mejoras

Posibles integraciones futuras:

Inteligencia artificial
SIEM
Sandboxing
Machine Learning
Reputación de IPs
Antivirus externos
Alertas automáticas SOC
Objetivo del proyecto

Fauxand Security Platform busca centralizar el análisis de amenazas en correos electrónicos mediante herramientas visuales y automatización de análisis de seguridad.

La plataforma está orientada a:

Ciberseguridad
SOC
Detección temprana de amenazas
Monitoreo de campañas maliciosas
Análisis automatizado de correos
Autor

Desarrollado por:

dmoralesm2024-1001

Repositorio oficial:

GitHub - FAUXAND-SOC-MAIL-ANALYST

_________________________________________________________________________________________________________________________________

# Explicación Técnica del README – Fauxand SOC Mail Analyst

## 1. Introducción del proyecto

Fauxand SOC Mail Analyst es una plataforma orientada al análisis de correos electrónicos sospechosos, diseñada para apoyar tareas de ciberseguridad y operaciones SOC (Security Operations Center).

El sistema permite:

* Analizar correos electrónicos sospechosos.
* Detectar amenazas como phishing y malware.
* Revisar autenticación SPF, DKIM y DMARC.
* Identificar URLs peligrosas.
* Analizar adjuntos maliciosos.
* Visualizar estadísticas y métricas de amenazas.

La solución está desarrollada principalmente utilizando:

* FastAPI
* Python
* SQLAlchemy
* Frontend web interactivo
* Base de datos relacional

---

# 2. Arquitectura general del proyecto

La arquitectura del sistema está dividida en varias capas:

## Backend

Encargado de:

* Procesamiento de correos
* Lógica de negocio
* Detección de amenazas
* APIs
* Gestión de usuarios
* Comunicación con la base de datos

Tecnologías utilizadas:

* Python
* FastAPI
* SQLAlchemy
* Uvicorn

---

## Frontend

Responsable de:

* Dashboard visual
* Interfaz de usuario
* Estadísticas
* Gestión de análisis
* Visualización de amenazas

Incluye:

* Gráficas
* Mapas
* Indicadores SOC
* Historial de análisis

---

## Base de datos

Almacena:

* Usuarios
* Historial de análisis
* Resultados de amenazas
* Registros de actividad
* Estadísticas

---

# 3. Requisitos del sistema

## Requisitos mínimos de hardware

### Linux

* 4 GB RAM
* 2 núcleos CPU
* 10 GB de espacio libre

### Windows

* Windows 10 o superior
* 4 GB RAM mínimo
* WSL recomendado para mejor compatibilidad

---

# 4. Requisitos de software

## Dependencias principales

El proyecto utiliza las siguientes librerías:

```txt
fastapi==0.115.0
uvicorn[standard]==0.32.0
python-multipart==0.0.12
sqlalchemy[asyncio]
```

---

## Explicación de dependencias

### FastAPI

Framework principal del backend.

Funciones:

* Crear APIs REST
* Manejar rutas
* Procesar solicitudes HTTP
* Integrar autenticación

---

### Uvicorn

Servidor ASGI utilizado para ejecutar FastAPI.

Funciones:

* Ejecutar la aplicación
* Gestionar peticiones concurrentes
* Servir la API

---

### python-multipart

Permite manejar subida de archivos.

Se utiliza para:

* Subir correos .eml
* Procesar archivos .msg
* Analizar adjuntos

---

### SQLAlchemy

ORM utilizado para la conexión con la base de datos.

Funciones:

* Consultas SQL
* Modelado de tablas
* Gestión de registros
* Operaciones CRUD

---

# 5. Instalación del proyecto

## Clonar repositorio

Primero se debe clonar el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
```

Luego ingresar a la carpeta:

```bash
cd Fauxand-soc-mail-analyst
```

---

# 6. Creación de entorno virtual

## Linux / Debian / Ubuntu

```bash
python3 -m venv venv
```

Activar entorno:

```bash
source venv/bin/activate
```

---

## Windows

```powershell
python -m venv venv
```

Activar entorno:

```powershell
venv\Scripts\activate
```

---

# 7. Instalación de dependencias

Con el entorno virtual activado:

```bash
pip install -r requirements.txt
```

Esto instalará todas las dependencias necesarias para ejecutar el proyecto.

---

# 8. Ejecución del proyecto

## Iniciar servidor FastAPI

```bash
uvicorn app.main:app --reload
```

---

## Explicación del comando

### uvicorn

Ejecuta el servidor ASGI.

---

### app.main:app

Indica:

* app → carpeta principal
* main → archivo principal
* app → instancia de FastAPI

---

### --reload

Recarga automáticamente el servidor cuando se detectan cambios.

Muy útil durante desarrollo.

---

# 9. Acceso a la aplicación

Después de iniciar el servidor:

```txt
http://127.0.0.1:8000
```

O:

```txt
http://localhost:8000
```

---

# 10. Documentación automática de FastAPI

FastAPI genera documentación automáticamente.

## Swagger UI

Disponible en:

```txt
http://127.0.0.1:8000/docs
```

Permite:

* Probar endpoints
* Revisar respuestas
* Validar peticiones
* Consultar APIs

---

## Redoc

Disponible en:

```txt
http://127.0.0.1:8000/redoc
```

Versión alternativa de documentación.

---

# 11. Flujo general del sistema

## Paso 1 – Subida del correo

El usuario carga un archivo:

* .eml
* .msg

---

## Paso 2 – Procesamiento

El backend:

* Extrae encabezados
* Analiza remitentes
* Evalúa autenticación
* Detecta URLs
* Revisa adjuntos

---

## Paso 3 – Clasificación

El sistema clasifica el correo como:

* Limpio
* Sospechoso
* Malicioso

---

## Paso 4 – Visualización

Los resultados aparecen en:

* Dashboard
* Historial
* Estadísticas
* Mapa geográfico

---

# 12. Validaciones de seguridad

## SPF

Valida si el servidor remitente está autorizado.

### Ejemplos

```txt
PASS
FAIL
NONE
```

---

## DKIM

Verifica integridad criptográfica del mensaje.

### Ejemplos

```txt
PASS
FAIL
NONE
```

---

## DMARC

Evalúa alineación entre SPF, DKIM y dominio.

### Ejemplos

```txt
PASS
FAIL
NONE
```

---

# 13. Tipos de amenazas detectadas

## Phishing

Correos diseñados para robar información.

Características:

* Enlaces falsos
* Suplantación
* Formularios fraudulentos
* Robo de credenciales

---

## Malware

Archivos maliciosos enviados por correo.

Ejemplos:

* PDFs infectados
* ZIP maliciosos
* Ejecutables ocultos
* Scripts peligrosos

---

## BEC (Business Email Compromise)

Ataques dirigidos a empresas.

Objetivos comunes:

* Transferencias bancarias
* Robo de información
* Suplantación de ejecutivos

---

## Facturas falsas

Correos fraudulentos relacionados con pagos.

Incluyen:

* Cobros falsos
* Facturas inexistentes
* Confirmaciones alteradas

---

# 14. Estructura esperada del proyecto

Ejemplo general:

```txt
project/
│
├── app/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── models/
│   ├── database/
│   └── templates/
│
├── requirements.txt
├── README.md
└── venv/
```

---

# 15. Explicación de carpetas

## routes/

Contiene rutas y endpoints de la API.

---

## services/

Incluye lógica de negocio.

Ejemplo:

* Detección de amenazas
* Procesamiento de correos
* Validaciones

---

## models/

Define modelos de base de datos.

---

## database/

Gestiona conexión y configuración de la base de datos.

---

## templates/

Contiene vistas HTML del frontend.

---

# 16. Compatibilidad

## Linux

Entorno recomendado.

Especialmente:

* Debian
* Ubuntu
* Kali Linux

---

## Windows

Compatible mediante:

* Python instalado
* PowerShell
* CMD
* WSL recomendado

---

# 17. Buenas prácticas de despliegue

## Recomendaciones

* Utilizar entorno virtual.
* Mantener dependencias actualizadas.
* No exponer credenciales.
* Implementar HTTPS.
* Validar archivos antes de procesarlos.
* Restringir permisos administrativos.

---

# 18. Posibles mejoras futuras

La plataforma puede evolucionar integrando:

* Inteligencia artificial
* Sandboxing
* SIEM
* Detección avanzada de malware
* Reputación de IPs
* Machine Learning
* Alertas automáticas
* Integraciones SOC

---

# 19. Objetivo del proyecto

El propósito principal de Fauxand SOC Mail Analyst es proporcionar una plataforma centralizada para:

* Analizar amenazas en correos electrónicos
* Facilitar tareas SOC
* Detectar campañas de phishing
* Mejorar capacidades defensivas
* Automatizar análisis de seguridad

---

# 20. Conclusión

Fauxand SOC Mail Analyst combina análisis de correos, monitoreo visual y validaciones de seguridad para ofrecer una herramienta orientada a la detección temprana de amenazas.

El proyecto integra componentes modernos de desarrollo backend, visualización y ciberseguridad, permitiendo construir una plataforma escalable para análisis de amenazas por correo electrónico.

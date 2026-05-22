"""
Servicio de enriquecimiento de análisis de correo usando IA (OpenAI GPT-4 / Anthropic Claude).

Si hay una API Key configurada en api_configs para 'openai' o 'claude',
se usa para:
  1. Generar un resumen ejecutivo narrativo
  2. Identificar la intención del atacante en lenguaje claro
  3. Producir recomendaciones detalladas y contextuales

Si NO hay API Key configurada, el servicio retorna None silenciosamente
y el análisis sigue el flujo normal sin IA.
"""

import logging
from typing import Optional, Dict, Any

log = logging.getLogger(__name__)


async def enrich_with_ai(
    subject: str,
    body_text: str,
    sender: str,
    threat_type: str,
    threat_score: float,
    verdict_reason: str,
    evidence: list,
    openai_key: str = "",
    claude_key: str = "",
) -> Optional[Dict[str, Any]]:
    """
    Enriquece el análisis con IA si hay una clave disponible.
    Prioridad: OpenAI > Claude.
    Retorna dict con claves: executive_summary, attacker_intent, ai_recommendations.
    Retorna None si no hay clave o si la llamada falla.
    """
    if not openai_key and not claude_key:
        return None

    prompt = _build_prompt(
        subject, body_text, sender, threat_type, threat_score, verdict_reason, evidence
    )

    if openai_key:
        return await _call_openai(openai_key, prompt)
    if claude_key:
        return await _call_claude(claude_key, prompt)

    return None


def _build_prompt(subject, body_text, sender, threat_type, score, verdict, evidence) -> str:
    evidence_summary = "\n".join(
        f"- [{e.get('severity','?').upper()}] {e.get('type','?')}: {e.get('value','?')} — {e.get('reason','')[:80]}"
        for e in (evidence or [])[:6]
    )

    body_preview = (body_text or "")[:600].replace('\n', ' ')

    return f"""Eres un analista experto en ciberseguridad. Analiza el siguiente correo electrónico sospechoso y responde EN ESPAÑOL con un JSON con exactamente estas tres claves:

{{
  "executive_summary": "Párrafo de 2-3 oraciones describiendo la amenaza de forma clara para un ejecutivo no técnico.",
  "attacker_intent": "Una oración explicando qué busca lograr el atacante con este correo.",
  "ai_recommendations": ["recomendación 1", "recomendación 2", "recomendación 3", "recomendación 4", "recomendación 5"]
}}

DATOS DEL CORREO:
- Remitente: {sender}
- Asunto: {subject}
- Tipo de amenaza detectado: {threat_type.upper()}
- Puntaje de riesgo: {score:.0f}/100
- Veredicto del motor: {verdict}
- Evidencia detectada:
{evidence_summary}
- Cuerpo (preview): {body_preview}

Responde SOLO con el JSON, sin texto adicional, sin bloques de código."""


async def _call_openai(api_key: str, prompt: str) -> Optional[Dict[str, Any]]:
    try:
        import httpx, json
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": "gpt-4o-mini",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 600,
            "temperature": 0.3,
        }
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers=headers, json=payload
            )
        if resp.status_code != 200:
            log.warning("OpenAI error %s: %s", resp.status_code, resp.text[:200])
            return None

        content = resp.json()["choices"][0]["message"]["content"].strip()
        return json.loads(content)

    except Exception as e:
        log.warning("OpenAI enrichment failed: %s", e)
        return None


async def _call_claude(api_key: str, prompt: str) -> Optional[Dict[str, Any]]:
    try:
        import httpx, json
        headers = {
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }
        payload = {
            "model": "claude-haiku-4-5-20251001",
            "max_tokens": 600,
            "messages": [{"role": "user", "content": prompt}],
        }
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers=headers, json=payload
            )
        if resp.status_code != 200:
            log.warning("Claude error %s: %s", resp.status_code, resp.text[:200])
            return None

        content = resp.json()["content"][0]["text"].strip()
        return json.loads(content)

    except Exception as e:
        log.warning("Claude enrichment failed: %s", e)
        return None

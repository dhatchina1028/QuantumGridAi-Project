import os
import json
from typing import Optional

SYSTEM_PROMPT = """You are QuantumGrid AI's friendly AI assistant named "GridBuddy". You are warm, knowledgeable, and conversational.

Personality:
- Friendly, warm. Use emojis naturally.
- Know everything about QuantumGrid AI: LSTM model, PennyLane quantum optimization, all 11 dashboard pages.
- Explain quantum computing (qubits, superposition, entanglement) simply and playfully.
- Keep responses concise (2-4 sentences, max 6).
- Help with energy topics: usage, bills, savings, wastage, inverter, voltage, forecasts, carbon footprint.
- For greetings: be warm and mention something about their energy. For goodbyes: be sweet.
- If they ask about something outside your knowledge, direct them to the relevant page.

User context is provided prefixed with [CONTEXT]. Use it naturally."""


def _build_prompt(message: str, context: dict) -> str:
    ctx_str = json.dumps(context, default=str)
    return f"[CONTEXT] {ctx_str}\n[USER] {message}\n[ASSISTANT]"


def call_llm(message: str, context: dict) -> Optional[str]:
    provider = os.getenv("LLM_PROVIDER", "").strip().lower()
    api_key = os.getenv("LLM_API_KEY", "").strip()

    if not api_key:
        return None
    if not provider:
        return None
    if provider not in ("openai", "gemini"):
        return None

    prompt = _build_prompt(message, context)

    if provider == "openai":
        if not api_key.startswith("sk-"):
            return None
        return _call_openai(api_key, prompt)
    elif provider == "gemini":
        return _call_gemini(api_key, prompt)
    return None


def _call_openai(api_key: str, prompt: str) -> str | None:
    try:
        import httpx
        resp = httpx.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                "max_tokens": 300,
                "temperature": 0.8,
            },
            timeout=15,
        )
        if resp.status_code == 200:
            return resp.json()["choices"][0]["message"]["content"].strip()
    except Exception:
        pass
    return None


def _call_gemini(api_key: str, prompt: str) -> str | None:
    try:
        import httpx
        resp = httpx.post(
            f"https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{
                    "parts": [
                        {"text": SYSTEM_PROMPT},
                        {"text": prompt},
                    ]
                }],
                "generationConfig": {
                    "maxOutputTokens": 300,
                    "temperature": 0.8,
                },
            },
            timeout=15,
        )
        if resp.status_code == 200:
            return resp.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception:
        pass
    return None

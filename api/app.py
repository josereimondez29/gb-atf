#!/usr/bin/env python3
"""Backend del informe por email de GB ATF.

Recibe SOLO el resultado del análisis (puesto, puntuación, requisitos y consejos),
lo envuelve con la plantilla única de la casa y lo manda desde info@gbautomations.com.

No acepta archivos ni texto de CV: si el cuerpo trae cualquier campo de CV, se ignora.
No guarda nada en disco ni en base de datos.
"""
import json
import os
import re
import sys
import time
from collections import deque

from flask import Flask, jsonify, request

sys.path.insert(0, "/opt/gb-email-template")
from plantilla_casa import enviar, plantilla_casa  # noqa: E402

app = Flask(__name__)

LIMITE = 5           # informes por IP y hora
VENTANA = 3600
_envios: dict[str, deque] = {}

RE_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


def permitido(ip: str) -> bool:
    ahora = time.time()
    cola = _envios.setdefault(ip, deque())
    while cola and ahora - cola[0] > VENTANA:
        cola.popleft()
    return len(cola) < LIMITE


def esc(t) -> str:
    return (str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def cuerpo_html(d: dict) -> str:
    pct = int(d.get("puntaje") or 0)
    color = "#15803D" if pct >= 75 else "#B45309" if pct >= 50 else "#B91C1C"
    reqs = d.get("requisitos") or []
    cumplidos = [r for r in reqs if r.get("cumple")]
    faltantes = d.get("faltantes") or []

    partes = [
        f'<p style="margin:0 0 16px;">Este es tu resultado para <strong>{esc(d.get("puesto"))}</strong>.</p>',
        f'<div style="text-align:center;margin:24px 0;">'
        f'<span style="font-size:52px;font-weight:bold;color:{color};">{pct}%</span>'
        f'<div style="color:#555555;font-size:14px;">compatibilidad con el filtro ATS</div></div>',
        f'<p style="margin:0 0 8px;"><strong>Requisitos cumplidos:</strong> '
        f'{d.get("requisitos_cumplidos", len(cumplidos))} de {d.get("requisitos_totales", len(reqs))}</p>',
    ]
    if cumplidos:
        partes.append("<ul style='margin:8px 0 16px;padding-left:20px;'>" + "".join(
            f'<li style="margin-bottom:6px;">{esc(r.get("nombre"))} '
            f'<span style="color:#888888;">· {esc(r.get("peso", ""))}</span></li>' for r in cumplidos) + "</ul>")
    if faltantes:
        partes.append("<p style='margin:16px 0 8px;'><strong>Te falta cubrir:</strong></p>"
                      "<ul style='margin:8px 0 16px;padding-left:20px;'>" + "".join(
            f'<li style="margin-bottom:6px;">{esc(f.get("nombre"))} '
            f'<span style="color:#888888;">· ej.: {esc(", ".join(f.get("opciones") or []))}</span></li>'
            for f in faltantes) + "</ul>")
    blandas = d.get("blandas") or []
    if blandas:
        partes.append(f'<p style="margin:16px 0 8px;"><strong>Habilidades blandas detectadas:</strong> '
                      f'{esc(", ".join(blandas))}</p>')
    mejoras = d.get("mejoras") or []
    if mejoras:
        partes.append("<p style='margin:20px 0 8px;'><strong>Qué mejorar:</strong></p>" + "".join(
            f'<p style="margin:0 0 10px;"><strong>{esc(m.get("titulo"))}</strong><br>'
            f'<span style="color:#333333;">{esc(m.get("texto"))}</span></p>' for m in mejoras))
    partes.append('<p style="margin:24px 0 0;color:#555555;font-size:14px;">El puntaje es orientativo: '
                  'cada empresa configura su ATS de forma distinta.</p>')
    return "".join(partes)


@app.post("/informe")
def informe():
    ip = (request.headers.get("X-Forwarded-For") or request.remote_addr or "?").split(",")[0].strip()
    d = request.get_json(silent=True) or {}

    if d.get("website"):                       # honeypot: un bot rellenó el campo oculto
        return jsonify({"ok": True}), 200
    if not permitido(ip):
        return jsonify({"error": "Demasiados envíos. Inténtalo de nuevo más tarde."}), 429

    email = (d.get("email") or "").strip()
    if not RE_EMAIL.match(email) or len(email) > 254:
        return jsonify({"error": "Email inválido."}), 400
    puesto = (d.get("puesto") or "").strip()[:120]
    if not puesto:
        return jsonify({"error": "Falta el puesto."}), 400

    html = plantilla_casa(
        "es",
        "Tu informe ATS",
        cuerpo_html(d),
        cta_texto="Hablemos por WhatsApp",
        cta_url="https://wa.me/50769134480",
        alt_texto="Ver más herramientas",
        alt_url="https://gbautomations.com",
    )
    try:
        enviar(email, f"Tu informe ATS · {puesto}", html,
               texto=f"Tu puntaje ATS para {puesto}: {d.get('puntaje')}%. Informe completo en el correo HTML.")
    except Exception as e:                      # noqa: BLE001
        app.logger.error("fallo enviando a %s: %s", email, e)
        return jsonify({"error": "No pudimos enviar el informe."}), 502

    _envios[ip].append(time.time())
    return jsonify({"ok": True}), 200


@app.get("/salud")
def salud():
    return jsonify({"ok": True, "servicio": "gb-atf-api"}), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PUERTO", 8809)))

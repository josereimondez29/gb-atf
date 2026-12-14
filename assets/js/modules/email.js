/**
 * email.js — envío del informe por email.
 *
 * El envío lo hace nuestro backend en /api/informe con la plantilla única de la
 * casa (fondo blanco, botón verde de WhatsApp) desde info@gbautomations.com.
 *
 * Al servidor va SOLO el resultado: puesto, puntuación, requisitos cumplidos y
 * faltantes, consejos. El CV, su texto y el nombre del archivo no se envían
 * nunca: este módulo no tiene forma de leerlos.
 */
import { API_BASE } from '../config.js';

/** El envío está disponible siempre: depende de nuestro backend, no de claves del cliente. */
export const canSendEmail = () => true;

/** Payload mínimo que sale del navegador. Si algo no está aquí, no se envía. */
export const buildPayload = (email, analysis, honeypot = '') => ({
    email,
    puesto: analysis.positionName,
    puesto_id: analysis.positionKey,
    puntaje: analysis.finalScore,
    requisitos_cumplidos: analysis.met.length,
    requisitos_totales: analysis.requirements.length,
    puntaje_requisitos: analysis.skillsScore,
    puntaje_formato: analysis.formatScore,
    requisitos: analysis.requirements.map(r => ({
        nombre: r.name,
        cumple: r.met,
        peso: r.level,
        encontrado: r.met ? r.matched.slice(0, 4) : []
    })),
    faltantes: analysis.missing.map(r => ({ nombre: r.name, peso: r.level, opciones: r.suggestions.slice(0, 5) })),
    blandas: analysis.softSkills,
    mejoras: analysis.tips.map(t => ({ titulo: t.title, texto: t.text })),
    website: honeypot
});

export async function sendReport(email, analysis, honeypot = '') {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
        const res = await fetch(`${API_BASE}/informe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildPayload(email, analysis, honeypot)),
            signal: controller.signal
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `El servidor respondió ${res.status}`);
        return data;
    } finally {
        clearTimeout(timer);
    }
}

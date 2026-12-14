/**
 * analyzer.js
 * Lógica pura del análisis (sin DOM), para poder testearla aparte.
 */
import { ROLE_REQUIREMENTS, SOFT_SKILLS, LEVELS } from './dictionary.js';
import { normalizeText } from '../utils.js';

export const SKILLS_WEIGHT = 0.75;
export const FORMAT_WEIGHT = 0.25;

/**
 * Crea un buscador sobre el texto del CV.
 * Compara por palabra completa: "Java" no coincide con "JavaScript".
 */
export function createMatcher(rawText) {
    const haystack = ` ${normalizeText(rawText)} `;
    const cache = new Map();
    return (term) => {
        if (!cache.has(term)) {
            const needle = normalizeText(term);
            cache.set(term, needle.length >= 1 && haystack.includes(` ${needle} `));
        }
        return cache.get(term);
    };
}

/** Evalúa los requisitos del puesto: cada grupo se cumple con cualquiera de sus términos. */
export function evaluateRequirements(has, positionKey) {
    const requirements = ROLE_REQUIREMENTS[positionKey] || [];
    return requirements.map(r => {
        const matched = r.terms.filter(has);
        return {
            name: r.name,
            weight: r.weight,
            level: LEVELS[r.weight],
            met: matched.length > 0,
            matched: dedupe(matched),
            suggestions: r.terms.slice(0, 5)
        };
    });
}

/** Revisa que el CV tenga lo que un ATS necesita para leerlo bien. */
export function evaluateFormat(rawText, has) {
    const words = rawText.split(/\s+/).filter(Boolean).length;
    // Los títulos de sección a veces se extraen con letras separadas ("F O R M A C I Ó N"),
    // así que también se buscan en el texto sin espacios.
    const compact = normalizeText(rawText).replace(/ /g, '');
    const anyOf = (terms) => terms.some(t => has(t) || compact.includes(normalizeText(t).replace(/ /g, '')));

    const checks = [
        { name: 'Email de contacto', points: 15, ok: /[^\s@]+@[^\s@]+\.[^\s@]+/.test(rawText) },
        { name: 'LinkedIn, GitHub o portfolio', points: 10, ok: /linkedin\.com|github\.com|github\.io|vercel\.app|netlify\.app|portfolio/i.test(rawText) },
        { name: 'Sección de experiencia', points: 20, ok: anyOf(['experiencia', 'experiencia laboral', 'experiencia profesional', 'experience', 'work experience', 'employment']) },
        { name: 'Sección de educación', points: 15, ok: anyOf(['educación', 'formación', 'formación académica', 'estudios', 'education']) },
        { name: 'Sección de habilidades', points: 15, ok: anyOf(['habilidades', 'skills', 'tecnologías', 'technologies', 'stack', 'conocimientos', 'herramientas', 'competencias']) },
        { name: 'Fechas en la experiencia', points: 10, ok: /\b(19|20)\d{2}\b/.test(rawText) },
        {
            name: words < 250 ? 'Extensión (es corto)' : words > 1300 ? 'Extensión (es largo)' : 'Extensión adecuada',
            points: 15,
            ok: words >= 250 && words <= 1300,
            partial: (words >= 150 && words < 250) || (words > 1300 && words <= 2000)
        }
    ];

    const score = checks.reduce((sum, c) => sum + (c.ok ? c.points : c.partial ? c.points / 2 : 0), 0);
    return { checks, score: Math.round(score), words };
}

export function evaluateSoftSkills(has) {
    return SOFT_SKILLS.filter(s => s.terms.some(has)).map(s => s.name);
}

export function analyze(rawText, positionKey) {
    const has = createMatcher(rawText);
    const requirements = evaluateRequirements(has, positionKey);
    const total = requirements.reduce((s, r) => s + r.weight, 0);
    const earned = requirements.filter(r => r.met).reduce((s, r) => s + r.weight, 0);
    const skillsScore = total ? Math.round((earned / total) * 100) : 0;

    const format = evaluateFormat(rawText, has);
    const softSkills = evaluateSoftSkills(has);
    const finalScore = Math.round(skillsScore * SKILLS_WEIGHT + format.score * FORMAT_WEIGHT);

    const mentionsAI = ['IA', 'AI', 'inteligencia artificial', 'artificial intelligence', 'LLM', 'LLMs', 'machine learning', 'ChatGPT', 'Copilot', 'GitHub Copilot', 'Claude', 'Claude Code', 'Cursor', 'Gemini', 'prompt engineering'].some(has);

    return {
        positionKey,
        finalScore,
        skillsScore,
        formatScore: format.score,
        format,
        requirements,
        met: requirements.filter(r => r.met),
        missing: requirements.filter(r => !r.met),
        softSkills,
        mentionsAI
    };
}

/** Consejos según lo que falta, empezando por lo más importante. */
export function buildTips(res) {
    const tips = [];
    const missingKey = res.missing.filter(r => r.weight === 3);
    const missingImportant = res.missing.filter(r => r.weight === 2);

    missingKey.forEach(r => tips.push({
        type: 'warn',
        title: `Falta un requisito clave: ${r.name}`,
        text: `Si trabajaste con alguna de estas, nómbrala tal cual: ${r.suggestions.join(', ')}.`
    }));

    if (missingImportant.length) {
        tips.push({
            type: 'info',
            title: 'Requisitos importantes que no aparecen',
            text: `${missingImportant.map(r => r.name).join(', ')}. Si tienes experiencia en alguno, agrégalo a tu stack o a tus proyectos.`
        });
    }

    const missingFormat = res.format.checks.filter(c => !c.ok);
    if (missingFormat.length) {
        tips.push({
            type: 'info',
            title: 'Mejora la estructura',
            text: `Revisa: ${missingFormat.map(c => c.name.toLowerCase()).join(', ')}. Los ATS se apoyan en títulos claros como "Experiencia", "Educación" y "Habilidades".`
        });
    }

    if (!res.mentionsAI) {
        tips.push({
            type: 'info',
            title: 'Muestra cómo usas IA',
            text: 'Cada vez más ofertas de empleo la piden. Cuenta qué herramientas usas y para qué: revisar código, generar pruebas, documentar.'
        });
    }

    if (res.softSkills.length < 2) {
        tips.push({
            type: 'info',
            title: 'Cuenta cómo trabajas con otros',
            text: 'Casi no aparecen habilidades blandas escritas. Agrega ejemplos concretos: "trabajo en equipo con diseño y QA", "comunicación con el cliente".'
        });
    }

    if (res.finalScore >= 75) {
        tips.unshift({
            type: 'ok',
            title: 'Buen nivel de compatibilidad',
            text: 'Cubres lo principal del puesto. Para cada postulación, usa las mismas palabras que la oferta de empleo.'
        });
    }

    // El bloque «Qué mejorar» nunca puede quedar vacío: sin tarjetas parece que falta la sección.
    if (!tips.length) {
        tips.push({
            type: 'ok',
            title: 'Buen punto de partida',
            text: 'Tu CV cubre los requisitos del puesto y la estructura es legible para un ATS. Ajusta las palabras clave a cada oferta de empleo antes de postularte.'
        });
    }

    return tips.slice(0, 6);
}

function dedupe(list) {
    const seen = new Set();
    return list.filter(t => {
        const k = normalizeText(t).replace(/js$/, ''); // React y React.js cuentan como uno
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
}

/**
 * Compara el CV contra todos los puestos y devuelve los que mejor encajan.
 * Ordena por porcentaje de requisitos (la estructura es igual para todos los
 * puestos) y, a igualdad, por cantidad de requisitos clave cumplidos.
 */
export function rankPositions(rawText, limit = 3) {
    const has = createMatcher(rawText);
    return Object.keys(ROLE_REQUIREMENTS)
        .map(positionKey => {
            const requirements = evaluateRequirements(has, positionKey);
            const total = requirements.reduce((s, r) => s + r.weight, 0);
            const earned = requirements.filter(r => r.met).reduce((s, r) => s + r.weight, 0);
            const keyMet = requirements.filter(r => r.met && r.weight === 3).length;
            return { positionKey, skillsScore: total ? Math.round((earned / total) * 100) : 0, keyMet };
        })
        .sort((a, b) => (b.skillsScore - a.skillsScore) || (b.keyMet - a.keyMet))
        .slice(0, limit);
}

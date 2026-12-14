/**
 * tracking.js — sin analítica de terceros.
 *
 * La versión original enviaba eventos a Google Analytics. Aquí no se envía nada
 * a ningún sitio: se mantiene la API (`track`, `scoreRange`) para no tocar el
 * resto del código, y los eventos solo se anotan en la consola del navegador.
 *
 * Nunca se registra el contenido del CV, el nombre del archivo ni el email.
 */

export const scoreRange = (score) => {
    if (score >= 75) return 'alto (75-100)';
    if (score >= 50) return 'medio (50-74)';
    return 'bajo (0-49)';
};

export function track(eventName, params = {}) {
    if (typeof console !== 'undefined' && console.debug) {
        console.debug('[gb-atf]', eventName, params);
    }
}

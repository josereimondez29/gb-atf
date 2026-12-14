/**
 * purge.js — borrado del CV.
 *
 * Es la pieza que sostiene la promesa de la página: el archivo y su texto no
 * sobreviven al análisis. Aquí vive el único código que toca los bytes.
 *
 * Los `ArrayBuffer`/`Uint8Array` sí se pueden poner a cero de verdad (`.fill(0)`),
 * así que los bytes del PDF o del DOCX se anulan en cuanto se extrae el texto.
 * Los `string` de JavaScript son inmutables: del texto extraído solo se puede
 * soltar la referencia y dejar que el recolector lo libere. Por eso se sueltan
 * todas las que existen (esta y la de main.js) al pulsar «Analizar otro CV».
 *
 * La sección «Tu privacidad» muestra estas funciones con `toString()`, o sea el
 * código que se está ejecutando en el navegador en ese momento.
 */

let buffer = null;   // bytes del archivo, solo mientras se lee
let texto = '';      // texto extraído, solo mientras dura el análisis

export function holdBuffer(bytes) {
    buffer = bytes;
}

export function holdText(t) {
    texto = t;
}

/** Pone a cero los bytes del archivo. Devuelve cuántos bytes se anularon. */
export function purgeFile() {
    let anulados = 0;
    if (buffer && typeof buffer.fill === 'function') {
        anulados = buffer.byteLength;
        buffer.fill(0);
    }
    buffer = null;
    return anulados;
}

/** Suelta el texto extraído. Devuelve cuántos caracteres había. */
export function purgeText() {
    const habia = texto.length;
    texto = '';
    return habia;
}

/** Para la interfaz: qué queda retenido en memoria ahora mismo. */
export function held() {
    return { bytes: buffer ? buffer.byteLength : 0, caracteres: texto.length };
}

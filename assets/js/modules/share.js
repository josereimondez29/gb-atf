/**
 * share.js
 * Compartir el resultado: solo el puntaje y el puesto, nunca datos del CV.
 */
export const SITE_URL = 'https://lucasealonso97.github.io/Cv-Analyzer/';

export const buildShareText = (score, positionName) =>
    `Pasé mi CV por CV Analyzer y tiene ${score}% de compatibilidad ATS para ${positionName}. ` +
    `Es gratis y tu CV no sale del navegador. Probalo acá: ${SITE_URL}`;

export const linkedinShareUrl = (text) =>
    `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;

const scoreColor = (score) => (score >= 75 ? '#16A34A' : score >= 50 ? '#D97706' : '#DC2626');
const scoreLabel = (score) => (score >= 75 ? 'Alta compatibilidad' : score >= 50 ? 'Compatibilidad media' : 'Compatibilidad baja');

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

/** Ajusta el tamaño de fuente para que el texto entre en el ancho dado. */
function fitText(ctx, text, maxWidth, size, weight) {
    let s = size;
    do {
        ctx.font = `${weight} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`;
        s -= 2;
    } while (ctx.measureText(text).width > maxWidth && s > 20);
}

/** Dibuja la tarjeta 1200×627 (tamaño de imagen de LinkedIn) y devuelve el canvas. */
export async function drawShareCard(score, positionName) {
    try { await document.fonts.ready; } catch { /* sigue con la fuente del sistema */ }
    const W = 1200, H = 627;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#7C3AED');
    bg.addColorStop(1, '#4F46E5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 48, 48, W - 96, H - 96, 32);
    ctx.fill();

    // Marca
    ctx.fillStyle = bg;
    roundRect(ctx, 96, 92, 52, 52, 14);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(110, 119); ctx.lineTo(119, 128); ctx.lineTo(135, 109);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('CV Analyzer', 164, 119);

    // Anillo de puntaje
    const cx = 290, cy = 360, r = 130, color = scoreColor(score);
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#ECECF1';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * score) / 100); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.font = '800 96px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${score}%`, cx, cy + 4);

    // Texto
    ctx.textAlign = 'left';
    const x = 500, maxW = W - 96 - 48 - x;
    ctx.fillStyle = color;
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(scoreLabel(score).toUpperCase(), x, 270);
    ctx.fillStyle = '#111827';
    ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Mi CV para', x, 330);
    fitText(ctx, positionName, maxW, 44, 800);
    ctx.fillStyle = '#6D28D9';
    ctx.fillText(positionName, x, 385);
    ctx.fillStyle = '#4B5563';
    ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('¿Tu CV pasa el filtro ATS? Probalo gratis:', x, 455);
    ctx.fillStyle = '#111827';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('lucasealonso97.github.io/Cv-Analyzer', x, 495);

    return canvas;
}

export const canvasToBlob = (canvas) => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

export function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

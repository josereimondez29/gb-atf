import { analyze, buildTips, rankPositions } from './modules/analyzer.js?v=20261214c';
import { SAMPLE_CV } from './modules/sample.js?v=20261214c';
import { buildShareText, linkedinShareUrl, drawShareCard, canvasToBlob, downloadBlob } from './modules/share.js?v=20261214c';
import { canSendEmail, sendReport } from './modules/email.js?v=20261214c';
import { holdBuffer, holdText, purgeFile, purgeText } from './modules/purge.js?v=20261214c';
import { track, scoreRange } from './modules/tracking.js?v=20261214c';
import { getScoreColor, escapeHtml, isValidEmail } from './utils.js';

// 1. CONFIGURACIÓN
const PDF_WORKER = 'assets/vendor/pdf.worker.min.js?v=20261214c';
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const $ = (id) => document.getElementById(id);

let selectedFile = null;
let lastAnalysis = null;
let lastText = '';        // solo en memoria, para comparar contra otros puestos
let dzDefault = '';       // texto inicial de la zona de carga, tal como está en el HTML
let isSample = false;

/** Nombre visible de cada puesto, tomado del selector. */
const positionLabel = (key) => {
    const opt = document.querySelector(`#positionSelect option[value="${key}"]`);
    return opt ? opt.textContent : key;
};

// 2. INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
    $('year').textContent = new Date().getFullYear();
    showPurgeSource();
    initApp();
});

/** Enseña el código que borra el CV tal cual corre en esta página. */
function showPurgeSource() {
    const el = $('purgeSource');
    if (el) el.textContent = `${purgeFile.toString()}\n\n${purgeText.toString()}`;
}

function initApp() {
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER;
    } else {
        console.error('Librería PDF.js no detectada');
    }

    const fileInput = $('cvFile');
    const dropzone = $('dropzone');
    dzDefault = $('fileNameDisplay').innerHTML;

    fileInput.addEventListener('change', (e) => setFile(e.target.files[0]));

    ['dragenter', 'dragover'].forEach(evt => dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('is-over');
    }));
    ['dragleave', 'drop'].forEach(evt => dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-over');
    }));
    dropzone.addEventListener('drop', (e) => setFile(e.dataTransfer.files[0]));

    $('btnAnalizar').addEventListener('click', analyzeCV);
    $('btnReset').addEventListener('click', resetAnalyzer);
    $('emailForm').addEventListener('submit', handleEmailSubmit);
    $('btnSample').addEventListener('click', analyzeSample);
    $('btnUploadOwn').addEventListener('click', resetAnalyzer);
    $('btnPdf').addEventListener('click', downloadPdf);
    $('btnShareLinkedin').addEventListener('click', shareOnLinkedin);
    $('btnShareImage').addEventListener('click', downloadShareImage);
    $('matchList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-position]');
        if (btn) switchPosition(btn.dataset.position);
    });
}

function setFile(file) {
    hideError();
    selectedFile = file || null;
    const display = $('fileNameDisplay');
    const dropzone = $('dropzone');

    if (!selectedFile) {
        display.innerHTML = dzDefault;
        dropzone.classList.remove('has-file');
        return;
    }
    display.innerHTML = `<strong>${escapeHtml(selectedFile.name)}</strong> · listo para analizar`;
    dropzone.classList.add('has-file');
    track('cv_seleccionado', { tipo_archivo: fileType(selectedFile) });
}

const fileType = (file) => (file.name.split('.').pop() || 'otro').toLowerCase();

// 3. FLUJO PRINCIPAL
async function analyzeCV() {
    hideError();
    const positionSelect = $('positionSelect');
    const positionKey = positionSelect.value;
    const positionName = positionKey ? positionSelect.options[positionSelect.selectedIndex].text : '';

    if (!positionKey) {
        showError('Elige el puesto al que aspiras para analizar tu CV.');
        positionSelect.focus();
        return;
    }
    if (!selectedFile) {
        showError('Elige tu CV en PDF o Word para analizarlo.');
        return;
    }

    setLoading(true);
    try {
        const text = await readFile(selectedFile);
        if (text.trim().length < 50) {
            throw new Error('No pudimos leer texto en el archivo. Si es un PDF escaneado (una imagen), expórtalo de nuevo desde Word o Google Docs.');
        }
        isSample = false;
        lastText = text;
        holdText(text);
        const analysis = runAnalysis(positionKey);
        track('cv_analizado', {
            puesto: positionName,
            puesto_id: positionKey,
            origen: 'archivo',
            puntaje: analysis.finalScore,
            rango_puntaje: scoreRange(analysis.finalScore),
            requisitos_cumplidos: analysis.met.length,
            requisitos_faltantes: analysis.missing.length,
            mejor_puesto_id: analysis.ranking[0]?.positionKey,
            tipo_archivo: fileType(selectedFile)
        });
    } catch (error) {
        console.error('Error en el análisis:', error);
        track('error_analisis', { puesto: positionName, puesto_id: positionKey, tipo_archivo: fileType(selectedFile) });
        showError(error.message || 'Hubo un error al procesar el archivo.');
    } finally {
        setLoading(false);
    }
}

function readFile(file) {
    const name = file.name.toLowerCase();
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) return readPDF(file);
    if (file.type === DOCX_TYPE || name.endsWith('.docx')) return readDOCX(file);
    return Promise.reject(new Error('Formato no soportado. Sube un archivo PDF o DOCX.'));
}

// 4. PROCESAMIENTO
/** Analiza lastText para un puesto, muestra el resultado y lo devuelve. */
function runAnalysis(positionKey) {
    const analysis = { ...analyze(lastText, positionKey), positionName: positionLabel(positionKey) };
    analysis.tips = buildTips(analysis);
    analysis.ranking = rankPositions(lastText, 3);
    lastAnalysis = analysis;
    displayResults(analysis);
    return analysis;
}

/** Muestra el resultado de un CV ficticio, sin subir nada. */
function analyzeSample() {
    hideError();
    const select = $('positionSelect');
    if (!select.value) select.value = 'ADMIN_ASSISTANT';
    isSample = true;
    lastText = SAMPLE_CV;
    holdText(lastText);
    const analysis = runAnalysis(select.value);
    track('cv_ejemplo_analizado', { puesto_id: analysis.positionKey, puntaje: analysis.finalScore });
}

/** Cambia el análisis a otro puesto sugerido, sin volver a subir el CV. */
function switchPosition(positionKey) {
    if (!lastText) return;
    $('positionSelect').value = positionKey;
    const analysis = runAnalysis(positionKey);
    if (isSample) {
        track('cv_ejemplo_analizado', { puesto_id: positionKey, puntaje: analysis.finalScore });
        return;
    }
    track('cv_analizado', {
        puesto: analysis.positionName,
        puesto_id: positionKey,
        origen: 'sugerido',
        puntaje: analysis.finalScore,
        rango_puntaje: scoreRange(analysis.finalScore),
        requisitos_cumplidos: analysis.met.length,
        requisitos_faltantes: analysis.missing.length
    });
}

// 5. EXTRACCIÓN DE TEXTO
function readPDF(file) {
    return new Promise((resolve, reject) => {
        if (typeof pdfjsLib === 'undefined') {
            reject(new Error('No se pudo cargar el lector de PDF. Revisa tu conexión y recarga la página.'));
            return;
        }
        const reader = new FileReader();
        reader.onload = async function () {
            let bytes = new Uint8Array(this.result);
            holdBuffer(bytes);
            try {
                const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
                let fullText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    fullText += content.items.map(item => item.str).join(' ') + '\n';
                }
                bytes = null;
                purgeFile();          // los bytes del PDF se anulan aquí
                resolve(fullText);
            } catch (e) {
                purgeFile();
                reject(new Error('No se pudo leer el PDF.'));
            }
        };
        reader.onerror = () => reject(new Error('No se pudo abrir el archivo.'));
        reader.readAsArrayBuffer(file);
    });
}

function readDOCX(file) {
    return new Promise((resolve, reject) => {
        if (typeof mammoth === 'undefined') {
            reject(new Error('No se pudo cargar el lector de Word. Revisa tu conexión y recarga la página.'));
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            holdBuffer(new Uint8Array(e.target.result));
            mammoth.extractRawText({ arrayBuffer: e.target.result })
                .then(res => { purgeFile(); resolve(res.value); })
                .catch(() => { purgeFile(); reject(new Error('No se pudo leer el archivo de Word.')); });
        };
        reader.onerror = () => reject(new Error('No se pudo abrir el archivo.'));
        reader.readAsArrayBuffer(file);
    });
}

// 6. INTERFAZ
function setLoading(isLoading) {
    const btn = $('btnAnalizar');
    btn.disabled = isLoading;
    btn.innerHTML = isLoading ? '<span class="spinner" aria-hidden="true"></span>Analizando…' : 'Analizar CV';
}

function showError(message) {
    const el = $('errorMsg');
    el.textContent = message;
    el.hidden = false;
}

function hideError() {
    $('errorMsg').hidden = true;
}

function summaryFor(score) {
    if (score >= 75) return 'Tu CV tiene buenas chances de pasar el primer filtro para este puesto.';
    if (score >= 50) return 'Vas bien, pero falta algún requisito importante o mejorar la estructura.';
    return 'Es probable que un ATS lo descarte. Mira abajo qué puedes agregar.';
}

function displayResults(res) {
    const section = $('results');
    section.hidden = false;

    const color = getScoreColor(res.finalScore);
    const ring = $('scoreRing');
    ring.style.setProperty('--ring-color', color);
    ring.style.setProperty('--value', 0);
    $('scoreValue').textContent = res.finalScore;
    $('resultPosition').textContent = res.positionName;
    $('scoreTitle').textContent = res.finalScore >= 75 ? 'Alta compatibilidad' : res.finalScore >= 50 ? 'Compatibilidad media' : 'Compatibilidad baja';
    $('scoreSummary').textContent = summaryFor(res.finalScore);

    const metWeight = res.met.reduce((sum, r) => sum + r.weight, 0);
    const totalWeight = res.requirements.reduce((sum, r) => sum + r.weight, 0);
    const bars = [
        { label: 'Requisitos del puesto', value: res.skillsScore, note: `${res.met.length} de ${res.requirements.length} cumplidos · los clave pesan más · 75% del puntaje` },
        { label: 'Estructura para ATS', value: res.formatScore, note: 'Contacto, secciones, fechas y extensión · 25% del puntaje' }
    ];
    $('scoreBreakdown').innerHTML = bars.map(b => `
        <div class="bar-row">
            <div class="bar-top"><span>${escapeHtml(b.label)}</span><span>${b.value}%</span></div>
            <div class="bar"><i data-width="${b.value}"></i></div>
            <span class="bar-note">${escapeHtml(b.note)}</span>
        </div>`).join('');

    $('reqSummary').textContent = `${res.met.length} de ${res.requirements.length} cumplidos (${metWeight} de ${totalWeight} puntos)`;
    const ordered = [...res.requirements].sort((a, b) => (a.met - b.met) || (b.weight - a.weight));
    $('reqList').innerHTML = ordered.map(r => `
        <li class="req ${r.met ? 'is-met' : 'is-missing'}">
            <span class="req-icon" aria-hidden="true">${r.met ? '✓' : '–'}</span>
            <span class="req-name">${escapeHtml(r.name)}<span class="sr-only">${r.met ? ': cumplido' : ': falta'}</span></span>
            <span class="level level-${r.weight}">${escapeHtml(r.level)}</span>
            <span class="req-detail">${r.met
                ? `Encontrado: <strong>${r.matched.slice(0, 4).map(escapeHtml).join(', ')}</strong>`
                : `Puedes agregar cualquiera de: ${r.suggestions.map(escapeHtml).join(', ')}`}</span>
        </li>`).join('');

    $('formatList').innerHTML = res.format.checks.map(c => {
        const state = c.ok ? 'ok' : c.partial ? 'half' : 'no';
        const icon = c.ok ? '✓' : c.partial ? '~' : '✗';
        return `<li class="${state}"><span class="ci" aria-hidden="true">${icon}</span>${escapeHtml(c.name)}</li>`;
    }).join('');

    $('softCount').textContent = res.softSkills.length;
    $('softChips').innerHTML = res.softSkills.length
        ? res.softSkills.map(s => `<span class="chip">${escapeHtml(s)}</span>`).join('')
        : '<span class="chip-empty">No detectamos ninguna escrita.</span>';

    $('dynamicTips').innerHTML = res.tips.map(t => `
        <div class="tip tip-${t.type}">
            <h4>${escapeHtml(t.title)}</h4>
            <p>${escapeHtml(t.text)}</p>
        </div>`).join('');

    $('sampleBanner').hidden = !isSample;
    renderRanking(res);
    $('shareBlock').hidden = isSample;
    $('shareHint').hidden = true;

    $('emailBlock').hidden = isSample || !canSendEmail();
    resetEmailForm();

    // Animación de puntaje y barras
    requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.setProperty('--value', res.finalScore);
        document.querySelectorAll('.bar > i').forEach(i => { i.style.width = `${i.dataset.width}%`; });
    }));

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRanking(res) {
    const list = res.ranking || [];
    $('matchBlock').hidden = list.length === 0;
    const total = document.querySelectorAll('#positionSelect option[value]:not([value=""])').length;
    $('matchNote').textContent = `Comparamos ${isSample ? 'el CV' : 'tu CV'} con los ${total} puestos`;
    $('matchList').innerHTML = list.map((m, i) => {
        const current = m.positionKey === res.positionKey;
        return `
        <li class="match ${current ? 'is-current' : ''}">
            <span class="match-pos" aria-hidden="true">${i + 1}</span>
            <span class="match-name">${escapeHtml(positionLabel(m.positionKey))}</span>
            <span class="match-score">${m.skillsScore}% de requisitos</span>
            ${current
                ? '<span class="match-tag">Estás viendo este</span>'
                : `<button type="button" class="btn btn-ghost btn-sm" data-position="${escapeHtml(m.positionKey)}">Ver análisis</button>`}
        </li>`;
    }).join('');
}

function resetAnalyzer() {
    track('analizar_otro');
    $('results').hidden = true;
    $('cvFile').value = '';
    setFile(null);
    lastAnalysis = null;
    lastText = '';
    isSample = false;
    // Borrado: se sueltan las dos referencias al texto extraído (esta y la de purge.js).
    purgeFile();
    purgeText();
    $('analyzer').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 7. COMPARTIR Y DESCARGAR
async function shareOnLinkedin() {
    if (!lastAnalysis || isSample) return;
    const text = buildShareText(lastAnalysis.finalScore, lastAnalysis.positionName);
    // LinkedIn a veces ignora el texto precargado: lo copiamos por las dudas.
    try {
        await navigator.clipboard.writeText(text);
        $('shareHint').hidden = false;
    } catch { /* sin portapapeles, igual abrimos LinkedIn */ }
    window.open(linkedinShareUrl(text), '_blank', 'noopener');
    track('resultado_compartido', { canal: 'linkedin', puesto_id: lastAnalysis.positionKey, rango_puntaje: scoreRange(lastAnalysis.finalScore) });
}

async function downloadShareImage() {
    if (!lastAnalysis || isSample) return;
    const { finalScore, positionName, positionKey } = lastAnalysis;
    const blob = await canvasToBlob(await drawShareCard(finalScore, positionName));
    const filename = `cv-analyzer-${positionKey.toLowerCase()}-${finalScore}.png`;
    const file = new File([blob], filename, { type: 'image/png' });
    // En el celular, abrimos el menú de compartir del sistema; en la computadora, se descarga.
    if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
        try {
            await navigator.share({ files: [file], text: buildShareText(finalScore, positionName) });
            track('resultado_compartido', { canal: 'nativo', puesto_id: positionKey, rango_puntaje: scoreRange(finalScore) });
            return;
        } catch { /* cancelado: seguimos con la descarga */ }
    }
    downloadBlob(blob, filename);
    track('resultado_compartido', { canal: 'imagen', puesto_id: positionKey, rango_puntaje: scoreRange(finalScore) });
}

function downloadPdf() {
    if (!lastAnalysis) return;
    const original = document.title;
    // El título del documento es el nombre que sugiere el navegador para el PDF.
    document.title = `Informe GB ATF - ${lastAnalysis.positionName}`;
    track('informe_descargado', { puesto_id: lastAnalysis.positionKey, ejemplo: isSample });
    window.print();
    setTimeout(() => { document.title = original; }, 500);
}

// 8. EMAIL
function resetEmailForm() {
    $('userEmail').value = '';
    $('btnEmail').disabled = false;
    $('btnEmail').textContent = 'Enviar informe';
    $('emailStatus').hidden = true;
}

function setEmailStatus(message, type) {
    const el = $('emailStatus');
    el.textContent = message;
    el.className = `status ${type}`;
    el.hidden = false;
}

async function handleEmailSubmit(e) {
    e.preventDefault();
    if (!lastAnalysis) return;

    const email = $('userEmail').value.trim();
    if (!isValidEmail(email)) {
        setEmailStatus('Revisa el email: parece que no es válido.', 'err');
        return;
    }

    const btn = $('btnEmail');
    btn.disabled = true;
    btn.textContent = 'Enviando…';

    try {
        await sendReport(email, lastAnalysis, $('website').value);
        track('informe_enviado', { puesto: lastAnalysis.positionName, puesto_id: lastAnalysis.positionKey, rango_puntaje: scoreRange(lastAnalysis.finalScore) });
        setEmailStatus(`Listo, te enviamos el informe a ${email}. Si no lo ves en unos minutos, revisa la carpeta de spam.`, 'ok');
        btn.textContent = 'Enviado ✓';
    } catch (error) {
        console.error('Error al enviar el email:', error);
        track('error_informe');
        setEmailStatus('No pudimos enviar el informe. Inténtalo de nuevo en unos minutos.', 'err');
        btn.disabled = false;
        btn.textContent = 'Enviar informe';
    }
}

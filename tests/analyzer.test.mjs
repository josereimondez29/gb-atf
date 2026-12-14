// Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, buildTips, createMatcher, evaluateRequirements } from '../assets/js/modules/analyzer.js';
import { ROLE_REQUIREMENTS } from '../assets/js/modules/dictionary.js';
import { normalizeText } from '../assets/js/utils.js';

const req = (result, name) => result.requirements.find(r => r.name === name);

test('el bloque «Qué mejorar» nunca queda vacío, en ningún puesto', () => {
    const cvs = [
        '',
        'Ana. ana@mail.com',
        'CV completo con IA: revisé código con ChatGPT y Copilot, generé pruebas, documenté. Trabajo en equipo y comunicación. Experiencia 2019-2024. Educación. Habilidades: Excel, SAP, CRM, negociación, liderazgo.',
        'Trabajo en equipo, comunicación, liderazgo, empatía, proactividad, adaptabilidad. Experiencia laboral 2018-2024. Educación. Habilidades. IA con Copilot. ana@mail.com linkedin.com/in/ana'
    ];
    for (const cv of cvs) {
        for (const key of Object.keys(ROLE_REQUIREMENTS)) {
            const tips = buildTips(analyze(cv, key));
            assert.ok(tips.length > 0, `${key} sin consejos para el CV: ${cv.slice(0, 40)}`);
        }
    }
});


test('normalizeText quita acentos y símbolos, y protege C#, C++ y .NET', () => {
    assert.equal(normalizeText('Programación en Node.js'), 'programacion en nodejs');
    assert.equal(normalizeText('C# y .NET'), 'csharp y dotnet');
    assert.equal(normalizeText('C++'), 'cplusplus');
});

test('busca por palabra completa: Java no coincide con JavaScript', () => {
    const has = createMatcher('Trabajo con JavaScript y TypeScript');
    assert.equal(has('Java'), false);
    assert.equal(has('JavaScript'), true);
});

test('un framework alcanza: React cumple "Framework frontend" sin Angular ni Vue', () => {
    const has = createMatcher('Desarrollo interfaces con React.');
    const fw = evaluateRequirements(has, 'FRONTEND').find(r => r.name === 'Framework frontend');
    assert.equal(fw.met, true);
    assert.deepEqual(fw.matched, ['React']);
});

test('reconoce términos en español y en inglés', () => {
    const es = analyze('Experiencia en pruebas unitarias y trabajo en equipo', 'FULL_STACK');
    const en = analyze('Experience writing unit tests and strong teamwork', 'FULL_STACK');
    assert.equal(req(es, 'Testing').met, true);
    assert.equal(req(en, 'Testing').met, true);
    assert.ok(es.softSkills.includes('Trabajo en equipo'));
    assert.ok(en.softSkills.includes('Trabajo en equipo'));
});

test('C# cumple el lenguaje de backend sin confundirse con la letra C', () => {
    const conCSharp = analyze('Desarrollador C# con ASP.NET y SQL Server', 'BACKEND');
    const soloC = analyze('Vivo en Capital Federal, C.A.B.A.', 'BACKEND');
    assert.equal(req(conCSharp, 'Lenguaje de backend').met, true);
    assert.equal(req(soloC, 'Lenguaje de backend').met, false);
});

test('un CV full-stack completo puntúa alto y uno vacío puntúa bajo', () => {
    const completo = `
        Ana Torres · ana@ejemplo.com · linkedin.com/in/ana-torres
        Experiencia
        2023 - 2025 Full Stack Developer. React, TypeScript, Node.js, NestJS, PostgreSQL, APIs REST,
        JWT, Jest, Git, GitHub Actions, Docker, AWS, Scrum, HTML y CSS. Trabajo en equipo y comunicación.
        Educación
        Licenciatura en Sistemas
        Habilidades
        ${'Desarrollo de productos web de punta a punta con foco en calidad. '.repeat(40)}`;
    const alto = analyze(completo, 'FULL_STACK');
    const bajo = analyze('Hola', 'FULL_STACK');
    assert.ok(alto.finalScore >= 90, `esperaba >= 90 y dio ${alto.finalScore}`);
    assert.equal(alto.missing.length, 0);
    assert.ok(bajo.finalScore < 15, `esperaba < 15 y dio ${bajo.finalScore}`);
});

test('los requisitos clave pesan más que los que suman', () => {
    const soloClave = analyze('JavaScript React Node.js PostgreSQL', 'FULL_STACK');
    const soloSuma = analyze('HTML CI/CD Docker JWT Scrum', 'FULL_STACK');
    assert.ok(soloClave.skillsScore > soloSuma.skillsScore);
});

test('detecta títulos de sección aunque vengan con letras separadas', () => {
    const res = analyze('F O R M A C I Ó N  Ingeniería en Sistemas', 'FULL_STACK');
    assert.equal(res.format.checks.find(c => c.name === 'Sección de educación').ok, true);
});

test('cada puesto del selector tiene requisitos y al menos uno clave', async () => {
    const { readFileSync } = await import('node:fs');
    const { ROLE_REQUIREMENTS } = await import('../assets/js/modules/dictionary.js');
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const keys = [...html.matchAll(/<option value="([A-Z_]+)"/g)].map(m => m[1]);
    assert.ok(keys.length >= 60, `el selector se quedó corto: ${keys.length} puestos`);
    for (const key of keys) {
        const reqs = ROLE_REQUIREMENTS[key];
        assert.ok(reqs && reqs.length >= 5, `${key} sin requisitos`);
        assert.ok(reqs.some(r => r.weight === 3), `${key} sin requisito clave`);
    }
    assert.deepEqual(Object.keys(ROLE_REQUIREMENTS).sort(), [...keys].sort());
});

test('SDET y QA Automation puntúan distinto el mismo CV', () => {
    const cvQa = 'QA Automation. Selenium, Cypress, JavaScript. Casos de prueba, Postman, Jira, Scrum. Git.';
    const cvSdet = 'SDET. Java, Selenium, Playwright. Diseñé el framework de automatización con Page Object, integrado en GitHub Actions con Docker. JUnit, REST Assured, Git.';
    const qa = (cv) => evaluateRequirements(createMatcher(cv), 'QA_AUTOMATION');
    const sdet = (cv) => evaluateRequirements(createMatcher(cv), 'SDET');
    const pct = (reqs) => reqs.filter(r => r.met).reduce((a, r) => a + r.weight, 0) / reqs.reduce((a, r) => a + r.weight, 0);
    assert.ok(pct(sdet(cvSdet)) > pct(sdet(cvQa)));
    assert.ok(pct(qa(cvQa)) > pct(sdet(cvQa)));
});

test('roles nuevos reconocen su vocabulario', () => {
    const met = (cv, role, name) => evaluateRequirements(createMatcher(cv), role).find(r => r.name === name).met;
    assert.ok(met('Integré Mercado Pago y conciliación bancaria', 'FINTECH', 'Dominio financiero'));
    assert.ok(met('Armé tableros en Power BI', 'DATA_ANALYST', 'Herramientas de BI'));
    assert.ok(met('Facilité retrospectivas y dailies', 'SCRUM_MASTER', 'Scrum y ceremonias'));
    assert.ok(met('Mesa de ayuda N1, tickets en GLPI', 'IT_SUPPORT', 'Soporte técnico'));
    assert.ok(!met('Less is more, room for growth', 'SCRUM_MASTER', 'Marcos ágiles'));
});

test('los puestos de ciberseguridad distinguen un perfil SOC de uno ofensivo', () => {
    const pct = (cv, role) => {
        const reqs = evaluateRequirements(createMatcher(cv), role);
        return reqs.filter(r => r.met).reduce((a, r) => a + r.weight, 0) / reqs.reduce((a, r) => a + r.weight, 0);
    };
    const soc = 'Analista SOC N1. Monitoreo 24/7 en Splunk y Microsoft Sentinel, triage de alertas, respuesta a incidentes, análisis de logs con Sysmon, MITRE ATT&CK, firewalls. CompTIA Security+.';
    const pentest = 'Pentester. OWASP Top 10, Burp Suite, Nmap, Metasploit, inyección SQL, XSS, escalada de privilegios en Active Directory con BloodHound. Informes con CVSS. OSCP, Hack The Box.';
    assert.ok(pct(soc, 'SOC_ANALYST') > pct(soc, 'PENTESTER'));
    assert.ok(pct(pentest, 'PENTESTER') > pct(pentest, 'SOC_ANALYST'));
});

test('mencionar "security" no cuenta como la certificación Security+', () => {
    const certs = evaluateRequirements(createMatcher('Trabajé en security y cloud security'), 'SOC_ANALYST')
        .find(r => r.name === 'Certificaciones de SOC');
    assert.equal(certs.met, false);
});

test('Forward Deployed Engineer pide trabajo con clientes además de programar', () => {
    const reqs = (cv) => evaluateRequirements(createMatcher(cv), 'FDE');
    const clave = (cv) => reqs(cv).filter(r => r.weight === 3 && r.met).length;
    const soloDev = 'Desarrollador Python. Desarrollé APIs REST con FastAPI y PostgreSQL. Git, Docker, AWS.';
    const fde = soloDev + ' Lideré implementaciones con clientes enterprise, POCs y demos. Integré LLMs con RAG y agentes.';
    assert.equal(clave(soloDev), 2);
    assert.equal(clave(fde), 3);
    assert.ok(reqs(fde).find(r => r.name === 'IA aplicada (LLMs)').met);
});

test('los puestos de CRM, SAP, IA y gestión reconocen su vocabulario', () => {
    const met = (cv, role, name) => evaluateRequirements(createMatcher(cv), role).find(r => r.name === name).met;
    assert.ok(met('Analista CRM: automatizaciones con Deluge en Zoho CRM', 'CRM', 'Personalización y automatización del CRM'));
    assert.ok(met('Consultor SAP FICO en S/4HANA', 'SAP', 'Módulos de SAP'));
    assert.ok(met('Desarrollos en ABAP OO y Fiori', 'SAP', 'Desarrollo SAP'));
    assert.ok(met('Construí un sistema RAG con pgvector', 'AI_ENGINEER', 'RAG y búsqueda semántica'));
    assert.ok(met('Certificación PMP', 'PROJECT_MANAGER', 'Certificaciones de gestión'));
    // "PM" de la hora o de Product Manager no debe contar como el módulo SAP PM
    assert.ok(!met('Reuniones a las 5 PM con el PM del equipo', 'SAP', 'Módulos de SAP'));
    // "monday" o "primavera" como palabras comunes no cuentan como herramientas
    assert.ok(!met('Entré en primavera, el monday meeting', 'PROJECT_MANAGER', 'Herramientas de gestión'));
});

test('el ranking ordena los puestos y el CV de ejemplo cae donde debe', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const { SAMPLE_CV } = await import('../assets/js/modules/sample.js');
    const top = rankPositions(SAMPLE_CV, 3);
    assert.equal(top.length, 3);
    assert.equal(top[0].positionKey, 'ADMIN_ASSISTANT');
    assert.ok(top[0].skillsScore >= top[1].skillsScore && top[1].skillsScore >= top[2].skillsScore);
    assert.ok(!top.some(t => t.positionKey === 'FDE'));
    const soc = rankPositions('Analista SOC. Splunk, Microsoft Sentinel, triage de alertas, respuesta a incidentes, análisis de logs, MITRE ATT&CK, firewalls, Windows.', 1);
    assert.equal(soc[0].positionKey, 'SOC_ANALYST');
});


test('los puestos administrativos y gerenciales reconocen su vocabulario', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const met = (cv, role, name) => evaluateRequirements(createMatcher(cv), role).find(r => r.name === name).met;
    assert.ok(met('Conciliación bancaria mensual y cierre contable', 'ACCOUNTING', 'Contabilidad'));
    assert.ok(met('Declaración de ITBMS y retenciones', 'ACCOUNTING', 'Impuestos y cumplimiento fiscal'));
    assert.ok(met('Manejo de nómina y planilla con seguro social', 'PAYROLL_HR', 'Nómina'));
    assert.ok(met('Compras con órdenes de compra y negociación con proveedores', 'PROCUREMENT', 'Compras y proveedores'));
    assert.ok(met('Tablero de KPI y reportes gerenciales en Power BI', 'GENERAL_MANAGER', 'Indicadores y reportes gerenciales'));
    assert.ok(met('Atención al cliente con NPS y tickets bajo SLA', 'CUSTOMER_SERVICE', 'Atención al cliente'));
    assert.ok(met('ISO 9001, no conformidades y acciones correctivas', 'QUALITY_MANAGER', 'Calidad y normas'));
    // el ranking de un CV de administración no debe coronar un puesto técnico
    const r = rankPositions('Asistente administrativa. Excel con tablas dinámicas, facturación electrónica, cuentas por cobrar, atención al cliente, gestión documental.', 1);
    assert.equal(r[0].positionKey, 'ADMIN_ASSISTANT');
});

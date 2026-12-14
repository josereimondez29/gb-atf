# GB ATF — Analizador de CV

Herramienta gratuita de **[GB Automations](https://gbautomations.com)** para quien está buscando
empleo: eliges el puesto, subes tu CV en PDF o DOCX y ves en segundos qué tan compatible es con los
filtros ATS (puntuación de 0 a 100, requisitos que cumples, los que faltan y qué mejorar).

**En producción:** https://atf.gbautomations.com

## Qué hace

- **66 puestos** en 17 áreas: administración y finanzas, gerencia, recursos humanos, comercial,
  compras y logística, marketing, legal, salud, educación, construcción, hostelería y el bloque
  técnico (desarrollo, datos, infraestructura, QA, ciberseguridad, producto).
- Cada requisito es un **grupo de alternativas**: mencionar una alcanza. Pesa distinto ser
  *clave* (3), *importante* (2) o *suma* (1).
- Además del puesto elegido, ordena los puestos donde el CV encaja mejor.
- Revisa que el CV sea legible para un ATS (contacto, secciones, fechas, extensión).

## Privacidad

El CV **no se sube a ningún servidor**: el PDF se lee con PDF.js y el DOCX con Mammoth, en el
navegador. En cuanto se extrae el texto, los bytes del archivo se ponen a cero
(`assets/js/modules/purge.js`, la función se muestra tal cual en la sección «Tu privacidad» de la
página). El texto se suelta al terminar y al hacer clic en «Analizar otro CV».

El informe por email es opcional y envía **solo el resultado** —puesto, puntuación y
recomendaciones— al backend, que lo manda desde `info@gbautomations.com` con la plantilla única de
la casa. No se guarda nada.

## Estructura

```
index.html                     página única
assets/css/style.css           paleta de la casa (#004080)
assets/js/main.js              flujo de la interfaz
assets/js/modules/dictionary.js  requisitos por puesto (el corazón: para agregar un puesto, se toca aquí)
assets/js/modules/analyzer.js    puntuación y ranking (sin DOM, testeable)
assets/js/modules/email.js       POST /api/informe (solo el resultado)
assets/js/modules/purge.js       borrado del archivo y del texto
assets/vendor/                 PDF.js y Mammoth servidos desde el propio dominio
api/app.py                     backend del informe (Flask + plantilla_casa.py)
tests/                         node --test
```

## Desarrollo

```bash
npm test                                   # pruebas del analizador y del diccionario
python3 -m http.server 8080                # servir la página (el email necesita el backend)
```

El backend vive en el VPS (`/opt/gb-atf`, servicio `gb-atf-api`) y escucha en `127.0.0.1:8809`;
nginx publica `/api/` desde el subdominio y sirve el resto como estático.

---

Desarrollado por GB Automations.

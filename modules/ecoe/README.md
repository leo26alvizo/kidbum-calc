# LEO MED | ECOE PRO — piloto 0.1.0

Estación virtual educativa, no validada para acreditación ni para atención real. Rama feature/leo-med-ecoe. Ejecutar desde raíz del repo: `python -m http.server 8000`, abrir http://localhost:8000/modules/ecoe/. Pruebas: `node modules/ecoe/test.cjs`. No requiere paquetes externos.

## Alcance
Cinco estaciones, un caso ficticio por módulo, interrogatorio de selección, exploración verbalizada, estudios, decisiones, razonamiento escrito, debriefing, circuito temporizado, evaluación manual de 33 criterios y rúbrica torácica aparte. No hay IA conversacional, audio clínico ni verificación física. Las acciones generan evidencia didáctica binaria, no calificación institucional. En examen las respuestas clínicas solicitadas son visibles, pero el diagnóstico y debriefing se ocultan hasta cerrar todas las estaciones. El tiempo por defecto de 10 minutos es configurable y no oficial.

## Rúbricas y seguridad
Fuente: transcripción de dos páginas entregada por propietario y fotografías de rúbrica torácica. Criterio 2.4 incompleto: no se inventa. General 10/30/30/30, niveles 0 a 5; no evaluado distinto de cero; total solo si se evalúan todos. Tórax 15/20/35/20/10, pesos internos iguales como decisión didáctica explícita. No combinar notas. Los casos contienen alertas de omisión y conductas inseguras sin penalización institucional inventada. No se infiere calidad de la exploración ni del texto libre. Sin datos reales, sin red para lógica clínica, historial local resumido, sin guardar texto libre. Referencias enlazadas por caso; revisión clínica mexicana y de especialista pendiente, no hay dosis automáticas.

## Integración
Todo bajo modules/ecoe/. No modifica index.html, manifiesto, sw.js ni código de producción. Service worker de alcance ./ y prefijo propio leo-ecoe-; probar coexistencia con el worker padre en ambiente de staging antes de registrar módulo en catálogo. Pendientes: pruebas reales de navegador y offline, revisión clínica de cada caso, recursos visuales y sonoros originales/licenciados, banco ampliado, modo sinodal independiente, mejor evaluación de razonamiento, accesibilidad y actualización PWA. No fusionar hasta aprobación del propietario.

## v0.2 — Encounter experience
Original local SVG scenes (illustrative, not clinical images), six phases, grouped actions, notebook, response history, generic phase mentor only in practice, practice pause, immediate decision panel available from any phase, action sequence in debriefing. No clinical scoring changes. No external assets from the reference site. No audio or conversational AI yet. Hotspots are an illustrative shortcut to existing actions, not anatomical or physical skill validation. Cases remain five. Browser and clinical validation pending.

## v0.3 — Clinical Cinema
Five original AI-generated synthetic patient scenes and one clinic cover, stored locally as SVG-contained WebP. They are contextual artwork, never diagnostic evidence. Compact mobile header, image station cards, six fully visible phase controls, compact urgency/mentor panels and adjusted case-specific visual shortcuts. No clinical data or score changes. No third-party image URLs. Browser/physical skill verification remains pending.

## v0.3.1 — Acerca de y mantenimiento
Adapts LEO MED's `assets/pwa-update-v01060.js`, `release-check.js`, and recovery UX; reuses `assets/theme-chrome-v01036.js` verbatim as `theme-chrome.js`. Separate marker, version, service worker scope and cache namespace. SHA-256 verifies each offline resource before install succeeds. Retry preserves completed files in the new cache and previous installation. Activation and reload are explicit when user is at home; never reload during active station or review. Version marker stays outside SW cache. Browser PWA update validation pending. No clinical changes and no main changes.

## v0.3.2 — Continuidad de evaluación
Cada intento nuevo tiene un identificador local estable. Reabrir y guardar una rúbrica actualiza el registro sin duplicarlo; el total torácico permanece separado. Si falla el almacenamiento, la revisión queda abierta. El resumen distingue evaluaciones guardadas, pendientes y con cambios sin guardar; advierte antes de salir. Los registros anteriores se conservan. Sin cambios clínicos ni de ponderación. Pendiente verificación real de navegador y revisión del despliegue.

## v0.3.3 — Segundo caso de Abdomen
AB02: paciente ficticio Alejandro, 26 años, dolor abdominal de 36 h y apendicitis complicada. Foto proporcionada por propietario, optimizada a WebP 384×288 sin generación ni alteración de la escena; no es evidencia clínica. Selector de casos dentro de Abdomen y circuito de cinco módulos con una variante por módulo. Referencia WSES 2025 publicada en 2026; revisión clínica institucional pendiente. Historial identifica caso; imagen local y precache con SHA-256. No cambia la rúbrica.

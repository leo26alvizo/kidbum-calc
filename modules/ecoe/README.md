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

## v0.4.0 — Expanded patients
Ten fictional cases, two per module. Five-station circuit chooses one case per module at random. Both thorax cases use the supplied thorax rubric. New sources in cases.js; clinical specialist validation pending. Photo tx02 is the user-provided original WebP byte-for-byte; all case details fictional and not linked to real health information. Other photos are synthetic, cropped at native panel pixel resolution, losslessly encoded WebP. No upscaling or lossy recompression. Prior photos replaced with native source panel crops. Offline manifest verifies all files. UI and PWA device testing pending.

## v0.4.1 — Third abdomen patient
AB03 Alejandro, 26 years, complicated appendicitis, ported from the independent v0.3.3 branch with its supplied photograph. All ten existing cases retained, five-station circuit unchanged. Clinical validation pending.

## v0.4.2 — Native photo quality
AB03 restored to supplied original WebP, 1536×1152, byte-for-byte (no new generation, no recompression). TX02 remains 1536×1024. Nine legacy patient sources are 768 pixels wide; no higher resolution masters are currently in this branch. Preserve their exact bytes and proportions; cap rendering at native width, or native/2 on high-density screens, remove thumbnail crop and hover enlargement, move labels below the picture and keep the hotspot layer aligned with the full scene. Tests inspect actual WebP header dimensions, preserve SHA-256, require 1536 px width for new patient assets (legacy exceptions are explicit), and check display sizing. This prevents unnecessary enlargement but cannot reconstruct missing source detail. Replace legacy masters with actual high-resolution originals when available. Device visual validation pending.

## v0.4.3 — Patient identity
AB03: Emmanuel, 24 years old. Original photograph, case findings and assessment unchanged.

## v0.4.4 — LEO MED cover
Uses the exact original approved LEO MED cover from main: assets/kidbum-portada-emm.png, blob e86293bb78f6377cfe7253ddb87016d2a9075d94 (1536×1024). The ECOE PRO heading is live text below the complete image to avoid overlapping its embedded wording. Offline integrity checked; no changes to cases or main.

## v0.4.6 — Unified ECOE PRO cover
Original user-supplied school photo (1536 × 1536 WebP, 175520 bytes) preserved byte-for-byte. One responsive 3:2 card with live ECOE PRO heading, navy gradient and author credit; no white frame or second panel. The viewport crops the photo without altering the stored master. Offline integrity and version marker updated. No clinical changes; v0.4.5 assessment review remains separate.

## v0.4.7 — Third Gineco-obstetricia case
GO03 Lucía, 25 years, fictional stable early-pregnancy bleeding with confirmed left tubal ectopic pregnancy. Distinct from GO01 hemorrhagic shock. Includes diagnostic localization, safety checks, shared specialist treatment and follow-up per NICE NG126 (2026), no automatic prescriptions. Original user-supplied photo preserved byte-for-byte (1536×1024); fictional case details are not associated with the real depicted person's health. Offline hashes and tests updated. Clinical specialist review pending. Twelve cases, five-module circuit. No main changes.

## v0.4.8 — Third Neurología case
NE03 Jesús, fictional patient aged 26, recurrent migraine with typical visual aura; red flags, neurologic exam, diagnostic stewardship, supervised acute management and follow-up. References NICE CG150, AHS neuroimaging guideline and ICHD-3. Original user-supplied WebP 1536×1152 preserved byte-for-byte; case is fictional, not medical information about the depicted person. 13 cases; five-station circuit unchanged. Offline hashes and tests updated. Specialist validation pending. No main changes.

## v0.5.0 — Decision-based ECOE (pilot)
Based on UNAM station development guidance (https://riem.facmed.unam.mx/index.php/riem/article/view/403) and formative integrative ECOE (https://riem.facmed.unam.mx/index.php/riem/article/download/2007/1753?inline=1). All 13 fictional cases now have neutral actions, shuffled options, two scored reasoning selections and case-specific unnecessary study choices. Exam mode default: no mentor/pause, all phases accessible, clinical decision recording and final debriefing only after the circuit. Practice has optional mentor and anatomical shortcuts. Automatic pilot score: communication 10, history 25, examination 20, investigations 15, clinical reasoning 15, management 15. Credit only once; 3 points for designated unnecessary study, 5 for specified sequence error, 15 per designated critical unsafe action; cap 59 after critical action, 69 after omission of designated safety action. These are authored training rules, not institution rules or validated pass thresholds. Noncritical history/exam extras cost time only. Free text, quality of communication and psychomotor technique require human review. Fixed scripted responses, no AI interpretation or physiological trajectory. No automatic drug doses. Separate original rubrics retained; local history auto-saves summaries and updates manual score by stable attempt ID. All photos and clinical case source text preserved. Pending independent clinical, psychometric and mobile/PWA validation.

Fixed blueprint: exactly five stations in the order Gineco-obstetricia, Tórax, Abdomen, Neurología, Pediatría. Thirteen cases are alternatives, never thirteen circuit stations. A missing module fails closed. Selected missing critical clinical data also trigger safety caps; explicit decisions not to order routine studies and PE02 repeat oximetry are preserved. The test suite covers the fixed blueprint with 100 deterministic samples. Additional background: https://www.revista.unam.mx/2018v19n6/examen-clinico-objetivo-estructurado-el-reto-a-vencer-para-ejercer-la-medicina/ ; https://www.scielo.org.mx/scielo.php?lng=es&nrm=iso&pid=S2007-50572017000400248&script=sci_arttext_plus&tlng=es .

## v0.5.1 — TX03 coronary emergency (content release before Clinical Dynamics)
Andrés, 44 years, fictional anterior STEMI case. Original user photo 1536×1152 WebP, exact SHA-256 e6dbdd9031ef9eb8af27a740f2745a930046e1dbffdaf2852237eda29d65c213. Case-specific scripted history, ECG description, early non-elevated troponin, sildenafil contraindication, urgent PCI-capable hospital pathway and unsafe choices. References IMSS-357-21 and 2025 ACC/AHA ACS guideline. Test selection includes a critical unsafe stress-test choice. Automatic score preserves educational caps and prioritizes ECG and reperfusion; troponin is optional for scoring, not a prerequisite for reperfusion. No live physiology, graphical ECG or real prescription yet. 14 patients and exactly five stations, 162 possible combinations. Specialist and on-device validation pending. No changes to main or earlier case assets.

## v0.5.2 — TX03 display name correction
Patient TX03 is now Ángel. Same image, clinical content, assessment and stable case ID. Clinical Dynamics remains pending.

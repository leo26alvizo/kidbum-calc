/* KidBum Pharma · explorador opt-in de etiquetado estadounidense (v0.10.49).
 * CONSULTA EN LÍNEA Y NO COTEJADA CON MÉXICO.
 * No se envían datos de pacientes, no se elige automáticamente la presentación.
 * No transforma ni recomienda dosis: transcribe las secciones SPL elegidas por el usuario.
 * Etiquetas presentadas por el fabricante / distribuidor; no equivalen a validación FDA.
 */
(function(root){
'use strict';
const API='https://api.fda.gov/drug/label.json';
const DM='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=';
const TERMS=Object.freeze({
 "cefalexina":"cephalexin","cefadroxilo":"cefadroxil","cefuroxima":"cefuroxime","cefixima":"cefixime","claritromicina":"clarithromycin","albendazol":"albendazole","mebendazol":"mebendazole","ivermectina":"ivermectin","nitazoxanida":"nitazoxanide","loratadina":"loratadine","cetirizina":"cetirizine","desloratadina":"desloratadine","levocetirizina":"levocetirizine","lactulosa":"lactulose","prednisolona":"prednisolone","metilprednisolona":"methylprednisolone","montelukast":"montelukast","ipratropio":"ipratropium","ampicilina":"ampicillin","valproato":"valproic acid","famotidina":"famotidine","simeticona":"simethicone","diclofenaco":"diclofenac","clorfeniramina":"chlorpheniramine","clorfenamina":"chlorpheniramine",

 amoxicilina:'amoxicillin','amoxicilina-clavulanato':'amoxicillin clavulanate',
 cefazolina:'cefazolin',ceftriaxona:'ceftriaxone',cefotaxima:'cefotaxime',cefepima:'cefepime',
 'piperacilina-tazobactam':'piperacillin tazobactam',vancomicina:'vancomycin',
 meropenem:'meropenem',metronidazol:'metronidazole',gentamicina:'gentamicin',
 amikacina:'amikacin',azitromicina:'azithromycin',paracetamol:'acetaminophen',
 ibuprofeno:'ibuprofen',ketorolaco:'ketorolac',metamizol:'metamizole',
 morfina:'morphine',fentanilo:'fentanyl',omeprazol:'omeprazole',
 ondansetron:'ondansetron',metoclopramida:'metoclopramide',
 'insulina-regular':'insulin human','insulina-nph':'insulin human',
 'insulina-glargina':'insulin glargine','insulina-lispro':'insulin lispro',
 metformina:'metformin',enoxaparina:'enoxaparin',heparina:'heparin',
 warfarina:'warfarin',apixaban:'apixaban',adrenalina:'epinephrine',
 noradrenalina:'norepinephrine',atropina:'atropine',adenosina:'adenosine',
 amiodarona:'amiodarone','sulfato-magnesio':'magnesium sulfate',
 'potasio-iv':'potassium chloride','gluconato-calcio':'calcium gluconate',
 'bicarbonato-sodio':'sodium bicarbonate',furosemida:'furosemide',
 losartan:'losartan',amlodipino:'amlodipine',metoprolol:'metoprolol',
 enalapril:'enalapril',prednisona:'prednisone',
 aciclovir:'acyclovir',valaciclovir:'valacyclovir',oseltamivir:'oseltamivir',
 ciprofloxacino:'ciprofloxacin',levofloxacino:'levofloxacin',
 doxiciclina:'doxycycline',nitrofurantoina:'nitrofurantoin',
 fosfomicina:'fosfomycin',clindamicina:'clindamycin',
 'trimetoprima-sulfametoxazol':'sulfamethoxazole trimethoprim',
 hidroxizina:'hydroxyzine',hidralazina:'hydralazine',
 valsartan:'valsartan',telmisartan:'telmisartan',olmesartan:'olmesartan',
 clortalidona:'chlorthalidone',hidroclorotiazida:'hydrochlorothiazide',
 bisoprolol:'bisoprolol',levotiroxina:'levothyroxine',
 'levotiroxina-sodica':'levothyroxine',pantoprazol:'pantoprazole',
 naproxeno:'naproxen',sumatriptan:'sumatriptan',colchicina:'colchicine',
 alopurinol:'allopurinol',febuxostat:'febuxostat',
 atorvastatina:'atorvastatin',rosuvastatina:'rosuvastatin',
 simvastatina:'simvastatin',ezetimiba:'ezetimibe',
 clopidogrel:'clopidogrel',dabigatran:'dabigatran',
 rivaroxaban:'rivaroxaban',edoxaban:'edoxaban',
 semaglutida:'semaglutide',empagliflozina:'empagliflozin',
 dapagliflozina:'dapagliflozin',espironolactona:'spironolactone',
 budesonida:'budesonide',salbutamol:'albuterol',
 propranolol:'propranolol',carvedilol:'carvedilol',
 midazolam:'midazolam',diazepam:'diazepam',lorazepam:'lorazepam',
 fenitoina:'phenytoin',levetiracetam:'levetiracetam',
 fluconazol:'fluconazole',anfotericina:'amphotericin',linezolid:'linezolid',
 dexametasona:'dexamethasone',hidrocortisona:'hydrocortisone',
 'acido-tranexamico':'tranexamic acid'
});
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function defaultTerm(m){
 if(TERMS[m.id])return TERMS[m.id];
 /* Search hints are NOT equivalent substances, translated names or indications. */
 return normalize(m.name).replace(/\([^)]*\)/g,'').replace(/[^a-z0-9 /+-]/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
}
function cleanTerm(value){return normalize(value).replace(/[^a-z0-9 /+-]/g,' ').replace(/\s+/g,' ').trim().slice(0,90);}
function buildQuery(value){
 const term=cleanTerm(value);
 if(term.length<3)return null;
 /* Exact phrase query in openFDA syntax; no user-controlled query operators. */
 return 'openfda.generic_name:"'+term.replace(/["\\]/g,'')+'" AND _exists_:dosage_and_administration';
}
function buildApiUrl(value){
 const q=buildQuery(value);
 return q?API+'?search='+encodeURIComponent(q)+'&limit=8':null;
}
function getFirst(x){return Array.isArray(x)&&x.length?String(x[0]):'';}
function parseMeta(label){
 const f=label&&typeof label==='object'&&label.openfda&&typeof label.openfda==='object'?label.openfda:{};
 return {
  generic:getFirst(f.generic_name),brand:getFirst(f.brand_name),
  manufacturer:getFirst(f.manufacturer_name),route:(f.route||[]).join(', '),
  productType:getFirst(f.product_type),
  splSetId:getFirst(f.spl_set_id),
  date:/^\d{8}$/.test(label?.effective_time||'')?
   label.effective_time.slice(0,4)+'-'+label.effective_time.slice(4,6)+'-'+label.effective_time.slice(6):''
 };
}
const FIELDS=Object.freeze([
 ['indications_and_usage','Indicaciones y usos registrados en la etiqueta'],
 ['dosage_and_administration','Dosis y administración · esquema de la presentación elegida'],
 ['dosage_forms_and_strengths','Formas farmacéuticas y concentraciones'],
 ['boxed_warning','Advertencias destacadas'],
 ['contraindications','Contraindicaciones'],
 ['warnings_and_cautions','Advertencias y precauciones'],
 ['drug_interactions','Interacciones descritas'],
 ['pediatric_use','Uso pediátrico'],
 ['geriatric_use','Uso en adultos mayores'],
 ['pregnancy','Embarazo'],
 ['renal_impairment','Insuficiencia renal'],
 ['hepatic_impairment','Insuficiencia hepática']
]);
function labeledSections(label){
 if(!label||typeof label!=='object')return [];
 return FIELDS.map(([key,title])=>({key,title,text:Array.isArray(label[key])?label[key].filter(x=>typeof x==='string').join('\n\n'):''})).filter(x=>x.text);
}
function textNode(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function sourceLink(href,title){
 const a=textNode('a',title);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
/* Source-specific reference summaries; no order generation, no universal dosing. */
const POSOLOGY=Object.freeze([{"id":"loratadina","setid":"170061e9-e529-4ff0-e054-00144ff8d46c","version":19,"effective":"2026-12-14","product":"Children’s Claritin Allergy, solución oral 5 mg/5 mL (Bayer)","scope":"Alivio temporal de síntomas de rinitis alérgica, según etiqueta OTC de EE. UU.","regimens":[["≥6 años, incluido adulto","10 mg (10 mL) VO cada 24 h; máximo 10 mg/24 h."],["2 a <6 años","5 mg (5 mL) VO cada 24 h; máximo 5 mg/24 h."]],"limits":["Menores de 2 años: esta etiqueta remite al médico y no ofrece pauta.","En enfermedad renal o hepática, consultar al médico; no extrapolar ajuste.","No usar si alergia a los componentes. Usar dispositivo dosificador del producto."],"sections":["Active ingredient","Uses","Directions","Warnings"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=170061e9-e529-4ff0-e054-00144ff8d46c"},{"id":"cetirizina","setid":"44b22f6f-5731-4dfe-af33-4e4e54fc3af5","version":2,"effective":"2026-12-14","product":"Cetirza, tableta de cetirizina HCl 10 mg (HART Health)","scope":"Síntomas de alergia respiratoria, según etiqueta OTC de esta tableta.","regimens":[["≥12 años, incluido adulto","10 mg VO cada 24 h; máximo 10 mg/24 h."]],"limits":["Menores de 12 años: consultar médico; esta etiqueta no establece pauta pediátrica para ellos.","No extrapolar a gotas o jarabe. Consultar por enfermedad renal o hepática.","Somnolencia; alcohol y sedantes pueden aumentarla; evitar si alergia a cetirizina o hidroxizina."],"sections":["Active ingredient","Uses","Directions","Warnings"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=44b22f6f-5731-4dfe-af33-4e4e54fc3af5"},{"id":"lactulosa","setid":"163d5093-e35c-0bbf-e063-6294a90a803e","version":5,"effective":"2026-08-03","product":"Lactulose Solution USP 10 g/15 mL (Kesin Pharma)","scope":"Encefalopatía portosistémica en adulto; NO corresponde a dosis de estreñimiento.","regimens":[["Adultos · pauta oral habitual","20–30 g (30–45 mL) VO 3–4 veces al día, titulada cada 1–2 días a 2–3 evacuaciones blandas/día."]],"limits":["No usar en pacientes que requieren dieta baja en galactosa.","Monitorizar diarrea, hidratación y electrolitos; reducir o reevaluar si diarrea.","En deterioro neurológico o riesgo de aspiración, manejo hospitalario; no extrapolar esta pauta a niños, vía rectal ni estreñimiento."],"sections":["Indications and Usage","Dosage and Administration","Contraindications"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=163d5093-e35c-0bbf-e063-6294a90a803e"},{"id":"albendazol","setid":"f5c7b8cb-a81f-4b13-b3c4-f6edaf880d3b","version":13,"effective":"2019-07-01","product":"Albendazole tabletas 200 mg (Actavis), etiqueta v13 listada 27/11/2026","scope":"Hidatidosis o neurocisticercosis; tratamiento especializado, no desparasitación intestinal rutinaria.","regimens":[["≥60 kg","400 mg VO cada 12 h con alimentos."],["<60 kg","15 mg/kg/DÍA VO dividido cada 12 h con alimentos; máximo 800 mg/día."],["Duración · hidatidosis","3 ciclos de 28 días, separados por 14 días sin albendazol."],["Duración · neurocisticercosis","8–30 días según etiqueta; confirmar tipo, número y localización de lesiones y guía especializada."]],"limits":["Hemograma y transaminasas al inicio de cada ciclo y cada 2 semanas; prueba de embarazo antes del tratamiento si aplica.","Neurocisticercosis: evaluación especializada, incluidos corticoides/anticonvulsivos cuando corresponda; no iniciar empíricamente.","Contraindicado en hipersensibilidad a benzimidazoles; revisar embarazo y riesgo hepático. No extrapolar a otras parasitosis."],"sections":["2.1","2.2","2.3","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f5c7b8cb-a81f-4b13-b3c4-f6edaf880d3b"},{"id":"oseltamivir","setid":"339778ee-0b6f-6d81-e063-6394a90a2d32","version":5,"effective":"2026-11-11","product":"Oseltamivir phosphate cápsulas 30, 45 y 75 mg (Zhejiang Poly Pharm)","scope":"Influenza, tratamiento o profilaxis en adultos; pauta extraída de tabla 2 de esta etiqueta.","regimens":[["Adulto con ClCr >60–90 mL/min · tratamiento","75 mg VO cada 12 h por 5 días."],["ClCr >30–60 mL/min · tratamiento","30 mg VO cada 12 h por 5 días."],["ClCr >10–30 mL/min · tratamiento","30 mg VO cada 24 h por 5 días."],["Adulto con ClCr >60–90 mL/min · profilaxis","75 mg VO cada 24 h; poscontacto ≥10 días según esta etiqueta."]],"limits":["No trasladar a pediatría, diálisis o ClCr ≤10 sin consultar secciones correspondientes.","La etiqueta recomienda inicio precoz dentro de 48 h; guías pueden indicar tratamiento posterior en casos graves.","Hipersensibilidad grave: contraindicación. No intercambiar esquemas de tratamiento y profilaxis."],"sections":["2.1","2.4 tabla 2","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=339778ee-0b6f-6d81-e063-6394a90a2d32"},{"id":"cefalexina","setid":"266cf6e2-eb23-026f-e063-6294a90afb5f","version":2,"effective":"2026-12-08","product":"Cephalexin cápsulas 250 y 500 mg (Coupler LLC)","scope":"Infecciones por bacterias susceptibles, cuando la cefalexina esté indicada según diagnóstico y guía local.","regimens":[["≥15 años · pauta usual","250 mg VO cada 6 h o 500 mg cada 12 h; 7–14 días según esta etiqueta."],["≥15 años · infecciones más graves","Hasta 4 g/día VO en 2–4 dosis iguales; no es pauta automática."],["Pediatría >1 año · pauta habitual","25–50 mg/kg/DÍA VO en dosis iguales por 7–14 días; no convertir a mL desde cápsulas. En infección grave 50–100 mg/kg/DÍA; otitis media 75–100 mg/kg/DÍA según esta etiqueta."],["≥15 años · ClCr 30–59 mL/min","Máximo 1 g/día según tabla renal; ClCr inferior requiere ajuste específico."]],"limits":["En infecciones por estreptococo β-hemolítico, etiqueta indica al menos 10 días.","Confirmar alergia a cefalosporinas y otros β-lactámicos, función renal y sensibilidad; no usar ante cuadro viral.","No es recomendación empírica de primera línea para otitis; validar guía local. No extrapolar tabla renal a menores de 15 años."],"sections":["1.1–1.6","2.1–2.3","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=266cf6e2-eb23-026f-e063-6294a90afb5f"},{"id":"amoxicilina","setid":"992d7829-34d1-4c88-8a5c-1a92d001d194","version":2,"effective":"2026-12-16","product":"Amoxicillin suspensión oral 200 y 400 mg/5 mL (Preferred Pharmaceuticals)","scope":"Infecciones ORL, piel y genitourinarias por microorganismos susceptibles β-lactamasa negativos, según etiqueta. No es pauta de todas las infecciones.","regimens":[["Adulto o ≥3 meses y >40 kg · leve/moderada ORL, piel o GU","500 mg VO cada 12 h o 250 mg cada 8 h."],["≥3 meses y <40 kg · mismas indicaciones leves/moderadas","25 mg/kg/DÍA VO en 2 dosis cada 12 h o 20 mg/kg/DÍA en 3 dosis cada 8 h."],["Adulto o ≥3 meses y >40 kg · grave o vía respiratoria baja","875 mg VO cada 12 h o 500 mg cada 8 h."],["≥3 meses y <40 kg · grave o vía respiratoria baja","45 mg/kg/DÍA VO en 2 dosis o 40 mg/kg/DÍA en 3 dosis."],["<12 semanas · límite de etiqueta","No exceder 30 mg/kg/DÍA dividido cada 12 h; valoración neonatal obligatoria."]],"limits":["No extrapolar a 40 kg exactos, a otitis que requiera dosis altas por guía, H. pylori, profilaxis u otras indicaciones.","Si TFG <30 mL/min, evitar pauta de 875 mg; consultar sección renal. No hay recomendaciones renales pediátricas para lactantes pequeños.","En S. pyogenes, al menos 10 días según etiqueta; duración de otras infecciones según guía. Contraindicación: hipersensibilidad grave a β-lactámicos."],"sections":["1","2.2","2.3","2.5","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=992d7829-34d1-4c88-8a5c-1a92d001d194"},{"id":"levocetirizina","setid":"50ccc700-72cf-4d1e-92f6-6dc98c20928a","version":1,"effective":"2026-12-11","product":"Levocetirizine dihydrochloride, comprimido ranurado 5 mg (Annora)","scope":"Urticaria idiopática crónica, según etiqueta.","regimens":[["≥12 años","5 mg VO cada 24 h por la noche; algunos pacientes responden a 2.5 mg."],["6–11 años","2.5 mg VO cada 24 h por la noche; no superar esa dosis."]],"limits":["En ≥12 años con alteración renal se requiere reducción de dosis/intervalo según ClCr y tabla de etiqueta; no usar con ClCr <10 mL/min o hemodiálisis.","Contraindicada en niños de 6 meses a 11 años con insuficiencia renal según esta etiqueta. No extrapolar estas tabletas a lactantes.","Revisar hipersensibilidad, somnolencia, depresores del SNC y función renal."],"sections":["2.2","3","4.2–4.3","8.6–8.7"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=50ccc700-72cf-4d1e-92f6-6dc98c20928a"},{"id":"desloratadina","setid":"c671342e-69a2-4ca5-abc2-8166ed4240d4","version":7,"effective":"2026-08-25","product":"CLARINEX, tableta 5 mg y referencia histórica a solución oral 0.5 mg/mL (Organon)","scope":"Rinitis alérgica estacional desde 2 años; perenne y urticaria idiopática crónica desde 6 meses, según etiqueta.","regimens":[["≥12 años","5 mg VO cada 24 h."],["6–11 años","2.5 mg VO cada 24 h, formulación apropiada."],["12 meses–5 años","1.25 mg VO cada 24 h, solución oral."],["6–11 meses, solo indicaciones autorizadas para esa edad","1 mg VO cada 24 h, solución oral."],["Adulto con alteración renal o hepática","5 mg VO cada 48 h como inicio según etiqueta."]],"limits":["La etiqueta señala que su propia solución y RediTabs ya no se comercializan en EE. UU.; confirmar disponibilidad y concentración del producto real.","Sin pauta renal/hepática pediátrica establecida en esta etiqueta.","Evitar si hipersensibilidad a desloratadina, loratadina o excipientes."],"sections":["1.1–1.3","2.1–2.5","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c671342e-69a2-4ca5-abc2-8166ed4240d4"},{"id":"cefadroxilo","setid":"ab9cf28c-7c16-4bfa-879d-c360b4d1d5a6","version":25,"effective":"2026-11-09","product":"Cefadroxil cápsulas, USP (PD-Rx)","scope":"ITU, piel y tejidos blandos, faringoamigdalitis estreptocócica por microorganismos susceptibles; selección según guía local.","regimens":[["Adulto · cistitis no complicada","1–2 g/día VO en una o dos tomas."],["Adulto · piel o faringoamigdalitis por grupo A","1 g/día VO en una o dos tomas; faringoamigdalitis por grupo A: 10 días."],["Niños · ITU o piel distinta de impétigo","30 mg/kg/DÍA VO dividido cada 12 h."],["Niños · faringitis, amigdalitis o impétigo","30 mg/kg/DÍA VO en una o dos tomas; estreptococo betahemolítico: al menos 10 días."]],"limits":["Verificar ajuste renal según tabla de etiqueta; no usar en alergia a cefalosporinas.","La etiqueta no establece una edad mínima ni un máximo pediátrico universal para estas pautas; confirmarlos en referencia pediátrica específica.","No convertir dosis a volumen a partir de la etiqueta de cápsulas. Duración restante según foco."],"sections":["Indications and Usage","Dosage and Administration – Adults, Children, Renal Impairment","Contraindications"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ab9cf28c-7c16-4bfa-879d-c360b4d1d5a6"},{"id":"cefixima","setid":"068e6edd-a5fe-40d8-8dcf-ac82b78dced4","version":10,"effective":"2026-12-02","product":"Cefixime, polvo para suspensión oral 100 o 200 mg/5 mL (Aurobindo)","scope":"ITU no complicada, otitis media, faringoamigdalitis y exacerbación bacteriana de bronquitis crónica por patógenos susceptibles, según etiqueta. No incluye pauta de gonorrea en este resumen.","regimens":[["Adulto","400 mg/día VO según sección 2.1."],["Niños ≥6 meses","8 mg/kg/DÍA VO en una toma o 4 mg/kg/dosis cada 12 h; máximo de pauta adulta 400 mg/día. >45 kg o >12 años: pauta adulta según etiqueta."]],"limits":["En infección por S. pyogenes: al menos 10 días; no es selección empírica automática.","ClCr <60 mL/min: consultar tabla específica de ajuste; no extrapolar entre concentraciones.","Contraindicado en alergia a cefixima/cefalosporinas. No usar esta pauta para gonorrea; consultar guía actual."],"sections":["1.1–1.6","2.1–2.3","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=068e6edd-a5fe-40d8-8dcf-ac82b78dced4"},{"id":"mebendazol","setid":"a8c46363-f739-4f6e-bca8-1ce5e8d3f78d","version":11,"effective":"2021-08-23","product":"EMVERM, tableta masticable 100 mg (Amneal)","scope":"Enterobiasis, ascariasis, tricuriasis y anquilostomiasis gastrointestinales en ≥2 años.","regimens":[["Enterobiasis, ≥2 años","100 mg VO una vez."],["Ascariasis, tricuriasis o anquilostomiasis, ≥2 años","100 mg VO cada 12 h durante 3 días."]],"limits":["Si no hay curación a las tres semanas, esta etiqueta contempla un segundo ciclo; comprobar guía específica (p. ej., reinfección por oxiuros).","No extrapolar a menores de 2 años ni otras presentaciones. Revisar embarazo, alergia y medicación concomitante."],"sections":["1","2","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a8c46363-f739-4f6e-bca8-1ce5e8d3f78d"},{"id":"nitazoxanida","setid":"e90f98d9-3c9b-4e75-ba18-5517283eadf0","version":10,"effective":"2024-03-20","product":"ALINIA, suspensión 100 mg/5 mL y tabletas 500 mg (Lupin)","scope":"Diarrea por Giardia lamblia o Cryptosporidium parvum, según etiqueta.","regimens":[["1–3 años","100 mg (5 mL de 100 mg/5 mL) VO cada 12 h con alimentos durante 3 días."],["4–11 años","200 mg (10 mL de 100 mg/5 mL) VO cada 12 h con alimentos durante 3 días."],["≥12 años","500 mg VO cada 12 h con alimentos durante 3 días."]],"limits":["No administrar tabletas de 500 mg a menores de 12 años. No extrapolar a <1 año.","Eficacia no demostrada para criptosporidiosis en personas con VIH/inmunodeficiencia en esta etiqueta.","Farmacocinética renal y hepática no estudiada; confirmar seguridad, alergias y diagnóstico."],"sections":["1","2.1–2.2","8.6"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e90f98d9-3c9b-4e75-ba18-5517283eadf0"},{"id":"montelukast","setid":"482dcc92-b47f-4ea6-854a-f5ac2aea7842","version":6,"effective":"2026-10-19","product":"SINGULAIR, tabletas 10 mg, masticables 4/5 mg y granulado 4 mg (Organon)","scope":"Asma de mantenimiento, prevención de broncoconstricción por ejercicio y rinitis alérgica seleccionada; NO rescate agudo.","regimens":[["Asma ≥15 años","10 mg VO cada noche."],["Asma 6–14 años","5 mg masticable VO cada noche."],["Asma 2–5 años","4 mg masticable o granulado VO cada noche."],["Asma 12–23 meses","4 mg granulado VO cada noche."],["Broncoconstricción por ejercicio ≥6 años","6–14 años: 5 mg; ≥15 años: 10 mg VO al menos 2 h antes; no repetir en 24 h ni añadir si ya usa pauta diaria."],["Rinitis alérgica, solo si alternativas ineficaces o intoleradas","Mismas dosis por edad; estacional desde 2 años, perenne desde 6 meses (granulado 4 mg para 6–23 meses)."]],"limits":["Advertencia destacada: eventos neuropsiquiátricos graves, incluidos pensamientos suicidas. Informar, suspender y contactar al profesional si aparecen cambios conductuales.","No sustituye broncodilatador de rescate ni corticoide inhalado. No duplicar dosis por indicaciones coexistentes.","No se requiere ajuste renal ni en alteración hepática leve-moderada según etiqueta; revisar casos graves."],"sections":["Boxed Warning","2.1–2.5","3","4","8.6–8.7"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=482dcc92-b47f-4ea6-854a-f5ac2aea7842"},{"id":"cefdinir","setid":"9ba5cb2d-6272-27de-e053-2995a90a58c8","version":6,"effective":"2026-12-11","product":"Cefdinir cápsulas USP (Nucare)","scope":"Adultos/adolescentes, infecciones leves-moderadas por microorganismos susceptibles.","regimens":[["Neumonía adquirida en comunidad o infección cutánea no complicada","300 mg VO cada 12 h por 10 días según etiqueta."],["Sinusitis maxilar aguda","300 mg cada 12 h o 600 mg cada 24 h VO por 10 días."],["Faringoamigdalitis o exacerbación bacteriana de bronquitis crónica","300 mg VO cada 12 h durante 5–10 días o 600 mg cada 24 h durante 10 días."]],"limits":["Máximo de estos esquemas 600 mg/día. No extrapolar a menores, suspensión oral ni infecciones graves.","Revisar ajuste renal y alergia a cefalosporinas; seleccionar según guía y sensibilidad local, no solo etiqueta."],"sections":["Indications and Usage","Dosage and Administration","Contraindications"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9ba5cb2d-6272-27de-e053-2995a90a58c8"},{"id":"simeticona","setid":"5e08709c-846a-7f13-e053-2991aa0a09a6","version":5,"effective":"2026-12-14","product":"Infants Gas Relief, suspensión 20 mg/0.3 mL (Geri-Care)","scope":"Alivio sintomático de gases según esta presentación OTC.","regimens":[["<2 años y <24 lb (~10.9 kg)","20 mg (0.3 mL) VO según necesidad, después de comidas y al acostarse."],["≥2 años y ≥24 lb (~10.9 kg)","40 mg (0.6 mL) VO según necesidad, después de comidas y al acostarse."]],"limits":["Etiqueta: no exceder 12 dosis/día. No aplicar a otra concentración ni usar goteros no calibrados.","Si edad y peso no coinciden con la tabla, consultar antes de usar; no inferir dosis neonatal.","No sustituye valoración de dolor persistente, distensión marcada, vómito o sospecha de obstrucción."],"sections":["Active ingredient","Use","Directions"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5e08709c-846a-7f13-e053-2991aa0a09a6"},{"id":"celecoxib","setid":"76f9bcb7-0e94-485f-816d-61d4e1ed24e0","version":6,"effective":"2026-12-10","product":"Celecoxib cápsulas 50, 100, 200 y 400 mg (Tianjin Tianyao)","scope":"Artrosis, artritis reumatoide y artritis reumatoide juvenil según etiqueta.","regimens":[["Adulto · artrosis","200 mg/día VO en una toma o 100 mg cada 12 h."],["Adulto · artritis reumatoide","100–200 mg VO cada 12 h."],["Artritis reumatoide juvenil ≥2 años, 10–25 kg","50 mg VO cada 12 h."],["Artritis reumatoide juvenil ≥2 años, >25 kg","100 mg VO cada 12 h."]],"limits":["Usar menor dosis eficaz durante el menor tiempo; revisar riesgo trombótico cardiovascular, gastrointestinal y renal.","Contraindicaciones de etiqueta incluyen cirugía de revascularización coronaria, alergia a AINE/sulfonamidas o reacción asmática a AAS/AINE.","Revisar embarazo, función renal/hepática e interacciones; no extrapolar dosis a <10 kg."],"sections":["2.1–2.4","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=76f9bcb7-0e94-485f-816d-61d4e1ed24e0"},{"id":"bisacodilo","setid":"edc31d33-0b6e-458c-9d69-859bbb58b0df","version":9,"effective":"2026-12-14","product":"Rite Aid, tabletas 5 mg de liberación retardada","scope":"Estreñimiento ocasional según etiqueta OTC.","regimens":[["≥12 años","5–15 mg VO en una sola toma diaria."],["6 a <12 años","5 mg VO en una sola toma diaria."]],"limits":["<6 años: consultar médico; no extrapolar a supositorios ni enemas.","No usar como tratamiento crónico sin evaluación. Verificar dolor abdominal, vómito o sospecha de obstrucción; confirmar instrucciones del producto."],"sections":["Active ingredient","Uses","Directions"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edc31d33-0b6e-458c-9d69-859bbb58b0df"},{"id":"cefazolina","setid":"d91a8d13-99a0-4d87-88dc-71cbd37922b4","version":18,"effective":"2026-08-31","product":"Cefazolin in Dextrose Injection, Baxter · bolsas IV de dosis fija","scope":"Infecciones susceptibles; infusión IV. No extrapolar a viales IM.","regimens":[["Adulto · infección moderada/grave, ClCr ≥55 mL/min","500 mg–1 g IV cada 6–8 h. Esta bolsa solo permite 1, 2 o 3 g; usar otra formulación para 500 mg."],["Adulto · profilaxis perioperatoria, ClCr ≥55 mL/min","1–2 g IV si peso <120 kg; 3 g si ≥120 kg, 30–60 min antes de cirugía. Redosis según procedimiento y protocolo."],["Pediatría no neonatal · infección leve/moderada, ClCr ≥70 mL/min según etiqueta","25–50 mg/kg/DÍA en 3–4 dosis; grave hasta 100 mg/kg/DÍA. Usar otra formulación si dosis no coincide con bolsa fija."]],"limits":["Infundir aproximadamente 30 min. No usar bolsa por vía IM.","Ajuste renal según tablas 5/6 de etiqueta; no extrapolar entre edades ni habilitar cálculo neonatal.","Revisar alergia grave a betalactámicos, susceptibilidad, función renal, convulsiones, diarrea por C. difficile y TP en pacientes de riesgo.","Probenecid reduce eliminación renal; asociación no recomendada. No prolongar profilaxis automáticamente."],"sections":["2.1","2.2","2.3","2.4","4","5","7","8.4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d91a8d13-99a0-4d87-88dc-71cbd37922b4","reviewedAt":"2027-01-01"},{"id":"sacubitrilo-valsartan","setid":"000dc81d-ab91-450c-8eae-8eb74e72296f","version":26,"effective":"2026-11-20","product":"Entresto · tabletas de sacubitrilo/valsartán, Novartis","scope":"Insuficiencia cardiaca adulta; seleccionar según estabilidad, FEVI, presión, función renal y tratamiento previo.","regimens":[["Adulto · inicio habitual","49/51 mg VO cada 12 h; titular cada 2–4 semanas hasta 97/103 mg cada 12 h si tolera."],["Adulto · sin IECA/ARA-II previo, dosis previa baja, TFGe <30 mL/min/1.73 m² o Child-Pugh B","Inicio a mitad de dosis habitual (24/26 mg cada 12 h); titular según tolerancia."]],"limits":["Contraindicado con IECA: separar ≥36 h al cambiar desde o hacia IECA. No asociar otro ARA-II.","Contraindicado con antecedente de angioedema por IECA/ARA-II o aliskireno en diabetes.","Toxicidad fetal: evitar durante embarazo. No recomendado en hepatopatía grave.","Vigilar PA, potasio y función renal. Angioedema con compromiso de vía aérea: urgencia. No extrapolar a pediatría."],"sections":["2.2","2.6","2.7","2.8","4","5","7"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=000dc81d-ab91-450c-8eae-8eb74e72296f","reviewedAt":"2027-01-01"}].map(r=>Object.freeze(r)));
const doseById=Object.freeze(Object.fromEntries(POSOLOGY.map(r=>[r.id,r])));
function localStatus(m){
 const id=m.id;
 const p=root.KidBumPediatricDrugReferences?.records?.[id];
 const h=root.KidBumPharmaHospitalReference?.byId?.[id];
 const g=root.KidBumPharmaIndicationsUI?.doseForDrug?.(id);
 const mono=root.KidBumPharmaMonographs?.byId?.[id];
 return Boolean(doseById[id]||h||mono?.regimens?.length||p?.regimens?.length||(Array.isArray(g)?g.length:g))?'partial':'pending';
}
function coverage(){const lib=root.KidBumPharmaCore;const all=lib?.records||[];const partial=all.filter(m=>localStatus(m)==='partial').length;return {total:all.length,partial,pending:all.length-partial,added:POSOLOGY.length};}
function coverageStatus(m){return localStatus(m)==='partial'?'source':root.KidBumVademecumData?.related(m.id)?.length?'document':'pending';}
function auditCoverage(){const all=root.KidBumPharmaCore?.records||[];const out={total:all.length,source:0,document:0,pending:0,diagnosisMapped:0};for(const m of all){out[coverageStatus(m)]++;if(root.KidBumPharmaDiagnosisCatalog?.related(m.id)?.length||root.KidBumVademecumData?.related(m.id)?.length||doseById[m.id])out.diagnosisMapped++;}return out;}
function searchDose(q){const key=normalize(q);return key?POSOLOGY.filter(r=>normalize(r.product+' '+r.scope+' '+r.regimens.map(x=>x.join(' ')).join(' ')).includes(key)).map(r=>r.id):[];}
function renderDose(med){
 const s=textNode('section',undefined,'pharma-reg-label');
 s.setAttribute('aria-label','Posología de referencia de '+med.name);
 s.append(textNode('h3','Posología · referencias por indicación y presentación'));
 const r=doseById[med.id];
 if(r){
 const notice=textNode('p','Referencia documental de una etiqueta de EE. UU. · No equivale a validación farmacéutica independiente ni autorización mexicana. Verificar diagnóstico, edad, peso, vía, alergias y función renal/hepática antes de cualquier decisión.','small');
 s.append(notice,textNode('strong',r.product),textNode('p',r.scope));
 for(const [population,dose] of r.regimens){const row=textNode('div',undefined,'pharma-reg-candidate');row.append(textNode('strong',population),textNode('p',dose));s.append(row);}
 s.append(textNode('h4','Límites y precauciones'));
 for(const x of r.limits)s.append(textNode('p','• '+x,'small'));
 s.append(sourceLink(r.url,'DailyMed · versión '+r.version+' · etiqueta efectiva '+r.effective+' · apartados '+r.sections.join(', ')));
 }else if(localStatus(med)==='partial'){
 s.append(textNode('p','Existe al menos una referencia posológica parcial en los módulos de indicaciones, pediatría, monografías o referencias hospitalarias. Consulta los apartados correspondientes; no presupone cobertura de todas las indicaciones.','small'));
 }else if(coverageStatus(med)==='document'){
 s.append(textNode('p','Existe transcripción posológica en Vademécum 2026; pendiente de cotejo individual. No equivale a referencia regulatoria validada. Consulta el apartado documental.','small'));
 }else{
 s.append(textNode('p','Posología específica pendiente de cotejo. No se dispone aquí de una dosis local validada. Consulta la etiqueta exacta con el buscador oficial de abajo; si no hay coincidencia, consulta IPP mexicana y Farmacia Clínica.','pharma-indication-pending'));
 }
 return s;
}

function render(med){
 const section=textNode('section',undefined,'pharma-reg-label');
 section.setAttribute('aria-label','Consulta voluntaria de etiquetas regulatorias para '+med.name);
 const heading=textNode('h3','📑 Ficha regulatoria por presentación · consulta en línea');
 const notice=textNode('p','Consulta complementaria: busca etiquetas estadounidenses enviando ÚNICAMENTE el nombre del medicamento a openFDA. No se envía información clínica ni personal. Requiere internet. Las etiquetas proceden de empresas y pueden no corresponder a una presentación autorizada en México. Ningún resultado valida automáticamente una dosis ni sustituye la IPP mexicana.','small');
 section.append(heading,notice);
 const form=document.createElement('form');form.className='pharma-reg-search';form.autocomplete='off';
 const id='reg-'+med.id.replace(/[^a-z0-9-]/g,'').slice(0,80);
 const label=textNode('label','Nombre para buscar en etiquetas de EE. UU.');label.htmlFor=id;
 const input=document.createElement('input');input.id=id;input.type='search';input.maxLength=90;input.value=defaultTerm(med);input.placeholder='Nombre genérico en inglés, editable';input.setAttribute('aria-label','Medicamento en inglés para consulta de etiquetas');
 const btn=textNode('button','Consultar etiquetas');btn.type='submit';
 form.append(label,input,btn);section.append(form);
 section.append(textNode('p','La selección de presentación y la lectura de las advertencias son obligatorias. No se carga información externa automáticamente.','small muted'));
 const status=textNode('p','Sin consulta externa. Información offline de KidBum disponible arriba.','small muted');
 status.setAttribute('aria-live','polite');section.append(status);
 const results=textNode('div',undefined,'pharma-reg-results');section.append(results);
 const footer=textNode('div',undefined,'pharma-reg-links');
 footer.append(sourceLink('https://dailymed.nlm.nih.gov/dailymed/search.cfm?query='+encodeURIComponent(defaultTerm(med)),'Buscar manualmente en DailyMed ↗'));
 footer.append(sourceLink('https://registros.cofepris.gob.mx/BRSDM/default.aspx','Consultar registro y presentación en COFEPRIS ↗'));
 section.append(footer);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const url=buildApiUrl(input.value);
  results.replaceChildren();
  if(!url){status.textContent='Escribe al menos tres caracteres del nombre genérico.';return;}
  status.textContent='Buscando etiquetas… La conexión externa solo se realiza tras pulsar este botón.';
  btn.disabled=true;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),11000);
  try{
   const resp=await fetch(url,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{Accept:'application/json'}});
   if(!resp.ok)throw Error('openFDA HTTP '+resp.status);
   const data=await resp.json();
   if(!data||!Array.isArray(data.results)||!data.results.length)throw Error('Sin etiquetas para esa búsqueda.');
   const total=Number(data.meta?.results?.total)||data.results.length;
   status.textContent='Etiquetas candidatas: '+data.results.length+' de '+total+' coincidencias. No se selecciona ninguna automáticamente.';
   const tip=textNode('p','Antes de abrir: confirma nombre genérico, ingredientes, concentración, vía, población y producto. Las primeras coincidencias pueden incluir combinaciones, productos OTC o marcas distintas.','small');
   results.append(tip);
   for(const [idx,record] of data.results.entries()){
    const meta=parseMeta(record);
    const item=textNode('article',undefined,'pharma-reg-candidate');
    const title=meta.generic||'Principio activo no identificado';
    const human=/^HUMAN (PRESCRIPTION|OTC) DRUG$/.test(meta.productType);
    const exactName=normalize(title)===normalize(cleanTerm(input.value));
    item.append(textNode('strong',title));
    if(!exactName)item.append(textNode('p','⚠ El principio activo no coincide exactamente con el término buscado: puede ser una combinación o una sal/presentación diferente. Verificar TODOS los ingredientes antes de leer cualquier dosis.','pharma-indication-pending'));
    if(!human)item.append(textNode('p','⚠ No se confirmó clasificación de medicamento para uso humano. No se permite abrir este resultado como pauta clínica.','pharma-indication-pending'));
    item.append(textNode('p','Marca: '+(meta.brand||'no especificada')+' · Vía: '+(meta.route||'no especificada')+' · '+(meta.productType||'tipo no especificado'),'small muted'));
    item.append(textNode('p','Fabricante: '+(meta.manufacturer||'no identificado')+' · Fecha de etiqueta: '+(meta.date||'sin dato'),'small muted'));
    const open=textNode('button',human?'Examinar etiqueta '+(idx+1):'No elegible · clasificación no humana');open.type='button';open.disabled=!human;
    const body=textNode('div',undefined,'pharma-reg-label-detail');
    open.addEventListener('click',()=>{
     body.replaceChildren();
     body.append(textNode('strong','Etiqueta seleccionada por el usuario: '+title));
     body.append(textNode('p','La dosis debe corresponder a la INDICACIÓN, PRESENTACIÓN Y VÍA de esta etiqueta. Texto original en inglés; no es una pauta individual ni una autorización mexicana.','pharma-indication-pending'));
     const link=meta.splSetId&&/^[0-9a-f-]{36}$/i.test(meta.splSetId)?
      DM+encodeURIComponent(meta.splSetId):
      'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query='+encodeURIComponent(title);
     body.append(sourceLink(link,'Ver etiqueta completa y versión en DailyMed ↗'));
     const sections=labeledSections(record);
     if(!sections.length)body.append(textNode('p','No se recibieron secciones clínicas de esta etiqueta. Leer producto original.','small'));
     for(const sec of sections){
      const d=document.createElement('details');d.className='pharma-reg-section';
      const h=textNode('summary',sec.title);d.append(h);
      /* Large source sections are not silently clipped: display full available text. */
      d.append(textNode('p',sec.text,'pharma-reg-source-text'));
      body.append(d);
     }
     if(!sections.some(s=>s.key==='dosage_and_administration'))body.append(textNode('p','Esta etiqueta no incluye una sección de dosificación legible en la respuesta. No se genera una pauta.','pharma-indication-pending'));
     body.append(textNode('p','Fuente: registro SPL mostrado por openFDA, no validado para uso individual. Confirmar jurisdicción y fecha, interacciones, alergias, edad, función renal/hepática y protocolo hospitalario.','small muted'));
    });
    item.append(open,body);results.append(item);
   }
  }catch(err){
   const reason=err?.name==='AbortError'?'Se agotó el tiempo de conexión':(err?.message||'Error de red');
   status.textContent='No fue posible recuperar etiquetas en esta consulta: '+reason+'. Usa el enlace de búsqueda oficial o intenta nuevamente con el nombre en inglés. No se infieren dosis.';
  }finally{clearTimeout(timer);btn.disabled=false;}
 });
 return section;
}
root.KidBumPharmaExternalLabels=Object.freeze({render,renderDose,localStatus,coverage,coverageStatus,auditCoverage,searchDose,records:POSOLOGY,byId:doseById,defaultTerm,cleanTerm,buildQuery,buildApiUrl,parseMeta,labeledSections,fields:FIELDS});
})(typeof window!=='undefined'?window:globalThis);

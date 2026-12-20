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
const POSOLOGY=Object.freeze([{"id":"loratadina","setid":"170061e9-e529-4ff0-e054-00144ff8d46c","version":19,"effective":"2026-12-14","product":"Children’s Claritin Allergy, solución oral 5 mg/5 mL (Bayer)","scope":"Alivio temporal de síntomas de rinitis alérgica, según etiqueta OTC de EE. UU.","regimens":[["≥6 años, incluido adulto","10 mg (10 mL) VO cada 24 h; máximo 10 mg/24 h."],["2 a <6 años","5 mg (5 mL) VO cada 24 h; máximo 5 mg/24 h."]],"limits":["Menores de 2 años: esta etiqueta remite al médico y no ofrece pauta.","En enfermedad renal o hepática, consultar al médico; no extrapolar ajuste.","No usar si alergia a los componentes. Usar dispositivo dosificador del producto."],"sections":["Active ingredient","Uses","Directions","Warnings"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=170061e9-e529-4ff0-e054-00144ff8d46c"},{"id":"cetirizina","setid":"44b22f6f-5731-4dfe-af33-4e4e54fc3af5","version":2,"effective":"2026-12-14","product":"Cetirza, tableta de cetirizina HCl 10 mg (HART Health)","scope":"Síntomas de alergia respiratoria, según etiqueta OTC de esta tableta.","regimens":[["≥12 años, incluido adulto","10 mg VO cada 24 h; máximo 10 mg/24 h."]],"limits":["Menores de 12 años: consultar médico; esta etiqueta no establece pauta pediátrica para ellos.","No extrapolar a gotas o jarabe. Consultar por enfermedad renal o hepática.","Somnolencia; alcohol y sedantes pueden aumentarla; evitar si alergia a cetirizina o hidroxizina."],"sections":["Active ingredient","Uses","Directions","Warnings"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=44b22f6f-5731-4dfe-af33-4e4e54fc3af5"},{"id":"lactulosa","setid":"163d5093-e35c-0bbf-e063-6294a90a803e","version":5,"effective":"2026-08-03","product":"Lactulose Solution USP 10 g/15 mL (Kesin Pharma)","scope":"Encefalopatía portosistémica en adulto; NO corresponde a dosis de estreñimiento.","regimens":[["Adultos · pauta oral habitual","20–30 g (30–45 mL) VO 3–4 veces al día, titulada cada 1–2 días a 2–3 evacuaciones blandas/día."]],"limits":["No usar en pacientes que requieren dieta baja en galactosa.","Monitorizar diarrea, hidratación y electrolitos; reducir o reevaluar si diarrea.","En deterioro neurológico o riesgo de aspiración, manejo hospitalario; no extrapolar esta pauta a niños, vía rectal ni estreñimiento."],"sections":["Indications and Usage","Dosage and Administration","Contraindications"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=163d5093-e35c-0bbf-e063-6294a90a803e"},{"id":"albendazol","setid":"f5c7b8cb-a81f-4b13-b3c4-f6edaf880d3b","version":13,"effective":"2019-07-01","product":"Albendazole tabletas 200 mg (Actavis), etiqueta v13 listada 27/11/2026","scope":"Hidatidosis o neurocisticercosis; tratamiento especializado, no desparasitación intestinal rutinaria.","regimens":[["≥60 kg","400 mg VO cada 12 h con alimentos."],["<60 kg","15 mg/kg/DÍA VO dividido cada 12 h con alimentos; máximo 800 mg/día."],["Duración · hidatidosis","3 ciclos de 28 días, separados por 14 días sin albendazol."],["Duración · neurocisticercosis","8–30 días según etiqueta; confirmar tipo, número y localización de lesiones y guía especializada."]],"limits":["Hemograma y transaminasas al inicio de cada ciclo y cada 2 semanas; prueba de embarazo antes del tratamiento si aplica.","Neurocisticercosis: evaluación especializada, incluidos corticoides/anticonvulsivos cuando corresponda; no iniciar empíricamente.","Contraindicado en hipersensibilidad a benzimidazoles; revisar embarazo y riesgo hepático. No extrapolar a otras parasitosis."],"sections":["2.1","2.2","2.3","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f5c7b8cb-a81f-4b13-b3c4-f6edaf880d3b"},{"id":"oseltamivir","setid":"339778ee-0b6f-6d81-e063-6394a90a2d32","version":5,"effective":"2026-11-11","product":"Oseltamivir phosphate cápsulas 30, 45 y 75 mg (Zhejiang Poly Pharm)","scope":"Influenza, tratamiento o profilaxis en adultos; pauta extraída de tabla 2 de esta etiqueta.","regimens":[["Adulto con ClCr >60–90 mL/min · tratamiento","75 mg VO cada 12 h por 5 días."],["ClCr >30–60 mL/min · tratamiento","30 mg VO cada 12 h por 5 días."],["ClCr >10–30 mL/min · tratamiento","30 mg VO cada 24 h por 5 días."],["Adulto con ClCr >60–90 mL/min · profilaxis","75 mg VO cada 24 h; poscontacto ≥10 días según esta etiqueta."]],"limits":["No trasladar a pediatría, diálisis o ClCr ≤10 sin consultar secciones correspondientes.","La etiqueta recomienda inicio precoz dentro de 48 h; guías pueden indicar tratamiento posterior en casos graves.","Hipersensibilidad grave: contraindicación. No intercambiar esquemas de tratamiento y profilaxis."],"sections":["2.1","2.4 tabla 2","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=339778ee-0b6f-6d81-e063-6394a90a2d32"},{"id":"cefalexina","setid":"266cf6e2-eb23-026f-e063-6294a90afb5f","version":2,"effective":"2026-12-08","product":"Cephalexin cápsulas 250 y 500 mg (Coupler LLC)","scope":"Infecciones por bacterias susceptibles, cuando la cefalexina esté indicada según diagnóstico y guía local.","regimens":[["≥15 años · pauta usual","250 mg VO cada 6 h o 500 mg cada 12 h; 7–14 días según esta etiqueta."],["≥15 años · infecciones más graves","Hasta 4 g/día VO en 2–4 dosis iguales; no es pauta automática."],["Pediatría >1 año · pauta habitual","25–50 mg/kg/DÍA VO en dosis iguales por 7–14 días; no convertir a mL desde cápsulas. En infección grave 50–100 mg/kg/DÍA; otitis media 75–100 mg/kg/DÍA según esta etiqueta."],["≥15 años · ClCr 30–59 mL/min","Máximo 1 g/día según tabla renal; ClCr inferior requiere ajuste específico."]],"limits":["En infecciones por estreptococo β-hemolítico, etiqueta indica al menos 10 días.","Confirmar alergia a cefalosporinas y otros β-lactámicos, función renal y sensibilidad; no usar ante cuadro viral.","No es recomendación empírica de primera línea para otitis; validar guía local. No extrapolar tabla renal a menores de 15 años."],"sections":["1.1–1.6","2.1–2.3","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=266cf6e2-eb23-026f-e063-6294a90afb5f"},{"id":"amoxicilina","setid":"992d7829-34d1-4c88-8a5c-1a92d001d194","version":2,"effective":"2026-12-16","product":"Amoxicillin suspensión oral 200 y 400 mg/5 mL (Preferred Pharmaceuticals)","scope":"Infecciones ORL, piel y genitourinarias por microorganismos susceptibles β-lactamasa negativos, según etiqueta. No es pauta de todas las infecciones.","regimens":[["Adulto o ≥3 meses y >40 kg · leve/moderada ORL, piel o GU","500 mg VO cada 12 h o 250 mg cada 8 h."],["≥3 meses y <40 kg · mismas indicaciones leves/moderadas","25 mg/kg/DÍA VO en 2 dosis cada 12 h o 20 mg/kg/DÍA en 3 dosis cada 8 h."],["Adulto o ≥3 meses y >40 kg · grave o vía respiratoria baja","875 mg VO cada 12 h o 500 mg cada 8 h."],["≥3 meses y <40 kg · grave o vía respiratoria baja","45 mg/kg/DÍA VO en 2 dosis o 40 mg/kg/DÍA en 3 dosis."],["<12 semanas · límite de etiqueta","No exceder 30 mg/kg/DÍA dividido cada 12 h; valoración neonatal obligatoria."]],"limits":["No extrapolar a 40 kg exactos, a otitis que requiera dosis altas por guía, H. pylori, profilaxis u otras indicaciones.","Si TFG <30 mL/min, evitar pauta de 875 mg; consultar sección renal. No hay recomendaciones renales pediátricas para lactantes pequeños.","En S. pyogenes, al menos 10 días según etiqueta; duración de otras infecciones según guía. Contraindicación: hipersensibilidad grave a β-lactámicos."],"sections":["1","2.2","2.3","2.5","3","4"],"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=992d7829-34d1-4c88-8a5c-1a92d001d194"}].map(r=>Object.freeze(r)));
const doseById=Object.freeze(Object.fromEntries(POSOLOGY.map(r=>[r.id,r])));
function localStatus(m){
 const id=m.id;
 const p=root.KidBumPediatricDrugReferences?.records?.[id];
 const h=root.KidBumPharmaHospitalReference?.byId?.[id];
 const g=root.KidBumPharmaIndicationsUI?.doseForDrug?.(id);
 const mono=root.KidBumPharmaMonographs?.byId?.[id];
 return Boolean(doseById[id]||h||mono?.regimens?.length||p?.regimens?.length||g)?'partial':'pending';
}
function coverage(){const lib=root.KidBumPharmaCore;const all=lib?.records||[];const partial=all.filter(m=>localStatus(m)==='partial').length;return {total:all.length,partial,pending:all.length-partial,added:POSOLOGY.length};}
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
root.KidBumPharmaExternalLabels=Object.freeze({render,renderDose,localStatus,coverage,records:POSOLOGY,byId:doseById,defaultTerm,cleanTerm,buildQuery,buildApiUrl,parseMeta,labeledSections,fields:FIELDS});
})(typeof window!=='undefined'?window:globalThis);

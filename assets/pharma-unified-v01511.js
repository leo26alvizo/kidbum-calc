/* Unified documentary catalogue and bidirectional clinical graph. No new dosing authority. */
(function(root){'use strict';
const V=root.KidBumVademecumData,M=root.KidBumPharmaMexicoPediatric;if(!V||!M)throw Error('Missing source catalogues');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const extras=[
['lidocaina-local','Lidocaína · anestesia local','Urgencias y Anestesia','A','Anestesia local; formulación y concentración no especificadas en el PDF'],
['glucosa-oral','Glucosa oral','Electrolitos y Soluciones','A','Hipoglucemia en paciente consciente; confirmar formulación'],
['hierro-oral','Hierro oral · sal no especificada','Hematología y nutrición','A','Anemia ferropénica gestacional; referencia de clase, identificar la sal y hierro elemental'],
['carboprost','Carboprost','Obstetricia y Ginecología','A','Hemorragia posparto refractaria; uso hospitalario'],
['oximetazolina-nasal','Oximetazolina nasal','Oftalmología y otorrinolaringología','A','Congestión nasal; fuente documental'],
['naproxeno-paracetamol','Naproxeno / paracetamol','Analgesia','P','Combinación documental, confirmar ingredientes y presentación'],
['clorfeniramina','Clorfenamina / clorfeniramina','Neumología y alergología','P','Presentación documental; indicación y edad pendientes de cotejo'],
['ambroxol','Ambroxol','Neumología','P','Presentación documental; indicación y edad pendientes de cotejo'],
['hedera-helix','Hedera helix · extracto','Neumología','P','Extracto vegetal documental; confirmar preparación y registro'],
['trimebutina','Trimebutina','Gastroenterología','P','Presentación documental; indicación y edad pendientes de cotejo'],
['butilhioscina','Butilbromuro de hioscina','Gastroenterología','P','Presentación documental; no intercambiar con combinaciones'],
['racecadotrilo','Racecadotrilo','Gastroenterología','P','Presentación documental; no sustituye rehidratación'],
['glucosa-10','Glucosa 10%','Electrolitos y Soluciones','P','Solución documental; verificar indicación, concentración y vía'],
['solucion-salina','Cloruro de sodio 0.9%','Electrolitos y Soluciones','P','Cristaloide isotónico; presentación documental'],
['ringer-lactato','Solución Hartmann / Ringer lactato','Electrolitos y Soluciones','P','Cristaloide balanceado; composición y presentación por confirmar']
];
const vadFix={'v26-100':['lidocaina-local'],'v26-112':['glucosa-oral','glucosa-10','dextrosa-hipertonica'],'v26-157':['hierro-oral'],'v26-167':['carboprost'],'v26-187':['oximetazolina-nasal']};
const mxAlias={'clorfeniramina':['clorfenamina','clorfeniramina'],'butilhioscina':['butilbromuro-hioscina','butilhioscina'],'glucosa-10':['dextrosa-10','glucosa-10'],'cristaloides':['solucion-salina','ringer-lactato']};
let imported=[],mx=[],known=new Set(),graph=null;
const docs=new Map(),brands=new Map(),newIds=new Set();
const push=(map,id,r)=>{if(!map.has(id))map.set(id,[]);map.get(id).push(r)};
function prepare(defs){known=new Set(defs.map(d=>d[0]));const additions=[];for(const x of extras){if(known.has(x[0]))continue;known.add(x[0]);newIds.add(x[0]);additions.push([...x,'Importación documental: verificar indicación, edad, producto, alergias, función renal/hepática, interacciones y dosis en IPP autorizada. No autoriza cálculo ni prescripción.',0]);}
 imported=V.rows.map(r=>({...r,ids:[...new Set(vadFix[r.key]||r.ids)].filter(id=>known.has(id))}));
 mx=M.rows.map(r=>{let ids=r.id==='cristaloides'?mxAlias.cristaloides:[r.id,...(mxAlias[r.id]||[])].filter(id=>known.has(id)).slice(0,1);return {...r,ids:ids.filter(id=>known.has(id))}});
 docs.clear();brands.clear();for(const r of imported)for(const id of r.ids)push(docs,id,r);for(const r of mx)for(const id of r.ids)push(brands,id,r);
 if(imported.some(r=>!r.ids.length)||mx.some(r=>!r.ids.length))throw Error('Unresolved source row');
 return additions;
}
function related(id){return docs.get(id)||[]}function presentations(id){return brands.get(id)||[]}
function searchText(id){return [...related(id).map(r=>[r.name,r.indication,r.dose,r.cautions].join(' ')),...presentations(id).map(r=>r.brands+' '+r.presentation)].join(' ')}
// Explicit PDF index-to-ID reconciliation. These are documentary options, NOT independently ranked.
const indexLinks={
'HAS':['Hipertensión arterial sistémica','amlodipino enalapril losartan kb58-irbesartan clortalidona hidroclorotiazida espironolactona'],
'IC-FEr':['Insuficiencia cardiaca con fracción de eyección reducida','sacubitrilo-valsartan enalapril losartan bisoprolol carvedilol metoprolol espironolactona dapagliflozina empagliflozina furosemida'],
'DM2':['Diabetes mellitus tipo 2','metformina empagliflozina dapagliflozina semaglutida liraglutida dulaglutida insulina-regular insulina-nph insulina-glargina'],
'Dislipidemia/ASCVD':['Dislipidemia / enfermedad cardiovascular aterosclerótica','atorvastatina rosuvastatina ezetimiba fenofibrato'],
'SCA':['Síndrome coronario agudo','acido-acetilsalicilico clopidogrel kb58-ticagrelor kb58-prasugrel heparina enoxaparina atorvastatina rosuvastatina nitroglicerina metoprolol'],
'Anafilaxia':['Anafilaxia','adrenalina'],
'Choque séptico':['Choque séptico','noradrenalina vasopresina solucion-salina ringer-lactato'],
'Asma':['Asma','budesonida-formoterol salbutamol budesonida'],
'EPOC':['Enfermedad pulmonar obstructiva crónica','tiotropio umeclidinio-vilanterol'],
'NAC':['Neumonía adquirida en la comunidad','amoxicilina amoxicilina-clavulanato doxiciclina azitromicina claritromicina ceftriaxona'],
'Cistitis':['Cistitis','nitrofurantoina kb84-fosfomicina-trometamol trimetoprima-sulfametoxazol'],
'Pielonefritis':['Pielonefritis','ceftriaxona ciprofloxacino levofloxacino'],
'Celulitis':['Celulitis','cefalexina dicloxacilina'],
'H. pylori':['Infección por Helicobacter pylori','omeprazol pantoprazol'],
'ERGE':['Enfermedad por reflujo gastroesofágico','omeprazol pantoprazol'],
'Estreñimiento':['Estreñimiento','polietilenglicol lactulosa'],
'Náusea/vómito':['Náuseas y vómitos','ondansetron metoclopramida'],
'Dolor agudo':['Dolor agudo','paracetamol ibuprofeno naproxeno'],
'Status epilepticus':['Estado epiléptico','midazolam diazepam lorazepam levetiracetam valproato kb58-fosfenitoina'],
'Depresión':['Depresión','sertralina escitalopram fluoxetina'],
'Gota aguda':['Crisis aguda de gota','colchicina ibuprofeno naproxeno prednisona'],
'AR':['Artritis reumatoide','metotrexato ácido-folico hidroxicloroquina sulfasalazina'],
'Dermatitis atópica':['Dermatitis atópica','tacrolimus-topico pimecrolimus'],
'Tiña':['Tiña','terbinafina kb84-clotrimazol-topico'],
'Escabiosis':['Escabiosis','kb58-permetrina-topica ivermectina'],
'Preeclampsia grave':['Preeclampsia grave','labetalol hidralazina nifedipina sulfato-magnesio'],
'HPP':['Hemorragia posparto','oxitocina acido-tranexamico carboprost'],
'Otitis externa':['Otitis externa','ciprofloxacino-otico ofloxacino-otico'],
'Rinitis alérgica':['Rinitis alérgica','mometasona fluticasona'],
'Glaucoma':['Glaucoma','latanoprost timolol-oftalmico']
};
const canonical=new Map(Object.entries(indexLinks).flatMap(([k,v])=>[[norm(k),v[0]],[norm(v[0]),v[0]]]));
function title(s){return canonical.get(norm(s))||s.trim()}
const roleLabels={first:'Primera línea',second:'Segunda línea',third:'Tercera línea',alternative:'Alternativa condicionada',component:'Componente de esquema',adjunct:'Coadyuvante',maintenance:'Mantenimiento / prevención',specialist:'Uso especializado',reserve:'Reserva',directed:'Tratamiento dirigido',avoid:'No recomendado',existing:'Papel descrito por la guía',document:'Referencia documental · sin línea cotejada',editorial:'Asociación orientativa · sin línea cotejada'};
const rank={first:0,second:1,third:2,component:3,alternative:4,adjunct:5,maintenance:6,directed:7,specialist:8,reserve:9,existing:10,avoid:11,document:12,editorial:13};
function build(){if(graph)return graph;const L=root.KidBumPharmaCore;if(!L)return null;const nodes=new Map(),byDrug=new Map();const ensure=(name,aliases='')=>{const t=title(name),key=norm(t);if(!nodes.has(key))nodes.set(key,{key,title:t,aliases:new Set(),links:[],seen:new Set()});const d=nodes.get(key);d.aliases.add(name);if(aliases)d.aliases.add(aliases);return d};
function link(name,id,role,note,scope,source,context='',aliases=''){if(!L.byId[id])return;const d=ensure(name,aliases),key=[id,role,source?.join('|'),context,note].join('|');if(d.seen.has(key))return;d.seen.add(key);const e={id,role,label:roleLabels[role]||roleLabels.existing,note,scope,source,context,disease:d.title,key:d.key};d.links.push(e);push(byDrug,id,e)}
const T=root.KidBumPharmaExpansionIndex;for(const d of T?.diseases||[])ensure(d.name,d.category);
const D=root.KidBumPharmaDiagnosisCatalog;for(const d of D?.diagnoses||[])for(const id of d.medicineIds)link(d.name,id,'editorial','Uso orientativo del índice; no confirma indicación autorizada ni recomendación.','Población y escenario pendientes de cotejo.',null);
for(const c of L.conditions)for(const [id,label,note] of c.options)link(c.name,id,'existing',label+' · '+note,c.scope,[c.year,c.source],c.redFlags,c.aliases);
const A=root.KidBumAntibiotics,B=root.KidBumTherapeuticLines;
for(const m of L.records){for(const e of [...(A?.get(m.id)||[]),...(B?.get(m.id)?.rows||[])]){if(e.id.startsWith('existing-'))continue;link(e.title,m.id,e.role,e.note,e.scope,e.source,e.warning)}}
for(const r of imported)for(const id of r.ids)for(const d of r.indication.split(';').map(s=>s.trim()).filter(Boolean))link(d,id,'document','PDF, p. '+r.page+' · '+r.key+' · '+r.name+'; consultar transcripción en ficha.','Contexto del documento; no asigna línea, formulación ni población individual.',null,r.cautions);
for(const r of V.index){const mapping=indexLinks[r.problem];if(!mapping)throw Error('Unmapped disease index '+r.problem);for(const id of mapping[1].split(' ')){if(!L.byId[id])throw Error('Unmapped index medicine '+id);link(mapping[0],id,'document',r.options,'Índice PDF p. '+r.page+' · opciones de contexto, no prescripción.',null,'Las opciones no son necesariamente simultáneas; faltan los agentes de clase no especificados.',r.problem)}}
link('Hemorragia posparto · tratamiento inicial','oxitocina','first','Oxitocina IV, uterotónico inicial recomendado.','Hemorragia posparto diagnosticada; manejo urgente con protocolo.',['OMS 2025','https://www.ncbi.nlm.nih.gov/books/NBK619233/table/ch3.tab28/'],'Evaluar sangrado, tono, estabilidad y escalar; no retrasar medidas de control.');
for(const id of ['acido-tranexamico','solucion-salina','ringer-lactato'])link('Hemorragia posparto · tratamiento inicial',id,'component','Componente del paquete inicial de atención; seleccionar líquidos apropiados, no administrar todos automáticamente.','Hemorragia posparto, manejo urgente protocolizado.',['OMS 2025','https://www.ncbi.nlm.nih.gov/books/NBK619233/table/ch3.tab33/'],'Control de fuente y escalamiento inmediato.');
link('Congestión nasal','oximetazolina-nasal','existing','Alivio temporal según etiqueta de una presentación US; no extrapolar a otros productos.','Verificar edad, concentración, duración y contraindicaciones.',['DailyMed · Nasal Mist','https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b71c557a-eb93-40d1-87c4-847f5468fc1e'],'Uso prolongado puede empeorar congestión.');
// Additional source-specific associations; no automatic first-line assignment or dose transfer.
for(const [d,id,note,scope,label,url,warning] of [
['Dolor agudo','naproxeno-paracetamol','Alivio sintomático del dolor y fiebre descrito para una combinación específica.','No extrapolar entre tabletas, supositorios y suspensión ni asumir autorización pediátrica.','Fabricante · Febrax','https://febrax.mx/febrax','Riesgo de duplicidad de AINE/paracetamol. Verificar ingredientes y concentración.'],
['Rinitis alérgica','clorfeniramina','Alivio temporal de síntomas alérgicos, etiqueta de tabletas de 4 mg.','Etiqueta US específica, no valida el jarabe mexicano ni la población pediátrica.','DailyMed · Allergy Relief','https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=922ec870-79d5-46be-80d8-20fb0ecd823b','Sedación y precauciones anticolinérgicas.'],
['Tos productiva','ambroxol','Expectorante/mucolítico en determinadas presentaciones orales.','Referencia europea de seguridad y uso; no extrapolar a recién nacidos ni a otras vías.','EMA · ambroxol/bromhexina','https://www.ema.europa.eu/en/medicines/human/referrals/ambroxol-bromhexine-containing-medicines','Riesgo de hipersensibilidad y reacciones cutáneas graves.'],
['Tos productiva','hedera-helix','Expectorante de extracto de hoja de hiedra según monografía europea.','Preparaciones específicas; edad ≥2 años según EMA.','EMA · Hederae helicis folium','https://www.ema.europa.eu/en/medicines/herbal/hederae-helicis-folium','No sustituye evaluación de dificultad respiratoria; revisar si empeora.'],
['Síndrome de intestino irritable','butilhioscina','Alivio sintomático de espasmo en etiqueta de tabletas.','Producto UK de 10 mg; no extrapolar a gotas ni otras concentraciones.','SmPC · Buscopan 10 mg','https://www.medicines.org.uk/emc/product/1775/smpc','Descartar obstrucción, glaucoma de ángulo estrecho y causas de dolor agudo.'],
['Diarrea aguda','racecadotrilo','Tratamiento sintomático en adultos cuando el tratamiento causal no es posible.','Ficha AEMPS de cápsulas de 100 mg; no extrapolar a sobres pediátricos. Rehidratación prioritaria.','AEMPS · Hidrasec cápsulas','https://cima.aemps.es/cima/dochtml/ft/77809/FT_77809.html','Revisar angioedema e IECA, función renal/hepática y signos de infección invasiva.']
])link(d,id,'existing',note,scope,[label,url],warning);
link('Síndrome de intestino irritable','trimebutina','existing','Alivio de síntomas del intestino irritable descrito en monografía canadiense de tabletas.','Monografía de MODULON; no extrapolar a suspensión pediátrica ni asumir primera línea.',['Health Canada · MODULON','https://pdf.hres.ca/dpd_pm/00014827.PDF'],'Confirmar diagnóstico, edad, formulación y contraindicaciones.');
const diseases=[...nodes.values()].map(d=>({key:d.key,title:d.title,aliases:[...d.aliases],links:d.links.sort((a,b)=>(rank[a.role]??99)-(rank[b.role]??99)||L.byId[a.id].name.localeCompare(L.byId[b.id].name,'es')),medicineIds:[...new Set(d.links.map(x=>x.id))]})).sort((a,b)=>a.title.localeCompare(b.title,'es'));
graph={diseases,byDrug,byKey:new Map(diseases.map(d=>[d.key,d])),coverage:{total:L.records.length,linked:byDrug.size,unlinked:L.records.length-byDrug.size,diseases:diseases.length,withLinks:diseases.filter(d=>d.links.length).length,withGuide:diseases.filter(d=>d.links.some(e=>e.source)).length}};return graph}
function diseaseSearch(q=''){const k=norm(q);return build().diseases.filter(d=>!k||norm(d.title+' '+d.aliases.join(' ')).includes(k)).sort((a,b)=>k?(Number(norm(b.title)===k)-Number(norm(a.title)===k)||Number(b.links.some(e=>e.source))-Number(a.links.some(e=>e.source))||b.medicineIds.length-a.medicineIds.length):Number(b.links.some(e=>e.source))-Number(a.links.some(e=>e.source))||a.title.localeCompare(b.title,'es'))}
function drugLinks(id){return build().byDrug.get(id)||[]}
function searchDrugs(q){const k=norm(q);if(!k)return[];return [...new Set([...root.KidBumPharmaCore.records.filter(m=>norm(searchText(m.id)).includes(k)).map(m=>m.id),...diseaseSearch(q).flatMap(d=>d.medicineIds)])]}
function goDisease(key){const d=build().byKey.get(key);if(!d)return;history.replaceState(null,'',location.pathname+location.search);root.KidBumPharmaUI?.closeDrug();const tab=document.querySelector('[data-pharma-view="diseases"]');tab?.click();const search=document.getElementById('quick-search')||document.getElementById('disease-search');if(search){search.value=d.title;search.dispatchEvent(new Event('input',{bubbles:true}))}if(!root.KidBumPharmaDiagnosisIndexUI?.open(key))document.getElementById('pharma-dx-catalog')?.scrollIntoView({block:'start'});}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function renderDrug(id){const doc=related(id),mxrows=presentations(id),links=drugLinks(id),box=el('section',undefined,'pharma-reg-label');box.append(el('h3','Indicaciones, posología y presentaciones integradas'));
if(doc.length){const fold=el('details');fold.open=false;fold.append(el('summary','Posología documental · '+doc.length+' referencia(s)'),el('p','Transcripción del PDF aportado, no cotejada por producto. No sustituye ni modifica las pautas verificadas de esta ficha. Confirmar indicación, vía, población, formulación, dosis máxima, ajustes y seguridad antes de utilizar.','notice'));for(const r of doc){const a=el('article',undefined,'pharma-reg-candidate');a.append(el('strong',r.indication),el('p',r.name+' · PDF p. '+r.page+' · '+r.key,'small muted'));if(r.ids.length>1)a.append(el('p','Fila con varios fármacos, vías o formulaciones: NO atribuir toda la pauta a esta presentación.','pending'));if(r.risk)a.append(el('p','Alto riesgo según documento; requiere verificación independiente y protocolo.','pending'));a.append(el('p','Transcripción: '+r.dose),el('p','Precauciones del documento: '+r.cautions));fold.append(a)}box.append(fold)}
if(mxrows.length){const fold=el('details');fold.append(el('summary','Marcas y presentaciones documentales · '+mxrows.length),el('p','Excel pediátrico: datos de identificación no cotejados en COFEPRIS. No implican dosis, registro o equivalencia.','notice'));for(const r of mxrows){const a=el('article',undefined,'pharma-reg-candidate');if(/febrax/i.test(r.brands))a.append(el('p','Discrepancia detectada: Febrax contiene naproxeno sódico + paracetamol; el fabricante declara suspensión 25 mg/20 mg por mL. No interpretar esta fila como paracetamol solo ni usar la concentración de la hoja sin comprobar el envase.','pending'));a.append(el('strong',r.brands),el('p',r.id==='cristaloides'?(id==='solucion-salina'?'Cloruro de sodio 0.9%':'Hartmann; comprobar composición'):r.presentation),el('p','Excel, fila '+r.row+' · verificar envase e ingredientes.','small muted'));fold.append(a)}box.append(fold)}
const diseases=el('details');diseases.open=true;diseases.append(el('summary','Enfermedades relacionadas · '+new Set(links.map(x=>x.key)).size));if(!links.length)diseases.append(el('p','Sin vínculo diagnóstico individual cotejado. No inferir indicaciones por clase.','pending'));else{const groups=new Map();for(const e of links)push(groups,e.key,e);for(const [key,entries] of groups){const a=el('article',undefined,'pharma-reg-candidate');a.append(el('strong',entries[0].disease));for(const e of entries.filter(x=>x.source))a.append(el('p',e.label+' · '+e.note,'small'));if(entries.every(x=>!x.source))a.append(el('p','Relación documental/editorial, sin línea cotejada.','small muted'));const b=el('button','Ver enfermedad y opciones →');b.type='button';b.onclick=()=>goDisease(key);a.append(b);diseases.append(a)}}box.append(diseases);return box}
root.KidBumPharmaUnified=Object.freeze({prepare,related,presentations,searchText,searchDrugs,build,diseaseSearch,drugLinks,renderDrug,goDisease,roleLabels,newIds,sourceCoverage:()=>({pdf:imported.length,excel:mx.length,added:newIds.size,pdfMapped:imported.filter(r=>r.ids.length).length,excelMapped:mx.filter(r=>r.ids.length).length})});
})(typeof window!=='undefined'?window:globalThis);
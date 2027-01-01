/* KidBum 0.10.43 · Disease taxonomy explorer, no therapeutic inference. */
(function(root){
'use strict';
const source=root.KidBumPharmaExpansionIndex;
const pane=document.getElementById('pharma-disease-index');
const hiddenSearch=document.getElementById('disease-search');
if(!source||!pane||!hiddenSearch)return;
const $=sel=>pane.querySelector(sel);
const create=(tag,text,cls)=>{
 const el=document.createElement(tag);if(text!==undefined)el.textContent=text;
 if(cls)el.className=cls;return el;
};
const group=$('#pharma-index-category'),cards=$('#pharma-index-results'),more=$('#pharma-index-more'),counter=$('#pharma-index-counter');
const selected={id:null};
let limit=24;
const categories=[...new Set(source.diseases.map(x=>x.category))].sort((a,b)=>a.localeCompare(b,'es'));
for(const label of categories){
 const o=create('option',label);o.value=label;group.append(o);
}
function makeCard(entry){
 const article=create('article',undefined,'pharma-index-card');
 article.dataset.topicId=entry.id;
 const header=create('div',undefined,'pharma-index-card-head');
 header.append(create('strong',entry.name),create('span','Índice · sin guía cotejada','pharma-index-status'));
 const about=create('button',selected.id===entry.id?'Cerrar':'Ver contexto');
 about.type='button';about.setAttribute('aria-expanded',String(selected.id===entry.id));
 about.setAttribute('aria-label','Ver detalles de '+entry.name);
 about.onclick=()=>{selected.id=selected.id===entry.id?null:entry.id;render();};
 article.append(header,create('p',entry.category,'pharma-index-category'),about);
 if(selected.id===entry.id){
  const details=create('div',undefined,'pharma-index-description');
  details.append(create('p','Entrada para búsqueda temática. No confirma criterios diagnósticos, gravedad, equivalencia con códigos CIE-11, medicamentos ni esquemas de tratamiento.'));
  details.append(create('p','Antes de decidir, revisar guías mexicanas actuales, contexto del paciente, signos de alarma y referencias del diagnóstico específico.'));
  const a=create('a','Clasificación Internacional de Enfermedades (OMS) ↗');
  a.href=source.sourceReferences.icd;a.target='_blank';a.rel='noopener noreferrer';
  details.append(a);
  article.append(details);
 }
 return article;
}
function render(){
 const query=hiddenSearch.value;
 const matches=source.searchDiseases(query,group.value);
 counter.textContent=matches.length+' temas del índice clínico · '+source.diseases.length+' disponibles. No son rutas terapéuticas validadas.';
 cards.replaceChildren();
 for(const d of matches.slice(0,limit))cards.append(makeCard(d));
 if(matches.length===0)cards.append(create('p','No hay temas con esta búsqueda. Esto no descarta ningún diagnóstico.','pharma-index-empty'));
 more.hidden=matches.length<=limit;more.textContent='Mostrar siguientes '+Math.min(24,matches.length-limit)+' temas';
}
/* Pharma 0.10.50: inverse map diagnosis → every mapped medication.
   Editorial associations are NEVER presented as guideline-backed treatments. */
const drugMap=root.KidBumPharmaDiagnosisCatalog;
const dxBox=document.getElementById('pharma-dx-catalog');
if(dxBox&&drugMap){
 const dxResults=document.getElementById('pharma-dx-results');
 const dxStatus=document.getElementById('pharma-dx-status');
 const dxMore=document.getElementById('pharma-dx-more');
 const selectPopulation=document.getElementById('disease-pop');
 let dxLimit=18,expanded=null;
 function drawLegacyDiagnosisMap(){
  const matches=drugMap.searchDiagnoses(hiddenSearch.value);
  const pop=selectPopulation?.value||'adult';
  dxStatus.textContent=drugMap.coverage.mapped+' de '+drugMap.coverage.total+' medicamentos con ≥1 motivo clínico orientativo · '+matches.length+' diagnósticos/motivos coincidentes de '+drugMap.diagnoses.length+'. '+(pop==='adult'?'Sin validación individual ni dosis.':'La consulta NO valida indicaciones en pediatría, neonatología o embarazo.');
  dxResults.replaceChildren();
  for(const entry of matches.slice(0,dxLimit)){
   const item=create('article',undefined,'pharma-dx-entry');
   item.append(create('strong',entry.name),create('p',entry.medicineIds.length+' medicamentos vinculados · uso orientativo sin cotejo','small muted'));
   const open=create('button',expanded===entry.name?'Ocultar medicamentos':'Ver medicamentos relacionados');
   open.type='button';open.setAttribute('aria-expanded',String(expanded===entry.name));
   open.onclick=()=>{expanded=expanded===entry.name?null:entry.name;drawDiagnosisMap();};
   item.append(open);
   if(expanded===entry.name){
    const meds=create('div',undefined,'pharma-dx-meds');
    meds.append(create('p','Vínculos editoriales, NO ordenados por eficacia ni recomendados para prescribir. Verifica indicación, edad, formulación y dosis en cada ficha.','small muted'));
    for(const id of entry.medicineIds){
     const med=lib?.byId[id];
     if(!med)continue;
     const b=create('button',med.name);b.type='button';
     b.onclick=()=>root.KidBumPharmaUI?.openDrug(id);
     meds.append(b);
    }
    item.append(meds);
   }
   dxResults.append(item);
  }
  if(!matches.length)dxResults.append(create('p','No hay vínculo editorial con ese término. Prueba un diagnóstico o enfermedad más amplio; no se infiere tratamiento.','small muted'));
  dxMore.hidden=matches.length<=dxLimit;
  dxMore.textContent='Mostrar más diagnósticos ('+Math.max(0,matches.length-dxLimit)+' restantes)';
 }
 function drawDiagnosisMap(){
 const U=root.KidBumPharmaUnified;if(!U)return drawLegacyDiagnosisMap();const G=U.build(),matches=U.diseaseSearch(hiddenSearch.value),pop=selectPopulation?.value||'adult';
 dxStatus.textContent=G.coverage.linked+' de '+G.coverage.total+' medicamentos con relación clínica/documental · '+matches.length+' temas coincidentes · '+G.coverage.withGuide+' escenarios con alguna referencia de guía o etiqueta. '+G.coverage.unlinked+' medicamentos pendientes de vincular.';
 dxResults.replaceChildren();
 for(const entry of matches.slice(0,dxLimit)){const item=create('article',undefined,'pharma-dx-entry'),ranked=entry.links.filter(e=>e.source),count=entry.medicineIds.length;const isOpen=expanded===entry.key;item.dataset.expanded=String(isOpen);item.dataset.diseaseKey=entry.key;
 if(isOpen){const head=create('div',undefined,'pharma-disease-identity'),meta=create('div',undefined,'pharma-disease-meta');head.append(create('div','Enfermedad / contexto clínico','eyebrow'),create('h2',entry.title));meta.append(create('span',count+' medicamento(s) relacionado(s)'),create('span',pop==='adult'?'Adultos no embarazados':pop==='pediatric'?'Pediatría · consultar contexto':pop==='neonate'?'Neonatología · consultar contexto':'Embarazo · consultar contexto'),create('span',ranked.length?'Referencias disponibles':'Líneas pendientes de cotejo'));head.append(meta);item.append(head);}
 else item.append(create('strong',entry.title),create('p',count+' medicamentos · '+(ranked.length?'Referencias clínicas disponibles':'Sin clasificación de líneas cotejada'),'small muted'));
 const open=create('button',isOpen?'Ocultar opciones':'Ver medicamentos y líneas terapéuticas');open.type='button';open.setAttribute('aria-expanded',String(isOpen));open.onclick=()=>{expanded=isOpen?null:entry.key;drawDiagnosisMap();if(!isOpen)scrollExpanded(entry.key);};item.append(open);
 if(expanded===entry.key){const meds=create('div',undefined,'pharma-dx-meds');meds.style.display='block';meds.append(create('p','No combinar todas las opciones. Cada papel depende de la fuente, población, gravedad, formulación y diagnóstico preciso.','small muted'));
 if(pop!=='adult')meds.append(create('p','Población especial seleccionada: se muestran asociaciones de consulta sin jerarquía terapéutica; no extrapolar pautas de adultos.','notice'));
 const by=new Map();for(const e of entry.links){if(!by.has(e.id))by.set(e.id,[]);by.get(e.id).push(e)}
 if(!by.size)meds.append(create('p','Sin fármacos vinculados todavía. No se asignan tratamientos por similitud de nombres.','small muted'));
 for(const [id,entries] of by){const med=lib.byId[id];if(!med)continue;const line=create('article',undefined,'unified-drug-line');line.append(create('strong',med.name));const supported=entries.filter(e=>e.source);
 if(pop==='adult'&&supported.length){for(const e of supported){const block=create('div');const badge=create('span',e.label,'unified-role');badge.dataset.role=e.role;block.append(badge,create('p',e.note),create('p',e.scope,'small muted'));if(e.context)block.append(create('p',e.context,'small'));if(e.source[1]){const a=create('a',e.source[0]+' ↗','unified-scenario-source');a.href=e.source[1];a.target='_blank';a.rel='noopener noreferrer';block.append(a)}line.append(block)}}
 else line.append(create('p',pop!=='adult'?'Consulta documental · revisar población específica.':'Sin línea terapéutica cotejada.','small muted'));
 const documentary=entries.filter(e=>!e.source);if(documentary.length){const detail=create('details');detail.append(create('summary','Relaciones documentales/editoriales ('+documentary.length+')'));for(const e of documentary){detail.append(create('p',e.note),create('p',e.scope,'small muted'));if(e.context)detail.append(create('p',e.context,'small muted'))}line.append(detail)}
 const b=create('button','Abrir ficha de '+med.name+' →');b.type='button';b.onclick=()=>root.KidBumPharmaUI?.openDrug(id);line.append(b);meds.append(line)}item.append(meds)}
 dxResults.append(item)}
 if(!matches.length)dxResults.append(create('p','Sin coincidencias. No se infieren indicaciones ni tratamientos.','small muted'));dxMore.hidden=matches.length<=dxLimit;dxMore.textContent='Mostrar más temas ('+Math.max(0,matches.length-dxLimit)+' restantes)';
 }
 hiddenSearch.addEventListener('input',()=>{dxLimit=18;expanded=null;drawDiagnosisMap();});
 selectPopulation?.addEventListener('change',drawDiagnosisMap);
 dxMore.addEventListener('click',()=>{dxLimit+=18;drawDiagnosisMap();});
 drawDiagnosisMap();
 function scrollExpanded(key){const card=[...dxResults.children].find(x=>x.dataset.diseaseKey===key);card?.scrollIntoView({block:'start',behavior:'smooth'});}
 function openUnifiedDisease(key){const U=root.KidBumPharmaUnified,entry=U?.build().byKey.get(key);if(!entry)return false;if(hiddenSearch.value!==entry.title){hiddenSearch.value=entry.title;hiddenSearch.dispatchEvent(new Event('input',{bubbles:true}));}const matches=U.diseaseSearch(hiddenSearch.value);const pos=matches.findIndex(x=>x.key===key);if(pos<0)return false;dxLimit=Math.max(dxLimit,pos+1);expanded=key;drawDiagnosisMap();scrollExpanded(key);return true;}
 root.KidBumPharmaDiagnosisIndexUI=Object.freeze({render:drawDiagnosisMap,open:openUnifiedDisease});
}

hiddenSearch.addEventListener('input',()=>{limit=24;selected.id=null;render();});
group.addEventListener('change',()=>{limit=24;selected.id=null;render();});
more.addEventListener('click',()=>{limit+=24;render();});
function openDisease(id){
 const target=source.diseases.find(x=>x.id===id);
 if(!target)return false;
 group.value='all';limit=24;selected.id=target.id;
 hiddenSearch.value=target.name;
 hiddenSearch.dispatchEvent(new Event('input',{bubbles:true}));
 selected.id=target.id;render();
 const q=document.getElementById('quick-search');
 if(q){q.value=target.name;q.dispatchEvent(new Event('input',{bubbles:true}));}
 selected.id=target.id;render();
 pane.scrollIntoView({behavior:'smooth',block:'start'});
 return true;
}
// Public status is derived from actual loaded catalog, not from static release marketing.
const coverage=document.getElementById('pharma-coverage');
const lib=root.KidBumPharmaCore,mono=root.KidBumPharmaMonographs;
if(coverage&&lib&&mono){
 const partial=mono.coverage?.labelChecked??mono.records.length;
 const approved=mono.coverage?.clinicallyApproved??0;
 const strong=create('strong','Cobertura real de la biblioteca: ');
 const copy=document.createTextNode(lib.records.length+' entradas de búsqueda, '+partial+' fichas con cotejo parcial US, '+(lib.records.length-partial)+' sin cotejo de etiqueta, '+approved+' con aprobación clínica/farmacéutica independiente registrada. Las nuevas entradas NO tienen dosis ni categoría ISMP cotejadas.');
 coverage.replaceChildren(strong,copy);
}
render();
root.KidBumPharmaIndexUI=Object.freeze({openDisease,render});
})(typeof window!=='undefined'?window:globalThis);

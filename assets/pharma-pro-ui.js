(function(root){
'use strict';
const lib=root.KidBumPharmaCore;
if(!lib||!document.getElementById('drug-grid'))return;
const $=id=>document.getElementById(id);
const key='kidbum-pharma-favorite-drugs';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','&#39;': '&#39;'}[c]));
let favorites=[];
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))favorites=saved.filter(x=>typeof x==='string'&&lib.byId[x]).slice(0,100);}catch(e){}
let pop='all',tool='audit',activeDrug=null,visibleLimit=24,activeDetailMode='quick';
let backScroll=0,backFocus='browse',backDrugId=null;
const a=(url,label)=>{const el=document.createElement('a');el.href=url;el.target='_blank';el.rel='noopener noreferrer';el.textContent=label+' ↗';return el};
const p=(text,cls='')=>{const el=document.createElement('p');el.textContent=text;if(cls)el.className=cls;return el};
const elt=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
const group=$('group');
for(const name of [...new Set(lib.records.map(x=>x.group))].sort((a,b)=>a.localeCompare(b,'es'))){const o=elt('option',name);o.value=name;group.append(o);}
$('num-meds').textContent=lib.records.length+' entradas farmacológicas';
const posCoverage=root.KidBumPharmaExternalLabels?.auditCoverage();const posHost=$('pharma-posology-coverage');if(posCoverage&&posHost)posHost.textContent=posCoverage.total+' registros · '+posCoverage.source+' con alguna referencia local cotejada · '+posCoverage.document+' solo documental · '+posCoverage.pending+' sin referencia local identificada. '+(root.KidBumPharmaUnified?.build().coverage.linked||posCoverage.diagnosisMapped)+' con algún vínculo clínico o documental. No equivale a validación independiente ni cobertura de todas las indicaciones.';
function persist(){
 try{localStorage.setItem(key,JSON.stringify(favorites));}catch(e){}
}
function fav(id){favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];persist();draw();if(activeDrug===id)showDrug(id);}
/* UX-only presentation helpers; clinical engines and eligibility rules are never changed. */
function pharmaCoverage(med){
 const monograph=window.KidBumPharmaMonographs?.byId[med.id];
 const hospital=window.KidBumPharmaHospitalReference?.byId[med.id];
 const auditedSafety=window.KidBumPharmaEvidence?.byId[med.id];
 const queued=window.KidBumPharmaEvidence?.priorityIds.includes(med.id);
 const guide=window.KidBumPharmaIndicationsUI?.doseForDrug(med.id);
 const added=root.KidBumPharmaExternalLabels?.byId?.[med.id];
 if(added)return {partial:true,label:'Referencia posológica parcial · etiqueta US',detail:'Etiqueta versión '+added.version+' · '+added.effective+'. '+(added.reviewedAt?'Revisión '+added.reviewedAt+'. ':'')+'No valida otras presentaciones ni equivale a autorización mexicana.'};
 const pediatric=window.KidBumPediatricDrugReferences?.records?.[med.id];
 if(!hospital&&!monograph&&!guide&&pediatric?.regimens?.length)return {partial:true,label:'Referencia posológica pediátrica parcial',detail:'Consultar indicación, edad, vía, formulación y límites; no acredita cobertura adulta.'};
 return {
  partial:Boolean(hospital||monograph||auditedSafety||guide),
  label:hospital?'Referencia hospitalaria parcial · producto US':monograph?'Referencia posológica parcial · etiqueta US':auditedSafety?'Ficha de seguridad con etiqueta US · SIN dosis':guide?'Intervalo PRONAM México 2026 · solo HTA':queued?'Prioridad editorial · cotejo pendiente':'Ficha índice · dosis sin cotejo',
  detail:hospital?'Referencia de dosis/preparación por producto, condicionada a las verificaciones; sin validación independiente ni equivalencia mexicana.':monograph?
   'Cotejo documental parcial de una presentación estadounidense. No equivale a validación clínica/farmacéutica independiente, autorización mexicana ni prescripción.':
   auditedSafety?'Advertencias, contraindicaciones, interacciones y monitoreo cotejados de UNA presentación US específica; no hay dosis habilitada ni equivalencia mexicana verificada.':
   guide?'Solo referencia poblacional de guía mexicana para HTA, no pauta individual ni validación independiente. Confirmar aplicabilidad y formulación.':
   queued?'Pendiente de cotejo individual de indicación, presentación y seguridad. Su inclusión en la lista de 40 NO acredita aprobación.':
   'La entrada no cuenta con pauta posológica cotejada. No calcular ni indicar dosis desde esta ficha.'
 };
}
function pharmaIdentity(med,quickMode,star){
 const head=elt('div',undefined,'pharma-detail-identity '+(quickMode?'pharma-ux-lead':'detail-header cj-detail-header'));
 const copy=elt('div',undefined,'pharma-detail-identity-copy');copy.append(elt('div',med.group,'eyebrow'),elt('h2',med.name));
 copy.append(p('Poblaciones del índice','pharma-identity-pop'));const pops=elt('div',undefined,'pharma-identity-pops');
 for(const population of med.populations)pops.append(elt('span',population));copy.append(pops);
 if(quickMode)copy.append(p('La población en el índice no garantiza pauta habilitada para ella.','pharma-identity-pop-note'));
 const right=elt('div',undefined,'pharma-identity-right');const shot=root.KidBumPharmaPackshots?.render(med);if(shot)right.append(shot);if(star)right.append(star);
 head.append(copy,right);return head;
}
function pharmaSummary(med,onFull){
 const cov=pharmaCoverage(med);
 const q=elt('section',undefined,'panel pharma-ux-quick');q.id='pharma-ux-quick';
 q.setAttribute('aria-label','Consulta rápida de '+med.name);
 q.append(pharmaIdentity(med,true));
 if(root.KidBumPharmaDDIUI)q.append(root.KidBumPharmaDDIUI.render(med.id));
 const evidence=elt('section',undefined,'pharma-ux-evidence');
 evidence.append(elt('h3','Cobertura documental'),p(cov.label,'pharma-ux-coverage'),p(cov.detail,'small'));
 q.append(evidence);
 const safetyEvidence=window.KidBumPharmaEvidence?.byId[med.id];
 if(safetyEvidence){
  const mini=elt('section',undefined,'pharma-ux-alert');
  mini.append(elt('h3','⚠ Advertencias documentales · '+safetyEvidence.formulation));
  for(const warning of safetyEvidence.cautions.slice(0,2))mini.append(p(warning,'small'));
  mini.append(p('Esta revisión de seguridad no aporta dosis por sí misma. Consultar las referencias posológicas de otros apartados, si existen.','small muted'));
  q.append(mini);
 }
 const pediatricCatalog=root.KidBumPediatricDrugReferences?.records[med.id];
 if(pediatricCatalog){
  const tag=elt('section',undefined,'pharma-ux-evidence');
  tag.append(elt('h3','🧒 Pediatría · referencias por indicación'));
  const count=pediatricCatalog.regimens.length;
  tag.append(p(count?count+' pauta(s) con fuente específica; ninguna se debe extrapolar entre diagnósticos, edad o vías.':'Ficha pediátrica de seguridad disponible. Pauta numérica NO cotejada para sus usos vinculados.','small muted'));
  const show=elt('button','Ver pautas, límites y fuentes →','button');show.type='button';show.onclick=onFull;tag.append(show);q.append(tag);
 }
 const antibioticReference=root.KidBumAntibioticsUI?.render(med.id);if(antibioticReference)q.append(antibioticReference);
 const drugIndications=window.KidBumPharmaIndicationsUI?.renderForDrug(med.id);
 if(drugIndications)q.append(drugIndications);
 const doseReference=root.KidBumPharmaExternalLabels?.renderDose(med);if(doseReference)q.append(doseReference);
 const imported=root.KidBumPharmaUnified?.renderDrug(med.id)||root.KidBumVademecumData?.render(med.id);if(imported)q.append(imported);
 const externalLabels=window.KidBumPharmaExternalLabels?.render(med);
 if(externalLabels)q.append(externalLabels);
 const warnings=elt('section',undefined,'pharma-ux-alert');
 warnings.append(elt('h3','Precauciones y alertas'));
 if(med.highRisk)warnings.append(p('⚠ Medicamento o grupo de alto riesgo según ISMP 2024'+(med.highRiskScope?' · '+med.highRiskScope:'')+'. Confirmar presentación, unidades, concentración y salvaguardas institucionales.','pharma-ux-warning'));
 if(med.indexPendingSafety)warnings.append(p('⚠ Entrada de búsqueda sin cotejo integral de presentación, indicaciones, interacciones ni dosis. Las alertas positivas ISMP/LASA son parciales; su ausencia NO confirma seguridad.','pharma-ux-warning'));
 if(med.lasaPairs.length)warnings.append(p('⚠ Pareja de nombres LASA documentada. Verificar principio activo y presentación; consultar la referencia en la ficha completa.','pharma-ux-warning'));
 if(med.evidence?.highlights?.length){
  for(const highlight of med.evidence.highlights)warnings.append(p(highlight,'pharma-ux-warning'));
  warnings.append(p('Estos avisos proceden de una fuente específica y no validan toda la monografía ni una presentación mexicana.','small muted'));
 }else if(safetyEvidence||root.KidBumPharmaExternalLabels?.byId?.[med.id]||root.KidBumPharmaMonographs?.byId?.[med.id])warnings.append(p('Hay advertencias de fuentes específicas en otros apartados. Revisarlas antes de administrar.','small muted'));else warnings.append(p('Sin advertencias individuales cotejadas en este apartado; NO significa que no existan contraindicaciones, interacciones ni reacciones adversas.','small muted'));
 q.insertBefore(warnings,evidence.nextSibling);
 if(root.KidBumPharmaHospitalReference?.byId[med.id]){const h=elt('button','Consultar dosis y preparación documentadas →','button');h.type='button';h.onclick=onFull;q.append(h);}
 const use=elt('section',undefined,'pharma-ux-section');
 use.append(elt('h3','Uso orientativo'),p(med.use));q.append(use);
 const check=elt('section',undefined,'pharma-ux-section');
 check.append(elt('h3','Revisión previa imprescindible'),p(med.checks));q.append(check);
 const b=elt('button','Ver ficha completa, fuentes y verificaciones →','button pharma-ux-open');b.type='button';b.onclick=onFull;q.append(b);
 q.append(p('No se generan órdenes médicas. Confirmar siempre presentación, IPP mexicana y protocolo institucional.','small muted'));
 return q;
}
function pharmaFold(title,content,open=false){
 const d=elt('details',undefined,'pharma-ux-fold');d.open=open;d.append(elt('summary',title),content);return d;
}
function draw(){
 const query=$('search').value;
 let data=lib.search(query,group.value,['Adultos','Pediatría','Neonatología'].includes(pop)?pop:'all',pop==='high');
 /* Sourced diagnosis names are searchable without inventing new medication uses. */
 if(query.trim()&&window.KidBumPharmaIndicationsUI?.relatedForDrug){
  const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const key=norm(query.trim());
  const abxIds=new Set([...(root.KidBumAntibiotics?.search(query)||[]),...(root.KidBumTherapeuticLines?.search(query)||[])]);
  const related=lib.search('',group.value,['Adultos','Pediatría','Neonatología'].includes(pop)?pop:'all',pop==='high')
   .filter(m=>abxIds.has(m.id)||window.KidBumPharmaIndicationsUI.relatedForDrug(m.id).some(d=>norm(d.name+' '+d.note).includes(key))||
    (window.KidBumPharmaDiagnosisCatalog?.related(m.id)||[]).some(d=>norm(d.name).includes(key)));
  data=[...new Map([...data,...related].map(m=>[m.id,m])).values()];
 }
 if(query.trim()&&root.KidBumPharmaUnified){const ids=new Set(root.KidBumPharmaUnified.searchDrugs(query));const extra=lib.search('',group.value,['Adultos','Pediatría','Neonatología'].includes(pop)?pop:'all',pop==='high').filter(m=>ids.has(m.id));data=[...new Map([...data,...extra].map(m=>[m.id,m])).values()];}
 if(query.trim()&&root.KidBumVademecumData){const ids=new Set(root.KidBumVademecumData.search(query).flatMap(r=>r.ids));const extra=lib.search('',group.value,['Adultos','Pediatría','Neonatología'].includes(pop)?pop:'all',pop==='high').filter(m=>ids.has(m.id));data=[...new Map([...data,...extra].map(m=>[m.id,m])).values()];}
 if(query.trim()&&root.KidBumPharmaExternalLabels?.searchDose){const ids=new Set(root.KidBumPharmaExternalLabels.searchDose(query));const extra=lib.search('',group.value,['Adultos','Pediatría','Neonatología'].includes(pop)?pop:'all',pop==='high').filter(m=>ids.has(m.id));data=[...new Map([...data,...extra].map(m=>[m.id,m])).values()];}
 const doseFilter=$('pharma-dose-filter')?.value||'all';if(doseFilter!=='all'&&root.KidBumPharmaExternalLabels?.coverageStatus)data=data.filter(m=>root.KidBumPharmaExternalLabels.coverageStatus(m)===doseFilter);
 if(pop==='favorites')data=data.filter(d=>favorites.includes(d.id));
 if(pop==='lasa')data=data.filter(d=>d.lasaPairs.length>0);
 $('count').textContent=data.length+' de '+lib.records.length+' entradas · '+(pop==='favorites'?'Favoritos del dispositivo':pop==='high'?'Medicamentos/grupos de alto riesgo':pop==='lasa'?'Parejas LASA con fuente':pop==='all'?'Todas las poblaciones':pop);
 const grid=$('drug-grid');grid.replaceChildren();
 if(!data.length){grid.append(elt('div','No hay coincidencias. Prueba otro nombre o elimina filtros.','empty'));$('show-more-drugs')?.classList.add('hidden');return;}
 const more=$('show-more-drugs');if(more){more.classList.toggle('hidden',data.length<=visibleLimit);more.textContent='Mostrar siguientes medicamentos ('+Math.min(24,data.length-visibleLimit)+' de '+Math.max(0,data.length-visibleLimit)+')';}
 for(const med of data.slice(0,visibleLimit)){
  const item=elt('article',undefined,'med-card');item.dataset.drugId=med.id;
  const top=elt('div',undefined,'med-card-top');
  const title=elt('h3',med.name);item.dataset.group=med.group;if(med.highRisk)item.classList.add('cj-card-high');
  const star=elt('button',favorites.includes(med.id)?'★':'☆','star');star.type='button';star.setAttribute('aria-label',(favorites.includes(med.id)?'Quitar favorito: ':'Guardar favorito: ')+med.name);star.title='Favorito (solo se guarda el identificador del medicamento)';
  star.onclick=()=>fav(med.id);top.append(title,star);
  const grp=p(med.group+' · '+med.populations.join(', '),'small');
  const tags=elt('div',undefined,'cj-med-tags');if(med.highRisk)tags.append(elt('span','⚠ Alto riesgo'+(med.highRiskScope?' · '+med.highRiskScope:''),'pill warn cj-high-risk'));
  if(med.lasaPairs.length)tags.append(elt('span','LASA · nombre confuso','pill lasa'));
  if(med.indexPendingSafety)tags.append(elt('span','Cotejo integral pendiente','pill cj-pending'));
  if(med.evidence)tags.append(elt('span','Aviso con fuente','pill review'));
  const status=elt('div',pharmaCoverage(med).label,'pharma-ux-card-status');
  const use=p(med.use);
  const tx=root.KidBumTherapeuticLines?.get(med.id);const confirmedDx=tx?.rows.length?tx.rows.map(x=>({name:x.title,tier:x.label})):window.KidBumPharmaIndicationsUI?.relatedForDrug(med.id)||[];
  const editorialDx=window.KidBumPharmaDiagnosisCatalog?.related(med.id)||[];
  const diseaseSummary=p(confirmedDx.length?'Diagnósticos con guía: '+confirmedDx.slice(0,2).map(x=>x.name).join(' · ')+(confirmedDx.length>2?' +'+(confirmedDx.length-2):''):editorialDx.length?'Uso clínico orientativo (sin cotejo): '+editorialDx.slice(0,2).map(x=>x.name).join(' · '):'Diagnósticos específicos: cotejo pendiente','small muted');
  const footer=elt('div',undefined,'card-footer');const b=elt('button','Ver consulta rápida →');b.type='button';b.onclick=()=>{location.hash=med.id;showDrug(med.id);};footer.append(b);
  const abx=root.KidBumAntibiotics?.get(med.id);if(abx!==null&&abx!==undefined){const t=abx.length?'Antibiótico · '+abx.length+' escenarios con fuente: '+abx.slice(0,2).map(x=>x.title+' ('+x.label+')').join(' · '):'Antibiótico · línea por indicación pendiente de cotejo';item.append(top,grp,tags,status,p(t,'small'),use,diseaseSummary,footer);}else item.append(top,grp,tags,status,use,diseaseSummary,footer);grid.append(item);
 }
}
function showDrug(id){
 const med=lib.byId[id];if(!med){return closeDrug();}
 const params=new URLSearchParams(location.search);
 const pediatricContext=params.get('peds')==='1'&&params.get('med')===id;
 const pediatricOptions=pediatricContext?{algorithm:params.get('alg'),outcome:params.get('outcome')}:{};
 if(activeDrug!==id)activeDetailMode=pediatricContext?'full':'quick';
 if(!activeDrug){
  backScroll=window.scrollY;
  backDrugId=id;
  backFocus=document.activeElement?.closest?.('.pharma-fast-search')?'quick':'browse';
 }
 activeDrug=id;
 const d=$('detail');d.classList.remove('hidden');$('browse').classList.add('hidden');
 d.replaceChildren();
 const back=elt('button','← Volver a biblioteca','back');back.type='button';back.onclick=()=>{history.replaceState(null,'',location.pathname+location.search);closeDrug();};
 d.append(back);
 const panel=elt('div',undefined,'panel pharma-ux-full');panel.id='pharma-ux-full';
 const star=elt('button',favorites.includes(id)?'★ Favorito':'☆ Guardar','back');star.type='button';star.onclick=()=>fav(id);
 const hdr=pharmaIdentity(med,false,star);panel.append(hdr);if(root.KidBumPharmaDDIUI)panel.append(root.KidBumPharmaDDIUI.render(med.id));const flags=elt('div',undefined,'cj-med-tags');if(med.highRisk)flags.append(elt('span','⚠ Alto riesgo · ISMP','pill cj-high-risk'));if(med.lasaPairs.length)flags.append(elt('span','LASA · nombre confuso','pill lasa'));if(med.indexPendingSafety)flags.append(elt('span','Cotejo integral pendiente','pill cj-pending'));panel.append(flags);
 const extended=Boolean(window.KidBumPharmaMonographs?.byId[id]);
 const safetyReviewed=Boolean(window.KidBumPharmaEvidence?.byId[id]);
 const notice=elt('div',undefined,'pending');
 notice.textContent=root.KidBumPharmaExternalLabels?.byId?.[id]?'REFERENCIA POSOLÓGICA POR PRODUCTO US · consultar indicación, población, límites y fuente; sin validación independiente ni equivalencia mexicana.':root.KidBumPharmaHospitalReference?.byId[id]?'REFERENCIA HOSPITALARIA POR PRODUCTO US · verificaciones obligatorias; sin validación independiente, sin equivalencia mexicana y sin prescripción automática.':extended?'REFERENCIA COTEJADA CON ETIQUETA US, PERO SIN VALIDACIÓN CLÍNICA/FARMACÉUTICA INDEPENDIENTE. Solo indicaciones, vías y preparaciones específicas de la presentación documentada. No es receta ni autorización mexicana.':safetyReviewed?'FICHA DE SEGURIDAD COTEJADA PARCIALMENTE CON UNA ETIQUETA US: SIN DOSIS HABILITADA, SIN REGISTRO MEXICANO VERIFICADO NI VALIDACIÓN CLÍNICA/FARMACÉUTICA INDEPENDIENTE.':med.reviewStatus+'. Dosis, máximos, ajustes individualizados y diluciones NO disponibles hasta la revisión clínica/farmacéutica de cada formulación y jurisdicción.';
 if(root.KidBumPharmaExternalLabels?.localStatus(med)==='partial'&&!root.KidBumPharmaExternalLabels?.byId?.[id]&&!extended&&!root.KidBumPharmaHospitalReference?.byId[id])notice.textContent='REFERENCIA POSOLÓGICA PARCIAL EN OTRO APARTADO · consultar indicación y población; no extrapolar ni prescribir automáticamente.';
 panel.append(notice);
 const cols=elt('div',undefined,'detail-col');
 const left=elt('div');
 const f1=elt('section',undefined,'fact');f1.append(elt('h3','Ámbito y uso orientativo'),p(med.use+'; revisar diagnóstico, indicación autorizada y microbiología cuando aplique.'));left.append(pharmaFold('Ámbito y uso orientativo',f1,true));
 const f2=elt('section',undefined,'fact');f2.append(elt('h3','Revisión previa imprescindible'),p(med.checks));left.append(pharmaFold('Revisión previa imprescindible',f2,true));
 const sourceReview=window.KidBumPharmaEvidenceUI?.renderPriorityNotice(id);
 if(sourceReview)left.append(pharmaFold('📚 Estado documental de la ficha, seguridad y fuentes',sourceReview,true));
 const hospitalReference=root.KidBumPharmaHospitalReferenceUI?.render(id);
 if(hospitalReference)left.append(pharmaFold('🏥 Dosis y preparación hospitalaria · referencia por producto',hospitalReference,true));
 const pediatricReference=root.KidBumPediatricDrugUI?.render(id,pediatricOptions);
 if(pediatricReference){
  left.append(pharmaFold('🧒 Pediatría: pautas documentales por indicación · NO receta',pediatricReference,pediatricContext));
 }
 const antibioticFull=root.KidBumAntibioticsUI?.render(med.id);if(antibioticFull)left.append(pharmaFold('🦠 Antibióticos: indicaciones y líneas por enfermedad',antibioticFull,true));
 const drugIndicationsFull=window.KidBumPharmaIndicationsUI?.renderForDrug(med.id);
 if(drugIndicationsFull)left.append(drugIndicationsFull);
 const doseReferenceFull=root.KidBumPharmaExternalLabels?.renderDose(med);if(doseReferenceFull)left.append(pharmaFold('Posología · referencias por indicación',doseReferenceFull,true));
 const importedFull=root.KidBumPharmaUnified?.renderDrug(med.id)||root.KidBumVademecumData?.render(med.id);if(importedFull)left.append(pharmaFold('Indicaciones, posología y presentaciones integradas',importedFull,true));
 const externalLabelsFull=window.KidBumPharmaExternalLabels?.render(med);
 if(externalLabelsFull)left.append(externalLabelsFull);
 
 if(hospitalReference||root.KidBumPharmaExternalLabels?.byId?.[id]){/* The product-specific reference is above. */}else if(extended&&window.KidBumPharmaMonographUI){left.append(pharmaFold('Referencia posológica · verificaciones obligatorias',window.KidBumPharmaMonographUI.render(id)));}else{ const f3=elt('section',undefined,'fact');f3.append(elt('h3','Dosis, vía y ajuste renal/hepático'),p('Pendiente de validación por indicación, población, presentación y fuente. Consultar etiquetado mexicano y farmacia clínica. Las estimaciones Cockcroft–Gault / CKD-EPI de LEO MED NO definen por sí solas el ajuste de este medicamento.'));left.append(pharmaFold('Dosis, vía y ajuste renal/hepático',f3));}
 if(!hospitalReference){const f4=elt('section',undefined,'fact');f4.append(elt('h3','Preparación intravenosa y compatibilidades'),p('NO se publica diluyente, concentración final, velocidad, estabilidad ni compatibilidad sin comprobación de formulación y protocolo institucional.'));left.append(pharmaFold('Preparación intravenosa y compatibilidades',f4));}
 const right=elt('aside');
 const safety=elt('section');safety.append(elt('h3','Alertas y documentación'));
 if(med.highRisk){const badge=elt('div','⚠ Medicamento o grupo de alto riesgo según ISMP 2024'+(med.highRiskScope?' · '+med.highRiskScope:'')+'. Confirmar presentación, unidades, concentración y salvaguardas institucionales.','verified');safety.append(badge);safety.append(a(lib.highAlertSource.url,lib.highAlertSource.title));}
 if(med.evidence){
  for(const text of med.evidence.highlights){const box=elt('div',undefined,'verified');box.append(p(text));safety.append(box);}
  safety.append(p('Estos avisos están respaldados por una etiqueta concreta; NO validan toda la monografía ni equivalen automáticamente al etiquetado autorizado en México.','small muted'));
 }else safety.append(p('No hay alertas individuales verificadas cargadas para este medicamento. NO implica ausencia de contraindicaciones, interacciones o efectos adversos.','pending'));
 right.append(safety);
 if(med.lasaPairs.length){const panel=elt('div',undefined,'lasa-panel');panel.append(elt('strong','LASA · riesgo de confusión de nombres'));for(const pair of med.lasaPairs){const other=lib.byId[pair.id];panel.append(p('Tall Man: '+pair.tallMan+' ≠ '+pair.partnerTallMan));const b=elt('button','Comparar con '+other.name+' →');b.type='button';b.onclick=()=>{location.hash=other.id;showDrug(other.id);};panel.append(b);const src=lib.lasaSources[pair.source];if(src)panel.append(a(src.url,src.title));}panel.append(p('Verifica principio activo, indicación, concentración, paciente y presentación; las advertencias NO reflejan necesariamente nombres comerciales mexicanos.','small muted'));right.append(panel);}
 const source=elt('section',undefined,'fact');source.append(elt('h3','Fuentes y trazabilidad'));
 const refs=elt('div',undefined,'refs');
 if(med.evidence)refs.append(a(lib.sources[med.evidence.source].url,lib.sources[med.evidence.source].label));
 refs.append(a(lib.sources.cofepris.url,'COFEPRIS: comprobar registro y presentación en México'));
 refs.append(a(lib.sources.dailymed.url,'DailyMed: buscar etiqueta específica del producto'));
 if(med.highRisk)refs.append(a(lib.sources.ismp.url,'ISMP: medicamentos de alto riesgo, 2024'));
 source.append(refs);right.append(source);
 const act=elt('button','Usar en auditoría de seguridad →','button');act.type='button';act.onclick=()=>{history.replaceState(null,'',location.pathname+location.search);closeDrug();document.querySelector('[data-pharma-view="safety"]')?.click();document.querySelector('[data-tool="audit"]').click();$('audit-drug').value=id;$('tools').scrollIntoView({behavior:'smooth'});};right.append(act);
 cols.append(left,right);panel.append(cols);
 const switcher=elt('div',undefined,'pharma-ux-switcher');switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Vistas de la ficha');
 const fast=elt('button','⚡ Guardia · Consulta rápida');fast.type='button';fast.setAttribute('aria-controls','pharma-ux-quick');
 const complete=elt('button','📖 Estudio · Ficha completa');complete.type='button';complete.setAttribute('aria-controls','pharma-ux-full');
 switcher.append(fast,complete);
 const quick=pharmaSummary(med,()=>setMode('full'));
 const sectionNav=elt('nav',undefined,'cj-detail-nav');sectionNav.setAttribute('aria-label','Apartados de la ficha completa');
 const jump=(label,target)=>{const b=elt('button',label);b.type='button';b.onclick=()=>{setMode('full');if(target?.tagName==='DETAILS')target.open=true;target?.scrollIntoView({block:'start',behavior:'smooth'});};sectionNav.append(b);};
 jump('Resumen',hdr);const dose=Array.from(left.children).find(x=>x.textContent.startsWith('🏥 Dosis')||x.textContent.startsWith('Referencia posológica')||x.textContent.startsWith('Dosis, vía'));jump('Posología',doseReferenceFull?.parentElement||dose||left);jump('Seguridad',safety);jump('Fuentes',source);
 panel.insertBefore(sectionNav,cols);
 function setMode(mode){
  activeDetailMode=mode;
  quick.classList.toggle('hidden',mode!=='quick');
  panel.classList.toggle('hidden',mode!=='full');
  fast.classList.toggle('active',mode==='quick');
  complete.classList.toggle('active',mode==='full');
  fast.setAttribute('aria-pressed',String(mode==='quick'));
  complete.setAttribute('aria-pressed',String(mode==='full'));
 }
 fast.onclick=()=>setMode('quick');
 complete.onclick=()=>setMode('full');
 d.append(switcher,quick,panel);
 setMode(activeDetailMode);
 root.KidBumPharmaQuick?.onDrugOpen(id);
 d.scrollIntoView({behavior:'smooth',block:'start'});
}
function closeDrug(){
 const hadDetail=Boolean(activeDrug);
 activeDrug=null;activeDetailMode='quick';
 $('detail').classList.add('hidden');$('browse').classList.remove('hidden');draw();
 root.KidBumPharmaQuick?.onDrugClose();
 if(hadDetail&&!$('browse').classList.contains('hidden')){
  const result=[...document.querySelectorAll('#browse .med-card')].find(x=>x.dataset.drugId===backDrugId);
  const target=backFocus==='quick'?$('quick-search'):result?.querySelector('.card-footer button');
  if(target){try{target.focus({preventScroll:true});}catch(e){target.focus();}}
  try{window.scrollTo({top:backScroll,behavior:'instant'});}catch(e){window.scrollTo(0,backScroll);}
 }
 backDrugId=null;
}
$('pharma-dose-filter')?.addEventListener('change',()=>{visibleLimit=24;draw();});$('search').addEventListener('input',()=>{visibleLimit=24;draw();});group.addEventListener('change',()=>{visibleLimit=24;draw();});
$('show-more-drugs')?.addEventListener('click',()=>{visibleLimit+=24;draw();});
document.querySelectorAll('[data-pop]').forEach(b=>b.onclick=()=>{pop=b.dataset.pop;visibleLimit=24;document.querySelectorAll('[data-pop]').forEach(x=>x.classList.toggle('active',x.dataset.pop===pop));draw();});
const sourceLink=(id)=>lib.sources[id]||null;
function options(list,holder,placeholder){const first=elt('option',placeholder||'Selecciona un medicamento');first.value='';holder.append(first);for(const d of list){const o=elt('option',d.name);o.value=d.id;holder.append(o);}}
function selectField(form,id,label,items){const wrapper=elt('div',undefined,'field');const l=elt('label',label);l.htmlFor=id;const sel=elt('select');sel.id=id;for(const [value,txt] of items){const o=elt('option',txt);o.value=value;sel.append(o);}wrapper.append(l,sel);form.append(wrapper);return sel;}
function commonDrugField(form,id){const wrap=elt('div',undefined,'field');const label=elt('label','Principio activo');label.htmlFor=id;const sel=elt('select');sel.id=id;options([...lib.records].sort((a,b)=>a.name.localeCompare(b.name,'es')),sel);wrap.append(label,sel);form.append(wrap);return sel;}
function drawAudit(){
 const panel=$('tool-panel');panel.replaceChildren();
 panel.append(p('Auditoría orientativa del medicamento seleccionado. No registra ni almacena datos clínicos; NO valida dosis, vías ni pautas.','tool-instruction'));
 const form=elt('form');form.autocomplete='off';const grid=elt('div',undefined,'form-grid');const drug=commonDrugField(grid,'audit-drug');
 const population=selectField(grid,'audit-pop','Población',[['','Seleccionar'],['adulto','Adulto'],['pediatrico','Pediátrica'],['neonato','Neonatal']]);
 const allergy=selectField(grid,'audit-allergy','Alergias farmacológicas comprobadas',[['','No verificadas'],['yes','Sí, existe alergia'],['no','No se documenta alergia']]);
 const renal=selectField(grid,'audit-renal','Función renal',[['unknown','Sin información'],['normal','Revisada, sin alteración documentada'],['impaired','Alteración documentada']]);
 const route=selectField(grid,'audit-route','Vía prevista',[['unknown','No confirmada'],['oral','Oral'],['iv','Intravenosa'],['sc','Subcutánea'],['im','Intramuscular'],['other','Otra (verificar)']]);
 const pregnancy=selectField(grid,'audit-pregnancy','Embarazo o lactancia',[['unknown','No aplica / no verificado'],['no','No'],['yes','Sí']]);
 const ivcalcium=selectField(grid,'audit-calcium','¿Neonato requiere calcio IV?', [['unknown','No confirmado'],['yes','Sí'],['no','No']]);
 const weightWrap=elt('div',undefined,'field'),wl=elt('label','Peso pediátrico (kg; verificado)');wl.htmlFor='audit-weight';const weight=elt('input');weight.id='audit-weight';weight.type='number';weight.inputMode='decimal';weight.min='0.2';weight.max='300';weight.step='any';weight.placeholder='Solo cuando corresponda';weightWrap.append(wl,weight);grid.append(weightWrap);
 form.append(grid);
 const btn=elt('button','Evaluar verificaciones','button');btn.type='submit';form.append(btn);
 const result=elt('div',undefined,'tool-result');result.setAttribute('aria-live','polite');
 result.append(p('Completa los campos para revisar alertas y datos pendientes.'));
 form.onsubmit=e=>{
  e.preventDefault();const r=lib.audit({drug:drug.value,population:population.value,weight:weight.value,allergy:allergy.value,renal:renal.value,route:route.value,pregnancy:pregnancy.value,ivcalcium:ivcalcium.value});
  result.replaceChildren();result.append(elt('strong',r.status==='blocked'?'No evaluable / requiere bloqueo de validación':'Verificaciones registradas · NO autoriza administrar',r.status==='blocked'?'urgent':''));
  const ul=elt('ul');for(const m of [...(r.messages||[]),...(r.warnings||[]),...(r.checks||[])])ul.append(elt('li',m));result.append(ul);
  if(r.drug?.evidence)result.append(a(lib.sources[r.drug.evidence.source].url,'Consultar fuente de la alerta'));
 };
 panel.append(form,result);
}
function drawInteractions(){
 const panel=$('tool-panel');panel.replaceChildren();
 if(root.KidBumPharmaDDIUI){panel.append(root.KidBumPharmaDDIUI.render());return;}
 panel.append(p('Cobertura muy limitada: únicamente combinaciones de etiquetado ya cargadas. No es un detector exhaustivo de interacciones y nunca emite confirmación de seguridad.','tool-instruction'));
 const form=elt('form'),grid=elt('div',undefined,'form-grid');
 const a1=commonDrugField(grid,'int-a'),a2=commonDrugField(grid,'int-b');grid.querySelector('label[for="int-a"]').textContent='Medicamento 1';grid.querySelector('label[for="int-b"]').textContent='Medicamento 2';
 form.append(grid);const btn=elt('button','Consultar combinación','button');btn.type='submit';form.append(btn);
 const result=elt('div',undefined,'tool-result');result.setAttribute('aria-live','polite');result.append(p('Selecciona dos principios activos.'));
 form.onsubmit=e=>{e.preventDefault();const r=lib.interaction(a1.value,a2.value);result.replaceChildren();result.append(elt('strong',r.supported?'Aviso de interacción / duplicidad':'No evaluable con esta base de interacciones'));result.append(p(r.message));if(r.source)result.append(a(r.source.url,r.source.label));};
 panel.append(form,result);
}
function drawSources(){
 const panel=$('tool-panel');panel.replaceChildren();panel.append(elt('h3','Fuentes y alcance'));
 panel.append(p('Los siguientes portales son referencias para comprobar producto, jurisdicción, presentaciones y advertencias. Su mera inclusión NO equivale a validación de todas las fichas.','small muted'));
 const refs=elt('div',undefined,'refs');for(const [id,s] of Object.entries(lib.sources)){const box=elt('div');box.append(a(s.url,s.label));if(['cofepris','dailymed','who','ismp'].includes(id))box.append(p('Fuente transversal · consultar directamente la ficha o documento específico.','small muted'));refs.append(box);}panel.append(refs);
 panel.append(p('Proceso editorial previsto: identidad del producto → fuente primaria y jurisdicción → datos por indicación/población → validación farmacéutica → pruebas clínicas y actualización con fecha.','small muted'));
}
function openTool(name){tool=name;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool===name));if(name==='audit')drawAudit();else if(name==='interactions')drawInteractions();else drawSources();}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openTool(b.dataset.tool));
/* One shared theme preference across ALL KidBum modules.
   Read the legacy Pharma preference only when no global choice exists. */
const theme=$('theme');
function applyPharmaTheme(dark){
 document.documentElement.classList.toggle('dark',Boolean(dark));
 theme.textContent=dark?'☀ Modo claro':'◐ Tema';
 theme.setAttribute('aria-label',dark?'Cambiar a modo claro':'Cambiar a modo oscuro');
 theme.setAttribute('title',dark?'Cambiar a modo claro':'Cambiar a modo oscuro');
 theme.setAttribute('aria-pressed',String(Boolean(dark)));
 try{localStorage.setItem('kidbum-theme',dark?'dark':'light');}catch(e){}
}
let pharmaInitialDark=false;
try{
 const shared=localStorage.getItem('kidbum-theme');
 pharmaInitialDark=shared==='dark'||(shared!=='light'&&localStorage.getItem('kidbum-pharma-theme')==='dark');
}catch(e){}
applyPharmaTheme(pharmaInitialDark);
theme.onclick=()=>applyPharmaTheme(!document.documentElement.classList.contains('dark'));
function fromHash(){let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch(e){}if(Object.hasOwn(lib.byId,id))showDrug(id);else closeDrug();}
window.addEventListener('hashchange',fromHash);
if(window.KidBumPharmaIndicationsUI)window.KidBumPharmaIndicationsUI.mount(id=>{location.hash=id;showDrug(id);});
root.KidBumPharmaUI=Object.freeze({openDrug:id=>{if(!Object.hasOwn(lib.byId,id))return;location.hash=id;showDrug(id);},closeDrug,redraw:draw});
draw();openTool('audit');if(location.hash)fromHash();
})(typeof window!=='undefined'?window:globalThis);

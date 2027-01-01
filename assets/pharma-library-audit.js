/* Pharma PRO audit: structural coverage, not clinical approval. No network or stored patient data. */
(function(root){'use strict';
const lib=root.KidBumPharmaCore;if(!lib)return;
const text=s=>String(s??'').trim();
const norm=s=>text(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
function report(){
 const U=root.KidBumPharmaUnified,D=root.KidBumPharmaDDI,L=root.KidBumPharmaExternalLabels,P=root.KidBumPharmaPackshots,G=U?.build();
 const problems=[],ids=new Set(),names=new Map(),rows=[];
 for(const m of lib.records){
  if(ids.has(m.id))problems.push({id:m.id,type:'ID repetido'});ids.add(m.id);
  const n=norm(m.name);if(names.has(n))problems.push({id:m.id,type:'Nombre repetido',other:names.get(n)});names.set(n,m.id);
  if(!m.id||!text(m.name)||!text(m.group)||!text(m.use)||!text(m.checks)||!m.populations?.length||m.populations.some(x=>!x))problems.push({id:m.id,type:'Campo de identidad incompleto'});
  const links=U?.drugLinks(m.id)||[],source=G?.byDrug?.get(m.id)||links;
  const guide=source.some(x=>!!x.source);
  const dosing=L?.coverageStatus(m)||'pending';
  const interactions=D?.related(m.id)||[];
  const photos=P?.descriptor(m);
  if(!photos)problems.push({id:m.id,type:'Sin descriptor visual'});
  for(const pair of m.lasaPairs||[])if(!Object.hasOwn(lib.byId,pair.id)||!lib.byId[pair.id].lasaPairs.some(x=>x.id===m.id))problems.push({id:m.id,type:'Referencia LASA sin reciprocidad',other:pair.id});
  const safety=Boolean(root.KidBumPharmaEvidence?.byId?.[m.id]||root.KidBumPharmaMonographs?.byId?.[m.id]||root.KidBumPharmaHospitalReference?.byId?.[m.id]||L?.byId?.[m.id]||m.evidence);
  rows.push({id:m.id,name:m.name,group:m.group,dosing,links:links.length,guide,safety,interactions:interactions.length,image:photos?.kind||'missing',highRisk:m.highRisk,priority:(!safety?2:0)+(dosing==='pending'?2:0)+(!interactions.length?1:0)+(!links.length?1:0)+(m.highRisk?3:0)});
 }
 const counts={total:rows.length,source:0,document:0,pending:0,linked:0,guided:0,safety:0,interaction:0,images:0,highRiskPending:0};
 for(const r of rows){counts[r.dosing]++;if(r.links)counts.linked++;if(r.guide)counts.guided++;if(r.safety)counts.safety++;if(r.interactions)counts.interaction++;if(r.image!=='missing')counts.images++;if(r.highRisk&&(!r.safety||r.dosing==='pending'))counts.highRiskPending++;}
 return {counts,problems,rows:rows.sort((a,b)=>b.priority-a.priority||a.name.localeCompare(b.name,'es')),pairs:D?.coverage().pairs||0};
}
function mount(){
 if(typeof document==='undefined')return;
 const host=document.getElementById('pharma-library-audit');if(!host)return;
 const make=(tag,t,c)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(c)x.className=c;return x};
 const r=report(),c=r.counts;host.replaceChildren();const stats=make('div',undefined,'audit-grid');
 for(const [n,label] of [[c.total,'Registros'],[c.source,'Con alguna pauta cotejada'],[c.document,'Solo transcripción documental'],[c.pending,'Sin pauta local identificada'],[c.linked,'Vínculos con enfermedad'],[c.interaction,'Con reglas de interacción'],[c.safety,'Con alguna fuente de seguridad específica'],[c.highRiskPending,'Alto riesgo con revisión pendiente']]){const a=make('div',undefined,'audit-stat');a.append(make('strong',String(n)),make('span',label));stats.append(a)}
 host.append(stats,make('p',r.problems.length+' incidencias estructurales detectadas · '+r.pairs+' pares de interacción registrados. Las cifras miden cobertura, no exactitud clínica exhaustiva ni aprobación independiente.','small muted'));
 const search=make('input');search.type='search';search.placeholder='Buscar medicamento…';search.setAttribute('aria-label','Buscar medicamento en auditoría');const sel=make('select');sel.setAttribute('aria-label','Filtrar pendientes de auditoría');for(const [v,l] of [['all','Todos'],['dose','Sin pauta cotejada'],['ddi','Sin reglas de interacción'],['dx','Sin relación con enfermedad'],['safety','Sin fuente de seguridad específica'],['risk','Alto riesgo pendiente']]){const o=make('option',l);o.value=v;sel.append(o)}
 const table=make('div'),more=make('button','Mostrar más'),count=make('p','','small muted');more.type='button';let limit=20;
 function draw(){const q=norm(search.value),v=sel.value;const match=r.rows.filter(x=>norm(x.name+' '+x.id+' '+x.group).includes(q)&&(v==='all'||v==='dose'&&x.dosing!=='source'||v==='ddi'&&!x.interactions||v==='dx'&&!x.links||v==='safety'&&!x.safety||v==='risk'&&x.highRisk&&(!x.safety||x.dosing==='pending')));table.replaceChildren();count.textContent=match.length+' registros coincidentes';
 for(const x of match.slice(0,limit)){const card=make('article',undefined,'audit-row'),button=make('button','Abrir ficha →');button.type='button';button.onclick=()=>root.KidBumPharmaUI?.openDrug(x.id);card.append(make('strong',x.name),make('p','Posología: '+({source:'referencia parcial',document:'documental',pending:'pendiente'}[x.dosing])+' · Enfermedades: '+(x.links?'con vínculos':'pendiente')+' · Interacciones: '+(x.interactions||'pendiente')+' · Seguridad: '+(x.safety?'fuente parcial':'pendiente'),'small muted'),button);table.append(card)}
 more.hidden=match.length<=limit;}
 search.oninput=sel.onchange=()=>{limit=20;draw()};more.onclick=()=>{limit+=30;draw()};host.append(search,sel,count,table,more);draw();
}
root.KidBumPharmaLibraryAudit=Object.freeze({report,mount});
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount()}
})(typeof window!=='undefined'?window:globalThis);
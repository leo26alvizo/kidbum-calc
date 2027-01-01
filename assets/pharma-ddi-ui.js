/* Shared compact interaction workspace for Pharma PRO. */
(function(root){'use strict';
const L=root.KidBumPharmaCore,D=root.KidBumPharmaDDI;if(!L||!D||typeof document==='undefined')return;
const e=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const link=(url,label)=>{const a=e('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const records=[...L.records].sort((a,b)=>a.name.localeCompare(b.name,'es'));
const pill=(level,text)=>{const x=e('span',text||D.names[level],'ddi-pill');x.dataset.level=level;return x};
function findField(label,initial,change){
 const box=e('div',undefined,'ddi-find'),lab=e('label',label),q=e('input'),sel=e('select'),status=e('p','','small muted');
 q.type='search';q.placeholder='Buscar principio activo…';q.setAttribute('aria-label','Buscar '+label);sel.setAttribute('aria-label',label);
 function fill(query){const matches=records.filter(m=>norm(m.name+' '+m.id).includes(norm(query)));sel.replaceChildren();const blank=e('option','Selecciona medicamento');blank.value='';sel.append(blank);for(const m of matches.slice(0,60)){const o=e('option',m.name);o.value=m.id;sel.append(o)}status.textContent=matches.length>60?'60 de '+matches.length+' coincidencias · escribe para filtrar':matches.length+' coincidencias';}
 fill('');if(initial&&L.byId[initial]){q.value=L.byId[initial].name;fill(q.value);sel.value=initial;}
 q.oninput=()=>{fill(q.value);change('')};sel.onchange=()=>change(sel.value);lab.append(q,sel);box.append(lab,status);return box;
}
function detail(r,host){
 const panel=e('div',undefined,'ddi-result');panel.dataset.level=r.level;
 panel.append(pill(r.level,r.status==='duplicate'?'Duplicidad exacta':r.status==='overlap'?'Componente compartido':D.names[r.level]),e('p',r.message||'Selecciona medicamentos válidos.','small'));
 for(const f of r.findings||[]){const a=e('article',undefined,'ddi-finding');a.append(e('strong',f.effect),e('p','Mecanismo: '+f.mechanism),e('p','Conducta: '+f.action),e('p','Vigilancia: '+f.monitor),e('p',f.scope,'small muted'),link(f.source.url,f.source.label));panel.append(a)}
 host.append(panel);
}
function generalNotes(id){
 const out=e('details',undefined,'ddi-notes'),med=L.byId[id];out.append(e('summary','Advertencias de la monografía y fuentes'));
 const evidence=root.KidBumPharmaEvidence?.byId?.[id],monograph=root.KidBumPharmaMonographs?.byId?.[id];
 if(evidence?.interactions?.length){const ul=e('ul');for(const s of evidence.interactions)ul.append(e('li',s));out.append(e('p','Extractos de seguridad de una etiqueta específica:','small muted'),ul,link(evidence.source.url,evidence.source.title||'Etiqueta original'));}
 if(monograph?.source?.url)out.append(link(monograph.source.url,'Consultar monografía de referencia'));
 const term=root.KidBumPharmaExternalLabels?.defaultTerm(med)||med.name;out.append(e('p','Consultar siempre la sección de interacciones del producto real, incluidos suplementos y medicamentos fuera del catálogo.','small muted'),link('https://dailymed.nlm.nih.gov/dailymed/search.cfm?query='+encodeURIComponent(term),'Buscar etiqueta en DailyMed (EE. UU.)'));
 return out;
}
function render(id){
 const box=e('section',undefined,'ddi-workspace');box.append(e('div','SEGURIDAD FARMACOLÓGICA','eyebrow'),e('h3','Interacciones medicamentosas'));
 const c=D.coverage();box.append(e('p','Base parcial · '+c.pairs+' pares con alerta y fuente. La ausencia de alerta nunca acredita seguridad. No comprueba compatibilidad IV completa.','small muted'));
 const content=e('details',undefined,'ddi-fold');content.append(e('summary',id?'Consultar interacciones de '+L.byId[id].name:'Abrir verificador de interacciones'));box.append(content);
 if(!id)content.open=true;
 let a=id||'',b='',selectedResult=e('div',undefined,'ddi-output');selectedResult.setAttribute('aria-live','polite');
 function refresh(){selectedResult.replaceChildren();if(!a||!b){selectedResult.append(e('p','Selecciona ambos medicamentos.','small muted'));return}detail(D.compare(a,b),selectedResult)}
 const controls=e('div',undefined,'ddi-controls');if(!id)controls.append(findField('Medicamento 1','',v=>{a=v;refresh()}));else controls.append(e('p','Medicamento base: '+L.byId[id].name,'ddi-base'));
 controls.append(findField(id?'Comparar con otro medicamento':'Medicamento 2','',v=>{b=v;refresh()}));
 content.append(controls,selectedResult);refresh();
 if(id){const rows=D.related(id),table=e('div',undefined,'ddi-known');const summary=e('p',rows.length+' medicamentos con alerta documentada en esta base.','small muted');const search=e('input');search.type='search';search.placeholder='Filtrar interacciones conocidas…';search.setAttribute('aria-label','Filtrar interacciones conocidas');const result=e('div'),more=e('button','Mostrar todas');more.type='button';let limit=8;
 function redraw(){const matches=rows.filter(x=>norm(L.byId[x.id].name+' '+x.findings.map(f=>f.effect).join(' ')).includes(norm(search.value)));result.replaceChildren();for(const row of matches.slice(0,limit)){const fold=e('details',undefined,'ddi-row'),s=e('summary');s.append(e('strong',L.byId[row.id].name),pill(row.level));fold.append(s);detail(row,fold);const open=e('button','Abrir ficha de medicamento →');open.type='button';open.onclick=()=>root.KidBumPharmaUI?.openDrug(row.id);fold.append(open);result.append(fold)}if(!matches.length)result.append(e('p',rows.length?'Sin coincidencias del filtro.':'No hay pares cotejados para esta ficha; consulta la etiqueta y Farmacia.','small muted'));more.hidden=matches.length<=limit;}
 search.oninput=()=>{limit=8;redraw()};more.onclick=()=>{limit+=30;redraw()};table.append(e('h4','Interacciones conocidas'),summary,search,result,more);content.append(table,generalNotes(id));redraw();}
 content.append(e('p','Uso de referencia clínica: revisar dosis, duración, formulación, edad, gestación, función renal/hepática y protocolo institucional. No genera órdenes ni cambios automáticos.','small muted'));
 return box;
}
root.KidBumPharmaDDIUI=Object.freeze({render});
})(typeof window!=='undefined'?window:globalThis);
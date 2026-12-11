'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const ctx={window:{}};for(const p of ['bank','core'])vm.runInNewContext(fs.readFileSync('assets/pediatria-board-'+p+'.js','utf8'),ctx);
const B=ctx.window.KidBumPediatriaBoard,C=ctx.window.KidBumBoardCore;assert.equal(B.sections.length,16);assert.equal(B.questions.length,195);assert.equal(new Set(B.questions.map(q=>q.id)).size,195);
for(const s of B.sections)assert.equal(B.questions.filter(q=>q.section===s&&q.level==='fundamentos').length,3);
for(const q of B.questions){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.correct>=0&&q.correct<4);assert.ok(q.why&&q.others&&q.reference)}
assert.equal(C.select(B.questions,'simulador','all',200).length,108);assert.equal(C.select(B.questions,'directa','all',200).length,1);assert.equal(C.select(B.questions,'visual','all',200).length,9);assert.equal(C.select(B.questions,'repaso','all',200).length,0);
const advanced=B.questions.filter(q=>q.level==='board');assert.equal(advanced.length,147);assert.equal(C.select(B.questions,'board','all',200).length,108);assert.ok(C.select(B.questions,'simulador','all',200).every(q=>q.level==='board'));assert.equal(new Set(advanced.map(q=>q.source.url)).size,63);assert.equal(new Set(advanced.map(q=>q.section)).size,16);assert.equal(new Set(advanced.map(q=>q.correct)).size,4);for(const q of advanced){assert.ok(q.stem.length>100&&q.topic&&q.source.title&&q.source.year>=2013&&q.source.locator);assert.match(q.source.url,/^https:\/\//);assert.equal(q.rationales.length,4);assert.equal(q.why,q.rationales[q.correct]);assert.ok(q.rationales.every(x=>x.length>30));assert.match(q.reviewStatus,/pendiente/)}
const newItems=advanced.filter(q=>Number(q.id.slice(2))>=73&&Number(q.id.slice(2))<=87);assert.equal(newItems.length,15);for(const area of ['Cirugía pediátrica','Alergia y dermatología','Endocrinología','Genética','Oftalmología'])assert.equal(newItems.filter(q=>q.section===area).length,3);assert.equal(new Set(newItems.map(q=>q.stem)).size,15);assert.equal(new Set(newItems.map(q=>q.correct)).size,4);assert.equal(C.select(B.questions,'simulador','all',25).length,25);for(const q of newItems){assert.equal(q.others,q.rationales.filter((_,i)=>i!==q.correct).join(' '));assert.equal(q.level,'board');assert.ok(q.source.year>=2017)}
const active=B.questions.filter(C.isSpecialist);assert.equal(active.length,108);assert.equal(new Set(active.map(q=>q.section)).size,16);assert.equal(new Set(active.map(q=>q.source.url)).size,56);assert.equal(B.questions.filter(q=>!C.isSpecialist(q)).length,87);assert.equal(C.eligible(B.questions,'board','Genética').length,6);for(const m of ['board','simulador','caso','directa','visual','ucip','repaso']){const h=Object.fromEntries(B.questions.map(q=>[q.id,{due:0}]));assert.ok(C.select(B.questions,m,'all',200,h).every(C.isSpecialist))}for(const q of active){assert.ok(q.reasoning.length>20&&q.stem.length>170);assert.equal(q.why,q.rationales[q.correct]);assert.equal(q.others,q.rationales.filter((_,i)=>i!==q.correct).join(' '))}const added=active.filter(q=>Number(q.id.slice(2))>=100&&Number(q.id.slice(2))<=119);assert.equal(added.length,20);assert.equal(new Set(added.map(q=>q.stem)).size,20);for(const section of ['Gastroenterología y nutrición','Infectología y vacunología','Cardio-pulmonar','Cirugía pediátrica','Alergia y dermatología','Genética','Neurología','Inmuno-reumatología','Oftalmología','Otorrinolaringología'])assert.equal(added.filter(q=>q.section===section).length,2);for(let key=0;key<4;key++)assert.equal(added.filter(q=>q.correct===key).length,5);assert.ok(B.sections.every(s=>C.eligible(B.questions,'board',s).length>0));const batch=active.filter(q=>Number(q.id.slice(2))>=120&&Number(q.id.slice(2))<=139);assert.equal(batch.length,20);assert.equal(new Set(batch.map(q=>q.stem)).size,20);for(let key=0;key<4;key++)assert.equal(batch.filter(q=>q.correct===key).length,5);assert.equal(C.select(B.questions,'simulador','all',50).length,50);const cases=C.select(B.questions,'caso','all',200);assert.ok(cases.every(C.isSpecialist));const seriesIndex=cases.findIndex(q=>q.id==='PB123');assert.ok(seriesIndex>=0);assert.equal(cases[seriesIndex+1].id,'PB124');assert.equal(cases[seriesIndex].caseId,'ASC-01');assert.equal(cases[seriesIndex+1].caseId,'ASC-01');
const t=1000,a=C.update(null,false,'seguro',t);assert.equal(a.due,t);assert.equal(C.eligible(B.questions,'repaso','all',{PB001:a},t).length,0);assert.equal(C.eligible(B.questions,'repaso','all',{PB088:a},t).length,1);assert.equal(Object.keys(C.validHistory({PB001:a,PB088:a},B.questions)).length,2);const b=C.update(a,true,'seguro',t);assert.equal(b.hits,1);assert.equal(b.due,t+86400000);assert.equal(C.update(b,true,'seguro',t).due,t+3*86400000);assert.equal(C.summarize(B.questions,{PB001:{choice:0}}).correct,1);assert.equal(C.summarize(B.questions,{}).answered,0);assert.equal(C.metrics(B.questions,{},'section').length,16);assert.equal(C.metrics(B.questions,{},'section')[0].percent,null);assert.equal(Object.keys(C.validHistory({PB001:{attempts:-1}},B.questions)).length,0);
assert.equal(C.confidenceClass(true,'seguro'),'strength');assert.equal(C.confidenceClass(false,'seguro'),'overconfidence');assert.equal(C.confidenceClass(true,'dudoso'),'uncertain');assert.equal(C.confidenceClass(false,'dudoso'),'gap');assert.equal(C.confidenceClass(true,'no_se'),'gap');assert.equal(C.confidenceClass(false,'no_se'),'gap');assert.equal(C.confidenceClass(true,'azar'),'legacy');const ns=C.update(null,true,'no_se',t);assert.equal(ns.due,t);assert.equal(ns.hits,1);assert.equal(ns.streak,0);const legacy=C.update(null,true,'azar',t);const confHistory=Object.fromEntries([[active[0].id,ns],[active[1].id,a],[active[2].id,legacy],[active[3].id,b],[active[4].id,C.update(null,true,'dudoso',t)]]);assert.equal(Object.keys(C.validHistory(confHistory,B.questions)).length,5);const cm=C.confidenceMetrics(active,confHistory);for(const k of ['gap','overconfidence','legacy','strength','uncertain'])assert.equal(cm.counts[k],1);assert.equal(cm.items.length,5);assert.equal(C.select(active,'repaso','all',1,confHistory,t,()=>.5)[0].id,active[1].id);assert.equal(C.select(active,'repaso','all',2,confHistory,t,()=>.5)[1].id,active[0].id);
new vm.Script(fs.readFileSync('assets/pediatria-board-ui.js','utf8'));assert.match(fs.readFileSync('index.html','utf8'),/pediatria-board\.html/);for(const p of ['pediatria-board.html','assets/pediatria-board-bank.js','assets/pediatria-board-core.js','assets/pediatria-board-ui.js','assets/pediatria-board.css'])assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+p));const ui=fs.readFileSync('assets/pediatria-board-ui.js','utf8'),css=fs.readFileSync('assets/pediatria-board.css','utf8'),html=fs.readFileSync('pediatria-board.html','utf8'),sw=fs.readFileSync('sw.js','utf8');assert.match(html,/pediatria-board-crest\.svg/);assert.match(ui,/kidbum-pediatria-board-history-v1/);assert.match(ui,/board-confidence/);assert.match(css,/data-board-view=question/);assert.match(css,/prefers-reduced-motion/);for(const p of ['pediatria-board-crest.svg','pediatria-portada.webp','escalas-clinicas-portada.webp','antropometria-portada.jpg','cardiologia-portada.jpg','urgencias-portada.jpg','neurologia-portada.jpg','quimica-clinica-portada.webp']){assert.ok(fs.existsSync('assets/'+p));assert.ok(sw.includes('./assets/'+p))}console.log('PASS Pediatría BOARD: bank, filters, series, scores, repetition, privacy schema and offline route');

// Portada exclusiva de BOARD: la imagen general de Pediatría sigue intacta.
{
 const home=fs.readFileSync('index.html','utf8');
 const board=home.match(/const boardCard=[^\n]+/)[0];
 assert.match(board,/board-cover-tile/);
 assert.match(board,/assets\/pediatria-board-cover\.webp/);
 assert.match(board,/sin aval del CMCP/);
 assert.match(home,/assets\/pediatria-portada\.webp/);
 const cover=fs.readFileSync('assets/pediatria-board-cover.webp');
 assert.equal(cover.toString('ascii',0,4),'RIFF');
 assert.equal(cover.toString('ascii',8,12),'WEBP');
 const sw=fs.readFileSync('sw.js','utf8');
 assert.ok(sw.includes('./assets/pediatria-board-cover.webp'));
 assert.ok(sw.includes('921378034c500260a7756772bb069142799f83cc'));
}

// Edición 0.8: expansión con IDs estables, fuentes específicas y claves equilibradas.
{
 const added08=active.filter(q=>Number(q.id.slice(2))>=140&&Number(q.id.slice(2))<=155);
 assert.equal(added08.length,16);
 assert.equal(new Set(added08.map(q=>q.stem)).size,16);
 for(let k=0;k<4;k++)assert.equal(added08.filter(q=>q.correct===k).length,4);
 for(const section of ['Alergia y dermatología','Genética','Inmuno-reumatología','Oftalmología'])assert.equal(active.filter(q=>q.section===section&&Number(q.id.slice(2))<=155).length,4);
 for(const q of added08){assert.match(q.reviewStatus,/2026-11-28/);assert.match(q.reviewStatus,/independiente y psicométrica pendientes/);assert.equal(q.why,q.rationales[q.correct]);assert.equal(q.others,q.rationales.filter((_,i)=>i!==q.correct).join(' '));}
 assert.equal(C.select(B.questions,'simulador','all',68).length,68);
 assert.match(fs.readFileSync('index.html','utf8'),/108 reactivos R3\/especialista/);
 console.log('PASS Edición 0.8: 16 casos nuevos, 68 activos, 87 en reserva, 38 fuentes activas');
}

// Edición 0.9: cobertura curricular y casos seriados autosuficientes.
{
 const batch09=active.filter(q=>Number(q.id.slice(2))>=156&&Number(q.id.slice(2))<=163);
 assert.equal(batch09.length,8);
 assert.equal(new Set(batch09.map(q=>q.stem)).size,8);
 for(let k=0;k<4;k++)assert.equal(batch09.filter(q=>q.correct===k).length,2);
 for(const q of batch09){assert.ok(q.curriculum.page>=2&&q.curriculum.page<=11&&q.curriculum.subtopic&&q.curriculum.section===B.sections.indexOf(q.section)+1);assert.ok([4,5].includes(q.difficultyEditorial));assert.equal(q.sourceChecked,'2026-11-28');assert.match(q.reviewStatus,/independiente y psicométrica pendientes/);}
 for(const [first,second] of [['PB156','PB157'],['PB158','PB159']]){const i=cases.findIndex(q=>q.id===first);assert.ok(i>=0);assert.equal(cases[i+1].id,second);assert.equal(cases[i].caseId,cases[i+1].caseId);}
 assert.equal(C.select(B.questions,'simulador','all',76).length,76);
 console.log('PASS Edición 0.9: 8 casos nuevos, 76 activos, 44 fuentes activas, 2 series nuevas');
}

// Edición 1.0: referencia clínica específica obligatoria, incluso para selección en runtime.
{
 const batch10=active.filter(q=>Number(q.id.slice(2))>=164&&Number(q.id.slice(2))<=175);
 assert.equal(batch10.length,12);
 assert.equal(new Set(batch10.map(q=>q.stem)).size,12);
 for(let k=0;k<4;k++)assert.equal(batch10.filter(q=>q.correct===k).length,3);
 for(const q of active){assert.ok(q.source.title&&Number.isInteger(q.source.year)&&q.source.locator&&q.reference);assert.match(q.source.url,/^https:\/\//);}
 for(const q of batch10){assert.ok(q.source.access&&q.curriculum.subtopic&&q.curriculum.page>=2&&q.curriculum.page<=11);assert.equal(q.sourceChecked,'2026-11-28');assert.equal(q.curriculum.section,B.sections.indexOf(q.section)+1);}
 for(const [first,second] of [['PB164','PB165'],['PB166','PB167'],['PB172','PB173'],['PB174','PB175']]){const i=cases.findIndex(q=>q.id===first);assert.ok(i>=0);assert.equal(cases[i+1].id,second);assert.equal(cases[i].caseId,cases[i+1].caseId);}
 for(const k of ['title','year','url','locator']){const q={...batch10[0],source:{...batch10[0].source,[k]:''}};assert.equal(C.isSpecialist(q),false);assert.equal(C.eligible([q],'board','all').length,0);}
 assert.equal(C.isSpecialist({...batch10[0],source:{...batch10[0].source,url:'javascript:alert(1)'}}),false);
 assert.equal(C.isSpecialist({...batch10[0],reference:''}),false);
 assert.equal(B.questions.filter(q=>!q.source?.url).length,48);
 assert.ok(B.questions.filter(q=>!q.source?.url).every(q=>!C.isSpecialist(q)));
 assert.equal(C.select(B.questions,'simulador','all',88).length,88);
 assert.match(ui,/Localizador exacto/);assert.match(ui,/Referencia bibliográfica clínica/);
 console.log('PASS Edición 1.0: 12 casos, 88 activos con fuente, 48 históricos sin fuente específica excluidos');
}

 // Modo Consejo independiente: no se inventan casos ni ponderaciones oficiales.
{
 for(const n of [25,50,108])for(let k=0;k<20;k++){
  const blocks=C.cmcpBlocks(B.questions,n),qs=blocks.flat();
  assert.equal(qs.length,n);assert.equal(new Set(qs.map(q=>q.id)).size,n);assert.ok(qs.every(C.isSpecialist));
  for(const g of blocks){assert.ok(g.length===1||g.every(q=>q.caseId&&q.caseId===g[0].caseId));if(g[0].caseId)assert.equal(g.length,active.filter(q=>q.caseId===g[0].caseId).length);}
  assert.equal(new Set(qs.map(q=>q.section)).size,16);
 }
 const g=C.cmcpBlocks(B.questions,108).find(x=>x.length===2),answers={};
 assert.equal(C.cmcpStatus(g,answers),'pending');answers[g[0].id]={choice:0,confidence:'dudoso'};assert.equal(C.cmcpStatus(g,answers),'pending');answers[g[1].id]={choice:1,confidence:'sin_declarar'};assert.equal(C.cmcpStatus(g,answers),'doubt');answers[g[0].id].confidence='sin_declarar';assert.equal(C.cmcpStatus(g,answers),'answered');
 assert.equal(C.cmcpSeconds(25),1050);assert.equal(C.cmcpSeconds(300),12600);
 const h=C.update(null,true,'sin_declarar',1000);assert.equal(Object.keys(C.validHistory({[active[0].id]:h},B.questions)).length,1);assert.equal(C.confidenceClass(true,'sin_declarar'),'legacy');
 assert.match(ui,/Modo Consejo/);assert.match(ui,/Enviar respuestas/);
 console.log('PASS Consejo mock: authentic case grouping, no repeats, 16 sections, provisional pace, optional doubt');
}

{
 const newCases=active.filter(q=>Number(q.id.slice(2))>=176&&Number(q.id.slice(2))<=185);
 assert.equal(newCases.length,10);
 for(const id of ['ASTHMA-CMCP-05','HI-CMCP-05']){const g=newCases.filter(q=>q.caseId===id);assert.equal(g.length,5);assert.equal(new Set(g.map(q=>q.section)).size,1);assert.equal(new Set(g.map(q=>q.skill)).size,3);}
 for(const q of newCases){assert.ok(q.source.access&&q.source.locator&&q.curriculum.page&&q.sourceChecked);assert.equal(q.why,q.rationales[q.correct]);}
 const integrated=C.cmcpBlocks(B.questions,98,()=>.5,true);
 assert.equal(integrated.length,4);assert.ok(integrated.every(g=>g.length===5));assert.equal(new Set(integrated.flat().map(q=>q.id)).size,20);
 assert.equal(C.cmcpSeconds(10),420);
 console.log('PASS: 2 integrated five-item cases with individual bibliography');
}

{
 const batch13=active.filter(q=>Number(q.id.slice(2))>=186);
 assert.equal(batch13.length,10);
 for(const id of ['NS-CMCP-05','TLS-CMCP-05']){const g=batch13.filter(q=>q.caseId===id);assert.equal(g.length,5);assert.equal(new Set(g.map(q=>q.section)).size,1);assert.ok(new Set(g.map(q=>q.skill)).size>=2);}
 for(const q of batch13){assert.ok(q.source.access&&q.source.locator&&q.curriculum.page&&q.sourceChecked);assert.equal(q.why,q.rationales[q.correct]);assert.equal(q.others,q.rationales.filter((_,i)=>i!==q.correct).join(' '));}
 const integrated=C.cmcpBlocks(B.questions,108,()=>.5,true);assert.equal(integrated.length,4);assert.ok(integrated.every(g=>g.length===5));assert.equal(new Set(integrated.flat().map(q=>q.id)).size,20);assert.equal(C.cmcpSeconds(20),840);
 console.log('PASS: four integrated cases, 108 active, 56 clinical references');
}

{
 const q=active.slice(0,2),started=1000,session={id:'exam-test-1',cmcp:false,q,i:1,orders:Object.fromEntries(q.map(x=>[x.id,[2,0,3,1]])),answers:{[q[0].id]:{choice:2,confidence:'dudoso'}},started,deadline:started+q.length*90000};
 const raw=JSON.parse(JSON.stringify(C.snapshot(session))),restored=C.restoreExam(raw,B.questions,2000);
 assert.equal(restored.i,1);assert.equal(restored.deadline,session.deadline);assert.equal(restored.answers[q[0].id].choice,2);assert.equal(restored.orders[q[0].id].join(','),'2,0,3,1');
 assert.ok(C.restoreExam(raw,B.questions,session.deadline+1),'expired exam recoverable for finalization');
 assert.equal(C.restoreExam({...raw,ids:[q[0].id,q[0].id]},B.questions,2000),null);
 assert.equal(C.restoreExam({...raw,deadline:raw.deadline+1},B.questions,2000),null);
 assert.equal(C.restoreExam({...raw,orders:{...raw.orders,[q[0].id]:[0,0,2,3]}},B.questions,2000),null);
 assert.equal(C.restoreExam(raw,B.questions.map(x=>x.id===q[0].id?{...x,prompt:'Changed'}:x),2000),null);
 const blocks=C.cmcpBlocks(B.questions,20,()=>.5,true),qs=blocks.flat(),cm={...session,cmcp:true,q:qs,blocks,block:2,i:0,deadline:started+qs.length*42000,orders:Object.fromEntries(qs.map(x=>[x.id,[0,1,2,3]])),answers:{[qs[0].id]:{choice:1,confidence:'dudoso'}}};
 const saved=JSON.parse(JSON.stringify(C.snapshot(cm))),re=C.restoreExam(saved,B.questions,2000);assert.equal(re.block,2);assert.equal(re.blocks.length,4);assert.equal(re.answers[qs[0].id].confidence,'dudoso');assert.equal(C.restoreExam({...saved,block:10},B.questions,2000),null);
 const m=C.learningSignals(B.questions,{},1000);assert.equal(m.accuracy,null);assert.equal(m.seen,0);assert.equal(m.errors.length,0);
 const hist={[q[0].id]:C.update(null,false,'seguro',1000),[q[1].id]:C.update(null,true,'dudoso',1000)};const m2=C.learningSignals(B.questions,hist,1000);assert.equal(m2.accuracy,50);assert.equal(m2.errors[0].id,q[0].id);assert.equal(m2.due,1);
 const audit=C.auditBank(B.questions);assert.equal(audit.active,108);assert.equal(audit.urls,56);assert.equal(audit.missingCurriculum,68);assert.equal(audit.missingDate,68);assert.equal(audit.duplicateStems,0);assert.equal(audit.missingSource,48);
 const txt=C.bibliographyText(B.questions);assert.ok(txt.includes('PB195')&&txt.includes('Localizador:')&&!txt.includes('PB001 ·'));assert.equal(txt.split('\n\n').length,108);
 console.log('PASS: exam snapshots, validation, real learning signals and bibliography');
}

 // Guided study: no invented mastery, priority for due items, unseen-only coverage.
{
 const now=1700000000000,empty=C.studyPlan(active,{},now);
 assert.equal(empty.mode,'nuevo');assert.ok(empty.count>0&&empty.count<=5);
 const fresh=C.select(active,empty.mode,empty.section,empty.count,{},now,()=>.5);
 assert.equal(fresh.length,empty.count);assert.ok(fresh.every(q=>q.section===empty.section));
 const known=Object.fromEntries(fresh.map(q=>[q.id,C.update(null,true,'seguro',now)]));
 assert.ok(C.select(active,'nuevo',empty.section,50,known,now).every(q=>!known[q.id]));
 const wrong=active[0],gap=active[1],hist={[wrong.id]:C.update(null,false,'seguro',now),[gap.id]:C.update(null,true,'no_se',now)};
 const plan=C.studyPlan(active,hist,now);assert.equal(plan.mode,'repaso');assert.equal(plan.count,2);assert.equal(plan.section,'all');
 assert.equal(C.select(active,plan.mode,plan.section,plan.count,hist,now,()=>.5)[0].id,wrong.id);
 const covered=Object.fromEntries(active.map(q=>[q.id,C.update(null,true,'seguro',now)]));
 const maintenance=C.studyPlan(active,covered,now);assert.equal(maintenance.mode,'board');assert.equal(maintenance.count,5);
 assert.equal(C.studyPlan([],{},now).count,0);
 console.log('PASS Board guided study: due priorities, unseen-only selection, maintenance, empty bank');
}

'use strict';
(function(root){
const version='1.0';
const tools={inspect:'Inspección',measure:'Signos vitales / instrumental',listen:'Estetoscopio',palp:'Palpación',perc:'Percusión',neuro:'Exploración neurológica',light:'Linterna clínica',reflex:'Martillo de reflejos',oto:'Otoscopio',fundus:'Oftalmoscopio',ob:'Instrumental obstétrico',cognitive:'Entrevista cognitiva'};
const zoneList=[
['general','Aspecto general',50,9],['head','Cabeza y cara',50,17],['eyes','Ojos y pupilas',44,20],['ear','Oído',62,20],['neck','Cuello',50,30],['arm','Brazo / manguito',25,42],['arms','Extremidades superiores',20,58],['legs','Extremidades inferiores',61,85],['knee','Rodillas',43,80],['wrist','Pulsos periféricos',79,64],['mouth','Mucosas y boca',50,24],['aortic','2.º EIC derecho paraesternal',44,37],['pulmonary','2.º EIC izquierdo paraesternal',56,37],['erb','3.er EIC izquierdo paraesternal',56,42],['tricuspid','Borde esternal inferior izquierdo',53,49],['mitral','5.º EIC izquierdo medioclavicular',65,51],['lungR','Campo pulmonar superior derecho',29,37],['lungL','Campo pulmonar superior izquierdo',71,37],['baseR','Campo medio/basal derecho',29,51],['baseL','Campo medio/basal izquierdo',71,51],['costR','Uniones costocondrales derechas',41,44],['costL','Uniones costocondrales izquierdas',59,44],['ruq','Hipocondrio derecho',37,58],['luq','Hipocondrio izquierdo',63,58],['rlq','Fosa ilíaca derecha',37,69],['llq','Fosa ilíaca izquierda',63,69],['epi','Epigastrio',50,56],['hypo','Hipogastrio',50,72],['umb','Región umbilical',50,64],['skin','Pliegue cutáneo abdominal',40,64],['pelvis','Valoración íntima verbalizada',50,79],['uterus','Útero grávido',50,66],['fetal','Área de evaluación fetal',61,63],['system','Exploración sistémica',50,46]];
const zones=Object.fromEntries(zoneList.map(([id,label,x,y])=>[id,{id,label,x,y}]));
const standard={vitals:['measure',['arm']],general:['inspect',['general']],heart:['listen',['aortic','pulmonary','erb','tricuspid','mitral']],lung:['listen',['lungR','lungL','baseR','baseL']],palp:['palp',['costR','costL']],percussion:['perc',['lungR','lungL']],pulses:['palp',['wrist']],abd:['palp',['ruq','luq','rlq','llq']],pelvic:['ob',['pelvis']],ausc:['listen',['ruq','luq','rlq','llq']],perc:['perc',['ruq','luq','rlq','llq']],cranial:['neuro',['head','eyes']],motor:['neuro',['arms','legs']],nihss:['neuro',['system']],hydr:['inspect',['mouth','skin']],fetalexam:['ob',['fetal']],earExam:['oto',['ear']],eye:['light',['eyes']],meningeal:['neuro',['neck']],rovsing:['palp',['llq']],attention:['cognitive',['head']],systemexam:['inspect',['system']]};
const overrides={
go01:{abd:['palp',['hypo','rlq']],pelvic:['ob',['pelvis']]},
go02:{cranial:['reflex',['knee']],abd:['palp',['uterus','epi']],heart:['listen',['aortic','baseR','baseL']]},
go03:{abd:['palp',['hypo','llq']]},
tx01:{heart:['listen',['aortic','mitral']],percussion:['perc',['lungR','lungL']]},
tx03:{heart:['listen',['aortic','mitral']]},
ab01:{palp:['palp',['llq','rlq']]},
ab02:{palp:['palp',['luq','ruq']]},
ab03:{palp:['palp',['ruq','rlq']],rovsing:['palp',['llq']]},
ne03:{eye:['fundus',['eyes']]},
pe01:{abd:['palp',['umb']]},
pe02:{heart:['listen',['aortic','mitral']]}
};
const audioAssets=[
{id:'h1',file:'clinical-01.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/2/27/Heartsounds.ogg',source:'https://commons.wikimedia.org/wiki/File:Heartsounds.ogg',sha1:'a3480d3f13d1a4deda4b81faf25cc508a24aef20',title:'Ruidos cardíacos sin soplo evidente · referencia',options:['Ruidos cardíacos rítmicos sin ruido agregado evidente','Soplo diastólico prominente','Frote pericárdico']},
{id:'l1',file:'clinical-02.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/4/47/Wheeze2O.ogg',source:'https://commons.wikimedia.org/wiki/File:Wheeze2O.ogg',title:'Sibilancias · referencia',options:['Sibilancias','Estertores discontinuos','Ruido cardíaco normal']},
{id:'l2',file:'clinical-03.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/c/c7/Crackles_pneumoniaO.ogg',source:'https://commons.wikimedia.org/wiki/File:Crackles_pneumoniaO.ogg',sha1:'8dc580a126debfc75a902d57d16da1da4026efe9',title:'Estertores en neumonía · referencia',options:['Estertores','Sibilancias predominantes','Silencio respiratorio completo']}
].map(a=>({...a,author:'James Heilman, MD',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/'}));
function config(c){return c.exam.map(a=>{const spec=overrides[c.id]?.[a[0]]||standard[a[0]];if(!spec)throw Error('Missing examination mapping '+c.id+':'+a[0]);return {key:a[0],title:a[1],tool:spec[0],zones:spec[1].slice()}})}
function regionList(c){const ids=new Set(config(c).flatMap(a=>a.zones));if(c.module==='Tórax'||c.id==='pe02')for(const z of ['aortic','pulmonary','erb','tricuspid','mitral','lungR','lungL','baseR','baseL','costR','costL'])ids.add(z);if(c.module==='Abdomen'||c.module==='Gineco-obstetricia')for(const z of ['ruq','luq','rlq','llq','epi','hypo','umb'])ids.add(z);for(const z of ['head','arm','wrist'])ids.add(z);return zoneList.filter(z=>ids.has(z[0])).map(z=>zones[z[0]])}
function choices(c,tool,zone){return config(c).filter(a=>a.tool===tool&&a.zones.includes(zone))}
function create(){return {tool:'inspect',zone:null,visits:[],last:null,answers:{},audioOff:[],offered:[]}}
function audioFor(c,key,zone,stage){let id;if(c.id==='tx02'&&key==='heart')id='h1';if(c.id==='tx03'&&key==='heart'&&stage==='initial')id='h1';if(c.id==='tx01'&&key==='lung'&&stage==='initial')id='l1';if(c.id==='pe02'&&key==='lung'&&zone==='baseR')id='l2';return audioAssets.find(a=>a.id===id)||null}
function complete(c,visits,key){const a=config(c).find(x=>x.key===key);return !!a&&a.zones.every(z=>visits.some(v=>v.key===key&&v.zone===z&&v.valid))}
function perform(c,s,tool,zone,key,at,stage,prepared){const match=choices(c,tool,zone).find(a=>a.key===key);const blocked=match&&key==='pelvic'&&(c.id==='go01'||!prepared);const valid=!!match&&!blocked;const v={key:key||'',tool,zone,at,valid,blocked:!!blocked,stage:stage||'static'};const visits=[...s.visits,v];const was=complete(c,s.visits,key),done=valid&&complete(c,visits,key);const audio=valid?audioFor(c,key,zone,stage):null;const offered=audio&&!s.offered.includes(audio.id)?[...s.offered,audio.id]:s.offered;return {...s,visits,last:{...v,complete:done,newCredit:done&&!was,audio:audio?.id||null},offered}}
function summary(c,s){return config(c).map(a=>({...a,visited:a.zones.filter(z=>s.visits.some(v=>v.key===a.key&&v.zone===z&&v.valid)),done:complete(c,s.visits,a.key)}))}
function score(report,s){const wrong=s.offered.filter(id=>!s.audioOff.includes(id)&&s.answers[id]!==undefined&&s.answers[id]!=='0');if(!wrong.length)return report;const errors=[...report.errors,...wrong.map(id=>({key:'touchAudio',points:3,critical:false,reason:'Interpretación incorrecta del audio de referencia: '+audioAssets.find(a=>a.id===id).title}))],deductions=report.deductions+wrong.length*3;return {...report,total:Math.max(0,Math.min(report.cap,Math.round((report.base-deductions)*10)/10)),deductions,errors}}
const api={version,tools,zones,config,regionList,choices,create,perform,complete,summary,audioAssets,audioFor,score};if(typeof module==='object'&&module.exports)module.exports=api;else root.ECOETouch=api;
})(typeof globalThis==='object'?globalThis:this);

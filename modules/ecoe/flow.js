'use strict';
(function(root){
const phases=['Recepción','Anamnesis','Exploración','Estudios','Razonamiento','Conducta'];
const hints=['Preséntate, explica tu función y comprueba si hay una urgencia.','Caracteriza el síntoma principal, síntomas asociados, antecedentes, fármacos y alergias.','Explica la exploración, pide consentimiento y verbaliza higiene. Explora sistemáticamente sin retrasar la atención urgente.','Solicita pruebas que respondan a una pregunta clínica. No demores intervenciones urgentes por estudios innecesarios.','Sintetiza, jerarquiza, interpreta los hallazgos y fundamenta tus hipótesis.','Prioriza seguridad, tratamiento, reevaluación y destino del paciente.'];
function groups(c,common,p){
if(p===0)return [['Profesionalismo',common.slice(0,2)]];
if(p===1)return [['Padecimiento actual',c.history.slice(0,2)],['Otros datos',c.history.slice(2).filter(a=>a[0]!=='meds')],['Antecedentes y tratamiento',c.history.filter(a=>a[0]==='meds')]].filter(g=>g[1].length);
if(p===2)return [['Preparación',common.slice(2,4)],['Maniobras',c.exam]];
if(p===3)return [['Estudios disponibles',c.tests]];
if(p===5)return [['Conducta clínica',c.decisions]];
return []}
const locations={vitals:[82,22],general:[50,13],heart:[53,35],lung:[44,35],percussion:[59,40],abd:[50,52],pelvic:[50,65],ausc:[42,48],perc:[58,49],palp:[51,57],cranial:[50,18],motor:[65,58],nihss:[35,24],hydr:[48,28]};
const photoPoints={go01:{vitals:[82,30],general:[40,18],abd:[50,65],pelvic:[61,69]},tx01:{vitals:[82,30],general:[40,18],heart:[52,40],lung:[41,40],percussion:[62,54]},ab01:{vitals:[82,30],general:[43,18],ausc:[40,54],perc:[59,54],palp:[48,69]},ab02:{vitals:[82,30],general:[53,19],ausc:[46,52],perc:[58,55],palp:[49,68]},ne01:{vitals:[82,30],general:[34,15],cranial:[46,25],motor:[34,63],nihss:[69,45]},pe01:{vitals:[82,25],general:[60,30],hydr:[66,48],abd:[60,70]}};function regions(c){const p=photoPoints[c.id]||locations;return c.exam.filter(a=>p[a[0]]).map(a=>({action:a,x:p[a[0]][0],y:p[a[0]][1]}))}
function immediate(c){return c.decisions.filter(a=>['urgent','resus','broncho','reperf','swallow','support','ors','delay','asp','sedate','mtx','abx','feeding','review','return','source','laxative'].includes(a[0]))}
function canPause(mode){return mode==='practice'}
function canGuide(mode){return mode==='practice'}
function remaining(deadline,now,pausedAt){return Math.max(0,Math.ceil((deadline-(pausedAt??now))/1000))}
function moduleGroups(cases){const groups=new Map();for(const c of cases){if(!groups.has(c.module))groups.set(c.module,[]);groups.get(c.module).push(c)}return [...groups.values()]}
function circuitCases(cases,random=Math.random){return moduleGroups(cases).map(g=>g[Math.min(g.length-1,Math.max(0,Math.floor(random()*g.length)))])}
function scenePath(c){return c.scene||'scenes/'+c.id+'.svg'}
const api={phases,hints,groups,regions,immediate,canPause,canGuide,remaining,moduleGroups,circuitCases,scenePath};if(typeof module==='object'&&module.exports)module.exports=api;else root.ECOEFlow=api;
})(typeof globalThis==='object'?globalThis:this);
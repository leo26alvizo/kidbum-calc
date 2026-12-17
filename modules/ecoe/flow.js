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
const photoPoints={go01:{vitals:[82,30],general:[40,18],abd:[50,65],pelvic:[61,69]},tx01:{vitals:[82,30],general:[40,18],heart:[52,40],lung:[41,40],percussion:[62,54]},ab01:{vitals:[82,30],general:[43,18],ausc:[40,54],perc:[59,54],palp:[48,69]},ne01:{vitals:[82,30],general:[34,15],cranial:[46,25],motor:[34,63],nihss:[69,45]},pe01:{vitals:[82,25],general:[60,30],hydr:[66,48],abd:[60,70]}};Object.assign(photoPoints,{go03:{vitals:[89,29],general:[52,17],abd:[49,68],pelvic:[54,78]},go02:{vitals:[83,26],general:[40,17],cranial:[53,25],abd:[48,65],heart:[48,42],fetalexam:[58,68]},tx03:{vitals:[34,24],general:[49,18],heart:[54,49],lung:[40,44],palp:[49,51],pulses:[55,58]},tx02:{vitals:[88,31],general:[52,18],heart:[55,48],lung:[44,43],palp:[50,51],percussion:[60,47]},ab03:{vitals:[82,30],general:[53,19],ausc:[46,52],perc:[58,55],palp:[49,68]},ab02:{vitals:[83,25],general:[42,17],ausc:[47,53],perc:[58,55],palp:[43,62]},ne04:{vitals:[89,31],general:[52,18],attention:[51,19],cranial:[55,25],motor:[49,78],systemexam:[50,45]},ne03:{vitals:[91,27],general:[52,14],cranial:[57,22],eye:[48,24],motor:[47,73],meningeal:[51,35]},ne02:{vitals:[82,25],general:[42,15],cranial:[51,23],motor:[52,66],earExam:[63,25],eye:[45,19]},pe02:{vitals:[84,25],general:[69,34],lung:[67,54],heart:[73,47],hydr:[66,39]}});function regions(c){const p=photoPoints[c.id]||locations;return c.exam.filter(a=>p[a[0]]).map(a=>({action:a,x:p[a[0]][0],y:p[a[0]][1]}))}
function immediate(c){return c.decisions}
function moduleGroups(cases){const m=new Map();for(const c of cases){if(!m.has(c.module))m.set(c.module,[]);m.get(c.module).push(c)}return [...m.values()]}
const STATIONS=Object.freeze(['Gineco-obstetricia','Tórax','Abdomen','Neurología','Pediatría']);
function circuit(cases,random=Math.random){return STATIONS.map(name=>{const group=cases.filter(c=>c.module===name);if(!group.length)throw Error('Falta un caso en la estación '+name);return group[Math.min(group.length-1,Math.max(0,Math.floor(random()*group.length)))]})}
function canPause(mode){return mode==='practice'}
function canGuide(mode){return mode==='practice'}
function remaining(deadline,now,pausedAt){return Math.max(0,Math.ceil((deadline-(pausedAt??now))/1000))}
// Actual source dimensions, not interpolated or advertised resolution.
const PHOTO_SIZES=Object.freeze({"go01":[768,468],"go02":[768,512],"go03":[1536,1024],"tx01":[768,468],"tx02":[1536,1024],"tx03":[1536,1152],"ab01":[768,468],"ab02":[768,512],"ab03":[1536,1152],"ne01":[768,468],"ne02":[768,512],"ne03":[1536,1152],"ne04":[1536,1024],"pe01":[768,468],"pe02":[768,512]});
function photoSize(id){const size=PHOTO_SIZES[id];if(!size)throw Error('Missing photo dimensions: '+id);return size.slice()}
function photoDisplayWidth(id,dpr=1){return Math.floor(photoSize(id)[0]/Math.max(1,Math.min(2,Number(dpr)||1)))}
const api={phases,hints,groups,regions,immediate,canPause,canGuide,remaining,moduleGroups,circuit,photoSize,photoDisplayWidth};if(typeof module==='object'&&module.exports)module.exports=api;else root.ECOEFlow=api;
})(typeof globalThis==='object'?globalThis:this);
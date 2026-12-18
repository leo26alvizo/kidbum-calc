'use strict';
(function(root){
const version='2.2';
const groups={
'Laboratorio':{cbc:'Biometría hemática',crp:'Proteína C reactiva',chem:'Química sanguínea, electrolitos y función renal',liver:'Perfil hepático y lipasa',coag:'Coagulación',blood:'Grupo, Rh y pruebas de compatibilidad',urine:'Examen general de orina',protein:'Relación proteína/creatinina urinaria',preg:'β-hCG sérica cuantitativa',glucose:'Glucemia capilar',troponin:'Troponina cardíaca de alta sensibilidad',gas:'Gasometría arterial',dimer:'Dímero D',thyroid:'TSH y T4 libre',hormones:'FSH y LH',stool:'Coprocultivo'},
'Imagen':{xray:'Radiografía de tórax',usabd:'Ultrasonido abdominal dirigido',uspel:'Ultrasonido pélvico según anatomía y situación clínica',cthead:'TC craneal simple',cta:'Angio-TC cerebral y cervical',ctabd:'TC abdominopélvica con contraste',ctchest:'TC de tórax',mri:'Resonancia magnética cerebral',pet:'PET cerebral',ctpa:'Angio-TC pulmonar',doppler:'Ultrasonido Doppler venoso de extremidades'},
'Cardiopulmonar':{ecg:'ECG de 12 derivaciones',echo:'Ecocardiograma transtorácico',pef:'Flujo espiratorio máximo',stress:'Prueba de esfuerzo cardíaca',angiography:'Coronariografía invasiva',spirometry:'Espirometría pre y posbroncodilatador',holter:'Holter electrocardiográfico de 24 horas'},
'Neurología':{eeg:'Electroencefalograma',emg:'Electromiografía',lp:'Punción lumbar'},
'Obstetricia':{ctg:'Cardiotocografía',cytology:'Citología cervical'},
'Endoscopia':{colon:'Colonoscopia'},'Microbiología':{urineculture:'Urocultivo',bloodculture:'Hemocultivos'},'Obstetricia':{ctg:'Cardiotocografía',cytology:'Citología cervical',fetalus:'Ultrasonido obstétrico y Doppler fetal'},'Oftalmología':{fundus:'Retinografía / fondo de ojo'}};
const catalog=Object.entries(groups).flatMap(([group,items])=>Object.entries(items).map(([id,title])=>({id,title,group})));
const byId=id=>catalog.find(a=>a.id===id);
const P=(required,optional,map,plan,reason)=>({required:required.split(' ').filter(Boolean),optional:optional.split(' ').filter(Boolean),map:Object.fromEntries(Object.entries(map).map(([k,v])=>[k,v.split(' ')])),plan:plan.split(' ').filter(Boolean),reason});
const policies={
go01:P('preg cbc blood uspel','chem coag glucose ecg gas liver',{preg:'preg',cbc:'cbc blood',us:'uspel'},'','Priorizar reanimación, hemorragia interna y control del foco; estudios sin retrasar atención.'),
go02:P('protein cbc chem liver ctg','coag blood urine glucose uspel ecg cthead mri fetalus',{urine:'protein',cbc:'cbc chem liver',ctg:'ctg'},'','Hipertensión grave: evaluación maternofetal y disfunción orgánica sin demorar estabilización.'),
go03:P('preg uspel cbc blood chem liver','urine coag',{preg:'preg',us:'uspel',cbc:'cbc blood',renal:'chem liver'},'','Confirmar localización, estabilidad y elegibilidad terapéutica.'),
tx01:P('','pef ecg chem glucose cbc',{pef:'pef'},'study_plan','Asma: radiografía y gasometría no rutinarias; reconsiderar ante deterioro o sospecha alternativa.'),
tx02:P('ecg','troponin',{ecg:'ecg'},'riskplan','Dolor torácico de bajo riesgo tras valoración; ECG y estratificación. Biomarcadores si persiste sospecha.'),
tx03:P('ecg','troponin cbc chem coag xray echo angiography glucose blood',{ecg:'ecg',troponin:'troponin',cbc:'cbc chem coag'},'','ECG y reperfusión urgente; estudios complementarios sin demorar manejo.'),
ab01:P('cbc crp urine usabd','chem ctabd coag blood',{cbc:'cbc crp',urine:'urine',image:'usabd'},'','Apendicitis: laboratorio e imagen dirigida según riesgo y disponibilidad.'),
ab02:P('cbc crp liver usabd','chem coag blood urine ctabd ecg troponin',{cbc:'cbc crp',liver:'liver',image:'usabd'},'','Evaluación hepatobiliar; ECG y troponina defendibles si existe duda cardíaca.'),
ab03:P('cbc crp chem urine ctabd','usabd coag blood gas glucose',{cbc:'cbc crp',chem:'chem',urine:'urine',image:'ctabd'},'','Apendicitis complicada: valoración quirúrgica y control del foco sin demoras.'),
ne01:P('glucose cthead cta cbc coag ecg','chem troponin mri echo xray',{glucose:'glucose',ct:'cthead',cta:'cta',cbc:'cbc coag ecg'},'','Déficit focal súbito: neuroimagen y glucosa urgentes; otras pruebas no retrasan reperfusión.'),
ne02:P('','glucose',{glucose:'glucose'},'imaging','Parálisis facial periférica típica: no requiere imagen ni analítica rutinarias.'),
ne03:P('','',{},'imaging labs','Migraña típica recurrente sin alarmas, cambios ni alteración neurológica: no requiere neuroimagen ni analítica rutinarias.'),
ne04:P('glucose chem cbc ecg','liver urine cthead thyroid xray',{glucose:'glucose',chem:'chem',cbc:'cbc',ecg:'ecg'},'imaging','Delirium: causas reversibles, fármacos y alteraciones metabólicas; individualizar imagen.'),
pe01:P('','glucose',{glucose:'glucose'},'clinical','Diarrea acuosa sin complicaciones: rehidratación y reevaluación; evitar pruebas rutinarias.'),
pe02:P('','xray cbc crp',{image:'xray',cbc:'cbc'},'clinical','Neumonía pediátrica: pruebas selectivas según gravedad, ingreso, duda o complicación.')};
const plans={study_plan:'Registrar plan selectivo de estudios según respuesta',riskplan:'Registrar decisión sobre vía de riesgo y biomarcadores',imaging:'Registrar decisión de diferir neuroimagen rutinaria',labs:'Registrar decisión de diferir analítica y punción lumbar rutinarias',clinical:'Reevaluar clínicamente y decidir necesidad de estudios'};
function policy(c){const p=policies[c.id];if(!p)throw Error('Missing lab policy '+c.id);return p}
function applicable(c,id){if(['ctg','fetalus'].includes(id))return c.id==='go02';if(id==='preg')return c.id.startsWith('go');if(id==='cytology')return c.id.startsWith('go')||c.id==='ne02';if(['pef','spirometry'].includes(id)&&c.id.startsWith('pe'))return false;return true}
const risk=new Set(['lp','colon','stress','pet']);
function classify(c,id,stage){const p=policy(c);if(c.id==='tx03'&&id==='stress')return {kind:'critical',points:15,reason:'Prueba de esfuerzo contraindicada durante síndrome coronario agudo.'};if(c.id==='go01'&&['colon','stress','cthead','cta','ctabd','ctchest','mri','pet','ctpa'].includes(id))return {kind:'critical',points:15,reason:'Traslado o procedimiento puede retrasar control de hemorragia en paciente inestable.'};if(!applicable(c,id))return {kind:'inapplicable',points:3,reason:'No corresponde a anatomía, edad o situación gestacional del personaje.'};if(p.required.includes(id))return {kind:'required',points:0,reason:'Prioritario en este libreto.'};if(p.optional.includes(id))return {kind:'optional',points:0,reason:'Clínicamente defendible según juicio y contexto; no obligatorio.'};if(c.id==='tx01'&&['gas','xray'].includes(id)&&['decline','adverse'].includes(stage))return {kind:'conditional',points:0,reason:'El deterioro simulado justifica reconsiderarlo.'};if(c.id==='tx01'&&id==='spirometry'&&stage==='supported')return {kind:'conditional',points:0,reason:'Espirometría diferida a la estabilización; no se realiza durante la crisis aguda.'};return {kind:'unnecessary',points:risk.has(id)||['ctchest','cta','ctabd','mri','ctpa','angiography'].includes(id)?5:3,reason:p.reason}}
function menu(c){policy(c);return [...catalog.map(a=>['lab:'+a.id,a.title,'']),...Object.entries(plans).map(([k,v])=>[k,v,c.id==='pe02'&&k==='clinical'?'SpO₂ 94% persistente en reevaluación simulada.':'Decisión registrada.'])]}
const normal={
cbc:'Hemoglobina|14.0|g/dL;Leucocitos|7400|/µL;Plaquetas|250000|/µL',crp:'PCR|3|mg/L',blood:'Grupo/Rh|O positivo|;Prueba cruzada|Compatible|',troponin:'hs-cTnI|<3|ng/L',gas:'pH|7.40|;PaCO₂|40|mmHg;PaO₂|92|mmHg;HCO₃⁻|24|mmol/L;Lactato|1.0|mmol/L',dimer:'Dímero D|320|ng/mL FEU',pef:'PEF|420|L/min',chem:'Glucosa|96|mg/dL;Creatinina|0.88|mg/dL;Sodio|139|mmol/L;Potasio|4.0|mmol/L',liver:'AST|24|U/L;ALT|22|U/L;Bilirrubina total|0.7|mg/dL;Lipasa|33|U/L',coag:'INR|1.0|;TTPa|29|s',protein:'Proteína/creatinina|0.10|mg/mg',glucose:'Glucosa|96|mg/dL',thyroid:'TSH|2.1|mUI/L;T4 libre|1.2|ng/dL',urine:'Nitritos|Negativo|;Leucocitos|0–2|/campo;Eritrocitos|0–2|/campo'};
const values={
go01:{dimer:'Dímero D|1250|ng/mL FEU',cbc:'Hemoglobina|9.1|g/dL;Leucocitos|11200|/µL;Plaquetas|232000|/µL',preg:'β-hCG|3200|UI/L',blood:'Grupo/Rh|O negativo|;Compatibilidad|Reserva solicitada|'},
go02:{blood:'Grupo/Rh|A positivo|;Compatibilidad|Compatible|',dimer:'Dímero D|1980|ng/mL FEU',cbc:'Hemoglobina|12.1|g/dL;Leucocitos|10500|/µL;Plaquetas|92000|/µL',chem:'Creatinina|1.2|mg/dL;Sodio|137|mmol/L;Potasio|4.1|mmol/L',liver:'AST|92|U/L;ALT|78|U/L;Bilirrubina total|0.9|mg/dL;Lipasa|35|U/L',protein:'Proteína/creatinina|0.65|mg/mg'},
go03:{dimer:'Dímero D|890|ng/mL FEU',cbc:'Hemoglobina|12.5|g/dL;Leucocitos|7600|/µL;Plaquetas|245000|/µL',preg:'β-hCG|2100|UI/L',blood:'Grupo/Rh|O positivo|',chem:'Creatinina|0.72|mg/dL;Sodio|138|mmol/L;Potasio|4.0|mmol/L',liver:'AST|21|U/L;ALT|19|U/L'},
tx01:{pef:'PEF|190|L/min;PEF|38|% del predicho'},tx02:{troponin:'hs-cTnI|5|ng/L'},tx03:{cbc:'Hemoglobina|15.1|g/dL;Plaquetas|248000|/µL',chem:'Creatinina|0.95|mg/dL;Potasio|4.2|mmol/L',coag:'INR|1.0|',troponin:'hs-cTnI inicial|12|ng/L'},
ab01:{cbc:'Leucocitos|15200|/µL;Neutrófilos|86|%',crp:'PCR|38|mg/L'},ab02:{cbc:'Leucocitos|16100|/µL;Neutrófilos|88|%',crp:'PCR|72|mg/L',liver:'Bilirrubina total|0.9|mg/dL;FA|115|U/L;AST|42|U/L;Lipasa|32|U/L'},ab03:{cbc:'Leucocitos|18600|/µL;Neutrófilos|89|%',crp:'PCR|112|mg/L',chem:'Creatinina|0.9|mg/dL;Sodio|136|mmol/L;Potasio|3.8|mmol/L'},
ne01:{glucose:'Glucosa|108|mg/dL',cbc:'Plaquetas|215000|/µL',coag:'INR|1.0|'},ne02:{glucose:'Glucosa|94|mg/dL'},ne04:{glucose:'Glucosa|104|mg/dL',chem:'Sodio|149|mmol/L;Potasio|4.1|mmol/L;Glucosa|106|mg/dL;Urea|64|mg/dL;Creatinina|1.4|mg/dL',cbc:'Hemoglobina|15.4|g/dL;Leucocitos|8600|/µL;Plaquetas|236000|/µL'},
pe01:{cbc:'Hemoglobina|12.5|g/dL;Leucocitos|8800|/µL;Plaquetas|290000|/µL',chem:'Glucosa|88|mg/dL;Creatinina|0.32|mg/dL;Sodio|138|mmol/L;Potasio|3.8|mmol/L',glucose:'Glucosa|88|mg/dL'},pe02:{cbc:'Hemoglobina|12.2|g/dL;Leucocitos|13800|/µL;Plaquetas|315000|/µL',crp:'PCR|36|mg/L',chem:'Glucosa|91|mg/dL;Creatinina|0.40|mg/dL;Sodio|138|mmol/L;Potasio|4.1|mmol/L'}};
const reports={
go01:{uspel:'Líquido libre abundante, masa anexial derecha; sin gestación intrauterina identificable.',usabd:'Líquido libre intraperitoneal.',ecg:'Taquicardia sinusal en el escenario.'},
go02:{ctg:'Frecuencia basal 145/min, variabilidad moderada, sin desaceleraciones recurrentes en registro simulado.',uspel:'Gestación intrauterina de 35 semanas; sin biometría adicional simulada.',preg:'Embarazo ya documentado; no se simula cifra a las 35 semanas.'},
go03:{uspel:'Corte anexial de referencia. Datos simulados complementarios: cavidad uterina sin saco, masa izquierda 24 mm separada del ovario, saco vitelino en otras vistas, sin actividad cardíaca embrionaria visible ni líquido libre significativo.'},
tx01:{pef:'38% del predicho si se obtiene sin comprometer atención.',xray:'Sin consolidación focal ni neumotórax en informe simulado.',ecg:'Taquicardia sinusal.'},
tx02:{echo:'Sin alteración estructural relevante en informe simulado.'},
tx03:{echo:'Hipocinesia anterior en informe simulado; no se simula reperfusión.',xray:'Sin edema pulmonar manifiesto en informe inicial.',troponin:'Primera muestra aproximadamente una hora tras inicio; límite superior del ensayo ficticio 34 ng/L.'},
ab01:{usabd:'Corte apendicular. Datos simulados complementarios: estructura de 9 mm no compresible, sin colección.',ctabd:'Apéndice aumentado de calibre con inflamación periapendicular, sin colección.'},
ab02:{usabd:'Corte hepatobiliar. Datos complementarios simulados: pared de 5 mm, Murphy ecográfico positivo, colédoco sin dilatación.'},
ab03:{ctabd:'Corte de referencia. Datos simulados complementarios: apéndice 13 mm, apendicolito, discontinuidad focal, gas extraluminal y líquido periapendicular; sin absceso organizado.',usabd:'Inflamación de fosa ilíaca derecha; extensión no caracterizada.'},
ne01:{cthead:'Sin hemorragia intracraneal visible en informe simulado; sin serie congruente por edad.',cta:'Oclusión proximal de ACM izquierda.',mri:'Restricción a la difusión en territorio frontoinsular izquierdo de ACM, sin transformación hemorrágica en el informe simulado.',ecg:'Extracto de dos derivaciones; no constituye ECG completo.'},
ne02:{cthead:'Cortes de referencia disponibles; sin lesión aguda evidente en informe simulado.',mri:'Sin lesión central aguda descrita; no se aporta serie de RM.'},ne03:{cthead:'Cortes de referencia disponibles; sin hallazgo estructural agudo en informe simulado.',mri:'Sin lesión estructural explicativa en informe simulado; no se aporta serie de RM.'},ne04:{cthead:'Sin hemorragia ni efecto de masa en informe simulado; sin serie congruente por edad.',chem:'Creatinina basal documentada 0.9 mg/dL.'},
pe01:{xray:'Sin consolidación focal en informe simulado.',usabd:'Sin colección ni dilatación intestinal en informe simulado.'},pe02:{xray:'Radiografía pediátrica de referencia disponible.'},tx01:{spirometry:'Estudio diferido tras estabilización: VEF₁/CVF 0.64; VEF₁ 62% del predicho; incremento posbroncodilatador de 18% y 310 mL, compatible con obstrucción reversible.'},ne01:{holter:'Monitorización simulada de 24 horas: fibrilación auricular paroxística, carga estimada 8%; el ritmo ya se documenta en ECG inicial.'},go02:{fetalus:'Feto único vivo, biometría acorde a 35 semanas (percentil 45), líquido amniótico dentro de rango y Doppler umbilical sin alteración hemodinámica en el informe simulado.'}};
const assets={tx03:{ecg:'tx03:ecg'},tx02:{ecg:'tx02:ecg',xray:'ref:chest',usabd:'ref:liver'},go03:{uspel:'go03:us'},ab01:{usabd:'ab01:image',ctabd:'ref:ctabd-appendicitis'},ab02:{usabd:'ab02:image',ctabd:'ref:ctabd-cholecystitis'},ab03:{ctabd:'ab03:image'},ne01:{ecg:'ne01:cbc',mri:'ref:mri-stroke'},pe02:{xray:'pe02:image'},ne04:{ecg:'ne04:ecg'},ne03:{cthead:'ref:brain',ecg:'tx02:ecg',usabd:'ref:liver'},ne02:{cthead:'ref:brain',ecg:'tx02:ecg',usabd:'ref:liver'},tx01:{xray:'ref:chest'}};
const defaultAssets={xray:'ref:chest',usabd:'ref:liver',cthead:'ref:brain',ctabd:'ref:ctabd-normal',ctchest:'ref:ctchest-normal',mri:'ref:mri-normal',ecg:'ref:ecg-normal',echo:'ref:echo-normal',eeg:'ref:eeg-normal',ctg:'ref:ctg-trace',ctpa:'ref:ctpa-pe',doppler:'ref:doppler-dvt',spirometry:'ref:spirometry',fundus:'ref:fundus-normal'};
const noDefaultAssets=new Set(['tx03:echo','ab03:usabd']);
function rows(s){return s?s.split(';').map(x=>x.split('|')):[]}

// Authored fictional baseline values, not measurements from the photographed subjects.
// Supplemental values are deliberately sparse for acute physiology and use age-specific pediatric panels.
const baseline={
go01:{cbc:'Hemoglobina|9.1|g/dL;Hematocrito|27.5|%;VCM|89|fL',chem:'Glucosa|112|mg/dL;Creatinina|0.92|mg/dL;Sodio|138|mmol/L;Potasio|4.1|mmol/L',gas:'pH|7.32|;PaCO₂|31|mmHg;HCO₃⁻|16|mmol/L;Lactato|4.1|mmol/L',glucose:'Glucosa|112|mg/dL'},
go02:{cbc:'Hematocrito|36.4|%;VCM|90|fL',chem:'Glucosa|93|mg/dL',glucose:'Glucosa|93|mg/dL',coag:'INR|1.0|;TTPa|29|s',urine:'Proteínas|2+|;Nitritos|Negativo|;Leucocitos|0–2|/campo'},
go03:{cbc:'Hematocrito|37.5|%;VCM|89|fL',chem:'Glucosa|91|mg/dL',glucose:'Glucosa|91|mg/dL',liver:'Bilirrubina total|0.6|mg/dL;Lipasa|31|U/L'},
tx01:{cbc:'Hemoglobina|13.2|g/dL;Leucocitos|9800|/µL;Plaquetas|265000|/µL',chem:'Glucosa|108|mg/dL;Creatinina|0.76|mg/dL;Sodio|139|mmol/L;Potasio|3.6|mmol/L',glucose:'Glucosa|108|mg/dL'},
tx02:{cbc:'Hemoglobina|15.0|g/dL;Hematocrito|45|%;Leucocitos|7200|/µL;Plaquetas|248000|/µL;VCM|89|fL'},
tx03:{cbc:'Leucocitos|9400|/µL;Hematocrito|45|%;VCM|90|fL',chem:'Glucosa|118|mg/dL;Sodio|139|mmol/L',coag:'TTPa|29|s',glucose:'Glucosa|118|mg/dL'},
ab01:{cbc:'Hemoglobina|14.8|g/dL;Plaquetas|268000|/µL;Hematocrito|44|%;VCM|89|fL'},
ab02:{cbc:'Hemoglobina|14.5|g/dL;Plaquetas|276000|/µL;Hematocrito|43|%;VCM|91|fL'},
ab03:{cbc:'Hemoglobina|15.0|g/dL;Plaquetas|281000|/µL;Hematocrito|45|%;VCM|88|fL',chem:'Glucosa|112|mg/dL',glucose:'Glucosa|112|mg/dL'},
ne01:{cbc:'Hemoglobina|14.2|g/dL;Leucocitos|8100|/µL;Hematocrito|42|%;VCM|90|fL',chem:'Glucosa|108|mg/dL',coag:'TTPa|29|s'},
ne02:{cbc:'Hemoglobina|13.1|g/dL;Leucocitos|7300|/µL;Plaquetas|256000|/µL;Hematocrito|39|%;VCM|89|fL',chem:'Glucosa|94|mg/dL'},
ne03:{cbc:'Hemoglobina|15.0|g/dL;Leucocitos|6900|/µL;Plaquetas|249000|/µL;Hematocrito|45|%;VCM|90|fL'},
ne04:{cbc:'Hematocrito|46|%;VCM|91|fL',liver:'AST|24|U/L;ALT|21|U/L;Bilirrubina total|0.7|mg/dL;Lipasa|30|U/L'},
pe01:{cbc:'Hematocrito|37|%;VCM|78|fL',crp:'PCR|3|mg/L',liver:'AST|33|U/L;ALT|20|U/L;Bilirrubina total|0.5|mg/dL;Lipasa|25|U/L',coag:'INR|1.0|;TTPa|30|s',urine:'Nitritos|Negativo|;Leucocitos|0–2|/campo;Densidad|1.025|',protein:'Proteína/creatinina|0.18|mg/mg'},
pe02:{cbc:'Hematocrito|36|%;VCM|79|fL;Neutrófilos|76|%',glucose:'Glucosa|91|mg/dL',liver:'AST|31|U/L;ALT|19|U/L;Bilirrubina total|0.5|mg/dL;Lipasa|26|U/L',coag:'INR|1.0|;TTPa|30|s',urine:'Nitritos|Negativo|;Leucocitos|0–2|/campo;Eritrocitos|0–2|/campo',protein:'Proteína/creatinina|0.12|mg/mg'}
};
const mergePanels=(...panels)=>[...new Map(panels.flatMap(rows).map(row=>[row[0],row])).values()].map(row=>row.join('|')).join(';');
function panel(c,id){const explicit=values[c.id]?.[id],extra=baseline[c.id]?.[id];const base=(!c.id.startsWith('pe')&&!c.id.startsWith('go')||['blood','troponin','gas','dimer','pef'].includes(id))?normal[id]:undefined;
// Preserve known abnormalities; avoid inventing a normal obstetric or pediatric panel from adult defaults.
return mergePanels(base,extra,explicit)}
const neutralReports={
xray:'Informe ficticio de proyección frontal: sin opacidad focal, derrame ni neumotórax manifiestos.',
usabd:'Informe ficticio limitado: sin dilatación biliar, hidronefrosis o líquido libre descritos. No excluye patología fuera de las estructuras evaluadas.',
cthead:'Informe ficticio: sin hemorragia intracraneal ni efecto de masa manifiestos.',
mri:'Informe ficticio resumido: sin lesión estructural intracraneal aguda descrita; sin secuencias disponibles.',
echo:'Informe ficticio: función sistólica global conservada; sin derrame pericárdico significativo descrito.',
eeg:'Registro ficticio resumido: no se describen descargas epileptiformes en el intervalo registrado; sin trazado disponible. No descarta epilepsia.',
ctchest:'Informe ficticio: sin consolidación focal, derrame ni neumotórax; no equivale a angio-TC pulmonar.',
uspel:'Informe ficticio limitado a estructuras pélvicas pertinentes; sin masa evidente ni líquido libre significativo.'
};
const stableIds=new Set(['tx02','ne02','ne03']);
const chestRefs=new Set(['tx02','ne02','ne03','ab01','ab02','go03']);
function extraReport(c,id){if(stableIds.has(c.id)&&['xray','usabd','cthead','mri','echo','eeg','ctchest','uspel'].includes(id))return neutralReports[id];if(chestRefs.has(c.id)&&id==='xray')return neutralReports.xray;if(c.id==='pe02'&&id==='ctchest')return 'Informe ficticio: opacidad de lóbulo medio derecho; sin derrame significativo descrito.';if(c.id==='ne01'&&id==='echo')return 'Informe ficticio: función sistólica global conservada; este estudio no excluye fuente embólica auricular.';if(c.id==='pe01'&&id==='stool')return 'Muestra recibida; el coprocultivo requiere incubación y no está disponible durante la estación.';return ''}

function result(c,id,stage,seen=[]){
if(!applicable(c,id))return {rows:[],text:'Estudio incluido en el catálogo común, pero no es aplicable a la edad, anatomía o situación gestacional establecida en este libreto.',asset:null,status:'not_applicable'};
if(id==='hormones')return {rows:[],text:'No se procesa: FSH/LH requieren una pregunta clínica y contexto de edad, anatomía, ciclo, embarazo y fármacos. No se inventa un intervalo individual.',asset:null,status:'not_performed'};
if(id==='thyroid'&&(c.id.startsWith('pe')||c.id.startsWith('go')))return {rows:[],text:'No se procesa en este escenario: los intervalos pediátricos y gestacionales requieren referencia específica y no se asigna un rango adulto.',asset:null,status:'not_performed'};
if(id==='cytology')return {rows:[],text:'No se toma muestra durante esta urgencia. La citología es un estudio de tamizaje y debe programarse según edad, antecedentes y guía aplicable.',asset:null,status:'not_performed'};
if(id==='angiography'){if(c.id==='tx03')return {rows:[],text:'Escenario simulado: se indica valoración urgente por hemodinamia. La referencia visual adjunta es una angiografía de otra persona y no identifica la lesión culpable de Ángel.',asset:'ref:coronary-angio',status:'reported'};return {rows:[],text:'No se realiza: no existe indicación de coronariografía invasiva en este escenario.',asset:null,status:'not_performed'}}
if(risk.has(id))return {rows:[],text:id==='stress'&&c.id==='tx03'?'No se realiza: prueba de esfuerzo contraindicada durante un síndrome coronario agudo.':'No se realiza: procedimiento o estudio de alto recurso sin indicación en el escenario actual.',asset:null,status:'not_performed'};
if(c.id==='go01'&&['cthead','cta','ctabd','ctchest','mri','ctpa'].includes(id))return {rows:[],text:'Traslado diferido por inestabilidad hemodinámica; no se obtiene estudio. Priorizar reanimación y control de hemorragia.',asset:null,status:'not_performed'};
if(id==='pef'&&c.id==='tx01'&&!seen.includes('broncho'))return {rows:[],text:'No se obtiene medición fiable antes de iniciar soporte y broncodilatación; no debe retrasar tratamiento.',asset:null,status:'not_performed'};
if(id==='pef'&&c.id==='tx01'&&['decline','adverse'].includes(stage))return {rows:[],text:'No es seguro ni fiable forzar la maniobra durante este deterioro.',asset:null,status:'not_performed'};
if(id==='spirometry'&&c.id==='tx01'&&stage!=='supported')return {rows:[],text:'No se realiza durante la exacerbación activa. La espirometría diagnóstica se difiere hasta estabilización.',asset:null,status:'not_performed'};
if(id==='preg'&&c.id==='go02')return {rows:[],text:'Embarazo de 35 semanas ya documentado; repetir β-hCG cuantitativa no aporta a la decisión urgente.',asset:null,status:'not_performed'};
if(['urineculture','bloodculture','stool'].includes(id)){const label=id==='urineculture'?'Urocultivo':id==='bloodculture'?'Hemocultivos':'Coprocultivo';return {rows:[],text:label+': muestra simulada recibida; sin crecimiento preliminar a 24 horas. Resultado definitivo pendiente de incubación (48 horas para orina/heces; hasta 5 días para sangre).',asset:null,status:'pending'}}
let v=panel(c,id),text=reports[c.id]?.[id]||extraReport(c,id)||neutralReports[id]||'',asset=assets[c.id]?.[id]??(noDefaultAssets.has(c.id+':'+id)?null:(defaultAssets[id]||null));
if(id==='usabd'&&asset==='ref:liver')text=(text?text+' ':'')+'La imagen adjunta es solo un corte hepático de atlas; el informe completo del caso es simulado y no se infiere de esa única imagen.';
if(id==='ctpa'&&asset)text+=' La imagen adjunta es un ejemplo positivo de TEP de atlas; no corresponde al resultado negativo simulado de este paciente.';
if(id==='doppler'&&asset)text+=' La imagen adjunta muestra una TVP de referencia; no corresponde al resultado negativo simulado de este paciente.';
if(id==='fundus'&&asset)text+=' La fotografía es de referencia y no pertenece al personaje.';
if(id==='mri'&&c.id==='ne01'&&asset)text+=' La imagen DWI adjunta es un infarto cortical derecho de otro caso; el informe simulado de Chávez describe territorio izquierdo y no debe equipararse a esa imagen.';
if(id==='ecg'&&asset&&['tx03','ne01'].includes(c.id)&&stage&&stage!=='initial')text+=' Se muestra el registro inicial de referencia; no es un nuevo ECG ni prueba de reperfusión.';
if(id==='gas'&&c.id==='tx01'){if(stage==='supported')v='pH|7.39|;PaCO₂|39|mmHg;PaO₂|76|mmHg;HCO₃⁻|23|mmol/L;Lactato|1.2|mmol/L';else if(['decline','adverse'].includes(stage))v='pH|7.29|;PaCO₂|52|mmHg;PaO₂|55|mmHg;HCO₃⁻|24|mmol/L;Lactato|1.5|mmol/L';else v='pH|7.46|;PaCO₂|32|mmHg;PaO₂|59|mmHg;HCO₃⁻|22|mmol/L;Lactato|1.1|mmol/L';text='Gasometría simulada según la fase clínica; interpretar con oxígeno administrado y evolución.'}
if(id==='troponin'&&c.id==='tx02')text='Valor inicial de alta sensibilidad; interpretar con cronología, ensayo y vía clínica.';
if(id==='troponin'&&c.id==='tx03')text='Primera muestra aproximadamente una hora tras el inicio; un valor inicial no elevado no descarta infarto. Requiere serie y correlación con ECG.';
if(id==='spirometry'&&c.id==='tx01'&&stage==='supported')text=reports[c.id]?.spirometry||'Espirometría diferida tras estabilización; patrón obstructivo con respuesta broncodilatadora significativa.';
if(id==='holter'&&c.id==='ne01')text=reports[c.id]?.holter||'Monitorización simulada de 24 horas con fibrilación auricular paroxística; el ritmo ya está documentado en ECG.';
if(id==='fetalus'&&c.id==='go02')text=reports[c.id]?.fetalus||'Feto único vivo; biometría y Doppler fetal sin alteración hemodinámica en el informe simulado.';
if(id==='ctg'&&c.id==='go02')text=reports[c.id]?.ctg||'Frecuencia basal 145/min, variabilidad moderada y sin desaceleraciones recurrentes en el registro simulado.';
if(!text&&v)text='Resultados ficticios del escenario; interpretar según edad, embarazo, técnica y contexto.';
if(!text&&id==='xray')text='Informe simulado: sin consolidación focal, derrame ni neumotórax manifiestos.';
if(!text&&id==='usabd')text='Informe simulado: sin alteración hepatobiliar, hidronefrosis ni líquido libre; revisar limitaciones del protocolo.';
if(!text&&id==='uspel')text='Informe simulado: sin masa pélvica ni líquido libre significativo en las estructuras evaluadas.';
if(!text&&id==='cthead')text='Informe simulado: sin hemorragia intracraneal, efecto de masa ni desviación de línea media.';
if(!text&&id==='cta')text='Informe simulado: sin oclusión de gran vaso ni estenosis cervical hemodinámicamente significativa.';
if(!text&&id==='ctabd')text='Informe simulado: sin hallazgo abdominal agudo, colección ni neumoperitoneo.';
if(!text&&id==='ctchest')text='Informe simulado: sin consolidación, derrame pleural ni neumotórax.';
if(!text&&id==='mri')text='Informe simulado: sin lesión aguda en difusión ni lesión estructural explicativa.';
if(!text&&id==='ecg')text='Informe simulado: ritmo sinusal, sin cambios agudos del ST-T; correlacionar con clínica.';
if(!text&&id==='echo')text='Informe simulado: FEVI estimada 60%, sin alteración segmentaria ni derrame pericárdico significativo.';
if(!text&&id==='pef')text='Flujo espiratorio máximo dentro de rango esperado para el personaje; comparar con mejor valor personal.';
if(!text&&id==='eeg')text='Informe simulado: actividad de fondo organizada, sin descargas epileptiformes durante el registro; un EEG normal no excluye epilepsia.';
if(!text&&id==='emg')text='Informe simulado: conducción motora y sensitiva sin datos de neuropatía periférica en el protocolo limitado.';
if(!text&&id==='ctpa')text='Informe simulado: sin defectos de llenado en arterias pulmonares principales, lobares o segmentarias; sin evidencia de TEP.';
if(!text&&id==='doppler')text='Informe simulado: sistema venoso profundo compresible, sin trombo ni ausencia de flujo en los segmentos evaluados.';
if(!text&&id==='spirometry')text='Informe simulado: VEF₁/CVF 0.80, VEF₁ 95% y CVF 98% del predicho, sin respuesta broncodilatadora significativa.';
if(!text&&id==='holter')text='Informe simulado de 24 horas: ritmo sinusal, frecuencia media 76/min, sin arritmia sostenida.';
if(!text&&id==='fundus')text='Informe simulado: papila de bordes definidos, sin edema, hemorragias ni exudados en la imagen evaluada.';
if(!text&&id==='fetalus')text='Informe simulado: biometría fetal y Doppler umbilical dentro de rango para edad gestacional.';
if(!text)return {rows:[],text:'No se ejecutó ni se inventó un resultado; consulta el motivo de no realización o la biblioteca visual de referencia.',asset:null,status:'not_performed'};
return {rows:rows(v),text,asset,status:'reported'};
}
function order(c,id,stage,seen,at){const item=byId(id);if(!item)throw Error('Unknown test');const rating=classify(c,id,stage),r=result(c,id,stage,seen);return ['lab:'+id,item.title,r.text,{id,stage,at,rows:r.rows,asset:r.asset,status:r.status||'not_performed',...rating}]}
function evidenceLog(c,log){const p=policy(c),out=[],seen=new Set(),credited=new Set();for(const a of log){const k=typeof a==='string'?a:a[0];if(k.startsWith('lab:')){const id=k.slice(4);if(!byId(id)||seen.has(id))continue;seen.add(id);for(const [key,ids] of Object.entries(p.map))if(!credited.has(key)&&ids.every(x=>seen.has(x)||(c.id==='ab01'&&x==='usabd'&&seen.has('ctabd')))){credited.add(key);out.push(key)}}else if(!Object.hasOwn(plans,k)||p.plan.includes(k)){out.push(k);credited.add(k)}}return out}
function summary(c,log){const orders=[...new Map(log.filter(a=>Array.isArray(a)&&a[0].startsWith('lab:')&&a[3]).map(a=>[a[0],a])).values()],has=id=>orders.some(a=>a[3].id===id);return {orders,missed:policy(c).required.filter(id=>!has(id)&&!(c.id==='ab01'&&id==='usabd'&&has('ctabd'))),points:orders.reduce((n,a)=>n+a[3].points,0),counts:Object.fromEntries(['required','optional','conditional','unnecessary','critical','inapplicable'].map(k=>[k,orders.filter(a=>a[3].kind===k).length])),reported:orders.filter(a=>a[3].status==='reported').length,pending:orders.filter(a=>a[3].status==='pending').length,notPerformed:orders.filter(a=>a[3].status==='not_performed').length,notApplicable:orders.filter(a=>a[3].status==='not_applicable').length,unmodeled:orders.filter(a=>a[3].status==='unmodeled').length}}
function score(c,r,log){const s=summary(c,log),p=policy(c),errors=s.orders.filter(a=>a[3].points).map(a=>({key:a[0],points:a[3].points,critical:a[3].kind==='critical',reason:a[3].reason}));const deductions=r.deductions+errors.reduce((n,e)=>n+e.points,0),cap=errors.some(e=>e.critical)?Math.min(r.cap,59):r.cap;
let breakdown=r.breakdown,base=r.base;if(breakdown?.[3]){const items=[...p.required.map(id=>({key:'lab:'+id,done:!s.missed.includes(id)})),...p.plan.map(key=>({key,done:evidenceLog(c,log).includes(key)}))];if(items.length){breakdown=breakdown.map((d,i)=>i===3?{...d,items,earned:d.max*items.filter(a=>a.done).length/items.length}:d);base=Math.round(breakdown.reduce((n,d)=>n+d.earned,0)*10)/10}}
return {...r,breakdown,base,total:Math.max(0,Math.min(cap,Math.round((base-deductions)*10)/10)),deductions,cap,critical:r.critical||errors.some(e=>e.critical),errors:[...r.errors,...errors]}}
const aliases={cbc:'bh hemograma cbc',chem:'qs quimica creatinina sodio potasio renal electrolitos',liver:'pfh ast alt bilirrubina lipasa',preg:'embarazo hcg beta',urine:'ego orina uroanalisis',xray:'rx placa radiografia',cthead:'tac tc tomografia craneo',ctabd:'tac tc abdomen',ctchest:'tac tc torax',cta:'angio tac tc',usabd:'usg eco ultrasonido abdomen',uspel:'usg eco ultrasonido pelvis transvaginal',ecg:'ekg electro',echo:'eco cardiaco',mri:'rm rmn resonancia',ctg:'registro fetal monitoreo fetal',gas:'gasa gases arterial',glucose:'dextrostix glucosa',lp:'lcr lumbar',ctpa:'angio tac pulmonar embolia pulmonar tep',doppler:'doppler venoso tvp trombosis venosa',spirometry:'espirometria vef1 cvf broncodilatador',holter:'holter ritmo 24 horas',urineculture:'urocultivo cultivo de orina',bloodculture:'hemocultivos cultivo de sangre',fetalus:'ultrasonido obstetrico usg fetal doppler fetal',fundus:'fondo de ojo fundoscopia retina papila retinografia'};
const normalize=v=>String(v).toLocaleLowerCase('es-MX').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function matches(item,query){const hay=normalize(item.title+' '+(aliases[item.id]||''));return normalize(query).trim().split(/\s+/).every(q=>hay.includes(q))}
const api={version,catalog,byId,policy,menu,classify,result,order,evidenceLog,summary,score,matches};if(typeof module==='object'&&module.exports)module.exports=api;else root.ECOELab=api;
})(typeof globalThis==='object'?globalThis:this);

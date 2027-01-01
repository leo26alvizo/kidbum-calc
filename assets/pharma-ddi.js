/* Pharma PRO · interaction review, explicit drug IDs and source-scoped class rules.
 * Partial educational knowledge base, no clearance of unlisted pairs. No patient data or network calls.
 */
(function(root){'use strict';
const L=root.KidBumPharmaCore;if(!L)return;
const list=s=>s.split(' ').filter(Boolean);
const dm=(id,label,section)=>({url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+id,label:label+' · '+section+' · etiqueta EE. UU.'});
const S={
 nitrate:dm('cac4f544-536c-4886-a379-99eed2d35240','Sildenafilo','4.1, 7.1'),
 vardenafil:dm('5876e062-e604-42a7-99c3-5da30b8dac06','Vardenafilo','4.1'),
 riociguat:dm('7b57509a-3d5d-41d4-8fed-1471e26372a3','Adempas','4, 7.1'),
 linezolid:dm('3d630d3d-510d-43a4-8703-8b6234831564','Linezolid','5.3, 7'),
 mero:dm('12714f80-d6e5-4453-b66c-62f57c16ddfc','Meropenem IV','5, 7'),
 apix:dm('a454cd24-0c6d-46e8-b1e4-197388606175','Eliquis','7'),
 spiro:dm('c0efa529-2870-4260-b604-2f30e2cbb87b','Espironolactona','5.1, 7'),
 lithium:dm('1f0f9fde-63d7-4cc6-a5f2-e39881382c85','Carbonato de litio','7.1'),
 thyroid:dm('66a3bd4a-770b-4f67-bfa7-6d5e23f2ecbf','Levotiroxina oral','7.1'),
 clopi:dm('db1161c9-6efd-4361-a766-6a37c241ccee','Clopidogrel','7'),
 clar:dm('d0a66646-6774-4fc6-9b26-a98c3a5df274','Claritromicina','4, 7'),
 warf:dm('545ec40d-2db1-4581-b3ec-ce195e5f5400','Warfarina','7'),
 tmp:dm('562e2547-db2d-e2d2-e063-6294a90a1f5d','Trimetoprima/sulfametoxazol','Interacciones'),
 apom:dm('f3552b6e-5ae7-4993-aa1a-e399c4a7080a','Onapgo','4, 7'),
 onda:dm('61758670-91ab-4422-8d9d-e8ca87eecae8','Ondansetrón inyectable','4, 7'),
 cef:dm('8351aa37-552d-471d-b293-c564dcb6ec29','Ceftriaxona Hikma','Contraindicaciones y administración'),
 mtx:{url:'https://sps.nhs.uk/articles/managing-interactions-with-methotrexate/',label:'NHS Specialist Pharmacy Service · metotrexato a dosis bajas'},
 opioid:{url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/204223s029lbl.pdf',label:'FDA · morfina inyectable · advertencias de depresores del SNC (2026)'}
};
const rules=[],index=new Map(),byDrug=new Map(),missing=[];
const order={red:0,orange:1,yellow:2,gray:3};
const names={red:'Contraindicación documentada',orange:'Evitar / revisión prioritaria',yellow:'Precaución y monitorización',gray:'Sin evaluación suficiente'};
const key=(a,b)=>[a,b].sort().join('|');
function add(a,b,level,effect,mechanism,action,monitor,source,scope){
 const A=list(a),B=list(b);
 for(const id of [...A,...B])if(!L.byId[id])missing.push(id);
 const r=Object.freeze({id:'ddi-'+(rules.length+1),a:A,b:B,level,effect,mechanism,action,monitor,source,scope});
 rules.push(r);
 for(const x of A)for(const y of B)if(x!==y&&L.byId[x]&&L.byId[y]){
  const k=key(x,y);if(!index.has(k))index.set(k,[]);const v=index.get(k);if(!v.includes(r))v.push(r);
  for(const [p,q] of [[x,y],[y,x]]){if(!byDrug.has(p))byDrug.set(p,new Set());byDrug.get(p).add(q)}
 }
}
const nitrates='nitroglicerina kb84-nitroglicerina-iv kb58-nitroglicerina-transdermica isosorbide-dinitrato isosorbide-mononitrato kb58-isosorbida-dinitrato kb58-isosorbida-mononitrato';
const ssri='sertralina fluoxetina escitalopram citalopram paroxetina';
const snri='venlafaxina desvenlafaxina duloxetina';
const serotonergic=ssri+' '+snri+' amitriptilina clomipramina buspirona bupropion sumatriptan zolmitriptan';
const nsaids='ibuprofeno naproxeno naproxeno-sodico diclofenaco ketorolaco';
const ras='enalapril lisinopril losartan valsartan olmesartan telmisartan kb58-irbesartan';
const lithium='litio kb58-litio-carbonato';
const valproate='valproato kb58-acido-valproico kb58-valproato-sodico';
const opioid='morfina fentanilo tramadol';
const benzo='midazolam lorazepam diazepam kb58-clonazepam';
const linezolid='linezolid linezolid-iv';
const renal='Adultos, uso sistémico; revisar función renal, dosis y producto. No extrapolar automáticamente a menores o embarazo.';
const general='Uso sistémico; confirmar presentación, población, dosis y contexto clínico.';
add('sildenafil',nitrates,'red','Hipotensión grave, síncope o colapso','Aumento de señal NO–GMPc con vasodilatación aditiva.','No coadministrar; confirmar última exposición y protocolo cardiológico. Si hay síntomas o inestabilidad, atención urgente.','PA, perfusión y síntomas.',S.nitrate,general);
add('kb58-vardenafilo',nitrates,'red','Hipotensión grave','Potenciación de la vasodilatación por nitratos.','No coadministrar; revisar tiempos de exposición con el equipo tratante.','PA y perfusión.',S.vardenafil,general);
add('riociguat','sildenafil tadalafil kb58-vardenafilo','red','Hipotensión significativa','Potenciación de la vía GMPc.','No combinar; transición únicamente conforme a protocolo especializado.','PA, síncope y perfusión.',S.riociguat,general);
add(linezolid,serotonergic,'orange','Síndrome serotoninérgico / reacción neurotóxica','Linezolid inhibe de forma reversible la monoaminooxidasa; riesgo con agentes serotoninérgicos y otros señalados en etiqueta.','Preferir alternativa cuando sea viable. Si la infección exige linezolid, valoración especializada del tratamiento concomitante y vigilancia; no suspender psicofármacos sin plan.','Temperatura, clonus, hiperreflexia, agitación, disautonomía y síntomas de retirada.',S.linezolid,general);
add('meropenem',valproate,'orange','Descenso de valproato; crisis convulsivas','Disminución marcada de exposición a valproato por interacción con carbapenémicos.','Preferir antibiótico alternativo según microbiología; si imprescindible, coordinar cobertura antiepiléptica. Aumentar valproato puede no compensar.','Crisis, niveles de valproato y evolución neurológica.',S.mero,general);
add('ertapenem imipenem-cilastatina meropenem-vaborbactam imipenem-cilastatina-relebactam',valproate,'orange','Posible pérdida de control de crisis','Interacción de clase carbapenémicos descrita en etiqueta de meropenem.','Revisar etiqueta del carbapenémico elegido y considerar alternativa con infectología/neurología.','Crisis y niveles de valproato.',S.mero,'Alerta de clase; verificar el producto específico.');
add('espironolactona','potasio-iv citrato-potasio fosfato-potasio-iv kb84-cloruro-de-potasio-concentrado-iv '+ras,'orange','Hiperpotasemia potencialmente grave','Retención de potasio y/o aporte adicional.','Evitar suplemento innecesario. Combinación con IECA/ARA-II puede estar indicada en IC; requiere selección y vigilancia, no suspensión automática.','Potasio, creatinina/TFG y ECG si hiperpotasemia.',S.spiro,renal);
add('espironolactona',nsaids,'yellow','Menor efecto diurético; deterioro renal','AINE pueden reducir respuesta natriurética y perfusión renal.','Revisar necesidad de AINE y alternativas; vigilar respuesta.','PA, volumen, potasio y función renal.',S.spiro,renal);
add(lithium,ras+' hidroclorotiazida furosemida clortalidona espironolactona '+nsaids+' metronidazol','orange','Toxicidad por litio','Menor eliminación renal o cambios en sodio/volumen aumentan exposición.','Valorar alternativas y plan de niveles de litio al iniciar, modificar o retirar; ajuste por especialista.','Litemia, creatinina, electrolitos, temblor, ataxia, vómitos y confusión.',S.lithium,renal);
add(lithium,ssri+' '+snri,'yellow','Síndrome serotoninérgico','Efecto serotoninérgico combinado.','La asociación puede estar indicada por psiquiatría; revisar síntomas y cambios de dosis.','Clonus, hiperreflexia, fiebre y estado mental.',S.lithium,general);
add('apixaban','rifampicina carbamazepina fenitoina','orange','Menor anticoagulación; tromboembolia','Inducción intensa de CYP3A4/P-gp.','Evitar combinación según etiqueta y elegir alternativa anticoagulante o al inductor con equipo tratante.','Evolución clínica trombótica; INR no cuantifica efecto de apixabán.',S.apix,general);
add('apixaban','kb58-ketoconazol-oral itraconazol kb58-ritonavir nirmatrelvir-ritonavir kb58-lopinavir-ritonavir','orange','Mayor exposición a apixabán y sangrado','Inhibición potente combinada CYP3A4/P-gp.','Revisar dosis actual e indicación con Farmacia; la etiqueta diferencia reducción y evitación según dosis. No ajustar automáticamente.','Sangrado, hemoglobina, función renal/hepática.',S.apix,'Inhibidores sistémicos, no tópicos. '+general);
add('apixaban','heparina enoxaparina warfarina clopidogrel '+nsaids,'orange','Hemorragia','Efecto aditivo sobre hemostasia.','Revisar indicación y duración; algunos solapamientos son intencionales. No suspender anticoagulante sin valoración.','Sangrado, hemoglobina y función renal.',S.apix,general);
add('warfarina',nsaids+' clopidogrel '+ssri+' '+snri,'orange','Hemorragia, incluso sin cambio de INR','Efectos adicionales sobre hemostasia.','Revisar alternativas e indicación; definir vigilancia, especialmente con AINE.','Sangrado, hemoglobina e INR según pauta.',S.warf,general);
add('warfarina','trimetoprima-sulfametoxazol','orange','Aumento de anticoagulación e INR','Interacción metabólica y potenciación anticoagulante.','Valorar alternativa y control más estrecho de INR al iniciar y retirar.','INR y sangrado.',S.tmp,general);
add('metotrexato','trimetoprima trimetoprima-sulfametoxazol','orange','Mielosupresión potencialmente grave','Efecto antifolato aditivo y alteraciones de eliminación/unión.','Evitar si es posible; consultar especialista si imprescindible.','BH, función renal, mucositis, fiebre y sangrado.',S.mtx,'Metotrexato a dosis bajas; oncología requiere protocolo específico.');
add('simvastatina kb84-ezetimiba-simvastatina','claritromicina kb84-vonoprazan-amoxicilina-claritromicina','red','Miopatía y rabdomiólisis','Inhibición potente de CYP3A4.','No coadministrar; valorar alternativa antibiótica o manejo temporal de estatina por prescriptor.','Dolor muscular, debilidad, CK si síntomas y función renal.',S.clar,general);
add('atorvastatina','claritromicina','orange','Mayor exposición y riesgo muscular','Inhibición CYP3A4.','Preferir alternativas; si necesaria, verificar límites de dosis de la etiqueta y contexto individual.','Síntomas musculares, CK si síntomas.',S.clar,general);
add('colchicina','claritromicina','orange','Toxicidad grave por colchicina','Inhibición CYP3A4/P-gp.','Evitar cuando sea posible; contraindicación en deterioro renal o hepático según etiqueta de claritromicina.','Función renal/hepática, diarrea intensa, debilidad y BH.',S.clar,general);
add('clopidogrel','omeprazol esomeprazol','orange','Menor efecto antiagregante','Inhibición CYP2C19 reduce formación de metabolito activo.','Evitar combinación según etiqueta; valorar gastroprotección con menor inhibición CYP2C19. Separar horarios no resuelve la interacción con omeprazol.','Eventos isquémicos y necesidad de gastroprotección.',S.clopi,general);
add('clopidogrel','rifampicina','orange','Mayor actividad antiagregante y sangrado','Inducción CYP2C19 aumenta metabolito activo.','Evitar inductor potente según etiqueta, valorar alternativa.','Sangrado y hemoglobina.',S.clopi,general);
add('levotiroxina','kb58-carbonato-de-calcio','yellow','Menor absorción de levotiroxina oral','Complejos insolubles en tubo digestivo.','Separar al menos 4 horas según etiqueta oral y revisar necesidad de ajuste.','TSH y respuesta clínica tras cambios.',S.thyroid,'Solo levotiroxina oral y calcio oral; no extrapolar a IV.');
add(opioid,benzo,'orange','Sedación profunda, depresión respiratoria, coma','Depresión aditiva del SNC.','Reservar combinación para indicación justificada y vigilancia adecuada; evitar sedación innecesaria. Si hay depresión respiratoria, activar atención urgente.','FR, conciencia, SpO₂ y ventilación; capnografía según entorno.',S.opioid,'Alerta de clase de opioides sistémicos y benzodiacepinas; anestesia y paliativos requieren protocolos propios.');
add('kb58-apomorfina','ondansetron','red','Hipotensión profunda y pérdida de conciencia','Interacción clínica documentada con antagonistas 5-HT3.','No coadministrar. Elegir alternativa antiemética especializada.','PA y conciencia.',S.apom,general);
add('ceftriaxona','gluconato-calcio cloruro-calcio kb84-cloruro-de-calcio-iv ringer-lactato','orange','Precipitación ceftriaxona–calcio','Incompatibilidad con soluciones IV que contienen calcio.','Neonatos ≤28 días que requieren calcio IV: contraindicado. En mayores, no administrar simultáneamente por misma línea; seguir instrucciones de administración secuencial y lavado. No usar Ringer/Hartmann como diluyente.','Edad, vía, necesidad de calcio IV y protocolo de compatibilidad.',S.cef,'Alerta condicionada a administración IV; no implica interacción con calcio oral.');
for(const old of L.interactionRules||[]){const src=L.sources[old.source];if(src)add(old.drugs[0],old.drugs[1],'orange',old.message,'Interacción descrita en fuente de seguridad previa.','Revisar combinación y alternativas; establecer vigilancia según indicación.','Sangrado e INR cuando corresponda.',src,general)}
function compare(a,b){
 if(!L.byId[a]||!L.byId[b])return {status:'invalid',safe:false,findings:[],level:'gray'};
 if(a===b)return {status:'duplicate',safe:false,findings:[],level:'yellow',message:'Duplicidad exacta de ficha. Comprobar si la administración es intencional.'};
 const findings=(index.get(key(a,b))||[]).slice().sort((a,b)=>order[a.level]-order[b.level]);
 return {status:findings.length?'documented':'unknown',safe:false,findings,level:findings[0]?.level||'gray',message:findings.length?'Interacciones de referencia; validar contexto clínico.':'Sin regla específica cargada. No significa ausencia de interacción.'};
}
function related(id){return [...(byDrug.get(id)||[])].map(other=>({id:other,...compare(id,other)})).sort((a,b)=>order[a.level]-order[b.level]||L.byId[a.id].name.localeCompare(L.byId[b.id].name,'es'))}
function coverage(){return {records:L.records.length,linked:byDrug.size,pairs:index.size,rules:rules.length,missing:[...new Set(missing)],allPairs:L.records.length*(L.records.length-1)/2}}
function evaluate(ids){if(!Array.isArray(ids)||ids.length<2||ids.length>8||ids.some(id=>!L.byId[id]))return {valid:false,safe:false,pairs:[]};const pairs=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)pairs.push({a:ids[i],b:ids[j],...compare(ids[i],ids[j])});return {valid:true,safe:false,pairs:pairs.sort((a,b)=>order[a.level]-order[b.level])}}
root.KidBumPharmaDDI=Object.freeze({compare,related,coverage,evaluate,rules:Object.freeze(rules),names});
})(typeof window!=='undefined'?window:globalThis);
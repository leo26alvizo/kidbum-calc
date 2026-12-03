/* Urgencias/UCI 0.10.56 · Resuscitation and cardiovascular module, adult-only */
(function(root){
'use strict';
const {simple,custom,outcome,sources:S}=root.KidBumCriticalDraft;
const adult='Adultos ≥18 años. Para obstetricia, embarazo/puerperio, menores, intoxicaciones complejas y situaciones especiales, usar protocolos específicos.';
simple({id:'abcde-adulto',icon:'🆘',cat:'Reanimación',title:'ABCDE del paciente crítico',sub:'Valoración primaria, tratamiento simultáneo y nueva evaluación',scope:adult,priority:'crítica',sources:['AHA','SSC'],
 red:'apnea, vía aérea amenazada, deterioro de conciencia, hipoxemia grave, choque o hemorragia exanguinante',
 redHint:'A: permeabilidad; B: respiración y oxigenación; C: perfusión/hemorragia; D: glucosa/neurología; E: exposición y temperatura. Tratar amenazas vitales antes de estudios.',
 critTitle:'🚨 ABCDE y ayuda de reanimación',crit:'Paciente con amenaza vital; activar respuesta inmediata y tratar A/B/C en paralelo.',critA:'Solicitar equipo experimentado, monitor, pulsioximetría, accesos y control de hemorragia; asistir ventilación si se requiere.',critB:'Si no responde, no respira normalmente y no se confirma pulso en ≤10 s, iniciar RCP y conectar desfibrilador. Con pulso definido y apnea, dar ventilación de rescate y reevaluar pulso.',
 yellow:'alteración de un componente ABCDE o tendencia a deterioro aunque mantenga presión arterial',yellowHint:'La hipotensión es signo tardío en algunas formas de choque. Repetir ABCDE después de cada intervención; no confundir presión conservada con estabilidad.',
 yesTitle:'⚠️ Alteración ABCDE: tratar y reevaluar',yes:'Una anomalía aislada puede preceder a falla orgánica; requiere manejo dirigido y vigilancia estrecha.',yesA:'Intervenir sobre componente alterado, reevaluar respuesta y repetir signos vitales/estado mental.',yesB:'Escalar a área de choque o UCI si persiste hipoxemia, mala perfusión, ventilación insuficiente o disfunción orgánica.',
 normal:'Un ABCDE inicialmente conservado no descarta evolución rápida en sepsis, trombosis, isquemia o tóxicos.'});
custom({
 id:'paro-adulto',icon:'🫀',category:'Reanimación',title:'Paro cardiorrespiratorio · ACLS 2025',
 subtitle:'RCP de calidad, ritmo desfibrilable/no desfibrilable y causas reversibles',
 scope:adult+' No aplicar ALS adulto a recién nacidos o menores.',urgency:'crítica',time:'2 decisiones',sources:[S.AHA,S.AHA_ALG,{label:'AHA · Paro adulto circular',year:'2025',url:"https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-Circular-250620.pdf"}],start:'danger',
 nodes:{
  danger:{question:'¿Está inconsciente, sin respiración normal y sin pulso confirmable en ≤10 segundos?',hint:'Si no se confirma pulso con certeza rápidamente, iniciar RCP de alta calidad, pedir ayuda y desfibrilador. No usar el cuestionario para retrasar compresiones.',
   choices:[{label:'🚨 Sin pulso o no confirmable',next:'rhythm',tone:'danger'},{label:'Pulso definido (valorar respiración)',next:'haspulse'},{label:'No puedo valorar pulso con certeza',next:'rhythm',tone:'danger'}]},
  rhythm:{question:'Con RCP ya iniciada: ¿el monitor muestra FV/TV sin pulso o asistolia/AESP?',hint:'Desfibrilar FV/TV sin pulso tan pronto sea posible. NO desfibrilar asistolia/AESP; continuar RCP e identificar causas reversibles.',
   choices:[{label:'🚨 FV/TV sin pulso · desfibrilable',next:'vf',tone:'danger'},{label:'🚨 Asistolia/AESP · no desfibrilable',next:'pea',tone:'danger'},{label:'Ritmo aún desconocido',next:'norhythm',tone:'danger'}]},
  haspulse:{question:'¿Hay compromiso hemodinámico, respiratorio o neurológico pese a tener pulso?',hint:'Puede requerir ventilación, tratamiento de arritmia o soporte hemodinámico; no iniciar algoritmo de fármacos del paro con pulso conservado.',
   choices:[{label:'Sí · inestabilidad',next:'poor',tone:'danger'},{label:'No · evaluación inicial',next:'evaluate'},{label:'No se puede valorar',next:'assess',tone:'warning'}]}
 },
 outcomes:{
  vf:outcome('danger','🚨 FV/TV sin pulso: desfibrilación + RCP','Desfibrilación inmediata según dispositivo/algoritmo ACLS, compresiones de alta calidad y ciclos de reevaluación.',[
   'Activar equipo de paro; FV/TV sin pulso: descarga no sincronizada, energía bifásica según fabricante (si desconocida, máxima disponible); monofásica 360 J. Reanudar RCP inmediatamente 2 min y obtener acceso IV preferente o IO si IV no viable.',
   'Si persiste FV/TV sin pulso, nueva descarga y RCP; adrenalina IV/IO 1 mg cada 3–5 min después de intentos iniciales de desfibrilación fallidos (habitualmente tras segunda descarga).',
   'Si persiste ritmo desfibrilable tras tercera descarga, RCP y amiodarona 300 mg IV/IO, segunda dosis 150 mg, O lidocaína IV/IO según referencia; no combinarlas por defecto. Corregir H/T, comprobar ritmo cada 2 min. Dosis de referencia adulta, verificar protocolo y presentación.',
   'Si ritmo no desfibrilable, seguir AESP/asistolia. Si ROSC confirmado, cambiar a cuidados post-paro. No detener compresiones por la aplicación.']),
  pea:outcome('danger','🚨 Asistolia/AESP: NO desfibrilar','La asistolia/AESP requiere RCP continua y búsqueda de causas reversibles, no descargas.',[
   'Iniciar/continuar RCP efectiva, ventilación y acceso vascular sin retrasar compresiones.',
   'Adrenalina IV/IO 1 mg lo antes posible y repetir cada 3–5 min según ACLS; no esperar una descarga. Buscar H/T reversibles. No administrar antiarrítmicos de rutina en AESP/asistolia.',
   'Reevaluar ritmo tras ciclos de 2 min: si FV/TV sin pulso, pasar a desfibrilación; si ROSC, cuidados post-paro. No interrumpir RCP para completar esta herramienta.']),
  norhythm:outcome('danger','🚨 RCP mientras se obtiene ritmo','El ritmo desconocido nunca justifica suspender compresiones ni ventilación.',[
   'Mantener RCP y obtener monitor/desfibrilador cuanto antes.', 'Una vez interpretado el trazado por equipo entrenado, seguir algoritmo desfibrilable/no desfibrilable.']),
  poor:outcome('danger','🚨 Con pulso e inestable: ABCDE y arritmia','Existe compromiso potencialmente mortal aunque no haya paro confirmado.',[
   'Si pulso definido pero apnea o ventilación ineficaz, proporcionar ventilación de rescate (1 ventilación cada 6 s) y reevaluar pulso cada 2 min. No administrar dosis de paro con pulso.', 'Abordar oxigenación, perfusión, monitor y ECG; valorar bradicardia, taquiarritmia y choque. Si pierde pulso, iniciar RCP.']),
  evaluate:outcome('warning','Pulso presente: investigar evento y monitorizar','No se confirma paro en este momento; es necesaria evaluación clínica y vigilancia.',[
   'Obtener signos vitales, ECG y antecedentes con revaloración.', 'Si aparece apnea o ventilación ineficaz con pulso, pasar a soporte inmediato; si pierde pulso, iniciar RCP.']),
  assess:outcome('warning','Sin datos suficientes: evaluación inmediata','No es seguro concluir estabilidad ni descartar una causa vital.',[
   'Evaluar pulso, perfusión y respiración por personal capacitado.', 'Actuar según soporte vital si pierde pulso o la valoración no puede completarse.'])
 }});
custom({
 "id": "bradicardia-adulto",
 "icon": "💓",
 "category": "Reanimación",
 "title": "Bradicardia con pulso · ACLS 2025",
 "subtitle": "Compromiso, atropina, estimulación y soporte de rescate",
 "scope": "Adultos ≥18 años; personal capacitado en reanimación. No extrapolar a pediatría, embarazo, intoxicaciones o circunstancias especiales sin protocolo específico. Referencias generales, no órdenes ni control de equipos.",
 "urgency": "crítica",
 "time": "2 decisiones",
 "sources": [
  {
   "label": "AHA · Bradicardia con pulso",
   "url": "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf",
   "year": "2025"
  },
  {
   "label": "AHA · ALS adulto",
   "url": "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support",
   "year": "2025"
  }
 ],
 "start": "danger",
 "nodes": {
  "danger": {
   "question": "Con pulso presente: ¿la bradicardia causa compromiso cardiopulmonar?",
   "hint": "FC habitualmente menor de 50/min; valorar hipotensión, alteración aguda de conciencia, choque, isquemia o insuficiencia cardíaca aguda. Si no hay pulso definido y el cuadro es compatible con paro, iniciar RCP y ruta de paro.",
   "choices": [
    {
     "label": "Sí · compromiso presente",
     "next": "support",
     "tone": "danger"
    },
    {
     "label": "No hay compromiso",
     "next": "screen"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "support": {
   "question": "Tras soporte inmediato, ¿persiste la bradicardia con compromiso cardiopulmonar?",
   "hint": "Activa reanimación, permeabiliza vía aérea, administra oxígeno y apoya ventilación si precisa; monitor ECG, pulso, TA, SpO₂ y acceso IV. ECG 12 derivaciones si no demora. Si alto grado de bloqueo o deterioro, no retrasar estimulación.",
   "choices": [
    {
     "label": "Sí · persiste compromiso",
     "next": "critical",
     "tone": "danger"
    },
    {
     "label": "No · mejoría con soporte",
     "next": "evaluate"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "screen": {
   "question": "Sin compromiso inmediato: ¿hay síntomas persistentes o bloqueo significativo?",
   "hint": "Correlacionar ECG con síntomas, fármacos y causas reversibles: hipoxia, isquemia, hiperpotasemia, tóxicos. No tratar frecuencia aislada.",
   "choices": [
    {
     "label": "Sí · síntomas o bloqueo",
     "next": "urgent",
     "tone": "warning"
    },
    {
     "label": "No · evaluación y vigilancia",
     "next": "evaluate"
    },
    {
     "label": "Datos insuficientes",
     "next": "assess",
     "tone": "warning"
    }
   ]
  }
 },
 "outcomes": {
  "critical": {
   "tone": "danger",
   "title": "Bradicardia persistente con compromiso",
   "summary": "Requiere tratamiento inmediato por equipo avanzado; valorar etiología y preparar estimulación sin demoras.",
   "actions": [
    "Atropina IV de referencia 1 mg, repetible cada 3–5 min, total máximo 3 mg, si indicada. No esperar dosis máximas para estimulación en deterioro o bloqueo avanzado.",
    "Si ineficaz: marcapaso transcutáneo y/o infusión titulada de adrenalina (2–10 µg/min) o dopamina (5–20 µg/kg/min). Dosis de referencia adulta, no cálculo ni orden; comprobar concentración, bomba y monitor.",
    "Verificar captura eléctrica y mecánica (pulso/perfusión), analgesia/sedación si factible sin retrasar; consulta experta y considerar estimulación transvenosa.",
    "Si pierde pulso, abandonar rama de bradicardia y comenzar RCP según ACLS."
   ]
  },
  "urgent": {
   "tone": "warning",
   "title": "Síntomas o bloqueo sin compromiso actual",
   "summary": "Valorar causa y riesgo de progresión; la frecuencia aislada no indica fármacos ni estimulación.",
   "actions": [
    "ECG 12 derivaciones, monitorización y revisión etiológica; consultar cardiología si bloqueo avanzado o síntomas.",
    "Preparar escalamiento si deteriora; no administrar atropina automáticamente."
   ]
  },
  "evaluate": {
   "tone": "warning",
   "title": "Sin compromiso actual · tratar causa",
   "summary": "La mejoría o ausencia de inestabilidad no excluye bloqueo ni recurrencia.",
   "actions": [
    "Identificar y corregir causas, revisar fármacos, ECG y signos vitales.",
    "Vigilar perfusión y repetir valoración; si reaparece compromiso, regresar a soporte y tratamiento urgente."
   ]
  },
  "assess": {
   "tone": "warning",
   "title": "Información insuficiente · valoración inmediata",
   "summary": "No seleccionar medicamentos o estimulación por frecuencia aislada ni asumir estabilidad.",
   "actions": [
    "Completar ABC, pulso, ECG, TA y perfusión con equipo capacitado.",
    "Si pierde pulso o no es confirmable en cuadro compatible, iniciar RCP; si compromiso persiste, activar soporte avanzado."
   ]
  }
 }
});
// Adaptación editorial original de ACLS 2025.
custom({
 "id": "taquiarritmia-adulto",
 "icon": "⚡",
 "category": "Reanimación",
 "title": "Taquiarritmia y cardioversión · ACLS 2025",
 "subtitle": "Pulso, inestabilidad, QRS y energía eléctrica por ritmo",
 "scope": "Adultos ≥18 años en urgencias/UCI. No extrapolar a pediatría, gestación/puerperio ni situaciones especiales sin protocolo específico. Requiere personal capacitado en soporte vital avanzado; no controla el desfibrilador ni interpreta ECG.",
 "urgency": "crítica",
 "time": "Decisión rápida",
 "sources": [
  {
   "label": "AHA 2025 · Taquiarritmia con pulso",
   "year": "2025",
   "url": "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Tachycardia-250514.pdf"
  },
  {
   "label": "AHA 2025 · Cardioversión eléctrica",
   "year": "2025",
   "url": "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Electrical-Cardioversion-250514.pdf"
  },
  {
   "label": "AHA 2025 · Adult Advanced Life Support",
   "year": "2025",
   "url": "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"
  }
 ],
 "start": "danger",
 "nodes": {
  "danger": {
   "question": "Paciente adulto con taquicardia: ¿tiene pulso definido?",
   "hint": "FC habitualmente ≥150 lpm en taquiarritmia; no es un criterio absoluto. Si está inconsciente y no respira normalmente, comprueba pulso en ≤10 s; si no es definido, inicia RCP. Activa reanimación antes de navegar.",
   "choices": [
    {
     "label": "Sin pulso · activar paro",
     "next": "arrest",
     "tone": "danger"
    },
    {
     "label": "Pulso presente",
     "next": "rhythm"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "rhythm": {
   "question": "Con pulso: ¿hay taquicardia ventricular polimórfica sostenida?",
   "hint": "ABC, apoyo ventilatorio, O₂ si hipoxemia, ECG continuo, TA, SpO₂, IV y ECG de 12 derivaciones si no demora atención. La TV polimórfica sostenida requiere desfibrilación inmediata incluso con pulso.",
   "choices": [
    {
     "label": "TV polimórfica sostenida",
     "next": "poly",
     "tone": "danger"
    },
    {
     "label": "No se identifica TV polimórfica sostenida",
     "next": "stability"
    },
    {
     "label": "No puedo identificar el ritmo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "stability": {
   "question": "¿La arritmia persistente está causando inestabilidad?",
   "hint": "Hipotensión sintomática, alteración aguda de conciencia, choque, dolor torácico isquémico o insuficiencia cardíaca aguda. Diferencia arritmia primaria de taquicardia sinusal compensatoria.",
   "choices": [
    {
     "label": "Sí · compromiso causado por arritmia",
     "next": "critical",
     "tone": "danger"
    },
    {
     "label": "No · taquiarritmia estable",
     "next": "qrs"
    },
    {
     "label": "Taquicardia sinusal compensatoria",
     "next": "evaluate",
     "tone": "warning"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "qrs": {
   "question": "Paciente estable: ¿cómo es el QRS y la regularidad del ritmo?",
   "hint": "QRS estrecho <120 ms; ancho ≥120 ms. Confirma con ECG; si ancho de mecanismo incierto, trátalo como posible TV. La estabilidad no autoriza alta.",
   "choices": [
    {
     "label": "QRS estrecho · regular",
     "next": "urgent"
    },
    {
     "label": "QRS estrecho · irregular",
     "next": "narrowirregular"
    },
    {
     "label": "QRS ancho ≥120 ms",
     "next": "wide"
    },
    {
     "label": "Información insuficiente",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "wide": {
   "question": "QRS ancho: ¿el ritmo es regular y monomórfico?",
   "hint": "No administrar adenosina si ancho irregular, polimórfico o inestable. Si sospecha FA preexcitada, evitar bloqueadores nodales y amiodarona IV.",
   "choices": [
    {
     "label": "Regular y monomórfico",
     "next": "wideregular",
     "tone": "warning"
    },
    {
     "label": "Irregular o morfología incierta",
     "next": "wideirregular",
     "tone": "warning"
    },
    {
     "label": "TV polimórfica sostenida",
     "next": "poly",
     "tone": "danger"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  }
 },
 "outcomes": {
  "arrest": {
   "tone": "danger",
   "title": "Paro cardíaco · iniciar RCP",
   "summary": "Sin pulso definido y cuadro compatible con paro: iniciar reanimación y usar desfibrilador según ritmo.",
   "actions": [
    "Activa equipo de paro, RCP de alta calidad y monitor/desfibrilador.",
    "FV/TV sin pulso: descarga no sincronizada según fabricante; si se desconoce, energía máxima disponible para bifásico. Reanuda RCP inmediatamente según ACLS.",
    "AESP/asistolia: no descargar; continuar RCP y buscar causas reversibles.",
    "Reevaluar según ciclos ACLS; si recupera circulación, cuidados post-paro."
   ]
  },
  "poly": {
   "tone": "danger",
   "title": "TV polimórfica sostenida · desfibrilación inmediata",
   "summary": "Independientemente de estabilidad aparente o presencia de pulso, no intentar sincronizar una TV polimórfica sostenida.",
   "actions": [
    "Descarga no sincronizada de alta energía según dispositivo/protocolo; no retrasar por fármacos o sedación.",
    "Tras terminar el episodio, evaluar QT prolongado, electrólitos, fármacos e isquemia; consultar experto.",
    "Reevalúa pulso, ECG, TA y perfusión; si pierde pulso, ruta de paro."
   ]
  },
  "critical": {
   "tone": "danger",
   "title": "Inestabilidad por arritmia · cardioversión urgente",
   "summary": "Arritmia persistente causal de compromiso hemodinámico: cardioversión sincronizada inmediata, excepto TV polimórfica sostenida.",
   "actions": [
    "Prepara monitor, succión, vía IV y equipo de vía aérea/reanimación. Sedación si factible sin retrasar descarga.",
    "Confirma ritmo y energía inicial según tabla AHA 2025 y dispositivo. Activa SYNC y confirma marcadores sobre cada R, no T; despeja al personal antes de descargar.",
    "Si la sincronización no puede lograrse a tiempo y el estado es crítico, procede a descarga no sincronizada; no confundir con cardioversión electiva.",
    "Reevalúa pulso, ECG, TA y perfusión; si persiste, verifica nuevamente SYNC (puede desactivarse tras cada descarga), considera aumentar energía según equipo, causas reversibles, antiarrítmico y experto."
   ]
  },
  "urgent": {
   "tone": "warning",
   "title": "Estable · QRS estrecho regular",
   "summary": "Considera TSV regular; confirma ritmo, diagnóstico y contraindicaciones antes de elegir maniobra o fármaco.",
   "actions": [
    "Maniobras vagales si corresponde; considerar adenosina si regular, compatible y sin contraindicaciones, bajo ECG y protocolo ACLS.",
    "Tratamiento específico según diagnóstico y consulta; no administrar automáticamente en ritmo irregular, sinusal o preexcitación sospechada.",
    "Vigila TA, ECG y perfusión; si aparece inestabilidad por arritmia, cardioversión urgente."
   ]
  },
  "narrowirregular": {
   "tone": "warning",
   "title": "Estable · QRS estrecho irregular",
   "summary": "Considera FA, flutter variable u otra arritmia; el tratamiento depende del ECG y contexto.",
   "actions": [
    "No administrar adenosina automáticamente para ritmo irregular. Evaluar control de frecuencia/ritmo según diagnóstico, función ventricular y contraindicaciones.",
    "En FA/flutter estable, revisar duración, riesgo tromboembólico y anticoagulación antes de cardioversión programada; tabla de energía no indica descarga.",
    "Si arritmia causa inestabilidad, no retrasar cardioversión urgente por anticoagulación."
   ]
  },
  "wideregular": {
   "tone": "warning",
   "title": "Estable · QRS ancho regular monomórfico",
   "summary": "Tratar como posible TV hasta aclarar diagnóstico. Solicitar experto y preparar cardioversión si deteriora.",
   "actions": [
    "Monitor, IV, ECG de 12 derivaciones. Considerar adenosina solo si estable, regular y monomórfica, con indicación y contraindicaciones revisadas.",
    "Considerar infusión antiarrítmica según diagnóstico y protocolo; no usar verapamilo/diltiazem en QRS ancho no aclarado.",
    "Si inestable, cardioversión sincronizada; si TV polimórfica sostenida, desfibrilación."
   ]
  },
  "wideirregular": {
   "tone": "warning",
   "title": "QRS ancho irregular · evaluación experta urgente",
   "summary": "Puede ser FA preexcitada, TV polimórfica u otro ritmo peligroso; no tratar por frecuencia aislada.",
   "actions": [
    "No dar adenosina ni bloqueadores del nodo AV en QRS ancho irregular no aclarado; evitar amiodarona IV si sospecha FA preexcitada.",
    "Monitorizar y preparar descarga. TV polimórfica sostenida: desfibrilación inmediata. Si inestable por otra arritmia sincronizable, cardioversión urgente.",
    "Reevalúa pulso y perfusión; si pierde pulso, ruta de paro."
   ]
  },
  "evaluate": {
   "tone": "warning",
   "title": "Taquicardia compensatoria · tratar causa",
   "summary": "Respuesta sinusal a hipovolemia, hipoxia, sepsis, dolor, fiebre o anemia no se corrige con cardioversión rutinaria.",
   "actions": [
    "Identifica y trata desencadenante; completa ABCDE y evaluación dirigida.",
    "Repite ECG, TA y perfusión; si cambia el ritmo o surge compromiso por arritmia primaria, reevaluación inmediata."
   ]
  },
  "assess": {
   "tone": "warning",
   "title": "Datos insuficientes · no seleccionar descarga a ciegas",
   "summary": "La incertidumbre no permite asumir estabilidad ni elegir energía sin valoración. Activa apoyo experto.",
   "actions": [
    "Si inconsciente y sin respiración normal, comprueba pulso ≤10 s; si no es definido, inicia RCP sin esperar la aplicación.",
    "Si pulso y estado crítico por arritmia, sigue ACLS con equipo; si no se logra sincronizar a tiempo, descarga no sincronizada. TV polimórfica sostenida: desfibrilación.",
    "Si estable, obtén ECG, TA, SpO₂ y perfusión, identifica ritmo y consulta."
   ]
  }
 }
});
custom({
 "id": "post-paro",
 "icon": "🫁",
 "category": "Reanimación",
 "title": "Cuidados post-paro · ROSC 2025",
 "subtitle": "Metas fisiológicas, etiología, temperatura y neuropronóstico",
 "scope": "Adultos ≥18 años; personal capacitado en reanimación. No extrapolar a pediatría, embarazo, intoxicaciones o circunstancias especiales sin protocolo específico. Referencias generales, no órdenes ni control de equipos. Solo tras retorno confirmado de circulación espontánea; si pierde pulso, volver a paro.",
 "urgency": "crítica",
 "time": "2 decisiones",
 "sources": [
  {
   "label": "AHA · Algoritmo post-paro",
   "url": "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-PCAC-250527.pdf",
   "year": "2025"
  },
  {
   "label": "AHA · Post-Cardiac Arrest Care",
   "url": "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/post-cardiac-arrest-care",
   "year": "2025"
  }
 ],
 "start": "danger",
 "nodes": {
  "danger": {
   "question": "Tras ROSC confirmado: ¿hay hipoxia, hipotensión, arritmia grave o hipoperfusión persistente?",
   "hint": "No esperar esta respuesta para tratar ABC. Verificar pulso, vía aérea, capnografía, oxigenación, ventilación y perfusión. Si vuelve a perder pulso, iniciar RCP, no seguir ruta post-ROSC.",
   "choices": [
    {
     "label": "Sí · inestabilidad post-ROSC",
     "next": "critical",
     "tone": "danger"
    },
    {
     "label": "No · estabilización en curso",
     "next": "screen"
    },
    {
     "label": "No puedo determinarlo",
     "next": "assess",
     "tone": "warning"
    }
   ]
  },
  "screen": {
   "question": "Con soporte en curso: ¿sigue órdenes fuera de sedación y bloqueo neuromuscular?",
   "hint": "Valorar cuando sea posible sin confusores. Si no sigue órdenes o no es evaluable, iniciar estrategia de control térmico y evaluación neurológica; no usar respuesta aislada para pronóstico.",
   "choices": [
    {
     "label": "No o no valorable",
     "next": "urgent",
     "tone": "warning"
    },
    {
     "label": "Sí · responde a órdenes",
     "next": "evaluate"
    },
    {
     "label": "Información insuficiente",
     "next": "urgent",
     "tone": "warning"
    }
   ]
  }
 },
 "outcomes": {
  "critical": {
   "tone": "danger",
   "title": "Inestabilidad post-ROSC · soporte avanzado",
   "summary": "Resucitación continúa tras recuperar pulso: corregir hipoxemia, ventilación y perfusión simultáneamente, con búsqueda etiológica.",
   "actions": [
    "Asegurar vía aérea, confirmar tubo con capnografía si procede; FiO₂ 100% hasta medición fiable, luego SpO₂ 90–98% (PaO₂ 60–105 mmHg); PaCO₂ 35–45 mmHg salvo acidemia grave; PAM ≥65 mmHg. ECG de 12 derivaciones y diagnóstico causal.",
    "Fluidos y/o vasopresor titulado según fenotipo; AHA no privilegia un vasopresor universal. Considerar intervención coronaria urgente si elevación ST persistente, choque cardiogénico, arritmias ventriculares refractarias/recurrentes o isquemia grave.",
    "Si no sigue órdenes o no puede valorarse sin sedación/bloqueo: control protocolizado de temperatura 32–37.5 °C, iniciar cuanto antes y mantener al menos 36 h en quienes no responden; EEG y evaluación de crisis. Neuropronóstico multimodal diferido, al menos 72 h tras normotermia y retirada de sedación/confusores.",
    "Tras estabilizar, repetir valoración; si pierde pulso, RCP inmediata."
   ]
  },
  "urgent": {
   "tone": "warning",
   "title": "No sigue órdenes o no valorable · cuidados intensivos",
   "summary": "Necesita cuidados críticos y evaluación neurológica protocolizada; no establecer pronóstico precoz.",
   "actions": [
    "Asegurar vía aérea, confirmar tubo con capnografía si procede; FiO₂ 100% hasta medición fiable, luego SpO₂ 90–98% (PaO₂ 60–105 mmHg); PaCO₂ 35–45 mmHg salvo acidemia grave; PAM ≥65 mmHg. ECG de 12 derivaciones y diagnóstico causal.",
    "Si no sigue órdenes o no puede valorarse sin sedación/bloqueo: control protocolizado de temperatura 32–37.5 °C, iniciar cuanto antes y mantener al menos 36 h en quienes no responden; EEG y evaluación de crisis. Neuropronóstico multimodal diferido, al menos 72 h tras normotermia y retirada de sedación/confusores.",
    "Evitar glucemia menor de 70 o mayor de 180 mg/dL; valorar indicación de coronariografía y tratar causa/complicaciones."
   ]
  },
  "evaluate": {
   "tone": "warning",
   "title": "Sigue órdenes · cuidados críticos y causa",
   "summary": "La recuperación de conciencia no autoriza alta ni elimina riesgo de nuevo paro.",
   "actions": [
    "Asegurar vía aérea, confirmar tubo con capnografía si procede; FiO₂ 100% hasta medición fiable, luego SpO₂ 90–98% (PaO₂ 60–105 mmHg); PaCO₂ 35–45 mmHg salvo acidemia grave; PAM ≥65 mmHg. ECG de 12 derivaciones y diagnóstico causal.",
    "Tratar etiología, valorar intervención coronaria según criterios, controlar glucemia (evitar <70 y >180 mg/dL), vigilar recurrencia y complicaciones.",
    "Reevaluar estado neurológico y perfusión; plan de rehabilitación y seguimiento individualizado."
   ]
  },
  "assess": {
   "tone": "warning",
   "title": "Datos insuficientes · estabilizar y reevaluar",
   "summary": "No omitir soporte ni considerar pronóstico sin confirmar situación fisiológica y neurológica.",
   "actions": [
    "Asegurar vía aérea, confirmar tubo con capnografía si procede; FiO₂ 100% hasta medición fiable, luego SpO₂ 90–98% (PaO₂ 60–105 mmHg); PaCO₂ 35–45 mmHg salvo acidemia grave; PAM ≥65 mmHg. ECG de 12 derivaciones y diagnóstico causal.",
    "Si no sigue órdenes o no puede valorarse sin sedación/bloqueo: control protocolizado de temperatura 32–37.5 °C, iniciar cuanto antes y mantener al menos 36 h en quienes no responden; EEG y evaluación de crisis. Neuropronóstico multimodal diferido, al menos 72 h tras normotermia y retirada de sedación/confusores.",
    "Si pierde pulso, iniciar RCP; consulta equipo de cuidados críticos."
   ]
  }
 }
});
simple({id:'choque-indiferenciado',icon:'🩸',cat:'Reanimación',title:'Choque indiferenciado',sub:'Séptico, cardiogénico, hipovolémico u obstructivo',priority:'crítica',sources:['SSC','AHA'],
 red:'hipoperfusión, piel moteada, oliguria, conciencia alterada, lactato alto o hipotensión con deterioro',
 redHint:'El choque no exige hipotensión; integrar perfusión, ecografía a pie de cama, ECG, Hb/lactato y antecedentes. No dar cargas indiscriminadas en edema pulmonar/taponamiento.',
 critTitle:'🚨 Choque: reanimación y fenotipificación',crit:'Paciente en falla circulatoria; requiere soporte inmediato y búsqueda de mecanismo.',critA:'ABCDE, monitorización y accesos; examinar sangrado, sepsis, corazón, pulmón y obstrucción con POCUS si disponible.',critB:'Resucitar según fenotipo y respuesta; considerar vasoactivos, hemoderivados o control de foco sin retrasos.',
 yellow:'signos de mala perfusión compensada o posible causa de choque sin hipotensión sostenida',
 yellowHint:'Tendencia de frecuencia, llenado capilar, diuresis y lactato son útiles, pero ninguna variable sola establece etiología.',
 yes:'Evaluación hemodinámica seriada y preparación de reanimación.',yesA:'Buscar foco séptico, hemorragia, SCA, TEP, taponamiento o tensión intratorácica.',yesB:'Reevaluar líquidos/vasoactivos y criterio UCI en función de respuesta y comorbilidades.',
 normal:'Valores iniciales normales no excluyen choque oculto ni evolución a falla circulatoria.',normalA:'Tomar signos vitales seriados, perfusión y evaluación dirigida.',normalB:'Escalar si aumenta lactato, cae diuresis o se altera estado mental.'});
simple({id:'sepsis-choque',icon:'🦠',cat:'Reanimación',title:'Sepsis y choque séptico · SSC 2026',sub:'Antimicrobianos oportunos, perfusión, cultivos y foco',priority:'crítica',sources:['SSC'],
 red:'infección probable con shock, hipoperfusión o falla orgánica progresiva',
 redHint:'La sepsis es diagnóstico clínico; no esperar un biomarcador ni un score aislado. Antibioterapia inmediata en shock probable, tomando cultivos si no generan demora.',
 critTitle:'🚨 Choque séptico: antibióticos y reanimación',crit:'Sepsis con inestabilidad: priorizar antimicrobianos, hemodinamia y control de foco según SSC 2026.',critA:'Cultivos antes de antibiótico si no retrasan; antibiótico IV oportuno adaptado al foco, resistencia, alergias y riesgo de MDR.',critB:'Cristaloides guiados por respuesta y tolerancia, vasopresor temprano si persiste hipotensión; considerar comienzo concomitante si shock inestable.',critC:'Buscar drenaje/control de foco e ingreso UCI; desescalar según microbiología.',
 yellow:'infección probable con disfunción orgánica sin shock o datos que exigen valoración de sepsis',
 yellowHint:'Identificar foco y probabilidad de infección bacteriana; documentar estado circulatorio, oxigenación, riñón, estado mental y lactato según contexto.',
 yes:'Evaluar y tratar sepsis sin shock según probabilidad y evolución.',yesA:'Iniciar antibióticos en el tiempo recomendado para sepsis probable, según gravedad y diagnóstico diferencial.',yesB:'Buscar foco/cultivos e iniciar vigilancia de perfusión, órgano diana y respuesta.',
 normal:'Ausencia de criterios de sepsis no excluye infección ni enfermedad no infecciosa potencialmente grave.',normalA:'Investigar alternativas y foco con evaluación clínica completa.',normalB:'Reevaluar si hay deterioro, hipotensión, encefalopatía u oliguria.'});
simple({id:'anafilaxia-adulto',icon:'🚨',cat:'Reanimación',title:'Anafilaxia del adulto',sub:'Adrenalina IM inmediata; evitar retrasos y vías erróneas',priority:'crítica',sources:['ANAPH','AHA'],
 red:'exposición posible con compromiso respiratorio, circulatorio, laringeo o anafilaxia clínica probable',
 redHint:'No esperar hipotensión o urticaria para tratar. La adrenalina IM en muslo es primera línea; vía/concentración diferentes del paro IV/IO.',
 critTitle:'🚨 Adrenalina IM y ABCDE',crit:'Anafilaxia probable con compromiso vital requiere adrenalina intramuscular inmediata.',critA:'Adrenalina IM apropiada a edad/peso y presentación, oxigenar, colocar al paciente según perfusión y pedir ayuda de reanimación.',critB:'Líquidos y soporte de vía aérea según respuesta; los antihistamínicos/corticoides no sustituyen adrenalina.',
 yellow:'manifestaciones alérgicas de progresión o síntomas sistémicos tras posible alérgeno',
 yellowHint:'La evolución puede ser impredecible y bifásica. Diferenciar urticaria aislada de anafilaxia y revisar tiempo desde exposición.',
 yes:'Vigilancia y decisión clínica por evolución; si aparece anafilaxia, adrenalina IM sin demora.',yesA:'Reexaminar respiración, voz, perfusión y síntomas GI/sistémicos.',yesB:'Definir observación, educación y seguimiento según gravedad; no dar de alta desde esta ruta.',
 normal:'No toda reacción cutánea es anafilaxia; vigilar y documentar criterios de retorno.',normalA:'Confirmar síntomas y posibles desencadenantes.',normalB:'Activar vía de anafilaxia ante compromiso respiratorio/circulatorio.'});
simple({id:'choque-cardiogenico',icon:'🫀',cat:'Cardiovascular',title:'Choque cardiogénico',sub:'Hipoperfusión por falla de bomba, POCUS y soporte escalonado',priority:'crítica',sources:['ACS','AHA_HF'],
 red:'hipoperfusión con edema pulmonar, isquemia, falla de bomba o arritmia inestable',
 redHint:'POCUS/eco y ECG para diferenciar disfunción ventricular, taponamiento y shock mixto. No dar cargas de líquidos a ciegas.',
 critTitle:'🚨 Shock cardiogénico: equipo de choque',crit:'Requiere valoración cardiológica/UCI inmediata, identificación de causa y soporte perfusional.',critA:'Monitorizar oxigenación/ECG/perfusión, realizar eco cuando disponible y buscar SCA o arritmia.',critB:'Vasoactivos e inotrópicos titulados a fenotipo y respuesta, revascularización urgente si SCA causante; evaluar soporte mecánico en shock refractario.',
 yellow:'congestión pulmonar, troponina/ECG anormales o datos de disfunción ventricular sin hipotensión franca',
 yellowHint:'Congestión, hipoperfusión y presiones de llenado varían; distinguir shock derecho/izquierdo y sepsis concomitante.',
 yes:'Insuficiencia cardiaca aguda con alto riesgo: valoración hospitalaria y hemodinámica.',yesA:'ECG, troponina, ecocardiograma, balance y función renal.',yesB:'Guiar descongestión o soporte según perfusión, evitando hipotensión iatrogénica.',
 normal:'Ante sospecha persistente de disfunción cardiaca seguir evaluación cardiológica y ECG seriado.',normalA:'Buscar causas alternativas de disnea e hipotensión.',normalB:'Reevaluar perfusión y signos vitales si progresa.'});
simple({id:'sindrome-coronario',icon:'❤️',cat:'Cardiovascular',title:'Síndrome coronario agudo · ACC/AHA 2025',sub:'ECG rápido, STEMI y estrategia invasiva sin demoras',priority:'crítica',sources:['ACS'],
 red:'dolor/isquemia con shock, edema pulmonar, arritmia grave o elevación ST compatible con oclusión coronaria',
 redHint:'ECG de 12 derivaciones urgente y repetido cuando corresponda. No retrasar reperfusión por troponina si oclusión coronaria probable.',
 critTitle:'🚨 Activar código infarto/reperfusión',crit:'El IAM con elevación ST o SCA inestable necesita circuito de reperfusión/angiografía urgente.',critA:'ABCDE, ECG y contacto cardiología/hemodinamia; determinar si ICP primaria factible o estrategia de reperfusión local apropiada.',critB:'Antiagregación/anticoagulación ajustadas a diagnóstico y contraindicaciones; no dar fibrinolíticos sin descartar disección aórtica y evaluar riesgos.',
 yellow:'dolor sugestivo con cambios isquémicos, troponina dinámica o alto riesgo clínico sin elevación ST',
 yellowHint:'Riesgo de NSTEMI/angina inestable: ECG seriado y troponinas según protocolo; evaluar hipotensión, sangrado y terapias antitrombóticas.',
 yes:'SCA sin elevación ST probable: riesgo y manejo cardiológico temprano.',yesA:'Troponina seriada, ECG repetido y estratificación de riesgo/complicaciones.',yesB:'Elegir estrategia invasiva y fármacos antitrombóticos tras revisar sangrado, alergias y etiología.',
 normal:'ECG y troponina iniciales normales no descartan todo SCA en fase temprana.',normalA:'Considerar diagnósticos alternativos letales: disección, TEP, neumotórax.',normalB:'Seguir regla de descarte validada y observación cuando corresponda.'});
simple({id:'edema-agudo-pulmon',icon:'🌊',cat:'Cardiovascular',title:'Edema agudo pulmonar cardiogénico',sub:'Oxígeno/VNI, congestión, perfusión y urgencia hipertensiva',priority:'crítica',sources:['AHA_HF','RSI'],
 red:'edema pulmonar con fatiga, hipoxemia grave, hipotensión o fracaso ventilatorio',
 redHint:'Distinguir congestión hipertensiva de shock cardiogénico. La VNI exige conciencia y protección de vía aérea adecuadas; no retrasar intubación cuando falla.',
 critTitle:'🚨 Soporte respiratorio y hemodinámico',crit:'Edema pulmonar con falla respiratoria o choque requiere soporte urgente e identificación del precipitante.',critA:'Oxigenación y considerar presión positiva si candidata; monitor ECG y presión, ecografía y preparación de vía aérea experta.',critB:'En hipertensión con congestión considerar vasodilatación apropiada; en hipoperfusión evitar vasodilatadores/diuréticos indiscriminados y priorizar perfusión.',
 yellow:'ortopnea, crepitantes y signos de sobrecarga con trabajo respiratorio aumentado',
 yellowHint:'Considerar SCA, FA rápida, crisis hipertensiva, valvulopatía e insuficiencia renal; BNP/eco e imagen ayudan.',
 yes:'Descompensación congestiva: tratamiento dirigido a presión/perfusión.',yesA:'Valorar oxígeno, VNI, tratamiento de congestión y causa precipitante según hemodinamia.',yesB:'Vigilar diuresis, electrólitos, ECG y trabajo respiratorio; escalar si no responde.',
 normal:'Explorar alternativas: EPOC, neumonía, TEP, ARDS y otras causas de disnea.',normalA:'Reexaminar signos vitales y prueba dirigida.',normalB:'Reevaluar urgencia de ingreso si persiste dificultad respiratoria.'});
simple({id:'tromboembolia-pulmonar',icon:'🫁',cat:'Cardiovascular',title:'Tromboembolia pulmonar aguda · AHA 2026',sub:'Inestabilidad, sospecha clínica, imagen y reperfusión',priority:'crítica',sources:['PE'],
 red:'TEP sospechada con shock, síncope inestable, paro o insuficiencia derecha aguda',
 redHint:'El paciente inestable puede no tolerar traslado a tomografía. POCUS y eco apoyan, pero no sustituyen la integración clínica; considerar contraindicación a anticoagulación.',
 critTitle:'🚨 TEP de alto riesgo: respuesta multidisciplinaria',crit:'Hipotensión/choque con sospecha fuerte de TEP requiere tratamiento y consideración urgente de reperfusión.',critA:'ABCDE, apoyo UCI y PERT/cardiología, eco a pie de cama si disponible y hemodinamia orientada a falla de VD.',critB:'Decidir anticoagulación y trombólisis/trombectomía/embolectomía según diagnóstico probable, riesgo hemorrágico y recursos; no usar fibrinolítico sin evaluación experta.',
 yellow:'disnea súbita, dolor pleurítico, hipoxemia, TVP o probabilidad clínica elevada en paciente estable',
 yellowHint:'Usar probabilidad preprueba (Wells/Ginebra), dímero D en apropiados y angioTC según algoritmo. Dímero D no descarta en alta probabilidad.',
 yes:'Estable con TEP posible: estratificar y obtener diagnóstico.',yesA:'Aplicar probabilidad preprueba; solicitar imagen/laboratorio por riesgo y contraindicaciones.',yesB:'Evaluar indicación/elección de anticoagulante y necesidad de hospitalización por riesgo de deterioro.',
 normal:'Baja sospecha y pruebas negativas conforme a vía validada exigen explorar otras causas; un resultado aislado no autoriza alta.',normalA:'Considerar SCA, neumotórax, infección y patología vascular.',normalB:'Reevaluar ante taquicardia, hipoxemia o síncope.'});
simple({id:'diseccion-aortica',icon:'🩻',cat:'Cardiovascular',title:'Síndrome aórtico agudo',sub:'Dolor desgarrante, déficit de pulso y cirugía urgente',priority:'crítica',sources:['ACS','BP'],
 red:'dolor torácico/dorsal súbito con déficit de pulso, síncope, shock, síntomas neurológicos o sospecha de disección proximal',
 redHint:'No confundir disección con SCA ni dar fibrinólisis/anticoagulantes por rutina antes de valorarla. Evaluar imagen urgente y cirugía vascular/cardiotorácica.',
 critTitle:'🚨 Sospecha de disección aórtica de alto riesgo',crit:'Se requiere imagen y evaluación quirúrgica inmediata sin esperar troponina u otros resultados accesorios.',critA:'ABCDE, monitor, analgesia y control de impulso aórtico por equipo entrenado cuando hemodinámicamente apropiado.',critB:'Coordinar angioTC/eco según estabilidad y referencia para cirugía/endovascular urgente; evitar antitrombóticos no indicados.',
 yellow:'dolor abrupto de alta intensidad, asimetría de pulsos, mediastino anormal o factores predisponentes',
 yellowHint:'La ausencia de todos los signos clásicos NO descarta disección. Tomografía con protocolo aórtico si está indicada.',
 yes:'Evaluación inmediata de aorta y riesgo.',yesA:'Confirmar sospecha clínica, función renal, estabilidad e imagen apropiada.',yesB:'Interconsulta cardio/vascular, monitor y analgesia mientras se resuelve diagnóstico.',
 normal:'Si sospecha persiste, valorar diagnósticos letales alternativos y examen vascular seriado.',normalA:'Descartar SCA/TEP/esofágico según hallazgos.',normalB:'Reevaluar si reaparece dolor intenso o alteración perfusional.'});
simple({id:'emergencia-hipertensiva',icon:'🩺',cat:'Cardiovascular',title:'Emergencia hipertensiva',sub:'Lesión de órgano diana, no solo cifras de presión',priority:'crítica',sources:['BP','STROKE','ICH'],
 red:'elevación marcada de PA CON edema pulmonar, encefalopatía, disección, SCA, LRA aguda o lesión vascular activa',
 redHint:'La emergencia se define por lesión aguda de órgano blanco, no por cifra aislada. En disección, ictus, hemorragia intracerebral y embarazo las metas difieren.',
 critTitle:'🚨 PA alta con órgano diana: UCI y control específico',crit:'Se requiere tratamiento parenteral titulado y monitorización del órgano afectado, sin reducciones bruscas no indicadas.',critA:'Confirmar PA con técnica adecuada, evaluar ECG, neurología, pulmones, riñón y fondo según contexto.',critB:'Elegir antihipertensivo IV y velocidad por síndrome; evitar reducción excesiva de perfusión cerebral/coronaria.',
 yellow:'PA muy elevada persistente SIN lesión aguda demostrada o síntomas que requieren estudio dirigido',
 yellowHint:'No medicalizar una cifra con fármacos IV sin evidencia de daño agudo; identificar dolor, abstinencia y pseudoelevación.',
 yes:'Hipertensión severa sin daño confirmado: estudio y tratamiento gradual.',yesA:'Confirmar técnica/mediciones y buscar lesión aguda según síntomas.',yesB:'Modificar tratamiento y plan de seguimiento según perfil; no bajar bruscamente la presión sin indicación.',
 normal:'La PA normal al momento de una sola medición no excluye lesión vascular en curso.',normalA:'Repetir mediciones y buscar causa de síntomas.',normalB:'Escalar si aparece déficit neurológico, dolor torácico o falla cardiaca.'});
})(typeof window!=='undefined'?window:globalThis);

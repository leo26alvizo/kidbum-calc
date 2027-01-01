/* Pharma PRO · illustrative presentation reference. No dosing or product equivalence. */
(function(root){'use strict';
const catalogUrl='https://www.pisa.com.mx/wp-content/uploads/2022/05/KAL0111_MINI_VADEMECUM_04092020_SSA.pdf';
const atlas='./assets/pharma-pisa-atlas.jpg';
// Exact record IDs only. Each cell is an example of a historical brand, never a substitute for its current label.
const entries=[
['mometasona',0,'Alegoria',10,'Suspensión nasal'],['amikacina',1,'AMK',11,'Solución inyectable'],['amoxicilina-clavulanato',2,'Amoxiclav',11,'Presentaciones orales'],
['enoxaparina',4,'Bolentax',12,'Jeringas prellenadas'],['buprenorfina',5,'Brospina',13,'Solución inyectable'],['nalbufina',7,'Bufigen',14,'Solución inyectable'],
['zolmitriptan',8,'Carimpa',14,'Tabletas dispersables'],['ceftriaxona',10,'Cefaxona IV',15,'Presentación intravenosa'],['paroxetina',11,'Chipten',16,'Tabletas'],
['ciprofloxacino',12,'Ciprobac',16,'Presentación intravenosa'],['rasagilina',14,'Dardaren',17,'Tabletas'],['dexametasona',15,'Decorex',18,'Tabletas'],['pregabalina',16,'Dismedox',18,'Cápsulas'],
['duloxetina',18,'Dulpicap',19,'Cápsulas de liberación prolongada'],
['sertralina',20,'Equivac',20,'Tabletas'],['lamotrigina',21,'Fenebra',21,'Tabletas'],['metformina',22,'Ficonax',21,'Tabletas'],['fluconazol',23,'Flucoxan',22,'Solución inyectable'],['kb58-fluconazol-iv',23,'Flucoxan',22,'Solución inyectable'],
['levofloxacino',24,'Fluoning',22,'Tabletas'],['olanzapina',25,'Fontanivio',23,'Tabletas'],['insulina-glargina',26,'Galactus',23,'Presentaciones de insulina glargina; verificar concentración y dispositivo'],
['heparina',28,'Inhepar',24,'Heparina sódica no fraccionada inyectable'],['insulina-nph',30,'Insulex N',25,'Suspensión inyectable NPH'],['insulina-regular',31,'Insulex R',26,'Solución inyectable de insulina humana regular'],
['aciclovir',32,'Isavir',26,'Liofilizado inyectable'],['escitalopram',33,'Lamobrigan',27,'Tabletas'],['budesonida',34,'Libonide',27,'Suspensión para nebulización'],
['kb58-irbesartan',36,'Lullent',28,'Tabletas'],['venlafaxina',37,'Mazda',29,'Cápsulas de liberación prolongada'],['montelukast',39,'Montipedia CR',30,'Comprimidos'],
['pramipexol',40,'Mepimer',30,'Tabletas'],['aripiprazol',41,'Motruxia',31,'Tabletas'],['memantina',42,'Muvixden',31,'Tabletas'],['cefalexina',44,'Naxifelar',32,'Cápsulas y suspensión'],
['levotiroxina',45,'Noralcodex',33,'Tabletas'],['ketorolaco',46,'Onemer',33,'Solución inyectable'],['kb58-clonazepam',47,'Panazeclox',34,'Tabletas y solución oral'],
['donepezilo',48,'Pegden',34,'Tabletas'],['fexofenadina',49,'Pirquet',35,'Comprimidos'],['levetiracetam',52,'Pisarpek',36,'Tabletas'],['kb84-ezetimiba-simvastatina',53,'Pisatine HC',37,'Tabletas combinadas'],
['fluoxetina',54,'Pisaurit',37,'Cápsulas'],['kb84-olanzapina-fluoxetina',55,'Pisaurit Fon',38,'Cápsulas combinadas'],['moxifloxacino',56,'Pixiriv',38,'Tabletas'],
['lorazepam',57,'Plimbox',39,'Tabletas'],['risperidona',58,'Reskizof',39,'Tabletas y solución oral'],['rosuvastatina',59,'Robotek',40,'Tabletas'],['pantoprazol',64,'Supacid',42,'Tabletas de liberación retardada'],
['losartan',65,'Takilpam',43,'Comprimidos'],['kb84-losartan-hidroclorotiazida',66,'Takilpam Urti',43,'Comprimidos combinados'],['atorvastatina',67,'Teinemia',44,'Tabletas'],
['telmisartan',68,'Telarteq',44,'Tabletas'],['kb84-telmisartan-hidroclorotiazida',69,'Telarteq Urti',45,'Tabletas combinadas'],['hidroxizina',70,'Torefega',45,'Tabletas'],
['kb58-ursodiol',71,'Tripsix',46,'Cápsulas'],['loratadina',72,'Urtisin',46,'Jarabe'],['kb58-somatropina',76,'Xerendip',48,'Liofilizado inyectable; verificar envase y concentración']
];
// Do not attach photos of combinations to single-ingredient records, of a different insulin formulation, or of a different route.
const byId=Object.freeze(Object.fromEntries(entries.map(([id,cell,brand,page,form])=>[id,Object.freeze({cell,brand,page,form})])));
const generatedAtlas='./assets/pharma-recreated-atlas.png';
const online=Object.freeze({
 cefazolina:{brand:'Cefazolina Normon',form:'1 g · vial para uso IV, España',image:'https://botplusweb.farmaceuticos.com/Documentos/AEMPS/Fotos/111860/full/64849_materialas.jpg',source:'https://www.normon.com/producto/cefazolina-normon/',credit:'Normon / BOT PLUS'},
 amoxicilina:{brand:'Amoxil',form:'250 mg/5 mL · suspensión oral',image:'https://i5-mx.walmartimages.com/samsmx/images/product-images/img_large/000042594-1l.jpg',source:'https://www.medicamentosplm.com/Home/productos/amoxil_suspension/64/101/6284/194',credit:'Amoxil · foto de catálogo'},
 ibuprofeno:{brand:'Motrin Infantil',form:'Suspensión oral · ejemplo comercial',image:'https://i5.walmartimages.com/asr/e66a3881-c5d8-4780-86c7-61f51b82ead4.83f74266f258f95f43493e32fe68f219.jpeg',source:'https://i5.walmartimages.com/asr/e66a3881-c5d8-4780-86c7-61f51b82ead4.83f74266f258f95f43493e32fe68f219.jpeg',credit:'Motrin · foto de catálogo'},
 paracetamol:{brand:'Tempra Infantil',form:'Jarabe oral · ejemplo comercial',image:'https://resources.claroshop.com/medios-plazavip/s2/12248/1613651/5f3751d0a9720-9b2baec9-0608-471a-85fb-e0dce74c2675-1600x1600.jpg',source:'https://resources.claroshop.com/medios-plazavip/s2/12248/1613651/5f3751d0a9720-9b2baec9-0608-471a-85fb-e0dce74c2675-1600x1600.jpg',credit:'Tempra · foto de catálogo'}
});
const recreatedCells=Object.freeze({package:0,blister:1,bottle:2,vial:3,drops:4,tube:5,inhaler:6,patch:7,suppository:8});
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function formFor(med){
 const n=normalize(med.name),mx=root.KidBumPharmaUnified?.presentations(med.id)||[],docs=(root.KidBumPharmaUnified?.related(med.id)||[]).filter(r=>r.ids.length===1),s=normalize(mx.map(x=>x.presentation).join(' ')),d=normalize(docs.map(x=>x.name+' '+x.dose+' '+x.cautions).join(' '));
 if(med.id==='cefazolina')return 'vial';
 if(med.id==='paracetamol'||med.id==='ibuprofeno'||med.id==='amoxicilina')return 'bottle';
 if(/oftalm|otico|colirio|gotas/.test(n))return 'drops';
 if(/inhalad|nebuliz|nasal|aerosol/.test(n))return 'inhaler';
 if(/topica|topico|crema|unguento|gel|pomada/.test(n))return 'tube';
 if(/parche|transderm/.test(n))return 'patch';
 if(/supositorio|rectal/.test(n))return 'suppository';
 if(/(?:\biv\b|\bim\b|inyect|insulina|ampula|ampolla|parenteral)/.test(n))return 'vial';
 if(/jarabe|suspension|solucion oral|mg\s*\/\s*5\s*ml/.test(s))return 'bottle';
 if(/inyect|ampula|ampolla|\biv\b|\bim\b/.test(s))return 'vial';
 if(/tableta|comprimido|capsula/.test(s))return 'blister';
 if(/gota|gotero/.test(s))return 'drops';
 if(/crema|unguento|gel/.test(s))return 'tube';
 if(/(?:\btabletas?\b|\bcapsulas?\b|\bcomprimidos?\b)/.test(d))return 'blister';
 return 'package';
}
function descriptor(med){const photo=byId[med.id],external=online[med.id];return photo?{kind:'photo',...photo}:external?{kind:'online-photo',...external,fallback:formFor(med)}:{kind:'recreation',form:formFor(med),cell:recreatedCells[formFor(med)]}}
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
function render(med){
 const data=descriptor(med),fig=el('figure',undefined,'pharma-packshot'),tile=el('div',undefined,'pharma-packshot-tile'),caption=el('figcaption','Recreación IA','pharma-packshot-caption');
 const form=formFor(med),cell=recreatedCells[form]??0,base=el('img',undefined,'pharma-packshot-recreated');
 fig.dataset.packKind='recreation';tile.setAttribute('role','img');tile.setAttribute('aria-label','Recreación digital de envase; no identifica el medicamento');fig.title='Imagen creada por IA, compartida por tipo de presentación. No es una fotografía de '+med.name+' ni confirma su forma, marca, concentración o disponibilidad.';
 base.alt='';base.setAttribute('aria-hidden','true');base.decoding='async';base.style.left=(-100*(cell%3))+'%';base.style.top=(-100*Math.floor(cell/3))+'%';base.src=generatedAtlas;tile.append(base);fig.append(tile,caption);
 const markPhoto=(label,detail,credit,url,kind)=>{tile.setAttribute('aria-label',label+' · '+detail+' · foto de referencia');fig.dataset.packKind=kind;caption.replaceChildren(el('span',label,'pharma-packshot-brand'));const a=el('a',credit,'pharma-packshot-source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';caption.append(a);fig.title=detail+' · Ejemplo comercial. No confirma disponibilidad, equivalencia ni dosis. Verificar el envase real.';};
 if(data.kind==='photo'||data.kind==='online-photo'){
  const external=data.kind==='online-photo',img=el('img',undefined,external?'pharma-packshot-external':'pharma-packshot-original');img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';if(external)img.referrerPolicy='no-referrer';else{img.style.left=(-100*(data.cell%8))+'%';img.style.top=(-100*Math.floor(data.cell/8))+'%';}
  const load=()=>{tile.classList.add('photo-ready');img.classList.add('is-loaded');base.hidden=true;markPhoto(data.brand,data.form,external?data.credit:'PiSA 2020',external?data.source:catalogUrl+'#page='+data.page,data.kind);};
  img.addEventListener('load',load,{once:true});img.addEventListener('error',()=>{img.remove();},{once:true});tile.append(img);img.src=external?data.image:atlas;if(img.complete&&img.naturalWidth)load();
 }
 return fig;
}
root.KidBumPharmaPackshots=Object.freeze({byId,online,descriptor,formFor,render,atlas,generatedAtlas,catalogUrl,recreatedCells});
})(typeof window!=='undefined'?window:globalThis);

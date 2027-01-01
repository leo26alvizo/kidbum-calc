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
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function formFor(med){
 const n=normalize(med.name),mx=root.KidBumPharmaUnified?.presentations(med.id)||[],s=normalize(mx.map(x=>x.presentation).join(' '));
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
 return 'package';
}
function descriptor(med){const photo=byId[med.id];return photo?{kind:'photo',...photo}:{kind:'illustration',form:formFor(med)}}
const shapes={
 package:'M18 25 47 13 77 25 47 38Z M18 25v42l29 14 30-14V25 M47 38v43 M27 41l11 5v9l-11-5Z M56 50l13-6 M56 56l13-6',
 blister:'M20 18h54a6 6 0 0 1 6 6v49a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6Z M30 27a8 8 0 1 0 0 16 8 8 0 1 0 0-16 M60 27a8 8 0 1 0 0 16 8 8 0 1 0 0-16 M30 54a8 8 0 1 0 0 16 8 8 0 1 0 0-16 M60 54a8 8 0 1 0 0 16 8 8 0 1 0 0-16',
 bottle:'M34 15h28v14H34Z M36 29v8l-9 12v30a6 6 0 0 0 6 6h30a6 6 0 0 0 6-6V49l-9-12v-8 M27 56h42 M27 73h42 M43 64h10 M48 59v10',
 vial:'M35 15h26v12H35Z M39 27v10l-9 9v31a6 6 0 0 0 6 6h24a6 6 0 0 0 6-6V46l-9-9V27 M30 54h36 M30 72h36 M43 63h10 M48 58v10',
 drops:'M43 14h10l5 19H38Z M38 33h20v12l10 10v24a5 5 0 0 1-5 5H33a5 5 0 0 1-5-5V55l10-10Z M28 62h40 M48 66c-4 6-6 8-6 11a6 6 0 0 0 12 0c0-3-2-5-6-11Z',
 tube:'M24 15h48l-8 57H32Z M32 72h32v12H32Z M28 29h40 M40 43h16 M48 35v16',
 inhaler:'M32 14h26v33h19v30H31a8 8 0 0 1-8-8V47h9Z M32 26h26 M58 57h19 M40 53v11 M34 59h12',
 patch:'M20 20h56a7 7 0 0 1 7 7v49H27a7 7 0 0 1-7-7Z M62 76V55h21 M33 48h25 M45.5 35.5v25',
 suppository:'M48 14c12 8 21 27 21 42v13a21 21 0 0 1-42 0V56c0-15 9-34 21-42Z M27 63h42'
};
const NS='http://www.w3.org/2000/svg';
function glyph(form){const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 96 96');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(NS,'path');path.setAttribute('d',shapes[form]||shapes.package);svg.append(path);return svg}
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
function render(med){const data=descriptor(med),fig=el('figure',undefined,'pharma-packshot'),tile=el('div',undefined,'pharma-packshot-tile');tile.setAttribute('role','img');tile.setAttribute('aria-label','Ilustración genérica; no identifica el producto');tile.append(glyph(formFor(med)));const caption=el('figcaption','Ilustración genérica','pharma-packshot-caption');fig.dataset.packKind=data.kind;fig.append(tile,caption);
 if(data.kind==='photo'){
  const img=el('img');img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';img.style.left=(-100*(data.cell%8))+'%';img.style.top=(-100*Math.floor(data.cell/8))+'%';
  const load=()=>{tile.classList.add('photo-ready');tile.setAttribute('aria-label',data.brand+' · '+data.form+' · ejemplo histórico de PiSA');caption.replaceChildren(el('span',data.brand,'pharma-packshot-brand'));const a=el('a','PiSA 2020','pharma-packshot-source');a.href=catalogUrl+'#page='+data.page;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Fuente de la fotografía: PiSA 2020, página '+data.page);caption.append(a);fig.title=data.form+' · Ejemplo histórico, no confirma disponibilidad, concentración ni equivalencia.';};
  img.addEventListener('load',load,{once:true});img.addEventListener('error',()=>{img.remove();fig.dataset.packKind='illustration';},{once:true});tile.append(img);img.src=atlas;
  if(img.complete&&img.naturalWidth)load();
 }else fig.title='Ilustración orientativa, no es foto del medicamento ni confirma su forma o presentación.';
 return fig;
}
root.KidBumPharmaPackshots=Object.freeze({byId,descriptor,formFor,render,atlas,catalogUrl});
})(typeof window!=='undefined'?window:globalThis);

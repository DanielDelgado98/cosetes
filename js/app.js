'use strict';
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const parseD=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const fmtD=s=>parseD(s).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const daysAgo=s=>Math.round((parseD(today())-parseD(s))/864e5);
const r05=x=>Math.round(x*2)/2;
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null};
const fmtN=n=>(Math.round(n*10)/10).toLocaleString('es-ES');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);

const LIB={
 'Press banca':['c','Pecho','b'],'Press inclinado mancuernas':['c','Pecho','m'],'Aperturas en polea':['i','Pecho'],'Fondos':['c','Tríceps'],
 'Dominadas':['c','Espalda'],'Remo con barra':['c','Espalda','b'],'Jalón al pecho':['c','Espalda'],'Remo en polea':['c','Espalda'],
 'Press militar':['c','Hombro','b'],'Elevaciones laterales':['i','Hombro','m'],'Face pull':['i','Hombro'],
 'Sentadilla':['c','Pierna','b'],'Peso muerto rumano':['c','Pierna','b'],'Prensa':['c','Pierna'],'Zancadas':['c','Pierna'],'Hip thrust':['c','Pierna','b'],
 'Curl femoral':['i','Pierna'],'Extensión de cuádriceps':['i','Pierna'],'Gemelos de pie':['i','Gemelo'],
 'Curl con barra':['i','Bíceps','b'],'Curl martillo':['i','Bíceps','m'],'Curl inclinado':['i','Bíceps','m'],
 'Press francés':['i','Tríceps'],'Extensión tríceps polea':['i','Tríceps'],
 'Crunch':['i','Core'],'Crunch en polea':['i','Core'],'Elevaciones de piernas colgado':['i','Core'],'Rueda abdominal':['i','Core'],'Pallof press':['i','Core'],

 /* con mancuernas, para cuando no hay barra, máquina o polea libre ('m': el peso es el de cada mancuerna) */
 'Press banca con mancuernas':['c','Pecho','m'],'Aperturas con mancuernas':['i','Pecho','m'],
 'Remo con mancuerna':['c','Espalda','m'],'Pullover con mancuerna':['i','Espalda','m'],
 'Press militar con mancuernas':['c','Hombro','m'],'Pájaros con mancuernas':['i','Hombro','m'],
 'Curl con mancuernas':['i','Bíceps','m'],'Extensión tríceps con mancuerna':['i','Tríceps','m'],'Patada de tríceps':['i','Tríceps','m'],
 'Sentadilla goblet':['c','Pierna','m'],'Sentadilla búlgara':['c','Pierna','m'],'Peso muerto rumano con mancuernas':['c','Pierna','m'],'Gemelos con mancuernas':['i','Gemelo','m'],
 /* biblioteca ampliada. Material: 'b' barra libre (el peso incluye la barra), 's' multipower o máquina de discos
    (solo los discos: la barra guiada o el brazo de la máquina no cuentan), 'm' mancuernas (peso de cada una),
    sin marca = la carga que marca la máquina o la polea, o el total de barras con peso propio distinto (Z, hexagonal) */
 'Press banca inclinado con barra':['c','Pecho','b'],'Press banca declinado con barra':['c','Pecho','b'],'Press banca agarre cerrado':['c','Tríceps','b'],
 'Press banca en multipower':['c','Pecho','s'],'Press inclinado en multipower':['c','Pecho','s'],'Press de pecho en máquina de discos':['c','Pecho','s'],
 'Press de pecho en máquina':['c','Pecho'],'Press inclinado en máquina':['c','Pecho'],'Press declinado con mancuernas':['c','Pecho','m'],
 'Flexiones':['c','Pecho'],'Aperturas en máquina':['i','Pecho'],'Aperturas inclinadas con mancuernas':['i','Pecho','m'],
 'Cruce de poleas alto':['i','Pecho'],'Cruce de poleas bajo':['i','Pecho'],
 'Dominadas supinas':['c','Espalda'],'Dominadas lastradas':['c','Espalda'],'Dominadas asistidas en máquina':['c','Espalda'],
 'Jalón agarre estrecho':['c','Espalda'],'Jalón agarre neutro':['c','Espalda'],'Jalón con brazos rectos':['i','Espalda'],
 'Remo Pendlay':['c','Espalda','b'],'Remo en multipower':['c','Espalda','s'],'Remo en T':['c','Espalda','s'],
 'Remo en máquina':['c','Espalda'],'Remo en máquina de discos':['c','Espalda','s'],'Remo en polea agarre ancho':['c','Espalda'],
 'Remo con pecho apoyado con mancuernas':['c','Espalda','m'],'Encogimientos con barra':['i','Espalda','b'],'Encogimientos con mancuernas':['i','Espalda','m'],
 'Hiperextensiones':['i','Espalda'],
 'Press militar en multipower':['c','Hombro','s'],'Press de hombro en máquina':['c','Hombro'],'Press Arnold':['c','Hombro','m'],
 'Elevaciones laterales en polea':['i','Hombro'],'Elevaciones laterales en máquina':['i','Hombro'],'Elevaciones frontales con mancuernas':['i','Hombro','m'],
 'Elevaciones frontales con disco':['i','Hombro'],'Pájaros en máquina':['i','Hombro'],'Pájaros en polea':['i','Hombro'],'Remo al mentón con barra':['c','Hombro','b'],
 'Curl con barra Z':['i','Bíceps'],'Curl en polea':['i','Bíceps'],'Curl predicador con barra Z':['i','Bíceps'],'Curl predicador en máquina':['i','Bíceps'],
 'Curl concentrado':['i','Bíceps','m'],'Curl araña con mancuernas':['i','Bíceps','m'],'Curl martillo en polea con cuerda':['i','Bíceps'],
 'Extensión tríceps con cuerda':['i','Tríceps'],'Extensión tríceps sobre la cabeza en polea':['i','Tríceps'],'Extensión de tríceps en máquina':['i','Tríceps'],
 'Fondos en banco':['c','Tríceps'],'Fondos asistidos en máquina':['c','Tríceps'],'Press cerrado en multipower':['c','Tríceps','s'],
 'Sentadilla frontal':['c','Pierna','b'],'Sentadilla en multipower':['c','Pierna','s'],'Sentadilla hack':['c','Pierna','s'],'Sentadilla sumo con mancuerna':['c','Pierna','m'],
 'Sentadilla búlgara con barra':['c','Pierna','b'],'Sentadilla búlgara en multipower':['c','Pierna','s'],
 'Zancadas con mancuernas':['c','Pierna','m'],'Zancadas con barra':['c','Pierna','b'],'Zancadas en multipower':['c','Pierna','s'],'Zancadas caminando con mancuernas':['c','Pierna','m'],
 'Subidas al cajón con mancuernas':['c','Pierna','m'],'Peso muerto':['c','Pierna','b'],'Peso muerto sumo':['c','Pierna','b'],'Peso muerto con barra hexagonal':['c','Pierna'],
 'Peso muerto rumano en multipower':['c','Pierna','s'],'Buenos días con barra':['c','Pierna','b'],
 'Hip thrust en multipower':['c','Pierna','s'],'Hip thrust en máquina':['c','Pierna'],'Puente de glúteo con barra':['c','Pierna','b'],
 'Prensa horizontal':['c','Pierna'],'Curl femoral sentado':['i','Pierna'],'Curl femoral tumbado':['i','Pierna'],
 'Abductores en máquina':['i','Pierna'],'Aductores en máquina':['i','Pierna'],'Patada de glúteo en polea':['i','Pierna'],'Patada de glúteo en máquina':['i','Pierna'],
 'Gemelos sentado en máquina':['i','Gemelo'],'Gemelos en prensa':['i','Gemelo'],'Gemelos en multipower':['i','Gemelo','s'],
 'Crunch en máquina':['i','Core'],'Elevaciones de rodillas en paralelas':['i','Core'],'Giros rusos con disco':['i','Core'],'Leñador en polea':['i','Core'],
 'Abdominales en banco declinado':['i','Core'],
 /* cardio: cada serie es un bloque; reps = minutos y peso = km (opcional) */
 'Cinta':['k','Cardio'],'Bicicleta estática':['k','Cardio'],'Elíptica':['k','Cardio'],'Remo ergómetro':['k','Cardio'],'Escaladora':['k','Cardio','n'],
 /* solo se marca como hecho: un circuito libre que no hace falta detallar */
 'Abdomen (circuito libre)':['h','Core']
};
/* equivalentes con mancuernas de los ejercicios de barra, máquina o polea */
const ALT={'Press banca':['Press banca con mancuernas'],'Aperturas en polea':['Aperturas con mancuernas'],'Remo con barra':['Remo con mancuerna'],'Remo en polea':['Remo con mancuerna'],
 'Jalón al pecho':['Pullover con mancuerna','Remo con mancuerna'],'Press militar':['Press militar con mancuernas'],'Face pull':['Pájaros con mancuernas'],
 'Sentadilla':['Sentadilla goblet','Sentadilla búlgara'],'Prensa':['Sentadilla goblet','Sentadilla búlgara'],'Extensión de cuádriceps':['Sentadilla búlgara','Sentadilla goblet'],
 'Peso muerto rumano':['Peso muerto rumano con mancuernas'],'Curl femoral':['Peso muerto rumano con mancuernas'],'Hip thrust':['Sentadilla búlgara'],'Gemelos de pie':['Gemelos con mancuernas'],
 'Curl con barra':['Curl con mancuernas'],'Press francés':['Extensión tríceps con mancuerna'],'Extensión tríceps polea':['Extensión tríceps con mancuerna','Patada de tríceps'],'Crunch en polea':['Crunch']};
/* músculos que trabajan como apoyo. En «Series por músculo» se muestran aparte, como trabajo indirecto,
   y no cuentan para el objetivo semanal. Solo donde el apoyo es claro; las variantes unilaterales usan el de su base */
const SEC={'Press banca':['Tríceps','Hombro'],'Press banca con mancuernas':['Tríceps','Hombro'],'Press inclinado mancuernas':['Hombro','Tríceps'],
 'Fondos':['Pecho','Hombro'],'Press militar':['Tríceps'],'Press militar con mancuernas':['Tríceps'],
 'Dominadas':['Bíceps'],'Jalón al pecho':['Bíceps'],'Remo con barra':['Bíceps'],'Remo en polea':['Bíceps'],'Remo con mancuerna':['Bíceps'],
 'Pullover con mancuerna':['Pecho'],'Face pull':['Espalda'],'Pájaros con mancuernas':['Espalda'],
 'Press banca inclinado con barra':['Hombro','Tríceps'],'Press banca declinado con barra':['Tríceps','Hombro'],'Press banca agarre cerrado':['Pecho','Hombro'],
 'Press banca en multipower':['Tríceps','Hombro'],'Press inclinado en multipower':['Hombro','Tríceps'],'Press de pecho en máquina de discos':['Tríceps','Hombro'],
 'Press de pecho en máquina':['Tríceps','Hombro'],'Press inclinado en máquina':['Hombro','Tríceps'],'Press declinado con mancuernas':['Tríceps','Hombro'],'Flexiones':['Tríceps','Hombro'],
 'Dominadas supinas':['Bíceps'],'Dominadas lastradas':['Bíceps'],'Dominadas asistidas en máquina':['Bíceps'],'Jalón agarre estrecho':['Bíceps'],'Jalón agarre neutro':['Bíceps'],
 'Remo Pendlay':['Bíceps'],'Remo en multipower':['Bíceps'],'Remo en T':['Bíceps'],'Remo en máquina':['Bíceps'],'Remo en máquina de discos':['Bíceps'],
 'Remo en polea agarre ancho':['Bíceps'],'Remo con pecho apoyado con mancuernas':['Bíceps'],
 'Press militar en multipower':['Tríceps'],'Press de hombro en máquina':['Tríceps'],'Press Arnold':['Tríceps'],'Remo al mentón con barra':['Espalda'],
 'Pájaros en máquina':['Espalda'],'Pájaros en polea':['Espalda'],'Fondos asistidos en máquina':['Pecho','Hombro'],'Press cerrado en multipower':['Pecho','Hombro']};
const secOf=n=>SEC[uniBase(n)]||[];
/* ejercicios que siempre se hacen a una pierna o a un brazo: 'l' en la 4.ª posición de LIB.
   Vienen con las casillas de reps de cada lado y sin botón «Unilateral» */
for(const n of ['Sentadilla búlgara','Sentadilla búlgara con barra','Sentadilla búlgara en multipower','Zancadas','Zancadas con mancuernas','Zancadas con barra',
 'Zancadas en multipower','Zancadas caminando con mancuernas','Subidas al cajón con mancuernas','Remo con mancuerna','Curl concentrado'])LIB[n][3]='l';
/* unilateral: el mismo ejercicio a una mano o una pierna, con su propio historial; las reps son por lado */
const UNI=' unilateral';
const MUSCLES=['Pecho','Espalda','Hombro','Bíceps','Tríceps','Pierna','Gemelo','Core','Otro'];
const GOALS={
 hip:{n:'Hipertrofia',c:[6,10],i:[10,15],s:3,kcal:300,prot:2,wk:[0.25,0.5]},
 fue:{n:'Fuerza',c:[3,6],i:[8,12],s:4,kcal:200,prot:2,wk:[0,0.25]},
 def:{n:'Perder grasa',c:[6,10],i:[10,15],s:3,kcal:-450,prot:2.2,wk:[-1,-0.5]},
 rec:{n:'Recomposición',c:[6,10],i:[10,15],s:3,kcal:0,prot:2.2,wk:[-0.15,0.15]}
};
const FOCUS={eq:['Equilibrado',[]],bra:['Brazos',['Curl martillo','Extensión tríceps polea']],pec:['Pecho',['Aperturas en polea']],esp:['Espalda',['Remo en polea']],hom:['Hombros',['Elevaciones laterales']],pie:['Pierna y glúteo',['Hip thrust']]};
const EXP={ini:'Menos de 1 año',int:'1 a 3 años',av:'Más de 3 años'};
const COMP={peso:['Peso','kg',0],grasa:['Grasa','kg',-1],musculo:['Músculo','kg',1],agua:['Agua','kg',0],sinGrasa:['Masa sin grasa','kg',1],hueso:['Hueso','kg',0],visceral:['Grasa visceral','',-1],edadMet:['Edad metabólica','años',-1],tmb:['TMB','kcal',0],score:['Puntuación Boditrax','',1]};
const MEAS={brazo:'Brazo',pecho:'Pecho',hombros:'Hombros',cintura:'Cintura',muslo:'Muslo',gemelo:'Gemelo'};
const SPLITS={
 3:[['Full body A',['Sentadilla','Press banca','Remo con barra','Elevaciones laterales','Curl con barra','Extensión tríceps polea']],
    ['Full body B',['Peso muerto rumano','Press militar','Jalón al pecho','Press inclinado mancuernas','Curl martillo','Press francés']],
    ['Full body C',['Prensa','Press inclinado mancuernas','Remo en polea','Elevaciones laterales','Curl inclinado','Extensión tríceps polea']]],
 4:[['Torso A',['Press banca','Remo con barra','Press militar','Jalón al pecho','Curl con barra','Extensión tríceps polea']],
    ['Pierna A',['Sentadilla','Peso muerto rumano','Extensión de cuádriceps','Curl femoral','Gemelos de pie']],
    ['Torso B',['Press inclinado mancuernas','Dominadas','Elevaciones laterales','Remo en polea','Curl inclinado','Press francés']],
    ['Pierna B',['Hip thrust','Prensa','Zancadas','Curl femoral','Gemelos de pie']]],
 5:[['Empuje',['Press banca','Press militar','Press inclinado mancuernas','Elevaciones laterales','Extensión tríceps polea']],
    ['Tirón',['Dominadas','Remo con barra','Remo en polea','Face pull','Curl con barra']],
    ['Pierna',['Sentadilla','Peso muerto rumano','Extensión de cuádriceps','Curl femoral','Gemelos de pie']],
    ['Torso',['Press inclinado mancuernas','Jalón al pecho','Elevaciones laterales','Remo en polea']],
    ['Brazos',['Curl con barra','Press francés','Curl inclinado','Extensión tríceps polea','Curl martillo','Fondos']]],
 6:[['Empuje A',['Press banca','Press militar','Aperturas en polea','Elevaciones laterales','Extensión tríceps polea']],
    ['Tirón A',['Dominadas','Remo con barra','Face pull','Curl con barra','Curl martillo']],
    ['Pierna A',['Sentadilla','Peso muerto rumano','Extensión de cuádriceps','Gemelos de pie']],
    ['Empuje B',['Press inclinado mancuernas','Fondos','Elevaciones laterales','Press francés']],
    ['Tirón B',['Jalón al pecho','Remo en polea','Face pull','Curl inclinado']],
    ['Pierna B',['Hip thrust','Prensa','Zancadas','Curl femoral','Gemelos de pie']]]
};

const EMPTY=()=>({profile:null,routine:null,sessions:[],weights:[],meas:[],comp:[],notes:{}});
let S=EMPTY(),ready=false,storageOk=true,shared=null,shareMsg='';
let progSub='fuerza',wkOff=0,tab='hoy',draft=null,exSel=null,measSel='brazo',confirmDel=null,flash='',prBanner=null,rEdit=null,newExDay=-1,rErr='',sEdit=null,sErr='',pConfirm=false,ioMsg='',swapI=-1,noteI=-1,noteTxt={},dayAsk=null,undo=[];
/* perfiles: 'main' es el principal; cada perfil guarda sus datos en su propia clave */
let PROFILES=[{id:'main',name:''}],PID='main';
try{PID=localStorage.getItem('gym-active')||'main'}catch(e){}
const pName=(pr,i)=>(pr.id===PID&&S.profile&&S.profile.name)||pr.name||'Perfil '+(i+1);

/* ---------- datos (localStorage) ---------- */
const LKEY=id=>(id??PID)==='main'?'gymapp-v1':'gymapp-v1-'+(id??PID);
const DKEY=id=>(id??PID)==='main'?'gym-draft':'gym-draft-'+(id??PID);
function save(){
 try{localStorage.setItem(LKEY(),JSON.stringify(S));storageOk=true;clDirty()}
 catch(e){storageOk=false;flash='No se pudo guardar: el almacenamiento del navegador está lleno o bloqueado. Exporta una copia desde Perfil.'}
}
function readData(id){try{const d=JSON.parse(localStorage.getItem(LKEY(id))||'null');return d?Object.assign(EMPTY(),d):EMPTY()}catch(e){return EMPTY()}}
function saveDraft(){try{localStorage.setItem(DKEY(),JSON.stringify(draft))}catch(e){}}
function savePerfiles(){try{localStorage.setItem('gymapp-profiles',JSON.stringify(PROFILES.map(x=>({id:x.id,name:x.name||''}))));clDirty()}catch(e){}}
function resetView(){stopRest();draft=null;exSel=null;sEdit=null;rEdit=null;rErr='';sErr='';newExDay=-1;confirmDel=null;prBanner=null;wkOff=0;tab='hoy';flash='';pConfirm=false;ioMsg='';swapI=-1;noteI=-1;noteTxt={};dayAsk=null;undo=[]}
function fixPid(){if(!PROFILES.some(x=>x.id==='main'))PROFILES.unshift({id:'main',name:''});if(!PROFILES.some(x=>x.id===PID))PID='main'}
function loadProfiles(){try{const l=JSON.parse(localStorage.getItem('gymapp-profiles')||'null');if(Array.isArray(l)&&l.length)PROFILES=l.map(x=>({id:String(x.id),name:String(x.name||'')}))}catch(e){}fixPid()}
function loadProfile(){
 S=readData();ready=true;
 try{draft=JSON.parse(localStorage.getItem(DKEY())||'null')}catch(e){draft=null}
 render();
}
function boot(){
 readShareHash();loadProfiles();loadProfile();clSync();
 /* pide almacenamiento persistente para que el navegador no borre los datos por falta de espacio */
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
}
function switchTo(id){
 if(id===PID&&ready)return;
 PID=id;try{localStorage.setItem('gym-active',id)}catch(e){}
 resetView();loadProfile();window.scrollTo(0,0);
}
function profileAct(b){
 const d=b.dataset;
 if(d.pid){switchTo(d.pid);return true}
 if(d.pnew){
  if(PROFILES.length>=4)return true;
  const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name)cur.name=S.profile.name;
  const id='p'+uid();PROFILES.push({id,name:''});savePerfiles();
  switchTo(id);return true;
 }
 if(d.a==='pask'){pConfirm=true;render();return true}
 if(d.a==='pcancel'){pConfirm=false;render();return true}
 if((d.a==='pdel'||d.a==='pdrop')&&PID!=='main'){
  const id=PID;
  try{localStorage.removeItem(LKEY());localStorage.removeItem(DKEY())}catch(e){}
  PROFILES=PROFILES.filter(x=>x.id!==id);savePerfiles();
  switchTo('main');flash='Perfil borrado.';render();return true;
 }
 return false;
}

/* ---------- exportar / importar ---------- */
function exportAll(){
 const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name)cur.name=S.profile.name;
 return {app:'gym-tracker',version:1,exported:new Date().toISOString(),active:PID,profiles:PROFILES.map(x=>({id:x.id,name:x.name||'',data:x.id===PID?S:readData(x.id)}))};
}
function download(){
 const blob=new Blob([JSON.stringify(exportAll(),null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gym-tracker-'+today()+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const isArr=Array.isArray;
function cleanData(d){
 if(!d||typeof d!=='object')return null;
 const out=EMPTY();
 if(d.profile&&typeof d.profile==='object')out.profile=d.profile;
 if(d.routine&&typeof d.routine==='object')out.routine=d.routine;
 const ok=(x,keys)=>x&&typeof x==='object'&&keys.every(k=>x[k]!=null);
 if(isArr(d.sessions))out.sessions=d.sessions.filter(s=>ok(s,['id','date'])&&isArr(s.ex)).map(s=>({...s,ts:s.ts||s.date,ex:s.ex.filter(e=>e&&e.n&&isArr(e.sets)).map(e=>({n:String(e.n),sets:e.sets.map(z=>{const o={w:num(z.w)??0,r:num(z.r)??0};if(Array.isArray(z.lr)&&z.lr.length===2&&z.lr.every(v=>num(v)!=null))o.lr=z.lr.map(v=>num(v));return o}).filter(z=>z.r>0)}))}));
 if(isArr(d.weights))out.weights=d.weights.filter(w=>ok(w,['id','date'])&&num(w.kg)>0).map(w=>({id:String(w.id),date:w.date,kg:num(w.kg)}));
 if(isArr(d.meas))out.meas=d.meas.filter(m=>ok(m,['id','date']));
 if(isArr(d.comp))out.comp=d.comp.filter(c=>ok(c,['id','date']));
 if(d.notes&&typeof d.notes==='object')for(const [k,v] of Object.entries(d.notes))if(typeof v==='string'&&v.trim())out.notes[String(k)]=v.slice(0,500);
 return out;
}
/* acepta el archivo exportado por esta app (todos los perfiles) o el JSON copiado de un solo perfil */
function importJSON(txt){
 let j;try{j=JSON.parse(txt)}catch(e){return 'El archivo no es un JSON válido.'}
 if(j&&j.app==='gym-tracker'&&isArr(j.profiles)){
  const list=j.profiles.slice(0,4).map(p=>({id:String(p.id||'p'+uid()),name:String(p.name||''),data:cleanData(p.data)})).filter(p=>p.data);
  if(!list.length)return 'El archivo no contiene perfiles.';
  if(!list.some(p=>p.id==='main'))list[0].id='main';
  for(const x of PROFILES){try{localStorage.removeItem(LKEY(x.id));localStorage.removeItem(DKEY(x.id))}catch(e){}}
  try{for(const p of list)localStorage.setItem(LKEY(p.id),JSON.stringify(p.data))}catch(e){return 'No hay espacio suficiente para importar.'}
  PROFILES=list.map(p=>({id:p.id,name:p.name}));savePerfiles();
  const act=list.some(p=>p.id===j.active)?j.active:'main';
  PID='';switchTo(act);
  return 'Importados '+list.length+' perfil'+(list.length>1?'es':'')+'.';
 }
 const d=cleanData(j);
 if(!d||(!d.profile&&!d.sessions.length&&!d.weights.length))return 'No reconozco el formato del archivo.';
 S=d;save();draft=null;try{localStorage.removeItem(DKEY())}catch(e){}
 const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name){cur.name=S.profile.name;savePerfiles()}
 return 'Datos importados en este perfil: '+d.sessions.length+' sesiones, '+d.weights.length+' pesajes.';
}

/* ---------- copia en la nube (Supabase, opcional) ----------
   Todos los perfiles se guardan como un único JSON por cuenta en la tabla `backups`.
   La app sigue funcionando sin conexión: guarda en el móvil y sube los cambios cuando puede. */
const CL=window.GYM_CLOUD||{},clOn=!!(CL.url&&CL.key);
let cl=null,clMsg='',clBusy=false,clTimer=0,clLastPull=0;
try{cl=JSON.parse(localStorage.getItem('gym-cloud')||'null')}catch(e){cl=null}
function clStore(){try{cl?localStorage.setItem('gym-cloud',JSON.stringify(cl)):localStorage.removeItem('gym-cloud')}catch(e){}}
/* v: cambios locales; sv: cambios ya subidos; last: updated_at de la copia remota que ya tenemos */
function syncMeta(){try{return JSON.parse(localStorage.getItem('gym-sync')||'{}')||{}}catch(e){return {}}}
function setSync(m){try{localStorage.setItem('gym-sync',JSON.stringify({...syncMeta(),...m}))}catch(e){}}
const clDirtyNow=()=>{const m=syncMeta();return (m.v||0)>(m.sv||0)||!!m.first};
function clDirty(){if(!clOn||!cl)return;setSync({v:(syncMeta().v||0)+1});clearTimeout(clTimer);clTimer=setTimeout(clSync,2500)}
async function clFetch(path,opt={},auth=true){
 const h={apikey:CL.key,'Content-Type':'application/json',...(opt.headers||{})};
 if(auth){if(!cl)throw new Error('no has entrado');if(Date.now()>cl.exp-60e3)await clRefresh();h.Authorization='Bearer '+cl.at}
 const r=await fetch(CL.url.replace(/\/+$/,'')+path,{method:opt.method||'GET',headers:h,body:opt.body});
 if(r.status===401&&auth&&!opt.retry){await clRefresh();return clFetch(path,{...opt,retry:1},auth)}
 const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}
 if(!r.ok){const er=new Error((j&&(j.msg||j.message||j.error_description||j.error))||('error '+r.status));er.http=r.status;throw er}
 return j;
}
function clSession(j){cl={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,email:(j.user&&j.user.email)||(cl&&cl.email)||'',uid:(j.user&&j.user.id)||(cl&&cl.uid)};clStore()}
async function clRefresh(){
 try{clSession(await clFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:cl.rt})},false))}
 catch(e){if(e.http){cl=null;clStore();clMsg='Tu sesión ha caducado. Vuelve a entrar para seguir guardando en la nube.'}throw e}
}
const AUTHERR={'Invalid login credentials':'Correo o contraseña incorrectos.','User already registered':'Ya existe una cuenta con ese correo. Usa Entrar.','Email not confirmed':'Confirma tu correo con el enlace que te enviamos y vuelve a entrar.'};
async function clAuth(email,pass,signup){
 if(!/^\S+@\S+\.\S+$/.test(email))return 'Escribe un correo válido.';
 if(pass.length<8)return 'La contraseña debe tener al menos 8 caracteres.';
 let j;
 try{j=await clFetch(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:pass})},false)}
 catch(e){return e.http?(AUTHERR[e.message]||'No se pudo entrar: '+e.message):'Sin conexión. Inténtalo cuando tengas internet.'}
 if(!j||!j.access_token)return 'Te hemos enviado un correo para confirmar la cuenta. Ábrelo y luego entra aquí.';
 clSession(j);
 /* si en este móvil había otra cuenta, no se mezclan: se cargan los datos de la cuenta nueva */
 const ow=syncMeta().owner;setSync(ow&&ow!==cl.uid?{replace:true,first:false,last:''}:{first:true,last:''});setSync({owner:cl.uid});
 await clSync();return '';
}
function clLogout(){const ow=syncMeta().owner;cl=null;clStore();try{localStorage.setItem('gym-sync',JSON.stringify({owner:ow}))}catch(e){}clMsg='Has salido. Tus datos siguen en este móvil.'}
/* une dos copias: perfiles y registros de ambas; si un registro está en las dos, gana el de `a` */
function mergeAll(a,b){
 const byId=(x,y)=>{const m=new Map();for(const r of y||[])m.set(String(r.id),r);for(const r of x||[])m.set(String(r.id),r);return [...m.values()]};
 const ps=[...(a.profiles||[])];
 for(const p of b.profiles||[])if(!ps.some(x=>x.id===p.id))ps.push(p);
 return {...a,profiles:ps.slice(0,4).map(p=>{
  const A=(a.profiles||[]).find(x=>x.id===p.id),B=(b.profiles||[]).find(x=>x.id===p.id);
  if(!A||!B)return p;
  const x=A.data||EMPTY(),y=B.data||EMPTY();
  return {id:p.id,name:A.name||B.name,data:{profile:x.profile||y.profile,routine:x.routine||y.routine,notes:{...(y.notes||{}),...(x.notes||{})},
   sessions:byId(x.sessions,y.sessions),weights:byId(x.weights,y.weights),meas:byId(x.meas,y.meas),comp:byId(x.comp,y.comp)}};
 })};
}
/* sustituye los datos del móvil por una copia completa (sin marcarla como cambio local) */
function applyAll(j){
 const list=(j.profiles||[]).slice(0,4).map(p=>({id:String(p.id||'p'+uid()),name:String(p.name||''),data:cleanData(p.data)||EMPTY()}));
 if(!list.length)return;
 if(!list.some(p=>p.id==='main'))list[0].id='main';
 for(const x of PROFILES)if(!list.some(p=>p.id===x.id))try{localStorage.removeItem(LKEY(x.id))}catch(e){}
 for(const p of list)localStorage.setItem(LKEY(p.id),JSON.stringify(p.data));
 PROFILES=list.map(p=>({id:p.id,name:p.name}));
 try{localStorage.setItem('gymapp-profiles',JSON.stringify(PROFILES))}catch(e){}
 if(!PROFILES.some(x=>x.id===PID)){PID='main';try{localStorage.setItem('gym-active',PID)}catch(e){}}
 S=readData();
}
async function clPush(data){
 const v=syncMeta().v||0;
 const r=await clFetch('/rest/v1/backups?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({user_id:cl.uid,data})});
 setSync({sv:v,first:false,last:r&&r[0]?r[0].updated_at:'',at:Date.now()});
}
async function clSync(){
 if(!clOn||!cl||clBusy)return;clBusy=true;clearTimeout(clTimer);clTimer=0;let retry=0;
 try{
  const rows=await clFetch('/rest/v1/backups?select=data,updated_at&user_id=eq.'+encodeURIComponent(cl.uid));
  const rem=rows&&rows[0],m=syncMeta();clLastPull=Date.now();
  if(m.replace){
   applyAll(rem?rem.data:{profiles:[{id:'main',name:'',data:EMPTY()}]});draft=null;resetView();
   setSync({replace:false,sv:m.v||0,last:rem?rem.updated_at:'',at:Date.now()});render();return;
  }
  if(rem&&rem.updated_at!==m.last){
   const dirty=clDirtyNow(),data=dirty?mergeAll(exportAll(),rem.data||{}):rem.data;
   applyAll(data);
   if(dirty)await clPush(exportAll());else setSync({last:rem.updated_at,first:false,at:Date.now()});
   render();
  }else if(!rem||clDirtyNow())await clPush(exportAll());
  if(clMsg&&!/caducado/.test(clMsg))clMsg='';
 }catch(e){retry=1;clMsg=e.http?'No se pudo sincronizar: '+e.message:'Sin conexión: los cambios se subirán cuando vuelva internet.'}
 finally{
  clBusy=false;if(tab==='perfil'&&S.profile&&!document.querySelector('#app :focus'))render();
  /* cambios hechos mientras subía, o fallo de red: vuelve a intentarlo */
  if(cl&&clDirtyNow()&&!clTimer)clTimer=setTimeout(clSync,retry?15000:3000);
 }
}
function clSoon(){if(clOn&&cl&&Date.now()-clLastPull>30e3)clSync()}
addEventListener('online',()=>clSync());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')clSoon()});
const fmtAgo=t=>{if(!t)return 'todavía no';const m=Math.round((Date.now()-t)/60e3);return m<1?'hace un momento':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})};
function cloudCard(first){
 if(!clOn)return first?'':`<section class="card"><h2>Copia en la nube</h2><p class="mut">Esta instalación de la app no tiene la nube configurada, así que tus datos solo están en este móvil. Guarda una copia de seguridad de vez en cuando.</p></section>`;
 if(cl){const m=syncMeta();return `<section class="card"><h2>Copia en la nube</h2><p>Guardando en la cuenta <b>${esc(cl.email)}</b>.</p><p class="mut">Última copia ${esc(fmtAgo(m.at))}${clDirtyNow()?'; hay cambios pendientes de subir':''}. Entra con la misma cuenta en otro móvil y tendrás tus datos.</p>
  <div class="row"><button class="btn ghost sm" data-a="clsync">Sincronizar ahora</button><button class="btn ghost sm" data-a="clout">Salir</button></div>${clMsg?`<p class="tip warn">${esc(clMsg)}</p>`:''}</section>`}
 return `<section class="card"><h2>${first?'¿Ya tienes cuenta?':'Copia en la nube'}</h2><p class="mut">${first?'Entra y recupero tus entrenos de la nube.':'Ahora tus datos solo están en este móvil. Crea una cuenta y se guardan también en la nube: si cambias o pierdes el móvil, entras y los recuperas.'}</p>
 <div class="grid2"><label>Correo<input type="email" id="clEmail" autocomplete="username" value="${esc((cl&&cl.email)||'')}"></label><label>Contraseña<input type="password" id="clPass" autocomplete="current-password" minlength="8"></label></div>
 <div class="row" style="margin-top:10px"><button class="btn" data-a="clin">Entrar</button><button class="btn ghost" data-a="clup">Crear cuenta</button></div>${clMsg?`<p class="tip warn">${esc(clMsg)}</p>`:''}</section>`;
}
/* aviso en Entrenar si los datos solo están en el móvil y hace tiempo que no se copian */
function backupNag(){
 if(clOn&&cl)return '';
 let t=0;try{t=+localStorage.getItem('gym-lastcopy')||0}catch(e){}
 if(S.sessions.length<3||Date.now()-t<14*864e5)return '';
 return `<section class="card"><h3>Tus entrenos solo están en este móvil</h3><p class="mut">${clOn?'Crea una cuenta en Perfil y se guardarán también en la nube.':'Si pierdes el móvil o borras los datos del navegador, se pierden. Guarda una copia de seguridad desde Perfil.'}</p><button class="btn sm" data-a="goperfil">${clOn?'Activar copia en la nube':'Ir a copia de seguridad'}</button></section>`;
}

/* ---------- lógica ---------- */
const info=n=>typeof n==='string'&&n.endsWith(UNI)&&n.length>UNI.length?uniInfo(n.slice(0,-UNI.length)):LIB[n]||(S.routine&&S.routine.lib&&S.routine.lib[n])||(rEdit&&rEdit.lib&&rEdit.lib[n])||['i','Otro'];
const sorted=()=>[...S.sessions].sort((a,b)=>(a.date+a.ts).localeCompare(b.date+b.ts));
const wSorted=()=>[...S.weights].sort((a,b)=>(a.date+a.id).localeCompare(b.date+b.id));
const mSorted=()=>[...S.meas].sort((a,b)=>a.date.localeCompare(b.date));
const curW=()=>{const w=wSorted();return w.length?w.at(-1).kg:S.profile&&S.profile.kg};
const e1=s=>s.w*(1+s.r/30);
const best=sets=>Math.max(...sets.map(e1));
const isCustom=()=>!!(S.routine&&S.routine.mode==='custom'&&S.routine.days&&S.routine.days.length);
const dpw=p=>isCustom()?S.routine.days.length:p.days;
const restFor=(n,p)=>info(n)[0]==='c'?(p.restC||150):(p.restI||75);

/* ---------- barra, discos y calentamiento ---------- */
const DEF_PLATES=[25,20,15,10,5,2.5,1.25];
function uniInfo(b){const x=info(b);return [x[0],x[1],x[2]==='b'?'':x[2]||'','u']}
const isBar=n=>info(n)[2]==='b';
/* multipower (Smith) o máquina de discos: se apunta solo lo que pones en discos; la barra guiada no cuenta */
const isSmith=n=>info(n)[2]==='s';
const isLoad=n=>isBar(n)||isSmith(n);
/* perfil con el que se calculan los discos de un ejercicio (sin barra en el multipower) */
const pFor=(n,p)=>isSmith(n)?{...p,smith:true}:p;
const isDb=n=>info(n)[2]==='m';
/* isUni: se apuntan las reps de cada lado (variante « unilateral» o ejercicio que siempre es a un lado);
   isVar: solo la variante « unilateral» de un ejercicio a dos lados, con su propio historial */
const isUni=n=>{const x=info(n)[3];return x==='u'||x==='l'};
const isVar=n=>info(n)[3]==='u';
const isSide=n=>info(n)[3]==='l';
/* unilateral: cada serie guarda las reps de cada lado en lr [izquierda, derecha]; r es el lado más flojo,
   que es el que manda para la progresión, los récords y el 1RM estimado */
const repTxt=x=>Array.isArray(x.lr)?x.lr.map(fmtN).join('/'):fmtN(x.r);
function sideR(x){const a=num(x.ri),b=num(x.rd),v=[a,b].filter(y=>y>0);return v.length?Math.min(...v):''}
const saveSet=(x,uni)=>{if(uni&&(num(x.ri)>0||num(x.rd)>0)){const a=num(x.ri)??0,b=num(x.rd)??0;return {w:num(x.w)??0,r:sideR(x),lr:[a,b]}}return {w:num(x.w)??0,r:num(x.r)}};
const uniBase=n=>isVar(n)?n.slice(0,-UNI.length):n;
const isCardio=n=>info(n)[0]==='k';
const isDone=n=>info(n)[0]==='h';
const noStr=n=>isCardio(n)||isDone(n);
/* cardio: la otra columna es km o nivel/velocidad (escaladora, clases por intervalos) */
const cMet=n=>info(n)[2]==='n'?'nivel':'km';
const cTxt=(n,x)=>fmtN(x.r)+' min'+(x.w>0?(cMet(n)==='nivel'?', nivel '+fmtN(x.w):', '+fmtN(x.w)+' km'):'');
const r2=x=>Math.round(x*100)/100;
const fmtP=n=>r2(n).toLocaleString('es-ES',{maximumFractionDigits:2});
function gym(p){
 const pl=p&&Array.isArray(p.plates)?p.plates.filter(x=>x>0&&x<=50):[];
 return {bar:p&&p.smith?0:p&&p.bar>=5&&p.bar<=30?p.bar:20,plates:(pl.length?pl:DEF_PLATES).slice().sort((a,b)=>b-a),warm:!(p&&p.warm===false)};
}
/* tabla de mínimo número de discos por lado, en unidades de 50 g (hasta 250 kg por lado) */
const PL_N=5000;let plCache={k:'',cnt:null,use:null};
function plateTable(g){
 const k=g.plates.join(',');if(plCache.k===k)return plCache;
 const P=g.plates.map(x=>Math.round(x*20)).filter(x=>x>0),cnt=new Array(PL_N+1).fill(Infinity),use=new Array(PL_N+1).fill(0);cnt[0]=0;
 for(let x=1;x<=PL_N;x++)for(const q of P)if(q<=x&&cnt[x-q]+1<cnt[x]){cnt[x]=cnt[x-q]+1;use[x]=q}
 return plCache={k,cnt,use};
}
/* discos por lado para un peso total, o null si no se puede montar exacto */
function platesFor(w,p){
 const g=gym(p),raw=(w-g.bar)/2*20,u=Math.round(raw);
 if(u<0||Math.abs(raw-u)>1e-6||u>PL_N)return null;
 const t=plateTable(g);if(!isFinite(t.cnt[u]))return null;
 const out=[];for(let x=u;x>0;x-=t.use[x])out.push(t.use[x]/20);return out;
}
/* redondea un peso total al montable más cercano (dir 1 = hacia arriba, -1 = hacia abajo) */
function roundBar(w,p,dir=0){
 const g=gym(p),t=plateTable(g),raw=(w-g.bar)/2*20;
 if(raw<=0)return g.bar;
 const find=d=>{for(let u=d>0?Math.ceil(raw-1e-9):Math.floor(raw+1e-9);u>=0&&u<=PL_N;u+=d)if(isFinite(t.cnt[u]))return r2(g.bar+u/10);return null};
 if(dir)return find(dir)??find(-dir);
 const lo=find(-1),hi=find(1);if(lo==null)return hi;if(hi==null)return lo;return w-lo<hi-w?lo:hi;
}
/* dibujo de un extremo de la barra con los discos por lado, en colores de competición */
const PCOL={25:'#d7263d',20:'#1f4fd8',15:'#f2b705',10:'#1e9e5a',5:'#f4f5f3',2.5:'#d7263d',1.25:'#9aa1ab'};
const PSIZE={25:[54,16],20:[54,14],15:[48,12],10:[42,11],5:[30,8],2.5:[24,7],1.25:[20,6]};
function plateSVG(w,p){
 const l=w>0&&platesFor(w,p);if(!l||!l.length)return '';
 let x=14;const parts=[];
 for(const q of l){const [h,t]=PSIZE[q]||[q>=10?42:20,q>=10?11:6],c=PCOL[q]||'#9aa1ab';parts.push(`<rect x="${x}" y="${29-h/2}" width="${t}" height="${h}" rx="2" fill="${c}"${q===5?' stroke="#9aa1ab"':''}/>`);x+=t+1.5}
 const W=Math.max(x+14,128);
 return `<svg class="pl" viewBox="0 0 ${W} 58" width="${W}" height="58" aria-hidden="true"><rect x="0" y="25" width="${W}" height="8" rx="2" fill="#9aa1ab"/><rect x="6" y="18" width="6" height="22" rx="1.5" fill="#6b717b"/>${parts.join('')}</svg>`;
}
function platesShort(w,p){const l=w>0&&platesFor(w,p);if(!l)return '?';if(!l.length)return 'barra';const c=new Map();l.forEach(x=>c.set(x,(c.get(x)||0)+1));return [...c].map(([x,k])=>fmtP(x)+(k>1?'×'+k:'')).join('+')}
function platesTxt(w,p){
 if(!(w>0))return '';const g=gym(p);
 if(w<g.bar)return 'menos que la barra ('+fmtP(g.bar)+' kg)';
 const l=platesFor(w,p);if(!l)return 'no se puede montar exacto con tus discos';
 if(!l.length)return 'barra vacía';
 const c=new Map();l.forEach(x=>c.set(x,(c.get(x)||0)+1));
 return [...c].map(([x,k])=>fmtP(x)+(k>1?' ×'+k:'')).join(' + ')+' por lado';
}
/* series de calentamiento para un peso de trabajo W (solo ejercicios básicos) */
function warmups(n,W,p){
 const g=gym(p);if(!g.warm||info(n)[0]!=='c'||!(W>0))return [];
 const bar=isBar(n),sm=isSmith(n),out=[];
 if(bar){if(W<g.bar+15)return [];out.push({w:g.bar,r:10})}else if(W<20)return [];
 for(const [f,r] of [[0.4,8],[0.6,5],[0.8,3]]){
  const w=bar?roundBar(W*f,p,0):sm?roundBar(W*f,pFor(n,p),0):Math.round(W*f/2.5)*2.5;
  if(w>0&&w<W&&!out.some(x=>x.w>=w))out.push({w,r});
 }
 return out;
}
/* lo que hiciste la última vez en este ejercicio */
const lastSets=n=>{const h=hist(n);return h.length?h.at(-1):null};

/* ---------- compartir rutina por enlace ---------- */
const b64u={
 enc:s=>{const b=new TextEncoder().encode(s);let t='';for(const c of b)t+=String.fromCharCode(c);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 dec:s=>{const t=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return new TextDecoder().decode(Uint8Array.from(t,c=>c.charCodeAt(0)))}
};
function encodeRoutine(r){
 const used=new Set(r.days.flatMap(d=>d.ex.map(e=>e.n)));
 const lib=Object.entries(r.lib||{}).filter(([k])=>used.has(k)&&!LIB[k]);
 return b64u.enc(JSON.stringify({v:1,d:r.days.map(d=>[d.name,d.ex.map(e=>[e.n,e.sets,e.lo,e.hi])]),l:lib}));
}
function decodeRoutine(code){
 let j;try{j=JSON.parse(b64u.dec(String(code).trim()))}catch(e){return null}
 if(!j||j.v!==1||!Array.isArray(j.d)||!j.d.length||j.d.length>7)return null;
 const str=(x,m)=>typeof x==='string'?x.trim().replace(/\s+/g,' ').slice(0,m):'';
 const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 const lib={};
 for(const e of Array.isArray(j.l)?j.l.slice(0,60):[]){
  if(!Array.isArray(e)||!Array.isArray(e[1]))continue;
  const n=str(e[0],40),[t,m,b]=e[1];
  if(n&&!LIB[n]&&(t==='c'||t==='i')&&MUSCLES.includes(m))lib[n]=b==='b'||b==='m'||b==='s'?[t,m,b]:[t,m];
  else if(n&&!LIB[n]&&t==='k')lib[n]=b==='n'?['k','Cardio','n']:['k','Cardio'];
  else if(n&&!LIB[n]&&t==='h'&&MUSCLES.includes(m))lib[n]=['h',m];
 }
 const days=[];
 for(const d of j.d){
  if(!Array.isArray(d)||!Array.isArray(d[1])||!d[1].length||d[1].length>15)return null;
  const name=str(d[0],30);if(!name||name==='Libre'||days.some(x=>x.name===name))return null;
  const ex=[];
  for(const e of d[1]){
   if(!Array.isArray(e))return null;
   const n=str(e[0],40),[,sets,lo,hi]=e;
   const mx=(LIB[n]||lib[n]||[])[0]==='k'?180:50;
   if(!n||!int(sets,1,10)||!int(lo,1,mx)||!int(hi,lo,mx))return null;
   if(!ex.some(x=>x.n===n))ex.push({n,sets,lo,hi});
   if(!LIB[n]&&!lib[n])lib[n]=['i','Otro'];
  }
  days.push({name,ex});
 }
 return {mode:'custom',days,lib};
}
const shareCode=txt=>{const m=String(txt||'').match(/[#&?]r=([A-Za-z0-9_-]+)/);return m?m[1]:/^[A-Za-z0-9_-]{20,}$/.test(String(txt||'').trim())?String(txt).trim():null};
function readShareHash(){
 const c=shareCode(location.hash);if(!c)return;
 const r=decodeRoutine(c);shared=r;shareMsg=r?'':'El enlace de rutina compartida no es válido o está incompleto.';
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
}
function routineToShare(p){return isCustom()?S.routine:{days:autoPlan(p),lib:{}}}
async function shareRoutine(p){
 const r=routineToShare(p),url=location.origin+location.pathname+'#r='+encodeRoutine(r);
 const text=`Mi rutina de ${r.days.length} días en Gym Tracker. Ábrela para importarla:`;
 if(navigator.share){try{await navigator.share({title:'Rutina de Gym Tracker',text,url});return 'Enlace compartido.'}catch(e){if(e&&e.name==='AbortError')return ''}}
 try{await navigator.clipboard.writeText(url);return 'Enlace copiado. Pégalo en un mensaje.'}catch(e){return 'No se pudo copiar. Enlace: '+url}
}
function importShared(){
 if(!shared||!S.profile)return;
 S.routine=JSON.parse(JSON.stringify(shared));shared=null;dropDraft();rEdit=null;
 save();tab='plan';flash='Rutina importada. Ya la tienes como «Mi rutina».';
}

function autoScheme(name,p){
 if(isDone(name))return {sets:1,lo:1,hi:1};
 if(isCardio(name))return {sets:1,lo:20,hi:30};
 const g=GOALS[p.goal]||GOALS.hip,t=info(name)[0],r=t==='c'?g.c:g.i;
 let sets=g.s;
 if(p.exp==='av'&&FOCUS[p.focus||'eq'][1].some(f=>LIB[f][1]===info(name)[1]))sets++;
 if(p.exp==='ini')sets=Math.min(sets,3);
 return {sets,lo:r[0],hi:r[1]};
}
function autoPlan(p){
 return (SPLITS[p.days]||SPLITS[4]).map(([name,ex])=>{
  const list=[...ex];
  for(const f of FOCUS[p.focus||'eq'][1]){const m=LIB[f][1];if(!list.includes(f)&&list.some(e=>LIB[e][1]===m))list.push(f)}
  return {name,ex:list.map(n=>({n,...autoScheme(n,p)}))};
 });
}
const plan=p=>isCustom()?S.routine.days:autoPlan(p);
function schemeFor(n,p){for(const d of plan(p)){const e=d.ex.find(x=>x.n===n);if(e)return e}return autoScheme(n,p)}
const inc=name=>{const [t,m]=info(name);return t==='c'?(m==='Pierna'?5:2.5):2};
const hist=name=>sorted().flatMap(s=>{const e=(s.ex||[]).find(x=>x.n===name);return e&&e.sets.length?[{date:s.date,sets:e.sets}]:[]});
function suggest(name,sc){
 const h=hist(name);
 if(isDone(name))return {w:null,r:1,k:'done',txt:'No hace falta apuntar nada más: marca que lo has hecho y queda en tu historial.'};
 if(isCardio(name)){
  if(!h.length)return {w:null,r:sc.hi,k:'cardio',txt:`Objetivo: entre ${sc.lo} y ${sc.hi} minutos a un ritmo que te deje hablar con frases cortas. Los km son opcionales.`};
  const l=h.at(-1),min=l.sets.reduce((a,x)=>a+x.r,0);
  if(cMet(name)==='nivel'){
   const lv=l.sets.filter(x=>x.w>0),lm=lv.reduce((a,x)=>a+x.r,0),avg=lm?lv.reduce((a,x)=>a+x.w*x.r,0)/lm:0,top=lv.length?Math.max(...lv.map(x=>x.w)):0;
   return {w:null,r:Math.min(sc.hi,Math.max(sc.lo,min)),k:'cardio',txt:`La última vez (${fmtD(l.date)}): ${fmtN(min)} min en ${l.sets.length} bloque${l.sets.length>1?'s':''}${avg?`, nivel medio ${fmtN(Math.round(avg*10)/10)} y máximo ${fmtN(top)}`:''}. Para progresar, sube el nivel medio o alarga los bloques más duros.`};
  }
  const km=l.sets.reduce((a,x)=>a+x.w,0);
  return {w:null,r:Math.min(sc.hi,Math.max(sc.lo,min)),k:'cardio',txt:`La última vez (${fmtD(l.date)}): ${fmtN(min)} min${km>0?', '+fmtN(km)+' km':''}. Iguálalo o suma 1–2 minutos o algo más de distancia.`};
 }
 if(!h.length&&isVar(name)){const bh=hist(uniBase(name));if(bh.length){const top=Math.max(...bh.at(-1).sets.map(x=>x.w));if(top>0){const w=isDb(name)?top:r05(top/2);return {w,r:sc.hi,k:'new',txt:isDb(name)?`Primera vez a una mano: prueba con la misma mancuerna que a dos manos (${fmtN(w)} kg) y haz las reps de cada lado.`:`Primera vez a una mano: empieza con la mitad del peso que mueves con los dos lados (${fmtN(w)} kg) y haz las reps de cada lado.`}}}}
 if(!h.length&&info(name)[1]==='Core')return {w:null,r:sc.hi,k:'new',txt:`Primera vez: si lo haces sin peso, deja «kg» vacío y apunta solo las reps (entre ${sc.lo} y ${sc.hi}). Si usas disco o polea, pon el peso.`};
 if(!h.length)return {w:null,r:sc.hi,k:'new',txt:`Primera vez: elige un peso con el que acabes cada serie a 2–3 reps del fallo, entre ${sc.lo} y ${sc.hi} reps.`};
 const last=h.at(-1).sets,top=Math.max(...last.map(s=>s.w)),maxR=Math.max(...last.map(s=>s.r));
 if(top===0){
  if(last.every(s=>s.r>=sc.hi))return {w:null,r:sc.hi,k:'reps',txt:`Sin peso ya llegas a ${sc.hi} reps en todas las series: añade un disco o pasa a una variante más difícil.`};
  return {w:null,r:Math.min(sc.hi,maxR+1),k:'reps',txt:`Sin peso: intenta sumar 1 rep por serie hasta llegar a ${sc.hi} en todas.`};
 }
 const allHi=last.every(s=>s.r>=sc.hi),low=last.some(s=>s.r<sc.lo);
 const P=S.profile,rb=(w,d)=>isLoad(name)?roundBar(w,pFor(name,P),d):r05(w);
 if(allHi){let w=rb(top+inc(name),0);if(w<=top)w=rb(top+0.01,1);return {w,r:sc.lo,k:'up',txt:`Sube a ${fmtN(w)} kg: la última vez (${fmtD(h.at(-1).date)}) llegaste a ${sc.hi} reps en todas las series. Empieza buscando ${sc.lo}.`}}
 if(low){
  const prev=h.at(-2);
  if(prev&&prev.sets.some(s=>s.r<sc.lo)&&Math.max(...prev.sets.map(s=>s.w))>=top){const w=rb(top*0.9,-1);return {w,r:sc.hi,k:'down',txt:`Dos sesiones sin llegar a ${sc.lo} reps con ${fmtN(top)} kg. Baja a ${fmtN(w)} kg, acumula reps y vuelve a subir.`}}
  return {w:top,r:sc.lo,k:'keep',txt:`Mantén ${fmtN(top)} kg y busca llegar a ${sc.lo} reps en todas las series.`};
 }
 return {w:top,r:Math.min(sc.hi,maxR+1),k:'reps',txt:`Mantén ${fmtN(top)} kg e intenta sumar 1 rep por serie. Cuando hagas ${sc.hi} en todas, subes.`};
}
function stalled(name){const h=hist(name);if(h.length<4)return false;const b=h.slice(-4).map(x=>best(x.sets));if(!Math.max(...b))return false;return Math.max(b[2],b[3])<=Math.max(b[0],b[1])}
function prsFor(s){
 const key=s.date+s.ts,prev=S.sessions.filter(x=>(x.date+x.ts)<key),out=[];
 for(const e of s.ex||[]){if(noStr(e.n))continue;
  const ph=prev.flatMap(x=>{const f=(x.ex||[]).find(y=>y.n===e.n);return f?f.sets:[]});
  if(!ph.length||!e.sets.length)continue;
  const bw=Math.max(...e.sets.map(z=>z.w)),pw=Math.max(...ph.map(z=>z.w)),be=best(e.sets),pe=Math.max(...ph.map(e1));
  if(bw>pw)out.push({n:e.n,txt:`${fmtN(bw)} kg de peso máximo (antes ${fmtN(pw)})`});
  else if(be>pe+0.05)out.push({n:e.n,txt:`${fmtN(be)} kg de 1RM estimado (antes ${fmtN(pe)})`});
 }
 return out;
}
function nutrition(p){
 const g=GOALS[p.goal]||GOALS.hip,kg=curW()||p.kg,d=Math.min(6,Math.max(3,dpw(p)));
 const bmr=10*kg+6.25*p.cm-5*p.age+(p.sex==='m'?-161:5);
 const f={3:1.375,4:1.465,5:1.55,6:1.725}[d];
 return {bmr:Math.round(bmr),kcal:Math.round((bmr*f+g.kcal)/50)*50,prot:Math.round(kg*g.prot),fat:Math.round(kg*0.9)};
}
function allEx(){const s=new Set();S.sessions.forEach(x=>(x.ex||[]).forEach(e=>s.add(e.n)));return [...s]}
const strEx=()=>allEx().filter(n=>!noStr(n));
function insights(p){
 const out=[],g=GOALS[p.goal]||GOALS.hip,D=dpw(p);
 if(!S.sessions.length){out.push(['yel','Empieza registrando tu primer entreno','Elige el día arriba, apunta peso y reps de cada serie y guarda. Al meter las reps arranca solo el temporizador de descanso.']);}
 else{
  const n7=S.sessions.filter(s=>daysAgo(s.date)<7).length;
  out.push(n7>=D?['up',`${n7} de ${D} entrenos esta semana`,'Frecuencia cumplida. Mantén el ritmo y prioriza dormir bien.']:['',`${n7} de ${D} entrenos en los últimos 7 días`,`Te faltan ${D-n7} para cumplir tu semana.`]);
  const prs=S.sessions.filter(s=>daysAgo(s.date)<7).flatMap(prsFor);
  if(prs.length)out.push(['yel',`${prs.length} récord${prs.length>1?'s':''} esta semana`,[...new Set(prs.map(x=>x.n))].slice(0,4).join(', ')]);
  const ups=strEx().filter(e=>suggest(e,schemeFor(e,p)).k==='up');
  if(ups.length)out.push(['up',`Listo para subir peso en ${ups.length} ejercicio${ups.length>1?'s':''}`,ups.slice(0,4).join(', ')+(ups.length>4?'…':'')]);
  const st=strEx().filter(stalled);
  if(st.length)out.push(['warn','Estancado: '+st.slice(0,3).join(', '),'4 sesiones sin mejorar la fuerza estimada. Prueba una semana de descarga (−40 % de series) o cambia a una variante.']);
 }
 const w=wSorted().filter(x=>daysAgo(x.date)<=28);
 if(w.length>=2&&daysAgo(w[0].date)-daysAgo(w.at(-1).date)>=7){
  const d=daysAgo(w[0].date)-daysAgo(w.at(-1).date),rate=(w.at(-1).kg-w[0].kg)/w[0].kg*100/(d/7),[lo,hi]=g.wk,txt=`${rate>=0?'+':''}${rate.toFixed(2)} % por semana (objetivo ${lo} a ${hi} %).`;
  if(rate<lo)out.push(['warn','Peso por debajo del ritmo',txt+(p.goal==='def'?' Vas bien de rápido; no recortes más.':' Sube unas 150–200 kcal al día.')]);
  else if(rate>hi)out.push(['warn','Peso por encima del ritmo',txt+(p.goal==='def'?' Vas muy rápido; puedes perder músculo. Sube unas 150 kcal.':' Baja unas 150–200 kcal para ganar menos grasa.')]);
  else out.push(['up','Peso corporal en el ritmo correcto',txt]);
 }else if(w.length<2)out.push(['','Pésate 2–3 veces por semana','En ayunas y tras ir al baño. Con dos semanas de datos te digo si debes ajustar las calorías.']);
 const m=mSorted().filter(x=>x.cintura||x.brazo);
 if(m.length>=2){
  const a=m.find(x=>x.brazo),b=[...m].reverse().find(x=>x.brazo),c1=m.find(x=>x.cintura),c2=[...m].reverse().find(x=>x.cintura);
  if(a&&b&&a!==b&&c1&&c2&&c1!==c2){const db_=b.brazo-a.brazo,dc=c2.cintura-c1.cintura;
   out.push([db_>0&&dc<=0.5?'up':'',`Brazo ${db_>=0?'+':''}${fmtN(db_)} cm, cintura ${dc>=0?'+':''}${fmtN(dc)} cm`,db_>0&&dc<=0.5?'Ganas brazo sin sumar cintura: volumen limpio.':dc>1.5?'La cintura sube más rápido que el brazo: revisa el superávit.':'Sigue midiendo cada 2–4 semanas para ver la tendencia.'])}
 }
 return out;
}

/* ---------- resumen semanal ---------- */
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const MAIN_M=['Pecho','Espalda','Hombro','Bíceps','Tríceps','Pierna'];
function weekRange(off){const d=parseD(today()),dow=(d.getDay()+6)%7,mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-dow+7*off),sun=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6);return {a:ds(mon),b:ds(sun)}}
function weekStats(off){
 const w=weekRange(off),all=sorted(),ss=all.filter(s=>s.date>=w.a&&s.date<=w.b),before=all.filter(s=>s.date<w.a);
 const mus={},ind={},done=new Set();let sets=0,vol=0,cmin=0;
 for(const s of ss)for(const e of s.ex||[]){if(isDone(e.n)){done.add(e.n);continue}if(isCardio(e.n)){cmin+=e.sets.reduce((a,x)=>a+x.r,0);continue}const m=info(e.n)[1],k=e.sets.length;mus[m]=(mus[m]||0)+k;for(const o of secOf(e.n))if(o!==m)ind[o]=(ind[o]||0)+k;sets+=e.sets.length;vol+=e.sets.reduce((a,x)=>a+x.w*x.r,0)}
 const prs=[...new Map(ss.flatMap(prsFor).map(x=>[x.n,x])).values()];
 const up=[],down=[];
 for(const n of new Set(ss.flatMap(s=>(s.ex||[]).map(e=>e.n).filter(n=>!noStr(n))))){
  const ps=[...before].reverse().find(s=>(s.ex||[]).some(e=>e.n===n&&e.sets.length));if(!ps)continue;
  const pb=best(ps.ex.find(e=>e.n===n).sets),cb=Math.max(...ss.flatMap(s=>(s.ex||[]).filter(e=>e.n===n&&e.sets.length).map(e=>best(e.sets))));
  if(cb>pb*1.005)up.push(n);else if(cb<pb*0.985)down.push(n);
 }
 const wk=S.weights.filter(x=>x.date>=w.a&&x.date<=w.b).map(x=>x.kg);
 const dn=ss.filter(s=>(s.ex||[]).some(e=>isDone(e.n))).length;
 return {w,ss,sets,vol,cmin,dn,mus,ind,prs,up,down,avgW:wk.length?wk.reduce((a,b)=>a+b,0)/wk.length:null,days:new Set(ss.map(s=>(parseD(s.date).getDay()+6)%7))};
}
const volRange=p=>p.goal==='fue'?[6,15]:[10,20];
function weekTips(p,c,pv){
 const t=[],D=dpw(p),g=GOALS[p.goal]||GOALS.hip,cur=wkOff===0,[mn,mx]=volRange(p);
 if(!c.ss.length)return [cur?'Aún no hay entrenos esta semana. ¡A por el primero!':'Semana sin entrenos registrados.'];
 if(cur&&c.ss.length<D)t.push(`Llevas ${c.ss.length} de ${D} entrenos; te quedan ${D-c.ss.length}.`);
 if(!cur&&c.ss.length<D)t.push(`Te faltaron ${D-c.ss.length} entreno${D-c.ss.length>1?'s':''}. Si te cuesta cumplir ${D} días, valora una rutina de ${Math.max(2,c.ss.length)}.`);
 if(!cur||c.ss.length>=D){
  const low=MAIN_M.filter(m=>(c.mus[m]||0)<mn),high=Object.keys(c.mus).filter(m=>c.mus[m]>mx);
  if(low.length)t.push(`Poco volumen en ${low.map(m=>m.toLowerCase()+' ('+fmtN(c.mus[m]||0)+')').join(', ')}: añade series hasta acercarte a ${mn} por semana.`);
  if(high.length)t.push(`Mucho volumen en ${high.map(m=>m.toLowerCase()+' ('+fmtN(c.mus[m])+')').join(', ')}: más de ${mx} series semanales cuesta recuperarlas.`);
 }
 if(c.down.length>=2)t.push(`Bajaste en ${c.down.length} ejercicios (${c.down.slice(0,3).join(', ')}). Revisa sueño y comida; si se repite, haz una semana de descarga.`);
 if(c.avgW&&pv.avgW){
  const r=(c.avgW-pv.avgW)/pv.avgW*100,[lo,hi]=g.wk,s=`${r>=0?'+':''}${r.toFixed(2)} %`;
  if(r<lo-0.1)t.push(`Peso medio ${s} respecto a la semana anterior, por debajo de tu objetivo (${lo} a ${hi} %). ${p.goal==='def'?'Bajas demasiado rápido: sube unas 150 kcal.':'Sube unas 150–200 kcal al día.'}`);
  else if(r>hi+0.1)t.push(`Peso medio ${s} respecto a la semana anterior, por encima de tu objetivo (${lo} a ${hi} %). Baja unas 150–200 kcal al día.`);
  else t.push(`Peso medio ${s} respecto a la semana anterior: dentro de tu objetivo.`);
 }else if(!c.avgW)t.push('Pésate al menos 2 veces esta semana para poder valorar la tendencia.');
 if(c.up.length>=Math.max(2,c.down.length*2))t.push(`Mejoraste en ${c.up.length} ejercicios: la progresión funciona, sigue igual.`);
 return t;
}
function weekText(p,c,pv){
 const [mn,mx]=volRange(p);
 return [`Resumen semanal ${fmtD(c.w.a)} – ${fmtD(c.w.b)}`,`Entrenos: ${c.ss.length}/${dpw(p)} (${c.ss.map(s=>s.day).join(', ')||'—'})`,`Series: ${c.sets} (anterior ${pv.sets}). Volumen: ${Math.round(c.vol)} kg (anterior ${Math.round(pv.vol)})`,
  `Series por músculo (objetivo ${mn}–${mx}): `+[...new Set([...MAIN_M,...Object.keys(c.mus)])].map(m=>`${m} ${fmtN(c.mus[m]||0)}`).join(', '),
  `Mejoras: ${c.up.join(', ')||'—'}`,`Bajadas: ${c.down.join(', ')||'—'}`,`Récords: ${c.prs.map(x=>x.n+' '+x.txt).join('; ')||'—'}`,
  `Peso medio: ${c.avgW?fmtN(c.avgW)+' kg':'—'} (anterior ${pv.avgW?fmtN(pv.avgW)+' kg':'—'})`,'',...weekTips(p,c,pv).map(x=>'- '+x)].join('\n');
}
function vSem(p){
 const c=weekStats(wkOff),pv=weekStats(wkOff-1),D=dpw(p),cur=wkOff===0,[mn,mx]=volRange(p);
 const pct=(a,b)=>b?`${a>=b?'+':''}${Math.round((a-b)/b*100)} % vs anterior`:'sin datos previos';
 const ml=[...MAIN_M,...Object.keys(c.mus).filter(m=>!MAIN_M.includes(m))],scale=Math.max(mx+4,...ml.map(m=>(c.mus[m]||0)+(c.ind[m]||0)));
 const dow=(parseD(today()).getDay()+6)%7;
 const list=(arr,empty)=>arr.length?arr.map(esc).join(', '):`<span class="mut">${empty}</span>`;
 return `<section class="card">
  <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><button class="btn ghost sm" data-wk="-1" aria-label="Semana anterior">‹</button>
  <div style="text-align:center"><h2 style="margin:0">${cur?'Esta semana':wkOff===-1?'Semana pasada':'Semana'}</h2><span class="mut">${esc(fmtD(c.w.a))} – ${esc(fmtD(c.w.b))}${cur?', en curso':''}</span></div>
  <button class="btn ghost sm" data-wk="1" aria-label="Semana siguiente"${cur?' disabled style="opacity:.3"':''}>›</button></div>
  <div class="dots">${'LMXJVSD'.split('').map((l,i)=>`<span class="${c.days.has(i)?'on':''}${cur&&i===dow?' now':''}">${l}</span>`).join('')}</div>
  <div class="mgrid">
   <div><span class="mut">Entrenos</span><b>${c.ss.length}/${D}</b></div>
   <div><span class="mut">Series</span><b>${c.sets}</b><span class="mut">${pct(c.sets,pv.sets)}</span></div>
   <div><span class="mut">Volumen</span><b>${fmtN(c.vol/1000)} t</b><span class="mut">${pct(c.vol,pv.vol)}</span></div>
   <div><span class="mut">Récords</span><b>${c.prs.length}</b></div>
   ${c.dn?`<div><span class="mut">Circuitos</span><b>${c.dn}</b><span class="mut">día${c.dn>1?'s':''} con circuito</span></div>`:''}
   ${c.cmin||pv.cmin?`<div><span class="mut">Cardio</span><b>${fmtN(c.cmin)} min</b><span class="mut">${pct(c.cmin,pv.cmin)}</span></div>`:''}
  </div>
 </section>
 <section class="card"><h2>${cur?'Cómo vas':'Para la semana que viene'}</h2>${weekTips(p,c,pv).map(t=>`<div class="tip">${esc(t)}</div>`).join('')}</section>
 <section class="card"><h2>Series por músculo</h2>
  <p class="mut">Series directas por grupo muscular. En claro y con «+», el trabajo indirecto (el press banca ayuda a tríceps y hombro): solo como referencia, no cuenta para el objetivo. La franja punteada marca el objetivo de ${mn} a ${mx} por semana.</p>
  ${ml.map(m=>{const n=c.mus[m]||0,x=c.ind[m]||0,col=n<mn?'var(--yel)':n>mx?'var(--red)':'var(--grn)';return `<div class="mbar"><span>${esc(m)}</span><div><i style="width:${n/scale*100}%;background:${col}"></i>${x?`<i class="ind" style="left:${n/scale*100}%;width:${x/scale*100}%;background:${col}"></i>`:''}<em style="left:${mn/scale*100}%;width:${(mx-mn)/scale*100}%"></em></div><b>${n}${x?`<small class="mut" title="Series indirectas">+${x}</small>`:''}</b></div>`}).join('')}
 </section>
 <section class="card"><h2>Progreso de la semana</h2>
  <p><b style="color:var(--grn)">Mejoraste (${c.up.length}):</b> ${list(c.up,'ninguno todavía')}</p>
  <p><b style="color:var(--red)">Bajaste (${c.down.length}):</b> ${list(c.down,'ninguno')}</p>
  <p><b>Récords:</b> ${c.prs.length?c.prs.map(x=>`${esc(x.n)} <span class="mut">(${esc(x.txt)})</span>`).join(', '):'<span class="mut">ninguno</span>'}</p>
  <p><b>Peso medio:</b> ${c.avgW?fmtN(c.avgW)+' kg':'<span class="mut">sin pesajes</span>'}${c.avgW&&pv.avgW?` <span class="mut">(anterior ${fmtN(pv.avgW)} kg)</span>`:''}</p>
  <p class="mut">Mejora o bajada = mejor 1RM estimado de la semana frente a la última vez que hiciste ese ejercicio.</p>
  <button class="btn ghost" data-a="copysem">Copiar resumen en texto</button> <span id="csMsg" class="mut"></span>
 </section>`;
}

/* ---------- temporizador ---------- */
let rest={end:0,total:1,iv:null},ac=null;
function tick(){
 const left=Math.max(0,Math.ceil((rest.end-Date.now())/1000));
 $('#rTime').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 $('#rProg i').style.width=(100*left/rest.total)+'%';
 if(left<=0){stopRest();alarm()}
}
function startRest(sec,label){rest.end=Date.now()+sec*1000;rest.total=sec;$('#rLbl').textContent=label;$('#rest').hidden=false;document.body.classList.add('resting');clearInterval(rest.iv);rest.iv=setInterval(tick,250);tick()}
function stopRest(){clearInterval(rest.iv);$('#rest').hidden=true;document.body.classList.remove('resting')}
function alarm(){
 try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(e){}
 try{if(ac)[0,.3,.6].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.18)})}catch(e){}
}
document.addEventListener('click',()=>{try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();else if(ac.state==='suspended')ac.resume()}catch(e){}},true);
/* al volver a la app tras bloquear el móvil, el intervalo pudo pararse: recalcula */
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!$('#rest').hidden)tick();freshDate()});
$('#rest').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const v=b.dataset.rt;
 if(v==='stop')return stopRest();
 rest.end=Math.max(Date.now()+1000,rest.end+(+v)*1000);rest.total=Math.max(rest.total,Math.ceil((rest.end-Date.now())/1000));tick();
});

/* ---------- vistas ---------- */
function header(){
 const p=S.profile;
 $('#hProf').innerHTML=PROFILES.map((x,i)=>`<button data-pid="${esc(x.id)}" class="${x.id===PID?'on':''}" aria-pressed="${x.id===PID}">${esc(pName(x,i))}</button>`).join('')+(PROFILES.length<4?'<button data-pnew="1" aria-label="Añadir perfil">+ Perfil</button>':'');
 if(!ready){$('#hTitle').textContent='Tu gym tracker';$('#hSub').textContent='Cargando tus datos…';$('#hStats').innerHTML='';return}
 if(!p){$('#hTitle').textContent=PID!=='main'?'Nuevo perfil':'Vamos a conocerte';$('#hSub').textContent='Necesito unos datos para montarte el plan.';$('#hStats').innerHTML='';return}
 $('#hTitle').textContent='Hola, '+(p.name||'crack');
 $('#hSub').textContent=(GOALS[p.goal]||GOALS.hip).n+', '+dpw(p)+' días por semana'+(isCustom()?', rutina propia':'');
 const wk=weekStats(0),dow=(parseD(today()).getDay()+6)%7;
 $('#hStats').innerHTML='LMXJVSD'.split('').map((l,i)=>`<span class="d${wk.days.has(i)?' on':''}${i===dow?' now':''}"><i></i>${l}</span>`).join('')
  +`<span class="sum"><b>${wk.ss.length}/${dpw(p)}</b>esta semana</span>`;
 $('#hStats').setAttribute('aria-label',`Esta semana: ${wk.ss.length} de ${dpw(p)} entrenos`);
}
function profileForm(p,first){
 p=p||{name:'',sex:'h',age:'',cm:'',kg:'',goal:'hip',exp:'int',days:4,focus:'eq'};
 const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${esc(Array.isArray(l)?l[0]:(l.n||l))}</option>`).join('');
 return `<form id="pf" class="card">
 <h2>${first?'Primero, tus datos':'Tu perfil'}</h2>
 ${first?'<p class="mut">Con esto calculo tu plan, tus calorías y los rangos de repeticiones. Después podrás crear tu propia rutina si lo prefieres.</p>':''}
 <div class="grid2">
  <label>Nombre<input name="name" value="${esc(p.name)}" autocomplete="given-name"></label>
  <label>Sexo<select name="sex">${opt({h:'Hombre',m:'Mujer'},p.sex)}</select></label>
  <label>Edad<input name="age" inputmode="numeric" value="${esc(p.age)}" required></label>
  <label>Altura (cm)<input name="cm" inputmode="decimal" value="${esc(p.cm)}" required></label>
  <label>Peso (kg)<input name="kg" inputmode="decimal" value="${esc(first?p.kg:curW())}" required></label>
  <label>Experiencia<select name="exp">${opt(EXP,p.exp)}</select></label>
  <label>Objetivo<select name="goal">${opt(GOALS,p.goal)}</select></label>
  <label>Días por semana<select name="days">${opt({3:'3 días',4:'4 días',5:'5 días',6:'6 días'},p.days)}</select></label>
  <label>Prioridad muscular<select name="focus">${opt(FOCUS,p.focus)}</select></label>
 </div>
 ${first?'':`<h3 style="margin-top:18px">Temporizador de descanso</h3>
 <div class="grid2" style="margin-top:8px">
  <label>Básicos (segundos)<input name="restC" inputmode="numeric" value="${esc(p.restC||150)}"></label>
  <label>Aislamiento (segundos)<input name="restI" inputmode="numeric" value="${esc(p.restI||75)}"></label>
  <label>Arrancar al meter reps<select name="autoRest">${opt({1:'Sí',0:'No'},p.autoRest===false?0:1)}</select></label>
 </div>
 <h3 style="margin-top:18px">Barra y discos</h3>
 <div class="grid2" style="margin-top:8px">
  <label>Peso de la barra (kg)<input name="bar" inputmode="decimal" value="${esc(fmtP(gym(p).bar))}"></label>
  <label>Series de calentamiento<select name="warm">${opt({1:'Sí',0:'No'},p.warm===false?0:1)}</select></label>
 </div>
 <label style="margin-top:8px">Discos que tienes (kg, separados por espacios)<input name="plates" value="${esc(gym(p).plates.map(fmtP).join(' '))}"></label>
 <p class="mut">Con esto te digo qué discos poner en cada lado y redondeo las sugerencias de peso a lo que puedes montar.</p>`}
 <p id="pfErr" class="mut" style="color:var(--red)"></p>
 <button class="btn" type="submit">${first?'Crear mi plan':'Guardar cambios'}</button>
 </form>`;
}
/* ---------- entreno a medias ----------
   hasReps: ya hay series hechas; hasWork: hay algo que se perdería al rehacer el borrador */
const hasReps=()=>!!draft&&draft.ex.some(e=>e.sets.some(s=>String(s.r??'').trim()));
const hasWork=()=>hasReps()||!!(draft&&String(draft.note||'').trim());
/* tras cambiar el plan, la vista crea un borrador nuevo salvo que haya un entreno empezado */
function dropDraft(){if(!hasWork())draft=null}
/* un borrador sin empezar es siempre de hoy, salvo que hoy se haya elegido otra fecha a mano */
function freshDate(){
 if(!draft||hasReps()||draft.date===today()||draft.dateSet===today())return;
 draft.date=today();delete draft.dateSet;saveDraft();
 const el=$('#dDate');if(el){el.max=draft.date;el.value=draft.date}
}
/* se llama antes de cambiar datos; lo que devuelve, después: actualiza los pesos sugeridos que no se han tocado */
function trackSug(){
 const sug=()=>draft?draft.ex.map(e=>suggest(e.n,e.sc||schemeFor(e.n,S.profile)).w):[],old=sug();
 return ()=>{if(!draft)return;sug().forEach((w,i)=>{for(const s of draft.ex[i].sets)if(!String(s.r??'').trim()&&num(s.w)===old[i])s.w=w??''});saveDraft()};
}
/* día siguiente al último entreno del plan; las sesiones libres no cuentan */
function nextDay(days){const l=sorted().filter(s=>s.day!=='Libre').at(-1);return days[((l?days.findIndex(d=>d.name===l.day):-1)+1)%days.length]}
function newDraft(d){
 const ex=(d?d.ex:[]).map(e=>{const sc={sets:e.sets,lo:e.lo,hi:e.hi},sg=suggest(e.n,sc);return {n:e.n,sc,sets:Array.from({length:sc.sets},()=>({w:sg.w??'',r:''}))}});
 draft={day:d?d.name:'Libre',date:today(),ex};swapI=-1;noteI=-1;dayAsk=null;undo=[];saveDraft();
}
/* ejercicios por los que cambiar uno: primero los del mismo músculo */
function knownEx(){return [...new Set([...Object.keys(LIB),...Object.keys((S.routine&&S.routine.lib)||{}),...allEx()])]}
/* ---------- selector de ejercicios con buscador ---------- */
const PICK={};
const fold=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* palabras que la gente busca con otro nombre */
const SYN={smith:'multipower',guiada:'multipower',rdl:'rumano',ez:'barra z',pecdeck:'aperturas maquina','pec deck':'aperturas maquina',
 trapecio:'encogimientos',gluteo:'hip thrust patada puente',abs:'crunch',abdominales:'crunch abdominales',dorsal:'jalon dominadas',
 isquios:'femoral',cuadriceps:'cuadriceps sentadilla prensa',hack:'hack',kroc:'remo con mancuerna'};
const byMus=names=>{const g=new Map();for(const n of names){const m=info(n)[1];if(!g.has(m))g.set(m,[]);g.get(m).push(n)}
 const order=[...MUSCLES,'Cardio'];return [...g].sort((a,b)=>(order.indexOf(a[0])+99*(order.indexOf(a[0])<0))-(order.indexOf(b[0])+99*(order.indexOf(b[0])<0))).map(([m,l])=>[m,l.sort((a,b)=>a.localeCompare(b,'es'))])};
function pickMatch(n,q){
 const words=fold(q).trim().split(/\s+/).filter(Boolean);if(!words.length)return true;
 const f=fold(n);return words.every(w=>f.includes(w)||(SYN[w]||'').split(' ').some(x=>x&&f.includes(x)));
}
function pickOpts(id,q=''){
 const k=PICK[id];if(!k)return '';
 const gs=k.groups.map(([l,ns])=>[l,ns.filter(n=>pickMatch(n,q))]).filter(([,ns])=>ns.length);
 const o=ns=>ns.map(n=>`<option>${esc(n)}</option>`).join('');
 return k.head+(gs.length?gs.map(([l,ns])=>l?`<optgroup label="${esc(l)}">${o(ns)}</optgroup>`:o(ns)).join(''):(q?'<option value="" disabled>Ningún ejercicio coincide</option>':''));
}
/* groups: [[etiqueta, nombres]]; head: opciones fijas al principio (p. ej. «Añadir ejercicio…») */
function exPicker(id,groups,{head='',attrs=''}={}){
 PICK[id]={groups,head};
 return `<input type="search" class="exq" data-for="${id}" placeholder="Buscar: multipower, búlgara, polea…" aria-label="Buscar ejercicio" autocomplete="off" enterkeyhint="search"><select id="${id}" ${attrs}>${pickOpts(id)}</select>`;
}
function swapOpts(n){
 const m=info(n)[1],k=knownEx().filter(x=>x!==n&&!draft.ex.some(e=>e.n===x)).sort((a,b)=>a.localeCompare(b,'es'));
 const used=new Set([n,...draft.ex.map(e=>e.n)]),db=(ALT[uniBase(n)]||[]).filter(x=>!used.has(x));
 const vr=noStr(n)||isSide(n)?[]:[isVar(n)?uniBase(n):n+UNI].filter(x=>!used.has(x));
 const rest=k.filter(x=>!db.includes(x)&&!vr.includes(x));
 const same=rest.filter(x=>info(x)[1]===m);return {db,vr,same,other:rest.filter(x=>info(x)[1]!==m)};
}
/* se puede guardar el cambio en la rutina si el ejercicio está en el día de hoy y no hay una rutina propia guardada sin usar */
const canKeep=(n,p)=>draft.day!=='Libre'&&plan(p).some(d=>d.name===draft.day&&d.ex.some(x=>x.n===n))&&(isCustom()||!(S.routine&&S.routine.days&&S.routine.days.length));
function swapPanel(e,p){
 const o=swapOpts(e.n);
 return `<div class="xedit"><label>Cambiar ${esc(e.n)} por${exPicker('swapSel',[['Con mancuernas',o.db],[isVar(e.n)?'Con los dos lados':'Unilateral (reps por lado)',o.vr],[info(e.n)[1],o.same],...byMus(o.other).map(([m,l])=>[m==='Otro'?'Otros':m,l])])}</label>
  ${canKeep(e.n,p)?`<label>Cuánto tiempo<select id="swapKeep"><option value="0">Solo hoy</option><option value="1">Desde hoy, también en la rutina${isCustom()?'':' (tu plan pasa a ser «Mi rutina»)'}</option></select></label>`:''}
  <p class="mut">${e.sets.some(s=>String(s.r??'').trim())?`Las series que ya has hecho se quedan en ${esc(e.n)}; las que faltan pasan al ejercicio nuevo`:'Mantiene las series y el rango de reps de este hueco'}${e.sc?': '+e.sc.sets+'×'+e.sc.lo+'–'+e.sc.hi:''}.</p>
  <div class="row"><button class="btn sm" data-a="swapok">Cambiar</button><button class="btn ghost sm" data-a="swapclose">Cancelar</button></div></div>`;
}
function notePanel(e){
 const v=(S.notes||{})[e.n]||'',cur=noteTxt[e.n]??v;
 return `<div class="xedit"><label>Nota para ${esc(e.n)}<textarea id="noteIn" rows="2" maxlength="500" placeholder="Asiento en el 4, agarre cerrado, molestia en el hombro…">${esc(cur)}</textarea></label><p class="mut">Se queda guardada y te la enseño cada vez que hagas este ejercicio.</p>
  <div class="row"><button class="btn sm" data-a="notesave">Guardar nota</button><button class="btn ghost sm" data-a="noteclose">Cancelar</button>${v?'<button class="btn ghost sm" data-a="notedel">Borrar nota</button>':''}</div></div>`;
}
/* pesos de las series: los apuntados o, si no hay, el sugerido */
function setWs(e,sg){const ws=[...new Set(e.sets.map(s=>num(s.w)).filter(x=>x>0))];return ws.length?ws:sg.w>0?[sg.w]:[]}
function exExtra(e,i,p,sg){
 const ws=setWs(e,sg),W=ws[0],wu=warmups(e.n,W,p),done=new Set(e.wu||[]),bar=isLoad(e.n),pp=pFor(e.n,p);
 return (wu.length?`<div class="wu"><span class="mut">Calentamiento</span>${wu.map(x=>{const k=x.w+'x'+x.r;return `<button class="wuc${done.has(k)?' on':''}" data-a="wu" data-k="${esc(k)}" aria-pressed="${done.has(k)}">${esc(fmtP(x.w))}×${x.r}</button>`}).join('')}</div>`:'')
  +(bar&&ws.length?`<p class="plt">${ws.slice(0,3).map(w=>`<span class="pll">${plateSVG(w,pp)}<span>Discos para <span class="nw">${esc(fmtP(w))} kg${isSmith(e.n)?' en discos':''}:</span> <b>${esc(platesTxt(w,pp))}</b></span></span>`).join('')}</p>`:'')
  +(bar&&wu.length>(isSmith(e.n)?0:1)?`<p class="plt mut">Calentamiento, por lado: ${wu.slice(isSmith(e.n)?0:1).map(x=>'<span class="nw">'+esc(fmtP(x.w))+' → '+esc(platesShort(x.w,pp))+'</span>').join('; ')}</p>`:'');
}
/* aviso para recuperar la última serie borrada de este ejercicio */
function undoBar(e){
 const u=undo.findLast(x=>x.e===e);if(!u)return '';
 const w=num(u.s.w),r=num(u.s.r),cd=isCardio(e.n);
 return `<div class="undo" role="status"><span>${cd?'Bloque borrado':'Serie borrada'}${r>0?': '+(cd?esc(fmtN(r))+' min':(w>0?esc(fmtP(w))+' kg × ':'')+esc(fmtN(r))+(w>0?'':' reps')):''}</span><button class="btn ghost sm" data-a="unset">Deshacer</button></div>`;
}
/* último ejercicio quitado que se puede recuperar (no, si ya se ha vuelto a añadir) */
const lastRm=()=>undo.findLast(u=>u.x&&!draft.ex.some(e=>e.n===u.x.n));
function undoRmBar(u){
 const k=u.x.sets.filter(s=>num(s.r)>0).length,cd=isCardio(u.x.n);
 return `<div class="undo rm" role="status"><span><b>${esc(u.x.n)}</b> quitado${!k?'':isDone(u.x.n)?', ya marcado como hecho':`, con ${k} ${cd?'bloque':'serie'}${k>1?'s':''}`}</span><button class="btn ghost sm" data-a="unrm">Deshacer</button></div>`;
}
function refreshExtra(i){
 const el=document.querySelector(`.ex[data-i="${i}"] .xtra`),p=S.profile;if(!el||!draft.ex[i])return;
 const e=draft.ex[i],sc=e.sc||schemeFor(e.n,p);el.innerHTML=exExtra(e,i,p,suggest(e.n,sc));
}
function vHoy(p){
 const days=plan(p);
 if(!draft||!(hasWork()||days.some(d=>d.name===draft.day)||draft.day==='Libre'))newDraft(nextDay(days));
 freshDate();
 const pr=prBanner&&prBanner.length?`<section class="card prcard"><h2>¡Nuevo récord!</h2>${prBanner.map(x=>`<p style="margin:6px 0"><b>${esc(x.n)}</b>: ${esc(x.txt)}</p>`).join('')}</section>`:'';
 const insA=insights(p),ins=insA.map(([k,h,t])=>`<div class="tip ${k}"><b>${esc(h)}</b><span class="mut">${esc(t)}</span></div>`).join('');
 const SGL={up:'↑ Sube a ',down:'↓ Baja a ',keep:'= Mantén ',reps:'+1 rep con '};
 const exCards=draft.ex.map((e,i)=>{
  const sc=e.sc||schemeFor(e.n,p),sg=suggest(e.n,sc),ls=lastSets(e.n),cd=isCardio(e.n);
  if(isDone(e.n)){const on=e.sets.some(x=>num(x.r)>0);return `<div class="ex" data-i="${i}">
   <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3><span class="no">${i+1}</span>${esc(e.n)}</h3><span class="pill">Marcar hecho</span></div>
   <div class="tag"><span>${esc(info(e.n)[1])}, sin apuntar series</span>${ls?`<span>Última vez el ${esc(fmtD(ls.date))}</span>`:''}</div>
   ${(S.notes||{})[e.n]&&noteI!==i?`<p class="xnote"><b>Tu nota</b> ${esc(S.notes[e.n])}</p>`:''}
   ${noteI===i?notePanel(e):''}${swapI===i?swapPanel(e,p):''}
   <button class="btn${on?'':' ghost'} donebtn" data-a="done" aria-pressed="${on}">${on?'✓ Hecho':'Marcar como hecho'}</button>
   <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-a="swap" aria-expanded="${swapI===i}">Cambiar</button><button class="btn ghost sm" data-a="note" aria-expanded="${noteI===i}">${(S.notes||{})[e.n]?'Editar nota':'Nota'}</button><button class="btn ghost sm" data-a="rmex">Quitar</button></div>
  </div>`}
  return `<div class="ex" data-i="${i}">
   <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3><span class="no">${i+1}</span>${esc(e.n)}</h3><span class="pill">${cd?sc.lo+'–'+sc.hi+' min'+(sc.sets>1?', '+sc.sets+' bloques':''):sc.sets+'×'+sc.lo+'–'+sc.hi}</span></div>
   <div class="tag"><span>${cd?'Cardio':esc(info(e.n)[1])+', '+(info(e.n)[0]==='c'?'básico':'aislamiento')}</span>${ls?`<span>Última vez el ${esc(fmtD(ls.date))}</span>`:''}</div>
   ${(S.notes||{})[e.n]&&noteI!==i?`<p class="xnote"><b>Tu nota</b> ${esc(S.notes[e.n])}</p>`:''}
   ${noteI===i?notePanel(e):''}${swapI===i?swapPanel(e,p):''}
   <details class="sug k-${sg.k}"><summary>${sg.k==='cardio'?esc(hist(e.n).length?'Objetivo: '+fmtN(sg.r)+' min':'Primera vez: '+sc.lo+'–'+sc.hi+' min'):sg.k==='new'&&sg.w!=null?esc('Prueba con '+fmtN(sg.w)+' kg'):sg.k==='new'?(info(e.n)[1]==='Core'?'Primera vez: peso opcional':'Primera vez: elige peso'):sg.w==null?'+1 rep por serie':esc(SGL[sg.k]+fmtN(sg.w)+' kg')}</summary><p>${esc(sg.txt)}</p></details>
   <div class="xtra">${exExtra(e,i,p,sg)}</div>
   <div class="sets pv"><span></span><span class="mut">Anterior</span><span class="mut" style="text-align:center">${cd?cMet(e.n):isDb(e.n)?'kg c/u':isSmith(e.n)?'kg discos':'kg'}</span><span class="mut" style="text-align:center">${cd?'min':isUni(e.n)?'reps izq. / der.':'reps'}</span><span></span>
   ${e.sets.map((s,j)=>{const q=ls&&ls.sets[j];return `<span class="n">${j+1}</span><span class="prev">${q?(cd?esc(cTxt(e.n,q)):esc(fmtN(q.w))+'×'+esc(repTxt(q))):'—'}</span><input inputmode="decimal" data-f="w" data-j="${j}" value="${esc(s.w)}" placeholder="${cd?'opcional':esc(sg.w??'kg')}" aria-label="${cd?(cMet(e.n)==='nivel'?'Nivel':'Kilómetros'):'Peso'} serie ${j+1}">${isUni(e.n)?`<span class="lr"><input inputmode="numeric" data-f="ri" data-j="${j}" value="${esc(s.ri??'')}" placeholder="${esc(sg.r)}" aria-label="Reps lado izquierdo, serie ${j+1}"><input inputmode="numeric" data-f="rd" data-j="${j}" value="${esc(s.rd??'')}" placeholder="${esc(sg.r)}" aria-label="Reps lado derecho, serie ${j+1}"></span>`:`<input inputmode="${cd?'decimal':'numeric'}" data-f="r" data-j="${j}" value="${esc(s.r)}" placeholder="${esc(sg.r)}" aria-label="${cd?'Minutos':'Reps'} serie ${j+1}">`}<button class="x" data-a="rmset" data-j="${j}" aria-label="Quitar serie">×</button>`}).join('')}
   </div>${undoBar(e)}
   <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-a="addset">+ ${cd?'Bloque':'Serie'}</button>${cd?'':`<button class="btn ghost sm" data-a="rest">Descanso ${esc(fmtN(restFor(e.n,p)/60))} min</button>`}<button class="btn ghost sm" data-a="swap" aria-expanded="${swapI===i}">Cambiar</button>${cd||isSide(e.n)?'':`<button class="btn ghost sm" data-a="uni" aria-pressed="${isVar(e.n)}">${isVar(e.n)?'Con los dos lados':'Unilateral'}</button>`}<button class="btn ghost sm" data-a="note" aria-expanded="${noteI===i}">${(S.notes||{})[e.n]?'Editar nota':'Nota'}</button><button class="btn ghost sm" data-a="rmex">Quitar</button></div>
  </div>`;
 });
 const rm=lastRm(),none=!draft.ex.length;if(rm)exCards.splice(rm.i,0,undoRmBar(rm));
 const known=[...new Set([...Object.keys(LIB),...Object.keys((S.routine&&S.routine.lib)||{}),...allEx()])].filter(n=>!draft.ex.some(e=>e.n===n)).sort((a,b)=>a.localeCompare(b,'es'));
 const dowT=(parseD(today()).getDay()+6)%7,lw=dowT<=1?weekStats(-1):null;
 const wkCard=lw&&lw.ss.length?`<section class="card"><h3>Tu resumen de la semana pasada está listo</h3><p class="mut">${lw.ss.length} entrenos, ${lw.sets} series y ${lw.prs.length} récords</p><button class="btn sm" data-go="-1">Ver resumen</button></section>`:'';
 const insCard=`<details class="card fold"${S.sessions.length?'':' open'}><summary><h2>Sugerencias<span class="cnt">${insA.length}</span></h2></summary>${ins}</details>`;
 return sharedCard()+pr+backupNag()+`<section class="card plain">
  <h2>Entreno de hoy</h2>
  <div class="chips">${days.map(d=>`<button class="chip${d.name===draft.day?' on':''}" data-day="${esc(d.name)}">${esc(d.name)}</button>`).join('')}<button class="chip${draft.day==='Libre'?' on':''}" data-day="__libre">Libre</button></div>
  ${dayAsk&&hasWork()?`<div class="tip warn"><b>Tienes un entreno de ${esc(draft.day)} a medias</b><span class="mut">Si ${dayAsk===draft.day||(dayAsk==='__libre'&&draft.day==='Libre')?'lo empiezas de nuevo':`cambias a ${esc(dayAsk==='__libre'?'Libre':dayAsk)}`}, se borra lo que has apuntado.</span><div class="row" style="margin-top:8px"><button class="btn red sm" data-a="dayok">${dayAsk===draft.day||(dayAsk==='__libre'&&draft.day==='Libre')?'Borrar y empezar de nuevo':'Borrar y cambiar'}</button><button class="btn ghost sm" data-a="dayno">Seguir con el entreno</button></div></div>`:''}
  <label style="margin-top:12px">Fecha<input type="date" id="dDate" value="${esc(draft.date)}" max="${today()}"></label>
  <div id="exList">${exCards.join('')}${none?'<p class="mut">Sesión libre: añade los ejercicios que vayas haciendo.</p>':''}</div>
  <div class="pick" style="margin-top:16px">${exPicker('addSel',byMus(known),{head:'<option value="">Añadir ejercicio…</option>',attrs:'aria-label="Ejercicio a añadir"'})}<button class="btn ghost" data-a="addex">Añadir</button></div>
  <p class="mut">Deja vacía la serie que no hagas; solo se guardan las que tengan reps.</p>
  <label style="margin-top:12px">Notas de la sesión (opcional)<textarea id="dNote" rows="2" maxlength="1000" placeholder="Cómo te has encontrado, molestias, gimnasio lleno…">${esc(draft.note||'')}</textarea></label>
  <button class="btn big" style="margin-top:6px" data-a="save">Guardar sesión</button>
  ${flash?`<p class="note">${esc(flash)}</p>`:''}
 </section>`+wkCard+insCard;
}
function sharedCard(){
 if(shareMsg&&!shared)return `<section class="card"><p class="tip warn" style="margin:0">${esc(shareMsg)}</p></section>`;
 if(!shared)return '';
 return `<section class="card"><h2>Te han compartido una rutina</h2>
 <p class="mut">${shared.days.length} días: ${shared.days.map(d=>esc(d.name)).join(', ')}. Si la importas sustituye a tu rutina actual${isCustom()?' («Mi rutina»)':''}; tus entrenos, récords y medidas no se tocan.</p>
 <div class="row"><button class="btn" data-a="shimp">Importar rutina</button><button class="btn ghost" data-a="shno">Descartar</button></div>
 <details style="margin-top:10px"><summary class="mut" style="cursor:pointer">Ver ejercicios</summary>${dayList(shared.days)}</details></section>`;
}
const chartSVG=id=>`<svg class="chart" id="${id}" role="img"></svg>`;
const charts={};
function draw(id,pts,unit){
 const el=document.getElementById(id);if(!el)return;
 charts[id]=[pts,unit];
 const W=el.clientWidth||340,H=190,pl=40,pr=12,pt=14,pb=26;
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(pts.length<2){el.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="14">Necesito al menos 2 registros para la gráfica</text>`;return}
 const ys=pts.map(p=>p.y),mn=Math.min(...ys),mx=Math.max(...ys),pad=(mx-mn)*0.15||1,lo=mn-pad,hi=mx+pad;
 const X=i=>pl+i*(W-pl-pr)/(pts.length-1),Y=v=>pt+(hi-v)*(H-pt-pb)/(hi-lo);
 el.innerHTML=[lo+pad,(lo+hi)/2,hi-pad].map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="currentColor" opacity=".12"/><text x="${pl-6}" y="${Y(t)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${Math.round(t*10)/10}</text>`).join('')
 +`<polyline fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" points="${pts.map((p,i)=>X(i)+','+Y(p.y)).join(' ')}"/>`
 +pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.y)}" r="4" fill="var(--blue)"><title>${esc(fmtD(p.x))}: ${p.y} ${unit}</title></circle>`).join('')
 +`<text x="${pl}" y="${H-6}" font-size="12" fill="currentColor" opacity=".6">${esc(fmtD(pts[0].x))}</text><text x="${W-pr}" y="${H-6}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${esc(fmtD(pts.at(-1).x))}</text>`;
}
const ro=new ResizeObserver(()=>{for(const k in charts)draw(k,...charts[k])});
function vSessEdit(p){
 const names=[...new Set([...plan(p).map(d=>d.name),sEdit.day,'Libre'])];
 const known=[...new Set([...Object.keys(LIB),...Object.keys((S.routine&&S.routine.lib)||{}),...allEx()])].filter(n=>!sEdit.ex.some(e=>e.n===n)).sort((a,b)=>a.localeCompare(b,'es'));
 return `<section class="card"><h2>Editar entreno</h2>
 <p class="mut">Corrige pesos, reps, series, ejercicios, fecha o día. Al guardar se recalculan los récords, el 1RM estimado, las sugerencias de peso, el historial y el resumen semanal.</p>
 <div class="grid2"><label>Día<select id="sDay">${names.map(n=>`<option${n===sEdit.day?' selected':''}>${esc(n)}</option>`).join('')}</select></label><label>Fecha<input type="date" id="sDate" value="${esc(sEdit.date)}" max="${today()}"></label></div>
 <label style="margin-top:10px">Notas de la sesión<textarea id="sNote" rows="2" maxlength="1000">${esc(sEdit.note||'')}</textarea></label>
 ${sEdit.ex.map((e,i)=>`<div class="ex sx" data-si="${i}">
  <div class="row" style="justify-content:space-between"><h3>${esc(e.n)}</h3><button class="btn ghost sm" data-s="rmex">Quitar ejercicio</button></div>
  <div class="sets" style="margin-top:8px"><span></span><span class="mut" style="text-align:center">kg</span><span class="mut" style="text-align:center">${isUni(e.n)?'reps izq. / der.':'reps'}</span><span></span>
  ${e.sets.map((s,j)=>`<span class="n">${j+1}</span><input inputmode="decimal" data-sf="w" data-j="${j}" value="${esc(s.w)}" placeholder="kg" aria-label="Peso serie ${j+1}">${isUni(e.n)?`<span class="lr"><input inputmode="numeric" data-sf="ri" data-j="${j}" value="${esc(s.ri??'')}" placeholder="izq." aria-label="Reps lado izquierdo, serie ${j+1}"><input inputmode="numeric" data-sf="rd" data-j="${j}" value="${esc(s.rd??'')}" placeholder="der." aria-label="Reps lado derecho, serie ${j+1}"></span>`:`<input inputmode="numeric" data-sf="r" data-j="${j}" value="${esc(s.r)}" placeholder="reps" aria-label="Reps serie ${j+1}">`}<button class="x" data-s="rmset" data-j="${j}" aria-label="Quitar serie">×</button>`).join('')}
  </div>
  <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-s="addset">+ Serie</button></div>
 </div>`).join('')||'<p class="mut">Sin ejercicios: añade al menos uno.</p>'}
 <div class="pick" style="margin-top:16px">${exPicker('sAdd',byMus(known),{head:'<option value="">Añadir ejercicio…</option>',attrs:'aria-label="Ejercicio a añadir"'})}<button class="btn ghost" data-s="addex">Añadir</button></div>
 <p class="mut">Las series sin reps no se guardan.</p>
 ${sErr?`<p style="color:var(--red)">${esc(sErr)}</p>`:''}
 <div class="row" style="margin-top:12px"><button class="btn" data-s="save" style="flex:1">Guardar cambios</button><button class="btn ghost" data-s="cancel">Cancelar</button></div>
 </section>`;
}
function vProg(p){
 if(sEdit)return vSessEdit(p);
 const ex=strEx().sort((a,b)=>a.localeCompare(b,'es'));
 if(!exSel||!ex.includes(exSel))exSel=ex[0]||null;
 const h=exSel?hist(exSel):[];
 const bestNow=h.length?Math.round(best(h.at(-1).sets)):0,first=h.length?Math.round(best(h[0].sets)):0;
 const recs=ex.map(n=>{let bw={v:-1},be={v:-1};for(const x of hist(n)){for(const s of x.sets){if(s.w>bw.v)bw={v:s.w,r:s.r,d:x.date};if(e1(s)>be.v)be={v:e1(s),d:x.date}}}return {n,bw,be}}).filter(r=>r.bw.v>=0);
 const ws=wSorted(),ms=mSorted(),lastM=ms.at(-1)||{};
 const sess=sorted().reverse().slice(0,30);
 const SUBS={fuerza:'Fuerza',cuerpo:'Cuerpo',hist:'Historial'},sub=k=>progSub===k?'':' hidden';
 return `<div class="subnav" role="tablist">${Object.entries(SUBS).map(([k,l])=>`<button role="tab" data-sub="${k}" class="${progSub===k?'on':''}" aria-selected="${progSub===k}">${l}</button>`).join('')}</div>`+(flash?`<section class="card" style="border-left:5px solid var(--grn)"><p style="margin:0">${esc(flash)}</p></section>`:'')+`<div${sub('fuerza')}><section class="card"><h2>Fuerza por ejercicio</h2>
 ${ex.length&&h.length?`<select id="exSel" aria-label="Ejercicio">${ex.map(n=>`<option${n===exSel?' selected':''}>${esc(n)}</option>`).join('')}</select>
  <div class="row" style="gap:24px;margin:14px 0 4px"><div><div class="big">${bestNow} kg</div><span class="mut">1RM estimado actual</span></div>
  <div><div class="big" style="color:${bestNow>=first?'var(--grn)':'var(--red)'}">${bestNow-first>=0?'+':''}${bestNow-first} kg</div><span class="mut">desde ${esc(fmtD(h[0].date))}</span></div></div>
  ${chartSVG('cEx')}
  <div class="scroll"><table><thead><tr><th>Fecha</th><th>Series (kg×reps)</th><th>1RM est.</th></tr></thead><tbody>
  ${h.slice().reverse().slice(0,8).map(x=>`<tr><td>${esc(fmtD(x.date))}</td><td>${x.sets.map(s=>esc(fmtN(s.w))+'×'+esc(repTxt(s))).join(', ')}</td><td>${Math.round(best(x.sets))}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="mut">1RM estimado con Epley: peso × (1 + reps/30). Sirve para comparar sesiones con reps distintas.</p>`
 :'<p class="mut">Cuando guardes tu primera sesión verás aquí la evolución de cada ejercicio.</p>'}
 </section>
 <section class="card"><h2>Récords personales</h2>
 ${recs.length?`<div class="scroll"><table><thead><tr><th>Ejercicio</th><th>Mejor peso</th><th>Mejor 1RM est.</th></tr></thead><tbody>
  ${recs.map(r=>`<tr><td>${esc(r.n)}</td><td><b>${fmtN(r.bw.v)} kg</b> ×${esc(r.bw.r)}<br><span class="mut">${esc(fmtD(r.bw.d))}</span></td><td><b>${fmtN(r.be.v)} kg</b><br><span class="mut">${esc(fmtD(r.be.d))}</span></td></tr>`).join('')}
 </tbody></table></div><p class="mut">Cuando batas uno al guardar una sesión te aviso al momento.</p>`:'<p class="mut">Aquí aparecerán tus mejores marcas por ejercicio.</p>'}
 </section></div>
 <div${sub('cuerpo')}><section class="card"><h2>Peso corporal</h2>
  <form id="wf" class="row"><input id="wIn" inputmode="decimal" placeholder="kg" style="flex:1;margin:0" aria-label="Peso de hoy"><button class="btn" type="submit">Anotar hoy</button></form>
  ${chartSVG('cW')}
  ${ws.length?`<p class="mut">${ws.length} registros. Último, ${esc(fmtD(ws.at(-1).date))}: ${esc(fmtN(ws.at(-1).kg))} kg</p>`:''}
 </section>
 ${vComp()}
 <section class="card"><h2>Medidas corporales</h2>
  <p class="mut">En cm, por la mañana y siempre en el mismo sitio. Brazo contraído en la parte más ancha; cintura a la altura del ombligo. Rellena solo las que quieras.</p>
  <form id="mf"><div class="grid3">${Object.entries(MEAS).map(([k,l])=>`<label>${l}<input name="${k}" inputmode="decimal" placeholder="${esc(lastM[k]?fmtN(lastM[k]):'cm')}"></label>`).join('')}</div>
  <button class="btn" type="submit" style="margin-top:10px">Guardar medidas de hoy</button></form>
  ${ms.length?`<div class="mgrid">${Object.entries(MEAS).map(([k,l])=>{const f=ms.find(x=>x[k]),z=[...ms].reverse().find(x=>x[k]);if(!z)return '';const d=z[k]-f[k];return `<div><span class="mut">${l}</span><b>${fmtN(z[k])}</b><span class="mut" style="color:${d>0?(k==='cintura'?'var(--red)':'var(--grn)'):d<0?(k==='cintura'?'var(--grn)':'var(--red)'):'var(--mut)'}">${f===z?'—':(d>=0?'+':'')+fmtN(d)+' cm'}</span></div>`}).join('')}</div>
  <select id="measSel" aria-label="Medida">${Object.entries(MEAS).map(([k,l])=>`<option value="${k}"${k===measSel?' selected':''}>${l}</option>`).join('')}</select>
  ${chartSVG('cM')}`:''}
 </section></div>
 <div${sub('hist')}><section class="card"><h2>Historial</h2>
 ${sess.length?sess.map(s=>{const np=prsFor(s).length;return `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><div><b>${esc(s.day)}</b> ${np?`<span class="pill pr">PR ×${np}</span>`:''}<br><span class="mut">${esc(fmtD(s.date))}: ${(s.ex||[]).length} ejercicios, ${(s.ex||[]).reduce((a,e)=>a+e.sets.length,0)} series, ${Math.round((s.ex||[]).filter(e=>!noStr(e.n)).reduce((a,e)=>a+e.sets.reduce((b,x)=>b+x.w*x.r,0),0)).toLocaleString('es-ES')} kg volumen</span>${s.note?`<br><span class="snote">${esc(s.note)}</span>`:''}</div>
  <div class="row"><button class="btn ghost sm" data-edit="${esc(s.id)}">Editar</button>${confirmDel===s.id?`<button class="btn red sm" data-del="${esc(s.id)}">¿Borrar?</button>`:`<button class="btn ghost sm" data-ask="${esc(s.id)}">Borrar</button>`}</div></div>`}).join(''):'<p class="mut">Aún no hay sesiones.</p>'}
 </section></div>`;
}
function vComp(){
 const cs=[...(S.comp||[])].sort((a,b)=>a.date.localeCompare(b.date)),cf=cs[0],cl=cs.at(-1);
 const fy=s=>parseD(s).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'});
 return `<section class="card"><h2>Composición corporal</h2>
 <p class="mut">Datos de báscula de bioimpedancia (Boditrax o similar). Rellena solo los que tengas. La diferencia compara con tu primer escaneo.</p>
 ${cs.length?`<p class="mut">${cs.length} escaneo${cs.length>1?'s':''}; el primero, ${esc(fy(cf.date))}${cf!==cl?', y el último, '+esc(fy(cl.date)):''}</p>
  <div class="mgrid">${Object.entries(COMP).map(([k,[l,u,dir]])=>{if(cl[k]==null)return '';const f=cs.find(x=>x[k]!=null),d=cl[k]-f[k],col=!d||!dir?'var(--mut)':(d*dir>0?'var(--grn)':'var(--red)');return `<div><span class="mut">${l}${u?' ('+u+')':''}</span><b>${fmtN(cl[k])}</b><span class="mut" style="color:${col}">${f===cl?'—':(d>=0?'+':'')+fmtN(d)}</span></div>`}).join('')}</div>
  ${cl.peso&&cl.grasa?`<p class="mut">Grasa corporal: ${fmtN(cl.grasa/cl.peso*100)} %${cf!==cl&&cf.peso&&cf.grasa?` (primer escaneo ${fmtN(cf.grasa/cf.peso*100)} %)`:''}</p>`:''}`:''}
 <form id="cf"><label>Fecha del escaneo<input type="date" name="date" value="${today()}" max="${today()}"></label>
  <div class="grid3" style="margin-top:8px">${Object.entries(COMP).map(([k,[l,u]])=>`<label>${l}${u?' ('+u+')':''}<input name="${k}" inputmode="decimal"></label>`).join('')}</div>
  <button class="btn" type="submit" style="margin-top:10px">Guardar escaneo</button></form>
 ${cs.length?`<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Fecha</th><th>Peso</th><th>Grasa</th><th>Músculo</th><th></th></tr></thead><tbody>${[...cs].reverse().map(x=>`<tr><td>${esc(fy(x.date))}</td><td>${x.peso!=null?fmtN(x.peso):'—'}</td><td>${x.grasa!=null?fmtN(x.grasa):'—'}</td><td>${x.musculo!=null?fmtN(x.musculo):'—'}</td><td style="text-align:right">${confirmDel==='c'+x.id?`<button class="btn red sm" data-cdel="${esc(x.id)}">¿Borrar?</button>`:`<button class="x" data-ask="c${esc(x.id)}" aria-label="Borrar escaneo">×</button>`}</td></tr>`).join('')}</tbody></table></div>`:''}
 </section>`;
}
function dayList(days){
 return days.map(d=>`<div class="ex"><h3>${esc(d.name)}</h3><table><tbody>${d.ex.map(e=>`<tr><td>${esc(e.n)}</td><td style="text-align:right;white-space:nowrap">${isDone(e.n)?'marcar hecho':isCardio(e.n)?e.lo+'–'+e.hi+' min'+(e.sets>1?', '+e.sets+' bloques':''):e.sets+' × '+e.lo+'–'+e.hi}</td></tr>`).join('')}</tbody></table></div>`).join('');
}
function vEditor(){
 const known=[...new Set([...Object.keys(LIB),...Object.keys(rEdit.lib||{}),...allEx()])].sort((a,b)=>a.localeCompare(b,'es'));
 return `<section class="card"><h2>Editar mi rutina</h2>
 <p class="mut">Pon el nombre de cada día, sus ejercicios, las series y el rango de reps. Las sugerencias de peso usarán estos rangos.</p>
 ${rEdit.days.map((d,di)=>`<div class="ex" data-di="${di}">
  <div class="row"><input data-rf="name" value="${esc(d.name)}" style="flex:1;margin:0;font-weight:800" aria-label="Nombre del día"><button class="x" data-r="dup" aria-label="Subir día">↑</button><button class="btn ghost sm" data-r="rmday">Eliminar día</button></div>
  ${d.ex.length?`<div class="rhead"><span>Series</span><span>Reps mín.</span><span>Reps máx.</span><span></span></div>`:''}
  ${d.ex.map((e,ei)=>`<div class="rrow" data-ei="${ei}"><span class="rn">${esc(e.n)} <span class="pill">${isDone(e.n)?'marcar hecho, sin series':isCardio(e.n)?'cardio: bloques y minutos en total':info(e.n)[0]==='c'?'básico':'aislamiento'}</span></span>
   <input data-rf="sets" inputmode="numeric" value="${esc(e.sets)}" aria-label="Series de ${esc(e.n)}"><input data-rf="lo" inputmode="numeric" value="${esc(e.lo)}" aria-label="Reps mínimas"><input data-rf="hi" inputmode="numeric" value="${esc(e.hi)}" aria-label="Reps máximas">
   <button class="x" data-r="up" aria-label="Subir">↑</button><button class="x" data-r="rmex" aria-label="Quitar">×</button></div>`).join('')}
  ${newExDay===di?`<div class="grid2" style="margin-top:10px">
    <label>Nombre del ejercicio<input id="nxName" maxlength="40"></label>
    <label>Tipo<select id="nxType"><option value="c">Básico (multiarticular)</option><option value="i">Aislamiento</option><option value="k">Cardio: minutos y km</option><option value="kn">Cardio: minutos y nivel o velocidad</option><option value="h">Solo marcar hecho (circuito libre)</option></select></label>
    <label>Músculo<select id="nxMus">${MUSCLES.map(m=>`<option>${m}</option>`).join('')}</select></label>
    <label>Material<select id="nxBar"><option value="">Máquina, polea u otro</option><option value="m">Mancuernas (peso de cada una)</option><option value="b">Barra libre con discos (cuenta la barra)</option><option value="s">Multipower o máquina de discos (solo los discos)</option></select></label>
   </div><div class="row" style="margin-top:8px"><button class="btn sm" data-r="nxadd">Añadir</button><button class="btn ghost sm" data-r="nxcancel">Cancelar</button></div>`
  :`<div class="pick" style="margin-top:10px">${exPicker('rsel'+di,byMus(known.filter(n=>!d.ex.some(e=>e.n===n))),{head:'<option value="">+ Añadir ejercicio…</option><option value="__new">Otro: escribir uno nuevo…</option>',attrs:'data-rsel aria-label="Añadir ejercicio"'})}</div>`}
 </div>`).join('')}
 <div class="row" style="margin-top:16px"><button class="btn ghost" data-r="addday">+ Añadir día</button></div>
 ${rErr?`<p style="color:var(--red)">${esc(rErr)}</p>`:''}
 <div class="row" style="margin-top:12px"><button class="btn" data-r="save" style="flex:1">Guardar rutina</button><button class="btn ghost" data-r="cancel">Cancelar</button></div>
 </section>`;
}
function vPlan(p){
 const n=nutrition(p),g=GOALS[p.goal]||GOALS.hip,custom=isCustom();
 const top=rEdit?vEditor():`<section class="card">
  <div class="seg"><button data-r="toauto" class="${custom?'':'on'}">Plan automático</button><button data-r="tocustom" class="${custom?'on':''}">Mi rutina</button></div>
  ${custom?`<h2>Mi rutina: ${S.routine.days.length} días</h2>${dayList(S.routine.days)}<button class="btn" style="margin-top:14px" data-r="edit">Editar rutina</button>`
  :`<h2>Plan automático: ${p.days} días</h2><p class="mut">${esc(g.n)}: básicos a ${g.c[0]}–${g.c[1]} reps, aislamiento a ${g.i[0]}–${g.i[1]}. Se ajusta a tu perfil (objetivo, días y prioridad).</p>${dayList(autoPlan(p))}
   <button class="btn" style="margin-top:14px" data-r="fromauto">Usar este plan como base y editarlo</button>`}
 </section>`;
 const sh=rEdit?'':`<section class="card"><h2>Compartir rutina</h2>
  <p class="mut">Genera un enlace con ${custom?'tu rutina':'este plan'} (días, ejercicios, series y reps). No incluye tus pesos ni tus datos. Quien lo abra puede importarlo con un toque.</p>
  <button class="btn" data-a="share">Compartir enlace</button>
  <label style="margin-top:14px">¿Te han pasado una rutina? Pega aquí el enlace<input id="shIn" placeholder="https://…#r=…" autocomplete="off"></label>
  <button class="btn ghost" data-a="shpaste" style="margin-top:8px">Ver rutina</button>
  <p class="mut">En iPhone, los enlaces se abren en Safari y no en la app instalada: si la tienes en la pantalla de inicio, copia el enlace y pégalo aquí.</p>
 </section>`;
 return (flash?`<section class="card"><p style="margin:0">${esc(flash)}</p></section>`:'')+top+sh+`<section class="card"><h2>Alimentación orientativa</h2>
  <div class="grid2"><div><div class="big">${n.kcal.toLocaleString('es-ES')}</div><span class="mut">kcal al día</span></div><div><div class="big">${n.prot} g</div><span class="mut">proteína</span></div><div><div class="big">${n.fat} g</div><span class="mut">grasa mínima</span></div></div>
  <p class="mut">Metabolismo basal ${n.bmr} kcal (Mifflin-St Jeor) × actividad según ${dpw(p)} días, ${g.kcal>0?'+':''}${g.kcal} kcal por objetivo. El resto, carbohidratos. Es un punto de partida: la tendencia de tu peso dirá si hay que ajustarlo.</p>
 </section>
 <section class="card"><h2>Cómo progresas</h2>
  <p>Doble progresión: con el mismo peso subes reps hasta el techo del rango en todas las series; entonces añades peso (2,5 kg en básicos de torso, 5 kg en pierna, 2 kg en aislamiento) y vuelves al suelo del rango. Si dos sesiones seguidas no llegas al mínimo, bajas un 10 %. Deja 1–3 reps en recámara.</p>
 </section>`;
}
function vDatos(){
 return `<section class="card"><h2>Tus datos</h2>
 <p class="mut">${clOn&&cl?'Se guardan en este móvil y en tu copia en la nube.':'Se guardan en este móvil, dentro de la app. Si borras los datos del navegador o desinstalas la app sin copia, se pierden.'}</p>
 <p class="mut">${S.sessions.length} sesiones, ${S.weights.length} pesajes, ${S.meas.length} mediciones y ${(S.comp||[]).length} escaneos en este perfil.</p>
 <div class="row"><button class="btn" data-a="export">Exportar copia (.json)</button><button class="btn ghost" data-a="copy">Copiar copia de seguridad</button></div>
 <label style="margin-top:14px">Importar copia<input type="file" id="impFile" accept="application/json,.json"></label>
 <label style="margin-top:12px">O pega aquí una copia<textarea id="impTxt" rows="3" placeholder="Pega el texto copiado con «Copiar copia de seguridad»"></textarea></label><button class="btn ghost sm" data-a="imptxt" style="margin-top:8px">Importar texto pegado</button>
 <p class="mut">Acepta un archivo exportado desde esta app (reemplaza todos los perfiles) o el JSON de un solo perfil copiado con «Copiar todo como JSON» en la versión anterior (reemplaza solo el perfil activo).</p>
 ${ioMsg?`<p class="tip">${esc(ioMsg)}</p>`:''}
 </section>`;
}
function vPerfil(p){
 return profileForm(p,false)+cloudCard(false)+vDatos()+`<section class="card"><h2>Perfiles</h2>
 <p class="mut">Cada perfil tiene sus propios datos: perfil, rutina, entrenos, récords, pesajes, medidas y escaneos. Nada se mezcla. Cambias de perfil con los botones de la cabecera; la app recuerda el último que usaste.</p>
 ${PROFILES.map((x,i)=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><b>${esc(pName(x,i))}</b>${x.id===PID?'<span class="pill">Activo</span>':`<button class="btn ghost sm" data-pid="${esc(x.id)}">Cambiar</button>`}</div>`).join('')}
 ${PROFILES.length<4?'<button class="btn ghost" data-pnew="1" style="margin-top:12px">+ Añadir perfil</button>':''}
 ${PID==='main'?'<p class="mut">El perfil principal no se puede borrar.</p>':pConfirm?`<div class="tip warn"><b>¿Borrar ${esc(p.name||'este perfil')} y todos sus datos?</b><span class="mut">Se eliminan ${S.sessions.length} entrenos, ${S.weights.length} pesajes, ${S.meas.length} mediciones y ${(S.comp||[]).length} escaneos. No se puede deshacer.</span><div class="row" style="margin-top:8px"><button class="btn red sm" data-a="pdel">Sí, borrar</button><button class="btn ghost sm" data-a="pcancel">Cancelar</button></div></div>`:'<p style="margin-top:12px"><button class="btn ghost" data-a="pask" style="color:var(--red)">Borrar este perfil</button></p>'}
 </section>`;
}
function render(){
 document.body.dataset.tab=(ready&&S.profile)?tab:'hoy';
 header();
 const app=$('#app'),p=S.profile;
 for(const k in charts)delete charts[k];
 if(!ready){$('#nav').hidden=true;app.innerHTML='<div class="card"><p>Cargando…</p></div>';return}
 if(!p){
  $('#nav').hidden=true;
  app.innerHTML=(shared?'<section class="card"><p style="margin:0"><b>Tienes una rutina compartida pendiente.</b> Crea tu perfil y te la ofrezco para importarla.</p></section>':shareMsg?`<section class="card"><p class="tip warn" style="margin:0">${esc(shareMsg)}</p></section>`:'')+profileForm(null,true)
   +(PID!=='main'?'<section class="card"><p class="mut">¿Lo has creado sin querer? Puedes descartar este perfil vacío.</p><button class="btn ghost" data-a="pdrop">Descartar perfil</button></section>':'')
   +`<section class="card"><h2>¿Tienes una copia de tus datos?</h2><p class="mut">Importa el archivo exportado o pega el texto copiado desde la app o desde el artefacto de Claude.</p><label>Importar copia<input type="file" id="impFile" accept="application/json,.json"></label><label style="margin-top:12px">O pega aquí una copia<textarea id="impTxt" rows="3" placeholder="Pega el texto copiado con «Copiar copia de seguridad»"></textarea></label><button class="btn ghost sm" data-a="imptxt" style="margin-top:8px">Importar texto pegado</button>${ioMsg?`<p class="tip">${esc(ioMsg)}</p>`:''}</section>`+cloudCard(true)
   +(flash?`<p class="note">${esc(flash)}</p>`:'');
  flash='';return;
 }
 $('#nav').hidden=false;
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 app.innerHTML=tab==='hoy'?vHoy(p):tab==='prog'?vProg(p):tab==='sem'?vSem(p):tab==='plan'?vPlan(p):vPerfil(p);
 flash='';
 /* deja a la vista el día elegido: al repintar, la fila de días vuelve al principio */
 const on=tab==='hoy'&&$('.chip.on');if(on){const c=on.parentElement;c.scrollLeft=on.offsetLeft-c.offsetLeft-(c.clientWidth-on.offsetWidth)/2}
 if(tab==='prog'){
  const h=exSel?hist(exSel):[];
  draw('cEx',h.map(x=>({x:x.date,y:Math.round(best(x.sets)*10)/10})),'kg');
  draw('cW',wSorted().map(w=>({x:w.date,y:w.kg})),'kg');
  draw('cM',mSorted().filter(x=>x[measSel]).map(x=>({x:x.date,y:x[measSel]})),'cm');
  document.querySelectorAll('.chart').forEach(c=>ro.observe(c));
 }
}

/* ---------- eventos ---------- */
$('#hProf').addEventListener('click',e=>{const b=e.target.closest('button');if(b)profileAct(b)});
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;confirmDel=null;prBanner=null;ioMsg='';dayAsk=null;undo=[];render();window.scrollTo(0,0)});
const app=$('#app');
app.addEventListener('submit',e=>{
 e.preventDefault();
 const id=e.target.id;
 if(id==='pf'){
  const v=Object.fromEntries(new FormData(e.target)),old=S.profile||{};
  const p={name:v.name.trim().slice(0,40),sex:v.sex,age:num(v.age),cm:num(v.cm),kg:num(v.kg),goal:v.goal,exp:v.exp,days:+v.days,focus:v.focus,
   restC:v.restC!=null?num(v.restC):(old.restC||150),restI:v.restI!=null?num(v.restI):(old.restI||75),autoRest:v.autoRest!=null?v.autoRest==='1':old.autoRest!==false,
   bar:v.bar!=null?num(v.bar):old.bar,warm:v.warm!=null?v.warm==='1':old.warm!==false,
   plates:v.plates!=null?[...new Set(String(v.plates).split(/[\s;]+/).map(x=>num(x)).filter(x=>x>0&&x<=50).map(x=>Math.round(x*20)/20))].sort((a,b)=>b-a):old.plates};
  if(p.bar!=null&&!(p.bar>=5&&p.bar<=30)){$('#pfErr').textContent='La barra debe pesar entre 5 y 30 kg.';return}
  if(v.plates!=null&&!p.plates.length){$('#pfErr').textContent='Indica al menos un disco, por ejemplo: 20 10 5 2,5 1,25';return}
  for(const k of ['bar','plates'])if(p[k]==null)delete p[k];
  if(!(p.age>=14&&p.age<=90&&p.cm>=120&&p.cm<=230&&p.kg>=35&&p.kg<=250)){$('#pfErr').textContent='Revisa edad, altura (cm) y peso (kg).';return}
  if(!(p.restC>=15&&p.restC<=600&&p.restI>=15&&p.restI<=600)){$('#pfErr').textContent='El descanso debe estar entre 15 y 600 segundos.';return}
  const first=!S.profile,oldKg=curW();
  const upd=trackSug();S.profile=p;
  const pe=PROFILES.find(x=>x.id===PID);if(pe&&pe.name!==p.name){pe.name=p.name;savePerfiles()}
  if(first||p.kg!==oldKg){const w={id:uid(),date:today(),kg:p.kg};S.weights=S.weights.filter(x=>x.date!==w.date);S.weights.push(w)}
  save();
  if(!first){dropDraft();upd()}
  tab=first&&!shared?'plan':'hoy';render();window.scrollTo(0,0);
 }
 if(id==='wf'){
  const kg=num($('#wIn').value);if(!(kg>=35&&kg<=250))return;
  const w={id:uid(),date:today(),kg};
  S.weights=S.weights.filter(x=>x.date!==w.date);S.weights.push(w);save();render();
 }
 if(id==='cf'){
  const v=Object.fromEntries(new FormData(e.target)),date=/^\d{4}-\d{2}-\d{2}$/.test(v.date||'')&&v.date<=today()?v.date:null;if(!date)return;
  const c={id:uid(),date};let any=false;
  for(const k in COMP){const n=num(v[k]);if(n!=null&&n>=0&&n<=10000){c[k]=n;any=true}}
  if(!any)return;
  const prev=S.comp.find(x=>x.date===date);
  if(prev){for(const k in COMP)if(c[k]==null&&prev[k]!=null)c[k]=prev[k];S.comp=S.comp.filter(x=>x!==prev)}
  S.comp.push(c);
  if(c.peso&&!S.weights.some(x=>x.date===date))S.weights.push({id:uid(),date,kg:c.peso});
  save();flash='Escaneo del '+fmtD(date)+' guardado.';render();
 }
 if(id==='mf'){
  const v=Object.fromEntries(new FormData(e.target)),m={id:uid(),date:today()};let any=false;
  for(const k in MEAS){const n=num(v[k]);if(n>=10&&n<=250){m[k]=n;any=true}}
  if(!any)return;
  const prev=S.meas.find(x=>x.date===m.date);
  if(prev){for(const k in MEAS)if(m[k]==null&&prev[k]!=null)m[k]=prev[k];S.meas=S.meas.filter(x=>x!==prev)}
  S.meas.push(m);save();render();
 }
});
app.addEventListener('input',e=>{
 if(e.target.classList&&e.target.classList.contains('exq')){
  const id=e.target.dataset.for,sel=document.getElementById(id);if(!sel)return;
  sel.innerHTML=pickOpts(id,e.target.value);
  /* si hay texto, deja elegido el primer resultado para que «Añadir» o «Cambiar» funcionen sin abrir la lista */
  const first=[...sel.options].find(o=>o.value&&!o.disabled&&!o.value.startsWith('__'));if(e.target.value.trim()&&first&&!sel.hasAttribute('data-rsel'))sel.value=first.value;
  return;
 }
 const t=e.target;
 if(t.dataset.f==='r'||t.dataset.f==='ri'||t.dataset.f==='rd')freshDate();
 if(t.dataset.f){const i=+t.closest('.ex').dataset.i,j=+t.dataset.j;const x=draft.ex[i].sets[j];x[t.dataset.f]=t.value;
  /* el lado derecho copia al izquierdo hasta que lo cambies a mano */
  if(t.dataset.f==='ri'&&(x.rdAuto||String(x.rd??'')==='')){x.rd=t.value;x.rdAuto=true;const o=t.closest('.lr').querySelector('[data-f=rd]');if(o)o.value=t.value}
  if(t.dataset.f==='rd')x.rdAuto=false;
  if(t.dataset.f==='ri'||t.dataset.f==='rd')x.r=String(sideR(x));saveDraft();if(t.dataset.f==='w')refreshExtra(i)}
 if(t.id==='dDate'){draft.date=t.value||today();draft.dateSet=today();saveDraft()}
 if(t.id==='noteIn')noteTxt[draft.ex[+t.closest('.ex').dataset.i].n]=t.value;
 if(t.id==='dNote'){draft.note=t.value;saveDraft()}
 if(sEdit&&t.id==='sNote')sEdit.note=t.value;
 if(sEdit){if(t.dataset.sf){const i=+t.closest('.sx').dataset.si,j=+t.dataset.j;sEdit.ex[i].sets[j][t.dataset.sf]=t.value}if(t.id==='sDate')sEdit.date=t.value;if(t.id==='sDay')sEdit.day=t.value}
 if(t.dataset.rf&&rEdit){const di=+t.closest('[data-di]').dataset.di,f=t.dataset.rf;if(f==='name')rEdit.days[di].name=t.value;else{const ei=+t.closest('[data-ei]').dataset.ei;rEdit.days[di].ex[ei][f]=num(t.value)}}
});
app.addEventListener('change',e=>{
 const t=e.target,p=S.profile;
 if(t.id==='impFile'){
  const f=t.files&&t.files[0];if(!f)return;
  if(f.size>20e6){ioMsg='El archivo es demasiado grande.';render();return}
  f.text().then(txt=>{const msg=importJSON(txt);ioMsg=msg;flash=msg;render()}).catch(()=>{ioMsg='No se pudo leer el archivo.';render()});
  return;
 }
 if(t.id==='exSel'){exSel=t.value;render()}
 if(t.id==='measSel'){measSel=t.value;render()}
 if((t.dataset.f==='r'&&num(t.value)>0||(t.dataset.f==='ri'||t.dataset.f==='rd')&&(()=>{const x=draft.ex[+t.closest('.ex').dataset.i].sets[+t.dataset.j];return num(x.ri)>0&&num(x.rd)>0})())&&p.autoRest!==false&&!isCardio(draft.ex[+t.closest('.ex').dataset.i].n)){const n=draft.ex[+t.closest('.ex').dataset.i].n;startRest(restFor(n,p),'Descanso tras '+n)}
 if(t.hasAttribute('data-rsel')&&rEdit){
  const di=+t.closest('[data-di]').dataset.di,v=t.value;if(!v)return;
  if(v==='__new'){newExDay=di;render();return}
  rEdit.days[di].ex.push({n:v,...schemeFor(v,p)});render();
 }
});
const goDay=(k,p)=>newDraft(k==='__libre'?null:plan(p).find(d=>d.name===k));
app.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(profileAct(b))return;
 const p=S.profile;
 if(b.dataset.day){if(hasWork())dayAsk=b.dataset.day;else goDay(b.dataset.day,p);render();return}
 if(b.dataset.sub){progSub=b.dataset.sub;render();return}
 if(b.dataset.wk){wkOff=Math.min(0,wkOff+(+b.dataset.wk));render();return}
 if(b.dataset.go){wkOff=+b.dataset.go;tab='sem';prBanner=null;render();window.scrollTo(0,0);return}
 if(b.dataset.a==='copysem'){try{await navigator.clipboard.writeText(weekText(p,weekStats(wkOff),weekStats(wkOff-1)));$('#csMsg').textContent='Copiado.'}catch(err){$('#csMsg').textContent='Tu navegador no permite copiar.'}return}
 if(b.dataset.ask){confirmDel=b.dataset.ask;render();return}
 if(b.dataset.edit){const s=S.sessions.find(x=>x.id===b.dataset.edit);if(s){sEdit=JSON.parse(JSON.stringify(s));sEdit.ex=sEdit.ex||[];sEdit.ex.forEach(e=>e.sets.forEach(x=>{if(Array.isArray(x.lr)){x.ri=x.lr[0]||'';x.rd=x.lr[1]||''}}));sErr='';confirmDel=null;render();window.scrollTo(0,0)}return}
 const sa=b.dataset.s;
 if(sa&&sEdit){
  const sx=b.closest('.sx'),i=sx?+sx.dataset.si:-1;
  if(sa==='addset'){const s=sEdit.ex[i].sets,l=s.at(-1);s.push({w:l?l.w:'',r:''})}
  if(sa==='rmset')sEdit.ex[i].sets.splice(+b.dataset.j,1);
  if(sa==='rmex')sEdit.ex.splice(i,1);
  if(sa==='addex'){const n=$('#sAdd').value;if(!n)return;sEdit.ex.push({n,sets:[{w:'',r:''}]})}
  if(sa==='cancel'){sEdit=null;sErr='';render();return}
  if(sa==='save'){
   const ex=sEdit.ex.map(x=>({n:x.n,sets:x.sets.map(s=>saveSet(s,isUni(x.n))).filter(s=>s.r>0&&s.w>=0)})).filter(x=>x.sets.length);
   if(!ex.length){sErr='Deja al menos una serie con reps. Si quieres eliminar el entreno entero, usa Borrar en el historial.';render();return}
   if(!/^\d{4}-\d{2}-\d{2}$/.test(sEdit.date||'')){sErr='Pon una fecha válida.';render();return}
   if(sEdit.date>today()){sErr='La fecha no puede ser futura.';render();return}
   const old=S.sessions.find(x=>x.id===sEdit.id)||{};
   const s={...old,id:sEdit.id,ts:old.ts||sEdit.ts||new Date().toISOString(),date:sEdit.date,day:sEdit.day,ex,edited:new Date().toISOString()},nt=String(sEdit.note||'').trim().slice(0,1000);
   if(nt)s.note=nt;else delete s.note;
   const upd=trackSug();S.sessions=S.sessions.map(x=>x.id===s.id?s:x);upd();
   sEdit=null;sErr='';
   flash=`Entreno del ${fmtD(s.date)} actualizado: ${ex.length} ejercicios, ${ex.reduce((a,x)=>a+x.sets.length,0)} series. Récords, sugerencias y resumen semanal recalculados.`;
   save();render();window.scrollTo(0,0);return;
  }
  render();return;
 }
 if(b.dataset.cdel){const id=b.dataset.cdel;S.comp=S.comp.filter(x=>x.id!==id);confirmDel=null;save();render();return}
 if(b.dataset.del){const id=b.dataset.del,upd=trackSug();S.sessions=S.sessions.filter(s=>s.id!==id);upd();confirmDel=null;save();render();return}
 const r=b.dataset.r;
 if(r){
  const dEl=b.closest('[data-di]'),di=dEl?+dEl.dataset.di:-1,eEl=b.closest('[data-ei]'),ei=eEl?+eEl.dataset.ei:-1;
  if(r==='toauto'){if(isCustom()){S.routine.mode='auto';save();dropDraft()}render();return}
  if(r==='tocustom'){if(S.routine&&S.routine.days&&S.routine.days.length){S.routine.mode='custom';save();dropDraft();render()}else{rEdit={mode:'custom',days:JSON.parse(JSON.stringify(autoPlan(p))),lib:{}};render()}return}
  if(r==='fromauto'){rEdit={mode:'custom',days:JSON.parse(JSON.stringify(autoPlan(p))),lib:JSON.parse(JSON.stringify((S.routine&&S.routine.lib)||{}))};render();return}
  if(r==='edit'){rEdit=JSON.parse(JSON.stringify(S.routine));rEdit.lib=rEdit.lib||{};render();return}
  if(r==='cancel'){rEdit=null;rErr='';newExDay=-1;render();return}
  if(r==='addday'){if(rEdit.days.length>=7){rErr='Máximo 7 días.';render();return}rEdit.days.push({name:'Día '+(rEdit.days.length+1),ex:[]});render();return}
  if(r==='rmday'){rEdit.days.splice(di,1);newExDay=-1;render();return}
  if(r==='dup'&&di>0){const d=rEdit.days;[d[di-1],d[di]]=[d[di],d[di-1]];render();return}
  if(r==='rmex'){rEdit.days[di].ex.splice(ei,1);render();return}
  if(r==='up'&&ei>0){const x=rEdit.days[di].ex;[x[ei-1],x[ei]]=[x[ei],x[ei-1]];render();return}
  if(r==='nxcancel'){newExDay=-1;render();return}
  if(r==='nxadd'){
   const n=$('#nxName').value.trim().replace(/\s+/g,' ').slice(0,40);if(!n)return;
   const t=$('#nxType').value,m=$('#nxMus').value;
   if(!LIB[n])rEdit.lib[n]=t==='h'?['h',m]:t==='kn'?['k','Cardio','n']:t==='k'?['k','Cardio']:$('#nxBar').value?[t,m,$('#nxBar').value]:[t,m];
   const g=GOALS[p.goal]||GOALS.hip,sc=isDone(n)?{sets:1,lo:1,hi:1}:isCardio(n)?{sets:1,lo:20,hi:30}:{sets:g.s,lo:(t==='c'?g.c:g.i)[0],hi:(t==='c'?g.c:g.i)[1]};
   if(!rEdit.days[di].ex.some(x=>x.n===n))rEdit.days[di].ex.push({n,...sc});
   newExDay=-1;render();return;
  }
  if(r==='save'){
   rErr='';
   const days=rEdit.days.map(d=>({name:String(d.name||'').trim().slice(0,30),ex:d.ex.map(x=>({n:x.n,sets:Math.round(x.sets),lo:Math.round(x.lo),hi:Math.round(x.hi)}))}));
   if(!days.length)rErr='Añade al menos un día.';
   else if(days.some(d=>!d.name))rErr='Pon nombre a todos los días.';
   else if(new Set(days.map(d=>d.name)).size<days.length)rErr='Cada día necesita un nombre distinto.';
   else if(days.some(d=>d.name==='Libre'))rErr='«Libre» está reservado para la sesión libre; usa otro nombre.';
   else if(days.some(d=>!d.ex.length))rErr='Cada día necesita al menos un ejercicio.';
   else if(days.some(d=>d.ex.some(x=>!(x.sets>=1&&x.sets<=10&&x.lo>=1&&x.hi<=(isCardio(x.n)?180:50)&&x.hi>=x.lo))))rErr='Revisa series (1–10) y reps (mín ≤ máx, hasta 50; en cardio, minutos hasta 180).';
   if(rErr){render();return}
   const used=new Set(days.flatMap(d=>d.ex.map(x=>x.n))),lib={};
   for(const [k,v] of Object.entries(rEdit.lib||{}))if(used.has(k)||allEx().includes(k))lib[k]=v;
   S.routine={mode:'custom',days,lib};rEdit=null;newExDay=-1;dropDraft();
   save();render();window.scrollTo(0,0);return;
  }
  return;
 }
 const a=b.dataset.a;if(!a)return;
 if(await dataAct(a))return;
 const exEl=b.closest('.ex'),i=exEl?+exEl.dataset.i:-1;
 if(a==='dayok'){const k=dayAsk;dayAsk=null;if(k)goDay(k,p);render()}
 if(a==='dayno'){dayAsk=null;render()}
 if(a==='addset'){const s=draft.ex[i].sets,l=s.at(-1);s.push({w:l?l.w:'',r:''});saveDraft();render()}
 if(a==='rmset'){const e=draft.ex[i],j=+b.dataset.j,[s]=e.sets.splice(j,1);undo.push({e,j,s});saveDraft();render()}
 if(a==='unset'){const e=draft.ex[i],k=undo.findLastIndex(x=>x.e===e);if(k>=0){const [u]=undo.splice(k,1);e.sets.splice(u.j,0,u.s);saveDraft();render()}}
 if(a==='rmex'){const [x]=draft.ex.splice(i,1);undo.push({x,i});swapI=-1;noteI=-1;saveDraft();render()}
 if(a==='unrm'){const u=lastRm();if(u){undo.splice(undo.indexOf(u),1);draft.ex.splice(u.i,0,u.x);swapI=-1;noteI=-1;saveDraft();render()}}
 if(a==='swap'){swapI=swapI===i?-1:i;noteI=-1;render();const el=$('#swapSel');if(el)el.focus()}
 if(a==='swapclose'){swapI=-1;render()}
 if(a==='done'){const on=draft.ex[i].sets.some(x=>num(x.r)>0);draft.ex[i].sets=[{w:'',r:on?'':'1'}];saveDraft();render();return}
 if(a==='uni'){
  const old=draft.ex[i];if(isSide(old.n))return;const n=isVar(old.n)?uniBase(old.n):old.n+UNI;
  if(draft.ex.some((e,j)=>j!==i&&e.n===n))return;
  const sg=suggest(n,old.sc||schemeFor(old.n,p));
  draft.ex[i]={...old,n,sets:old.sets.map(x=>({w:x.w===''||x.w===sg.w||x.w===suggest(old.n,old.sc||schemeFor(old.n,p)).w?(sg.w??''):x.w,...(isUni(n)?{r:x.r,ri:x.r,rd:x.r}:{r:x.ri!=null||x.rd!=null?String(sideR(x)):x.r})}))};
  swapI=-1;noteI=-1;saveDraft();render();return;
 }
 if(a==='swapok'){
  const old=draft.ex[i],n=$('#swapSel').value;if(!n||n===old.n)return;
  const keep=canKeep(old.n,p)&&$('#swapKeep')&&$('#swapKeep').value==='1',sc=old.sc||schemeFor(old.n,p),sg=suggest(n,sc);
  /* las series ya hechas se quedan en el ejercicio anterior; las que faltan pasan al nuevo */
  const done=old.sets.filter(s=>String(s.r??'').trim()),left=Math.max(1,old.sets.length-done.length);
  const nw={n,sc:{sets:done.length?left:sc.sets,lo:sc.lo,hi:sc.hi},sets:Array.from({length:left},()=>({w:sg.w??'',r:''}))};
  draft.ex.splice(i,1,...(done.length?[{...old,sets:done},nw]:[nw]));
  if(keep){
   if(!isCustom())S.routine={mode:'custom',days:JSON.parse(JSON.stringify(autoPlan(p))),lib:(S.routine&&S.routine.lib)||{}};
   const d=S.routine.days.find(x=>x.name===draft.day),x=d&&d.ex.find(y=>y.n===old.n);if(x)x.n=n;
   S.routine.lib=S.routine.lib||{};if(!LIB[n]&&!S.routine.lib[n])S.routine.lib[n]=info(n);
   save();
  }
  swapI=-1;saveDraft();
  flash=keep?`${n} sustituye a ${old.n} en ${draft.day} desde hoy.`:`Hoy haces ${n} en lugar de ${old.n}.`;render();
 }
 if(a==='note'){noteI=noteI===i?-1:i;swapI=-1;render();const el=$('#noteIn');if(el)el.focus()}
 if(a==='noteclose'){delete noteTxt[draft.ex[i].n];noteI=-1;render()}
 if(a==='notesave'||a==='notedel'){
  const n=draft.ex[i].n,v=a==='notesave'?$('#noteIn').value.trim().slice(0,500):'';S.notes=S.notes||{};
  if(v)S.notes[n]=v;else delete S.notes[n];delete noteTxt[n];noteI=-1;save();render();
 }
 if(a==='rest'){const n=draft.ex[i].n;startRest(restFor(n,p),'Descanso tras '+n)}
 if(a==='wu'){const e=draft.ex[i],k=b.dataset.k,w=new Set(e.wu||[]);w.has(k)?w.delete(k):w.add(k);e.wu=[...w];saveDraft();refreshExtra(i)}
 if(a==='shimp'){importShared();render();window.scrollTo(0,0)}
 if(a==='shno'){shared=null;shareMsg='';render()}
 if(a==='share'){shareMsg='';const m=await shareRoutine(p);if(m){flash=m;render()}}
 if(a==='shpaste'){const c=shareCode($('#shIn').value),r=c&&decodeRoutine(c);if(r){shared=r;shareMsg='';tab='hoy';render();window.scrollTo(0,0)}else{flash='No reconozco ese enlace o código.';render()}}
 if(a==='addex'){const n=$('#addSel').value;if(!n)return;const sc=schemeFor(n,p),sg=suggest(n,sc);draft.ex.push({n,sc:{sets:sc.sets,lo:sc.lo,hi:sc.hi},sets:Array.from({length:sc.sets},()=>({w:sg.w??'',r:''}))});saveDraft();render()}
 if(a==='save'){
  const ex=draft.ex.map(x=>({n:x.n,sets:x.sets.map(s=>saveSet(s,isUni(x.n))).filter(s=>s.r>0&&s.w>=0)})).filter(x=>x.sets.length);
  if(!ex.length){flash='Apunta al menos una serie con reps antes de guardar.';render();return}
  const date=/^\d{4}-\d{2}-\d{2}$/.test(draft.date||'')&&draft.date<=today()?draft.date:today();
  const s={id:uid(),ts:new Date().toISOString(),date,day:draft.day,ex},nt=String(draft.note||'').trim().slice(0,1000);if(nt)s.note=nt;
  S.sessions.push(s);prBanner=prsFor(s);stopRest();
  save();
  if(storageOk)flash=`Sesión guardada: ${ex.length} ejercicios, ${ex.reduce((a,x)=>a+x.sets.length,0)} series.`;
  const days=plan(p),k=days.findIndex(d=>d.name===s.day);newDraft(s.day==='Libre'?nextDay(days):days[(k+1)%days.length]);
  render();window.scrollTo(0,0);
 }
 if(a==='export'){download();copied();ioMsg='Copia descargada.';render()}
 if(a==='copy'){try{await navigator.clipboard.writeText(JSON.stringify(exportAll(),null,1));copied();ioMsg='Copiado. Guárdalo en una nota o envíatelo por correo.'}catch(err){ioMsg='Tu navegador no permite copiar.'}render()}
});

function copied(){try{localStorage.setItem('gym-lastcopy',String(Date.now()))}catch(e){}}
/* acciones que también existen antes de crear el perfil (copia en la nube e importar texto) */
async function dataAct(a){
 if(a==='clin'||a==='clup'){clMsg='Conectando…';const em=$('#clEmail').value.trim(),pw=$('#clPass').value;render();clMsg=await clAuth(em,pw,a==='clup');if(!clMsg&&cl&&S.profile)flash='Copia en la nube activada.';render();return true}
 if(a==='clsync'){clMsg='';await clSync();render();return true}
 if(a==='clout'){clLogout();render();return true}
 if(a==='goperfil'){tab='perfil';render();window.scrollTo(0,0);return true}
 if(a==='imptxt'){const t=$('#impTxt').value.trim();if(!t)return true;const msg=importJSON(t);ioMsg=msg;flash=msg;render();return true}
 return false;
}
/* si otra pestaña cambia los datos, recarga para no pisarlos */
addEventListener('hashchange',()=>{if(shareCode(location.hash)){readShareHash();if(S.profile)tab='hoy';render();window.scrollTo(0,0)}});
addEventListener('storage',e=>{if(e.key===LKEY()||e.key==='gymapp-profiles'){loadProfiles();S=readData();render()}});

boot();
}

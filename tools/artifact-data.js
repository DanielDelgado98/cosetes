/* ---------- datos: base de datos del artefacto de Claude (window.claude db), con localStorage si no está ---------- */
/* Mismas rutas que la versión original del artefacto: 'main' usa gym/profile, gym/routine, sessions/<id>, peso/<id>,
   medidas/<id> y composicion/<id>; los demás perfiles viven bajo p/<id>/. La lista de perfiles está en gym/perfiles. */
let mode='local',db=null,plOk=false,loadTok=0,loadErr='',synced=null,saving=Promise.resolve();
const LKEY=id=>(id??PID)==='main'?'gymapp-v1':'gymapp-v1-'+(id??PID);
const DKEY=id=>(id??PID)==='main'?'gym-draft':'gym-draft-'+(id??PID);
const PP=(id,x)=>id==='main'?x:'p/'+id+'/'+x;
const COLS=[['sessions','sessions'],['weights','peso'],['meas','medidas'],['comp','composicion']];
function snap(d){
 const o={profile:JSON.stringify(d.profile??null),routine:JSON.stringify(d.routine??null)};
 for(const [k] of COLS){o[k]={};for(const x of d[k]||[])if(x&&x.id!=null)o[k][x.id]=JSON.stringify(x)}
 return o;
}
/* escribe solo lo que ha cambiado respecto a la última foto sincronizada */
async function pushData(id,d,prev){
 const n=snap(d),ops=[];prev=prev||snap(EMPTY());
 for(const k of ['profile','routine'])if(n[k]!==prev[k]){const ref=db.doc(PP(id,'gym/'+k));ops.push(d[k]?ref.set(JSON.parse(n[k])):ref.delete().catch(()=>{}))}
 for(const [k,c] of COLS){
  for(const i in n[k])if(n[k][i]!==prev[k][i])ops.push(db.doc(PP(id,c+'/'+i)).set(JSON.parse(n[k][i])));
  for(const i in prev[k])if(!(i in n[k]))ops.push(db.doc(PP(id,c+'/'+i)).delete().catch(()=>{}));
 }
 await Promise.all(ops);return n;
}
function save(){
 if(mode!=='db'){
  try{localStorage.setItem(LKEY(),JSON.stringify(S));storageOk=true}
  catch(e){storageOk=false;flash='No se pudo guardar: el almacenamiento del navegador está lleno o bloqueado.'}
  return;
 }
 const id=PID,d=JSON.parse(JSON.stringify(S));
 saving=saving.then(async()=>{
  try{const n=await pushData(id,d,synced&&synced.id===id?synced.s:null);synced={id,s:n};storageOk=true}
  catch(e){storageOk=false;flash='No se pudo guardar en la nube: '+(e&&e.message||e)+'. Vuelve a intentarlo.';render()}
 });
}
function readLocal(id){try{const d=JSON.parse(localStorage.getItem(LKEY(id))||'null');return d?Object.assign(EMPTY(),d):EMPTY()}catch(e){return EMPTY()}}
async function fetchData(id){
 if(mode!=='db')return readLocal(id);
 const get=async()=>{
  let r=await Promise.all([db.doc(PP(id,'gym/profile')).get(),db.doc(PP(id,'gym/routine')).get(),...COLS.map(([,c])=>db.collection(PP(id,c)).get().catch(()=>({docs:[]})))]);
  if(!r[0].exists&&r[0].metadata&&r[0].metadata.fromCache)r[0]=await db.doc(PP(id,'gym/profile')).get();
  return r;
 };
 const [ps,rs,...cs]=await Promise.race([get(),new Promise((_,rej)=>setTimeout(()=>rej(new Error('tiempo de espera agotado')),15000))]);
 const d=EMPTY();
 d.profile=ps.exists?{...ps.data()}:null;
 d.routine=rs.exists?JSON.parse(JSON.stringify(rs.data())):null;
 COLS.forEach(([k],i)=>{d[k]=cs[i].docs.map(x=>({...x.data()}))});
 return d;
}
function saveDraft(){try{localStorage.setItem(DKEY(),JSON.stringify(draft))}catch(e){}}
async function savePerfiles(){
 const list=PROFILES.map(x=>({id:x.id,name:x.name||''}));
 if(mode==='db'){if(!plOk)return false;try{await db.doc('gym/perfiles').set({list});return true}catch(e){flash='No se pudo guardar la lista de perfiles.';return false}}
 try{localStorage.setItem('gymapp-profiles',JSON.stringify(list))}catch(e){}return true;
}
function resetView(){stopRest();draft=null;exSel=null;sEdit=null;rEdit=null;rErr='';sErr='';newExDay=-1;confirmDel=null;prBanner=null;wkOff=0;tab='hoy';flash='';pConfirm=false;ioMsg=''}
function fixPid(){if(!PROFILES.some(x=>x.id==='main'))PROFILES.unshift({id:'main',name:''});if(!PROFILES.some(x=>x.id===PID))PID='main'}
function initLocal(){mode='local';try{const l=JSON.parse(localStorage.getItem('gymapp-profiles')||'null');if(Array.isArray(l)&&l.length)PROFILES=l.map(x=>({id:String(x.id),name:String(x.name||'')}))}catch(e){}plOk=true;fixPid();loadProfile()}
async function loadProfile(){
 const tok=++loadTok;
 S=EMPTY();ready=false;loadErr='';synced=null;
 try{draft=JSON.parse(localStorage.getItem(DKEY())||'null')}catch(e){draft=null}
 render();
 try{
  await saving;
  const d=await fetchData(PID);if(tok!==loadTok)return;
  S=d;if(mode==='db')synced={id:PID,s:snap(S)};
  const pe=PROFILES.find(x=>x.id===PID);if(pe&&S.profile&&S.profile.name)pe.name=S.profile.name;
  ready=true;render();
 }catch(e){if(tok!==loadTok)return;loadErr='No se pudieron cargar los datos de este perfil ('+(e&&e.message||e)+').';render()}
}
async function boot(){
 readShareHash();render();
 let settled=false;
 const timer=setTimeout(()=>{if(settled)return;settled=true;initLocal()},10000);
 try{const c=window.claude;db=c&&c.use?await c.use('db'):null}catch(e){db=null}
 if(settled)return;
 settled=true;clearTimeout(timer);
 if(!db)return initLocal();
 mode='db';
 try{
  let ls=await db.doc('gym/perfiles').get();
  if(!ls.exists&&ls.metadata&&ls.metadata.fromCache)ls=await db.doc('gym/perfiles').get();
  const l=ls.exists&&ls.data().list;
  if(Array.isArray(l)&&l.length)PROFILES=l.map(x=>({id:String(x.id),name:String(x.name||'')}));
  plOk=ls.exists||!(ls.metadata&&ls.metadata.fromCache);
 }catch(e){plOk=false}
 fixPid();loadProfile();
}
async function switchTo(id){
 if(id===PID&&ready)return;
 PID=id;try{localStorage.setItem('gym-active',id)}catch(e){}
 resetView();await loadProfile();window.scrollTo(0,0);
}
function profileAct(b){
 const d=b.dataset;
 if(d.pid){switchTo(d.pid);return true}
 if(d.a==='retry'){loadProfile();return true}
 if(d.pnew){
  if(mode==='db'&&!plOk){flash='No pude leer la lista de perfiles. Recarga la app antes de crear otro.';render();return true}
  if(PROFILES.length>=4)return true;
  const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name)cur.name=S.profile.name;
  const id='p'+uid();PROFILES.push({id,name:''});
  savePerfiles().then(ok=>{if(!ok){PROFILES=PROFILES.filter(x=>x.id!==id);render();return}switchTo(id)});
  return true;
 }
 if(d.a==='pask'){pConfirm=true;render();return true}
 if(d.a==='pcancel'){pConfirm=false;render();return true}
 if((d.a==='pdel'||d.a==='pdrop')&&PID!=='main'){
  const id=PID,prev=synced&&synced.id===id?synced.s:snap(S);
  (async()=>{
   if(mode==='db'){await saving;try{await pushData(id,EMPTY(),prev)}catch(e){}}
   try{localStorage.removeItem(LKEY(id));localStorage.removeItem(DKEY(id))}catch(e){}
   PROFILES=PROFILES.filter(x=>x.id!==id);await savePerfiles();
   await switchTo('main');flash='Perfil borrado.';render();
  })();
  return true;
 }
 return false;
}

/* ---------- exportar / importar ---------- */
async function exportAll(){
 const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name)cur.name=S.profile.name;
 const profiles=[];for(const x of PROFILES)profiles.push({id:x.id,name:x.name||'',data:x.id===PID?S:await fetchData(x.id)});
 return {app:'gym-tracker',version:1,exported:new Date().toISOString(),active:PID,profiles};
}
const isArr=Array.isArray;
function cleanData(d){
 if(!d||typeof d!=='object')return null;
 const out=EMPTY();
 if(d.profile&&typeof d.profile==='object')out.profile=d.profile;
 if(d.routine&&typeof d.routine==='object')out.routine=d.routine;
 const ok=(x,keys)=>x&&typeof x==='object'&&keys.every(k=>x[k]!=null);
 if(isArr(d.sessions))out.sessions=d.sessions.filter(s=>ok(s,['id','date'])&&isArr(s.ex)).map(s=>({...s,id:String(s.id),ts:s.ts||s.date,ex:s.ex.filter(e=>e&&e.n&&isArr(e.sets)).map(e=>({n:String(e.n),sets:e.sets.map(z=>({w:num(z.w)??0,r:num(z.r)??0})).filter(z=>z.r>0)}))}));
 if(isArr(d.weights))out.weights=d.weights.filter(w=>ok(w,['id','date'])&&num(w.kg)>0).map(w=>({id:String(w.id),date:w.date,kg:num(w.kg)}));
 if(isArr(d.meas))out.meas=d.meas.filter(m=>ok(m,['id','date'])).map(m=>({...m,id:String(m.id)}));
 if(isArr(d.comp))out.comp=d.comp.filter(c=>ok(c,['id','date'])).map(c=>({...c,id:String(c.id)}));
 return out;
}
/* acepta el archivo exportado por la app (todos los perfiles) o el JSON de un solo perfil */
async function importJSON(txt){
 let j;try{j=JSON.parse(txt)}catch(e){return 'El archivo no es un JSON válido.'}
 if(j&&j.app==='gym-tracker'&&isArr(j.profiles)){
  if(mode==='db'&&!plOk)return 'No pude leer la lista de perfiles. Recarga la app antes de importar.';
  const list=j.profiles.slice(0,4).map(p=>({id:String(p.id||'p'+uid()).replace(/[^A-Za-z0-9_-]/g,'')||'p'+uid(),name:String(p.name||''),data:cleanData(p.data)})).filter(p=>p.data);
  if(!list.length)return 'El archivo no contiene perfiles.';
  if(!list.some(p=>p.id==='main'))list[0].id='main';
  await saving;
  try{
   if(mode==='db'){
    const ids=new Set([...PROFILES.map(x=>x.id),...list.map(x=>x.id)]);
    for(const id of ids){const old=await fetchData(id),nw=list.find(x=>x.id===id);await pushData(id,nw?nw.data:EMPTY(),snap(old))}
   }else{
    for(const x of PROFILES){try{localStorage.removeItem(LKEY(x.id))}catch(e){}}
    for(const p of list)localStorage.setItem(LKEY(p.id),JSON.stringify(p.data));
   }
  }catch(e){return 'No se pudo importar: '+(e&&e.message||e)}
  for(const x of PROFILES){try{localStorage.removeItem(DKEY(x.id))}catch(e){}}
  PROFILES=list.map(p=>({id:p.id,name:p.name}));await savePerfiles();
  const act=list.some(p=>p.id===j.active)?j.active:'main';
  PID='';await switchTo(act);
  return 'Importados '+list.length+' perfil'+(list.length>1?'es':'')+'.';
 }
 const d=cleanData(j);
 if(!d||(!d.profile&&!d.sessions.length&&!d.weights.length))return 'No reconozco el formato del archivo.';
 S=d;save();draft=null;try{localStorage.removeItem(DKEY())}catch(e){}
 const cur=PROFILES.find(x=>x.id===PID);if(cur&&S.profile&&S.profile.name){cur.name=S.profile.name;savePerfiles()}
 return 'Datos importados en este perfil: '+d.sessions.length+' sesiones, '+d.weights.length+' pesajes.';
}


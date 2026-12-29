// Prueba de que el entreno a medias no se pierde ni se guarda con otra fecha.
// node tests/draft.mjs
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium,devices}=require('playwright');
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const srv=createServer(async(q,s)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);try{const b=await readFile(join(root,p.endsWith('/')?p+'index.html':p));s.writeHead(200,{'content-type':types[extname(p)]||'text/html'});s.end(b)}catch{s.writeHead(404);s.end()}}).listen(0);
const url=`http://localhost:${srv.address().port}/`;
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b)){console.error(`FALLO: ${m}: ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`);process.exitCode=1}};
const br=await chromium.launch();
const datos=(o={})=>({profile:{name:'T',sex:'h',age:27,cm:178,kg:75,goal:'hip',exp:'int',days:4,focus:'eq'},routine:null,sessions:[],weights:[{id:'w',date:'2026-03-01',kg:75}],meas:[],comp:[],notes:{},...o});
const ses=(id,date,day,n,w)=>({id,ts:date+'T10:00:00Z',date,day,ex:[{n,sets:[{w,r:9}]}]});
const propia={mode:'custom',days:[{name:'Mi día',ex:[{n:'Press banca',sets:3,lo:8,hi:12}]}],lib:{}};
async function abrir(d){
 const c=await br.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();
 p.setDefaultTimeout(5000);p.on('pageerror',e=>eq(e.message,'','error de JavaScript'));
 await p.clock.install({time:new Date('2026-03-11T18:00:00')});
 await p.addInitScript(x=>{if(!localStorage.getItem('gymapp-v1'))localStorage.setItem('gymapp-v1',JSON.stringify(x))},d);
 await p.goto(url);await p.waitForSelector('#exList');return p;
}
const ex=(p,i)=>p.locator(`.ex[data-i="${i}"]`);
const serie=async(p,i,j,w,r)=>{await ex(p,i).locator(`[data-f=w][data-j="${j}"]`).fill(w);const x=ex(p,i).locator(`[data-f=r][data-j="${j}"]`);await x.fill(r);await x.blur()};
const ver=(p,t)=>p.click(`nav [data-t=${t}]`);
const draft=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gym-draft')));
const hechas=async p=>(await draft(p)).ex.flatMap(e=>e.sets.filter(s=>s.r).map(s=>e.n+' '+s.w+'x'+s.r));
const sesiones=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gymapp-v1')).sessions);
const despertar=p=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
const UNA=['Press banca 60x9'];

const casos={
 async 'fecha: recargar otro día'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');await p.click('[data-a=save]');
  await p.clock.setFixedTime(new Date('2026-03-13T18:00:00'));await p.reload();await p.waitForSelector('#exList');
  await serie(p,0,0,'60','9');await p.click('[data-a=save]');
  eq((await sesiones(p)).map(s=>s.date),['2026-03-11','2026-03-13'],'fecha tras recargar otro día');
 },
 async 'fecha: volver sin recargar'(){
  const p=await abrir(datos());await p.clock.setFixedTime(new Date('2026-03-13T18:00:00'));await despertar(p);
  eq(await p.inputValue('#dDate'),'2026-03-13','fecha al volver a la app');
  await p.clock.setFixedTime(new Date('2026-03-14T18:00:00'));await serie(p,0,0,'60','9');
  eq(await p.inputValue('#dDate'),'2026-03-14','fecha al apuntar la primera serie');
  await p.clock.setFixedTime(new Date('2026-03-15T00:30:00'));await despertar(p);await serie(p,0,1,'60','8');
  eq((await draft(p)).date,'2026-03-14','un entreno empezado conserva su fecha');
 },
 async 'fecha: elegida a mano'(){
  const p=await abrir(datos());await p.fill('#dDate','2026-03-08');await ver(p,'sem');await ver(p,'hoy');
  await serie(p,0,0,'60','9');await p.click('[data-a=save]');
  eq((await sesiones(p))[0].date,'2026-03-08','fecha puesta a mano');
 },
 async 'cambiar de día pide confirmación'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');
  await p.click('.chip.on');eq(await hechas(p),UNA,'tocar el mismo día');
  await p.click('.chip[data-day="Pierna A"]');eq(await hechas(p),UNA,'tocar otro día');
  await p.click('[data-a=dayno]');eq([await hechas(p),await p.locator('[data-a=dayok]').count()],[UNA,0],'seguir con el entreno');
  await p.click('.chip[data-day="Pierna A"]');await p.click('[data-a=dayok]');
  eq([(await draft(p)).day,await hechas(p)],['Pierna A',[]],'confirmar el cambio');
  await p.click('.chip[data-day="Torso A"]');eq((await draft(p)).day,'Torso A','sin series cambia directamente');
 },
 async 'guardar el perfil'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');await ver(p,'perfil');await p.fill('[name=restC]','120');await p.selectOption('[name=days]','3');await p.click('#pf [type=submit]');
  eq(await hechas(p),UNA,'guardar perfil');await p.click('[data-a=save]');
  eq([(await sesiones(p))[0].day,(await draft(p)).day],['Torso A','Full body A'],'tras guardar pasa al plan nuevo');
 },
 async 'guardar el perfil sin series aplica el plan nuevo'(){
  const p=await abrir(datos());await ver(p,'perfil');await p.selectOption('[name=days]','3');await p.click('#pf [type=submit]');
  eq((await draft(p)).day,'Full body A','plan nuevo');
 },
 async 'cambiar de plan o editar la rutina'(){
  const p=await abrir(datos({routine:propia}));await serie(p,0,0,'60','9');
  await ver(p,'plan');await p.click('[data-r=toauto]');await ver(p,'hoy');eq(await hechas(p),UNA,'pasar a automático');
  await ver(p,'plan');await p.click('[data-r=tocustom]');await ver(p,'hoy');eq(await hechas(p),UNA,'pasar a mi rutina');
  await ver(p,'plan');await p.click('[data-r=edit]');await p.click('[data-r=save]');await ver(p,'hoy');eq(await hechas(p),UNA,'guardar la rutina');
 },
 async 'importar una rutina'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');
  await p.evaluate(c=>{location.hash='r='+c},Buffer.from(JSON.stringify({v:1,d:[['X',[['Crunch',3,8,12]]]],l:[]})).toString('base64url'));
  await p.click('[data-a=shimp]');await ver(p,'hoy');eq(await hechas(p),UNA,'importar rutina');
 },
 async 'cambiar un ejercicio empezado'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');await serie(p,0,1,'60','8');
  await ex(p,0).locator('[data-a=swap]').click();await p.selectOption('#swapSel','Fondos');await p.click('[data-a=swapok]');
  eq((await draft(p)).ex.slice(0,3).map(e=>[e.n,e.sets.length]),[['Press banca',2],['Fondos',1],['Remo con barra',3]],'reparto de series');
  eq(await hechas(p),['Press banca 60x9','Press banca 60x8'],'series hechas');
  await ex(p,2).locator('[data-a=swap]').click();await p.selectOption('#swapSel','Dominadas');await p.click('[data-a=swapok]');
  eq((await draft(p)).ex.slice(2,4).map(e=>[e.n,e.sets.length]),[['Dominadas',3],['Press militar',3]],'sin empezar se sustituye entero');
 },
 async 'deshacer al borrar series'(){
  const p=await abrir(datos());for(const [j,r] of [[0,'9'],[1,'8'],[2,'7']])await serie(p,0,j,'60',r);
  const quitar=(i,j)=>ex(p,i).locator(`[data-a=rmset][data-j="${j}"]`).click(),des=i=>ex(p,i).locator('[data-a=unset]');
  await quitar(0,0);await quitar(0,1);await quitar(1,0);
  eq([await hechas(p),(await draft(p)).ex[1].sets.length],[['Press banca 60x8'],2],'series borradas');
  await des(0).click();eq(await hechas(p),['Press banca 60x8','Press banca 60x7'],'deshacer la última');
  await des(0).click();eq(await hechas(p),['Press banca 60x9','Press banca 60x8','Press banca 60x7'],'deshacer la anterior');
  eq([await des(0).count(),await des(1).count()],[0,1],'cada ejercicio ofrece lo suyo');
  await ex(p,0).locator('[data-a=rmex]').click();await des(0).click();
  eq((await draft(p)).ex[0].sets.length,3,'deshacer tras quitar otro ejercicio');
  await quitar(0,0);await ver(p,'sem');await ver(p,'hoy');eq(await p.locator('[data-a=unset]').count(),0,'al cambiar de pestaña desaparece');
 },
 async 'deshacer al quitar ejercicios'(){
  const p=await abrir(datos());await serie(p,0,0,'60','9');const nombres=async()=>(await draft(p)).ex.slice(0,3).map(e=>e.n),antes=await nombres();
  const quitar=i=>ex(p,i).locator('[data-a=rmex]').click(),des=p.locator('[data-a=unrm]');
  await quitar(0);await quitar(1);eq([await hechas(p),(await draft(p)).ex.length,await des.count()],[[],4,1],'ejercicios quitados');
  await des.click();await des.click();eq([await nombres(),await hechas(p),await des.count()],[antes,UNA,0],'vuelven a su sitio con sus series');
  await quitar(0);await p.selectOption('#addSel','Press banca');await p.click('[data-a=addex]');eq(await des.count(),0,'no se duplica si lo vuelves a añadir');
  await quitar(0);await ver(p,'sem');await ver(p,'hoy');eq(await des.count(),0,'al cambiar de pestaña desaparece');
  await p.click('.chip[data-day="__libre"]');await p.selectOption('#addSel','Crunch');await p.click('[data-a=addex]');await quitar(0);await des.click();
  eq((await draft(p)).ex.map(e=>e.n),['Crunch'],'único ejercicio de una sesión libre');
  await p.selectOption('#addSel','Abdomen (circuito libre)');await p.click('[data-a=addex]');await ex(p,1).locator('[data-a=done]').click();await quitar(1);
  eq(await p.locator('.undo.rm span').textContent(),'Abdomen (circuito libre) quitado, ya marcado como hecho','aviso del circuito');
  await des.click();eq((await draft(p)).ex[1].sets.length,1,'el circuito vuelve marcado');
 },
 async 'nota a medias'(){
  const p=await abrir(datos());await ex(p,0).locator('[data-a=note]').click();await p.fill('#noteIn','Asiento 4');
  await ex(p,0).locator('[data-a=addset]').click();eq(await p.inputValue('#noteIn'),'Asiento 4','nota tras añadir serie');
  await p.click('[data-a=noteclose]');await ex(p,0).locator('[data-a=note]').click();eq(await p.inputValue('#noteIn'),'','cancelar descarta la nota');
 },
 async 'una sesión libre no reinicia la rotación'(){
  const p=await abrir(datos({sessions:[ses('a','2026-03-09','Pierna A','Sentadilla',80)]}));eq((await draft(p)).day,'Torso B','día que toca');
  await p.click('.chip[data-day="__libre"]');await p.selectOption('#addSel','Crunch');await p.click('[data-a=addex]');await serie(p,0,0,'','15');await p.click('[data-a=save]');
  eq((await draft(p)).day,'Torso B','día tras la sesión libre');
  await p.evaluate(()=>localStorage.removeItem('gym-draft'));await p.reload();await p.waitForSelector('#exList');eq((await draft(p)).day,'Torso B','día sin borrador guardado');
 },
 async 'borrar una sesión recalcula los pesos'(){
  const p=await abrir(datos({sessions:[ses('a','2026-03-02','Pierna B','Press banca',60),ses('b','2026-03-09','Pierna B','Press banca',600)]}));
  await serie(p,0,0,'55','9');await ex(p,0).locator('[data-f=w][data-j="1"]').fill('50');
  await ver(p,'prog');await p.click('[data-sub=hist]');await p.click('[data-ask=b]');await p.click('[data-del=b]');
  eq((await draft(p)).ex[0].sets.map(s=>String(s.w)),['55','50','60'],'solo cambian los pesos sugeridos');
 },
};
await Promise.all(Object.entries(casos).map(async([n,f])=>{try{await f()}catch(e){console.error('FALLO:',n+':',e.message.split('\n')[0]);process.exitCode=1}}));
await br.close();srv.close();
if(!process.exitCode)console.log('OK: borrador del entreno');

// Prueba de humo: node tests/smoke.mjs  (sirve la carpeta y recorre el flujo principal en un móvil emulado)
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
const shots=process.env.SHOTS;
const fail=m=>{console.error('FALLO:',m);process.exitCode=1};
const b=await chromium.launch();
const ctx=await b.newContext({...devices['iPhone 13'],permissions:['clipboard-read','clipboard-write']});
const pg=await ctx.newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto(url);
await pg.fill('input[name=name]','Dani');await pg.fill('input[name=age]','27');await pg.fill('input[name=cm]','178');await pg.fill('input[name=kg]','75');
await pg.click('#pf button[type=submit]');
await pg.waitForSelector('text=Plan automático: 4 días');
if(shots)await pg.screenshot({path:shots+'/plan.png'});
await pg.click('nav button[data-t=hoy]');
const w=pg.locator('.ex[data-i="0"] input[data-f=w]'),r=pg.locator('.ex[data-i="0"] input[data-f=r]');
for(let j=0;j<3;j++){await w.nth(j).fill('60');await r.nth(j).fill('10');await r.nth(j).blur()}
if(!(await pg.locator('#rest').isVisible()))fail('el temporizador no arrancó');
if(shots)await pg.screenshot({path:shots+'/hoy.png'});
await pg.click('button[data-a=save]');
await pg.waitForSelector('text=Sesión guardada');
// segunda sesión con más peso para comprobar récord y sugerencia
await pg.click('.chip[data-day="Torso A"]');
const sug=await pg.locator('.ex[data-i="0"] details.sug summary').textContent();
if(!/Sube a 62,5 kg/.test(sug))fail('sugerencia inesperada: '+sug);
for(let j=0;j<3;j++){await w.nth(j).fill('62.5');await r.nth(j).fill('8')}
await pg.click('button[data-a=save]');
await pg.waitForSelector('text=¡Nuevo récord!');
// 1) lo que hiciste la última vez, serie a serie
await pg.click('.chip[data-day="Torso A"]');
const ex0='.ex[data-i="0"]';
const prev=await pg.locator(ex0+' .prev').allTextContents();
if(prev[0]!=='62,5×8')fail('columna anterior inesperada: '+prev.join(' | '));
// 2) discos por lado
const plt=await pg.locator(ex0+' .plt:not(.mut)').textContent();
if(!/62,5 kg: 20 \+ 1,25 por lado/.test(plt))fail('discos inesperados: '+plt);
// 4) calentamiento (press banca a 62,5 kg con barra de 20)
const wu=await pg.locator(ex0+' .wuc').allTextContents();
if(wu.join(' ')!=='20×10 25×8 37,5×5 50×3')fail('calentamiento inesperado: '+wu.join(' '));
await pg.locator(ex0+' .wuc').first().click();
if(!(await pg.locator(ex0+' .wuc.on').count()))fail('no se marca la serie de calentamiento');
// el texto de discos se actualiza al escribir otro peso
await pg.locator(ex0+' input[data-f=w]').nth(0).fill('70');
{const t=await pg.locator(ex0+' .plt:not(.mut)').textContent();if(!/70 kg: 25 por lado/.test(t)||!/62,5 kg/.test(t))fail('no se recalculan los discos: '+t)}
if(shots)await pg.screenshot({path:shots+'/extras.png'});
// discos limitados: con solo 20, 10 y 5 no se puede montar 62,5
await pg.click('nav button[data-t=perfil]');
await pg.fill('input[name=plates]','20 10 5');await pg.click('#pf button[type=submit]');
await pg.click('.chip[data-day="Torso A"]');
await pg.locator(ex0+' input[data-f=w]').nth(0).fill('62.5');
if(!/no se puede montar exacto/.test(await pg.locator(ex0+' .plt:not(.mut)').textContent()))fail('no detecta peso imposible');
for(let j=0;j<3;j++)await pg.locator(ex0+' input[data-f=w]').nth(j).fill('60');
if(!/60 kg: 20 por lado/.test(await pg.locator(ex0+' .plt:not(.mut)').textContent()))fail('discos para 60 incorrectos');
await pg.click('nav button[data-t=perfil]');
await pg.fill('input[name=plates]','25 20 15 10 5 2,5 1,25');await pg.click('#pf button[type=submit]');
// 3) compartir rutina por enlace
await pg.click('nav button[data-t=plan]');
await pg.evaluate(()=>{navigator.share=undefined});
await pg.click('button[data-a=share]');
await pg.waitForSelector('text=Enlace copiado');
const link=await pg.evaluate(()=>navigator.clipboard.readText());
if(!/#r=[A-Za-z0-9_-]+$/.test(link))fail('enlace raro: '+link);
{ // un amigo sin perfil abre el enlace
 const c2=await b.newContext({...devices['iPhone 13']}),p2=await c2.newPage();p2.on('pageerror',e=>errs.push('amigo: '+e.message));
 await p2.goto(link);
 await p2.waitForSelector('text=Tienes una rutina compartida pendiente');
 await p2.fill('input[name=name]','Ana');await p2.fill('input[name=age]','30');await p2.fill('input[name=cm]','165');await p2.fill('input[name=kg]','60');
 await p2.click('#pf button[type=submit]');
 await p2.waitForSelector('text=Te han compartido una rutina');
 if(shots)await p2.screenshot({path:shots+'/shared.png'});
 await p2.click('button[data-a=shimp]');
 await p2.waitForSelector('text=Mi rutina: 4 días');
 if(!(await p2.url()).endsWith('/'))fail('el enlace no se limpia de la barra de direcciones');
 // pegar el enlace a mano (caso iPhone con la app instalada) y enlace roto
 await p2.fill('#shIn',link);await p2.click('button[data-a=shpaste]');
 await p2.waitForSelector('text=Te han compartido una rutina');
 await p2.goto(link.replace(/#r=.*/,'#r=roto123'));
 await p2.waitForSelector('text=no es válido');
 await c2.close();
}
await pg.goto(url);
await pg.reload();
await pg.click('nav button[data-t=prog]');
await pg.waitForSelector('text=Fuerza por ejercicio');
if(!(await pg.locator('#cEx polyline').count()))fail('no se dibuja la gráfica');
if(shots)await pg.screenshot({path:shots+'/prog.png'});
await pg.click('nav button[data-t=sem]');await pg.waitForSelector('text=Series por músculo');
// los músculos que ayudan se muestran aparte como series indirectas: el press banca de la semana aparece en tríceps como «+N», sin sumar al número
{const st=await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('gymapp-v1'));const bar=m=>[...document.querySelectorAll('.mbar')].find(b=>b.querySelector('span').textContent===m)?.querySelector('b').textContent;
 const d=new Date(),mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7),iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
 const ex=S.sessions.filter(s=>s.date>=iso(mon)).flatMap(s=>s.ex);const n=k=>ex.filter(e=>e.n===k).reduce((a,e)=>a+e.sets.length,0);
 return {bench:n('Press banca'),tri:n('Extensión tríceps polea')+n('Press francés')+n('Fondos'),bar:bar('Tríceps')}});
 const want=st.tri+'+'+st.bench;
 if(!st.bench)fail('la prueba necesita press banca esta semana');
 if(st.bar!==want)fail('tríceps debería mostrar sus series directas y aparte las indirectas del press banca: '+JSON.stringify(st)+' esperado '+want);}
if(shots){await pg.screenshot({path:shots+'/sem.png'});await pg.locator('.card:has(.mbar)').screenshot({path:shots+'/musculos.png'})}
// exportar → borrar todo → importar
await pg.click('nav button[data-t=perfil]');
const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('button[data-a=export]')]);
const file=await dl.path();
const backup=JSON.parse(await readFile(file,'utf8'));
if(backup.profiles[0].data.sessions.length!==2)fail('la exportación no tiene 2 sesiones');
await pg.evaluate(()=>localStorage.clear());await pg.reload();
await pg.setInputFiles('#impFile',file);
await pg.waitForSelector('text=Importados 1 perfil');
await pg.click('nav button[data-t=prog]');await pg.click('button[data-sub=hist]');
if((await pg.locator('button[data-edit]').count())!==2)fail('tras importar no hay 2 sesiones');
// offline: el service worker debe servir la app
await pg.goto(url);await pg.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:10000}).catch(()=>fail('service worker no controla la página'));
await ctx.setOffline(true);await pg.reload();
if(!(await pg.locator('#hTitle').textContent()).includes('Dani'))fail('no carga sin conexión');
await ctx.setOffline(false);
if(errs.length)fail('errores en consola: '+errs.join(' | '));
await b.close();srv.close();
console.log(process.exitCode?'Prueba con fallos':'OK: flujo completo correcto');

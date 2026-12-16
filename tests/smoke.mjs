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
const ctx=await b.newContext({...devices['iPhone 13']});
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
await pg.reload();
await pg.click('nav button[data-t=prog]');
await pg.waitForSelector('text=Fuerza por ejercicio');
if(!(await pg.locator('#cEx polyline').count()))fail('no se dibuja la gráfica');
if(shots)await pg.screenshot({path:shots+'/prog.png'});
await pg.click('nav button[data-t=sem]');await pg.waitForSelector('text=Series por músculo');
if(shots)await pg.screenshot({path:shots+'/sem.png'});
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

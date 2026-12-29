// Prueba de los equivalentes con mancuernas y del modo unilateral.
// node tests/equip.mjs
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium,devices}=require('playwright');
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const srv=createServer(async(q,s)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);
 if(p==='/js/config.js'){s.writeHead(200,{'content-type':'text/javascript'});return s.end("window.GYM_CLOUD={url:'',key:''};")}
 try{const b=await readFile(join(root,p.endsWith('/')?p+'index.html':p));s.writeHead(200,{'content-type':types[extname(p)]||'text/html'});s.end(b)}catch{s.writeHead(404);s.end()}}).listen(0);
const url=`http://localhost:${srv.address().port}/`;
const fail=m=>{console.error('FALLO:',m);process.exitCode=1};
const shots=process.env.SHOTS;
const b=await chromium.launch();
const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(url);
await pg.fill('input[name=name]','Dayana');await pg.fill('input[name=age]','25');await pg.fill('input[name=cm]','165');await pg.fill('input[name=kg]','60');
await pg.click('#pf button[type=submit]');
await pg.waitForSelector('text=Plan automático');
await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('gymapp-v1'));S.routine={mode:'custom',lib:{},days:[
 {name:'Torso',ex:[{n:'Aperturas en polea',sets:3,lo:10,hi:15},{n:'Remo en polea',sets:3,lo:8,hi:12}]}]};
 localStorage.setItem('gymapp-v1',JSON.stringify(S));localStorage.removeItem('gym-draft')});
await pg.reload();
await pg.click('nav button[data-t=hoy]');
const e0='.ex[data-i="0"]',e1='.ex[data-i="1"]';
// 1) cambiar la polea por mancuernas, desde hoy también en la rutina
await pg.click(e0+' button[data-a=swap]');
const groups=await pg.locator('#swapSel optgroup').evaluateAll(g=>g.map(x=>x.label));
if(groups[0]!=='Con mancuernas')fail('el primer grupo debería ser «Con mancuernas»: '+groups.join(' | '));
const first=await pg.locator('#swapSel').inputValue();
if(first!=='Aperturas con mancuernas')fail('primera opción: '+first);
await pg.selectOption('#swapKeep','1');
await pg.click('button[data-a=swapok]');
if((await pg.locator(e0+' h3').textContent()).indexOf('Aperturas con mancuernas')<0)fail('no cambió a mancuernas');
if(!/kg c\/u/.test(await pg.locator(e0+' .sets').textContent()))fail('las mancuernas deberían indicar kg de cada una');
// 2) unilateral en el remo: conserva lo escrito y cambia la cabecera
await pg.locator(e1+' input[data-f=w]').first().fill('22');
await pg.click(e1+' button[data-a=uni]');
if(!/Remo en polea unilateral/.test(await pg.locator(e1+' h3').textContent()))fail('no pasó a unilateral');
if(!/reps izq\. \/ der\./.test(await pg.locator(e1+' .sets').textContent()))fail('falta la cabecera de reps por lado');
if(await pg.locator(e1+' input[data-f=ri]').count()!==3||await pg.locator(e1+' input[data-f=rd]').count()!==3)fail('debería haber una casilla de reps por lado en cada serie');
if(await pg.locator(e1+' input[data-f=w]').first().inputValue()!=='22')fail('se perdió el peso escrito');
for(let j=0;j<3;j++)await pg.locator(e1+' input[data-f=ri]').nth(j).fill('10');
// el derecho se rellena solo con lo del izquierdo; se corrige a mano cuando no coincide
for(let j=0;j<3;j++)if(await pg.locator(e1+' input[data-f=rd]').nth(j).inputValue()!=='10')fail('el lado derecho no copió al izquierdo en la serie '+(j+1));
await pg.locator(e1+' input[data-f=rd]').first().fill('9');
await pg.locator(e1+' input[data-f=ri]').first().fill('10');
if(await pg.locator(e1+' input[data-f=rd]').first().inputValue()!=='9')fail('el lado derecho corregido a mano no debe sobrescribirse');
for(let j=0;j<3;j++){await pg.locator(e0+' input[data-f=w]').nth(j).fill('12');await pg.locator(e0+' input[data-f=r]').nth(j).fill('12')}
if(shots)await pg.screenshot({path:shots+'/equip-hoy.png'});
await pg.click('button[data-a=save]');
await pg.waitForSelector('text=Sesión guardada');
// cada serie guarda las reps de cada lado; r es el lado más flojo
const us=await pg.evaluate(()=>JSON.parse(localStorage.getItem('gymapp-v1')).sessions.at(-1).ex.find(e=>e.n==='Remo en polea unilateral').sets[0]);
if(us.r!==9||JSON.stringify(us.lr)!=='[10,9]')fail('serie unilateral guardada: '+JSON.stringify(us));
// la rutina guarda las mancuernas; el unilateral fue solo hoy
const r=await pg.evaluate(()=>JSON.parse(localStorage.getItem('gymapp-v1')).routine.days[0].ex.map(x=>x.n));
if(r[0]!=='Aperturas con mancuernas'||r[1]!=='Remo en polea')fail('rutina inesperada: '+r.join(', '));
// 3) historial separado: el remo unilateral tiene su propio progreso, con músculo Espalda
await pg.click('nav button[data-t=sem]');
if(!/Espalda/.test(await pg.locator('main').textContent()))fail('el unilateral debería contar como Espalda');
await pg.click('nav button[data-t=prog]');
const opts=await pg.locator('main select').first().locator('option').allTextContents();
if(!opts.includes('Remo en polea unilateral')||!opts.includes('Aperturas con mancuernas'))fail('progreso: '+opts.join(', '));
// 4) volver a los dos lados
await pg.click('nav button[data-t=hoy]');
await pg.click(e1+' button[data-a=uni]');
if(!/Remo en polea unilateral/.test(await pg.locator(e1+' h3').textContent()))fail('el botón no alterna');
const prev=await pg.locator(e1+' .prev').first().textContent();
if(prev!=='22×10/9')fail('anterior del unilateral: '+prev);
await pg.click(e1+' button[data-a=uni]');
if(!/reps</.test(await pg.locator(e1+' .sets').innerHTML()))fail('no volvió a reps');
if(errs.length)fail('errores: '+errs.join(' | '));
await b.close();srv.close();
if(!process.exitCode)console.log('OK: mancuernas y unilateral');

// Prueba del cardio (minutos y km) y de los abdominales sin peso.
// node tests/cardio.mjs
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
// rutina propia con el día libre de cardio y abdominales
await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('gymapp-v1'));S.routine={mode:'custom',lib:{},days:[
 {name:'Pierna',ex:[{n:'Sentadilla',sets:3,lo:8,hi:12}]},
 {name:'Cardio y abdominales',ex:[{n:'Cinta',sets:1,lo:20,hi:30},{n:'Crunch',sets:3,lo:12,hi:20},{n:'Elevaciones de piernas colgado',sets:3,lo:10,hi:15}]}]};
 localStorage.setItem('gymapp-v1',JSON.stringify(S));localStorage.removeItem('gym-draft')});
await pg.reload();
await pg.click('nav button[data-t=plan]');
const planTxt=await pg.locator('main').textContent();
if(!/Cinta\s*20–30 min/.test(planTxt))fail('el plan no muestra la cinta en minutos');
await pg.click('nav button[data-t=hoy]');
await pg.click('.chip[data-day="Cardio y abdominales"]');
const c0='.ex[data-i="0"]';
if((await pg.locator(c0+' .pill').textContent())!=='20–30 min')fail('pastilla de cardio: '+await pg.locator(c0+' .pill').textContent());
const head=await pg.locator(c0+' .sets').textContent();
if(!/km/.test(head)||!/min/.test(head))fail('cabecera de cardio sin km/min: '+head);
if(await pg.locator(c0+' button[data-a=rest]').count())fail('el cardio no debería tener botón de descanso');
{const t=await pg.locator(c0+' details.sug summary').textContent();if(!/Primera vez: 20–30 min/.test(t))fail('sugerencia de cardio: '+t)}
await pg.locator(c0+' input[data-f=w]').first().fill('3.2');
await pg.locator(c0+' input[data-f=r]').first().fill('25');await pg.locator(c0+' input[data-f=r]').first().blur();
if(await pg.locator('#rest').isVisible())fail('el cardio no debe arrancar el descanso');
// crunch sin peso: solo reps
const c1='.ex[data-i="1"]';
for(let j=0;j<3;j++){await pg.locator(c1+' input[data-f=r]').nth(j).fill('15')}
if(shots)await pg.screenshot({path:shots+'/cardio-hoy.png'});
await pg.click('button[data-a=save]');
await pg.waitForSelector('text=Sesión guardada');
// segunda vez: anterior y sugerencias
await pg.click('.chip[data-day="Cardio y abdominales"]');
const prev=await pg.locator(c0+' .prev').first().textContent();
if(prev!=='25 min, 3,2 km')fail('anterior de cardio: '+prev);
if(!/Objetivo: 25 min/.test(await pg.locator(c0+' details.sug summary').textContent()))fail('objetivo de cardio');
const s1=await pg.locator(c1+' details.sug summary').textContent();
if(!/\+1 rep/.test(s1))fail('sugerencia de crunch sin peso: '+s1);
// semana: minutos de cardio y sin contar la cinta como series de músculo
await pg.click('nav button[data-t=sem]');
const sem=await pg.locator('main').textContent();
if(!/Cardio\s*25 min/.test(sem))fail('la semana no muestra los minutos de cardio');
if(!/Series\s*3/.test(sem))fail('series de la semana deberían ser 3 (solo crunch)');
if(shots)await pg.screenshot({path:shots+'/cardio-sem.png'});
// progreso: la cinta no aparece en fuerza
await pg.click('nav button[data-t=prog]');
const opts=await pg.locator('main select').first().locator('option').allTextContents();
if(opts.includes('Cinta'))fail('la cinta no debería salir en progreso de fuerza');
if(errs.length)fail('errores: '+errs.join(' | '));
await b.close();srv.close();
if(!process.exitCode)console.log('OK: cardio y abdominales');

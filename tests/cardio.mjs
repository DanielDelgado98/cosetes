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
// escaladora por bloques con nivel, y abdomen como circuito que solo se marca
await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('gymapp-v1'));S.routine.days.push({name:'Escalera',ex:[{n:'Escaladora',sets:3,lo:30,hi:45},{n:'Abdomen (circuito libre)',sets:1,lo:1,hi:1}]});localStorage.setItem('gymapp-v1',JSON.stringify(S));localStorage.removeItem('gym-draft')});
await pg.reload();
await pg.click('nav button[data-t=hoy]');
await pg.click('.chip[data-day="Escalera"]');
const k0='.ex[data-i="0"]',k1='.ex[data-i="1"]';
if(!/nivel/.test(await pg.locator(k0+' .sets').textContent()))fail('la escaladora debería pedir nivel');
const blocks=[[6,5],[10,8],[4,10]];
for(let j=0;j<3;j++){await pg.locator(k0+' input[data-f=w]').nth(j).fill(String(blocks[j][1]));await pg.locator(k0+' input[data-f=r]').nth(j).fill(String(blocks[j][0]))}
if(await pg.locator(k1+' input').count())fail('el circuito no debería tener campos');
if(await pg.locator(k1+' button[data-a=uni]').count())fail('el circuito no debería tener unilateral');
await pg.click(k1+' button[data-a=done]');
if((await pg.locator(k1+' button[data-a=done]').textContent()).indexOf('Hecho')<0)fail('no se marcó como hecho');
if(shots)await pg.screenshot({path:shots+'/escalera.png',fullPage:true});
await pg.click('button[data-a=save]');
await pg.waitForSelector('text=Sesión guardada');
const saved=await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('gymapp-v1'));return S.sessions.at(-1).ex});
if(saved.length!==2||saved[1].n!=='Abdomen (circuito libre)'||saved[1].sets.length!==1)fail('sesión guardada inesperada: '+JSON.stringify(saved));
await pg.click('.chip[data-day="Escalera"]');
const pv=await pg.locator(k0+' .prev').allTextContents();
if(pv[1]!=='10 min, nivel 8')fail('anterior de la escaladora: '+pv.join(' | '));
const st=await pg.locator(k0+' details.sug p').textContent();
if(!/20 min en 3 bloques, nivel medio 7,5 y máximo 10/.test(st))fail('sugerencia de la escaladora: '+st);
if((await pg.locator(k1+' button[data-a=done]').textContent()).indexOf('Marcar')<0)fail('el circuito debería empezar sin marcar');
await pg.click('nav button[data-t=sem]');
const sem2=await pg.locator('main').textContent();
if(!/Circuitos\s*1/.test(sem2))fail('la semana no cuenta el circuito');
if(!/Cardio\s*45 min/.test(sem2))fail('la semana debería sumar 45 min de cardio');
if(errs.length)fail('errores: '+errs.join(' | '));
await b.close();srv.close();
if(!process.exitCode)console.log('OK: cardio, escaladora por niveles y circuito de abdomen');

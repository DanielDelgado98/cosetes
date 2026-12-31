// Prueba de la biblioteca ampliada: buscador de ejercicios y variantes de material (barra libre, multipower, mancuernas).
// node tests/library.mjs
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
await pg.goto(url);
await pg.fill('input[name=name]','Dani');await pg.fill('input[name=age]','27');await pg.fill('input[name=cm]','178');await pg.fill('input[name=kg]','78');
await pg.click('#pf button[type=submit]');
await pg.waitForSelector('text=Plan automático');
await pg.click('nav button[data-t=hoy]');
await pg.click('button[data-day="__libre"]');
const opts=async()=>pg.locator('#addSel option:not([value=""])').evaluateAll(o=>o.map(x=>x.textContent));
// 1) el buscador filtra, sin acentos ni mayúsculas
await pg.fill('.exq[data-for=addSel]','BULGARA');
const bul=await opts();
for(const n of ['Sentadilla búlgara','Sentadilla búlgara con barra','Sentadilla búlgara en multipower'])if(!bul.includes(n))fail('falta '+n+' al buscar «bulgara»: '+bul.join(' | '));
if(bul.some(n=>!/búlgara/.test(n)))fail('el buscador deja pasar otros ejercicios: '+bul.join(' | '));
if(await pg.locator('#addSel').inputValue()!==bul[0])fail('debería quedar elegido el primer resultado');
// «smith» encuentra el multipower
await pg.fill('.exq[data-for=addSel]','smith sentadilla');
const sm=await opts();
if(!sm.includes('Sentadilla en multipower'))fail('«smith» debería encontrar el multipower: '+sm.join(' | '));
await pg.fill('.exq[data-for=addSel]','zzzz');
if(!/Ningún ejercicio coincide/.test(await pg.locator('#addSel').textContent()))fail('falta el aviso de sin resultados');
if(shots){await pg.fill('.exq[data-for=addSel]','bulgara');await pg.locator('.pick').first().screenshot({path:shots+'/buscador.png'})}
// sin buscar, la lista va agrupada por músculo
await pg.fill('.exq[data-for=addSel]','');
const groups=await pg.locator('#addSel optgroup').evaluateAll(g=>g.map(x=>x.label));
if(groups.slice(0,3).join()!=='Pecho,Espalda,Hombro')fail('grupos: '+groups.join(' | '));
// 2) las tres búlgaras: cada una cuenta el peso a su manera
const add=async n=>{await pg.fill('.exq[data-for=addSel]',n);await pg.selectOption('#addSel',n);await pg.click('button[data-a=addex]')};
for(const n of ['Sentadilla búlgara en multipower','Sentadilla búlgara con barra','Sentadilla búlgara'])await add(n);
const card=n=>pg.locator('.ex',{has:pg.locator('h3',{hasText:new RegExp('^\\d*\\s*'+n+'$')})});
const head=async n=>(await card(n).locator('.sets').first().textContent());
if(!/kg discos/.test(await head('Sentadilla búlgara en multipower')))fail('el multipower debería pedir los kg en discos');
if(!/kg c\/u/.test(await head('Sentadilla búlgara')))fail('la búlgara con mancuernas debería pedir kg de cada una');
const kg=async(n,w)=>{await card(n).locator('input[data-f=w]').first().fill(w);await pg.waitForTimeout(50);return (await card(n).locator('.plt:not(.mut)').allTextContents()).join(' ')};
const sm60=await kg('Sentadilla búlgara en multipower','60');
if(!/60 kg en discos: 25 \+ 5 por lado/.test(sm60))fail('multipower 60 kg: la barra no cuenta, deberían ser 30 por lado: '+sm60);
const bb60=await kg('Sentadilla búlgara con barra','60');
if(!/60 kg: 20 por lado/.test(bb60))fail('barra libre 60 kg: cuenta la barra de 20, deberían ser 20 por lado: '+bb60);
const db20=await kg('Sentadilla búlgara','20');
if(db20)fail('las mancuernas no llevan calculadora de discos: '+db20);
// las búlgaras se hacen siempre a una pierna: casillas de cada lado desde el principio y sin botón «Unilateral»
for(const n of ['Sentadilla búlgara en multipower','Sentadilla búlgara con barra','Sentadilla búlgara']){
 const c=card(n);
 if(await c.locator('input[data-f=ri]').count()!==3||await c.locator('input[data-f=rd]').count()!==3)fail(n+': deberían salir las casillas de reps de cada lado');
 if(!/reps izq\. \/ der\./.test(await head(n)))fail(n+': falta la cabecera de reps por lado');
 if(await c.locator('button[data-a=uni]').count())fail(n+': no debería tener botón «Unilateral»');
}
{const c=card('Sentadilla búlgara en multipower');
 for(let j=0;j<3;j++){await c.locator('input[data-f=ri]').nth(j).fill('10');await c.locator('input[data-f=w]').nth(j).fill('60')}
 await c.locator('input[data-f=rd]').first().fill('8');}
if(shots)await card('Sentadilla búlgara en multipower').screenshot({path:shots+'/multipower.png'});
await pg.click('button[data-a=save]');
await pg.waitForFunction(()=>JSON.parse(localStorage.getItem('gymapp-v1')).sessions.length>0);
{const e=await pg.evaluate(()=>JSON.parse(localStorage.getItem('gymapp-v1')).sessions.at(-1).ex.find(x=>x.n==='Sentadilla búlgara en multipower'));
 if(!e||JSON.stringify(e.sets[0])!=='{"w":60,"r":8,"lr":[10,8]}'||e.sets.length!==3)fail('búlgara en multipower guardada: '+JSON.stringify(e));}
// 3) al crear un ejercicio propio se puede elegir multipower
// (el entreno libre se descarta al salir; no hace falta guardarlo)
await pg.click('nav button[data-t=plan]');
await pg.click('button[data-r=fromauto]');
// el buscador del editor filtra pero no añade nada hasta que eliges
const rs='#rsel0';
await pg.fill('.exq[data-for=rsel0]','hip thrust multipower');
if((await pg.locator(rs+' option:not([value=""]):not([value="__new"])').evaluateAll(o=>o.map(x=>x.textContent))).join()!=='Hip thrust en multipower')fail('el buscador del editor no filtra bien');
await pg.selectOption(rs,'Hip thrust en multipower');
if(!(await pg.locator('.ex[data-di="0"] .rn',{hasText:'Hip thrust en multipower'}).count()))fail('no se añadió el ejercicio elegido en el editor');
await pg.selectOption('#rsel0','__new');
const mat=await pg.locator('#nxBar option').evaluateAll(o=>o.map(x=>x.value));
if(!mat.includes('s'))fail('al crear un ejercicio propio falta la opción de multipower: '+mat.join(','));
if(errs.length)fail('errores de JS: '+errs.join(' | '));
await b.close();srv.close();
if(!process.exitCode)console.log('OK: biblioteca ampliada, buscador y multipower');

// Prueba de series por músculo y avisos según la prioridad del perfil. node tests/volume.mjs
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const srv=createServer(async(q,s)=>{const p=new URL(q.url,'http://x').pathname;try{const b=await readFile(join(root,p.endsWith('/')?p+'index.html':p));s.writeHead(200,{'content-type':types[extname(p)]||(p.endsWith('/')?'text/html':'application/octet-stream')});s.end(b)}catch{s.writeHead(404);s.end()}}).listen(0);
const ok=(c,m)=>{if(!c){console.error('FALLO:',m);process.exitCode=1}};
const b=await chromium.launch();
async function week(focus,ex,lib={}){
 const ctx=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),pg=await ctx.newPage();
 pg.on('pageerror',e=>ok(false,e.message));
 await pg.addInitScript(({focus,ex,lib})=>{
  const d=new Date();d.setDate(d.getDate()-7);const date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  localStorage.setItem('gymapp-v1',JSON.stringify({profile:{name:'X',sex:'m',age:28,cm:165,kg:60,goal:'hip',exp:'int',days:4,focus},
   routine:{mode:'custom',lib,days:[{name:'A',ex:[{n:'Hip thrust',sets:3,lo:6,hi:10}]}]},weights:[],meas:[],comp:[],notes:{},
   sessions:[{id:'1',date,ts:date,day:'A',ex:Object.entries(ex).map(([n,k])=>({n,sets:Array.from({length:k},()=>({w:20,r:10}))}))}]}));
 },{focus,ex,lib});
 await pg.goto(`http://localhost:${srv.address().port}/`);
 await pg.click('nav button[data-t=sem]');await pg.click('button[data-wk="-1"]');
 const bars=Object.fromEntries(await pg.locator('.mbar').evaluateAll(l=>l.map(x=>[x.querySelector('span').textContent,+x.querySelector('b').textContent])));
 const tips=(await pg.locator('.tip').allTextContents()).join('\n');
 if(process.env.SHOTS)await pg.screenshot({path:`${process.env.SHOTS}/vol-${focus}.png`,fullPage:true});
 await ctx.close();return {bars,tips};
}
const leg={'Hip thrust':12,'Búlgaras':8,'Abductor':5,'Peso muerto':8,'Curl femoral':8,'Prensa':8,'Extensión de cuádriceps':8,'Aductor':3},
 lib={'Búlgaras':['c','Pierna'],'Abductor':['i','Pierna'],'Peso muerto':['c','Pierna'],'Aductor':['i','Pierna']},
 torso={'Press banca':6,'Remo en polea':6,'Press militar':9,'Press francés':3};
{const {bars,tips}=await week('pie',{...leg,...torso},lib);
 ok(bars['Glúteo']===25&&bars['Femoral']===16&&bars['Cuádriceps']===16&&bars['Pierna']===3,'reparto de pierna: '+JSON.stringify(bars));
 ok(/Mucho volumen en glúteo \(25\):/.test(tips),'no avisa solo del glúteo: '+tips);
 ok(!/Poco volumen/.test(tips),'pide más torso a un perfil de pierna: '+tips);
 ok(!/Prioridad muscular/.test(tips),'sugiere una prioridad ya elegida');}
{const {tips}=await week('eq',{...leg,...torso},lib);
 ok(/pecho \(6 de 10\)/.test(tips)&&/bíceps \(0 de 10\)/.test(tips),'equilibrado no avisa del torso: '+tips);
 ok(/Pierna y glúteo/.test(tips),'no sugiere cambiar la prioridad');}
{const {tips}=await week('bra',{'Press banca':6,'Remo en polea':6,'Press militar':6,'Sentadilla':6,'Curl femoral':6,'Press francés':3});
 ok(/Poco volumen en bíceps \(0 de 10\), tríceps \(3 de 10\):/.test(tips),'prioridad de brazos: '+tips);}
await b.close();srv.close();
console.log(process.exitCode?'Prueba con fallos':'OK: volumen por músculo');

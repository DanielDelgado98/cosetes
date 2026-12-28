// Prueba de notas, cambio de ejercicio, importar texto y copia en la nube (con un Supabase simulado).
// node tests/features.mjs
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
 if(p==='/js/config.js'){s.writeHead(200,{'content-type':'text/javascript'});return s.end("window.GYM_CLOUD={url:'https://sb.test/',key:'pk'};")}
 try{const b=await readFile(join(root,p.endsWith('/')?p+'index.html':p));s.writeHead(200,{'content-type':types[extname(p)]||'text/html'});s.end(b)}catch{s.writeHead(404);s.end()}}).listen(0);
const url=`http://localhost:${srv.address().port}/`;
let failed=false;const fail=m=>{console.error('FALLO:',m);failed=true;process.exitCode=1};
const ok=(c,m)=>{if(!c)fail(m)};

/* Supabase simulado: auth por contraseña y tabla backups con una fila por usuario */
const users=new Map(),rows=new Map();let down=false,seq=0;
async function supa(route){
 const rq=route.request(),u=new URL(rq.url()),cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
 const send=(st,j)=>route.fulfill({status:st,headers:{...cors,'content-type':'application/json'},body:JSON.stringify(j)});
 if(rq.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
 if(down)return route.abort('internetdisconnected');
 if(rq.headers().apikey!=='pk')return send(401,{message:'no apikey'});
 const body=rq.postData()?JSON.parse(rq.postData()):null;
 const sess=x=>({access_token:'tok-'+x.id,refresh_token:'ref-'+x.id,expires_in:3600,user:{id:x.id,email:x.email}});
 if(u.pathname==='/auth/v1/signup'){if(users.has(body.email))return send(422,{msg:'User already registered'});const x={id:'u'+users.size,email:body.email,pass:body.password};users.set(body.email,x);return send(200,sess(x))}
 if(u.pathname==='/auth/v1/token'){const x=users.get(body.email);if(!x||x.pass!==body.password)return send(400,{msg:'Invalid login credentials'});return send(200,sess(x))}
 const who=(rq.headers().authorization||'').replace('Bearer tok-','');
 if(u.pathname==='/rest/v1/backups'){
  if(!who)return send(401,{message:'JWT'});
  if(rq.method()==='GET'){ok(u.searchParams.get('user_id')==='eq.'+who,'lee la fila de otro usuario');const r=rows.get(who);return send(200,r?[r]:[])}
  if(rq.method()==='POST'){ok(body.user_id===who,'escribe en la fila de otro usuario');const r={user_id:who,data:body.data,updated_at:new Date(Date.now()+(++seq)).toISOString()};rows.set(who,r);return send(201,[r])}
 }
 send(404,{message:'?'});
}
const b=await chromium.launch();
async function device(){
 const ctx=await b.newContext({...devices['iPhone 13'],permissions:['clipboard-read','clipboard-write']});
 await ctx.route('https://sb.test/**',supa);
 const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
 await pg.goto(url);return pg;
}
const A=await device();
await A.fill('input[name=name]','Dani');await A.fill('input[name=age]','27');await A.fill('input[name=cm]','178');await A.fill('input[name=kg]','75');
await A.click('#pf button[type=submit]');await A.waitForSelector('text=Plan automático: 4 días');
await A.click('nav button[data-t=hoy]');await A.click('.chip[data-day="Torso A"]');
const ex0=A.locator('.ex[data-i="0"]');
// nota del ejercicio: se guarda y sigue tras recargar
await ex0.locator('[data-a=note]').click();await A.fill('#noteIn','Banco en el agujero 3');await A.click('[data-a=notesave]');
await A.reload();await A.click('nav button[data-t=hoy]').catch(()=>{});
ok((await A.locator('.ex[data-i="0"] .xnote').textContent()).includes('Banco en el agujero 3'),'la nota no se muestra tras recargar');
ok((await A.locator('.ex[data-i="0"] [data-a=note]').textContent())==='Editar nota','el botón no pasa a Editar nota');
// cambiar ejercicio: mancuernas, unilateral y mismo músculo arriba; desde hoy también en la rutina
await A.locator('.ex[data-i="0"] [data-a=swap]').click();
const grp=await A.locator('#swapSel optgroup').evaluateAll(g=>g.map(x=>x.label));ok(grp.slice(0,3).join('|')==='Con mancuernas|Unilateral (reps por lado)|Pecho','orden de grupos inesperado: '+grp.join(' | '));
await A.selectOption('#swapSel','Aperturas en polea');await A.selectOption('#swapKeep','1');await A.click('[data-a=swapok]');
ok((await A.locator('.ex[data-i="0"] h3').textContent()).includes('Aperturas en polea'),'no se cambió el ejercicio');
ok((await A.locator('.ex[data-i="0"] .pill').textContent())==='3×6–10','no mantiene el esquema del hueco');
await A.click('nav button[data-t=plan]');ok(await A.locator('text=Mi rutina: 4 días').count()>0,'el cambio permanente no creó Mi rutina');
ok(await A.locator('text=Aperturas en polea').count()>0&&await A.locator('#app >> text=Press banca').count()===0,'la rutina no refleja el cambio');
// cambio solo para hoy en otro ejercicio no toca la rutina
await A.click('nav button[data-t=hoy]');
await A.locator('.ex[data-i="1"] [data-a=swap]').click();await A.selectOption('#swapSel','Jalón al pecho').catch(()=>{});
const opts=await A.locator('#swapSel option').allTextContents();ok(!opts.includes('Aperturas en polea'),'ofrece un ejercicio que ya está hoy');
await A.selectOption('#swapSel','Dominadas');await A.click('[data-a=swapok]');
await A.click('nav button[data-t=plan]');ok(await A.locator('text=Remo con barra').count()>0,'el cambio de solo hoy modificó la rutina');
// sesión con nota
await A.click('nav button[data-t=hoy]');
const w=A.locator('.ex[data-i="0"] input[data-f=w]'),r=A.locator('.ex[data-i="0"] input[data-f=r]');
for(let j=0;j<3;j++){await w.nth(j).fill('20');await r.nth(j).fill('10')}
await A.fill('#dNote','Hombro algo cargado');await A.click('button[data-a=save]');await A.waitForSelector('text=Sesión guardada');
await A.click('nav button[data-t=prog]');await A.click('button[data-sub=hist]');
ok(await A.locator('.snote:has-text("Hombro algo cargado")').count()===1,'la nota de la sesión no sale en el historial');
// copia en la nube: crear cuenta y subir
await A.click('nav button[data-t=perfil]');
await A.fill('#clEmail','dani@example.com');await A.fill('#clPass','contraseña1');await A.click('[data-a=clup]');
await A.waitForSelector('text=Guardando en la cuenta');
let row=rows.get('u0');ok(row&&row.data.profiles[0].data.sessions.length===1,'no subió la sesión');
ok(row&&row.data.profiles[0].data.notes['Press banca']==='Banco en el agujero 3','no subió la nota');
// un cambio posterior se sube solo
await A.click('nav button[data-t=prog]');await A.click('button[data-sub=cuerpo]');await A.fill('#wIn','74.5');await A.click('#wf button');
await A.waitForTimeout(3500);row=rows.get('u0');ok(row.data.profiles[0].data.weights.some(x=>x.kg===74.5),'el pesaje no se subió solo');
// otro móvil: entra y recupera todo
const B=await device();
await B.waitForSelector('text=¿Ya tienes cuenta?');
await B.fill('#clPass','mala-clave');await B.fill('#clEmail','dani@example.com');await B.click('[data-a=clin]');
await B.waitForSelector('text=Correo o contraseña incorrectos');
await B.fill('#clEmail','dani@example.com');await B.fill('#clPass','contraseña1');await B.click('[data-a=clin]');
await B.waitForSelector('#hTitle:has-text("Dani")');
await B.click('nav button[data-t=prog]');await B.click('button[data-sub=hist]');
ok(await B.locator('.snote:has-text("Hombro algo cargado")').count()===1,'el segundo móvil no recuperó la sesión');
// conflicto: A sin conexión anota un pesaje, B añade una medida; al sincronizar se juntan los dos
down=true;
await A.click('button[data-sub=cuerpo]');await A.fill('#wIn','73');await A.click('#wf button');await A.waitForTimeout(3000);
down=false;
await B.click('button[data-sub=cuerpo]');
const mi=B.locator('#mf input').first();await mi.fill('38');await B.click('#mf button[type=submit]');await B.waitForTimeout(3500);
await A.click('nav button[data-t=perfil]');await A.click('[data-a=clsync]');await A.waitForTimeout(500);
row=rows.get('u0');const d0=row.data.profiles[0].data;
ok(d0.weights.some(x=>x.kg===73),'se perdió el pesaje hecho sin conexión');ok(d0.meas.length===1,'se perdió la medida del otro móvil');
await B.click('nav button[data-t=perfil]');await B.click('[data-a=clsync]');await B.waitForTimeout(500);
await B.click('nav button[data-t=prog]');await B.click('button[data-sub=cuerpo]');
ok((await B.locator('#app').textContent()).includes('73'),'el segundo móvil no recibió el pesaje del primero');
// en el mismo móvil sale Dani y crea cuenta otra persona: no hereda los datos de Dani
await B.click('nav button[data-t=perfil]');await B.click('[data-a=clout]');
await B.fill('#clEmail','ana@example.com');await B.fill('#clPass','contraseña2');await B.click('[data-a=clup]');
await B.waitForSelector('input[name=name]');
const ana=rows.get('u1');ok(!ana||!ana.data.profiles.some(p=>p.data.sessions.length),'los datos de Dani se subieron a la cuenta de Ana');
ok(rows.get('u0').data.profiles[0].data.sessions.length===1,'la cuenta de Dani perdió datos');
// importar pegando texto en un móvil nuevo sin cuenta
await A.click('nav button[data-t=perfil]');await A.click('[data-a=copy]');const txt=await A.evaluate(()=>navigator.clipboard.readText());
const C=await device();await C.fill('#impTxt',txt);await C.click('[data-a=imptxt]');await C.waitForSelector('#hTitle:has-text("Dani")');
for(const [n,p] of [['A',A],['B',B],['C',C]])if(p.errs.length)fail('errores en '+n+': '+p.errs.join(' | '));
await b.close();srv.close();
if(!failed)console.log('OK: notas, cambio de ejercicio, importar texto y nube');

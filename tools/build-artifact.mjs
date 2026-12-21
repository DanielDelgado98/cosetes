// Genera dist/artifact.html: la app en un único HTML para el artefacto de Claude.
// Igual que la PWA, pero guarda en la base de datos del artefacto (tools/artifact-data.js),
// sin service worker ni descarga de archivos, y con la fuente desde Google Fonts.
// Uso: node tools/build-artifact.mjs
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const root=new URL('..',import.meta.url).pathname;
const rd=f=>readFileSync(root+f,'utf8');
const rep=(s,a,b,label)=>{if(!s.includes(a))throw new Error('No encuentro el fragmento: '+label);return s.split(a).join(b)};

let js=rd('js/app.js');
const A='/* ---------- datos (localStorage) ---------- */',B='/* ---------- lógica ---------- */';
const i=js.indexOf(A),j=js.indexOf(B);if(i<0||j<i)throw new Error('No encuentro el bloque de datos');
js=js.slice(0,i)+rd('tools/artifact-data.js')+js.slice(j);
js=rep(js,`if(!ready){$('#nav').hidden=true;app.innerHTML='<div class="card"><p>Cargando…</p></div>';return}`,
 `if(!ready){$('#nav').hidden=true;app.innerHTML=loadErr?\`<div class="card"><p class="tip warn">\${esc(loadErr)}</p><button class="btn" data-a="retry">Reintentar</button></div>\`:'<div class="card"><p>Cargando…</p></div>';return}`,'carga');
js=rep(js,`f.text().then(txt=>{const msg=importJSON(txt);`,`f.text().then(async txt=>{const msg=await importJSON(txt);`,'importar');
js=rep(js,`JSON.stringify(exportAll(),null,1)`,`JSON.stringify(await exportAll(),null,1)`,'copiar');
js=rep(js,`<button class="btn" data-a="export">Exportar copia (.json)</button><button class="btn ghost" data-a="copy">Copiar como texto</button>`,`<button class="btn" data-a="copy">Copiar copia de seguridad</button>`,'botones');
js=rep(js,`Se guardan solo en este dispositivo, dentro de la app. No hay servidor ni cuenta: si borras los datos del navegador o desinstalas la app, se pierden. Exporta una copia de vez en cuando.`,
 `\${mode==='db'?'Se guardan en tu cuenta de Claude, dentro de este artefacto, y los ves desde cualquier dispositivo con tu cuenta. No se comparten con la app de GitHub, que guarda en el móvil.':'Ahora mismo se guardan solo en este navegador porque la base de datos del artefacto no responde.'}`,'texto datos');
js=rep(js,`location.origin+location.pathname+'#r='`,`'https://danieldelgado98.github.io/cosetes/#r='`,'enlace');
js=rep(js,`if(navigator.share){`,`if(false){`,'share');
js=rep(js,`if(a==='export'){download();ioMsg='Copia descargada.';render()}`,'','exportar');
js=js.replace(/\naddEventListener\('storage'[^\n]*\n/,'\n');
if(/readData\(|loadProfiles\(|download\(\)/.test(js))throw new Error('Quedan llamadas al almacenamiento local de la PWA');

let css=rd('css/app.css').replace(/@font-face\{[^}]*\}/,'');
const html=`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gym tracker</title>
<meta name="claude:search" content="Aplicación para registrar entrenamientos de gimnasio: series, pesos y repeticiones, récords, peso corporal, medidas y escaneos corporales. Genera un plan semanal según objetivo o permite crear una rutina propia, con temporizador de descanso, calculadora de discos con dibujo de la barra, series de calentamiento y resumen semanal. Diseño sobrio en grafito y tiza con tipografía condensada; parecido a Strong o Hevy. Admite varios perfiles.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>
${rd('index.html').match(/<header>[\s\S]*<\/nav>/)[0]}
<script>
{
${js}
}
</script>
</body>
</html>
`;
mkdirSync(root+'dist',{recursive:true});
writeFileSync(root+'dist/artifact.html',html);
console.log('dist/artifact.html',html.length,'bytes');

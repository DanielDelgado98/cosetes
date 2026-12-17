# Gym Tracker

App web instalable (PWA) para registrar entrenamientos de gimnasio: series, pesos y repeticiones, récords personales, peso corporal, medidas y composición corporal. Genera un plan semanal según tu objetivo o te deja crear tu propia rutina, con temporizador de descanso, resumen semanal de series por músculo y sugerencias de cuándo subir peso (doble progresión). Admite hasta 4 perfiles independientes.

En la pantalla de entrenar muestra lo que hiciste la última vez en cada serie, los discos que hay que poner por lado (según la barra y los discos que configures en Perfil) y series de calentamiento automáticas para los ejercicios básicos. Las rutinas se comparten con un enlace que lleva la rutina dentro, sin servidor.

Sin dependencias ni paso de compilación: HTML, CSS y JavaScript.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura de la página, cabecera, temporizador y barra de navegación |
| `css/app.css` | Estilos (tema claro/oscuro automático) |
| `js/app.js` | Toda la lógica: datos, plan, sugerencias, récords, vistas y eventos |
| `sw.js` | Service worker: la app funciona sin conexión |
| `manifest.webmanifest`, `icons/` | Instalación en la pantalla de inicio |
| `fonts/` | Fuente Archivo (SIL Open Font License) alojada localmente |
| `tests/smoke.mjs` | Prueba de extremo a extremo con Playwright |

## Datos

Todo se guarda en `localStorage` del dispositivo. No hay servidor ni cuenta, así que:

- Los datos no se sincronizan entre dispositivos.
- Si borras los datos del navegador, se pierden. Usa **Perfil → Exportar copia** de vez en cuando.
- **Perfil → Importar copia** acepta el archivo exportado o el JSON de un perfil copiado con «Copiar todo como JSON» en la versión anterior (artefacto de Claude), para migrar tus entrenos.

## Probar en local

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

Prueba automática (necesita Playwright con Chromium):

```bash
node tests/smoke.mjs
```

## Publicar

El workflow `.github/workflows/pages.yml` ejecuta la prueba y publica la app en GitHub Pages en cada push a `main`. Antes hay que activarlo una vez en **Settings → Pages → Source: GitHub Actions**.

## Instalar en el móvil

- **iPhone (Safari):** abre la URL → Compartir → «Añadir a pantalla de inicio».
- **Android (Chrome):** abre la URL → menú → «Instalar aplicación».

Al publicar cambios, sube `VERSION` en `sw.js` para que los móviles descarguen la versión nueva.

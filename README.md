# Gym Tracker

App web instalable (PWA) para registrar entrenamientos de gimnasio: series, pesos y repeticiones, récords personales, peso corporal, medidas y composición corporal. Genera un plan semanal según tu objetivo o te deja crear tu propia rutina, con temporizador de descanso, resumen semanal de series por músculo y sugerencias de cuándo subir peso (doble progresión). Admite hasta 4 perfiles independientes.

En la pantalla de entrenar muestra lo que hiciste la última vez en cada serie, los discos que hay que poner por lado (según la barra y los discos que configures en Perfil) y series de calentamiento automáticas para los ejercicios básicos. Cada ejercicio puede llevar una nota que se guarda y se vuelve a mostrar la próxima vez, y se puede cambiar por otro (solo hoy o también en la rutina). Las rutinas se comparten con un enlace que lleva la rutina dentro, sin servidor.

Trae unos 130 ejercicios, con un buscador que no distingue acentos y entiende otros nombres (por ejemplo «smith» para el multipower). El peso se apunta según el material: con barra libre cuenta la barra; en el multipower o una máquina de discos, solo los discos; con mancuernas, el peso de cada una; en máquinas y poleas, la carga que marcan.

Sin dependencias ni paso de compilación: HTML, CSS y JavaScript. La copia en la nube usa Supabase directamente por HTTP, sin librería.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura de la página, cabecera, temporizador y barra de navegación |
| `css/app.css` | Estilos (tema claro/oscuro automático) |
| `css/glass.css` | Capa de vidrio sobre los estilos base (barra flotante, cabecera, temporizador, tarjetas esmeriladas) |
| `js/app.js` | Toda la lógica: datos, copia en la nube, plan, sugerencias, récords, vistas y eventos |
| `js/config.js` | URL y clave pública de Supabase (vacío = sin nube) |
| `supabase/schema.sql` | Tabla y reglas de seguridad para la copia en la nube |
| `artifact/index.html` | Página que sustituye al antiguo artefacto de Claude: lee sus datos y los copia para pegarlos en la app |
| `sw.js` | Service worker: la app funciona sin conexión |
| `manifest.webmanifest`, `icons/` | Instalación en la pantalla de inicio |
| `fonts/` | Fuente Archivo (SIL Open Font License) alojada localmente |
| `tests/smoke.mjs` | Prueba de extremo a extremo con Playwright |
| `tests/features.mjs` | Notas, cambio de ejercicio, importar texto y sincronización con un Supabase simulado |
| `tests/cardio.mjs` | Cardio en minutos y km, escaladora por bloques con nivel, circuito de abdomen que solo se marca y abdominales sin peso |
| `tests/equip.mjs` | Equivalentes con mancuernas y modo unilateral |
| `tests/draft.mjs` | El entreno a medias no se pierde ni cambia de fecha |
| `tests/library.mjs` | Buscador de ejercicios y peso según el material (barra libre, multipower, mancuernas) |

## Datos

La app guarda siempre en el móvil (`localStorage`) y funciona sin conexión. Además:

- **Copia en la nube (opcional)**: si `js/config.js` tiene un proyecto de Supabase, en **Perfil → Copia en la nube** se crea una cuenta con correo y contraseña. Cada cambio se sube a los pocos segundos; en otro móvil basta con entrar con la misma cuenta. Si dos móviles cambian datos a la vez, se juntan los registros de ambos (un registro borrado en uno puede reaparecer si el otro lo tenía).
- **Copia manual**: **Perfil → Exportar copia** o **Copiar copia de seguridad**, e **Importar copia** (archivo o texto pegado). Si no hay nube y hace más de 14 días de la última copia, la app lo recuerda en Entrenar.

### Activar la copia en la nube (una vez, unos 10 minutos)

1. Crea una cuenta gratuita en supabase.com y un proyecto nuevo.
2. En **SQL Editor → New query**, pega `supabase/schema.sql` y pulsa **Run**.
3. En **Authentication → Sign In / Providers → Email**, desactiva **Confirm email** si no quieres que cada cuenta nueva tenga que confirmar por correo (el correo gratuito de Supabase tiene un límite bajo de envíos por hora).
4. En **Project Settings → API** copia la **Project URL** y la clave pública (**anon** o **publishable**) en `js/config.js`. La clave pública puede estar en el repositorio: los datos los protegen las reglas de seguridad del paso 2. Nunca pongas la clave `service_role` o `secret`.
5. Haz push a `main`.

## Probar en local

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

Prueba automática (necesita Playwright con Chromium):

```bash
node tests/smoke.mjs
node tests/features.mjs
node tests/cardio.mjs
node tests/equip.mjs
node tests/draft.mjs
node tests/library.mjs
```

## Publicar

El workflow `.github/workflows/pages.yml` ejecuta la prueba y publica la app en GitHub Pages en cada push a `main`. Antes hay que activarlo una vez en **Settings → Pages → Source: GitHub Actions**.

## Instalar en el móvil

- **iPhone (Safari):** abre la URL → Compartir → «Añadir a pantalla de inicio».
- **Android (Chrome):** abre la URL → menú → «Instalar aplicación».

Al publicar cambios, sube `VERSION` en `sw.js` para que los móviles descarguen la versión nueva.

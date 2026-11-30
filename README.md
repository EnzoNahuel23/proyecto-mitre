# Mundo Digital de Sala Azul

Proyecto interactivo para la feria del **Colegio Bartolomé Mitre**, pensado para que los chicos de 4 y 5 años exploren los contenidos trabajados durante el año.

**Docente a cargo:** Enzo Nahuel Carnero

**Repositorio:** https://github.com/EnzoNahuel23/proyecto-mitre

## ¿Qué incluye?

- 🗺️ **Mapa de la aventura** con 4 estaciones y botones gigantes «¡JUGAR!».
- 🔊 **Guía por voz** con Web Speech API: un robot lee títulos y consignas.
- 🖥️ **¿Dónde va cada parte?**: reconocimiento de monitor, teclado, mouse y gabinete.
- 🖱️ **Atrapa estrellas y teclas mágicas**: motricidad con clics y notas musicales (Web Audio API).
- 🎨 **Mini Paint de puntillismo**: canvas con 6 colores, dos tamaños de punto y plantillas.
- 🤖 **El camino del robot**: cada flecha mueve al robot de a un paso, con 3 niveles crecientes (más obstáculos y una grilla 5x5 final).
- 🛂 **Pasaporte de Visitante**: avatar con DiceBear API, medallas y confeti con `canvas-confetti`.
- 📘 **Síntesis Anual de Computación**: los 4 pilares de la propuesta de Sala Azul, con lectura por voz.
- 📸 **Galería de clases**: 19 fotos optimizadas, visor ampliado con navegación táctil y por teclado.
- 🔄 **Reiniciar partida** para pasar rápido de un visitante al siguiente.

## Galería de clases

Las fotos de la sección **Nuestros momentos en Sala Azul** fueron revisadas una por una para descartar imágenes con rostros visibles antes de incorporarlas al sitio. Se publican como WebP optimizado en `public/galeria/` y se listan en `src/data/galeria.js`.

Para agregar o cambiar una foto:

1. Optimizala a WebP (máximo 1600 px del lado más largo) y guardá una miniatura de 640 px.
2. Copiá ambos archivos a `public/galeria/`.
3. Agregá la entrada correspondiente en `src/data/galeria.js`.

La galería sigue siendo completamente estática: no necesita backend ni servicios externos.

## Estructura

```text
src/
├── components/
│   ├── Galeria.jsx            # Galería de fotos y visor ampliado
│   ├── GameShell.jsx          # Marco común de los juegos
│   ├── Header.jsx             # Barra superior y pie institucional
│   ├── SintesisAnual.jsx      # Pilares de la propuesta con voz
│   ├── VisitorPassport.jsx    # Credencial con DiceBear + confeti
│   └── VoiceGuide.jsx         # Robot parlante (Web Speech API)
├── data/
│   ├── ejesContenidos.js      # Textos pedagógicos breves por eje
│   ├── galeria.js             # Listado y metadatos de las fotos
│   └── sintesisAnual.js       # Síntesis anual y sus 4 pilares
├── games/
│   ├── HardwareGame.jsx
│   ├── MouseKeyboardGame.jsx
│   ├── PointillismCanvas.jsx
│   └── RobotLogicGame.jsx
├── utils/
│   └── speech.js              # Helper de voz en español
├── App.jsx                    # Navegación entre mapa, juegos, galería y pasaporte
├── index.css                  # Sistema visual completo
└── main.jsx

public/
├── galeria/                   # Fotos WebP optimizadas y miniaturas
└── robots.txt
```

## Puesta en marcha

En PowerShell puede estar deshabilitada la ejecución de scripts, por eso se usa `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Para generar la versión de producción:

```powershell
npm.cmd run build
```

## Subir a GitHub y deployar en Netlify

El proyecto es una app estática: no tiene backend, base de datos ni claves secretas. `.gitignore` ya excluye `node_modules` y `dist`.

Desde la carpeta del proyecto:

```powershell
git init
git add .
git commit -m "Mundo Digital de Sala Azul"
git branch -M main
git remote add origin https://github.com/EnzoNahuel23/proyecto-mitre.git
git push -u origin main
```

En Netlify:

1. **Add new site → Import an existing project** y elegí el repositorio de GitHub.
2. Netlify detecta Vite solo. Si querés confirmarlo: **Build command** `npm run build` y **Publish directory** `dist`. Ya están en `netlify.toml`.
3. **Deploy site**. Netlify entrega el sitio por HTTPS.

### ¿Se pierde alguna funcionalidad?

No. Todo corre en el navegador:

- 🔊 La voz usa **Web Speech API**; no necesita servidor. Netlify da HTTPS, que es lo recomendable para que funcione. Conviene usar Chrome o Edge; si el navegador no la soporta, el botón queda desactivado.
- 🖱️ La música usa **Web Audio API** y suena después de tocar una tecla (lo pide el navegador).
- 🎨 El puntillismo y el confeti son canvas; `canvas-confetti` viene incluido en el bundle.
- 🛂 Los avatares de **DiceBear** son una API pública, sin token. Requieren internet; si fallan, el diploma muestra un emoji de respaldo.
- 🏅 Las medallas viven en la memoria de la página. Se reinician al recargar o con **Reiniciar partida**; eso es igual en local y en Netlify.

## Modo feria

- La voz necesita un navegador con Web Speech API (Chrome o Edge funcionan bien) y el volumen del equipo activado.
- Los botones están pensados para pantallas táctiles y proyectores: son grandes y tienen alto contraste.
- El botón **Reiniciar partida** borra medallas y credencial para el próximo visitante.
- `prefers-reduced-motion` desactiva animaciones automáticamente.

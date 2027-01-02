# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del repositorio

Sitio web de **Boutique Zepeda** (tienda de ropa en Mineral de Angangueo, Michoacán). **[`docs/ESTADO.md`](docs/ESTADO.md) es el fichero de monitoreo: fotografía actual, acuerdos vigentes, tareas recurrentes y pendientes. Léelo antes de cualquier cambio y actualízalo al terminar.** Los avances y pendientes van ahí, no en este archivo, y sin historial de arreglos concluidos.

- Stack: **HTML/CSS/JS puro, sin build ni dependencias**. Las 5 páginas existen: `index.html` (HOME), `catalogos.html`, `acerca.html`, `servicios.html` y `contacto.html`. `reyes.html` es la página de la campaña prueba Reyes 2027 (una simulación), temporal y fuera del menú.
- Despliegue: **Vercel** (plan gratuito) en https://boutique-zepeda.vercel.app/, preset "Other" sin build; cada push a `main` se publica. `vercel.json` activa `cleanUrls` y `.vercelignore` excluye la documentación y `scripts/`.
- **No crear una carpeta `public/`**: con el preset "Other", Vercel la toma como directorio de salida y dejaría de publicar el resto del sitio. Los recursos van en las carpetas por página (`HOME/`, `CATALOGOS/`…).
- Metadatos para compartir (Open Graph y Twitter) en el `<head>` con URLs absolutas al dominio de Vercel. La imagen es `HOME/miniatura.jpg` (JPG, porque WhatsApp y Facebook no siempre aceptan WebP).
- Remoto: https://github.com/magic-town/boutique-zepeda-site
- Idioma del sitio, del contenido y de la documentación: español.

## Comandos

```bash
python3 -m http.server 8000          # previsualizar en http://localhost:8000/ (las rutas son absolutas: hay que servir la raíz)
node scripts/check.mjs [-v]          # pruebas en Chrome sin ventana vía CDP de todas las páginas construidas (consola, 404, menú, redes, encabezado + las propias de cada página)
node scripts/check.mjs --reduced     # las mismas pruebas con prefers-reduced-motion
```

`scripts/check.mjs` necesita Google Chrome y Node 22 o superior, con el servidor ya corriendo. Sin argumentos prueba las 5 páginas y `/reyes` (el servidor de Python no aplica `cleanUrls`, así que localmente las páginas llevan `.html`); con una URL, solo esa. Cada página nueva agrega su función de pruebas y su entrada en `pages` y `suites`. Las pruebas de Contacto sustituyen `fetch`: nunca envían nada a FormSubmit.

## Flujo de trabajo acordado

- **Proponer un plan antes de escribir código**, alineado con `INIT.md`.
- `PRODUCT.md` (objetivos, páginas, datos de la tienda) y `DESIGN.md` (paleta, tipografía, componentes, movimiento) son la fuente de verdad del producto y del diseño; `INIT.md` es la especificación original.

## Quién manda en el diseño

De mayor a menor jerarquía (decisión del usuario, 2026-12-25):

1. La instrucción directa del usuario.
2. `PRODUCT.md`: qué ofrece el sitio, a quién y con qué datos.
3. `DESIGN.md`: cómo se ve (dirección, paleta, tipografía, componentes).
4. `unslop-anything`: revisor principal (diseño genérico, usabilidad, accesibilidad).
5. `unslop`: apoyo al componer secciones nuevas.

`impeccable` y `/design` no se usan en este proyecto. Si una skill contradice a `DESIGN.md`, se le propone al usuario; si acepta, primero cambia `DESIGN.md` y después el código. `INIT.md` queda como referencia histórica y fuente de los textos literales. Las skills no están en el repositorio: `unslop-anything` se instala con `npx -y unslop-anything --agent claude --project`; `unslop` se declara en `.claude/settings.json`.

## Arquitectura

- `css/styles.css` y `js/main.js` son compartidos por todas las páginas. Los tokens están en `:root` y deben coincidir con `DESIGN.md`.
- No hay sistema de plantillas: el `<head>`, el encabezado, el menú y el bloque de redes de `index.html` se **copian** en cada página nueva. Un cambio en esos bloques se replica en todos los `.html`. La imagen de encabezado de cada página va en la variable `--header-bg` del atributo `style` de `<header>`.
- `js/main.js` marca el enlace activo comparando `location.pathname` normalizado con el `href` del menú. Por eso los enlaces usan rutas limpias (`/catalogos`, `/acerca`, `/servicios`, `/contacto`) y los archivos deben llamarse `catalogos.html`, `acerca.html`, `servicios.html` y `contacto.html`.
- Las tarjetas de Catálogos se generan desde `CATALOGOS/catalogos.json` con `renderCatalogs()` en `main.js`: el enlace de descarga es `descargas + pdf`, y sin ambos el botón queda en "Próximamente". `temporada` es la subcategoría: se agrupan en el orden de `data-temporadas` de cada sección de `catalogos.html` (las no declaradas van al final; vacía = sin subtítulo y al inicio). El JSON lo actualiza `fase_3/publicar.py` del repositorio `books-label`; `pdf` incluye la etiqueta del release (`oi-2026/pakar-bota.pdf`).
- El formulario de Contacto se envía con `setupContactForm()` a FormSubmit (`action` y `data-ajax` en `contacto.html`). Es **provisional**: falta formalizar un endpoint seguro (ver `docs/ESTADO.md`).
- La clase `js` se agrega a `<html>` con un script en línea en el `<head>`; las animaciones `.reveal` solo ocultan el contenido si esa clase existe.
- Toda animación debe respetar `prefers-reduced-motion`: lo cubren el bloque al final de `styles.css` y `applyVideoMotion` y `startTypewriter` en `main.js`.

## Estructura del sitio

Sitio multipágina (un documento HTML por sección) con el mismo menú superior en todas las páginas: HOME, Catálogos, Acerca de nosotros, Servicios, Contacto. El elemento de menú activo lleva un efecto dinámico (subrayado que avanza o resaltado).

Las carpetas de recursos corresponden a cada página:

| Carpeta | Página | Uso |
|---|---|---|
| `HOME/1_SECCION/` | HOME | `encabezado.webp` (fondo del header), `logo_ocean.webp` (logo, a la izquierda), `hero.mp4` (hero en loop) y `hero-poster.webp` (su primer fotograma) |
| `HOME/2_SECCION/` | HOME | `portada.mp4` y `portada-poster.webp`: video en loop del recuadro izquierdo (más ancho) junto al título "Boutique Zepeda / Angangueo, Michoacán" |
| `HOME/3_SECCION/` | HOME | Logos de marcas para la marquesina (de derecha a izquierda) |
| `CATALOGOS/` | Catálogos | `encabezado.webp`, `catalogos.json` (lista de catálogos) y `PORTADAS/<Proveedor>/*.webp`, agrupadas por proveedor: Price Shoes, Pakar, Cklass. Logos de proveedor en `public/` (esta sí puede llamarse así: la restricción de Vercel es solo para la raíz) |
| `ABOUT_US/` | Acerca de nosotros | `encabezado.webp`, `tio.webp`, `simon.webp` y `palacio.webp` (galería de Angangueo), `cine_palacio.webp` (sección "Familia Zepeda - Cine Palacio y Centro Social") |
| `fuentes/` | Todas | Montserrat, Cormorant Garamond (normal e itálica) y Great Vibes en WOFF2, con sus licencias OFL. No volver a enlazar Google Fonts |
| `SERVICES/` | Servicios | `encabezado.webp` (hoy, la misma imagen que HOME), `ocampo.webp` y `san_jose.webp` (zona de entrega; la foto de Angangueo es `ABOUT_US/tio.webp`) |
| `REYES/` | Reyes (campaña) | Fotos de producto con fondo transparente (540×720) y `miniatura.jpg` para compartir |

Contacto no tiene imagen de encabezado: `--header-bg` es un degradado de la paleta.

`INIT.md` tiene errores de escritura en algunas rutas (`CATALGOS/` → `CATALOGOS/`, `SERVICES/encabezdo.webp` → `SERVICES/encabezado.webp`); las rutas de esta tabla son las reales.

## Restricciones transversales

- **Imágenes en `.webp`**: toda imagen nueva se convierte a WebP, sin metadatos y al tamaño de uso (`cwebp -q 80 -resize … -metadata none`). Se comprueba el resultado y se elimina el original. Única excepción: las miniaturas para compartir (`HOME/miniatura.jpg`, `REYES/miniatura.jpg`), porque WhatsApp y Facebook no siempre aceptan WebP.
- **Botones de redes sociales en todas las páginas**: iconos redondos, en vertical, pegados a la barra de desplazamiento.
  - WhatsApp: `https://wa.me/527152535823` (lada de México: 52; `INIT.md` conserva el número anterior)
  - Facebook: https://www.facebook.com/boutiquezepeda17
  - Instagram: https://www.instagram.com/boutiquezepeda17/
- **Pie de página solo en HOME** (ninguna otra página lo lleva). Datos: Nacional 14, col. Centro, Mineral de Angangueo, 61410 · WhatsApp 7152535823 · boutiquezepeda@gmail.com.
- **Formulario de Contacto** con longitudes máximas: Nombre 38, email 60 (decisión del usuario; `INIT.md` dice 20), WhatsApp 12 (opcional), Comentarios 80, más la nota de privacidad de `INIT.md`.
- **Videos de campaña fuera del repo**: se producen en `/home/gabriel/boutique-zepeda/marketing-motion`. Aquí solo va la página a la que llevan. Las reglas de los videos están en el `CLAUDE.md` de ese repositorio; los objetivos, en `docs/ALCANCE-DIGITAL.md`.
- **Catálogos PDF fuera del repo**: hay unos 40 catálogos por temporada, 2 temporadas al año, de 10 a 320 MiB cada uno. No hacer commit de los PDF (GitHub rechaza archivos de más de 100 MiB y Vercel no está pensado para servirlos). Se hospedan en GitHub Releases de un repositorio aparte (`magic-town/bz-catalogos`, público: nunca subir ahí originales ni listas de precios del proveedor), y cada portada enlaza a la descarga de su catálogo mediante `catalogos.json`.
- Los textos fijos (slogans del hero, bienvenida, historia del Cine Palacio) están literales en `INIT.md`; usar esos textos sin reescribirlos, salvo donde `INIT.md` pide redactar (Angangueo, Servicios).

# DESIGN.md: sistema de diseño de Boutique Zepeda

Fuente de verdad del diseño. Los tokens viven en `:root` de `css/styles.css`; si cambias algo aquí, cámbialo también allá.

## Concepto

Elegancia serena con raíces locales. La paleta sale del logo (un círculo **azul petróleo** con borde **dorado**) y de la **mariposa monarca**, símbolo de la Reserva de la Biosfera en Angangueo. Fondo marfil cálido, mucho aire entre secciones, esquinas suaves y filetes dorados finos.

## Paleta

| Token | Valor | Uso |
|---|---|---|
| `--teal-900` | `#0E3A42` | Footer, capa del encabezado, texto fuerte |
| `--teal-700` | `#1D5963` | Color de marca: títulos |
| `--teal-400` | `#459FA1` | Hover y detalles |
| `--gold` | `#C9A24B` | Subrayado del menú, filetes, bordes, etiquetas |
| `--gold-soft` | `#E4CF94` | Texto dorado sobre fondos oscuros, enlace activo |
| `--monarch` | `#F2A603` | Acento puntual (cursor del texto dinámico, degradado del subrayado) |
| `--ivory` | `#FAF6EF` | Fondo de página |
| `--ink` | `#1E2424` | Texto corrido |

Los botones de redes usan los colores oficiales de cada red (WhatsApp `#25D366`, Facebook `#1877F2` y el degradado de Instagram).

## Tipografía (Google Fonts)

| Rol | Fuente | Dónde |
|---|---|---|
| Script de marca | **Great Vibes** | "Boutique Zepeda" (segundo hero y footer) |
| Serif display | **Cormorant Garamond** (400–600, itálica) | Títulos, slogans, subtítulo "Angangueo, Michoacán" (en versalitas con tracking amplio) |
| Sans | **Montserrat** (400–600) | Menú (mayúsculas, tracking .16em), texto corrido, etiquetas |

## Componentes compartidos (van en todas las páginas)

Copiar el bloque HTML de `index.html` tal cual. Están marcados con comentarios.

- **Encabezado** (`.site-header`): fijo (`position: fixed`), con su alto reservado en `body` (`padding-top: var(--header-h)`), con la imagen de fondo de cada página en la variable `--header-bg` (atributo `style`) y una capa azul petróleo en degradado: más clara a la izquierda, sobre la fachada, y más oscura a la derecha, donde va el menú. Logo de 84 px que se reduce a 54 px al hacer scroll (clase `is-scrolled`). No usar `sticky`: el header ocuparía espacio en el flujo y, al compactarse, movería el scroll y entraría en un bucle de compactar/expandir (temblor).
- **Menú** (`.site-nav`): un subrayado dorado→monarca que avanza de izquierda a derecha (`scaleX`) al pasar el cursor o con el foco. El enlace activo lo calcula `js/main.js` comparando la ruta (`aria-current="page"`). En pantallas de 860 px o menos se usa un botón hamburguesa con un panel desplegable que se cierra con Escape.
- **Redes** (`.social-rail`): 3 botones redondos en columna, `position: fixed`, pegados al borde derecho y centrados verticalmente.
- **Footer** (`.site-footer`): **solo en HOME**.

## Componentes de Catálogos

- **Introducción**: título de página (`.page-title`, serif 600 en petróleo) con la línea dorada (`.page-title__rule`) y una línea en itálica.
- **Panel de catálogos** (`.catalogs-panel`): un solo recuadro `--teal-900` con borde dorado y una columna por proveedor, separadas por filetes dorados tenues. Proveedor en serif `--gold-soft` (texto, no logo: el logo ya encabeza su sección); temporadas en Montserrat marfil, con filas de 44 px y el número de catálogos junto al nombre. Usa el subrayado animado del menú. En 860 px o menos, una columna; el número no se alinea a la derecha para que no lo tapen las redes.
- **Grupo por proveedor** (`.catalog-group`): el título es el logo del proveedor (`CATALOGOS/public/*.webp`, 150 a 200 px de ancho, con `alt`), seguido de una línea dorada que se desvanece hacia la derecha.
- **Subcategoría por temporada** (`.catalog-subgroup`): subtítulo serif en petróleo y su propia grilla. Sin temporada no hay subtítulo y va al inicio del grupo. La grilla es `auto-fill, minmax(230px, 1fr)`: 4 columnas en escritorio y 2 fijas en 600 px o menos.
- **Tarjeta de catálogo** (`.catalog-card`): fondo blanco, borde dorado tenue, radio de 18 px y `--shadow`. Portada en un recuadro 3:4 con `object-fit: contain` sobre un degradado petróleo muy claro, para no recortar portadas de proporciones distintas. Debajo, la categoría (serif) y el botón; la temporada la dice el subtítulo. Se eleva al pasar el cursor (solo con `hover`) y aparece con `.reveal`.
- **Botón** (`.btn`): píldora dorada con texto petróleo en mayúsculas. `.is-disabled` ("Próximamente"): transparente, con borde punteado y texto atenuado.

## Componentes de Acerca, Servicios y Contacto

- **Introducción** (`.page-intro`, `.page-intro__lead`) y **título de sección** (`.section-title`): comparten estilos con los de Catálogos.
- **Galería** (`.gallery`): una imagen grande y dos apiladas, con pie en itálica sobre un degradado petróleo. Una columna en 860 px o menos.
- **Familia Zepeda** (`.family__grid`): imagen vertical 4:5 alineada arriba, para conservar la marquesina del cine, junto al texto. En móvil, la imagen va primero.
- **Tarjeta de servicio** (`.service-card`): fondo blanco, borde dorado tenue e icono SVG de línea en un círculo petróleo.
- **Tarjeta de contacto** (`.contact-card`): fondo `--teal-900`, etiqueta dorada y filete dorado inferior.
- **Formulario** (`.contact-form__card`, `.field`): etiquetas siempre visibles, campos marfil y texto de 16 px para que iOS no haga zoom. El estado (`.contact-form__status`) usa `.is-ok` (petróleo) o `.is-error` (`#A3271F`).
- **Encabezado de Contacto**: sin imagen; `--header-bg` es un degradado `--teal-400` → `--teal-700` → `--teal-900`.
- En 600 px o menos, el texto largo deja 2 rem a la derecha para no quedar debajo de los botones de redes.

## Movimiento

- Curva de animación: `--ease: cubic-bezier(.22, .61, .36, 1)`.
- Aparición al entrar en pantalla: clase `.reveal` → `.is-visible` (IntersectionObserver, umbral 0.3), con desenfoque y opacidad que se resuelven. Para bloques sencillos, `.fade-up.reveal` (opacidad y 16 px de subida).
- Videos: `autoplay muted loop playsinline`, con un poster `.webp` del primer fotograma.
- Marquesina: velocidad constante de 38 px/s (`MARQUEE_SPEED` en `main.js`); `setupMarquee` clona logos hasta cubrir el ancho de la ventana más una vuelta, para que no quede hueco en pantallas anchas. Se pausa al pasar el ratón solo en dispositivos con `hover`.
- **`prefers-reduced-motion`**: videos en pausa con su poster, texto dinámico fijo, marquesina detenida y sin desenfoques. Es obligatorio en cualquier animación nueva.

## Medidas

- Contenedor: 1180 px máximo, con margen lateral `clamp(1.25rem, 4vw, 2.5rem)`.
- Radio: 18 px en tarjetas y videos; 16 px en los logos de la marquesina.
- Sombra: `--shadow` (azul petróleo difuso).

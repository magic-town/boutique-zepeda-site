# DESIGN.md: sistema de diseño de Boutique Zepeda

Fuente de verdad del diseño. Los tokens viven en `:root` de `css/styles.css`; si cambias algo aquí, cámbialo también allá.

## Concepto

Elegancia serena con raíces locales. La paleta sale del logo (un círculo **azul petróleo** con borde **dorado**) y de la **mariposa monarca**, símbolo de la Reserva de la Biosfera en Angangueo. Fondo marfil cálido, mucho aire entre secciones, esquinas suaves y filetes dorados finos.

## Dirección

La moda, el estilo y la clase son lo prioritario. Lo cultural acompaña y nunca compite con la ropa: cada referencia tiene su lugar y no aparecen todas en todas partes.

- **Cantera y teja**: en proporciones, esquinas sobrias (8 px) y separadores. El borde de teja (`.teja`) aparece solo en el pie de HOME y en la zona de entrega. Sin texturas de piedra falsas.
- **Minería**: el dorado como veta, en líneas finas y sólidas, solo donde separa o guía.
- **Monarca**: las venas del ala, en línea dorada muy tenue, son el único motivo gráfico (`.town__wing`): junto al título en escritorio y como adorno centrado en 860 px o menos. El naranja `--monarch` es solo acento.
- **Cine mexicano**: solo en la sección Cine Palacio de Acerca.
- **Fondos**: alternan marfil y petróleo para dar ritmo.
- **Se evita**: tarjetas iguales de icono, título y texto; sombras y degradados decorativos; elevación al pasar el cursor; etiquetas diminutas en mayúsculas; que todo aparezca al bajar.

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

**Colores de proveedor.** Los proveedores son la pieza central del servicio, así que el panel de Catálogos usa el color del logo de cada uno. Se declaran en `.catalogs-panel`, no en `:root`, y no se usan en ningún otro lugar del sitio:

| Token | Valor | Texto encima |
|---|---|---|
| `--dealer-price` | `#0A4DA8` | `--ivory` |
| `--dealer-pakar` | `#FFD400` | `--teal-900` |
| `--dealer-cklass` | `#B80F1E` | `--ivory` |

## Tipografía

Alojada en `fuentes/` (WOFF2, caracteres latinos, licencia OFL incluida) y declarada con `@font-face` en `css/styles.css`. No se cargan tipografías de terceros: retrasaban la página.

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
- **Botón** (`.btn`): dorado con texto petróleo, 14 px, mayúscula inicial, 44 px de alto como mínimo y esquinas de 6 px. `.is-disabled` ("Próximamente"): transparente, con borde punteado y texto atenuado.
- **Panel** (`.contact-panel`): recuadro `--teal-900` con borde dorado y grupos separados por filetes. Título del grupo en serif `--gold-soft`; enlaces de 44 px de alto. El de Catálogos (`.catalogs-panel`) tiene su propio color; ver abajo.
- **Área táctil**: 44 px en botones, enlaces de contacto y redes. En celular el círculo de las redes mide 38 px y su área se amplía con `::after`.

## Componentes de Catálogos

- **Introducción**: título de página (`.page-title`, serif 600 en petróleo) con la línea dorada (`.page-title__rule`) y una línea en itálica.
- **Panel de catálogos** (`.catalogs-panel`): un solo recuadro con borde dorado y una columna por proveedor. Arriba, el logo centrado sobre una franja `--teal-900` que cierra con un filete dorado: une las tres columnas, y los tres logos destacan sobre ella (en marfil se confundía con la página); abajo, las subcategorías en Montserrat sobre el color del proveedor (ver Colores de proveedor en Paleta), con filas de 44 px y el número de catálogos junto al nombre. En la lista, número, subrayado animado y foco usan el color de texto de su columna, porque el dorado no se distingue sobre el amarillo. En 860 px o menos, una columna; el número no se alinea a la derecha para que no lo tapen las redes. Los logos del panel son `CATALOGOS/public/*-panel.webp`: los del encabezado, sin margen transparente y al tamaño de uso.
- **Grupo por proveedor** (`.catalog-group`): el título es el logo del proveedor (`CATALOGOS/public/*.webp`, 150 a 200 px de ancho, con `alt`), seguido de una línea dorada que se desvanece hacia la derecha.
- **Subcategoría por temporada** (`.catalog-subgroup`): subtítulo serif en petróleo y su propia grilla. Sin temporada no hay subtítulo y va al inicio del grupo. La grilla es `auto-fill, minmax(230px, 1fr)`: 4 columnas en escritorio y 2 fijas en 600 px o menos.
- **Tarjeta de catálogo** (`.catalog-card`): plana, con borde tenue y sin sombra; la portada es la protagonista. Recuadro 3:4 con `object-fit: contain` sobre un tono liso, para no recortar portadas de proporciones distintas. Debajo, la categoría (serif) y el botón; la temporada la dice el subtítulo. Al pasar el cursor solo cambia el borde.

## Componentes de Reyes (campaña)

Página temporal `/reyes`, fuera del menú: reutiliza la introducción, el título de sección, la grilla y la tarjeta de Catálogos.

- **Aviso de plazo** (`.deadline`): recuadro `--teal-900` con filete dorado, centrado bajo la introducción. La fecha va en serif `--gold-soft` y la condición en Montserrat. Al vencer `data-cierre`, `main.js` cambia el texto por el de `data-cerrado`.
- **Tarjeta de producto** (`.catalog-card` con `.product__*`): foto recortada sobre el tono liso, nombre en serif, tallas en Montserrat de 14 px (una por una: "Tallas: 3/4, 5/6, 7/8"), precio en Montserrat 600 petróleo y el botón "Lo quiero", que abre WhatsApp con el producto y su ID ya escritos. El ID va al final, atenuado, para que el cliente lo pueda citar. Las fotos de medio cuerpo llevan `.product__cover--half`: el corte se apoya en el borde inferior.

## Componentes de HOME

- **Hero** (`.hero`): video de orilla a orilla y, debajo, una franja `--teal-900` con el slogan dinámico y el botón "Ver catálogos". Todo cabe en la primera pantalla.
- **Marca** (`.brand`): video pegado al borde izquierdo y "Boutique Zepeda" en el espacio libre. Es la única entrada animada del sitio.
- **Bienvenida** (`.welcome`): franja petróleo sin tarjeta, título a la izquierda y texto a la derecha.

## Componentes de Acerca, Servicios y Contacto

- **Introducción** (`.page-intro`, `.page-intro__lead`) y **título de sección** (`.section-title`): comparten estilos con los de Catálogos.
- **Galería** (`.gallery`): una imagen grande y dos apiladas, con pie en itálica sobre un degradado petróleo. Una columna en 860 px o menos.
- **Cine Palacio** (`.family`): sección oscura a todo lo ancho, como una sala. El título va en una marquesina de focos fijos (`.cinema-sign`, sin parpadeo) y la imagen se presenta como cartel (`.family__media`), con un pie que aclara que es una recreación con inteligencia artificial.
- **Servicios** (`.service`): filas con filete dorado, icono y título a la izquierda y contenido a la derecha. Sin tarjetas.
- **Zona de entrega** (`.delivery`): franja petróleo con borde de teja y una foto por municipio.
- **Formulario** (`.contact-form__card`, `.field`): etiquetas siempre visibles, campos marfil y texto de 16 px para que iOS no haga zoom. El estado (`.contact-form__status`) usa `.is-ok` (petróleo) o `.is-error` (`#A3271F`).
- **Encabezado de Contacto**: sin imagen; `--header-bg` es un degradado `--teal-400` → `--teal-700` → `--teal-900`.
- En 1100 px o menos, el texto largo deja 2.5 rem a la derecha (2 rem en 600 px o menos) para no quedar debajo de los botones de redes.

## Movimiento

- Curva de animación: `--ease: cubic-bezier(.22, .61, .36, 1)`.
- Aparición al entrar en pantalla: solo "Boutique Zepeda" en HOME (`.reveal` → `.is-visible`, IntersectionObserver, umbral 0.3). El resto del contenido está visible desde el inicio.
- Videos: `autoplay muted loop playsinline`, con un poster `.webp` del primer fotograma.
- Marquesina: velocidad constante de 38 px/s (`MARQUEE_SPEED` en `main.js`); `setupMarquee` clona logos hasta cubrir el ancho de la ventana más una vuelta, para que no quede hueco en pantallas anchas. Se pausa al pasar el ratón solo en dispositivos con `hover`.
- **`prefers-reduced-motion`**: videos en pausa con su poster, texto dinámico fijo, marquesina detenida y sin desenfoques. Es obligatorio en cualquier animación nueva.

## Medidas

- Contenedor: 1180 px máximo, con margen lateral `clamp(1.25rem, 4vw, 2.5rem)`.
- Radio: `--radius`, 8 px, en paneles, tarjetas e imágenes; 6 px en botones y campos.
- Sombra: `--shadow` solo en elementos que flotan sobre el contenido (redes).

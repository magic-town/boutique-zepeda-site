# Boutique Zepeda: sitio web

Sitio estático (HTML, CSS y JS sin dependencias) de Boutique Zepeda, Mineral de Angangueo, Michoacán.

- **Monitoreo del proyecto (estado actual, acuerdos y pendientes):** [`docs/ESTADO.md`](docs/ESTADO.md)
- Producto y páginas: [`PRODUCT.md`](PRODUCT.md)
- Sistema de diseño: [`DESIGN.md`](DESIGN.md)
- Especificación original: [`INIT.md`](INIT.md)

## Previsualizar

Las rutas son absolutas (`/css/...`, `/HOME/...`), así que hay que servir la raíz del repo; abrir el archivo directamente no sirve:

```bash
python3 -m http.server 8000
# http://localhost:8000/
```

## Pruebas

Con el servidor corriendo y Google Chrome instalado (Node 22 o superior):

```bash
node scripts/check.mjs            # comportamiento normal
node scripts/check.mjs --reduced  # con prefers-reduced-motion
node scripts/check.mjs -v         # con detalle de cada prueba
```

Revisan, en Chrome sin ventana, las 5 páginas: que no haya errores de consola ni recursos 4xx, el menú (también el móvil), los enlaces de redes, el encabezado y que no haya desbordamiento horizontal en móvil. En el HOME, además: videos, texto dinámico y marquesina. En Catálogos: tarjetas por proveedor, portadas y botones de descarga. En Acerca y Servicios: imágenes y contenido. En Contacto: límites y estados del formulario, con el envío simulado. Localmente, las páginas se abren con `.html`, por ejemplo http://localhost:8000/catalogos.html (el servidor de Python no aplica `cleanUrls`).

## Estructura

```
index.html          HOME
catalogos.html      Catálogos (tarjetas generadas desde CATALOGOS/catalogos.json)
acerca.html         Acerca de nosotros
servicios.html      Servicios
contacto.html       Contacto (formulario con FormSubmit, provisional)
css/styles.css      tokens + componentes compartidos + secciones
js/main.js          menú, enlace activo, texto dinámico, marquesina, tarjetas de catálogos, formulario, apariciones, movimiento reducido
HOME/ CATALOGOS/ ABOUT_US/ SERVICES/   recursos por página (miniatura para compartir: HOME/miniatura.jpg)
vercel.json         cleanUrls (/catalogos → catalogos.html)
.vercelignore       excluye documentación y scripts del despliegue
```

## Despliegue

Publicado en https://boutique-zepeda.vercel.app/ (Vercel, preset "Other", sin comando de build, directorio de salida = raíz). Cada push a `main` se publica.

No crear una carpeta `public/`: con el preset "Other", Vercel la usaría como directorio de salida.

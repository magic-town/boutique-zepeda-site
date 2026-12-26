# Estado del proyecto y próximos pasos

_Última actualización: 2026-12-25_

## Hecho

**MVP terminado y listo para compartirse como perfil digital de la tienda** (declarado por el usuario el 2026-12-25). El 2026-12-25 se rediseñaron las 5 páginas sobre ese MVP; la dirección está en `DESIGN.md` y la jerarquía de guías de diseño en `CLAUDE.md`.

### HOME (`index.html`): MVP completo

- Encabezado fijo con la fachada de fondo, el logo y un menú con subrayado animado; hamburguesa en móvil.
- Hero en video de orilla a orilla (`hero.mp4`) con una franja petróleo: texto dinámico con los 3 slogans y botón "Ver catálogos".
- Segundo video (`portada.mp4`) pegado al borde y "Boutique Zepeda · Angangueo, Michoacán", que aparece desenfocado y luego se enfoca.
- Franja de bienvenida, marquesina de 6 marcas más la tarjeta "Catálogo propio" de Boutique Zepeda (de derecha a izquierda), botones de redes fijos y footer con datos de contacto.
- Accesibilidad: enlace "Saltar al contenido", `aria-current`, alternativa para lectores de pantalla del texto dinámico y soporte completo de `prefers-reduced-motion`.
- Posters `.webp` de los dos videos (primer fotograma).
- Miniatura para compartir (Open Graph y Twitter Card) en `index.html`: `HOME/miniatura.jpg` (890×490; el original está en `HOME/miniatura.webp`), con URLs absolutas a `https://boutique-zepeda.vercel.app/`.

### Catálogos (`catalogos.html`): 49 de 49 con descarga

- Encabezado con `CATALOGOS/encabezado.webp`, sin footer. Introducción con un panel de proveedores y temporadas.
- El panel lo llena `renderCatalogs()` con las mismas temporadas y el número de catálogos de cada una; no hay que editarlo a mano. Cada temporada tiene su ancla (`#pakar-premium`, `#cklass-otono-invierno-26-27`) y se puede compartir: `https://boutique-zepeda.vercel.app/catalogos#pakar-premium`.
- Tres grupos con el logo del proveedor (`CATALOGOS/public/`) y 49 tarjetas: portada, categoría y botón de descarga.
- Subcategorías por temporada. Price Shoes: 2026-2027, Otoño-Invierno 26-27, Importados. Pakar: Otoño-Invierno 26-27, Premium, 2026-2027. Cklass: Otoño-Invierno 26-27 (11 catálogos) y Sportbrands (2).
- El orden está en `data-temporadas` de cada sección de `catalogos.html`. Una temporada nueva aparece al final hasta que se agregue ahí.
- Las tarjetas salen de **`CATALOGOS/catalogos.json`** (`proveedor`, `categoria`, `temporada`, `portada`, `pdf`), y `renderCatalogs()` en `js/main.js` las arma. Cada tarjeta va al grupo cuyo `data-proveedor` coincide; dentro, `temporada` es su subcategoría. Los grupos y subcategorías vacíos no se muestran.
- Descarga: el enlace es `descargas + pdf`. Mientras alguno de los dos esté vacío, el botón dice "Próximamente". Tienen PDF todas las tarjetas. Los 13 PDF de Cklass publicados son los originales, sin precios de la boutique (lo autorizó el usuario el 2026-12-22).
- Publicación: `fase_3/publicar.py` del repositorio `books-label` sube el PDF final a los releases de `magic-town/bz-catalogos`, comprueba el enlace y actualiza el JSON. Si el catálogo es nuevo, también genera su portada desde la página 1. Después se hace commit y push de este repositorio.
- Una tarjeta se identifica por proveedor + categoría + temporada: publicar "Botas" en otra temporada agrega una tarjeta y no quita la anterior. **Al cerrar una temporada hay que borrar sus tarjetas de `catalogos.json`.**

### Acerca de nosotros (`acerca.html`): MVP

- "Mineral de Angangueo": texto breve (minería, Pueblo Mágico, monarca y UNESCO) y galería de 3 imágenes: `tio.webp`, `simon.webp` y `palacio.webp`.
- "Familia Zepeda: Cine Palacio y Centro Social": sección oscura con marquesina de focos, texto literal de `INIT.md` y `cine_palacio.webp`. La imagen es una recreación con IA (aparece el dueño del cine) y su pie lo aclara; no lleva nombre salvo que la familia lo autorice.

### Servicios (`servicios.html`)

- Filas sin tarjetas: línea de crédito con sus requisitos, plan de pagos y formas de pago (efectivo, transferencia, tarjeta solo en Angangueo, meses sin intereses con "Consulta condiciones").
- Zona de entrega con foto: San José del Rincón (Estado de México), Ocampo y Angangueo (Michoacán). Cierra con un botón a WhatsApp.

### Contacto (`contacto.html`): MVP con envío provisional

- Encabezado con degradado de la paleta, un panel con los datos de la tienda y formulario "Déjanos tus comentarios".
- Límites: Nombre 38, email 60, WhatsApp 12 (opcional), Comentarios 80.
- **Envío provisional con FormSubmit** hacia `boutiquezepeda@gmail.com`: `setupContactForm()` en `js/main.js` usa `fetch`; sin JavaScript se hace el POST normal. Solo confirma si FormSubmit responde `success: true`; si falla, conserva lo escrito y ofrece WhatsApp.
- **FormSubmit ya está registrado y activo**: el usuario confirmó (2026-12-22) que recibió con éxito el correo que le envió.

### Despliegue

- Publicado en **https://boutique-zepeda.vercel.app/** (Vercel, preset "Other", sin build, raíz `./`). Cada push a `main` se publica.
- Comprobado en producción: `/` responde 200, y `INIT.md` y `scripts/` responden 404 gracias a `.vercelignore`.
- **No crear una carpeta `public/`**: con el preset "Other", Vercel la usa como directorio de salida y publicaría solo su contenido.
- Verificado con `node scripts/check.mjs` (normal y `--reduced`): todas las pruebas pasan, y se revisaron capturas a 1440 px y a 390 px.
- El usuario confirmó (2026-12-18) que el celular y Vercel están alineados con los despliegues.

### Cimientos para las demás páginas

- Tipografías alojadas en `fuentes/`, sin Google Fonts: con su servidor lento la página quedaba en blanco (hasta 8 s medidos el 2026-12-25).
- `css/styles.css` y `js/main.js` son compartidos: encabezado, menú, redes y tokens.
- `vercel.json` con `cleanUrls` y `.vercelignore`.
- Documentación: `PRODUCT.md`, `DESIGN.md`, `README.md` y `CLAUDE.md`.

## Decisiones tomadas

| Decisión | Motivo |
|---|---|
| HTML/CSS/JS puro, sin build | Sitio de 5 páginas; Vercel lo sirve tal cual y no hay dependencias que mantener |
| El encabezado, el menú y las redes se **copian** en cada `.html` | Es la consecuencia de no usar build. Si cambian, hay que editar las 5 páginas |
| Rutas limpias: `/catalogos`, `/acerca`, `/servicios`, `/contacto` | Los archivos deben llamarse `catalogos.html`, `acerca.html`, `servicios.html` y `contacto.html` |
| PRODUCT.md y DESIGN.md escritos a mano (sin la skill impeccable) | Lo eligió el usuario |
| `DESIGN.md` manda sobre las skills; `unslop-anything` revisa y `unslop` apoya | Que el sitio no cambie de estilo con cada plugin (ver `CLAUDE.md`) |
| Footer solo en HOME | Lo pide `INIT.md` |
| Catálogos PDF en **GitHub Releases** de `magic-town/bz-catalogos`, un release por temporada (`oi-2026`, `2026-2027`) | Gratis, admite archivos de menos de 2 GiB, sin límite de tamaño total ni de ancho de banda (documentación de GitHub, diciembre de 2026), y no ocupa espacio del repo ni de Vercel |
| El sitio es el **único canal** para repartir catálogos | En WhatsApp se comparte siempre `https://boutique-zepeda.vercel.app/catalogos` |
| Email del formulario: 60 caracteres, no los 20 de `INIT.md` | Con 20 quedan fuera muchos correos reales (el de la tienda tiene 24). Lo eligió el usuario |
| Formulario con FormSubmit, **provisional** | Gratis y sin servidor. Lo eligió el usuario para salir del paso; ver Pendientes |
| Las tarjetas de Catálogos salen de un JSON | Unos 40 catálogos por temporada, 2 veces al año: se actualiza una lista, no el HTML |

## Pendientes

Las 5 páginas del menú ya están construidas.

1. **Publicar los catálogos nuevos** con `fase_3/publicar.py` (en `books-label`). `gh` ya está instalado en `envy`.
2. **Formalizar un endpoint seguro para el formulario.** Hoy nombre, correo y WhatsApp de los clientes pasan por FormSubmit, un tercero gratuito sin contrato ni garantías. Opción prevista: una función de Vercel (`api/`) con un servicio de correo, que incluya:
   - validación y límites en el servidor (los `maxlength` del navegador se pueden saltar);
   - límite de envíos y protección contra spam;
   - claves en variables de entorno de Vercel, nunca en el repositorio;
   - aviso de privacidad publicado.

   Al cambiarlo, actualizar `action` y `data-ajax` en `contacto.html`, la comprobación de la respuesta en `setupContactForm()` y la prueba "destino del formulario".
3. **Ampliar Servicios**: más detalles de los requisitos de crédito, los planes de pago y las condiciones de los meses sin intereses.
4. **Publicación**:
   - Plan Hobby de Vercel: verificar si sus términos permiten un sitio comercial. Si no, una alternativa gratuita es Cloudflare Pages, sin cambios en el código.
   - Si se usa un dominio propio, actualizar las URLs absolutas de `og:url`, `og:image`, `twitter:image` y `canonical` en cada página.
5. Opcionales:
   - Comprimir más los videos (3.4 y 5.8 MB) con `ffmpeg` (CRF 28, 720p) si la carga en datos móviles se siente lenta.
   - Copiar el bloque de metadatos para compartir en cada página nueva, cambiando `og:url`, `canonical`, título y descripción.

## Orden sugerido

Formalizar el endpoint seguro → publicar los catálogos nuevos (en cualquier momento) → ampliar Servicios → optimización de videos.

## Cómo retomar

1. Leer este archivo, `DESIGN.md` y la sección correspondiente de `INIT.md`.
2. Para una página nueva, partir de `catalogos.html` (ya sin footer): copiar el `<head>`, el encabezado (cambiando `--header-bg`) y el bloque de redes; quitar el footer.
3. Agregar los estilos nuevos de la página en `css/styles.css` y agregar la página y sus pruebas en `scripts/check.mjs` (`pages` y `suites`).
4. Al terminar, actualizar este archivo.

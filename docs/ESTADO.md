# Estado del proyecto

_Última actualización: 2027-01-02_

**Para qué sirve este archivo.** Es el fichero de monitoreo del proyecto: la fotografía de cómo está hoy el sitio, los acuerdos vigentes y lo que falta. Se consulta antes de cualquier cambio y se actualiza al terminarlo.

**Cómo se mantiene.** Describe el presente, no la historia:

- Lo terminado se refleja en "Fotografía actual" y se borra de "Pendientes". Los arreglos concluidos no se anotan: quedan en el historial de git.
- Una decisión se conserva mientras condicione cambios futuros.
- Lo que ya explica otro documento no se repite aquí:

| Documento | Contenido |
|---|---|
| `CLAUDE.md` | Reglas de trabajo, comandos y arquitectura |
| `PRODUCT.md` | Objetivos, páginas y datos de la tienda |
| `DESIGN.md` | Dirección visual y componentes |
| `README.md` | Cómo previsualizar, probar y desplegar |
| `INIT.md` | Especificación original y textos literales |
| `docs/ALCANCE-DIGITAL.md` | Objetivos digitales, canales y medición |

## Fotografía actual

MVP terminado y publicado en https://boutique-zepeda.vercel.app/. `node scripts/check.mjs` pasa completo, también con `--reduced`.

| Página | Estado |
|---|---|
| HOME | Completa |
| Catálogos | 49 catálogos, todos con descarga. Panel con el color y el logo de cada proveedor |
| Acerca de nosotros | Completa |
| Servicios | Completa en lo básico; falta detalle (ver Pendientes) |
| Contacto | Funciona, con envío **provisional** por FormSubmit, ya activo hacia `boutiquezepeda@gmail.com` |
| Reyes (`/reyes`) | **Campaña prueba (simulación)**, temporal y fuera del menú: 12 productos de Ofertas Licencias que se piden por WhatsApp. El aviso de plazo cambia solo el 3 de enero de 2027 a las 12:00 |

Catálogos publicados:

| Proveedor | Subcategorías |
|---|---|
| Price Shoes (24) | 2026-2027 (3), Otoño-Invierno 26-27 (15), Importados (2), Kids & Escolar (4) |
| Pakar (12) | Otoño-Invierno 26-27 (4), Premium (3), 2026-2027 (1), Infantil (4) |
| Cklass (13) | Otoño-Invierno 26-27 (8), Sportbrands (2), Boys, Girls, Escolar (3) |

En diseño: nuevas funcionalidades, en borradores dentro de `docs/`. Todavía no forman parte del sitio.

## Cómo funciona el JSON de Catálogos

`CATALOGOS/catalogos.json` es la única lista de catálogos del sitio. `renderCatalogs()` (`js/main.js`) arma con ella las tarjetas, el panel, los números y las anclas; nada de eso se edita a mano.

| Campo | Qué es |
|---|---|
| `descargas` | Inicio común de los enlaces: los releases de `magic-town/bz-catalogos` |
| `proveedor` | Grupo donde aparece; coincide con `data-proveedor` en `catalogos.html` |
| `categoria` | Nombre visible de la tarjeta |
| `temporada` | **Subcategoría**: una temporada (Otoño-Invierno 26-27) o una línea (Infantil, Premium, Importados) |
| `portada` | Imagen en `CATALOGOS/PORTADAS/<Proveedor>/` |
| `pdf` | Release y archivo: `oi-2026/pakar-nina.pdf`. El release es solo almacén y puede no coincidir con la subcategoría |

- Cada catálogo va en **una sola** subcategoría. Lo infantil y escolar va siempre en la suya, sea de la temporada que sea.
- Una tarjeta se identifica por proveedor + categoría + temporada. Mover un catálogo de subcategoría es cambiar su `temporada`; el PDF no se vuelve a subir.

**Dónde viven los PDF.** La ruta de referencia es la de `sonia@envy`; desde `gabriel@actuary` se leen por sshfs:

| Máquina | Ruta |
|---|---|
| `sonia@envy` | `/home/sonia/boutique_zepeda/pto_montaje/proveedores/` |
| `gabriel@actuary` | `/home/gabriel/puerto-sonia/pto_montaje/proveedores/` |

Dentro, `<Proveedor>/cat_precios/<subcategoría>/`. La relación entre carpeta y subcategoría está en `temporadas` de `fase_3/config/config_publicar.json` (`books-label`).

## Acuerdos vigentes

| Acuerdo | Motivo |
|---|---|
| Sin build: el encabezado, el menú y las redes se copian en cada `.html` | Son 5 páginas y no hay dependencias que mantener. A cambio, un cambio en esos bloques se hace en las 5 |
| El sitio es el **único canal** para repartir catálogos | En WhatsApp se comparte siempre `https://boutique-zepeda.vercel.app/catalogos`, o una temporada con su ancla: `/catalogos#pakar-premium` |
| Los PDF viven en GitHub Releases de `magic-town/bz-catalogos` | Gratis, admite archivos de menos de 2 GiB y no ocupa espacio del repositorio ni de Vercel |
| Los 13 PDF de Cklass son los originales, sin precios de la boutique | **Excepción autorizada por el usuario** (2026-12-22) a la regla de `CLAUDE.md` de no subir originales |
| La imagen del Cine Palacio no lleva el nombre del dueño | Es una recreación con IA; solo se agrega si la familia lo autoriza |
| Email del formulario: 60 caracteres, no los 20 de `INIT.md` | Con 20 quedan fuera correos reales; el de la tienda tiene 24 |
| "Boys Kids" y "Girls Kids" de Cklass son dos tarjetas | Es el mismo catálogo de 184 páginas con distinta portada al inicio; cada cliente reconoce la suya |
| El panel de Catálogos usa los colores y logos de cada proveedor | Son la pieza central del servicio. Decisión del usuario (2026-12-30), solo en ese panel; los valores están en `DESIGN.md` |
| Los videos de campaña se hacen en `marketing-motion`, no aquí | Cada push publica el sitio y los videos pesan. Las reglas y la forma de pedirlos están en `CLAUDE.md` y `README.md` de ese repositorio |
| Las tallas se escriben una por una ("Tallas: 3/4, 5/6, 7/8"), nunca como rango ni con "años" | Decisión del usuario (2026-12-30), en `/reyes` y en los videos |
| Los precios de `/reyes` son los finales para el cliente | Confirmado por el usuario (2026-12-30): el precio en azul del catálogo ya incluye el descuento. Desde el 2026-12-31, 7 prendas llevan un precio menor, indicado por el usuario; las cifras están en `campañas/reyes-2027/campana.json` de `marketing-motion` |
| Tipografías propias, sin Google Fonts | Con su servidor lento la página quedaba en blanco hasta 8 s |

## Tareas recurrentes

### Publicar un catálogo

En el repositorio `books-label`: `python3 fase_3/publicar.py <catalogo_final.pdf>` (con `--simular` no sube ni escribe nada). Sube el PDF, comprueba el enlace y actualiza `CATALOGOS/catalogos.json`; si falta la portada, la genera desde la página 1. Después se hace commit y push de este repositorio.

También se le puede pedir a Claude desde cualquiera de los dos repositorios, con la ruta de los PDF. Al sustituir un catálogo se agrega `--portada`, para que la portada también cambie; el enlace es el mismo, así que el PDF nuevo se descarga desde ese momento, antes del push. Si la primera página es horizontal, revisar la portada: el programa conserva solo la mitad derecha.

### Abrir una subcategoría (temporada o línea)

1. Comprobar que su carpeta existe en `temporadas` de `fase_3/config/config_publicar.json` (`books-label`). Sin esto, el programa puede tomar otra carpeta de la ruta y duplicar la tarjeta. Primavera-Verano 2027 ya está (`pv27`).
2. Agregarla en `data-temporadas` del proveedor en `catalogos.html`, en el orden deseado. Sin esto aparece al final.
3. Agregarla en el mismo orden en `seasons`, dentro de `catalogChecks()` de `scripts/check.mjs`. Sin esto fallan las pruebas.

### Cerrar una temporada

Borrar sus tarjetas de `CATALOGOS/catalogos.json` y sus portadas. No se quitan solas: publicar "Botas" en otra temporada agrega una tarjeta y conserva la anterior. Si la portada se queda, un catálogo nuevo con el mismo nombre la reutiliza.

### Agregar una página

1. Partir de `catalogos.html`, que no lleva footer: copiar el `<head>`, el encabezado y las redes. Cambiar `--header-bg`, título, descripción, `canonical` y los metadatos `og:` y `twitter:`.
2. Agregar el enlace al menú de todas las páginas y los estilos en `css/styles.css`.
3. Agregar la página y sus pruebas en `pages` y `suites` de `scripts/check.mjs`.

### Cerrar una campaña

1. Anotar visitas, mensajes y ventas en `docs/ALCANCE-DIGITAL.md`.
2. Borrar la página (`reyes.html`), su carpeta (`REYES/`), su entrada en `pages` y `suites` de `scripts/check.mjs` y `reyesChecks()`. Los estilos `.deadline` y `.product__*` y el aviso `data-cierre` de `main.js` se conservan para la siguiente.
3. Como el enlace ya circuló por WhatsApp, agregar en `vercel.json` una redirección temporal de `/reyes` a `/catalogos`.

## Pendientes

**Con fecha:** cerrar la campaña de Reyes después del 6 de enero de 2027.

En orden sugerido:

0. **Medir visitas.** Activar Web Analytics en el panel de Vercel (gratis hasta 50,000 eventos al mes en el plan Hobby) y cargar su script desde `js/main.js` solo en producción, para que las pruebas locales no fallen con un 404. Falta la ruta del script que da el panel.

1. **Endpoint seguro para el formulario.** Hoy el nombre, el correo y el WhatsApp de los clientes pasan por FormSubmit, un tercero gratuito sin contrato ni garantías. Opción prevista: una función de Vercel (`api/`) con un servicio de correo, que incluya:
   - validación y límites en el servidor (los `maxlength` del navegador se pueden saltar);
   - límite de envíos y protección contra spam;
   - claves en variables de entorno de Vercel, nunca en el repositorio;
   - aviso de privacidad publicado.

   Al cambiarlo, actualizar `action` y `data-ajax` en `contacto.html`, la comprobación de la respuesta en `setupContactForm()` y la prueba "destino del formulario".
2. **Plan de Vercel**: verificar si los términos del plan Hobby permiten un sitio comercial. Si no, una alternativa gratuita es Cloudflare Pages.
3. **Ampliar Servicios**: requisitos de crédito, planes de pago y condiciones de los meses sin intereses.
4. **Opcionales**:
   - Dominio propio: cambiar las URLs absolutas de `canonical`, `og:url`, `og:image`, `og:image:secure_url` y `twitter:image` en las 5 páginas.
   - Comprimir los videos de HOME (3.4 y 5.8 MB) con `ffmpeg` (CRF 28, 720p) si la carga en datos móviles se siente lenta.

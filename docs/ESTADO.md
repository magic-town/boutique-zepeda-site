# Estado del proyecto

_Última actualización: 2026-12-30_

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

## Fotografía actual

MVP terminado y publicado en https://boutique-zepeda.vercel.app/. `node scripts/check.mjs` pasa completo, también con `--reduced`.

| Página | Estado |
|---|---|
| HOME | Completa |
| Catálogos | 49 catálogos, todos con descarga |
| Acerca de nosotros | Completa |
| Servicios | Completa en lo básico; falta detalle (ver Pendientes) |
| Contacto | Funciona, con envío **provisional** por FormSubmit, ya activo hacia `boutiquezepeda@gmail.com` |

Catálogos publicados:

| Proveedor | Temporadas |
|---|---|
| Price Shoes (24) | 2026-2027 (6), Otoño-Invierno 26-27 (16), Importados (2) |
| Pakar (12) | Otoño-Invierno 26-27 (7), Premium (4), 2026-2027 (1) |
| Cklass (13) | Otoño-Invierno 26-27 (11), Sportbrands (2) |

En diseño: nuevas funcionalidades, en borradores dentro de `docs/`. Todavía no forman parte del sitio.

## Acuerdos vigentes

| Acuerdo | Motivo |
|---|---|
| Sin build: el encabezado, el menú y las redes se copian en cada `.html` | Son 5 páginas y no hay dependencias que mantener. A cambio, un cambio en esos bloques se hace en las 5 |
| El sitio es el **único canal** para repartir catálogos | En WhatsApp se comparte siempre `https://boutique-zepeda.vercel.app/catalogos`, o una temporada con su ancla: `/catalogos#pakar-premium` |
| Los PDF viven en GitHub Releases de `magic-town/bz-catalogos` | Gratis, admite archivos de menos de 2 GiB y no ocupa espacio del repositorio ni de Vercel |
| Los 13 PDF de Cklass son los originales, sin precios de la boutique | **Excepción autorizada por el usuario** (2026-12-22) a la regla de `CLAUDE.md` de no subir originales |
| La imagen del Cine Palacio no lleva el nombre del dueño | Es una recreación con IA; solo se agrega si la familia lo autoriza |
| Email del formulario: 60 caracteres, no los 20 de `INIT.md` | Con 20 quedan fuera correos reales; el de la tienda tiene 24 |
| Tipografías propias, sin Google Fonts | Con su servidor lento la página quedaba en blanco hasta 8 s |

## Tareas recurrentes

### Publicar un catálogo

En el repositorio `books-label`: `python3 fase_3/publicar.py <catalogo_final.pdf>` (con `--simular` no sube ni escribe nada). Sube el PDF, comprueba el enlace y actualiza `CATALOGOS/catalogos.json`; si falta la portada, la genera desde la página 1. Después se hace commit y push de este repositorio.

### Abrir una temporada

1. Comprobar que existe en `temporadas` de `fase_3/config/config_publicar.json` (`books-label`). Primavera-Verano 2027 ya está (`pv27`).
2. Agregarla en `data-temporadas` del proveedor en `catalogos.html`, en el orden deseado. Sin esto aparece al final.
3. Agregarla en el mismo orden en `seasons`, dentro de `catalogChecks()` de `scripts/check.mjs`. Sin esto fallan las pruebas.

### Cerrar una temporada

Borrar sus tarjetas de `CATALOGOS/catalogos.json`. No se quitan solas: publicar "Botas" en otra temporada agrega una tarjeta y conserva la anterior.

### Agregar una página

1. Partir de `catalogos.html`, que no lleva footer: copiar el `<head>`, el encabezado y las redes. Cambiar `--header-bg`, título, descripción, `canonical` y los metadatos `og:` y `twitter:`.
2. Agregar el enlace al menú de todas las páginas y los estilos en `css/styles.css`.
3. Agregar la página y sus pruebas en `pages` y `suites` de `scripts/check.mjs`.

## Pendientes

En orden sugerido:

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

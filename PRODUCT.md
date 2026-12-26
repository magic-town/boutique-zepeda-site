# PRODUCT.md: Boutique Zepeda

## Qué es

Sitio web de **Boutique Zepeda**, tienda de ropa, calzado y estilo de vida en Mineral de Angangueo, Michoacán. La tienda ya opera (pedidos, clientes, entregas, cobranza); el sitio le da **identidad digital** y concentra en un solo lugar lo que hoy se comparte por redes y mensajes.

## Objetivos

1. **Presencia digital de alto nivel**: una imagen elegante y coherente con la marca (logo, mariposa monarca, Angangueo).
2. **Hub de catálogos**: que el cliente vea las portadas por proveedor (Price Shoes, Pakar, Cklass) y descargue el catálogo PDF completo que elija.
3. **Contacto inmediato**: WhatsApp, Facebook e Instagram siempre a la mano, en todas las páginas.
4. Crecer por etapas: los servicios (crédito, planes de pago, entregas) se irán incorporando poco a poco.

## Público

Clientas y clientes de Angangueo y la región, además de visitantes que llegan por turismo. Navegan sobre todo **desde el celular** y llegan por un enlace de WhatsApp o Facebook.

## Páginas

| Página | Ruta | Contenido |
|---|---|---|
| HOME | `/` | Hero en video con slogans dinámicos y botón a Catálogos, video de marca con "Boutique Zepeda · Angangueo, Michoacán", bienvenida, marquesina de marcas y footer con datos de contacto |
| Catálogos | `/catalogos` | Portadas agrupadas por proveedor y, dentro de cada uno, por temporada; cada una lleva a la descarga del PDF completo. Sin footer |
| Acerca de nosotros | `/acerca` | Mineral de Angangueo (turismo, historia minera, biosfera de la monarca, UNESCO) y Familia Zepeda: Cine Palacio y centro social. Sin footer |
| Servicios | `/servicios` | Línea de crédito y sus requisitos, plan de pagos, formas de pago y zona de entrega (San José del Rincón, Ocampo y Angangueo). Sin footer |
| Contacto | `/contacto` | Datos de contacto y formulario "Déjanos tus comentarios". Sin footer |

## Datos de la tienda

- Domicilio: Nacional 14, col. Centro. Mineral de Angangueo, 61410.
- WhatsApp: 715 120 1476 (`https://wa.me/527151201476`)
- Email: boutiquezepeda@gmail.com
- Facebook: https://www.facebook.com/boutiquezepeda17
- Instagram: https://www.instagram.com/boutiquezepeda17/
- Zona de entrega: San José del Rincón (Estado de México), Ocampo y Angangueo (Michoacán).
- Formas de pago: efectivo, transferencia bancaria, tarjeta (solo en Angangueo) y meses sin intereses (consulta condiciones).
- Requisito de crédito: comprar antes un producto de contado o por apartado, para quedar en la cartera de clientes.

## Restricciones

- Hosting gratuito (Vercel).
- Catálogos: unos 40 PDF por temporada, 2 temporadas al año, de 10 a 320 MiB cada uno. No caben en el repositorio ni en Vercel; necesitan un hosting gratuito aparte (ver `docs/ESTADO.md`).
- Formulario de contacto: Nombre (38), email (60; `INIT.md` pedía 20, pero deja fuera correos reales), WhatsApp (12, opcional), Comentarios (80). Nota: "Solo usamos tu correo para atender tu solicitud, no enviamos spam ni suscripciones." Envío provisional con FormSubmit; falta formalizar un endpoint seguro (ver `docs/ESTADO.md`).

La especificación original completa está en `INIT.md`.

# Alcance digital

Qué busca Boutique Zepeda en canales digitales, con qué lo hace y cómo sabe si funciona.

## Punto de partida (diciembre de 2026)

- Tres cuartas partes de las ventas son de puerta en puerta o en la tienda. **Ese canal no se toca** y queda fuera de este proyecto.
- El resto se vende por WhatsApp y sus estados. Facebook e Instagram todavía no generan interacción ni ventas.
- El público sí está en línea: las ventas de SHEIN son constantes, y las páginas locales de Facebook tienen miles de seguidores y publican anuncios de la región:

| Página | Seguidores (30 dic 2026) |
|---|---|
| Angangueo Mi Pequeño Pueblo | 88 mil |
| Angangueo Michoacán | 66 mil |
| Rincones de Angangueo | 12 mil |

## Objetivos

| Plazo | Objetivo | Se cumple cuando |
|---|---|---|
| Corto | Tráfico desde redes, seguidores y primeras ventas digitales | Llegan pedidos por WhatsApp que citan un ID del sitio |
| 6 meses | App oficial en Google Play con compras en línea | Depende de lo anterior |

**En espera:** la tienda en línea y el bot de WhatsApp. Se retoman cuando haya ventas digitales constantes; montarlos antes no resuelve la falta de tráfico.

## Canales

| Canal | Uso | Estado |
|---|---|---|
| Estados de WhatsApp | Videos cortos con enlace al sitio | Activo. Reyes 2027 es una campaña prueba (simulación) |
| Sitio web | Destino de todos los enlaces | Activo |
| Facebook e Instagram | Reutilizar los mismos videos como reels | Siguiente paso |
| Páginas locales de Facebook | Ofrecerles un video de la boutique | Siguiente paso |

## Qué vive en cada repositorio

| Repositorio | Contenido |
|---|---|
| `boutique-zepeda-site` | El sitio y las páginas de campaña (`/reyes`). Cada push publica, así que aquí no se guardan videos de campaña ni herramientas |
| `marketing-motion` | Fábrica de videos: tomas, voz, sonidos, guiones y prompts. Reyes 2027 es una simulación que sirve de plantilla; está preparada para otras campañas y otros tipos de video comercial |
| `books-label` | Precios y etiquetas de los catálogos |
| `bz-catalogos` | PDF publicados |

## Videos

Las reglas de contenido, quién puede salir y cómo se pide un video o una campaña están en el repositorio `marketing-motion` (`CLAUDE.md` y `README.md`).

## Cómo se mide

- **Visitas** a la página de campaña con Vercel Web Analytics (pendiente de activar, ver `docs/ESTADO.md`).
- **Mensajes de WhatsApp** que llegan con el texto del botón "Lo quiero": traen el ID del producto.
- **Ventas** que salen de esos mensajes.

Se anotan al cierre de cada campaña:

| Campaña | Visitas | Mensajes con ID | Ventas |
|---|---|---|---|
| Reyes 2027 (simulación, 31 dic al 3 ene) | | | |

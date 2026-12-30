# Nueva Categoria para Proveedores

## Panel de Proveedores

@panel_proveedores.png

Tienes documentado la manera en que el panel agrega segmentos por categoria (proveedor) y subcategoria (temporada), vamos a agregar una subcategoria a todos los proveedores:

Price Shoes: Kids & Escolar
Pakar: Infantil
Cklass: Boys, Girls, Escolar

Las subcategorias ya se encuentran segmentadas en los siguiente directorios, dependiendo del path y del contenido puedes inferir el resultado deseado. Si algún catalogo esta duplicado o contradice la intuición, me preguntas:

- `/home/sonia/boutique_zepeda/pto_montaje/proveedores/Price_Shoes/cat_precios/kid_&_escolar/oi26`
- `/home/sonia/boutique_zepeda/pto_montaje/proveedores/Pakar/cat_precios/infantil`
- `/home/sonia/boutique_zepeda/pto_montaje/proveedores/Cklass/cat_originales/boys_girls_escolar`

**Comentarios**: Uso la ruta absolita en `sonia@envy` por que ahi viven los catalogos de manera nativa, si en el proyecto estan tomados desde `gabriel@envy` hay que corregir la ruta, `gabriel` si tinen acceso a ellos por sshfs pero no es lugar permanente donde tu agente, los encontrarías.

El path esta sugiriendo que esta categoria INFANTIL es una subcategoria de temporada, y de hecho asi es. Pero en el la UI del sitio no debe aparecer como algo estricto, por ejemplo pensemos en un catalogo que al mismo tiempo es temporada 2027 y Primavera-Verano 27, entonces el catalogo no se duplica, basta tener una categoria Infantil por proveedor (Dealer).

### Diseño del Panel

En @panel_proveedores.png vamos hacer una excepción al `DESIGN` de la página. Por el momento los dealers son pieza central del servicio que ofrece  la página por lo que quiero hacer la prueba de como se ve el panel con los colores de cada uno, usa los logos del encabezado de cada dealer para implementarlos en el panel. Sin perder el toque distintivo que ya tiene la pagina, si es necesario usar de las skills o plugins instalados, hazlo.

## Trazabilidad, ruta única o llamada desde ambos repositorios

Tengo una ruta para agregar catálogos a este sitio, se encuentra en `/home/gabriel/boutique-zepeda/books-label/docs/CHECKLIST.md` aunque no se en que otra parte de ambos repositorios tambien este documentada, se que aqui existe un JSON con las categorias y subcategorias. Por otro lado, si me posiciono en `/home/gabriel/boutique_zepeda/books-label` invoco `claude` y le pido que suba los catalogos que encuentre en los paths que le comparto. CLAUDE lo hace, y entiendo que en este repositorio tambíen, que de hecho es de lo que trata este fichero. Entonces si en `books-label` ya funciona con solo compartir los paths, entonces no hagas algo. Si en este repositorio funciona equivalente y desde la caja de texto de la terminal puedo solicitar cualquier actualización, tampoco hagas o documentes algo. Pero si crees que es necesario agregar una sección en @dosc/ESTADO.md que formalice de manera general como funciona el JSON de esta la pagina Catálogos, o alguna ruta para facilitarte el trabajo, entonces agregala.

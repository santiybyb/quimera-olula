# Administración de la tienda — formas de envío

Qué formas de envío ofrece cada website en el checkout. Para Dulce Bebé, las dos recogidas: «Recogida en tienda» y «Recogida en tienda por los padres» (esta, con «Entrega a los padres» marcado, que es lo que usa la lista de regalos para el estado «Por entregar a padres»). Sigue la plantilla `_plantilla/modulo`, con `forma_pago` como referencia. Regla `tienda_admin.forma_envio`.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/tienda_admin/forma_envio?website_id=<id>` | `{datos: [{id, website_id, codigo, nombre, descripcion, tipo, orden, activo, entrega_padres}]}` |
| GET | `/tienda_admin/forma_envio/<id>` | lo mismo de una forma; 404 |
| POST | `/tienda_admin/forma_envio` | body `{website_id, codigo, nombre, descripcion, tipo, entrega_padres}` → `{id}`; 400, 404, 409 |
| PATCH | `/tienda_admin/forma_envio/<id>` | body `{nombre, descripcion, orden, activo, entrega_padres}` → `{}`; 400, 404 |

## Ficheros afectados

- `tienda_admin/menu.ts`, `router_factory.ts`.
- `tienda_admin/forma_envio/`: `diseño.ts`, `dominio.ts`, `infraestructura.ts`, `maestro/`, `detalle/`, `crear/`, `test/`.

## Specs

<!-- [tienda_admin-forma_envio-menu-01] [x] -->
`menuTiendaAdmin` añade «Tienda online › Formas de envío» (`/tienda_admin/forma_envio`, regla `tienda_admin.forma_envio`) y `RouterFactoryTiendaAdmin` la ruta con `MaestroConDetalleFormaEnvio`.

<!-- [tienda_admin-forma_envio-maestro-01] [x] -->
Listado de las formas de envío del website activo (selector de website de `tienda_admin`) en su orden: nombre, código, distintivo «A domicilio» (`DOMICILIO`) o «Recogida» (`RECOGIDA`), distintivo «Entrega a los padres» si lo tiene y distintivo «Inactiva» si no está activa.

<!-- [tienda_admin-forma_envio-crear-01] [x] -->
«Nueva forma de envío» abre un modal con tipo («A domicilio» o «Recogida»), código, nombre, descripción opcional y, si es de recogida, «Entrega a los padres» (desmarcado por defecto). Crea en el website activo y abre la nueva en el detalle. El 409 se muestra en el campo código; el 400, en el diálogo de errores, como en las formas de pago.

<!-- [tienda_admin-forma_envio-detalle-01] [x] -->
El detalle muestra código y tipo (solo lectura) y edita nombre, descripción, «Entrega a los padres» (solo en las de recogida), orden y «Activa». Guardar llama a PATCH con lo que ha cambiado. No hay «Borrar»: para dejar de ofrecerla se desactiva.

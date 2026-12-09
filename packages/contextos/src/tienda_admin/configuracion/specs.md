# Administración de la tienda — configuración

Configuración del website activo, con sus formas de pago y de envío en pestañas.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/tienda_admin/website/<id>` | datos del website, con `tpv_punto_venta_id`, `tpv_agente_id` y `usuario_notificaciones_id` |
| PATCH | `/tienda_admin/website/<id>` | body `{tpv_punto_venta_id, tpv_agente_id, usuario_notificaciones_id}` → `{}` |
| PATCH | `/tienda_admin/website/<id>/storeview/<storeview_id>` | body `{nombre, url_base, dominio, activo}`, solo lo cambiado → `{}` |

<!-- [tienda_admin-configuracion-01] [cambiada] -->
<!-- antes: una sola página que mostraba además «Envío gratis», «Aviso superior» y «Menú» deshabilitadas con «Disponible próximamente». -->
La ruta `/tienda_admin/configuracion` muestra el título y el selector de website de `tienda_admin`, y debajo tres pestañas. La pestaña «General» carga el website activo con `GET /tienda_admin/website/<id>`, lo vuelve a cargar al cambiar de website y muestra:
- «Datos de la tienda»: código y nombre, solo lectura.
- «Ventas en tienda (TPV)»: punto de venta (`PuntoVentaTpv`) y agente (`AgenteTpv`) con los que se crean las ventas de TPV de la tienda online.
- «Notificaciones»: usuario (`Usuario` de `comun/componentes`) que recibe los avisos de la tienda.

No muestra lo que aún no está hecho (envío gratis, aviso superior, límites del menú).

<!-- [tienda_admin-configuracion-03] [nueva] -->
Las pestañas «Formas de pago» y «Formas de envío» son los maestros con detalle de `forma_pago` y `forma_envio` con la prop `embebido`, que oculta su título y su selector de website porque ya están arriba. Las rutas `/tienda_admin/forma_pago` y `/tienda_admin/forma_envio` siguen funcionando solas, con título y selector.

<!-- [tienda_admin-configuracion-02] [x] -->
«Guardar» está deshabilitado hasta que se cambia algún campo, y envía los tres campos con `PATCH /tienda_admin/website/<id>`. Cada selector se puede vaciar, y entonces se envía null. Al guardar se recarga el website; si el servidor responde error, se muestra en el diálogo de errores y los campos se quedan como estaban.

<!-- [tienda_admin-configuracion-04] [nueva] -->
La pestaña «Tiendas», entre «General» y «Formas de pago», muestra un bloque por cada store view del website activo (`store_views` de `GET /tienda_admin/website/<id>`). Cada uno tiene código e idioma de solo lectura, la etiqueta «Por defecto» si lo es, y se editan nombre, URL base, dominio y «Activa». «Activa» está deshabilitado en el store view por defecto. La URL base tiene que empezar por `http://` o `https://` y el nombre no puede quedar vacío; si no, «Guardar» se deshabilita. «Guardar» envía con `PATCH /tienda_admin/website/<id>/storeview/<storeview_id>` solo lo cambiado: la URL sin espacios ni barra final y el dominio vacío como null. Al guardar se recarga el website; si el servidor responde error, se muestra en el diálogo de errores.

<!-- [tienda_admin-configuracion-05] [nueva] -->
La pestaña «General» tiene un bloque «Pedidos de la web» con «Los carritos generan: Pedido de venta / Venta de TPV» (`destino_carritos` del website, servidor `website-destino-01..04`). El bloque solo sale si el website trae `tpv_disponible`; en la tienda genérica no sale y los carritos generan siempre pedidos. «Guardar» envía `destino_carritos` con el resto de campos de la pestaña. Si el servidor lo rechaza, su motivo sale en el diálogo de errores.

<!-- [tienda_admin-configuracion-06] [nueva] -->
«Venta de TPV» sale deshabilitada, con el motivo debajo, mientras falte algo de `website-destino-03`: punto de venta, agente, o alguna forma de pago activa con tarjeta de TPV. El motivo lo calcula una función pura de `dominio.ts` con el website y sus formas de pago.

<!-- [tienda_admin-configuracion-07] [nueva] -->
El bloque «Ventas en tienda (TPV)» (punto de venta y agente) solo sale con destino «Venta de TPV», o mientras se elige ese destino sin guardar.

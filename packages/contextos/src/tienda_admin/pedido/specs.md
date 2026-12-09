# Administración de la tienda — pedidos

Compras hechas en la web: un carrito confirmado, pagado, pasado al ERP o con error al pasarlo. Solo lectura. Servidor: `GET /tienda_admin/pedido` y `GET /tienda_admin/pedido/<id>` (`tienda-admin-pedido-01..03`), regla `tienda_admin.pedido`.

<!-- antes: [tienda_admin-pedido-01] pantalla informativa «Próximamente» con enlace a `/ventas/pedido`. Sustituida por las specs de abajo. -->

<!-- [tienda_admin-pedido-01] [nueva] -->
Maestro en `/tienda_admin/pedido` con el título «Pedidos de la tienda» y el selector de website. Lista los pedidos del website activo, del más reciente al más antiguo. Tabla: comprador (o email, o «Sin nombre»), fecha con hora, total en su divisa, estado y documento. Tarjeta: comprador y estado; fecha y total; formas de pago y envío y documento.

<!-- [tienda_admin-pedido-02] [nueva] -->
Filtros: texto, que busca en comprador, email o código del documento; y estado («Todos» o uno de los cuatro). Cambiar un filtro vuelve a la primera página. Estados: «Confirmado» (`advertencia`), «Pagado» (`primario`), «En el ERP» (`exito`), «Error al pasar al ERP» (`error`).

<!-- [tienda_admin-pedido-03] [nueva] -->
Detalle de solo lectura. Cabecera: comprador y estado. Datos clave: fecha, total y documento. El documento es «Pedido <código>» con enlace a `/ventas/pedido?id=<id>` o «Venta TPV <código>» con enlace a `/tpv/venta?id=<id>`; sin documento, «Sin documento». Si la conversión falló, el error en un `QAviso` `error`. Bloques: comprador (nombre e identificador fiscal, email y teléfono, formas de pago y envío, direcciones de facturación y envío), dedicatoria si la tiene, y productos (descripción y referencia, cantidad, precio, total) con base, IVA y total.

<!-- [tienda_admin-pedido-04] [nueva] -->
`/tienda_admin/pedido?id=<id>` abre el maestro con ese pedido seleccionado. Al cargar el website activo por primera vez se mantiene la selección; al cambiar de website se quita.

<!-- [tienda_admin-pedido-05] [nueva] -->
Menú «Tienda online/Pedidos» con la regla `tienda_admin.pedido`. Dulce Bebé lo muestra y tiene la ruta.

import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { formatearFechaHoraString, formatearMoneda, formatearNumero } from "@olula/lib/dominio.ts";
import { useState } from "react";
import { Link } from "react-router";
import { EstadoPedidoTienda } from "../componentes/EstadoPedidoTienda.tsx";
import { DireccionPedidoTienda, PedidoTienda } from "../diseño.ts";
import { lineasDireccion, textoComprador, textoDocumento, urlDocumento } from "../dominio.ts";
import { getPedidoTienda } from "../infraestructura.ts";
import "./DetallePedidoTienda.css";

export const DetallePedidoTienda = ({ id, cerrar }: { id?: string; cerrar: () => void }) => {
    const [pedido, setPedido] = useState<PedidoTienda | null>(null);

    if (!id) return null;

    return (
        <Detalle<PedidoTienda>
            id={id}
            entidad={pedido}
            setEntidad={setPedido}
            cargar={getPedidoTienda}
            obtenerTitulo={textoComprador}
            obtenerEstado={(p) => <EstadoPedidoTienda estado={p.estado} />}
            obtenerDatosClave={(p) => [
                { etiqueta: "Fecha", valor: p.fecha ? formatearFechaHoraString(p.fecha) : "" },
                { etiqueta: "Total", valor: formatearMoneda(p.total, p.divisa) },
                { etiqueta: "Documento", valor: <Documento pedido={p} /> },
            ]}
            cerrarDetalle={cerrar}
        >
            {pedido && <ContenidoPedido pedido={pedido} />}
        </Detalle>
    );
};

const Documento = ({ pedido }: { pedido: PedidoTienda }) => {
    const url = urlDocumento(pedido.documento);
    const texto = textoDocumento(pedido.documento);
    return url ? <Link to={url}>{texto}</Link> : <>{texto}</>;
};

const Direccion = ({ titulo, direccion }: { titulo: string; direccion: DireccionPedidoTienda | null }) => {
    const lineas = lineasDireccion(direccion);
    if (lineas.length === 0) return null;
    return (
        <div>
            <h4>{titulo}</h4>
            {lineas.map((linea) => (
                <p key={linea}>{linea}</p>
            ))}
        </div>
    );
};

const ContenidoPedido = ({ pedido }: { pedido: PedidoTienda }) => (
    <div className="DetallePedidoTienda">
        {pedido.error && <QAviso variante="error">{pedido.error}</QAviso>}

        <section className="DetallePedidoTienda-grupo">
            <h3>Comprador</h3>
            <p>{[pedido.comprador, pedido.idFiscal].filter(Boolean).join(" · ")}</p>
            <p>{[pedido.email, pedido.telefono].filter(Boolean).join(" · ")}</p>
            <p>{[pedido.formaPago, pedido.formaEnvio].filter(Boolean).join(" · ")}</p>
            <div className="DetallePedidoTienda-direcciones">
                <Direccion titulo="Facturación" direccion={pedido.direccionFacturacion} />
                <Direccion titulo="Envío" direccion={pedido.direccionEnvio} />
            </div>
        </section>

        {pedido.dedicatoria && (
            <section className="DetallePedidoTienda-grupo">
                <h3>Dedicatoria</h3>
                <blockquote className="DetallePedidoTienda-dedicatoria">{pedido.dedicatoria}</blockquote>
            </section>
        )}

        <section className="DetallePedidoTienda-grupo">
            <h3>Productos</h3>
            <table className="DetallePedidoTienda-lineas">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {pedido.lineas.map((linea) => (
                        <tr key={linea.id}>
                            <td>
                                {linea.descripcion}
                                <span className="DetallePedidoTienda-referencia">{linea.referencia}</span>
                            </td>
                            <td>{formatearNumero(linea.cantidad)}</td>
                            <td>{formatearMoneda(linea.precio, pedido.divisa)}</td>
                            <td>{formatearMoneda(linea.total, pedido.divisa)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={3}>Base</td>
                        <td>{formatearMoneda(pedido.neto, pedido.divisa)}</td>
                    </tr>
                    <tr>
                        <td colSpan={3}>IVA</td>
                        <td>{formatearMoneda(pedido.totalIva, pedido.divisa)}</td>
                    </tr>
                    <tr>
                        <th colSpan={3}>Total</th>
                        <th>{formatearMoneda(pedido.total, pedido.divisa)}</th>
                    </tr>
                </tfoot>
            </table>
        </section>
    </div>
);

import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { formatearFechaHoraString, formatearFechaString, formatearMoneda, formatearNumero } from "@olula/lib/dominio.ts";
import { Link } from "react-router";
import { urlPedidoTienda } from "#/tienda_admin/pedido/dominio.ts";
import { RegaloListaRegalos } from "../diseño.ts";

export const TabRegalos = ({ regalos }: { regalos: RegaloListaRegalos[] }) => (
    <div className="TabRegalos">
        {regalos.length === 0 ? (
            <QAviso variante="info">Todavía nadie ha comprado productos de esta lista.</QAviso>
        ) : (
            regalos.map((regalo) => <Regalo key={regalo.carritoId} regalo={regalo} />)
        )}
    </div>
);

const formatearFecha = (fecha: string) =>
    fecha.length > 10 ? formatearFechaHoraString(fecha) : formatearFechaString(fecha);

const Regalo = ({ regalo }: { regalo: RegaloListaRegalos }) => (
    <article className="TabRegalos-regalo">
        <header className="TabRegalos-cabecera">
            <strong>{regalo.comprador || "Sin nombre"}</strong>
            {regalo.fecha && <span>{formatearFecha(regalo.fecha)}</span>}
            <span>{formatearMoneda(regalo.total, "EUR")}</span>
            {regalo.formaEnvio && (
                <QEtiqueta variante={regalo.entregaPadres ? "primario" : "gris"}>{regalo.formaEnvio}</QEtiqueta>
            )}
            <Link className="TabRegalos-ver-pedido" to={urlPedidoTienda(regalo.carritoId)}>
                Ver pedido
            </Link>
        </header>
        {(regalo.email || regalo.telefono) && (
            <p className="TabRegalos-contacto">
                {[regalo.email, regalo.telefono].filter(Boolean).join(" · ")}
            </p>
        )}
        <ul className="TabRegalos-productos">
            {regalo.productos.map((p) => (
                <li key={p.lineaId}>
                    {formatearNumero(p.cantidad)} × {p.descripcion}{" "}
                    <span className="TabRegalos-referencia">{p.referencia}</span>
                </li>
            ))}
        </ul>
        {regalo.dedicatoria ? (
            <blockquote className="TabRegalos-dedicatoria">{regalo.dedicatoria}</blockquote>
        ) : (
            <p className="TabRegalos-sin-dedicatoria">Sin dedicatoria</p>
        )}
    </article>
);

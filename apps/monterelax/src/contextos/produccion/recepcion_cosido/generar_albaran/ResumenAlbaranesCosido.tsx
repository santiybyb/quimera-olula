import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { AlbaranCosidoPrevisto } from "../diseño.ts";
import {
    faltaTarifa,
    importeAlbaranes,
    seGeneraAlbaran,
    totalUnidadesAlbaranes,
} from "../dominio.ts";
import "./ResumenAlbaranesCosido.css";

const plural = (n: number, singular: string, varios: string) =>
    `${n} ${n === 1 ? singular : varios}`;

const euros = (n: number) =>
    n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

const clave = (a: AlbaranCosidoPrevisto) => `${a.cosedorId}|${a.proveedorId ?? ""}`;

/**
 * Resumen de los albaranes de cosido que saldrían de la selección, uno por
 * cosedor y proveedor. Los cosedores sin proveedor y los albaranes con alguna
 * unidad sin tarifa de cosido se informan pero no se generan. «Generar» crea
 * el resto; si no queda ninguno, solo se puede cerrar.
 */
export const ResumenAlbaranesCosido = ({
    albaranes,
    publicar,
}: {
    albaranes: AlbaranCosidoPrevisto[];
    publicar: EmitirEvento;
}) => {
    const generables = albaranes.filter(seGeneraAlbaran);
    const sinProveedor = albaranes.filter((a) => a.proveedorId === null);
    const sinTarifa = albaranes.filter(faltaTarifa);
    const total = totalUnidadesAlbaranes(generables);

    return (
        <QModalConfirmacion
            nombre="resumenAlbaranesCosido"
            abierto={true}
            titulo="Generar albaranes de cosido"
            onCerrar={() => publicar("generacion_albaran_cancelada")}
            onAceptar={() =>
                publicar(
                    generables.length > 0
                        ? "generacion_albaran_confirmada"
                        : "generacion_albaran_cancelada"
                )
            }
            labelAceptar={generables.length > 0 ? "Generar" : "Cerrar"}
            mostrarCancelar={generables.length > 0}
        >
            <div className="ResumenAlbaranesCosido">
                <p>
                    {generables.length > 0 ? (
                        <>
                            Se generarán{" "}
                            <strong>{plural(generables.length, "albarán", "albaranes")}</strong> con{" "}
                            <strong>{plural(total, "unidad", "unidades")}</strong> por{" "}
                            <strong>{euros(importeAlbaranes(generables))}</strong>.
                        </>
                    ) : (
                        "No se generará ningún albarán."
                    )}
                </p>

                {generables.length > 0 && (
                    <table>
                        <thead>
                            <tr>
                                <th>Proveedor</th>
                                <th>Cosedor</th>
                                <th className="numero">Unidades</th>
                                <th className="numero">Importe</th>
                            </tr>
                        </thead>
                        <tbody>
                            {generables.map((a) => (
                                <tr key={clave(a)}>
                                    <td>
                                        {a.proveedorId} · {a.proveedor ?? ""}
                                    </td>
                                    <td>{a.cosedor}</td>
                                    <td className="numero" title={a.unidades.join(", ")}>
                                        {a.unidades.length}
                                    </td>
                                    <td className="numero">{euros(a.importe)}</td>
                                </tr>
                            ))}
                        </tbody>
                        {generables.length > 1 && (
                            <tfoot>
                                <tr>
                                    <td colSpan={2}>Total</td>
                                    <td className="numero">{total}</td>
                                    <td className="numero">{euros(importeAlbaranes(generables))}</td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                )}

                {sinTarifa.length > 0 && (
                    <QAviso variante="error">
                        <p>No se generan (unidades sin tarifa de cosido del proveedor):</p>
                        <ul>
                            {sinTarifa.map((a) => (
                                <li key={clave(a)}>
                                    {a.proveedorId} · {a.proveedor ?? ""} ({a.cosedor}):
                                    <ul>
                                        {a.sinTarifa.map((m) => (
                                            <li
                                                key={`${m.modelo}|${m.configuracion ?? ""}`}
                                                title={m.unidades.join(", ")}
                                            >
                                                {m.modelo}
                                                {m.configuracion ? `, ${m.configuracion}` : ""}:{" "}
                                                {plural(m.unidades.length, "unidad", "unidades")}
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ul>
                    </QAviso>
                )}

                {sinProveedor.length > 0 && (
                    <QAviso variante="advertencia">
                        <p>
                            No se albaranan (cosedor sin proveedor asociado):
                        </p>
                        <ul>
                            {sinProveedor.map((a) => (
                                <li key={clave(a)} title={a.unidades.join(", ")}>
                                    {a.cosedor}: {plural(a.unidades.length, "unidad", "unidades")}
                                </li>
                            ))}
                        </ul>
                    </QAviso>
                )}
            </div>
        </QModalConfirmacion>
    );
};

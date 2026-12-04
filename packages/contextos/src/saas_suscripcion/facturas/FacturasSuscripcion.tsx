import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { Factura } from "../diseño.ts";
import { estadoFactura, periodoFactura, totalFactura } from "../dominio.ts";
import { useTSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

export const FacturasSuscripcion = ({ facturas }: { facturas: Factura[] }) => {
    const t = useTSuscripcion();
    return (
        <section className="susc-seccion" aria-labelledby="susc-facturas">
            <h3 id="susc-facturas">{t("pagina.facturas")}</h3>
            {facturas.length === 0 ? (
                <p className="susc-secundario">{t("pagina.sinFacturas")}</p>
            ) : (
                <div className="susc-tabla-wrap">
                    <table className="susc-tabla">
                        <thead>
                            <tr>
                                <th>{t("pagina.periodo")}</th>
                                <th>{t("pagina.concepto")}</th>
                                <th className="susc-importe">{t("pagina.totalIvaIncl")}</th>
                                <th>{t("pagina.estado")}</th>
                                <th>{t("pagina.factura")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {facturas.map((f) => {
                                const estado = estadoFactura(f);
                                return (
                                    <tr key={f.id}>
                                        <td>{periodoFactura(f)}</td>
                                        <td>{f.concepto}</td>
                                        <td className="susc-importe">{totalFactura(f)}</td>
                                        <td><QEtiqueta variante={estado.variante}>{estado.texto}</QEtiqueta></td>
                                        <td>
                                            {f.numeroFactura ?? "—"}
                                            {f.urlPdf && (
                                                <>
                                                    {" "}
                                                    <a href={f.urlPdf} target="_blank" rel="noreferrer">{t("pagina.descargarPdf")}</a>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
};

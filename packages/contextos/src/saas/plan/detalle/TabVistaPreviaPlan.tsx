import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { Catalogo } from "../../catalogo/diseño.js";
import { formatearImporte } from "../../comun/dominio.js";
import { Plan } from "../diseño.js";
import { etiquetaModoMcp, modulosExtra, modulosIncluidos, precioExtraEfectivo } from "../dominio.js";
import "./TabVistaPreviaPlan.css";
import { useTSaas } from "../../i18n/index.ts";

/** Tarjeta del plan como la vería el cliente, y los avisos comerciales del plan guardado. */
export const TabVistaPreviaPlan = ({
    plan,
    guardado,
    catalogo,
}: {
    plan: Plan;
    /** Plan tal como está en el servidor: los avisos se refieren a él, no al borrador. */
    guardado: Plan;
    catalogo: Catalogo;
}) => {
    const t = useTSaas();
    const nombreModulo = (id: string) => catalogo.modulos.find((m) => m.id === id)?.nombre ?? id;
    const incluidos = modulosIncluidos(plan);
    const extras = modulosExtra(plan);

    return (
        <div className="TabVistaPreviaPlan">
            <div className={`tarjeta-plan-previa${plan.destacado ? " destacado" : ""}`}>
                <div className="tarjeta-plan-cabecera">
                    <h3>{plan.nombre || t("plan.sinNombre")}</h3>
                    {plan.destacado && <QEtiqueta variante="primario">{t("plan.destacado")}</QEtiqueta>}
                </div>
                {plan.descripcion && <p className="tarjeta-plan-descripcion">{plan.descripcion}</p>}
                <div className="tarjeta-plan-precio">
                    <span className="precio-mensual">{formatearImporte(plan.precio.mensual)}</span>
                    <span>{t("plan.porMes")}</span>
                    <div className="precio-anual">{t("plan.oPorAnio", { precio: formatearImporte(plan.precio.anual) })}</div>
                </div>
                {plan.diasPrueba > 0 && <div>{t("plan.diasDePrueba", { dias: plan.diasPrueba })}</div>}

                <h4>{t("plan.incluye")}</h4>
                <ul>
                    {incluidos.map((m) => (
                        <li key={m.moduloId}>
                            {nombreModulo(m.moduloId)}
                            {m.opciones.mcpModo && ` (${etiquetaModoMcp[m.opciones.mcpModo]})`}
                        </li>
                    ))}
                    {incluidos.length === 0 && <li>{t("plan.ningunModuloCorto")}</li>}
                </ul>

                <h4>{t("catalogo.limites")}</h4>
                <ul>
                    {plan.limites.map((l) => {
                        const limite = catalogo.limites.find((c) => c.id === l.limiteId);
                        return (
                            <li key={l.limiteId}>
                                {l.valor === null ? t("plan.ilimitados") : l.valor} {limite?.unidad ?? l.limiteId}
                                {limite?.tipo === "consumo_mensual" ? t("plan.alMes") : ""}
                                {l.ampliable ? t("plan.ampliableParentesis") : ""}
                            </li>
                        );
                    })}
                </ul>

                {extras.length > 0 && (
                    <>
                        <h4>{t("plan.modulosExtra")}</h4>
                        <ul>
                            {extras.map((m) => {
                                const precio = precioExtraEfectivo(m, catalogo.modulos.find((c) => c.id === m.moduloId));
                                return (
                                    <li key={m.moduloId}>
                                        {nombreModulo(m.moduloId)}
                                        {precio && t("plan.precioMes", { precio: formatearImporte(precio.mensual) })}
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}

                <div className="tarjeta-plan-estado">
                    <QEtiqueta variante={plan.publico ? "exito" : "neutro"}>{plan.publico ? t("comun.publico") : t("plan.privado")}</QEtiqueta>{" "}
                    <QEtiqueta variante={plan.activo ? "exito" : "gris"}>{plan.activo ? t("comun.activo") : t("plan.archivado")}</QEtiqueta>
                </div>
            </div>

            <h4>{t("plan.avisosGuardado")}</h4>
            {guardado.avisos.length === 0 && <p>{t("plan.sinAvisos")}</p>}
            {guardado.avisos.map((aviso, i) => (
                <QAviso variante="advertencia" key={i}>{aviso}</QAviso>
            ))}
        </div>
    );
};

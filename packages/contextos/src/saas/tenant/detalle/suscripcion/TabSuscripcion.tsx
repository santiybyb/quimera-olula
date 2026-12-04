import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { DatosSuscripcion } from "../../suscripcion/diseño.js";
import {
    etiquetaEstadoSuscripcion, etiquetaOrigenModulo, etiquetaPeriodicidad, puedePasarASoloLectura,
    puedeReactivarSuscripcion, varianteEstadoSuscripcion, varianteOrigenModulo,
} from "../../suscripcion/dominio.js";
import { DatosFiscalesSuscripcion } from "./DatosFiscalesSuscripcion.js";
import { CondicionesSuscripcion } from "./CondicionesSuscripcion.js";
import { CuotaSuscripcion } from "./CuotaSuscripcion.js";
import { FacturasSuscripcion } from "./FacturasSuscripcion.js";
import { LimitesSuscripcion } from "./LimitesSuscripcion.js";
import "./TabSuscripcion.css";
import { useTSaas } from "../../../i18n/index.ts";

const fecha = (f: string | null) => (f ? formatearFechaString(f) : "");

/**
 * Pestaña «Suscripción» de la ficha de empresa. Con `suscripcion` null la empresa no tiene
 * límites: solo se ofrece asignarle un plan.
 */
export const TabSuscripcion = ({
    datos,
    error,
    editable,
    publicar,
}: {
    datos: DatosSuscripcion | null;
    error: string;
    editable: boolean;
    publicar: EmitirEvento;
}) => {
    const t = useTSaas();
    if (!datos) {
        return (
            <div className="TabSuscripcion">
                <p>{error ? t("suscripcion.noSePudoCargarError", { error }) : t("suscripcion.cargando")}</p>
            </div>
        );
    }

    const s = datos.suscripcion;
    if (!s) {
        return (
            <div className="TabSuscripcion">
                <p>{t("suscripcion.sinSuscripcion")}</p>
                <div className="maestro-botones">
                    <QBoton deshabilitado={!editable} onClick={() => publicar("cambiar_plan_solicitado")}>
                        {t("suscripcion.asignarPlan")}
                    </QBoton>
                </div>
                {datos.datosFiscales && (
                    <DatosFiscalesSuscripcion datos={datos.datosFiscales} editable={editable} publicar={publicar} />
                )}
            </div>
        );
    }

    const pasarela = datos.pasarelas.find((p) => p.id === s.pasarelaId)?.nombre ?? s.pasarelaId ?? t("suscripcion.ninguna");
    const programado = s.cambioProgramado;

    return (
        <div className="TabSuscripcion">
            <dl className="resumen-suscripcion">
                <dt>{t("suscripcion.plan")}</dt><dd>{datos.plan?.nombre ?? s.planId}</dd>
                <dt>{t("suscripcion.periodicidad")}</dt><dd>{etiquetaPeriodicidad[s.periodicidad]}</dd>
                <dt>{t("suscripcion.estado")}</dt>
                <dd>
                    <QEtiqueta variante={varianteEstadoSuscripcion(s.estado)}>
                        {etiquetaEstadoSuscripcion[s.estado] ?? s.estado}
                    </QEtiqueta>
                    {s.impagadaDesde && t("suscripcion.desdeFecha", { fecha: fecha(s.impagadaDesde) })}
                </dd>
                <dt>{t("suscripcion.pasarela")}</dt>
                <dd>{pasarela}{s.tieneMetodoPago ? t("suscripcion.conMetodoPago") : t("suscripcion.sinMetodoPago")}</dd>
                <dt>{t("suscripcion.periodoActual")}</dt><dd>{t("suscripcion.periodoDesdeHasta", { desde: fecha(s.inicioPeriodo), hasta: fecha(s.finPeriodo) })}</dd>
                {s.finPrueba && <><dt>{t("suscripcion.finPrueba")}</dt><dd>{fecha(s.finPrueba)}</dd></>}
                {programado && (
                    <>
                        <dt>{t("suscripcion.cambioProgramado")}</dt>
                        <dd>
                            {t("suscripcion.planProgramado", { plan: programado.planId, periodicidad: etiquetaPeriodicidad[programado.periodicidad] })}
                            {programado.modulos.length > 0 && t("suscripcion.modulosProgramados", { lista: programado.modulos.join(", ") })}
                        </dd>
                    </>
                )}
                {s.cancelarAlFin && (
                    <><dt>{t("suscripcion.cancelacion")}</dt><dd><QEtiqueta variante="advertencia">{t("suscripcion.cancelacionPendiente")}</QEtiqueta></dd></>
                )}
                {datos.mandatoSepa && (
                    <><dt>{t("suscripcion.mandatoSepa")}</dt><dd>{datos.mandatoSepa.titular} · {datos.mandatoSepa.iban}</dd></>
                )}
            </dl>

            <div className="maestro-botones">
                <QBoton deshabilitado={!editable} onClick={() => publicar("cambiar_plan_solicitado")}>
                    {t("suscripcion.cambiarPlan")}
                </QBoton>
                {puedePasarASoloLectura(s) && (
                    <QBoton variante="borde" advertencia deshabilitado={!editable}
                        onClick={() => publicar("estado_suscripcion_solicitado", "solo_lectura")}>
                        {t("suscripcion.pasarSoloLectura")}
                    </QBoton>
                )}
                {puedeReactivarSuscripcion(s) && (
                    <QBoton variante="borde" deshabilitado={!editable}
                        onClick={() => publicar("estado_suscripcion_solicitado", "activa")}>
                        {t("plan.reactivar")}
                    </QBoton>
                )}
            </div>

            {datos.cuota && <CuotaSuscripcion titulo={t("suscripcion.cuota")} cuota={datos.cuota} />}
            {datos.cuotaProgramada && <CuotaSuscripcion titulo={t("suscripcion.cuotaProgramada")} cuota={datos.cuotaProgramada} />}

            {datos.derechos && (
                <>
                    <LimitesSuscripcion limites={datos.derechos.limites} excepciones={datos.excepciones}
                        editable={editable} publicar={publicar} />

                    <h4>{t("suscripcion.modulosOrigen")}</h4>
                    {datos.derechos.modulos.map((m) => (
                        <div className="modulo-origen" key={m.id}>
                            <span>{m.nombre}</span>
                            <QEtiqueta variante={varianteOrigenModulo(m.origen)}>{etiquetaOrigenModulo(m.origen)}</QEtiqueta>
                        </div>
                    ))}
                    {datos.derechos.mcpModo && <p>{t("suscripcion.conectorMcp", { modo: datos.derechos.mcpModo })}</p>}
                </>
            )}

            <FacturasSuscripcion facturas={datos.facturas} publicar={publicar} />

            {datos.datosFiscales && (
                <DatosFiscalesSuscripcion datos={datos.datosFiscales} editable={editable} publicar={publicar} />
            )}

            <CondicionesSuscripcion suscripcion={s} pasarelas={datos.pasarelas} editable={editable} publicar={publicar} />
        </div>
    );
};

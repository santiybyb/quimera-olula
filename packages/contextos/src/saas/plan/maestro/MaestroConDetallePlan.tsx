import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { useEffect, useMemo } from "react";
import { CrearPlan } from "../crear/CrearPlan.js";
import { DetallePlan } from "../detalle/DetallePlan.js";
import { Plan } from "../diseño.js";
import { contextoMaestroPlanInicial } from "./maestro.js";
import { getMaquina } from "./maquina.js";
import { tSaas, useTSaas } from "../../i18n/index.ts";

const metaTablaPlan = (): MetaTabla<Plan> => [
    { id: "nombre", cabecera: tSaas("comun.nombre"), estilo: "destacado" },
    { id: "precioMensual", cabecera: tSaas("catalogo.mensual"), tipo: "moneda" },
    { id: "precioAnual", cabecera: tSaas("catalogo.anual"), tipo: "moneda" },
    {
        id: "publico",
        cabecera: tSaas("plan.visibilidad"),
        render: (p: Plan) => (
            <QEtiqueta variante={p.publico ? "exito" : "neutro"}>{p.publico ? tSaas("comun.publico") : tSaas("plan.privado")}</QEtiqueta>
        ),
    },
    {
        id: "activo",
        cabecera: tSaas("plan.estado"),
        render: (p: Plan) => (
            <QEtiqueta variante={p.activo ? "exito" : "gris"}>{p.activo ? tSaas("comun.activo") : tSaas("plan.archivado")}</QEtiqueta>
        ),
    },
    {
        id: "destacado",
        cabecera: tSaas("plan.destacado"),
        render: (p: Plan) => (p.destacado ? <QEtiqueta variante="primario">{tSaas("plan.destacado")}</QEtiqueta> : ""),
    },
];

export const MaestroConDetallePlan = () => {
    const t = useTSaas();
    const { ctx, emitir } = useMaquina(getMaquina, contextoMaestroPlanInicial);
    const { estado, planes, catalogo, activo } = ctx;

    useEffect(() => {
        emitir("recarga_de_planes_solicitada");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Las columnas de precio leen precio.mensual / precio.anual.
    const filas = useMemo(
        () => planes.map((p) => ({ ...p, precioMensual: p.precio.mensual, precioAnual: p.precio.anual })),
        [planes]
    );
    const planActivo = planes.find((p) => p.id === activo);
    const idsExistentes = useMemo(() => planes.map((p) => p.id), [planes]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const meta = useMemo(() => metaTablaPlan(), [t]);

    return (
        <div className="Plan">
            <MaestroDetalle<Plan>
                Maestro={
                    <>
                        <h2>{t("plan.planes")}</h2>
                        <div className="maestro-botones">
                            <QBoton onClick={() => emitir("crear_plan_solicitado")} deshabilitado={!catalogo}>
                                {t("plan.nuevoPlan")}
                            </QBoton>
                            <QBoton variante="borde" onClick={() => emitir("recarga_de_planes_solicitada")}>
                                {t("plan.recargar")}
                            </QBoton>
                        </div>
                        <QTabla<Plan>
                            metaTabla={meta}
                            datos={filas}
                            totalEntidades={filas.length}
                            cargando={false}
                            orden={[]}
                            seleccionadaId={activo ?? undefined}
                            onSeleccion={(p) => emitir("plan_seleccionado", p)}
                        />
                    </>
                }
                Detalle={
                    planActivo && catalogo
                        ? <DetallePlan plan={planActivo} catalogo={catalogo} idsExistentes={idsExistentes} publicar={emitir} />
                        : null
                }
                seleccionada={activo ?? undefined}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && catalogo && (
                <CrearPlan publicar={emitir} catalogo={catalogo} idsExistentes={idsExistentes} />
            )}
        </div>
    );
};

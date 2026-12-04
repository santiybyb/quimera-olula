import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { MetaTabla, QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { EstadoBorradorJornada, PausaJornada, RegistroJornada } from "../diseño.ts";
import { BorrarPausaJornada } from "./BorrarPausaJornada.tsx";
import { CrearPausaJornada } from "./CrearPausaJornada.tsx";
import { EditarPausaJornada } from "./EditarPausaJornada.tsx";
import { tRrhh, useTRrhh } from "#/rrhh_comun/i18n/index.ts";

const metaTablaPausas: MetaTabla<PausaJornada> = [
    { id: "horaInicio", get cabecera() { return tRrhh("jornada.horaInicio"); }, tipo: "hora" },
    { id: "horaFin", get cabecera() { return tRrhh("jornada.horaFin"); }, tipo: "hora" },
    { id: "causa", get cabecera() { return tRrhh("jornada.causa"); }, tipo: "texto" },
];

export const PausasJornada = ({
    jornada,
    estadoBorrador,
    estadoDetalle,
    pausaActiva,
    publicar,
}: {
    jornada: RegistroJornada;
    estadoBorrador: EstadoBorradorJornada;
    estadoDetalle: string;
    pausaActiva: PausaJornada | null;
    publicar: EmitirEvento;
}) => {
    const t = useTRrhh();
    const esBorrador = jornada.estado === "BORRADOR";

    return (
        <div className="PausasJornada">
            <h3>{t("jornada.pausas")}</h3>
            <div className="botones maestro-botones">
                {esBorrador && estadoBorrador === "ACTIVA" && (
                    <QBoton onClick={() => publicar("crear_pausa_solicitado")}>
                        {t("jornada.anadirPausa")}
                    </QBoton>
                )}
            </div>

            <QTabla<PausaJornada>
                metaTabla={[
                    ...metaTablaPausas,
                    {
                        id: "acciones",
                        cabecera: "",
                        render: (pausa: PausaJornada) => (
                            <span className="pausas-acciones">
                                {esBorrador && (
                                    <QBoton
                                        tamaño="pequeño"
                                        variante="borde"
                                        onClick={() => publicar("editar_pausa_solicitado", pausa)}
                                    >
                                        {t("jornada.editar")}
                                    </QBoton>
                                )}
                                {esBorrador && (
                                    <QBoton
                                        tamaño="pequeño"
                                        variante="borde"
                                        advertencia
                                        onClick={() => publicar("borrar_pausa_solicitado", pausa)}
                                    >
                                        {t("jornada.borrar")}
                                    </QBoton>
                                )}
                            </span>
                        ),
                    },
                ]}
                datos={jornada.pausas}
                cargando={false}
                orden={[]}
            />

            {estadoDetalle === "CREANDO_PAUSA" && (
                <CrearPausaJornada publicar={publicar} jornada={jornada} />
            )}
            {estadoDetalle === "EDITANDO_PAUSA" && pausaActiva && (
                <EditarPausaJornada
                    publicar={publicar}
                    jornada={jornada}
                    pausa={pausaActiva}
                />
            )}
            {estadoDetalle === "BORRANDO_PAUSA" && pausaActiva && (
                <BorrarPausaJornada
                    publicar={publicar}
                    jornada={jornada}
                    pausa={pausaActiva}
                />
            )}
        </div>
    );
};

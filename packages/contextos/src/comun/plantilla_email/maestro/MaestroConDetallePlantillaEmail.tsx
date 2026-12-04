import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { puede } from "@olula/lib/dominio.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { useEffect, useMemo } from "react";
import { CrearPlantillaEmail } from "../crear/CrearPlantillaEmail.tsx";
import { DetallePlantillaEmail } from "../detalle/DetallePlantillaEmail.tsx";
import { PlantillaEmail } from "../diseño.ts";
import { REGLA_PLANTILLA_EMAIL } from "../dominio.ts";
import { criteriaPlantillasEmailDefecto, metaFiltroPlantillaEmail, metaTablaPlantillaEmail } from "./diseño.ts";
import { getMaquina } from "./maquina.ts";
import { useTComun } from "../../i18n/index.ts";

/** Plantillas de email (Eneboo `plantillasemail.ui`, extensión envio_mail), en Organización > Tablas generales. */
export const MaestroConDetallePlantillaEmail = () => {

    const t = useTComun();
    const criteriaInicial = useMemo(criteriaPlantillasEmailDefecto, []);

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        plantillasEmail: listaActivaEntidadesInicial<PlantillaEmail>(undefined, criteriaInicial),
    });

    const { estado, plantillasEmail } = ctx;

    const autorizado = puede(REGLA_PLANTILLA_EMAIL);

    useEffect(() => {
        if (!autorizado) return;
        emitir("recarga_de_plantillas_email_solicitada", plantillasEmail.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!autorizado) {
        return <p>{t("plantillaEmail.noTienesPermisoParaVerLas")}</p>;
    }

    return (
        <div className="PlantillaEmail">
            <MaestroDetalle<PlantillaEmail>
                seleccionada={plantillasEmail.activo}
                Maestro={
                    <>
                        <h2>{t("plantillaEmail.plantillasEmail")}</h2>
                        <Listado<PlantillaEmail>
                            metaTabla={metaTablaPlantillaEmail}
                            metaFiltro={metaFiltroPlantillaEmail}
                            criteria={plantillasEmail.criteria}
                            modoInicial="tabla"
                            entidades={plantillasEmail.lista}
                            totalEntidades={plantillasEmail.total}
                            seleccionada={plantillasEmail.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_plantilla_email_solicitado")}>
                                        {t("plantillaEmail.nuevaPlantillaEmail")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("plantilla_email_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetallePlantillaEmail id={plantillasEmail.activo} publicar={emitir} />}
            />

            {estado === "CREANDO" && <CrearPlantillaEmail publicar={emitir} />}
        </div>
    );
};

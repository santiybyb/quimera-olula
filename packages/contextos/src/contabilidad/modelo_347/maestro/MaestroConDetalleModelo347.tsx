import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { puede } from "@olula/lib/dominio.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { useEffect, useMemo } from "react";
import { CrearModelo347 } from "../crear/CrearModelo347.tsx";
import { DetalleModelo347 } from "../detalle/DetalleModelo347.tsx";
import { Modelo347 } from "../diseño.ts";
import { REGLA_MODELO_347 } from "../dominio.ts";
import {
    criteriaModelos347Defecto,
    metaFiltroModelo347,
    metaTablaModelo347,
} from "./diseño.ts";
import { getMaquina } from "./maquina.ts";
import { useTContabilidad } from "../../i18n/index.ts";

/** Modelo 347: declaración anual de operaciones con terceros (Eneboo co_mastermodelo347). */
export const MaestroConDetalleModelo347 = () => {
    const t = useTContabilidad();
    const criteriaInicial = useMemo(criteriaModelos347Defecto, []);

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        modelos: listaActivaEntidadesInicial<Modelo347>(undefined, criteriaInicial),
    });

    const { estado, modelos } = ctx;
    const autorizado = puede(REGLA_MODELO_347);

    useEffect(() => {
        if (!autorizado) return;
        emitir("recarga_de_modelos_347_solicitada", modelos.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!autorizado) {
        return <p>{t("modelo_347.noTienesPermiso")}</p>;
    }

    return (
        <div className="Modelo347">
            <MaestroDetalle<Modelo347>
                seleccionada={modelos.activo}
                Maestro={
                    <>
                        <h2>{t("modelo_347.titulo")}</h2>
                        <Listado<Modelo347>
                            metaTabla={metaTablaModelo347}
                            metaFiltro={metaFiltroModelo347}
                            criteria={modelos.criteria}
                            modoInicial="tabla"
                            entidades={modelos.lista}
                            totalEntidades={modelos.total}
                            seleccionada={modelos.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_modelo_347_solicitado")}>
                                        {t("modelo_347.nuevo")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("modelo_347_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetalleModelo347 id={modelos.activo} publicar={emitir} />}
            />

            {estado === "CREANDO" && <CrearModelo347 publicar={emitir} />}
        </div>
    );
};

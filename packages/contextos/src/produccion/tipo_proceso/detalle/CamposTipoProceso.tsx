import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { useState } from "react";
import { PropsCamposDetalle } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { CopiarTipoProceso } from "../copiar/CopiarTipoProceso.tsx";
import { TipoProceso } from "../diseño.ts";
import { LONGITUD_DESCRIPCION_TIPO_PROCESO, TIPOS_PRODUCCION, textoUnidad, UNIDADES } from "../dominio.ts";
import { SecuenciasTipoProceso } from "./SecuenciasTipoProceso.tsx";
import { TareasTipoProceso } from "./TareasTipoProceso.tsx";
import { useTProduccion } from "../../i18n/index.ts";

/** Datos del tipo de proceso (autoguardado), aviso si está incompleto, tareas, secuencias y copia. */
export const CamposTipoProceso = ({ modelo, entidad, recargar, publicar }: PropsCamposDetalle<TipoProceso>) => {
    const t = useTProduccion();
    const [copiando, setCopiando] = useState(false);

    return (
        <>
            <div className="maestro-botones">
                <QBoton onClick={() => setCopiando(true)}>{t("tipo_proceso.copiarTipoProceso")}</QBoton>
            </div>

            {!entidad.completo && (
                <QAviso variante="advertencia" className="aviso-incompleto">
                    <div>
                        <strong>{t("tipo_proceso.incompleto")}</strong>{t("tipo_proceso.incompletoNota")}
                        <ul>
                            {entidad.motivosIncompleto.map((m) => <li key={m}>{m}</li>)}
                        </ul>
                    </div>
                </QAviso>
            )}

            <quimera-formulario>
                <QInput label={t("comun.codigo")} nombre="id" valor={entidad.id} soloLectura />
                <QInput label={t("comun.descripcion")} {...modelo.uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_TIPO_PROCESO} />
                <QInput label={t("tipo_proceso.tiempoMedioSegundos")} {...modelo.uiProps("tiempoMedio")} />
                <QSelect label={t("tipo_proceso.unidad")} {...modelo.uiProps("unidad")} opciones={UNIDADES} />
                <QInput label={t("tipo_proceso.tiempoEn", { unidad: textoUnidad(entidad.unidad).toLowerCase() })} nombre="tiempoUnidad"
                    valor={entidad.tiempoUnidad === null ? "" : String(Math.round(entidad.tiempoUnidad * 100) / 100)}
                    soloLectura />
                <QSelect label={t("tipo_proceso.tipoDeProduccion")} {...modelo.uiProps("tipoProduccion")} opciones={TIPOS_PRODUCCION} />
                <QCheckbox label={t("tipo_proceso.generarTodas")} {...modelo.uiProps("generarTodas")} />
                <QCheckbox label={t("tipo_proceso.fabricacion")} {...modelo.uiProps("fabricacion")} />
                <QCheckbox label={t("tipo_proceso.secuencial")} {...modelo.uiProps("secuencial")} />
            </quimera-formulario>

            <TareasTipoProceso tipo={entidad} recargar={recargar} />
            <SecuenciasTipoProceso tipo={entidad} recargar={recargar} />

            {copiando && (
                <CopiarTipoProceso
                    tipo={entidad}
                    cerrar={() => setCopiando(false)}
                    copiado={async (id) => {
                        setCopiando(false);
                        await publicar("entidad_creada", id);
                    }}
                />
            )}
        </>
    );
};

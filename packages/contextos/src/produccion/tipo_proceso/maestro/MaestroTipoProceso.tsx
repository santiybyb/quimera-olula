import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { siONada } from "../../comun/dominio.ts";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { CamposTipoProceso } from "../detalle/CamposTipoProceso.tsx";
import { TipoProceso } from "../diseño.ts";
import {
    LONGITUD_CODIGO_TIPO_PROCESO,
    LONGITUD_DESCRIPCION_TIPO_PROCESO,
    metaNuevoTipoProceso,
    metaTipoProceso,
    nuevoTipoProcesoVacio,
    TIPOS_PRODUCCION,
    tipoProcesoVacio,
    textoTipoProduccion,
    UNIDADES,
} from "../dominio.ts";
import { deleteTipoProceso, getTipoProceso, getTiposProceso, patchTipoProceso, postTipoProceso } from "../infraestructura.ts";
import "./MaestroTipoProceso.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const metaTabla: MetaTabla<TipoProceso> = [
    { id: "id", get cabecera() { return tProduccion("comun.codigo"); }, estilo: "secundario", ancho: "18%" },
    { id: "descripcion", get cabecera() { return tProduccion("comun.descripcion"); }, estilo: "destacado" },
    { id: "tipo_produccion", get cabecera() { return tProduccion("tipo_proceso.produccion"); }, render: (t) => textoTipoProduccion(t.tipoProduccion) },
    { id: "fabricacion", get cabecera() { return tProduccion("tipo_proceso.fabricacion"); }, render: (t) => siONada(t.fabricacion) },
    { id: "secuencial", get cabecera() { return tProduccion("tipo_proceso.secuencial"); }, render: (t) => siONada(t.secuencial) },
];

const consultas = { getUno: getTipoProceso, getLista: getTiposProceso };

const guardar = (t: TipoProceso) =>
    patchTipoProceso(t.id, {
        descripcion: t.descripcion, tiempoMedio: t.tiempoMedio, unidad: t.unidad, tipoProduccion: t.tipoProduccion,
        generarTodas: t.generarTodas, secuencial: t.secuencial, fabricacion: t.fabricacion,
    });

/** Producción > Tipos de proceso (pr_tiposproceso con sus tareas y secuencias). */
export const MaestroTipoProceso = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<TipoProceso>
        clase="MaestroTipoProceso"
        titulo={t("tipo_proceso.titulo")}
        textoNuevo={t("tipo_proceso.nuevo")}
        metaTabla={metaTabla}
        consultas={consultas}
        tarjeta={(x) => (
            <div key={x.id}>
                <div>{x.id} - {x.descripcion}</div>
                <div>{textoTipoProduccion(x.tipoProduccion)}{siONada(x.secuencial) ? t("tipo_proceso.secuencialMinus") : ""}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearTipoProceso"
                titulo={t("tipo_proceso.nuevo")}
                clase="CrearTipoProceso FormTipoProceso"
                meta={metaNuevoTipoProceso}
                vacio={nuevoTipoProcesoVacio}
                crear={postTipoProceso}
                campos={({ uiProps }, focus) => (
                    <>
                        <QInput label={t("comun.codigo")} {...uiProps("id")} maxLength={LONGITUD_CODIGO_TIPO_PROCESO} ref={focus} />
                        <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_TIPO_PROCESO} />
                        <QSelect label={t("tipo_proceso.unidad")} {...uiProps("unidad")} opciones={UNIDADES} />
                        <QSelect label={t("tipo_proceso.tipoDeProduccion")} {...uiProps("tipoProduccion")} opciones={TIPOS_PRODUCCION} />
                        <QCheckbox label={t("tipo_proceso.fabricacion")} {...uiProps("fabricacion")} />
                        <QCheckbox label={t("tipo_proceso.secuencial")} {...uiProps("secuencial")} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<TipoProceso>
                id={id}
                publicar={publicar}
                clase="DetalleTipoProceso FormTipoProceso"
                getUno={getTipoProceso}
                guardar={guardar}
                vacia={tipoProcesoVacio}
                meta={metaTipoProceso}
                titulo={(x) => `${x.id} - ${x.descripcion}`}
                tituloBorrar={t("tipo_proceso.borrar")}
                mensajeBorrar={(x) => t("tipo_proceso.confirmarBorrar", { id: x.id })}
                borrar={deleteTipoProceso}
                campos={(props) => <CamposTipoProceso {...props} />}
            />
        )}
    />
    );
};

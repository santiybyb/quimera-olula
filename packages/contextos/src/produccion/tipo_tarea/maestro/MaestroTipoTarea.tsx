import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { TipoTarea } from "../diseño.ts";
import {
    LONGITUD_CODIGO_TIPO_TAREA,
    LONGITUD_DESCRIPCION_TIPO_TAREA,
    metaNuevoTipoTarea,
    metaTipoTarea,
    nuevoTipoTareaVacio,
    tipoTareaVacio,
} from "../dominio.ts";
import { deleteTipoTarea, getTipoTarea, getTiposTarea, patchTipoTarea, postTipoTarea } from "../infraestructura.ts";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const metaTabla: MetaTabla<TipoTarea> = [
    { id: "id", get cabecera() { return tProduccion("comun.codigo"); }, estilo: "secundario", ancho: "25%" },
    { id: "descripcion", get cabecera() { return tProduccion("comun.descripcion"); }, estilo: "destacado" },
    { id: "tiempo_medio", get cabecera() { return tProduccion("tipo_tarea.tiempoMedio"); }, ancho: "20%", render: (t) => t.tiempoMedio ?? "" },
];

const consultas = { getUno: getTipoTarea, getLista: getTiposTarea };

const guardar = (t: TipoTarea) => patchTipoTarea(t.id, t);

/** Producción > Tipos de tarea (pr_tipostarea). */
export const MaestroTipoTarea = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<TipoTarea>
        clase="MaestroTipoTarea"
        titulo={t("tipo_tarea.titulo")}
        textoNuevo={t("tipo_tarea.nuevo")}
        metaTabla={metaTabla}
        consultas={consultas}
        tarjeta={(x) => (
            <div key={x.id}>
                <div>{x.id}</div>
                <div>{x.descripcion}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearTipoTarea"
                titulo={t("tipo_tarea.nuevo")}
                clase="CrearTipoTarea"
                meta={metaNuevoTipoTarea}
                vacio={nuevoTipoTareaVacio}
                crear={postTipoTarea}
                campos={({ uiProps }, focus) => (
                    <>
                        <QInput label={t("comun.codigo")} {...uiProps("id")} maxLength={LONGITUD_CODIGO_TIPO_TAREA} ref={focus} />
                        <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_TIPO_TAREA} />
                        <QInput label={t("tipo_tarea.tiempoMedio")} {...uiProps("tiempoMedio")} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<TipoTarea>
                id={id}
                publicar={publicar}
                clase="DetalleTipoTarea"
                getUno={getTipoTarea}
                guardar={guardar}
                vacia={tipoTareaVacio}
                meta={metaTipoTarea}
                titulo={(x) => `${x.id} - ${x.descripcion}`}
                tituloBorrar={t("tipo_tarea.borrar")}
                mensajeBorrar={(x) => t("tipo_tarea.confirmarBorrar", { id: x.id })}
                borrar={deleteTipoTarea}
                campos={({ modelo, entidad }) => (
                    <quimera-formulario>
                        <QInput label={t("comun.codigo")} nombre="id" valor={entidad.id} soloLectura />
                        <QInput label={t("comun.descripcion")} {...modelo.uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_TIPO_TAREA} />
                        <QInput label={t("tipo_tarea.tiempoMedio")} {...modelo.uiProps("tiempoMedio")} />
                    </quimera-formulario>
                )}
            />
        )}
    />
    );
};

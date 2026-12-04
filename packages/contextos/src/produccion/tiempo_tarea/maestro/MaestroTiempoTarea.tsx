import { Articulo } from "#/almacen/comun/componentes/Articulo.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { SelectorTipoCentroCoste } from "../../tipo_centro_coste/SelectorTipoCentroCoste.tsx";
import { SelectorTareaProceso } from "../../tipo_proceso/SelectorTareaProceso.tsx";
import { TiempoTarea } from "../diseño.ts";
import {
    articuloDelTiempo,
    metaNuevoTiempoTarea,
    metaTiempoTarea,
    nuevoTiempoTareaVacio,
    tareaDelTiempo,
    tiempoTareaVacio,
} from "../dominio.ts";
import {
    deleteTiempoTarea,
    getTiemposTarea,
    getTiempoTarea,
    patchTiempoTarea,
    postTiempoTarea,
} from "../infraestructura.ts";
import { metaTablaTiempos } from "./diseño.ts";
import "./MaestroTiempoTarea.css";
import { useTProduccion } from "../../i18n/index.ts";

const consultas = { getUno: getTiempoTarea, getLista: getTiemposTarea };

const guardar = (t: TiempoTarea) => patchTiempoTarea(t.id, t);

/** Producción > Tiempos de tarea (pr_costestarea): minutos de cada tarea por tipo de centro y artículo. */
export const MaestroTiempoTarea = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<TiempoTarea>
        clase="MaestroTiempoTarea"
        titulo={t("tiempo_tarea.titulo")}
        textoNuevo={t("tiempo_tarea.nuevo")}
        metaTabla={metaTablaTiempos}
        consultas={consultas}
        tarjeta={(x) => (
            <div key={x.id}>
                <div>{tareaDelTiempo(x)}</div>
                <div>{x.tipoCentro || x.tipoCentroId} · {articuloDelTiempo(x)}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearTiempoTarea"
                titulo={t("tiempo_tarea.nuevo")}
                clase="CrearTiempoTarea FormTiempoTarea"
                meta={metaNuevoTiempoTarea}
                vacio={nuevoTiempoTareaVacio}
                crear={postTiempoTarea}
                campos={({ uiProps }) => (
                    <>
                        <SelectorTipoCentroCoste {...uiProps("tipoCentroId")} />
                        <SelectorTareaProceso {...uiProps("tareaProcesoId")} />
                        <Articulo label={t("tiempo_tarea.articuloVacioTodos")} {...uiProps("articuloId", "articulo")} opcional />
                        <QInput label={t("tiempo_tarea.tiempoInicialMin")} {...uiProps("costeInicial")} />
                        <QInput label={t("tiempo_tarea.tiempoPorUnidadMin")} {...uiProps("costeUnidad")} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<TiempoTarea>
                id={id}
                publicar={publicar}
                clase="DetalleTiempoTarea FormTiempoTarea"
                getUno={getTiempoTarea}
                guardar={guardar}
                vacia={tiempoTareaVacio}
                meta={metaTiempoTarea}
                titulo={(x) => `${x.tipoCentroId} · ${tareaDelTiempo(x)}`}
                tituloBorrar={t("tiempo_tarea.borrar")}
                mensajeBorrar={(x) => t("tiempo_tarea.confirmarBorrar", { tarea: tareaDelTiempo(x), tipoCentro: x.tipoCentroId })}
                borrar={deleteTiempoTarea}
                campos={({ modelo, entidad }) => (
                    <quimera-formulario>
                        <SelectorTipoCentroCoste {...modelo.uiProps("tipoCentroId")} descripcionActual={entidad.tipoCentro} />
                        <SelectorTareaProceso {...modelo.uiProps("tareaProcesoId")} descripcionActual={tareaDelTiempo(entidad)} />
                        <Articulo label={t("tiempo_tarea.articuloVacioTodos")} {...modelo.uiProps("articuloId", "articulo")} opcional />
                        <QInput label={t("tiempo_tarea.tiempoInicialMin")} {...modelo.uiProps("costeInicial")} />
                        <QInput label={t("tiempo_tarea.tiempoPorUnidadMin")} {...modelo.uiProps("costeUnidad")} />
                    </quimera-formulario>
                )}
            />
        )}
    />
    );
};

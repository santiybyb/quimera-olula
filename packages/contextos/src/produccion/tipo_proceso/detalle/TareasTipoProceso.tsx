import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useContext, useState } from "react";
import { FormTareaProceso, TareaProceso, TipoProceso } from "../diseño.ts";
import { esSecuencial, formDesdeTarea, marcasTarea, nuevaTareaProcesoVacia } from "../dominio.ts";
import { deleteTareaProceso, patchTareaProceso, postTareaProceso } from "../infraestructura.ts";
import { ModalTareaProceso } from "./ModalTareaProceso.tsx";
import { useTProduccion } from "../../i18n/index.ts";

type Edicion = { titulo: string; tareaId: string | null; inicial: FormTareaProceso };

/** Tareas del tipo de proceso (`pr_tipostareapro`): añadir, cambiar y quitar. */
export const TareasTipoProceso = ({
    tipo,
    recargar,
}: {
    tipo: TipoProceso;
    recargar: () => Promise<void>;
}) => {
    const t = useTProduccion();
    const { intentar } = useContext(ContextoError);
    const [edicion, setEdicion] = useState<Edicion | null>(null);
    const secuencial = esSecuencial(tipo);

    const guardar = async (tarea: FormTareaProceso) => {
        if (!edicion) return;
        if (edicion.tareaId) await patchTareaProceso(tipo.id, edicion.tareaId, tarea);
        else await postTareaProceso(tipo.id, tarea);
        setEdicion(null);
        await recargar();
    };

    const quitar = (x: TareaProceso) => async () => {
        await intentar(() => deleteTareaProceso(tipo.id, x.id));
        await recargar();
    };

    const metaTabla: MetaTabla<TareaProceso> = [
        { id: "orden", cabecera: t("comun.orden"), ancho: "8%" },
        { id: "codigo", cabecera: t("comun.codigo"), estilo: "secundario" },
        { id: "descripcion", cabecera: t("comun.descripcion"), estilo: "destacado" },
        { id: "tipoTarea", cabecera: t("tipo_proceso.tipoDeTarea"), render: (x) => x.tipoTarea || x.tipoTareaId },
        { id: "marcas", cabecera: t("tipo_proceso.marcas"), render: marcasTarea },
        {
            id: "acciones",
            cabecera: "",
            render: (x) => (
                <div className="maestro-botones">
                    <QBoton variante="texto" tamaño="pequeño"
                        onClick={() => setEdicion({ titulo: t("tipo_proceso.cambiarTarea", { codigo: x.codigo }), tareaId: x.id, inicial: formDesdeTarea(x) })}>
                        {t("comun.editar")}
                    </QBoton>
                    <QBoton variante="texto" tamaño="pequeño" destructivo onClick={quitar(x)}>
                        {t("comun.quitar")}
                    </QBoton>
                </div>
            ),
        },
    ];

    return (
        <div className="TareasTipoProceso">
            <div className="cabecera-rejilla">
                <h3>{t("tipo_proceso.tareas")}</h3>
                <QBoton onClick={() => setEdicion({ titulo: t("tipo_proceso.anadirTarea"), tareaId: null, inicial: nuevaTareaProcesoVacia() })}>
                    {t("tipo_proceso.anadirTarea")}
                </QBoton>
            </div>
            <QTabla<TareaProceso> metaTabla={metaTabla} datos={tipo.tareas} cargando={false} orden={[]} />
            {edicion && (
                <ModalTareaProceso
                    titulo={edicion.titulo}
                    inicial={edicion.inicial}
                    secuencial={secuencial}
                    guardar={guardar}
                    cerrar={() => setEdicion(null)}
                />
            )}
        </div>
    );
};

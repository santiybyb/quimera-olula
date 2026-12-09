import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { MetaTabla } from "@olula/componentes/atomos/qtablacontrolada.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { useEffect, useState } from "react";
import { TareaCosido } from "../diseño.ts";
import {
    ajustarCriteriaRecepcionCosido,
    criteriaRecepcionCosidoInicial,
    formatearFecha,
    puedeRecibirse,
    seleccionConAlbaranadas,
} from "../dominio.ts";
import { ResumenAlbaranesCosido } from "../generar_albaran/ResumenAlbaranesCosido.tsx";
import { contextoInicialRecepcionCosido } from "./diseño.ts";
import { metaFiltroRecepcionCosido } from "./filtros.tsx";
import "./MaestroRecepcionCosido.css";
import { getMaquina } from "./maquina.ts";

/**
 * Los id de columna son los campos de la API (snake_case) para que la ordenación
 * por columna llegue bien al servidor; el valor se pinta con `render`.
 */
const getMetaTabla = (
    onRecibir: (unidadId: string) => void
): MetaTabla<TareaCosido> => [
    { id: "id", cabecera: "Unidad", estilo: "destacado", render: (t) => t.unidadId },
    { id: "modelo", cabecera: "Modelo", render: (t) => t.modelo },
    { id: "tela_id", cabecera: "Tela", render: (t) => t.telaId },
    { id: "cosedor", cabecera: "Cosedor", render: (t) => t.cosedor },
    {
        id: "fecha_salida",
        cabecera: "F. salida",
        render: (t) => formatearFecha(t.fechaSalida),
    },
    {
        id: "fecha_cosido",
        cabecera: "F. cosido",
        render: (t) => formatearFecha(t.fechaCosido),
    },
    {
        id: "codigo_albaran",
        cabecera: "Nº Albarán",
        render: (t) => t.codigoAlbaran ?? "",
    },
    {
        id: "estado",
        cabecera: "Estado",
        // El botón de recibir va aquí y no en columna propia: toda cabecera ordena
        // y el servidor no tiene un campo por el que ordenar esa columna.
        render: (t) => (
            <div className="recepcion-cosido-indicadores">
                <QEtiqueta>{t.estado === "recibida" ? "Recibida" : "Pendiente"}</QEtiqueta>
                {puedeRecibirse(t) && (
                    <span onClick={(e) => e.stopPropagation()}>
                        <QBoton
                            variante="texto"
                            tamaño="pequeño"
                            onClick={() => onRecibir(t.unidadId)}
                        >
                            <QIcono nombre="check" tamaño="sm" />
                        </QBoton>
                    </span>
                )}
            </div>
        ),
    },
];

export const MaestroRecepcionCosido = () => {
    const { ctx, emitir } = useMaquina(getMaquina, contextoInicialRecepcionCosido);
    // el botón de check del listado activa/desactiva los checkboxes; al desactivar, el
    // listado vacía la selección vía onMultiSeleccion
    const [multiseleccion, setMultiseleccion] = useState(true);

    useEffect(() => {
        emitir("recarga_solicitada");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const metaTabla = getMetaTabla((unidadId) => emitir("recepcion_solicitada", unidadId));

    return (
        <div className="RecepcionCosido">
            <h2>Recepción de Cosido</h2>
            {ctx.aviso && <QAviso variante={ctx.aviso.variante}>{ctx.aviso.texto}</QAviso>}
            <Listado<TareaCosido>
                metaTabla={metaTabla}
                metaFiltro={metaFiltroRecepcionCosido}
                modo="tabla"
                mostrarCambioModo={false}
                criteriaInicial={criteriaRecepcionCosidoInicial}
                criteria={ctx.tareas.criteria}
                entidades={ctx.tareas.lista}
                totalEntidades={ctx.tareas.total}
                onSeleccion={() => undefined}
                modoMultiseleccion={multiseleccion}
                onModoMultiseleccionChanged={setMultiseleccion}
                seleccionadas={ctx.seleccionadas}
                onMultiSeleccion={(ids) => emitir("seleccionadas_cambiadas", ids)}
                renderAcciones={() => (
                    <div className="maestro-botones">
                        <QBoton
                            onClick={() => emitir("generacion_albaran_solicitada")}
                            deshabilitado={seleccionConAlbaranadas(
                                ctx.seleccionadas,
                                ctx.tareas.lista
                            )}
                        >
                            Generar albarán
                            {ctx.seleccionadas.length > 0 && ` (${ctx.seleccionadas.length})`}
                        </QBoton>
                    </div>
                )}
                onCriteriaChanged={(criteria) =>
                    emitir("criteria_cambiado", ajustarCriteriaRecepcionCosido(criteria))
                }
                onSiguientePagina={(criteria) => emitir("siguiente_pagina", criteria)}
            />
            {ctx.estado === "CONFIRMANDO_ALBARANES" && (
                <ResumenAlbaranesCosido albaranes={ctx.albaranesPrevistos} publicar={emitir} />
            )}
        </div>
    );
};

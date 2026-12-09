import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { camelASnake } from "@olula/componentes/maestro/maestroFiltros/dominio.ts";
import { getMetaFiltroDefecto } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.ts";
import { getUrlParams, useUrlParams } from "@olula/lib/url-params.ts";
import { useEffect, useMemo } from "react";
import { CopiarPlanProduccion } from "../copiar/CopiarPlanProduccion.tsx";
import { CrearPlanProduccion } from "../crear/CrearPlanProduccion.tsx";
import { DetallePlanProduccion } from "../detalle/DetallePlanProduccion.tsx";
import { EstadoPlanProduccion, ItemPlanProduccion, PedidoPlan } from "../diseño.ts";
import {
    abreviarProveedores, listaProveedores, MAXIMO_PLANES_EXPORTAR, ORDEN_PLANES,
    ordenSoloPorColumnasDelServidor, textoExportar, urlPedidoProveedor,
} from "../dominio.ts";
import "./MaestroConDetallePlanProduccion.css";
import { ResumenPlanes } from "./ResumenPlanes.tsx";
import { getMaquina } from "./maquina.ts";

const metaTablaPlan: MetaTabla<ItemPlanProduccion> = [
    { id: "id", cabecera: "Código" },
    { id: "descripcion", cabecera: "Descripción" },
    { id: "fecha", cabecera: "Fecha", tipo: "fecha" },
    { id: "estado", cabecera: "Estado", render: (plan) => <EstadoPlan estado={plan.estado} /> },
    {
        id: "codigoProveedor", cabecera: "Cód. proveedor",
        render: (plan) => <Proveedores texto={plan.codigoProveedor} maximo={MAXIMO_CODIGOS_PROVEEDOR} />,
    },
    {
        id: "proveedor", cabecera: "Proveedor",
        render: (plan) => <Proveedores texto={plan.proveedor} maximo={MAXIMO_NOMBRES_PROVEEDOR} />,
    },
    { id: "cantidad", cabecera: "Cantidad", tipo: "numero" },
    { id: "pedidos", cabecera: "Pedidos", render: (plan) => <PedidosPlan pedidos={plan.pedidos} /> },
];

/** Filtros por defecto de las columnas, con el nombre del campo en snake_case de la API. */
const metaFiltroPlan = getMetaFiltroDefecto(metaTablaPlan, { campoApi: camelASnake });

const MAXIMO_CODIGOS_PROVEEDOR = 2;
const MAXIMO_NOMBRES_PROVEEDOR = 1;

/** Los primeros proveedores del plan; todos, al pasar el ratón. */
const Proveedores = ({ texto, maximo }: { texto: string | null; maximo: number }) => (
    <span title={listaProveedores(texto)}>{abreviarProveedores(texto, maximo)}</span>
);

/** Estado del plan como badge: Abierto en verde, Cerrado en rojo. */
const EstadoPlan = ({ estado }: { estado: EstadoPlanProduccion }) => (
    <QEtiqueta variante={estado === "Abierto" ? "exito" : "error"}>{estado}</QEtiqueta>
);

/** Códigos de los pedidos de compra del plan; cada uno abre el pedido en otra pestaña. */
const PedidosPlan = ({ pedidos }: { pedidos: PedidoPlan[] }) => (
    <span className="plan-pedidos">
        {pedidos.map((pedido) => (
            <a
                key={pedido.id}
                href={urlPedidoProveedor(pedido.id)}
                target="_blank"
                rel="noopener noreferrer"
                title={`Ver el pedido ${pedido.codigo}`}
                onClick={(e) => e.stopPropagation()}
            >
                {pedido.codigo}
            </a>
        ))}
    </span>
);

export const MaestroConDetallePlanProduccion = () => {
    const criteriaBase = useMemo(() => ({ ...criteriaDefecto, orden: ORDEN_PLANES }), []);

    const { id, criteria } = getUrlParams();
    const criteriaInicial = criteria.filtro.length > 0 ? criteria : criteriaBase;

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        planes: listaActivaEntidadesInicial<ItemPlanProduccion>(id, criteriaInicial),
        seleccionados: [],
    });

    const { estado, planes, seleccionados } = ctx;
    const activo = planes.lista.find((p) => p.id === planes.activo);

    useUrlParams(planes.activo, planes.criteria);

    useEffect(() => {
        emitir("recarga_de_planes_solicitada", planes.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="PlanProduccion">
            <MaestroDetalle<ItemPlanProduccion>
                Maestro={
                    <>
                        <h2>Planes de producción</h2>
                        <ResumenPlanes
                            filtro={planes.criteria.filtro}
                            seleccionados={seleccionados}
                            version={planes.lista}
                        />
                        <Listado<ItemPlanProduccion>
                            metaTabla={metaTablaPlan}
                            metaFiltro={metaFiltroPlan}
                            criteria={planes.criteria}
                            modoInicial="tabla"
                            tarjeta={TarjetaPlan}
                            entidades={planes.lista}
                            totalEntidades={planes.total}
                            seleccionada={planes.activo}
                            seleccionadas={seleccionados}
                            textoMultiseleccion="Seleccionar"
                            onMultiSeleccion={(ids) => emitir("seleccionados_cambiados", ids)}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_plan_solicitado")}>
                                        Nuevo plan
                                    </QBoton>
                                    <QBoton
                                        variante="borde"
                                        onClick={() => emitir("copia_de_plan_solicitada")}
                                        deshabilitado={!activo}
                                    >
                                        Copiar
                                    </QBoton>
                                    {(["xlsx", "pdf"] as const).map((formato) => (
                                        <QBoton
                                            key={formato}
                                            variante="borde"
                                            onClick={() => emitir("exportacion_solicitada", formato)}
                                            deshabilitado={
                                                (seleccionados.length === 0 && !activo)
                                                || seleccionados.length > MAXIMO_PLANES_EXPORTAR
                                            }
                                        >
                                            {textoExportar(seleccionados.length, formato)}
                                        </QBoton>
                                    ))}
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("plan_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir(
                                "criteria_cambiado", ordenSoloPorColumnasDelServidor(payload, planes.criteria)
                            )}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={
                    <DetallePlanProduccion id={planes.activo} destinoInicial={ctx.destinoNuevo} publicar={emitir} />
                }
                seleccionada={planes.activo}
                modoDisposicion="maestro-dinamico"
            />

            {estado === "CREANDO" && <CrearPlanProduccion publicar={emitir} />}
            {estado === "COPIANDO" && activo && <CopiarPlanProduccion plan={activo} publicar={emitir} />}
        </div>
    );
};

const TarjetaPlan = (plan: ItemPlanProduccion) => (
    <div className="tarjeta-plan-produccion" key={plan.id}>
        <div>{plan.id} - {plan.descripcion}</div>
        {plan.proveedor && (
            <div>
                <Proveedores texto={plan.codigoProveedor} maximo={MAXIMO_CODIGOS_PROVEEDOR} />
                {" - "}
                <Proveedores texto={plan.proveedor} maximo={MAXIMO_NOMBRES_PROVEEDOR} />
            </div>
        )}
        <div><EstadoPlan estado={plan.estado} /> · {plan.cantidad} uds.</div>
        {plan.pedidos.length > 0 && <PedidosPlan pedidos={plan.pedidos} />}
    </div>
);

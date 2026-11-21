import { MovimientosStockUbicacion } from "#/almacen/comun/componentes/MovimientosStockUbicacion.tsx";
import { NombreAlmacen } from "#/almacen/comun/componentes/NombreAlmacen.tsx";
import { urlFicha } from "#/almacen/comun/fichas.ts";
import { StockItem } from "#/almacen/stock/diseño.ts";
import { getStocks } from "#/almacen/stock/infraestructura.ts";
import { StockUbicacionItem } from "#/almacen/ubicacion/diseño.ts";
import { getStocksUbicacionDeArticulo } from "#/almacen/ubicacion/infraestructura.ts";
import { MetaTabla } from "@olula/componentes/atomos/qtablacontrolada.tsx";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { criteriaDefecto, plugin } from "@olula/lib/dominio.ts";
import { useEffect, useState } from "react";
import "./TabStockArticulo.css";

const metaTablaAlmacenes: MetaTabla<StockItem> = [
    {
        id: "almacen", cabecera: "Almacén",
        render: (s) => s.almacen || s.almacenId,
        enlace: (s) => urlFicha.stock(s.id),
    },
    { id: "cantidadFisica", cabecera: "Físico", tipo: "numero" },
    { id: "cantidadDisponible", cabecera: "Disponible", tipo: "numero" },
    { id: "cantidadReservada", cabecera: "Reservado", tipo: "numero" },
    { id: "cantidadPendiente", cabecera: "Por recibir", tipo: "numero" },
];

const ExpansionMovimientos = ({ entidad }: { entidad: StockUbicacionItem }) => (
    <MovimientosStockUbicacion stockUbicacionId={entidad.id} />
);

const metaTablaUbicaciones: MetaTabla<StockUbicacionItem> = {
    cols: [
        { id: "ubicacion", cabecera: "Ubicación", enlace: (u) => urlFicha.ubicacion(u.ubicacionId) },
        { id: "almacenId", cabecera: "Almacén", render: (u) => <NombreAlmacen id={u.almacenId} /> },
        { id: "cantidadFisica", cabecera: "Cantidad", tipo: "numero" },
    ],
    expansion: ExpansionMovimientos,
};

const tabla = <T extends { id: string }>(metaTabla: MetaTabla<T>, entidades: T[]) => (
    <ListadoSemiControlado
        metaTabla={metaTabla}
        entidades={entidades}
        totalEntidades={entidades.length}
        cargando={false}
        seleccionada={null}
        onSeleccion={() => {}}
        criteriaInicial={criteriaDefecto}
        onCriteriaChanged={() => null}
        modo="tabla"
    />
);

/**
 * Stock del artículo: por almacén y, con el SGA, por ubicación (con sus movimientos o sus cajas al
 * desplegar cada una). Doc sga_ergonomia.md.
 */
export const TabStockArticulo = ({ articuloId }: { articuloId: string }) => {
    const sga = plugin("sga") === "activo";
    const [almacenes, setAlmacenes] = useState<StockItem[] | null>(null);
    const [ubicaciones, setUbicaciones] = useState<StockUbicacionItem[] | null>(null);

    useEffect(() => {
        let vigente = true;
        getStocks([["articulo_id", "=", articuloId]], [], { limite: 100, pagina: 1 })
            .then((r) => vigente && setAlmacenes(r.datos));
        if (sga) {
            getStocksUbicacionDeArticulo(articuloId).then((us) => vigente && setUbicaciones(
                us.filter((u) => u.cantidadFisica !== 0)
                    .sort((a, b) => a.almacenId.localeCompare(b.almacenId) || a.ubicacion.localeCompare(b.ubicacion))
            ));
        }
        return () => { vigente = false; };
    }, [articuloId, sga]);

    return (
        <div className="TabStockArticulo">
            <section>
                <h4>Por almacén</h4>
                {almacenes === null ? <p>Cargando…</p>
                    : almacenes.length === 0 ? <p>Sin stock en ningún almacén.</p>
                        : tabla(metaTablaAlmacenes, almacenes)}
            </section>
            {sga && (
                <section>
                    <h4>Por ubicación</h4>
                    {ubicaciones === null ? <p>Cargando…</p>
                        : ubicaciones.length === 0 ? <p>No está en ninguna ubicación.</p>
                            : tabla(metaTablaUbicaciones, ubicaciones)}
                </section>
            )}
        </div>
    );
};

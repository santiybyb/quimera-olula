import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { QTarjetaResumen } from "@olula/componentes/atomos/qtarjeta_resumen.tsx";
import { Filtro } from "@olula/lib/diseño.ts";
import { useEffect, useState } from "react";
import { ResumenPlanes as Resumen } from "../diseño.ts";
import { ambitoResumen, porcentajeResumen } from "../dominio.ts";
import { getResumenPlanes } from "../infraestructura.ts";
import "./ResumenPlanes.css";

const numero = (n: number) => n.toLocaleString("es-ES");

/** Se recuerda si el usuario lo dejó contraído. */
const CLAVE_CONTRAIDO = "planes_produccion.resumen_contraido";
const leerContraido = () => {
    try { return localStorage.getItem(CLAVE_CONTRAIDO) === "1"; } catch { return false; }
};

/**
 * Pequeño dashboard sobre el listado de planes: totales de los planes seleccionados o, si no
 * hay ninguno, de todos los que cumplen los filtros aplicados (no solo de la página cargada).
 * Se recalcula al cambiar filtros, selección o la lista (planes creados, cambiados o borrados).
 * Se puede contraer; contraído no consulta al servidor y al desplegarlo se recalcula.
 */
export const ResumenPlanes = ({
    filtro,
    seleccionados,
    version,
}: {
    filtro: Filtro;
    seleccionados: string[];
    /** Cambia cuando cambia la lista: fuerza a recalcular. */
    version: unknown;
}) => {
    const [resumen, setResumen] = useState<Resumen | null>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [contraido, setContraido] = useState(leerContraido);

    const alternar = () => {
        const nuevo = !contraido;
        setContraido(nuevo);
        try { localStorage.setItem(CLAVE_CONTRAIDO, nuevo ? "1" : "0"); } catch { /* sin almacenamiento */ }
    };

    const claveFiltro = JSON.stringify(filtro);
    const claveSeleccion = seleccionados.join(",");

    useEffect(() => {
        if (contraido) return;
        let vigente = true;
        setCargando(true);
        getResumenPlanes(filtro, seleccionados.length > 0 ? seleccionados : undefined)
            .then((r) => vigente && (setResumen(r), setError(false)))
            .catch(() => vigente && setError(true))
            .finally(() => vigente && setCargando(false));
        return () => { vigente = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [claveFiltro, claveSeleccion, version, contraido]);

    const r = resumen;
    return (
        <section className="ResumenPlanes" aria-label="Resumen de planes de producción" aria-busy={cargando}>
            <div className="resumen-cabecera">
                <span className="resumen-ambito">
                    Totales · {ambitoResumen(seleccionados.length)}
                    {error && !contraido && <span className="resumen-error"> · No se ha podido calcular el resumen</span>}
                </span>
                <button
                    type="button"
                    className="resumen-alternar"
                    onClick={alternar}
                    aria-expanded={!contraido}
                    aria-controls="resumen-planes-tarjetas"
                >
                    <QIcono nombre={contraido ? "abajo" : "arriba"} tamaño="xs" />
                    {contraido ? "Mostrar totales" : "Ocultar totales"}
                </button>
            </div>
            {!contraido && <div className="resumen-tarjetas" id="resumen-planes-tarjetas">
                <QTarjetaResumen
                    titulo="Planes"
                    valor={r ? numero(r.planes) : "—"}
                    pie={r ? `${numero(r.abiertos)} abiertos · ${numero(r.cerrados)} cerrados` : undefined}
                    cargando={cargando}
                />
                <QTarjetaResumen
                    titulo="Unidades"
                    valor={r ? numero(r.unidades) : "—"}
                    pie={r ? `${numero(r.referencias)} referencias` : undefined}
                    cargando={cargando}
                />
                <QTarjetaResumen
                    titulo="Pedidas"
                    valor={r ? numero(r.unidadesPedidas) : "—"}
                    pie={r ? `${porcentajeResumen(r.unidadesPedidas, r.unidades)} de las unidades` : undefined}
                    cargando={cargando}
                />
                <QTarjetaResumen
                    titulo="Recibidas"
                    valor={r ? numero(r.unidadesRecibidas) : "—"}
                    pie={r ? `${porcentajeResumen(r.unidadesRecibidas, r.unidadesPedidas)} de lo pedido` : undefined}
                    cargando={cargando}
                />
                <QTarjetaResumen
                    titulo="Pedidos"
                    valor={r ? numero(r.pedidos) : "—"}
                    pie={r ? `${numero(r.proveedores)} proveedores` : undefined}
                    cargando={cargando}
                />
            </div>}
        </section>
    );
};


import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { QTarjetaResumen } from "@olula/componentes/atomos/qtarjeta_resumen.tsx";
import { Listado } from "@olula/componentes/maestro/Listado.tsx";
import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { criteriaDefecto, puede } from "@olula/lib/dominio.ts";
import { useEffect, useMemo, useState } from "react";
import "./metricas_dashboard.css";
import { tPredicciones, useTPredicciones } from "#/predicciones/i18n/index.ts";

interface Metricas {
    Accuracy_porcentaje?: number;
    WAPE_porcentaje?: number;
    MAPE_porcentaje?: number;
    MAE?: number;
    RMSE?: number;
    Sesgo_Unidades?: number;
    Cobertura_Intervalo_pct?: number;
    total_entidades_evaluadas?: number;
    total_referencias_evaluadas?: number;
    agrupacion?: string[];
}

interface MetricaData {
    nombre_dataset: string;
    frecuencia: string;
    fecha: string;
    fecha_calculo: string;
    metricas: Metricas;
}

interface MetricaEntidad {
    id: string;
    nombre_dataset: string;
    frecuencia: string;
    fecha: string;
    fecha_calculo: string;
    Accuracy_porcentaje?: number;
    WAPE_porcentaje?: number;
    MAPE_porcentaje?: number;
    MAE?: number;
    RMSE?: number;
    Sesgo_Unidades?: number;
    Cobertura_Intervalo_pct?: number;
    total_entidades_evaluadas?: number;
    total_referencias_evaluadas?: number;
    agrupacion?: string[];
    [key: string]: unknown;
}

interface MetricasResponse {
    datos: MetricaData[];
}

const REGLA = "predicciones.metricas.leer";
const safeFixed = (value: unknown, digits: number) => typeof value === "number" && isFinite(value) ? value.toFixed(digits) : "—";

const camposMetricas = [
    { key: "Accuracy_porcentaje", get label() { return tPredicciones("metricas.accuracyPct"); }, digits: 2 },
    { key: "WAPE_porcentaje", label: "WAPE (%)", digits: 2 },
    { key: "MAPE_porcentaje", label: "MAPE (%)", digits: 2 },
    { key: "MAE", label: "MAE", digits: 2 },
    { key: "RMSE", label: "RMSE", digits: 2 },
    { key: "Sesgo_Unidades", get label() { return tPredicciones("metricas.sesgoUnidades"); }, digits: 2 },
    { key: "Cobertura_Intervalo_pct", get label() { return tPredicciones("metricas.coberturaIntervaloPct"); }, digits: 2 },
    { key: "total_entidades_evaluadas", get label() { return tPredicciones("metricas.totalEntidades"); }, digits: 0 },
    { key: "total_referencias_evaluadas", get label() { return tPredicciones("metricas.totalReferencias"); }, digits: 0 },
];

const tipos = [
    { key: "todos", get label() { return tPredicciones("metricas.todos"); } },
    { key: "facturacion", get label() { return tPredicciones("metricas.facturacion"); } },
    { key: "ventas", get label() { return tPredicciones("metricas.ventas"); } },
];

function filtrarPorTipo(datos: MetricaData[], tipo: string): MetricaData[] {
    if (tipo === "todos") return datos;
    if (tipo === "facturacion") {
        return datos.filter((d) => d.nombre_dataset?.includes("facturacion"));
    }
    if (tipo === "ventas") {
        return datos.filter((d) => d.nombre_dataset?.includes("venta"));
    }
    return datos;
}


const metaTablaMetricas = [
    { id: "nombre_dataset", get cabecera() { return tPredicciones("metricas.dataset"); } },
    { id: "frecuencia", get cabecera() { return tPredicciones("metricas.frecuencia"); } },
    { id: "fecha", get cabecera() { return tPredicciones("metricas.fecha"); } },
    { id: "fecha_calculo", get cabecera() { return tPredicciones("metricas.fechaCalculo"); } },
    ...camposMetricas.map((campo) => {
        const tipo: "numero" | "texto" = campo.digits === 0 ? "numero" : "texto";
        return {
            id: campo.key,
            get cabecera() { return campo.label; },
            tipo,
            render: (e: MetricaEntidad) => safeFixed(e[campo.key as keyof MetricaEntidad], campo.digits),
        };
    }),
    {
        id: "agrupacion",
        get cabecera() { return tPredicciones("metricas.agrupacion"); },
        render: (e: MetricaEntidad) => Array.isArray(e.agrupacion) ? e.agrupacion.join(", ") : "",
    },
];

function mapMetricasToEntidad(fila: MetricaData, i: number): MetricaEntidad {
    // Aplana los campos de metricas y añade id
    return {
        id: fila.nombre_dataset + "_" + i,
        nombre_dataset: fila.nombre_dataset,
        frecuencia: fila.frecuencia,
        fecha: fila.fecha,
        fecha_calculo: fila.fecha_calculo,
        ...(fila.metricas || {}),
        agrupacion: fila.metricas?.agrupacion,
    };
}

export const MetricasDashboard = () => {
    const t = useTPredicciones();
    const [datos, setDatos] = useState<MetricaData[]>([]);
    const [cargando, setCargando] = useState(true);
    const [tipo, setTipo] = useState("todos");

    useEffect(() => {
        setCargando(true);
        RestAPI.get<MetricasResponse>(`/predicciones/metricas_calidad`).then((res) => {
            setDatos(res.datos || []);
            setCargando(false);
        });
    }, []);

    const datosFiltrados = useMemo(() => filtrarPorTipo(datos, tipo), [datos, tipo]);
    const entidades = useMemo(() => datosFiltrados.map(mapMetricasToEntidad), [datosFiltrados]);
    const [criteria, setCriteria] = useState(criteriaDefecto);

    // Tarjetas resumen: solo para el tipo filtrado
    const tarjetas = useMemo(() => {
        // Calcula medias solo de los campos principales
        if (!datosFiltrados.length) return [];
        let acc = 0, mae = 0, rmse = 0, n = 0;
        for (const d of datosFiltrados) {
            const m = d.metricas || {};
            if (typeof m.Accuracy_porcentaje === "number") acc += m.Accuracy_porcentaje;
            if (typeof m.MAE === "number") mae += m.MAE;
            if (typeof m.RMSE === "number") rmse += m.RMSE;
            n++;
        }
        return [
            {
                titulo: t("metricas.accuracyMedio"),
                valor: n ? `${(acc / n).toFixed(1)}%` : "—",
                icono: "check",
                comparacion: null,
            },
            {
                titulo: t("metricas.maeMedio"),
                valor: n ? (mae / n).toFixed(2) : "—",
                icono: "grafico_barras",
                comparacion: null,
            },
            {
                titulo: t("metricas.rmseMedio"),
                valor: n ? (rmse / n).toFixed(2) : "—",
                icono: "grafico_barras",
                comparacion: null,
            },
            {
                titulo: t("metricas.datasets"),
                valor: String(n),
                icono: "tabla",
                comparacion: null,
            },
        ];
    }, [datosFiltrados, t]);

    if (!puede(REGLA)) {
        return (
            <div className="metricas-sin-acceso">
                <QIcono nombre="candado" tamaño="xl" color="var(--color-texto-deshabilitado)" />
                <h2>{t("metricas.accesoRestringido")}</h2>
                <p>{t("metricas.sinPermisos")}</p>
            </div>
        );
    }

    return (
        <div className="metricas-dashboard">
            <div className="metricas-cabecera">
                <h1>{t("metricas.metricasDeCalidad")}</h1>
                <div className="metricas-filtro">
                    {tipos.map((opcion) => (
                        <QBoton
                            key={opcion.key}
                            variante={tipo === opcion.key ? "solido" : "borde"}
                            tamaño="pequeño"
                            onClick={() => setTipo(opcion.key)}
                        >
                            {opcion.label}
                        </QBoton>
                    ))}
                </div>
            </div>
            <div className="metricas-tarjetas">
                {tarjetas.map((tarjeta) => (
                    <QTarjetaResumen
                        key={tarjeta.titulo}
                        titulo={tarjeta.titulo}
                        valor={tarjeta.valor}
                        icono={tarjeta.icono}
                        comparacion={tarjeta.comparacion}
                    />
                ))}
            </div>
            {cargando ? (
                <div className="metricas-cargando">{t("metricas.cargandoMetricas")}</div>
            ) : (
                <Listado
                    metaTabla={metaTablaMetricas}
                    entidades={entidades}
                    totalEntidades={entidades.length}
                    cargando={cargando}
                    criteria={criteria}
                    onCriteriaChanged={setCriteria}
                    seleccionada={undefined}
                    onSeleccion={() => {}}
                />
            )}
        </div>
    );
};

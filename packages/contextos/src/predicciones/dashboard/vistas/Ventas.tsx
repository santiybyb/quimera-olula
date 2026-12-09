import { MetaTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { QTarjetaResumen } from "@olula/componentes/atomos/qtarjeta_resumen.tsx";
import { QBoton } from "@olula/componentes/index.ts";
import { Listado } from "@olula/componentes/maestro/Listado.tsx";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { useCallback, useEffect, useState } from "react";
import { PeriodoPrediccion, PrediccionFacturacion, PrediccionVentasReferencia, PrediccionVentasSubfamilia } from "../diseño.ts";
import { agruparPorSubfamilia, calcularTarjetas, nombreMes } from "../dominio.ts";
import {
    obtenerPrediccionesFacturacionMensual,
    obtenerPrediccionesFacturacionSemanal,
    obtenerVentasReferencia,
    obtenerVentasReferenciaSemanal,
} from "../infraestructura.ts";
import { GraficoMensual, GraficoSemanal, GraficoSubfamilia } from "./graficos.tsx";
import "./ventas.css";
import { tPredicciones, useTPredicciones } from "#/predicciones/i18n/index.ts";

const metaTablaVentasRef: MetaTabla<PrediccionVentasReferencia> = [
    { id: "referencia", get cabecera() { return tPredicciones("dashboard.referencia"); } },
    { id: "subfamilia", get cabecera() { return tPredicciones("dashboard.subfamilia"); } },
    { id: "familia", get cabecera() { return tPredicciones("dashboard.familia"); } },
    { id: "pvp", get cabecera() { return tPredicciones("dashboard.pvp"); }, tipo: "moneda" },
    {
        id: "fecha",
        get cabecera() { return tPredicciones("dashboard.mes"); },
        render: (e) => {
            const fecha = new Date(e.fecha);
            return `${nombreMes(fecha.getMonth())} ${fecha.getFullYear()}`;
        },
    },
    {
        id: "ventasPrediccion",
        get cabecera() { return tPredicciones("dashboard.prediccion"); },
        tipo: "numero",
        render: (e) => Math.round(e.ventasPrediccion).toLocaleString(),
    },
];

const criteriaInicialRef: Criteria = {
    ...criteriaDefecto,
    orden: ["referencia", "ASC"],
    paginacion: { pagina: 1, limite: 25 },
};

export const Ventas = () => {
    const t = useTPredicciones();
    const [periodo, setPeriodo] = useState<PeriodoPrediccion>("mensual");
    const [datosMensual, setDatosMensual] = useState<PrediccionFacturacion[]>([]);
    const [datosSemanal, setDatosSemanal] = useState<PrediccionFacturacion[]>([]);
    const [cargandoMensual, setCargandoMensual] = useState(true);
    const [cargandoSemanal, setCargandoSemanal] = useState(true);

    const [criteriaRef, setCriteriaRef] = useState<Criteria>(criteriaInicialRef);
    const [ventasRef, setVentasRef] = useState<PrediccionVentasReferencia[]>([]);
    const [totalVentasRef, setTotalVentasRef] = useState(0);
    const [cargandoVentasRef, setCargandoVentasRef] = useState(true);

    const [ventasSubfamilia, setVentasSubfamilia] = useState<PrediccionVentasSubfamilia[]>([]);
    const [cargandoVentasSubfamilia, setCargandoVentasSubfamilia] = useState(true);

    const cargarVentasRef = useCallback((criteria: Criteria) => {
        setCargandoVentasRef(true);
        obtenerVentasReferencia(criteria.filtro, criteria.orden, criteria.paginacion)
            .then((resultado) => {
                setVentasRef(resultado.datos);
                setTotalVentasRef(prev => resultado.total > 0 ? resultado.total : prev);
            })
            .finally(() => setCargandoVentasRef(false));
    }, []);

    useEffect(() => {
        obtenerPrediccionesFacturacionMensual()
            .then(setDatosMensual)
            .finally(() => setCargandoMensual(false));
        obtenerPrediccionesFacturacionSemanal()
            .then(setDatosSemanal)
            .finally(() => setCargandoSemanal(false));
        cargarVentasRef(criteriaInicialRef);
        setCargandoVentasSubfamilia(true);
        obtenerVentasReferenciaSemanal([], ["subfamilia", "ASC"], { pagina: 1, limite: 10000 })
            .then((resultado) => setVentasSubfamilia(agruparPorSubfamilia(resultado.datos)))
            .finally(() => setCargandoVentasSubfamilia(false));
    }, []);

    const handleCriteriaChanged = useCallback((criteria: Criteria) => {
        setCriteriaRef(criteria);
        cargarVentasRef(criteria);
    }, [cargarVentasRef]);

    const cargandoTarjetas = cargandoMensual || cargandoSemanal;
    const tarjetas = cargandoTarjetas ? [] : calcularTarjetas(datosMensual, datosSemanal);
    const cargandoGrafico = periodo === "mensual" ? cargandoMensual : cargandoSemanal;

    return (
        <div className="dashboard">
            <h1>{t("dashboard.prediccionesDeVentas")}</h1>

            <div className="dashboard-tarjetas">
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

            <div className="dashboard-fila">
                <div className="dashboard-seccion dashboard-fila-principal">
                    <div className="dashboard-seccion-cabecera">
                        <h2>
                            {periodo === "mensual" ? t("dashboard.evolucionMensual") : t("dashboard.evolucionSemanal")}
                        </h2>
                        <div className="dashboard-periodo">
                            <QBoton
                                variante={periodo === "mensual" ? "solido" : "borde"}
                                tamaño="pequeño"
                                onClick={() => setPeriodo("mensual")}
                            >
                                {t("dashboard.mensual")}
                            </QBoton>
                            <QBoton
                                variante={periodo === "semanal" ? "solido" : "borde"}
                                tamaño="pequeño"
                                onClick={() => setPeriodo("semanal")}
                            >
                                {t("dashboard.semanal")}
                            </QBoton>
                        </div>
                    </div>
                    <div className="dashboard-grafico">
                        {cargandoGrafico ? (
                            <div className="dashboard-grafico-cargando">{t("dashboard.cargandoDatos")}</div>
                        ) : periodo === "mensual" ? (
                            <GraficoMensual datos={datosMensual} />
                        ) : (
                            <GraficoSemanal datos={datosSemanal} />
                        )}
                    </div>
                </div>

                <div className="dashboard-seccion dashboard-fila-secundaria">
                    <h2>{t("dashboard.prediccionSemanalPorSubfamilia")}</h2>
                    <div className="dashboard-grafico">
                        {cargandoVentasSubfamilia ? (
                            <div className="dashboard-grafico-cargando">{t("dashboard.cargandoDatos")}</div>
                        ) : (
                            <GraficoSubfamilia datos={ventasSubfamilia} />
                        )}
                    </div>
                </div>
            </div>

            <div className="dashboard-seccion">
                <h2>{t("dashboard.prediccionPorReferencia")}</h2>
                <Listado<PrediccionVentasReferencia>
                    metaTabla={metaTablaVentasRef}
                    criteriaInicial={criteriaInicialRef}
                    criteria={criteriaRef}
                    entidades={ventasRef}
                    totalEntidades={totalVentasRef}
                    cargando={cargandoVentasRef}
                    seleccionada={undefined}
                    onSeleccion={() => {}}
                    onCriteriaChanged={handleCriteriaChanged}
                />
            </div>
        </div>
    );
};

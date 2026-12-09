import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { localeActual } from "@olula/lib/i18n/i18n.ts";
import { useMemo } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { DiaCalendario } from "../../diseño.js";
import { CeldaDia, claveDiaSemana, construirMesesAnio, diasSemana } from "../../dominio.js";
import "./VistaAnualCalendario.css";

const claseCelda = (celda: CeldaDia): string => {
    const { clase, heredado, noLaborableSemana } = celda.clasificacion;
    return [
        "dia",
        clase !== "laborable" ? clase : "",
        heredado ? "heredado" : "",
        noLaborableSemana ? "no-laborable" : "",
    ].filter(Boolean).join(" ");
};

const RANGO_ANIOS = 5;

/**
 * Los 12 meses de un año. Marca festivos y especiales (propios rellenos, heredados con
 * contorno discontinuo) y atenúa los días no laborables de la semana. Pulsar un día emite
 * "dia_pulsado" con la fecha; el detalle decide si crea, cambia o anula uno heredado.
 */
export const VistaAnualCalendario = ({
    anio,
    dias,
    diasLaborables,
    onCambiarAnio,
    onPulsarDia,
}: {
    anio: number;
    dias: DiaCalendario[];
    diasLaborables: number[];
    onCambiarAnio: (anio: number) => void;
    onPulsarDia: (fecha: string) => void;
}) => {
    const t = useTEmpresa();
    const meses = useMemo(
        () => construirMesesAnio(anio, dias, diasLaborables),
        [anio, dias, diasLaborables],
    );

    const formatoMes = new Intl.DateTimeFormat(localeActual(), { month: "long", timeZone: "UTC" });
    const opcionesAnio = Array.from({ length: 2 * RANGO_ANIOS + 1 }, (_, i) => {
        const a = anio - RANGO_ANIOS + i;
        return { valor: String(a), descripcion: String(a) };
    });

    // Nombre accesible del día: fecha, tipo, descripción y estado (el color solo no basta).
    const etiquetaDia = (celda: CeldaDia): string => [
        celda.fecha,
        celda.entrada ? t(`calendario.tiposDia.${celda.entrada.tipo}`) : "",
        celda.entrada?.descripcion ?? "",
        celda.clasificacion.heredado ? t("calendario.heredado") : "",
        celda.clasificacion.noLaborableSemana ? t("calendario.noLaborable") : "",
    ].filter(Boolean).join(", ");

    return (
        <div className="VistaAnualCalendario">
            <div className="cabecera-anio">
                <QBoton
                    tamaño="pequeño"
                    onClick={() => onCambiarAnio(anio - 1)}
                    props={{ "aria-label": t("calendario.anioAnterior"), title: t("calendario.anioAnterior") }}
                >
                    ‹
                </QBoton>
                <QSelect
                    label={t("calendario.anio")}
                    nombre="anio"
                    valor={String(anio)}
                    opciones={opcionesAnio}
                    onChange={(opcion) => opcion && onCambiarAnio(Number(opcion.valor))}
                />
                <QBoton
                    tamaño="pequeño"
                    onClick={() => onCambiarAnio(anio + 1)}
                    props={{ "aria-label": t("calendario.anioSiguiente"), title: t("calendario.anioSiguiente") }}
                >
                    ›
                </QBoton>
            </div>

            <div className="meses">
                {meses.map(({ mes, semanas }) => (
                    <div className="mes" key={mes}>
                        <table>
                            <caption>{formatoMes.format(new Date(Date.UTC(anio, mes, 1)))}</caption>
                            <thead>
                                <tr>
                                    {diasSemana.map((d) => (
                                        <th key={d} scope="col">{t(`calendario.diasSemana.${claveDiaSemana[d]}`)}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {semanas.map((semana, i) => (
                                    <tr key={i}>
                                        {semana.map((celda, j) => (
                                            <td key={j}>
                                                {celda && (
                                                    <button
                                                        type="button"
                                                        className={claseCelda(celda)}
                                                        title={celda.entrada?.descripcion ?? celda.fecha}
                                                        aria-label={etiquetaDia(celda)}
                                                        onClick={() => onPulsarDia(celda.fecha)}
                                                    >
                                                        {celda.dia}
                                                    </button>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>

            <ul className="leyenda" aria-label={t("calendario.leyenda")}>
                <li><span className="muestra festivo" aria-hidden="true" />{t("calendario.tiposDia.FESTIVO")}</li>
                <li><span className="muestra especial" aria-hidden="true" />{t("calendario.tiposDia.ESPECIAL")}</li>
                <li><span className="muestra heredado" aria-hidden="true" />{t("calendario.heredado")}</li>
                <li><span className="muestra no-laborable" aria-hidden="true" />{t("calendario.noLaborable")}</li>
            </ul>
        </div>
    );
};

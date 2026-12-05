import { useTema } from "@olula/lib/tema.ts";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { AnalisisStock, ResumenStockSubfamilia } from "../diseño.ts";
import { COLORES_ESTADO } from "../dominio.ts";
import { useTPredicciones } from "#/predicciones/i18n/index.ts";

const useColorRejilla = () => (useTema().oscuro ? "#3a4148" : "#cccccc");

const estiloTooltip = {
    background: "var(--color-superficie)",
    borderColor: "var(--color-borde-sutil)",
    color: "var(--color-texto-primario)",
};

type GraficoRiesgoStockProps = {
    datos: AnalisisStock[];
};

export const GraficoRiesgoStock = ({ datos }: GraficoRiesgoStockProps) => {
    const t = useTPredicciones();
    const rejilla = useColorRejilla();
    const datosOrdenados = [...datos]
        .filter((d) => d.coberturaSemanas < 999)
        .sort((a, b) => a.coberturaSemanas - b.coberturaSemanas)
        .slice(0, 15);

    return (
        <ResponsiveContainer width="100%" height={400}>
            <BarChart data={datosOrdenados} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={rejilla} />
                <XAxis
                    type="number"
                    tickFormatter={(v: number) => t("stock.semanasCorto", { semanas: v })}
                />
                <YAxis
                    type="category"
                    dataKey="referencia"
                    width={80}
                    tick={{ fontSize: 11 }}
                />
                <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(valor) => [
                        t("stock.semanas", { semanas: Number(valor) }),
                        t("stock.cobertura"),
                    ]}
                />
                <Bar dataKey="coberturaSemanas" name={t("stock.cobertura")} radius={[0, 4, 4, 0]}>
                    {datosOrdenados.map((entry) => (
                        <Cell key={entry.id} fill={COLORES_ESTADO[entry.estado]} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

type GraficoCoberturaSubfamiliaProps = {
    datos: ResumenStockSubfamilia[];
};

export const GraficoCoberturaSubfamilia = ({ datos }: GraficoCoberturaSubfamiliaProps) => {
    const t = useTPredicciones();
    const rejilla = useColorRejilla();
    const datosOrdenados = [...datos]
        .sort((a, b) => a.coberturaMedia - b.coberturaMedia)
        .slice(0, 10);

    return (
        <ResponsiveContainer width="100%" height={400}>
            <BarChart data={datosOrdenados}>
                <CartesianGrid strokeDasharray="3 3" stroke={rejilla} />
                <XAxis
                    dataKey="subfamilia"
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    tick={{ fontSize: 11 }}
                />
                <YAxis tickFormatter={(v: number) => t("stock.semanasCorto", { semanas: v })} />
                <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(valor) => [t("stock.semanas", { semanas: Number(valor) }), t("stock.coberturaMedia")]}
                />
                <Bar dataKey="coberturaMedia" name={t("stock.coberturaMedia")} fill="#8884d8" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
};

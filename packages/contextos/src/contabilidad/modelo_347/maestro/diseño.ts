import { MetaTabla } from "@olula/componentes/index.js";
import { MetaFiltro } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.tsx";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { Modelo347 } from "../diseño.ts";
import { tContabilidad } from "../../i18n/index.ts";

export type EstadoMaestroModelo347 = "INICIAL" | "CREANDO";

export type ContextoMaestroModelo347 = {
    estado: EstadoMaestroModelo347;
    modelos: ListaActivaEntidades<Modelo347>;
};

export const metaTablaModelo347: MetaTabla<Modelo347> = [
    { id: "anio", get cabecera() { return tContabilidad("modelo_347.anio"); } },
    { id: "nif", get cabecera() { return tContabilidad("modelo_347.nif"); } },
    { id: "nombre", get cabecera() { return tContabilidad("modelo_347.razonSocial"); } },
    { id: "origen", get cabecera() { return tContabilidad("modelo_347.origen"); } },
    { id: "totalEntidades", get cabecera() { return tContabilidad("modelo_347.declarados"); }, tipo: "numero" },
    { id: "importeTotal", get cabecera() { return tContabilidad("modelo_347.importeTotal"); }, tipo: "moneda" },
];

export const metaFiltroModelo347: MetaFiltro = {
    anio: {
        id: "anio",
        campo: "anio",
        get label() { return tContabilidad("modelo_347.anio"); },
        filtro: (valor) => {
            if (!valor || valor === "") return null;
            return ["anio", "eq", valor as string];
        },
    },
};

export const criteriaModelos347Defecto = (): Criteria => ({
    ...criteriaDefecto,
    filtro: [],
    orden: ["anio", "DESC"],
});

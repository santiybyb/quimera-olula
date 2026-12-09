import { MetaTabla } from "@olula/componentes/index.js";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { CabeceraArqueoTpv } from "../diseño.ts";
import { tTpv } from "#/tpv/i18n/index.ts";

export type EstadoMaestroArqueosTpv = (
    'INICIAL'
);

export type ContextoMaestroArqueosTpv = {
    estado: EstadoMaestroArqueosTpv;
    arqueos: ListaActivaEntidades<CabeceraArqueoTpv>
};

export const metaTablaArqueo: MetaTabla<CabeceraArqueoTpv> = [
    {
        id: "id",
        get cabecera() { return tTpv("comun.codigo"); },
    },
    {
        id: "fechahoraApertura",
        get cabecera() { return tTpv("arqueo.apertura"); },
        tipo: "fechahora",
    },
    {
        id: "abierto",
        get cabecera() { return tTpv("arqueo.abierto"); },
        tipo: "booleano"
    },
];
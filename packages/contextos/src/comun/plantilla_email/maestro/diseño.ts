import { MetaTabla } from "@olula/componentes/index.js";
import { MetaFiltro } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.tsx";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { PlantillaEmail } from "../diseño.ts";
import { etiquetaDocumentoPlantillaEmail } from "../dominio.ts";
import { tComun } from "../../i18n/index.ts";

export type EstadoMaestroPlantillaEmail = "INICIAL" | "CREANDO";

export type ContextoMaestroPlantillaEmail = {
    estado: EstadoMaestroPlantillaEmail;
    plantillasEmail: ListaActivaEntidades<PlantillaEmail>;
};

export const metaTablaPlantillaEmail: MetaTabla<PlantillaEmail> = [
    { id: "nombre", get cabecera() { return tComun("plantillaEmail.nombre"); } },
    {
        id: "documento",
        get cabecera() { return tComun("plantillaEmail.documento"); },
        render: (p: PlantillaEmail) => etiquetaDocumentoPlantillaEmail(p.documento),
    },
    { id: "asunto", get cabecera() { return tComun("plantillaEmail.asunto"); } },
];

const filtroTexto = (campo: string, label: string) => ({
    id: campo,
    campo,
    label,
    filtro: (valor: unknown) => {
        if (!valor || valor === "") return null;
        return [campo, "~", valor as string] as [string, string, string];
    },
});

export const metaFiltroPlantillaEmail: MetaFiltro = {
    get nombre() { return filtroTexto("nombre", tComun("plantillaEmail.nombre")); },
    get asunto() { return filtroTexto("asunto", tComun("plantillaEmail.asunto")); },
};

export const criteriaPlantillasEmailDefecto = (): Criteria => ({
    ...criteriaDefecto,
    filtro: [],
    orden: ["nombre", "ASC"],
});

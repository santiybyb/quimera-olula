import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export type DatosPlantillaEmail = {
    nombre: string;
    /** Tipo de documento al que se aplica: uno de DOCUMENTOS_PLANTILLA_EMAIL, tal cual se guarda. */
    documento: string;
    asunto: string;
    cuerpo: string;
};

/** Eneboo `plantillasemail` (clave serial `id`). Una plantilla por tipo de documento. */
export interface PlantillaEmail extends Entidad, DatosPlantillaEmail {
    id: string;
}

export type NuevaPlantillaEmail = DatosPlantillaEmail & Modelo;

export type CambiosPlantillaEmail = Partial<DatosPlantillaEmail>;

export type GetPlantillasEmailMaestro = (criteria: Criteria) => RespuestaLista<PlantillaEmail>;
export type GetPlantillaEmail = (id: string) => Promise<PlantillaEmail>;
export type PostPlantillaEmail = (nueva: NuevaPlantillaEmail) => Promise<string>;
export type PatchPlantillaEmail = (id: string, cambios: CambiosPlantillaEmail) => Promise<void>;
export type DeletePlantillaEmail = (id: string) => Promise<void>;

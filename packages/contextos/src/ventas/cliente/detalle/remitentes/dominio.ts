import { CrmContacto } from "../../diseño.ts";
import { RemitentesCliente, TipoDocumentoEnvio } from "./diseño.ts";

export const tiposDocumentoEnvio: TipoDocumentoEnvio[] = [
    "presupuestoscli",
    "pedidoscli",
    "albaranescli",
    "facturascli",
];

export const remitentesVacios: RemitentesCliente = {
    presupuestoscli: [],
    pedidoscli: [],
    albaranescli: [],
    facturascli: [],
};

/** Los contactos de la agenda que reciben `tipo`, en el orden en que se eligieron. */
export const destinatarios = (
    remitentes: RemitentesCliente,
    tipo: TipoDocumentoEnvio,
    agenda: CrmContacto[],
): CrmContacto[] => {
    const porId = new Map(agenda.map((contacto) => [contacto.id, contacto]));
    return remitentes[tipo]
        .map((id) => porId.get(id))
        .filter((contacto): contacto is CrmContacto => contacto !== undefined);
};

/** Como en Eneboo, los emails separados por «; ». Un contacto sin email sale con su nombre. */
export const textoDestinatarios = (contactos: CrmContacto[], sinEmail: string): string =>
    contactos
        .map((contacto) => contacto.email || `${contacto.nombre} (${sinEmail})`)
        .join("; ");

/** Marca o desmarca un contacto: los marcados conservan el orden en que se eligieron. */
export const alternarContacto = (seleccion: string[], contactoId: string): string[] =>
    seleccion.includes(contactoId)
        ? seleccion.filter((id) => id !== contactoId)
        : [...seleccion, contactoId];

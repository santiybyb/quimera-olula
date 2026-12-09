import { MetaModelo } from "@olula/lib/dominio.ts";
import { tComun } from "../i18n/index.ts";
import { CambiosPlantillaEmail, NuevaPlantillaEmail, PlantillaEmail } from "./diseño.ts";

export const REGLA_PLANTILLA_EMAIL = "comun.plantilla_email";

/**
 * Valores de `plantillasemail.documento` (Eneboo): se guardan tal cual, en
 * castellano. La clave es la del texto traducido (`plantillaEmail.documentos.*`).
 */
export const DOCUMENTOS_PLANTILLA_EMAIL = {
    "Facturas cliente": "facturasCliente",
    "Varias facturas cliente": "variasFacturasCliente",
    "Albaranes cliente": "albaranesCliente",
    "Pedidos cliente": "pedidosCliente",
    "Presupuestos cliente": "presupuestosCliente",
    "Facturas proveedor": "facturasProveedor",
    "Albaranes proveedor": "albaranesProveedor",
    "Pedidos proveedor": "pedidosProveedor",
} as const;

export type DocumentoPlantillaEmail = keyof typeof DOCUMENTOS_PLANTILLA_EMAIL;

/** Alias que se sustituyen al enviar el correo (Eneboo `sustituirAlias`). */
export const ALIAS_PLANTILLA_EMAIL = {
    "%CODIGO%": "CODIGO",
    "%CLIENTE%": "CLIENTE",
    "%FECHA%": "FECHA",
    "%CONTACTO%": "CONTACTO",
} as const;

/** Texto traducido de un documento; si no es uno conocido, el valor guardado. */
export const etiquetaDocumentoPlantillaEmail = (documento: string): string => {
    const clave = DOCUMENTOS_PLANTILLA_EMAIL[documento as DocumentoPlantillaEmail];
    return clave ? tComun(`plantillaEmail.documentos.${clave}`) : documento;
};

export const opcionesDocumentoPlantillaEmail = (): { valor: string; descripcion: string }[] =>
    Object.keys(DOCUMENTOS_PLANTILLA_EMAIL).map((valor) => ({
        valor,
        descripcion: etiquetaDocumentoPlantillaEmail(valor),
    }));

export const nuevoPlantillaEmailVacio = (): NuevaPlantillaEmail => ({ nombre: "", documento: "", asunto: "", cuerpo: "" });

export const plantillaEmailVacio = (): PlantillaEmail => ({ id: "", ...nuevoPlantillaEmailVacio() });

export const etiquetaPlantillaEmail = (p: PlantillaEmail): string => p.nombre || p.id;

const campos = {
    nombre: { requerido: true, maximo: 30 },
    documento: { requerido: true, tipo: "selector" as const },
    asunto: { requerido: true, maximo: 60 },
    cuerpo: { requerido: true },
};

export const metaPlantillaEmail: MetaModelo<PlantillaEmail> = { campos };

export const metaNuevoPlantillaEmail: MetaModelo<NuevaPlantillaEmail> = { campos };

export const cambiosPlantillaEmail = (previa: PlantillaEmail, actual: PlantillaEmail): CambiosPlantillaEmail => {
    const cambios: CambiosPlantillaEmail = {};
    for (const campo of ["nombre", "documento", "asunto", "cuerpo"] as const) {
        if (actual[campo] !== previa[campo]) cambios[campo] = actual[campo];
    }
    return cambios;
};

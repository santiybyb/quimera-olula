import { MetaModelo } from "@olula/lib/dominio.js";
import { RegistroModelo347 } from "../diseño.ts";

export const metaRegistroModelo347: MetaModelo<RegistroModelo347> = {
    campos: {
        nifDeclarado: { requerido: true, maximo: 9 },
        nombre: { requerido: true, maximo: 40 },
        provincia: { requerido: false, maximo: 2 },
        clave: { requerido: true, tipo: "selector" },
        importe: { requerido: true, tipo: "decimal", decimales: 2 },
        importeT1: { requerido: true, tipo: "decimal", decimales: 2 },
        importeT2: { requerido: true, tipo: "decimal", decimales: 2 },
        importeT3: { requerido: true, tipo: "decimal", decimales: 2 },
        importeT4: { requerido: true, tipo: "decimal", decimales: 2 },
        importeMetalico: { requerido: true, tipo: "decimal", decimales: 2 },
        emailsEnvio: { requerido: false, maximo: 200 },
        estadoEnvio: { requerido: false, tipo: "selector" },
    },
};

/** Los campos cambiados; los trimestres van los cuatro juntos si cambia alguno. */
export const cambiosRegistroModelo347 = (
    previo: RegistroModelo347,
    actual: RegistroModelo347
): Partial<RegistroModelo347> => {
    const campos: (keyof RegistroModelo347)[] = [
        "nifDeclarado", "nombre", "provincia", "clave", "importe", "importeMetalico",
        "emailsEnvio", "estadoEnvio",
    ];
    const trimestres: (keyof RegistroModelo347)[] = ["importeT1", "importeT2", "importeT3", "importeT4"];
    const cambiados = campos.filter((c) => previo[c] !== actual[c]);
    const conTrimestres = trimestres.some((c) => previo[c] !== actual[c])
        ? [...cambiados, ...trimestres]
        : cambiados;
    return Object.fromEntries(conTrimestres.map((c) => [c, actual[c]])) as Partial<RegistroModelo347>;
};

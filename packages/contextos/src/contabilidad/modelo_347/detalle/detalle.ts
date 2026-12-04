import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { MetaModelo } from "@olula/lib/dominio.ts";
import { Modelo347 } from "../diseño.ts";
import { cambiosModelo347, modelo347Vacio, validarModelo347 } from "../dominio.ts";
import { getModelo347, patchModelo347 } from "../infraestructura.ts";
import { ContextoDetalleModelo347, EstadoDetalleModelo347 } from "./diseño.ts";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleModelo347, ContextoDetalleModelo347>;

export const metaModelo347: MetaModelo<Modelo347> = {
    campos: {
        nif: { requerido: true, maximo: 9 },
        nombre: { requerido: true, maximo: 40 },
        telefono: { requerido: false, maximo: 9 },
        contacto: { requerido: false, maximo: 40 },
        justificante: { requerido: false, maximo: 13 },
        complementaria: { tipo: "checkbox" },
        sustitutiva: { tipo: "checkbox" },
        justificanteAnterior: { requerido: false, maximo: 13 },
        origen: { requerido: true, tipo: "selector" },
        serieId: { requerido: false },
        importeMinimo: { requerido: true, tipo: "decimal", decimales: 2 },
        importeMinimoCobros: { requerido: true, tipo: "decimal", decimales: 2 },
        importeMinimoEfectivo: { requerido: true, tipo: "decimal", decimales: 2 },
    },
    validacion: validarModelo347,
};

export const contextoDetalleModelo347Inicial: ContextoDetalleModelo347 = {
    estado: "INICIAL",
    modelo: modelo347Vacio(),
};

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const id = payload as string;
    if (!id) {
        return { ...contexto, estado: "INICIAL", modelo: modelo347Vacio() };
    }
    const modelo = await getModelo347(id);
    return { ...contexto, estado: "ABIERTO", modelo };
};

/** Vuelve a leer la cabecera (tras guardar o calcular) y avisa al maestro. */
export const refrescarModelo: ProcesarDetalle = async (contexto) => {
    const modelo = await getModelo347(contexto.modelo.id);
    return [{ ...contexto, estado: "ABIERTO", modelo }, [["modelo_347_cambiado", modelo]]];
};

export const guardarModelo347 = async (
    contexto: ContextoDetalleModelo347,
    modelo: Modelo347
): Promise<void> => {
    const cambios = cambiosModelo347(contexto.modelo, modelo);
    if (Object.keys(cambios).length > 0) {
        await patchModelo347(modelo.id, cambios);
    }
};

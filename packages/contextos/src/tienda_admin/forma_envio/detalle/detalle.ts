import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { EdicionFormaEnvioTienda, FormaEnvioTienda } from "../diseño.ts";
import { cambiosDeEdicion, formaEnvioVacia, hayCambios } from "../dominio.ts";
import { getFormaEnvio, patchFormaEnvio } from "../infraestructura.ts";
import { ContextoDetalleFormaEnvio, EstadoDetalleFormaEnvio } from "./diseño.ts";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleFormaEnvio, ContextoDetalleFormaEnvio>;

export const contextoDetalleFormaEnvioInicial: ContextoDetalleFormaEnvio = {
    estado: "INICIAL",
    forma: formaEnvioVacia(),
};

export const refrescarForma: ProcesarDetalle = async (contexto) => {
    const forma = await getFormaEnvio(contexto.forma.id);
    return [{ ...contexto, forma }, [["forma_envio_cambiada", forma]]];
};

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const id = payload as string | undefined;
    if (!id) return { ...contexto, estado: "INICIAL", forma: formaEnvioVacia() };
    const forma = await getFormaEnvio(id);
    return { ...contexto, estado: "ABIERTO", forma };
};

export const guardarDatos = async (forma: FormaEnvioTienda, edicion: EdicionFormaEnvioTienda): Promise<boolean> => {
    const cambios = cambiosDeEdicion(forma, edicion);
    if (!hayCambios(cambios)) return false;
    await patchFormaEnvio(forma.id, cambios);
    return true;
};

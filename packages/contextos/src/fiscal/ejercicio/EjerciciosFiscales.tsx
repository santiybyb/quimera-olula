import { MaestroConDetalleEjercicio } from "#/contabilidad/ejercicio/maestro/MaestroConDetalleEjercicio.tsx";
import { DetalleEjercicioFiscal } from "./detalle/DetalleEjercicioFiscal.tsx";
import { useTFiscal } from "#/fiscal/i18n/index.ts";

/** Fiscalidad > Ejercicios fiscales (ejercicios.ui de facturación): el mismo
 * listado de la tabla `ejercicios` que Contabilidad > Apertura y Cierre de
 * Ejercicio, pero aquí sí se crean ejercicios. */
export const EjerciciosFiscales = () => {
    const t = useTFiscal();
    return <MaestroConDetalleEjercicio titulo={t("ejercicio.ejerciciosFiscales")} conAlta Detalle={DetalleEjercicioFiscal} />;
};

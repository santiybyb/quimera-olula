import { tAlmacen } from "../../i18n/index.ts";
import { Ubicacion } from "./Ubicacion.tsx";

interface UbicacionPickingProps {
    descripcion?: string;
    valor: string;
    nombre?: string;
    label?: string;
    autoFocus?: boolean;
    ref?: React.RefObject<HTMLInputElement | null>;
    onChange: (opcion: { valor: string; descripcion: string } | null) => void;
}

/** Selector de ubicaciones restringido a las zonas de función PICKING. */
export const UbicacionPicking = ({
    nombre = "ubicacion_id",
    label = tAlmacen("comun.ubicacionDePicking"),
    ...props
}: UbicacionPickingProps) => (
    <Ubicacion funcionZona="PICKING" enlace="" nombre={nombre} label={label} {...props} />
);

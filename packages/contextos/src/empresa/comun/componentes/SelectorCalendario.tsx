import { QSelect, QSelectProps } from "@olula/componentes/atomos/qselect.tsx";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useOpcionesCalendario } from "./opciones_calendario.js";

type SelectorCalendarioProps = Omit<QSelectProps, "opciones">;

/**
 * Selector de calendario (GET /empresa/calendario) con una opción "Sin calendario"
 * (valor vacío = null en la API).
 */
export const SelectorCalendario = (props: SelectorCalendarioProps) => {
    const t = useTEmpresa();
    const opciones = useOpcionesCalendario();

    return (
        <QSelect
            {...props}
            opciones={[{ valor: "", descripcion: t("empresa.sinCalendario") }, ...opciones]}
        />
    );
};

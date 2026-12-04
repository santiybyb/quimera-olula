import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { HookModelo } from "@olula/lib/useModelo.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useState } from "react";
import { useOpcionesCalendario } from "../../comun/componentes/opciones_calendario.js";
import { SelectorCalendario } from "../../comun/componentes/SelectorCalendario.js";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { CambiarDireccionCentroTrabajo } from "../cambiar_direccion/CambiarDireccionCentroTrabajo.js";
import { CentroTrabajo } from "../diseño.js";
import { direccionResumen } from "../dominio.js";
import "./TabGeneral.css";

interface TabGeneralProps {
    form: HookModelo<CentroTrabajo>;
    efectivoId: string;
    publicar: EmitirEvento;
}

export const TabGeneral = ({ form, efectivoId, publicar }: TabGeneralProps) => {

    const t = useTEmpresa();
    const { uiProps, modelo } = form;
    const [editandoDireccion, setEditandoDireccion] = useState(false);
    const calendarios = useOpcionesCalendario();

    const resumen = direccionResumen(modelo);

    // Calendario efectivo: el del centro o, si no tiene, el de la empresa.
    const descripcionEfectivo = calendarios.find((c) => c.valor === efectivoId)?.descripcion ?? "";
    const textoEfectivo = !efectivoId
        ? t("centroTrabajo.sinCalendario")
        : modelo.calendarioId
            ? descripcionEfectivo
            : t("centroTrabajo.calendarioDeLaEmpresa", { nombre: descripcionEfectivo });

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("centroTrabajo.descripcion")} {...uiProps("descripcion")} />
                {/* La empresa no se cambia: solo lectura */}
                <SelectorEmpresa
                    label={t("centroTrabajo.empresa")}
                    nombre="empresaId"
                    valor={modelo.empresaId}
                    soloLectura
                />
                <SelectorCalendario label={t("centroTrabajo.calendario")} {...uiProps("calendarioId")} />
                <QInput
                    label={t("centroTrabajo.calendarioEfectivo")}
                    nombre="calendarioEfectivo"
                    valor={textoEfectivo}
                    soloLectura
                />

                <section
                    className="TabGeneral-direccion-resumen"
                    aria-labelledby="centro-trabajo-direccion-etiqueta"
                >
                    <div
                        className="TabGeneral-direccion-resumen-label"
                        id="centro-trabajo-direccion-etiqueta"
                    >
                        {t("centroTrabajo.direccion")}
                    </div>
                    <div className="TabGeneral-direccion-resumen-contenido">
                        <span title={resumen.length === 0 ? undefined : resumen}>
                            {resumen.length === 0 ? t("centroTrabajo.direccionSinDefinir") : resumen}
                        </span>
                        <QBoton
                            tamaño="pequeño"
                            variante="texto"
                            onClick={() => setEditandoDireccion(true)}
                        >
                            {t("centroTrabajo.editar")}
                        </QBoton>
                    </div>
                </section>
            </quimera-formulario>

            {editandoDireccion && (
                <CambiarDireccionCentroTrabajo
                    centroTrabajo={modelo}
                    publicar={publicar}
                    onCerrar={() => setEditandoDireccion(false)}
                />
            )}
        </div>
    );
};

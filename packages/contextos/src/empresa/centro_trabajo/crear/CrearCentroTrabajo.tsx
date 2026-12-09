import { PaisSelector } from "#/comun/componentes/pais/pais.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useMemo } from "react";
import { SelectorCalendario } from "../../comun/componentes/SelectorCalendario.js";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { postCentroTrabajo } from "../infraestructura.js";
import "./CrearCentroTrabajo.css";
import { metaNuevoCentroTrabajo, nuevoCentroTrabajoInicial } from "./crear.js";

export const CrearCentroTrabajo = ({
    publicar,
}: {
    publicar: EmitirEvento;
}) => {
    // useModelo reinicia el modelo cuando cambia la identidad del inicial: va memoizado.
    const t = useTEmpresa();
    const inicial = useMemo(nuevoCentroTrabajoInicial, []);

    const { modelo: centro, uiProps, valido } = useModelo(metaNuevoCentroTrabajo, inicial);

    const crear_ = useCallback(
        async () => {
            const id = await postCentroTrabajo(centro);
            publicar("centro_trabajo_creado", id);
        },
        [centro, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_centro_trabajo_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="crearCentroTrabajo"
            titulo={t("centroTrabajo.crearCentroTrabajo")}
            onCerrar={cancelar}
        >
            <div className="CrearCentroTrabajo">
                <quimera-formulario>
                    <QInput label={t("centroTrabajo.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <SelectorEmpresa label={t("centroTrabajo.empresa")} {...uiProps("empresaId")} />
                    <SelectorCalendario label={t("centroTrabajo.calendario")} {...uiProps("calendarioId")} />
                    <QInput label={t("centroTrabajo.nombreDeVia")} {...uiProps("nombreVia")} />
                    <QInput label={t("centroTrabajo.codPostal")} {...uiProps("codPostal")} />
                    <QInput label={t("centroTrabajo.ciudad")} {...uiProps("ciudad")} />
                    <QInput label={t("centroTrabajo.provincia")} {...uiProps("provincia")} />
                    <PaisSelector label={t("centroTrabajo.pais")} {...uiProps("paisId")} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("centroTrabajo.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

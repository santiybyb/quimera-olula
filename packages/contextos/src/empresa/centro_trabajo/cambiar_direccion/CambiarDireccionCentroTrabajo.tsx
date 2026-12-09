import { PaisSelector } from "#/comun/componentes/pais/pais.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { MetaModelo } from "@olula/lib/dominio.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useRef } from "react";
import { CentroTrabajo } from "../diseño.js";
import { patchCentroTrabajo } from "../infraestructura.js";
import "./CambiarDireccionCentroTrabajo.css";

const metaDireccionCentroTrabajo: MetaModelo<CentroTrabajo> = {
    campos: {
        nombreVia: { requerido: true },
        codPostal: { requerido: false },
        ciudad: { requerido: true },
        provincia: { requerido: false },
        paisId: { requerido: false },
    },
};

/**
 * Modal de cambio de dirección (mismo patrón que CambiarDireccionEmpresa, con los campos
 * que guarda el servidor para un centro de trabajo).
 */
export const CambiarDireccionCentroTrabajo = ({
    centroTrabajo,
    publicar,
    onCerrar,
}: {
    centroTrabajo: CentroTrabajo;
    publicar: EmitirEvento;
    onCerrar: () => void;
}) => {
    // Snapshot al abrir: el refresco del detalle no debe reiniciar el formulario.
    const t = useTEmpresa();
    const alAbrir = useRef(centroTrabajo);

    const { modelo, uiProps, valido } = useModelo(
        metaDireccionCentroTrabajo,
        alAbrir.current,
    );

    const guardar_ = useCallback(
        async () => {
            await patchCentroTrabajo(centroTrabajo.id, {
                nombreVia: modelo.nombreVia,
                codPostal: modelo.codPostal,
                ciudad: modelo.ciudad,
                provinciaId: modelo.provinciaId,
                provincia: modelo.provincia,
                paisId: modelo.paisId,
            });
            publicar("direccion_cambiada");
            onCerrar();
        },
        [centroTrabajo.id, modelo, publicar, onCerrar],
    );

    const [guardar, cancelar] = useForm(guardar_, onCerrar);

    return (
        <QModal
            abierto={true}
            nombre="cambiarDireccionCentroTrabajo"
            titulo={t("centroTrabajo.direccion")}
            onCerrar={cancelar}
        >
            <div className="CambiarDireccionCentroTrabajo">
                <quimera-formulario>
                    <QInput label={t("centroTrabajo.nombreDeVia")} {...uiProps("nombreVia")} />
                    <QInput label={t("centroTrabajo.codPostal")} {...uiProps("codPostal")} />
                    <QInput label={t("centroTrabajo.ciudad")} {...uiProps("ciudad")} />
                    <QInput label={t("centroTrabajo.provincia")} {...uiProps("provincia")} />
                    <PaisSelector label={t("centroTrabajo.pais")} {...uiProps("paisId")} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={guardar} deshabilitado={!valido}>
                        {t("centroTrabajo.guardar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

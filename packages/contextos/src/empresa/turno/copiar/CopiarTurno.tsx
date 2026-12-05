import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useRef } from "react";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { Turno } from "../diseño.js";
import { postCopiarTurno } from "../infraestructura.js";
import "./CopiarTurno.css";
import { copiaTurnoInicial, metaCopiaTurno } from "./copiar.js";

/**
 * Modal de copia de un turno: pide la descripción y la empresa (opcional) de la copia.
 * Emite "turno_copiado" con el id del nuevo turno o "copia_cancelada".
 */
export const CopiarTurno = ({
    turno,
    publicar,
}: {
    turno: Turno;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    // Snapshot al abrir: el refresco del detalle no debe reiniciar el formulario.
    const inicial = useRef(copiaTurnoInicial(turno, t("turno.copiaDe", { nombre: turno.descripcion })));

    const { modelo: copia, uiProps, valido } = useModelo(metaCopiaTurno, inicial.current);

    const copiar_ = useCallback(
        async () => {
            const id = await postCopiarTurno(turno.id, copia);
            publicar("turno_copiado", id);
        },
        [turno.id, copia, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("copia_cancelada"),
        [publicar],
    );

    const [copiar, cancelar] = useForm(copiar_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="copiarTurno"
            titulo={t("turno.copiarTurno")}
            onCerrar={cancelar}
        >
            <div className="CopiarTurno">
                <quimera-formulario>
                    <QInput label={t("turno.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <SelectorEmpresa
                        label={t("turno.empresa")}
                        {...uiProps("empresaId")}
                        textoVacio={t("turno.compartido")}
                    />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={copiar} deshabilitado={!valido}>
                        {t("turno.copiar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

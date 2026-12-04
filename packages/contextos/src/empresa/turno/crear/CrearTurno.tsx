import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useMemo, useState } from "react";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { FranjaTurno } from "../diseño.js";
import { franjasValidas } from "../dominio.js";
import { EditorFranjas } from "../editor_franjas/EditorFranjas.js";
import { postTurno } from "../infraestructura.js";
import "./CrearTurno.css";
import { metaNuevoTurno, nuevoTurnoInicial } from "./crear.js";

export const CrearTurno = ({
    publicar,
}: {
    publicar: EmitirEvento;
}) => {
    // useModelo reinicia el modelo cuando cambia la identidad del inicial: va memoizado.
    const t = useTEmpresa();
    const inicial = useMemo(nuevoTurnoInicial, []);
    const [franjas, setFranjas] = useState<FranjaTurno[]>([]);

    const { modelo: turno, uiProps, valido } = useModelo(metaNuevoTurno, inicial);

    const crear_ = useCallback(
        async () => {
            const id = await postTurno(turno, franjas);
            publicar("turno_creado", id);
        },
        [turno, franjas, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_turno_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="crearTurno"
            titulo={t("turno.crearTurno")}
            onCerrar={cancelar}
        >
            <div className="CrearTurno">
                <quimera-formulario>
                    <QInput label={t("turno.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <SelectorEmpresa
                        label={t("turno.empresa")}
                        {...uiProps("empresaId")}
                        textoVacio={t("turno.compartido")}
                    />
                </quimera-formulario>

                <EditorFranjas franjas={franjas} onChange={setFranjas} />

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido || !franjasValidas(franjas)}>
                        {t("turno.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

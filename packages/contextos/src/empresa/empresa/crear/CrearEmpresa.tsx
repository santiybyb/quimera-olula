import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { postEmpresa } from "../infraestructura.js";
import "./CrearEmpresa.css";
import { metaNuevaEmpresa, nuevaEmpresaInicial } from "./crear.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";

export const CrearEmpresa = ({
    publicar,
}: {
    publicar: EmitirEvento;
}) => {
    // useModelo reinicia el modelo cuando cambia la identidad del inicial, así que
    // crearlo en cada render entra en bucle y borra lo escrito.
    const t = useTEmpresa();
    const inicial = useMemo(nuevaEmpresaInicial, []);

    const { modelo: empresa, uiProps, valido } = useModelo(
        metaNuevaEmpresa,
        inicial,
    );

    const crear_ = useCallback(
        async () => {
            const id = await postEmpresa(empresa);
            publicar("empresa_creada", id);
        },
        [empresa, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_empresa_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="mostrar"
            titulo={t("empresa.crearEmpresa")}
            onCerrar={cancelar}
        >
            <div className="CrearEmpresa">
                <quimera-formulario>
                    <QInput label={t("empresa.nombre")} {...uiProps("nombre")} ref={focus} />
                    <QInput label={t("empresa.cifNifEspaciado")} {...uiProps("cifNif")} />
                    <QInput label={t("empresa.administrador")} {...uiProps("administrador")} />
                    <QInput label={t("empresa.ejercicio")} {...uiProps("ejercicioId")} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("empresa.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

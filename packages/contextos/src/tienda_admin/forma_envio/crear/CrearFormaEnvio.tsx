import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useMemo, useState } from "react";
import { ejecutarConConflicto } from "../../comun/errores.ts";
import { esRecogida, metaNuevaFormaEnvio, nuevaFormaEnvioVacia, opcionesTipo, TEXTO_ENTREGA_PADRES } from "../dominio.ts";
import { postFormaEnvio } from "../infraestructura.ts";

export const CrearFormaEnvio = ({
    websiteId,
    publicar,
}: {
    websiteId: number;
    publicar: EmitirEvento;
}) => {
    const inicial = useMemo(nuevaFormaEnvioVacia, []);
    const { modelo, uiProps, valido } = useModelo(metaNuevaFormaEnvio, inicial);
    const { intentar } = useContext(ContextoError);
    const [errorCodigo, setErrorCodigo] = useState<string | null>(null);

    const crear = async () => {
        setErrorCodigo(null);
        let id = "";
        const ok = await ejecutarConConflicto(
            async () => {
                id = await postFormaEnvio(websiteId, modelo);
            },
            intentar,
            (conflicto) => setErrorCodigo(conflicto.mensaje),
        );
        if (ok) await publicar("forma_envio_creada", id);
    };

    const codigo = uiProps("codigo");

    return (
        <QModal
            abierto={true}
            nombre="crearFormaEnvio"
            titulo="Nueva forma de envío"
            onCerrar={() => publicar("alta_de_forma_envio_cancelada")}
        >
            <div className="CrearFormaEnvio">
                <quimera-formulario>
                    <QSelect label="Tipo" {...uiProps("tipo")} opciones={opcionesTipo} />
                    <QInput
                        label="Código"
                        {...codigo}
                        erroneo={codigo.erroneo || errorCodigo !== null}
                        textoValidacion={errorCodigo ?? codigo.textoValidacion}
                    />
                    <QInput label="Nombre" {...uiProps("nombre")} />
                    <QInput label="Descripción (opcional)" {...uiProps("descripcion")} />
                    {esRecogida(modelo) && <QCheckbox label={TEXTO_ENTREGA_PADRES} {...uiProps("entregaPadres")} />}
                </quimera-formulario>
                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        Crear
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

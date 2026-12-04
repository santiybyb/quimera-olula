import { Articulo } from "#/almacen/comun/componentes/Articulo.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { ComponenteFabricacion, FabricacionArticulo } from "../diseño.ts";
import { metaComponente, modeloComponente } from "../dominio.ts";
import { patchComponente } from "../infraestructura.ts";

/** Cambio del artículo y la cantidad de un componente (plugin `articulos_compuestos`). */
export const CambiarComponente = ({
    articulo,
    componente,
    onCambiado,
    onCancelar,
}: {
    articulo: FabricacionArticulo;
    componente: ComponenteFabricacion;
    onCambiado: () => Promise<void>;
    onCancelar: () => void;
}) => {
    const inicial = useMemo(() => modeloComponente(componente), [componente]);
    const meta = useMemo(() => metaComponente(articulo.id), [articulo.id]);
    const { modelo, uiProps, valido } = useModelo(meta, inicial);

    const cambiar_ = useCallback(async () => {
        await patchComponente(articulo.id, componente.id, modelo);
        await onCambiado();
    }, [articulo.id, componente.id, modelo, onCambiado]);

    const [cambiar, cancelar] = useForm(cambiar_, onCancelar);

    return (
        <QModal abierto={true} nombre="cambiarComponente" titulo="Editar componente" onCerrar={cancelar}>
            <quimera-formulario>
                <Articulo label="Componente" {...uiProps("componenteArticuloId", "descripcionComponente")} autoFocus />
                <QInput label="Cantidad" {...uiProps("cantidad")} />
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={cambiar} deshabilitado={!valido}>
                    Guardar
                </QBoton>
            </div>
        </QModal>
    );
};

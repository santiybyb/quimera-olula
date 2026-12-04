import { Articulo } from "#/almacen/comun/componentes/Articulo.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { FabricacionArticulo } from "../diseño.ts";
import { metaComponente, nuevoComponenteVacio } from "../dominio.ts";
import { postComponente } from "../infraestructura.ts";

/** Alta de un componente del artículo (plugin `articulos_compuestos`). */
export const CrearComponente = ({
    articulo,
    onCreado,
    onCancelar,
}: {
    articulo: FabricacionArticulo;
    onCreado: () => Promise<void>;
    onCancelar: () => void;
}) => {
    // El modelo inicial SIEMPRE va memoizado: useModelo lo reinicia cuando cambia su identidad.
    const inicial = useMemo(nuevoComponenteVacio, []);
    const meta = useMemo(() => metaComponente(articulo.id), [articulo.id]);
    const { modelo, uiProps, valido } = useModelo(meta, inicial);

    const crear_ = useCallback(async () => {
        await postComponente(articulo.id, modelo);
        await onCreado();
    }, [articulo.id, modelo, onCreado]);

    const [crear, cancelar] = useForm(crear_, onCancelar);

    return (
        <QModal abierto={true} nombre="crearComponente" titulo="Nuevo componente" onCerrar={cancelar}>
            <quimera-formulario>
                <Articulo label="Componente" {...uiProps("componenteArticuloId", "descripcionComponente")} autoFocus />
                <QInput label="Cantidad" {...uiProps("cantidad")} />
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={crear} deshabilitado={!valido}>
                    Crear
                </QBoton>
            </div>
        </QModal>
    );
};

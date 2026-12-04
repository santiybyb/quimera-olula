import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { ComponenteFabricacion, FabricacionArticulo } from "../diseño.ts";
import { deleteComponente } from "../infraestructura.ts";

/** Borrado de un componente del artículo (plugin `articulos_compuestos`). */
export const BorrarComponente = ({
    articulo,
    componente,
    onBorrado,
    onCancelar,
}: {
    articulo: FabricacionArticulo;
    componente: ComponenteFabricacion;
    onBorrado: () => Promise<void>;
    onCancelar: () => void;
}) => {
    const borrar_ = useCallback(async () => {
        await deleteComponente(articulo.id, componente.id);
        await onBorrado();
    }, [articulo.id, componente.id, onBorrado]);

    const [borrar, cancelar] = useForm(borrar_, onCancelar);

    return (
        <QModalConfirmacion
            nombre="borrarComponente"
            abierto={true}
            titulo="Borrar componente"
            mensaje={`¿Está seguro de que desea borrar el componente "${componente.articuloId}"?`}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};

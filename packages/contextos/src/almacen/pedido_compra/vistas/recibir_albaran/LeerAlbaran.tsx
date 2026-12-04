import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback, useRef, useState } from "react";
import { getInfoLineasPedidoCompra } from "../../infraestructura.ts";
import { useTAlmacen } from "../../../i18n/index.ts";

export const LeerAlbaran = ({
    publicar,
    pedidoCompraId,
}: {
    publicar: EmitirEvento;
    pedidoCompraId: string;
}) => {
    const t = useTAlmacen();
    const inputRef = useRef<HTMLInputElement>(null);
    const [fichero, setFichero] = useState<File | null>(null);

    const onFicheroSeleccionado = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setFichero(e.target.files?.[0] ?? null);
        },
        []
    );

    const analizar_ = useCallback(
        async () => {
            const lineas = await getInfoLineasPedidoCompra(pedidoCompraId, fichero!);
            publicar("foto_analizada", lineas);
        },
        [fichero, pedidoCompraId, publicar]
    );

    const cancelar_ = useCallback(
        () => publicar("leer_albaran_cancelado"),
        [publicar]
    );

    const [analizar, cancelar, analizando] = useForm(analizar_, cancelar_);

    return (
        <QModal
            abierto={true}
            nombre="leerAlbaran"
            titulo={t("pedido_compra.leerAlbaran")}
            onCerrar={cancelar}
        >
            <quimera-formulario>
                <div style={{ marginBottom: "1rem" }}>
                    <label>{t("pedido_compra.ficheroDelAlbaran")}</label>
                    <input
                        ref={inputRef}
                        type="file"
                        // Los tipos que admite el servidor; al ser de imagen, el móvil ofrece
                        // también hacer la foto con la cámara.
                        accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                        onChange={onFicheroSeleccionado}
                    />
                </div>
            </quimera-formulario>

            <div className="botones maestro-botones">
                <QBoton onClick={analizar} deshabilitado={!fichero || analizando}>
                    {analizando ? t("pedido_compra.analizando") : t("pedido_compra.analizar")}
                </QBoton>
            </div>
        </QModal>
    );
};

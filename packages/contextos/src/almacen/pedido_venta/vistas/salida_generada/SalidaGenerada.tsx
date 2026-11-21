import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";

export const SalidaGenerada = ({
    publicar,
    idOrden,
}: {
    publicar: EmitirEvento;
    idOrden: string;
}) => {
    const cerrar = () => publicar("cerrar_confirmacion");

    return (
        <QModal
            nombre="salidaGenerada"
            abierto={true}
            titulo="Salida generada"
            onCerrar={cerrar}
        >
            <div className="mensaje">
                La salida se ha generado correctamente.
            </div>
            <p>
                <ValorConEnlace href={urlFicha.orden(idOrden)} etiqueta={`Abrir orden ${idOrden}`}>
                    Orden de salida {idOrden}
                </ValorConEnlace>
            </p>
        </QModal>
    );
};

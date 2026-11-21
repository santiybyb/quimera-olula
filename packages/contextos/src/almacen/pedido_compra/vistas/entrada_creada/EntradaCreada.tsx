import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";

export const EntradaCreada = ({
    publicar,
    idOrden,
}: {
    publicar: EmitirEvento;
    idOrden: string;
}) => {
    const cerrar = () => publicar("cerrar_confirmacion");

    return (
        <QModal
            nombre="entradaCreada"
            abierto={true}
            titulo="Entrada creada"
            onCerrar={cerrar}
        >
            <div className="mensaje">
                La entrada se ha creado correctamente.
            </div>
            <p>
                <ValorConEnlace href={urlFicha.orden(idOrden)} etiqueta={`Abrir orden ${idOrden}`}>
                    Orden de entrada {idOrden}
                </ValorConEnlace>
            </p>

        </QModal>
    );
};

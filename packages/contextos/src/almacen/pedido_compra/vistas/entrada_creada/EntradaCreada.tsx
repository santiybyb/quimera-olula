import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { tAlmacen } from "../../../i18n/index.ts";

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
            titulo={tAlmacen("pedido_compra.entradaCreada")}
            onCerrar={cerrar}
        >
            <div className="mensaje">
                {tAlmacen("pedido_compra.laEntradaSeHaCreadoCorrectamente")}
            </div>
            <p>
                <ValorConEnlace href={urlFicha.orden(idOrden)} etiqueta={tAlmacen("mapa.abrirOrdenOrdenid", { ordenId: idOrden })}>
                    {tAlmacen("pedido_compra.verOrdenDeEntradaIdorden", { idOrden })}
                </ValorConEnlace>
            </p>

        </QModal>
    );
};

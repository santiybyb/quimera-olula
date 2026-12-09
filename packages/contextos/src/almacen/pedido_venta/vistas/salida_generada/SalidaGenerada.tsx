import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { tAlmacen } from "../../../i18n/index.ts";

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
            titulo={tAlmacen("pedido_venta.salidaGenerada")}
            onCerrar={cerrar}
        >
            <div className="mensaje">
                {tAlmacen("pedido_venta.laSalidaSeHaGeneradoCorrectamente")}
            </div>
            <p>
                <ValorConEnlace href={urlFicha.orden(idOrden)} etiqueta={tAlmacen("mapa.abrirOrdenOrdenid", { ordenId: idOrden })}>
                    {tAlmacen("pedido_venta.verOrdenDeSalidaIdorden", { idOrden })}
                </ValorConEnlace>
            </p>
        </QModal>
    );
};

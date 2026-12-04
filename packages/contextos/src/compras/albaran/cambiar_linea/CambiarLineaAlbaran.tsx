import { ArticuloLinea } from "#/compras/comun/componentes/articulo_linea/ArticuloLinea.tsx";
import { conDecimalesCoste } from "#/compras/comun/dominio.ts";
import { GrupoIvaProducto } from "#/ventas/comun/componentes/grupo_iva_producto.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useForm } from "@olula/lib/useForm.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo, useState } from "react";
import { Albaran, LineaAlbaran } from "../diseño.ts";
import { lineaDePedido, metaLineaAlbaran, modeloLineaAlbaran } from "../dominio.ts";
import { patchLineaAlbaran } from "../infraestructura.ts";
import "./CambiarLineaAlbaran.css";
import { LotesLineaAlbaran } from "./LotesLineaAlbaran.tsx";
import { useTCompras } from "#/compras/i18n/index.ts";

export const CambiarLineaAlbaran = ({
    albaran,
    linea,
    publicar,
}: {
    albaran: Albaran;
    linea: LineaAlbaran;
    publicar: EmitirEvento;
}) => {
    const t = useTCompras();
    const inicial = useMemo(() => modeloLineaAlbaran(linea), [linea]);
    const meta = useMemo(() => conDecimalesCoste(metaLineaAlbaran, "pvpUnitario"), []);
    const { modelo, uiProps, valido, set } = useModelo(meta, inicial);

    const porLotes = linea.porLotes;

    const cambiar_ = useCallback(async () => {
        // Por lotes, la cantidad es la suma de los lotes: no se manda.
        const { cantidad: _cantidad, ...sinCantidad } = modelo;
        await patchLineaAlbaran(albaran.id, linea.id, porLotes ? sinCantidad : modelo);
        publicar("linea_cambiada", linea.id);
    }, [modelo, porLotes, albaran.id, linea.id, publicar]);

    const cancelar_ = useCallback(
        () => publicar("cambio_de_linea_cancelado"),
        [publicar]
    );

    const [mostrarMas, setMostrarMas] = useState(false);

    const [cambiar, cancelar] = useForm(cambiar_, cancelar_);

    return (
        <QModal
            abierto={true}
            nombre="cambiarLineaAlbaranCompra"
            titulo={t("comun.lineas.cambiar")}
            onCerrar={cancelar}
        >
            <div className="CambiarLineaAlbaran">
                {lineaDePedido(linea) && (
                    <p className="aviso-linea-pedido">
                        {t("albaran.detalle.avisoLineaPedido")}
                    </p>
                )}
                <quimera-formulario>
                    <ArticuloLinea
                        tipoArticulo={modelo.tipoArticulo}
                        referencia={modelo.referencia}
                        descripcionArticulo={modelo.descripcionArticulo}
                        descripcion={modelo.descripcion}
                        nombre="referenciaLineaAlbaranCompra"
                        onChange={(cambios) => set({ ...modelo, ...cambios })}
                        bloqueado={lineaDePedido(linea)}
                    />
                    <QInput label={t("comun.lineas.cantidad")} {...uiProps("cantidad")} soloLectura={porLotes} />
                    <QInput label={t("comun.lineas.costeUnitario")} {...uiProps("pvpUnitario")} />

                    <div className="mostrar-mas-fila">
                        <button
                            type="button"
                            className="mostrar-mas-btn"
                            onClick={() => setMostrarMas((v) => !v)}
                        >
                            {mostrarMas ? t("comun.lineas.menosOpciones") : t("comun.lineas.masOpciones")}
                        </button>
                    </div>

                    {mostrarMas && (
                        <>
                            <QInput label={t("comun.lineas.pctDescuento")} {...uiProps("dtoPorcentual")} />
                            <QInput label={t("comun.lineas.descuentoLineal")} {...uiProps("dtoLineal")} />
                            <GrupoIvaProducto {...uiProps("grupoIvaProductoId")} />
                            <QInput label={t("comun.lineas.pctIva")} {...uiProps("tipoIva")} soloLectura />
                            <QInput label={t("comun.lineas.pctIrpf")} {...uiProps("tipoIrpf")} />
                        </>
                    )}
                </quimera-formulario>
                {porLotes && <LotesLineaAlbaran albaran={albaran} linea={linea} publicar={publicar} />}
                <div className="botones maestro-botones">
                    <QBoton onClick={cambiar} deshabilitado={!valido}>
                        {t("comun.botones.cambiar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

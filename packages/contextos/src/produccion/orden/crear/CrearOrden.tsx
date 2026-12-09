import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { CampoFecha } from "../../comun/componentes/CampoFecha.tsx";
import { useMemo } from "react";
import { SelectorArticuloFabricado } from "../../articulo/SelectorArticuloFabricado.tsx";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { fechaDdMmAaaa } from "../../comun/dominio.ts";
import { fechaFabricacionPorDefecto, metaNuevaOrden, nuevaOrdenVacia } from "../dominio.ts";
import { postOrden } from "../infraestructura.ts";
import { useTProduccion } from "#/produccion/i18n/index.ts";

/** Alta de una orden de producción con su lote (una orden, un lote). */
export const CrearOrden = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTProduccion();
    const vacia = useMemo(() => nuevaOrdenVacia(), []);
    const porDefecto = useMemo(() => fechaDdMmAaaa(fechaFabricacionPorDefecto()), []);

    return (
        <CrearSimple
            publicar={publicar}
            nombre="crearOrdenProduccion"
            titulo={t("orden.nuevaOrden")}
            clase="CrearOrdenProduccion FormOrdenProduccion"
            meta={metaNuevaOrden}
            vacio={vacia}
            crear={postOrden}
            campos={({ uiProps }, focus) => (
                <>
                    <CampoFecha label={t("orden.fecha")} {...uiProps("fecha")} />
                    <CampoFecha label={t("orden.fechaDeEntrega")} {...uiProps("fechaEntrega")} />
                    <QInput label={t("orden.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <h4 className="subtitulo-lote">{t("orden.lote")}</h4>
                    <SelectorArticuloFabricado {...uiProps("articuloId")} />
                    <QInput label={t("orden.cantidad")} {...uiProps("cantidad")} />
                    <CampoFecha label={t("orden.fechaFabricacionVacia", { fecha: porDefecto })} {...uiProps("fechaFabricacion")} />
                </>
            )}
        />
    );
};

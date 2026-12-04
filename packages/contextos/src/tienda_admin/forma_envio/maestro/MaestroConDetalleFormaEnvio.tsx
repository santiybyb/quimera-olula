import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getIdUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { useEffect } from "react";
import { SelectorWebsite } from "../../comun/componentes/SelectorWebsite.tsx";
import { useWebsiteActivo } from "../../comun/website_store.ts";
import { CrearFormaEnvio } from "../crear/CrearFormaEnvio.tsx";
import { DetalleFormaEnvio } from "../detalle/DetalleFormaEnvio.tsx";
import { FormaEnvioTienda } from "../diseño.ts";
import { esRecogida, TEXTO_ENTREGA_PADRES, textoTipo } from "../dominio.ts";
import "./MaestroConDetalleFormaEnvio.css";
import { getMaquina } from "./maquina.ts";

const Distintivos = ({ forma }: { forma: FormaEnvioTienda }) => (
    <span className="FormaEnvio-distintivos">
        <QEtiqueta variante={esRecogida(forma) ? "primario" : "gris"}>{textoTipo(forma.tipo)}</QEtiqueta>
        {forma.entregaPadres && <QEtiqueta variante="exito">{TEXTO_ENTREGA_PADRES}</QEtiqueta>}
        {!forma.activo && <QEtiqueta variante="gris">Inactiva</QEtiqueta>}
    </span>
);

const metaTablaFormaEnvio: MetaTabla<FormaEnvioTienda> = [
    { id: "nombre", cabecera: "Nombre", estilo: "destacado" },
    { id: "codigo", cabecera: "Código" },
    { id: "tipo", cabecera: "Tipo", render: (f: FormaEnvioTienda) => <Distintivos forma={f} /> },
];

const TarjetaFormaEnvio = (forma: FormaEnvioTienda) => (
    <div className="FormaEnvio-tarjeta" key={forma.id}>
        <div className="FormaEnvio-tarjeta-fila">
            <strong>{forma.nombre}</strong>
            <Distintivos forma={forma} />
        </div>
        <div className="FormaEnvio-tarjeta-fila">
            <span>{forma.codigo}</span>
        </div>
    </div>
);

export const MaestroConDetalleFormaEnvio = ({ embebido = false }: { embebido?: boolean }) => {
    const id = getIdUrlParams();

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        formas: listaActivaEntidadesInicial<FormaEnvioTienda>(id, criteriaDefecto),
        websiteId: null,
    });

    const { estado, formas } = ctx;
    const websiteId = useWebsiteActivo();

    useUrlParams(formas.activo, formas.criteria);

    useEffect(() => {
        if (websiteId !== null) emitir("website_cambiado", websiteId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [websiteId]);

    return (
        <div className="FormaEnvio">
            <MaestroDetalle<FormaEnvioTienda>
                Maestro={
                    <>
                        {!embebido && (
                            <>
                                <h2>Formas de envío</h2>
                                <SelectorWebsite />
                            </>
                        )}
                        <Listado<FormaEnvioTienda>
                            metaTabla={metaTablaFormaEnvio}
                            mostrarFiltros={false}
                            criteria={formas.criteria}
                            modoInicial="tarjetas"
                            tarjeta={TarjetaFormaEnvio}
                            entidades={formas.lista}
                            totalEntidades={formas.total}
                            seleccionada={formas.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton
                                        deshabilitado={websiteId === null}
                                        onClick={() => emitir("crear_forma_envio_solicitado")}
                                    >
                                        Nueva forma de envío
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("forma_envio_seleccionada", payload)}
                            onCriteriaChanged={() => undefined}
                        />
                    </>
                }
                Detalle={<DetalleFormaEnvio id={formas.activo} publicar={emitir} />}
                seleccionada={formas.activo}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && websiteId !== null && (
                <CrearFormaEnvio websiteId={websiteId} publicar={emitir} />
            )}
        </div>
    );
};

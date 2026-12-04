import {
  BotonEnviarEmailSeleccionados,
  EnvioEmailMaestro,
} from "#/comun/correo/documentos/maestro/EnvioEmailMaestro.tsx";
import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { TarjetaDocumentoVenta } from "#/ventas/comun/componentes/TarjetaDocumentoVenta.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { MetaFiltro } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.js";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { useEffect, useMemo, useState } from "react";
import {
  filtroAgente,
  filtroAlmacen,
  filtroCliente,
  filtroCodigo,
  filtroFechaDocumento,
} from "../../comun/filtros.tsx";
import { useTVentas } from "../../i18n/index.ts";
import { CrearFactura } from "../crear/CrearFactura.tsx";
import { DetalleFactura } from "../detalle/DetalleFactura.tsx";
import { Factura } from "../diseño.ts";
import {
  etiquetaEstadoFactura,
  facturaEditable,
  metaTablaFactura as metaTablaBase,
  widgetsFactura,
} from "../dominio.ts";
import { documentoCorreoFactura } from "../enviar_email/correo.ts";
import "./MaestroConDetalleFactura.css";
import { getMaquina } from "./maquina.ts";

export const MaestroConDetalleFactura = () => {
  const t = useTVentas();
  // Se recalculan al cambiar de idioma (t cambia).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const widgets = useMemo(() => widgetsFactura(), [t]);
  const { id, criteria } = getUrlParams();

  const { ctx, emitir } = useMaquina(getMaquina, {
    estado: "INICIAL",
    facturas: listaActivaEntidadesInicial<Factura>(id, criteria),
    seleccionados: [],
    envio: null,
  });

  // Como en los recibos: el modo multiselección es estado de la vista y los
  // ids marcados viven en la máquina.
  const [multiseleccion, setMultiseleccion] = useState(false);

  useUrlParams(ctx.facturas.activo, ctx.facturas.criteria);

  useEffect(() => {
    emitir("recarga_de_facturas_solicitada", ctx.facturas.criteria);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const metaTablaFactura = [
    {
      id: "estadoExpedicion",
      cabecera: t("documento.maestro.estado"),
      render: (factura: Factura) => (
        <EtiquetaEstado {...etiquetaEstadoFactura(factura)} />
      ),
    },
    ...metaTablaBase(),
  ] as MetaTabla<Factura>;

  const metaFiltroFactura: MetaFiltro = {
    codigo: filtroCodigo,
    cliente_id: filtroCliente,
    agente_id: filtroAgente,
    fecha: filtroFechaDocumento,
    almacen_id: filtroAlmacen,
  };

  return (
    <div className="Factura">
      <MaestroDetalle<Factura>
        Maestro={
          <>
            <h2>{t("factura.maestro.titulo")}</h2>
            <Listado<Factura>
              metaTabla={metaTablaFactura}
              metaFiltro={metaFiltroFactura}
              widgets={widgets}             
              pantalla="ventas.factura"
              tarjeta={(factura) => (
                <TarjetaDocumentoVenta
                  codigo={factura.codigo}
                  nombreCliente={factura.cliente.nombre_cliente}
                  fecha={factura.fecha}
                  total={factura.total}
                  divisa={factura.divisa_id}
                  tasaConversion={factura.tasa_conversion}
                  totalDivisaEmpresa={factura.total_divisa_empresa}
                  estado={facturaEditable(factura) ? "pendiente" : "cerrado"}
                  etiquetaEstado={etiquetaEstadoFactura(factura)}
                />
              )}
              criteria={ctx.facturas.criteria}
              entidades={ctx.facturas.lista}
              totalEntidades={ctx.facturas.total}
              seleccionada={ctx.facturas.activo}
              seleccionadas={ctx.seleccionados}
              onMultiSeleccion={(ids) => emitir("seleccionados_cambiados", ids)}
              modoMultiseleccion={multiseleccion}
              onModoMultiseleccionChanged={setMultiseleccion}
              renderAcciones={() => (
                <div className="maestro-botones">
                  <QBoton onClick={() => emitir("crear_factura_solicitado")}>
                    {t("factura.maestro.nueva")}
                  </QBoton>
                  {multiseleccion && (
                    <BotonEnviarEmailSeleccionados
                      seleccionados={ctx.seleccionados}
                      documentos={ctx.facturas.lista}
                      publicar={emitir}
                    />
                  )}
                </div>
              )}
              onSeleccion={(payload) => emitir("factura_seleccionada", payload)}
              onCriteriaChanged={(payload) =>
                emitir("criteria_cambiado", payload)
              }
              onSiguientePagina={(payload) =>
                emitir("siguiente_pagina", payload)
              }
            />
          </>
        }
        Detalle={<DetalleFactura id={ctx.facturas.activo} publicar={emitir} />}
        seleccionada={ctx.facturas.activo}
        // modoDisposicion="maestro-50"
      />

      {ctx.estado === "CREANDO_FACTURA" && (
        <CrearFactura
          publicar={emitir}
          activo={true}
          onCancelar={() => emitir("creacion_factura_cancelada")}
        />
      )}

      <EnvioEmailMaestro
        documento={documentoCorreoFactura}
        estado={ctx.estado}
        envio={ctx.envio}
        publicar={emitir}
      />
    </div>
  );
};

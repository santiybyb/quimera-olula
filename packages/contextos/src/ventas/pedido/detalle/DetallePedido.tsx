import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { ModalTraza } from "#/comun/componentes/traza/ModalTraza.tsx";
import { EnviarDocumentoPorEmail } from "#/comun/correo/documentos/enviar/EnviarDocumentoPorEmail.tsx";
import { useTComun } from "#/comun/i18n/index.ts";
import { IndicadorGuardado } from "#/ventas/comun/componentes/IndicadorGuardado.tsx";
import { CambiarAgente } from "#/ventas/comun/componentes/moleculas/CambiarAgente/CambiarAgente.tsx";
import { CambiarDescuento } from "#/ventas/comun/componentes/moleculas/CambiarDescuento/CambiarDescuento.tsx";
import { CambiarDivisa } from "#/ventas/comun/componentes/moleculas/CambiarDivisa/CambiarDivisa.tsx";
import "#/ventas/comun/estilos/campos.css";
import "#/ventas/comun/estilos/detalle_documento.css";
import { tituloDocumentoVenta } from "#/ventas/venta/dominio.ts";
import { TotalesVenta } from "#/ventas/venta/vistas/TotalesVenta.tsx";
import { useDatosClaveDocumentoVenta } from "#/ventas/venta/vistas/useDatosClaveDocumentoVenta.ts";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { FactoryCtx } from "@olula/lib/factory_ctx.js";
import { imprimir_blob } from "@olula/lib/impresion.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useCallback, useContext, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { useTVentas } from "../../i18n/index.ts";
import { BorrarPedido } from "../borrar/BorrarPedido.tsx";
import { Pedido } from "../diseño.ts";
import { pedidoPendiente } from "../dominio.ts";
import { documentoCorreoPedido } from "../enviar_email/correo.ts";
import { getReportPedido, getTrazaPedido } from "../infraestructura.ts";
import { etiquetaEstadoPedido } from "../maestro/maestro.ts";
import { AvisoPreparacionAlmacen } from "./aviso_almacen/AvisoPreparacionAlmacen.tsx";
import { editable, metaPedido, pedidoVacio } from "./detalle.ts";
import "./DetallePedido.css";
import { Lineas } from "./lineas/Lineas.tsx";
import { getMaquina } from "./maquina.ts";
import { albaranadoDirecto } from "../dominio.ts";
import { TabCliente } from "./TabCliente/TabCliente.tsx";
import { TabDatosBase as TabDatos } from "./TabDatos.tsx";
import { TabObservaciones } from "./TabObservaciones.tsx";

export type DetallePedidoProps = {
  id?: string;
  publicar: EmitirEvento;
};

export const DetallePedido = (props: DetallePedidoProps) => {
  const { app } = useContext(FactoryCtx);
  if (!app.Ventas) {
    return null;
  }
  const DetallePedido_ = app.Ventas
    .pedido_DetallePedido as typeof DetallePedidoBase;

  return <DetallePedido_ {...props} />;
};

export const DetallePedidoBase = ({
  id,
  publicar = async () => {},
}: DetallePedidoProps) => {
  const t = useTVentas();
  const tComun = useTComun();
  const params = useParams();
  const navigate = useNavigate();
  const pedidoId = id ?? params.id;

  const { ctx, emitir } = useMaquina(
    getMaquina,
    {
      estado: "INICIAL",
      pedido: pedidoVacio(),
      pedidoInicial: pedidoVacio(),
      lineaActiva: null,
    },
    publicar
  );

  const autoGuardar = useCallback(
    async (modelo: Pedido) => {
      await emitir("edicion_de_pedido_lista", modelo);
    },
    [emitir]
  );

  const pedido = useModelo(metaPedido, ctx.pedido, autoGuardar);
  const datosClave = useDatosClaveDocumentoVenta();

  useEffect(() => {
    emitir("pedido_id_cambiado", pedidoId, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoId]);

  const { estado, lineaActiva } = ctx;

  const titulo = (pedido: Pedido) =>
    tituloDocumentoVenta(pedido, t("pedido.maestro.nuevo"));

  const handleAlbaranar = useCallback(() => {
    const id = ctx.pedido.id ?? params.id;
    if (id) navigate(`/ventas/albaranar-pedido/${id}`);
  }, [navigate, ctx.pedido, params.id]);

  if (!ctx.pedido.id) return;

  const esEditable = editable(ctx.pedido);

  const imprimir = async () => {
    const blob = await getReportPedido(ctx.pedido.id);
    imprimir_blob(blob);
  };

  const acciones = [
    ...(albaranadoDirecto() ? [{
      id: "albaranar",
      icono: "camion",
      texto: t("pedido.detalle.albaranParcial"),
      onClick: handleAlbaranar,
      deshabilitado: !esEditable,
    }] : []),
    { 
      id: "imprimir",
      icono: "imprimir",
      texto: t("documento.detalle.imprimir"),
      onClick: imprimir,
    },
    {
      id: "enviar_email",
      icono: "correo",
      texto: tComun("correoDocumentos.enviarEmail"),
      onClick: () => emitir("envio_email_solicitado"),
    },
    {
      id: "documentos_relacionados",
      icono: "relacion",
      texto: t("documento.detalle.documentosRelacionados"),
      onClick: () => emitir("traza_solicitada"),
    },
    {
      id: "borrar",
      icono: "eliminar",
      texto: t("documento.detalle.borrar"),
      advertencia: true,
      onClick: () => emitir("borrar_solicitado"),
      deshabilitado: !pedidoPendiente(ctx.pedido),
    },
  ];

  return (
    <Detalle
      id={ctx.pedido.id}
      obtenerTitulo={titulo}
      obtenerEstado={(pedido: Pedido) => (
        <EtiquetaEstado {...etiquetaEstadoPedido(pedido)} />
      )}
      obtenerDatosClave={datosClave}
      setEntidad={() => {}}
      entidad={ctx.pedido}
      cerrarDetalle={() => emitir("pedido_deseleccionado", null)}
    >
      <div className="fila-acciones-documento">
        <IndicadorGuardado
          modificado={pedido.modificado}
          error={pedido.errorGuardado}
          guardados={pedido.guardados}
        />
        <QuimeraAcciones
          acciones={acciones}
          vertical
          pantalla="ventas.pedido"
          grupo="detalle"
          contexto={ctx.pedido}
        />
      </div>

      <AvisoPreparacionAlmacen pedido={ctx.pedido} />

      <Tabs>
        <Tab label={t("documento.detalle.pestanas.lineas")}>
          <Lineas
            pedido={ctx.pedido}
            lineaActiva={lineaActiva}
            publicar={emitir}
            estadoPedido={estado}
          />
        </Tab>

        <Tab label={t("documento.detalle.pestanas.cliente")}>
          <TabCliente pedido={pedido} estado={estado} publicar={emitir} />
        </Tab>

        <Tab label={t("documento.detalle.pestanas.datos")}>
          <TabDatos pedido={pedido} estado={estado} publicar={emitir} />
        </Tab>

        <Tab label={t("documento.detalle.pestanas.observaciones")}>
          <TabObservaciones pedido={pedido} />
        </Tab>
      </Tabs>

      <TotalesVenta modeloVenta={pedido} publicar={emitir} />

      {estado === "CAMBIANDO_DESCUENTO" && (
        <CambiarDescuento publicar={emitir} venta={ctx.pedido} />
      )}

      {estado === "CAMBIANDO_DIVISA" && (
        <CambiarDivisa
          publicar={emitir}
          divisaId={ctx.pedido.divisa_id}
          tasaConversion={ctx.pedido.tasa_conversion}
        />
      )}

      {estado === "CAMBIANDO_AGENTE" && (
        <CambiarAgente
          publicar={emitir}
          agenteId={ctx.pedido.agente_id}
          nombreAgente={ctx.pedido.nombre_agente}
          porComision={ctx.pedido.por_comision}
        />
      )}

      {estado === "BORRANDO_PEDIDO" && (
        <BorrarPedido pedido={ctx.pedido} publicar={emitir} />
      )}

      {estado === "ENVIANDO_EMAIL" && (
        <EnviarDocumentoPorEmail
          documento={documentoCorreoPedido}
          aEnviar={ctx.pedido}
          publicar={emitir}
        />
      )}

      {estado === "VIENDO_TRAZA" && (
        <ModalTraza
          id={ctx.pedido.id}
          getTraza={getTrazaPedido}
          onCerrar={() => emitir("traza_cerrada")}
        />
      )}
    </Detalle>
  );
};

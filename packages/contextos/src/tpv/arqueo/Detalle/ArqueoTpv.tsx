import { AgenteTpv as CompAgenteTpv } from "#/tpv/comun/componentes/AgenteTpv.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QInput } from "@olula/componentes/index.js";
import { EmitirEvento, Entidad } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useEffect } from "react";
import { BorrarArqueoTpv } from "../borrar/BorrarArqueoTpv.tsx";
import { CerrarArqueoTpv } from "../cerrar/CerrarArqueoTpv.tsx";
import { CrearMovimientoEfectivo } from "../crear_movimiento_efectivo/CrearMovimientoEfectivo.tsx";
import { ArqueoTpv } from "../diseño.ts";
import { moneda } from "../dominio.ts";
import { imprimir_blob, imprimir_pagina_blanca } from "@olula/lib/impresion.ts";
import { getReportArqueo, patchArqueo } from "../infraestructura.ts";
import { ReabrirArqueoTpv } from "../Reabrir/ReabrirArqueoTpv.tsx";
import { RecuentoArqueoTpv } from "../Recuento/RecuentoArqueoTpv.tsx";
import "./ArqueoTpv.css";
import { ListaPagos } from "./comps/ListaPagos.tsx";
import { MovimientosEfectivo } from "./comps/MovimientosEfectivo.tsx";
import { ResumenRecuento } from "./comps/ResumenRecuento.tsx";
import { TotalesArqueo } from "./comps/TotalesArqueo.tsx";
import { arqueoTpvVacio, ContextoArqueoTpv, metaArqueoTpv } from "./diseño.ts";
import { getMaquina } from "./maquina.ts";
import { useTTpv } from "#/tpv/i18n/index.ts";

export const DetalleArqueoTpv = ({
  id,
  publicar = async () => {},
}: {
  id?: string;
  publicar?: EmitirEvento;
}) => {
  const t = useTTpv();
  const contextoInicial: ContextoArqueoTpv = {
    estado: "INICIAL",
    arqueo: arqueoTpvVacio,
  };

  const { ctx, emitir } = useMaquina(getMaquina, contextoInicial, publicar);

  const autoGuardar = useCallback(
    async (arqueo: ArqueoTpv) => {
      await patchArqueo(ctx.arqueo, arqueo);
      await emitir("arqueo_guardado", arqueo);
    },
    [ctx, emitir]
  );

  const { uiProps } = useModelo(metaArqueoTpv, ctx.arqueo, autoGuardar);

  useEffect(() => {
    emitir("id_arqueo_cambiado", id, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!ctx.arqueo.id) return;

  const { estado, arqueo } = ctx;

  const imprimir = async () => {
    const blob = await getReportArqueo(arqueo.id);
    imprimir_blob(blob);
  };

  const titulo = (arqueo: Entidad) => t("arqueo.tituloDetalle", { id: arqueo.id, estado: estado === "ABIERTO" ? t("arqueo.estadoABIERTO") : estado === "CERRADO" ? t("arqueo.estadoCERRADO") : estado });

  return (
    <Detalle
      id={id}
      obtenerTitulo={titulo}
      setEntidad={() => {}}
      entidad={arqueo}
      cerrarDetalle={() => emitir("arqueo_deseleccionado", null, true)}
    >
      <div className="DetalleArqueo">
        <quimera-formulario>
          <CompAgenteTpv
            label={t("arqueo.agenteApertura")}
            {...uiProps("idAgenteApertura", "agente")}
            deshabilitado={estado !== "ABIERTO"}
          />
          <QInput
            label={t("comun.efectivoInicial")}
            {...uiProps("efectivoInicial")}
            deshabilitado={estado !== "ABIERTO"}
          />
          <QInput
            label={t("arqueo.fechahoraApertura")}
            {...uiProps("fechahoraApertura")}
            deshabilitado={estado !== "ABIERTO"}
          />
          <QInput
            label={t("arqueo.fechahoraCierre")}
            {...uiProps("fechahoraCierre")}
            soloLectura
          />
        </quimera-formulario>

        {estado === "ABIERTO" && (
          <div className="botones maestro-botones ">
            <QBoton onClick={() => emitir("recuento_solicitado")}>
              {t("arqueo.recuentoDeCaja")}
            </QBoton>
            <QBoton onClick={() => emitir("cierre_solicitado")}>{t("comun.cerrar")}</QBoton>
            <QBoton onClick={() => emitir("borrar_solicitado")}>{t("comun.borrar")}</QBoton>
          </div>
        )}

        {estado === "CERRADO" && (
          <div className="botones maestro-botones ">
            <QBoton onClick={() => emitir("reapertura_solicitada")}>
              {t("arqueo.reabrir")}
            </QBoton>
            <QBoton onClick={imprimir}>{t("comun.imprimir")}</QBoton>
            <QBoton onClick={imprimir_pagina_blanca}>
              {t("arqueo.testCajon")}
            </QBoton>
          </div>
        )}

        <ResumenRecuento arqueo={arqueo} />
        {`${t("arqueo.diferenciasEfectivo", { importe: moneda(arqueo.recuentoEfectivo - arqueo.pagosEfectivo) })}  -  `}
        {`${t("arqueo.diferenciasTarjeta", { importe: moneda(arqueo.recuentoTarjeta - arqueo.pagosTarjeta) })}  -  `}
        {t("arqueo.diferenciasVale", { importe: moneda(arqueo.recuentoVales - arqueo.pagosVale) })}
        <TotalesArqueo arqueo={arqueo} />
        <ListaPagos arqueoId={arqueo.id} />
        <MovimientosEfectivo
          arqueo={arqueo}
          estado={estado}
          publicar={emitir}
        />
        {estado === "CERRANDO" && (
          <CerrarArqueoTpv arqueo={arqueo} publicar={emitir} />
        )}
        {estado === "CREANDO_MOVIMIENTO" && (
          <CrearMovimientoEfectivo arqueo={arqueo} publicar={emitir} />
        )}
        {/* {
                    estado === "BORRANDO_MOVIMIENTO" &&
                    <BorrarMovimientoEfectivo
                        arqueo={arqueo}
                        publicar={emitir}
                    />
                } */}
        {estado === "REABRIENDO" && (
          <ReabrirArqueoTpv arqueo={arqueo} publicar={emitir} />
        )}
        {estado === "RECONTANDO" && (
          <RecuentoArqueoTpv arqueo={arqueo} publicar={emitir} />
        )}
        {estado === "BORRANDO_ARQUEO" && (
          <BorrarArqueoTpv arqueo={arqueo} publicar={emitir} />
        )}
      </div>
    </Detalle>
  );
};

import {
  LineaFactura,
  LineaParaTiqueRegalo,
  VentaTpv,
} from "#/tpv/venta/diseño.ts";
import { postReportTiqueRegalo } from "#/tpv/venta/infraestructura.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { MetaTabla, QModal } from "@olula/componentes/index.js";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { ContextoError } from "@olula/lib/contexto.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { imprimir_blob } from "@olula/lib/impresion.ts";
import { useCallback, useContext, useState } from "react";
import { CantidadATiqueRegalo } from "./CantidadATiqueRegalo.tsx";
import "./TiqueRegaloVentaTpv.css";
import { useTTpv } from "#/tpv/i18n/index.ts";
import { tTpv } from "#/tpv/i18n/index.ts";

export const TiqueRegaloVentaTpv = ({
  venta,
  lineas,
  publicar,
}: {
  venta: VentaTpv;
  lineas: LineaFactura[];
  publicar: EmitirEvento;
}) => {
  const t = useTTpv();
  const { intentar } = useContext(ContextoError);

  const [lineasParaTique, setLineasParaTique] = useState<LineaParaTiqueRegalo[]>(
    lineas.map(l => ({ ...l, aTiqueRegalo: l.cantidad }))
  );
  const [generando, setGenerando] = useState(false);

  const cambiarCantidadATiqueRegalo = (
    linea: LineaParaTiqueRegalo,
    aTiqueRegalo: number
  ) => {
    setLineasParaTique(prev =>
      prev.map(l => l.id === linea.id ? { ...l, aTiqueRegalo } : l)
    );
  };

  const generarTique = useCallback(
    async () => {
      setGenerando(true);
      const blob = await intentar(() => postReportTiqueRegalo(venta.id, lineasParaTique));
      if (blob) {
        imprimir_blob(blob);
      }
      publicar("tique_regalo_generado");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lineasParaTique, venta, publicar]
  );

  const cancelar = useCallback(() => {
    if (!generando) publicar("tique_regalo_cancelado");
  }, [generando, publicar]);

  const puedoGenerar = lineasParaTique.some(l => l.aTiqueRegalo > 0);

  return (
    <QModal abierto={true} nombre="mostrar" onCerrar={cancelar}>
      <div className="TiqueRegaloVentaTpv">
        <h2>{t("venta.tituloTiqueRegalo", { codigo: venta.codigo })}</h2>

        <ListadoSemiControlado
          metaTabla={getMetaTablaLineas(cambiarCantidadATiqueRegalo)}
          entidades={lineasParaTique}
          totalEntidades={lineasParaTique.length}
          cargando={false}
          seleccionada={null}
          onSeleccion={() => null}
          criteriaInicial={criteriaDefecto}
          onCriteriaChanged={() => null}
          modo="tabla"
        />

        <div className="botones maestro-botones ">
          <QBoton
            texto={t("comun.cancelar")}
            onClick={cancelar}
          />
          <QBoton
            texto={t("venta.generarTique")}
            deshabilitado={!puedoGenerar}
            onClick={generarTique}
          />
        </div>
      </div>
    </QModal>
  );
};

const getMetaTablaLineas = (
  cambiarCantidadATiqueRegalo: (linea: LineaParaTiqueRegalo, cantidad: number) => void
): MetaTabla<LineaParaTiqueRegalo> => {
  return [
    {
      id: "linea",
      get cabecera() { return tTpv("comun.linea"); },
      render: (linea: LineaParaTiqueRegalo) =>
        `${linea.referencia}: ${linea.descripcion}`,
    },
    {
      id: "cantidad",
      get cabecera() { return tTpv("comun.cantidad"); },
      tipo: "numero",
    },
    {
      id: "aTiqueRegalo",
      tipo: "numero",
      get cabecera() { return tTpv("venta.aIncluir"); },
      render: (linea: LineaParaTiqueRegalo) => (
        <CantidadATiqueRegalo
          linea={linea}
          onCantidadEditada={cambiarCantidadATiqueRegalo}
        />
      ),
    },
    { id: "pvp_unitario", get cabecera() { return tTpv("comun.precio"); }, tipo: "moneda" },
    {
      id: "dto_porcentual",
      get cabecera() { return tTpv("comun.dtoPorcentual"); },
      tipo: "numero",
      render: (linea: LineaParaTiqueRegalo) =>
        linea.dto_porcentual ? `${linea.dto_porcentual}%` : "",
    },
    { id: "pvp_total", get cabecera() { return tTpv("comun.total"); }, tipo: "moneda" },
  ];
};

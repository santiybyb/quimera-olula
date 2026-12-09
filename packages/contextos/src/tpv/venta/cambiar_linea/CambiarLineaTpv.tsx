import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QCheckbox, QModal } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useContext, useState } from "react";
import { LineaFactura, VentaTpv } from "../diseño.ts";
import { metaLineaFactura } from "../dominio.ts";
import { patchLinea } from "../infraestructura.ts";
import "./CambiarLineaTpv.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

export const CambiarLineaTpv = ({
  publicar,
  venta,
  linea,
}: {
  linea: LineaFactura;
  venta: VentaTpv;
  publicar: EmitirEvento;
}) => {
  const t = useTTpv();
  const { intentar } = useContext(ContextoError);

  const { modelo, uiProps, valido } = useModelo(metaLineaFactura, linea);

  const [cambiando, setCambiando] = useState(false);
  const [mostrarMas, setMostrarMas] = useState(false);

  const cambiar = useCallback(
    async () => {
      await intentar(() => patchLinea(venta.id, modelo));
      setCambiando(true);
      publicar("linea_cambiada", linea);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modelo, publicar, venta.id]
  );

  const cancelar = useCallback(() => {
    if (!cambiando) publicar("cambio_de_linea_cancelado");
  }, [cambiando, publicar]);

  return (
    <QModal
      abierto={true}
      nombre="mostrar"
      titulo={t("venta.cambiarLinea")}
      onCerrar={cancelar}
    >
      <div className="CambiarLineaTpv">
        <quimera-formulario>
          <div id="titulo">
            <h3>{`${linea.descripcion}`}</h3>
            {t("venta.ref", { referencia: linea.referencia })}
          </div>

          <QInput label={t("comun.cantidad")} {...uiProps("cantidad")} />

          <QInput label={t("comun.precio")} {...uiProps("pvp_unitario")} />

          <div className="mostrar-mas-fila">
            <button
              type="button"
              className="mostrar-mas-btn"
              onClick={() => setMostrarMas((v) => !v)}
            >
              {mostrarMas ? t("comun.menosOpciones") : t("comun.masOpciones")}
            </button>
          </div>

          {mostrarMas && (
            <>
              <div className="seccion-separador">{t("comun.descuento")}</div>
              <QInput label={t("comun.porcDescuento")} {...uiProps("dto_porcentual")} />
              <QInput label={t("comun.dtoLineal")} {...uiProps("dto_lineal")} />

              <div className="seccion-separador">{t("comun.impuestos")}</div>
              <QCheckbox label={t("comun.ivaIncluido")} {...uiProps("iva_incluido")} />
            </>
          )}
        </quimera-formulario>

        <div className="botones maestro-botones ">
          <QBoton onClick={cambiar} deshabilitado={!valido}>
            {t("comun.cambiar")}
          </QBoton>
        </div>
      </div>
    </QModal>
  );
};

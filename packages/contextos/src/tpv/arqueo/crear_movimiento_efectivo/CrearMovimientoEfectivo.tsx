import { agenteActivo } from "#/tpv/comun/infraestructura.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QDate, QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { ArqueoTpv } from "../diseño.ts";
import { patchCrearMovimiento } from "../infraestructura.ts";
import {
  metaMovimientoEfectivo,
  movimientoEfectivoVacio,
} from "./crear_movimiento_efectivo.ts";
import "./CrearMovimientoEfectivo.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

export const CrearMovimientoEfectivo = ({
  publicar,
  arqueo,
}: {
  publicar: EmitirEvento;
  arqueo: ArqueoTpv;
}) => {
  const t = useTTpv();
  const miAgenteActivo = agenteActivo.obtenerSeguro();

  const { modelo, uiProps, valido } = useModelo(
    metaMovimientoEfectivo,
    movimientoEfectivoVacio
  );

  const crear = useCallback(async () => {
    await patchCrearMovimiento(arqueo.id, {
      importe: modelo.importe,
      fecha: modelo.fecha,
      idAgente: miAgenteActivo?.id ?? "",
    });
    publicar("movimiento_creado");

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelo, publicar]);

  const cancelar = useCallback(
    () => publicar("creacion_de_movimiento_cancelada"),
    [publicar]
  );

  const focus = useFocus(true);

  return (
    <QModal
      abierto={true}
      nombre="mostrar"
      titulo={t("arqueo.crearMovimiento")}
      onCerrar={cancelar}
    >
      <div className="CrearMovimiento">
        <quimera-formulario>
          <div id="agente">
            {`Agente: ${miAgenteActivo?.id ?? ""} ${miAgenteActivo?.nombre ?? ""}`}
          </div>

          <QInput label={t("comun.importe")} {...uiProps("importe")} ref={focus} />

          <QDate label={t("comun.fecha")} {...uiProps("fecha")} />
        </quimera-formulario>

        <div className="botones maestro-botones ">
          <QBoton
            texto={t("comun.crear")}
            onClick={crear}
            deshabilitado={!valido || !miAgenteActivo}
          />
        </div>
      </div>
    </QModal>
  );
};

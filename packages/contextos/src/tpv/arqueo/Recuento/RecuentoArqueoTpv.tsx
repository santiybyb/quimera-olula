import { ArqueoTpv } from "#/tpv/arqueo/diseño.ts";
import { EuroDenominacion } from "#/tpv/comun/componentes/EuroDenominacion.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useEffect, useMemo, useState } from "react";
import { moneda, redondear, totalEfectivo, totalMovimientos } from "../dominio.ts";
import { metaRecuentoArqueoTpv } from "./diseño.ts";
import {
  getRecuentoInicial,
  guardarRecuento,
} from "./recuento.ts";
import "./RecuentoArqueoTpv.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

export const RecuentoArqueoTpv = ({
  arqueo,
  publicar,
}: {
  arqueo: ArqueoTpv;
  publicar: EmitirEvento;
}) => {
  const t = useTTpv();
  const recuentoInicial = useMemo(() => getRecuentoInicial(arqueo), [arqueo]);

  const tiposTarjetaIniciales = useMemo(
    () =>
      Object.fromEntries(
        arqueo.recuentoTipoTarjeta.map((datos) => [
          datos.idTipoTarjeta,
          datos.contado,
        ])
      ),
    [arqueo]
  );

  const { modelo, uiProps, valido, init, set } = useModelo(
    metaRecuentoArqueoTpv,
    recuentoInicial
  );

  const [recuentoTipoTarjeta, setRecuentoTipoTarjeta] =
    useState<Record<string, number>>(tiposTarjetaIniciales);

  const hayTiposTarjeta = arqueo.recuentoTipoTarjeta.length > 0;

  const totalTipoTarjeta = useMemo(
    () =>
      redondear(Object.values(recuentoTipoTarjeta).reduce((acc, v) => acc + v, 0)),
    [recuentoTipoTarjeta]
  );

  useEffect(() => {
    if (!hayTiposTarjeta) return;
    set({ ...modelo, recuentoTarjeta: totalTipoTarjeta });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalTipoTarjeta, hayTiposTarjeta]);

  const aceptar = useCallback(async () => {
    await guardarRecuento(arqueo, modelo, recuentoTipoTarjeta);
    publicar("recuento_hecho");
  }, [arqueo, modelo, recuentoTipoTarjeta, publicar]);

  const cancelar = useCallback(
    () => publicar("recuento_cancelado"),
    [publicar]
  );

  const limpiar = () => {
    init(getRecuentoInicial(arqueo));
    setRecuentoTipoTarjeta(
      Object.fromEntries(arqueo.recuentoTipoTarjeta.map((datos) => [datos.idTipoTarjeta, 0]))
    );
  };

  return (
    <QModal
      abierto={true}
      nombre="recuento"
      titulo={t("arqueo.recuentoDeArqueo")}
      onCerrar={cancelar}
    >
      <div className="RecuentoArqueo">
        <quimera-formulario>
          <h4>{t("arqueo.recuento")}</h4>
          <div className="denominacion-item"><EuroDenominacion valor={500} /><QInput label="B 500€" {...uiProps("b500")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={200} /><QInput label="B 200€" {...uiProps("b200")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={100} /><QInput label="B 100€" {...uiProps("b100")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={50} /><QInput label="B 50€" {...uiProps("b50")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={20} /><QInput label="B 20€" {...uiProps("b20")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={10} /><QInput label="B 10€" {...uiProps("b10")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={5} /><QInput label="B 5€" {...uiProps("b5")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={2} /><QInput label="M 2€" {...uiProps("m2")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={1} /><QInput label="M 1€" {...uiProps("m1")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.5} /><QInput label="M 50c" {...uiProps("m050")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.2} /><QInput label="M 20c" {...uiProps("m020")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.1} /><QInput label="M 10c" {...uiProps("m010")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.05} /><QInput label="M 5c" {...uiProps("m005")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.02} /><QInput label="M 2c" {...uiProps("m002")} /></div>
          <div className="denominacion-item"><EuroDenominacion valor={0.01} /><QInput label="M 1c" {...uiProps("m001")} /></div>
          

          {arqueo.recuentoTipoTarjeta.length > 0 && (
            <div className="tabla-tipo-tarjeta-wrapper">
              <table className="tabla-tipo-tarjeta">
                <thead>
                  <tr>
                    <th>{t("arqueo.tipoTarjeta")}</th>
                    <th>{t("arqueo.calculado")}</th>
                    <th>{t("arqueo.contado")}</th>
                    <th>{t("arqueo.diferencia")}</th>
                  </tr>
                </thead>
                <tbody>
                  {arqueo.recuentoTipoTarjeta.map((datos) => (
                    <tr key={datos.idTipoTarjeta}>
                      <td>{datos.idTipoTarjeta}</td>
                      <td>{moneda(datos.calculado)}</td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={
                            recuentoTipoTarjeta[datos.idTipoTarjeta] ?? 0
                          }
                          onChange={(e) =>
                            setRecuentoTipoTarjeta((prev) => ({
                              ...prev,
                              [datos.idTipoTarjeta]:
                                parseFloat(e.target.value) || 0,
                            }))
                          }
                        />
                      </td>
                      <td>
                        {moneda(
                          (recuentoTipoTarjeta[datos.idTipoTarjeta] ?? 0) -
                            datos.calculado
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {/* <div id="recuento">
            {`Total: ${moneda(recuentoEfectivo(modelo))}`}
          </div> */}
          <QInput label={t("comun.efectivo")} {...uiProps("recuentoEfectivo")} />
          <QInput
            label={t("comun.tarjeta")}
            {...uiProps("recuentoTarjeta")}
            {...(hayTiposTarjeta && { deshabilitado: true })}
          />
          <QInput label={t("comun.vales")} {...uiProps("recuentoVales")} />

          <h4>{t("arqueo.teorico")}</h4>
          

          <QInput label={t("comun.efectivoInicial")} nombre="efectivoInicial" valor={arqueo.efectivoInicial.toString()} soloLectura tipo='moneda'/>
          <QInput label={t("arqueo.pagosEfectivo")} nombre="pagosEfectivo" valor={arqueo.pagosEfectivo.toString()} soloLectura tipo='moneda'/>
          <QInput label={t("arqueo.movimientosEfectivo")} nombre="movimientosEfectivo" valor={totalMovimientos(arqueo.movimientos).toString()} soloLectura tipo='moneda'/>
          <QInput label={t("comun.efectivo")} nombre="totalEfectivo" valor={totalEfectivo(arqueo).toString()} soloLectura tipo='moneda'/>
          <QInput label={t("comun.tarjeta")} nombre="totalTarjeta" valor={arqueo.pagosTarjeta.toString()} soloLectura tipo='moneda'/>
          <QInput label={t("comun.vale")} nombre="totalVale" valor={arqueo.pagosVale.toString()} soloLectura tipo='moneda'/>

          <h4>{t("arqueo.diferencia")}</h4>
          <QInput label={t("comun.efectivo")} nombre="difEfectivo" valor={(modelo.recuentoEfectivo - totalEfectivo(arqueo)).toString()} soloLectura tipo='moneda'/>
          <QInput label={t("comun.tarjeta")} nombre="difTarjeta" valor={(modelo.recuentoTarjeta - arqueo.pagosTarjeta).toString()} soloLectura tipo='moneda'/>
          <QInput label={t("comun.vale")} nombre="difVale" valor={(modelo.recuentoVales - arqueo.pagosVale).toString()} soloLectura tipo='moneda'/>
        </quimera-formulario>

        <div className="botones maestro-botones ">
          <QBoton onClick={limpiar}>{t("comun.limpiar")}</QBoton>
        </div>

        <div className="botones maestro-botones ">
          <QBoton onClick={aceptar} deshabilitado={!valido}>
            {t("comun.guardar")}
          </QBoton>
        </div>
      </div>
    </QModal>
  );
};

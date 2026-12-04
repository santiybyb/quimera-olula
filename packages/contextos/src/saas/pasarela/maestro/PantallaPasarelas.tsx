import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useEffect } from "react";
import { resumenCicloATexto } from "../dominio.js";
import { TarjetaPasarela } from "../tarjeta/TarjetaPasarela.js";
import { contextoMaestroPasarelaInicial } from "./maestro.js";
import { getMaquina } from "./maquina.js";
import { useTSaas } from "../../i18n/index.ts";

export const PantallaPasarelas = () => {
    const t = useTSaas();
    const { ctx, emitir } = useMaquina(getMaquina, contextoMaestroPasarelaInicial);
    const { estado, pasarelas, credenciales, mensajes, resumenCiclo } = ctx;

    useEffect(() => {
        emitir("recarga_de_pasarelas_solicitada");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="Pasarela">
            <h2>{t("pasarela.titulo")}</h2>

            <div className="maestro-botones">
                <QBoton variante="borde" onClick={() => emitir("ciclo_solicitado")}>
                    {t("pasarela.pasarCicloAhora")}
                </QBoton>
            </div>
            {resumenCiclo && <QAviso variante="info">{resumenCicloATexto(resumenCiclo)}</QAviso>}

            {pasarelas.map((p) => (
                <TarjetaPasarela key={p.id} pasarela={p} credenciales={credenciales} mensaje={mensajes[p.id] ?? ""} publicar={emitir} />
            ))}
            {pasarelas.length === 0 && <p>{t("pasarela.sinPasarelas")}</p>}

            {estado === "CONFIRMANDO_CICLO" && (
                <QModalConfirmacion
                    nombre="pasarCicloDeCobro"
                    abierto={true}
                    titulo={t("pasarela.pasarCiclo")}
                    mensaje={t("pasarela.confirmarCiclo")}
                    labelAceptar={t("pasarela.pasarCicloCorto")}
                    onCerrar={() => emitir("ciclo_cancelado")}
                    onAceptar={() => emitir("ciclo_confirmado")}
                />
            )}
        </div>
    );
};

import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useState } from "react";
import { EstadoPaginaSuscripcion, MiSuscripcion } from "../diseño.ts";
import { fechaCorta, metaNuevoMandato, necesitaMetodoPago, nuevoMandatoInicial } from "../dominio.ts";
import { useTSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

const FormularioMandato = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTSuscripcion();
    const { modelo, uiProps, valido } = useModelo(metaNuevoMandato, nuevoMandatoInicial);
    const [enviando, setEnviando] = useState(false);

    const guardar = useCallback(async () => {
        setEnviando(true);
        try {
            await publicar("mandato_guardado", modelo);
        } finally {
            setEnviando(false);
        }
    }, [publicar, modelo]);

    return (
        <div className="susc-mandato">
            <p>{t("pagina.explicacionSepa")}</p>
            <quimera-formulario>
                <QInput label={t("pagina.titularCuenta")} {...uiProps("titular")} />
                <QInput label={t("pagina.iban")} {...uiProps("iban")} />
            </quimera-formulario>
            <div className="susc-acciones">
                <QBoton onClick={guardar} deshabilitado={!valido || enviando}>
                    {enviando ? t("pagina.guardando") : t("pagina.guardarDomiciliacion")}
                </QBoton>
                <QBoton variante="borde" onClick={() => publicar("mandato_cancelado")} deshabilitado={enviando}>
                    {t("pagina.cancelar")}
                </QBoton>
            </div>
        </div>
    );
};

export const PagoSuscripcion = ({
    mi, estado, publicar,
}: {
    mi: MiSuscripcion;
    estado: EstadoPaginaSuscripcion;
    publicar: EmitirEvento;
}) => {
    const t = useTSuscripcion();
    const s = mi.suscripcion!;
    const [ocupado, setOcupado] = useState(false);
    const ejecutar = async (evento: string) => {
        setOcupado(true);
        try {
            await publicar(evento);
        } finally {
            setOcupado(false);
        }
    };
    const libre = estado === "ABIERTA" && !ocupado;

    return (
        <section className="susc-seccion" aria-labelledby="susc-pago">
            <h3 id="susc-pago">{t("pagina.metodoDePago")}</h3>

            {estado === "PIDIENDO_MANDATO" && <FormularioMandato publicar={publicar} />}

            {estado !== "PIDIENDO_MANDATO" && !necesitaMetodoPago(s) && (
                mi.mandatoSepa ? (
                    <>
                        <dl className="susc-mandato-datos">
                            <dt>{t("pagina.domiciliacionSepa")}</dt>
                            <dd>{mi.mandatoSepa.titular}</dd>
                            <dt>{t("pagina.cuenta")}</dt>
                            <dd>{mi.mandatoSepa.iban}</dd>
                            <dt>{t("pagina.referenciaMandato")}</dt>
                            <dd>{mi.mandatoSepa.referencia}{mi.mandatoSepa.fechaFirma
                                ? t("pagina.firmadoEl", { fecha: fechaCorta(mi.mandatoSepa.fechaFirma) }) : ""}</dd>
                        </dl>
                        <QBoton variante="borde" onClick={() => ejecutar("mandato_solicitado")} deshabilitado={!libre}>
                            {t("pagina.cambiarDomiciliacion")}
                        </QBoton>
                    </>
                ) : (
                    <>
                        <p>{t("pagina.tienesMetodoPago")}</p>
                        <QBoton variante="borde" onClick={() => ejecutar("portal_solicitado")} deshabilitado={!libre}>
                            {t("pagina.cambiarTarjeta")}
                        </QBoton>
                    </>
                )
            )}

            {estado !== "PIDIENDO_MANDATO" && necesitaMetodoPago(s) && (
                <>
                    <p>
                        {s.estado === "prueba"
                            ? t("pagina.sinMetodoPagoPrueba")
                            : t("pagina.sinMetodoPago")}
                    </p>
                    <QBoton onClick={() => ejecutar("pago_solicitado")} deshabilitado={!libre}>
                        {t("pagina.anadirMetodoPago")}
                    </QBoton>
                </>
            )}
        </section>
    );
};

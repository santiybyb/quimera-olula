import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useState } from "react";
import { EstadoPaginaSuscripcion, Suscripcion } from "../diseño.ts";
import { fechaCorta, puedeCancelar, puedeReanudar } from "../dominio.ts";
import { useTSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

/**
 * Cancelar (al final del periodo) o reanudar. La confirmación va en la propia página:
 * estado CONFIRMANDO_CANCELACION de la máquina. El plan legado no se cancela desde aquí.
 */
export const CancelarSuscripcion = ({
    suscripcion, estado, publicar,
}: {
    suscripcion: Suscripcion;
    estado: EstadoPaginaSuscripcion;
    publicar: EmitirEvento;
}) => {
    const t = useTSuscripcion();
    const [ocupado, setOcupado] = useState(false);
    const ejecutar = async (evento: string) => {
        setOcupado(true);
        try {
            await publicar(evento);
        } finally {
            setOcupado(false);
        }
    };

    if (!puedeCancelar(suscripcion) && !puedeReanudar(suscripcion)) return null;

    return (
        <section className="susc-seccion" aria-labelledby="susc-cancelar">
            <h3 id="susc-cancelar">{t("pagina.cancelarSuscripcion")}</h3>

            {puedeReanudar(suscripcion) && (
                <>
                    <p>{t("pagina.canceladaTermina", { fecha: fechaCorta(suscripcion.finPeriodo) })}</p>
                    <QBoton onClick={() => ejecutar("reanudacion_solicitada")} deshabilitado={estado !== "ABIERTA" || ocupado}>
                        {t("pagina.reanudarSuscripcion")}
                    </QBoton>
                </>
            )}

            {puedeCancelar(suscripcion) && estado !== "CONFIRMANDO_CANCELACION" && (
                <>
                    <p>{t("pagina.alCancelar", { fecha: fechaCorta(suscripcion.finPeriodo) })}</p>
                    <QBoton variante="borde" destructivo onClick={() => ejecutar("cancelacion_solicitada")}
                        deshabilitado={estado !== "ABIERTA" || ocupado}>
                        {t("pagina.cancelarSuscripcion")}
                    </QBoton>
                </>
            )}

            {puedeCancelar(suscripcion) && estado === "CONFIRMANDO_CANCELACION" && (
                <QAviso variante="advertencia">
                    <div>
                        <p>{t("pagina.seguroCancelar", { fecha: fechaCorta(suscripcion.finPeriodo) })}</p>
                        <div className="susc-acciones">
                            <QBoton destructivo onClick={() => ejecutar("cancelacion_confirmada")} deshabilitado={ocupado}>
                                {t("pagina.siCancelar")}
                            </QBoton>
                            <QBoton variante="borde" onClick={() => ejecutar("cancelacion_abandonada")} deshabilitado={ocupado}>
                                {t("pagina.noMantener")}
                            </QBoton>
                        </div>
                    </div>
                </QAviso>
            )}
        </section>
    );
};

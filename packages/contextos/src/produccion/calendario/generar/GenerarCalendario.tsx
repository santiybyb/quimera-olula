import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback, useState } from "react";
import { SelectorHorario } from "../../horario/SelectorHorario.tsx";
import { fechaApi } from "../../comun/dominio.ts";
import { GeneracionCalendario, ResultadoGeneracion } from "../diseño.ts";
import { generacionVacia, motivoGeneracionNoValida } from "../dominio.ts";
import { postGenerarCalendario } from "../infraestructura.ts";
import { useTProduccion } from "../../i18n/index.ts";

/**
 * Generar el calendario laboral: los días de lunes a viernes con el horario laboral y los
 * sábados y domingos con el suyo (sin él, no laborables). Los días que ya estaban se sustituyen.
 */
export const GenerarCalendario = ({
    onGenerado,
    onCancelar,
}: {
    onGenerado: (resultado: ResultadoGeneracion) => void;
    onCancelar: () => void;
}) => {
    const t = useTProduccion();
    const [g, setG] = useState<GeneracionCalendario>(() => generacionVacia(new Date()));
    const motivo = motivoGeneracionNoValida(g, fechaApi(new Date()));

    const cambiar = (campo: keyof GeneracionCalendario) => (valor: string) => setG((p) => ({ ...p, [campo]: valor }));

    const generar_ = useCallback(async () => {
        onGenerado(await postGenerarCalendario(g));
    }, [g, onGenerado]);

    const [generar, cancelar] = useForm(generar_, onCancelar);

    return (
        <QModal abierto={true} nombre="generarCalendario" titulo={t("calendario.generarCalendario")} onCerrar={cancelar}>
            <div className="GenerarCalendario">
                <quimera-formulario>
                    <QDate label={t("comun.desde")} nombre="desde" valor={g.desde} onChange={cambiar("desde")} />
                    <QDate label={t("comun.hasta")} nombre="hasta" valor={g.hasta} onChange={cambiar("hasta")} />
                    <SelectorHorario label={t("calendario.horarioLaboral")} nombre="horarioLaboralId"
                        valor={g.horarioLaboralId} onChange={(o) => cambiar("horarioLaboralId")(o?.valor ?? "")} />
                    <SelectorHorario label={t("calendario.horarioSabado")} nombre="horarioSabadoId" opcional
                        valor={g.horarioSabadoId} onChange={(o) => cambiar("horarioSabadoId")(o?.valor ?? "")} />
                    <SelectorHorario label={t("calendario.horarioDomingo")} nombre="horarioDomingoId" opcional
                        valor={g.horarioDomingoId} onChange={(o) => cambiar("horarioDomingoId")(o?.valor ?? "")} />
                </quimera-formulario>
                <p className="aviso-generar">
                    {motivo ?? t("calendario.avisoGenerar")}
                </p>
                <div className="botones maestro-botones">
                    <QBoton onClick={generar} deshabilitado={!!motivo}>{t("calendario.generar")}</QBoton>
                </div>
            </div>
        </QModal>
    );
};

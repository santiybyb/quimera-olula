import { Empleado } from "#/rrhh/comun/componentes/Empleado.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useContext } from "react";
import { postJornada } from "../infraestructura.ts";
import { metaNuevaJornada, nuevaJornadaFormInicial } from "./diseño.ts";
import { useTRrhh } from "#/rrhh_comun/i18n/index.ts";

export const CrearJornada = ({
    publicar,
}: {
    publicar: EmitirEvento;
}) => {
    const t = useTRrhh();
    const { modelo, uiProps, valido } = useModelo(metaNuevaJornada, nuevaJornadaFormInicial);
    const { intentar } = useContext(ContextoError);

    const crear = useCallback(async () => {
        const idJornada = await intentar(() =>
            postJornada({
                empleadoId: modelo.empleadoId,
                fecha: modelo.fecha.toISOString().split("T")[0],
                horaEntrada: modelo.horaEntrada || null,
                horaSalida: modelo.horaSalida || null,
                observaciones: modelo.observaciones || null,
            })
        );
        publicar("jornada_creada", idJornada);
    }, [modelo, publicar, intentar]);

    const cancelar = useCallback(() => publicar("creacion_de_jornada_cancelada"), [publicar]);

    return (
        <QModal
            abierto={true}
            nombre="crearJornada"
            titulo={t("jornada.nuevaJornada")}
            onCerrar={cancelar}
        >
            <quimera-formulario>
                <Empleado label={t("jornada.empleado")} {...uiProps("empleadoId", "nombre")} />
                <QInput label={t("jornada.fecha")} {...uiProps("fecha")} />
                <QInput label={t("jornada.horaDeEntrada")} {...uiProps("horaEntrada")} />
                <QInput label={t("jornada.horaDeSalida")} {...uiProps("horaSalida")} />
                <QInput label={t("jornada.observaciones")} {...uiProps("observaciones")} />
            </quimera-formulario>

            <div className="botones maestro-botones">
                <QBoton onClick={crear} deshabilitado={!valido}>
                    {t("jornada.crear")}
                </QBoton>
            </div>
        </QModal>
    );
};

import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTComun } from "../../i18n/index.ts";

/**
 * Fecha y horas de la tarea. Casi todas son de un día: la fecha de fin solo aparece con «Varios
 * días». Desmarcarlo vacía la fecha de fin y avisa al formulario (en el detalle, se guarda).
 * Devuelve los campos sueltos: el padre los coloca en su rejilla (`nombre` de cada uno).
 */
export const CamposPeriodoTarea = ({ form }: { form: FormModelo }) => {

    const t = useTComun();
    const { uiProps, editable } = form;
    const fechaFin = uiProps("fechaFin");
    const [variosDias, setVariosDias] = useState(Boolean(fechaFin.valor));

    // El evaluarCambio del último render: tras vaciar la fecha de fin hay que evaluar el modelo nuevo.
    const evaluarFechaFin = useRef(fechaFin.evaluarCambio);
    evaluarFechaFin.current = fechaFin.evaluarCambio;

    // Al cargar otra tarea (o si la fecha de fin llega rellena), se abre solo.
    useEffect(() => {
        if (fechaFin.valor) setVariosDias(true);
    }, [fechaFin.valor]);

    const cambiarVariosDias = (valor: string) => {
        const marcado = valor === "true";
        setVariosDias(marcado);
        if (!marcado && fechaFin.valor) {
            flushSync(() => fechaFin.onChange(null));
            evaluarFechaFin.current();
        }
    };

    return (
        <>
            <QDate label={t("tarea.fecha")} {...uiProps("fecha")} />
            <QInput label={t("tarea.horaInicio")} {...uiProps("horaInicio")} />
            {variosDias && <QDate label={t("tarea.fechaFin")} {...fechaFin} />}
            <QInput label={t("tarea.horaFin")} {...uiProps("horaFin")} />
            <QCheckbox
                label={t("tarea.variosDias")}
                nombre="variosDias"
                valor={variosDias}
                deshabilitado={!editable || fechaFin.soloLectura}
                onChange={cambiarVariosDias}
            />
        </>
    );
};

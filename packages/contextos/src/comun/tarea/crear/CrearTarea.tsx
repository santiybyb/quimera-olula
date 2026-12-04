import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { useTComun } from "../../i18n/index.ts";
import { VinculoTarea } from "../diseño.js";
import { prioridadesTarea } from "../dominio.js";
import { postTarea } from "../infraestructura.js";
import "./CrearTarea.css";
import { metaNuevaTarea, nuevaTareaVacia } from "./crear.js";

/**
 * Modal de alta de tarea. Emite "tarea_creada" con el id o "alta_de_tarea_cancelada".
 * Con `vinculo` la tarea se crea ya apuntada a ese registro (p. ej. un proyecto). Sin
 * responsable, la tarea es de quien la crea.
 */
export const CrearTarea = ({
    publicar,
    vinculo,
}: {
    publicar: EmitirEvento;
    vinculo?: VinculoTarea;
}) => {
    const t = useTComun();

    const { modelo, uiProps, valido } = useModelo(metaNuevaTarea, nuevaTareaVacia);

    const crear_ = useCallback(
        async () => {
            const id = await postTarea(modelo, vinculo);
            publicar("tarea_creada", id);
        },
        [modelo, vinculo, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_tarea_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="crearTarea"
            titulo={t("tarea.crearTarea")}
            onCerrar={cancelar}
        >
            <div className="CrearTarea">
                {vinculo && (
                    <p className="vinculo-tarea">
                        {t("tarea.vinculo")}: {vinculo.descripcion || vinculo.id}
                    </p>
                )}
                <quimera-formulario>
                    <QInput label={t("tarea.titulo")} {...uiProps("titulo")} ref={focus} />
                    <QSelect
                        label={t("tarea.prioridad")}
                        {...uiProps("prioridad")}
                        opciones={prioridadesTarea.map((p) => ({
                            valor: p,
                            descripcion: t(`tarea.prioridades.${p}`),
                        }))}
                    />
                    <QDate label={t("tarea.fecha")} {...uiProps("fecha")} />
                    <QInput label={t("tarea.horaInicio")} {...uiProps("horaInicio")} />
                    <QDate label={t("tarea.fechaFin")} {...uiProps("fechaFin")} />
                    <QInput label={t("tarea.horaFin")} {...uiProps("horaFin")} />
                    <QTextArea label={t("tarea.descripcion")} {...uiProps("descripcion")} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("tarea.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

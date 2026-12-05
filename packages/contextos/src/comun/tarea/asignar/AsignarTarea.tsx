import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { Grupo } from "#/auth/comun/componentes/grupo.tsx";
import { Usuario } from "../../componentes/usuario.tsx";
import { useTComun } from "../../i18n/index.ts";
import { Tarea } from "../diseño.js";
import { tiposResponsableTarea } from "../dominio.js";
import { patchAsignarTarea } from "../infraestructura.js";
import { asignacionDe, metaAsignacionTarea } from "./asignar.js";

/**
 * Modal para asignar la tarea a un usuario o a un grupo de auth. Emite "tarea_asignada" o
 * "asignacion_cancelada". El modelo inicial se memoiza por tarea: useModelo se reinicia si cambia.
 */
export const AsignarTarea = ({
    tarea,
    publicar,
}: {
    tarea: Tarea;
    publicar: EmitirEvento;
}) => {
    const t = useTComun();
    const inicial = useMemo(() => asignacionDe(tarea), [tarea]);

    const { modelo, uiProps, valido } = useModelo(metaAsignacionTarea, inicial);

    const asignar_ = useCallback(
        async () => {
            await patchAsignarTarea(tarea.id, modelo.tipo, modelo.responsableId);
            publicar("tarea_asignada");
        },
        [tarea.id, modelo, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("asignacion_cancelada"),
        [publicar],
    );

    const [asignar, cancelar] = useForm(asignar_, cancelar_);

    return (
        <QModal
            abierto={true}
            nombre="asignarTarea"
            titulo={t("tarea.asignarTarea")}
            onCerrar={cancelar}
        >
            <div className="AsignarTarea">
                <quimera-formulario>
                    <QSelect
                        label={t("tarea.tipoResponsable")}
                        {...uiProps("tipo")}
                        opciones={tiposResponsableTarea.map((tipo) => ({
                            valor: tipo,
                            descripcion: t(`tarea.tiposResponsable.${tipo}`),
                        }))}
                    />
                    {modelo.tipo === "USUARIO" ? (
                        <Usuario
                            label={t("tarea.usuario")}
                            {...uiProps("responsableId", "responsableDescripcion")}
                        />
                    ) : (
                        <Grupo {...uiProps("responsableId")} />
                    )}
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={asignar} deshabilitado={!valido}>
                        {t("tarea.acciones.asignar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

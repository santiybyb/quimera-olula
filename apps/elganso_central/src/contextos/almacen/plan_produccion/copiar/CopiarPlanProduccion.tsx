import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { LONGITUD_MAXIMA_CODIGO } from "../crear/crear.ts";
import { ItemPlanProduccion } from "../diseño.ts";
import { ALMACEN_DEFECTO, destinoCopia, hoy } from "../dominio.ts";
import { getNombreAlmacen, getPlanProduccion, postPlanProduccion } from "../infraestructura.ts";
import { CopiaPlanProduccion, metaCopiaPlanProduccion } from "./copiar.ts";
import "./CopiarPlanProduccion.css";

/**
 * Copia un plan: pide el código del nuevo y crea un plan con la rejilla vacía, las
 * fechas solicitada y del proveedor y las observaciones del original, y fecha de hoy.
 * Emite "plan_copiado" (con el código y el proveedor y almacén del original, que
 * heredarán sus primeras líneas) o "copia_de_plan_cancelada".
 */
export const CopiarPlanProduccion = ({
    plan,
    publicar,
}: {
    plan: ItemPlanProduccion;
    publicar: EmitirEvento;
}) => {
    const inicial = useMemo(() => ({ id: "", descripcion: plan.descripcion }), [plan]);
    const { modelo: copia, uiProps, valido } = useModelo<CopiaPlanProduccion>(metaCopiaPlanProduccion, inicial);

    const copiar_ = useCallback(async () => {
        const { cabecera } = await getPlanProduccion(plan.id);
        const id = await postPlanProduccion({
            id: copia.id.trim(),
            descripcion: copia.descripcion,
            fecha: hoy(),
            fechaSolicitada: cabecera.fechaSolicitada ?? "",
            fechaProveedor: cabecera.fechaProveedor ?? "",
            observaciones: cabecera.observaciones,
        });
        const nombreDefecto = cabecera.almacenId ? null : await getNombreAlmacen(ALMACEN_DEFECTO);
        publicar("plan_copiado", { id, destino: destinoCopia(cabecera, nombreDefecto) });
    }, [plan.id, copia, publicar]);

    const cancelar_ = useCallback(() => publicar("copia_de_plan_cancelada"), [publicar]);

    const [copiar, cancelar] = useForm(copiar_, cancelar_);
    const focus = useFocus();

    return (
        <QModal abierto={true} nombre="copiarPlanProduccion" titulo={`Copiar el plan ${plan.id}`} onCerrar={cancelar}>
            <div className="CopiarPlanProduccion">
                <p>
                    El nuevo plan tendrá el mismo proveedor y almacén que {plan.id} y la rejilla vacía.
                </p>
                <quimera-formulario>
                    <QInput label={`Código del nuevo plan (máx. ${LONGITUD_MAXIMA_CODIGO})`} {...uiProps("id")} ref={focus} />
                    <QInput label="Descripción" {...uiProps("descripcion")} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={copiar} deshabilitado={!valido}>Copiar</QBoton>
                </div>
            </div>
        </QModal>
    );
};

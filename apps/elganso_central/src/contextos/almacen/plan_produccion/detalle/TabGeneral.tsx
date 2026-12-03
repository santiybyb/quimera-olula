import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { HookModelo } from "@olula/lib/useModelo.ts";
import { AlmacenPlan } from "../componentes/AlmacenPlan.tsx";
import { ProveedorPlanCampo } from "../componentes/ProveedorPlanCampo.tsx";
import { CabeceraPlanProduccion } from "../diseño.ts";
import "./TabGeneral.css";

export const TabGeneral = ({ form }: { form: HookModelo<CabeceraPlanProduccion> }) => {
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label="Descripción" {...uiProps("descripcion")} />
                <QSelect
                    label="Estado"
                    {...uiProps("estado")}
                    opciones={[
                        { valor: "Abierto", descripcion: "Abierto" },
                        { valor: "Cerrado", descripcion: "Cerrado" },
                    ]}
                />
                <QDate label="Fecha" {...uiProps("fecha")} />
                <QDate label="Fecha solicitada" {...uiProps("fechaSolicitada")} />
                <QDate label="Fecha proveedor" {...uiProps("fechaProveedor")} />

                {/* Se aplican a todas las líneas del plan al guardar */}
                <ProveedorPlanCampo
                    label="Proveedor"
                    {...uiProps("proveedorId", "nombreProveedor")}
                    onElegir={(o) => form.set(
                        { ...form.modelo, proveedorId: o.valor, nombreProveedor: o.descripcion }, "proveedorId"
                    )}
                />
                <AlmacenPlan
                    label="Almacén destino"
                    {...uiProps("almacenId", "nombreAlmacen")}
                    onElegir={(o) => form.set(
                        { ...form.modelo, almacenId: o.valor, nombreAlmacen: o.descripcion }, "almacenId"
                    )}
                />
                <QDate label="Fecha de entrega" {...uiProps("fechaEntrega")} />

                <QTextArea label="Observaciones" {...uiProps("observaciones")} />
            </quimera-formulario>
        </div>
    );
};

import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { Plan } from "../diseño.js";
import "./TabGeneralPlan.css";
import { useTSaas } from "../../i18n/index.ts";

export const TabGeneralPlan = ({
    plan,
    onChange,
}: {
    plan: Plan;
    onChange: (plan: Plan) => void;
}) => {
    const t = useTSaas();
    return (
    <div className="TabGeneralPlan">
        <quimera-formulario>
            <QInput label={t("comun.identificador")} nombre="id" valor={plan.id} deshabilitado />
            <QInput label={t("comun.nombre")} nombre="nombre" valor={plan.nombre}
                onChange={(v) => onChange({ ...plan, nombre: v })} />
            <QTextArea label={t("comun.descripcion")} nombre="descripcion" valor={plan.descripcion}
                onChange={(v) => onChange({ ...plan, descripcion: v })} />
            <QInput label={t("catalogo.precioMensual")} nombre="precioMensual" tipo="moneda" valor={plan.precio.mensual}
                onChange={(v) => onChange({ ...plan, precio: { ...plan.precio, mensual: v } })} />
            <QInput label={t("catalogo.precioAnual")} nombre="precioAnual" tipo="moneda" valor={plan.precio.anual}
                onChange={(v) => onChange({ ...plan, precio: { ...plan.precio, anual: v } })} />
            <QInput label={t("plan.diasPrueba")} nombre="diasPrueba" tipo="entero" valor={String(plan.diasPrueba)}
                onChange={(v) => onChange({ ...plan, diasPrueba: Math.max(0, Math.trunc(Number(v) || 0)) })} />
            <QInput label={t("comun.orden")} nombre="orden" tipo="entero" valor={String(plan.orden)}
                onChange={(v) => onChange({ ...plan, orden: Math.trunc(Number(v) || 0) })} />
            <QCheckbox label={t("plan.publicoRegistro")} nombre="publico" valor={plan.publico}
                onChange={(v) => onChange({ ...plan, publico: v === "true" })} />
            <QCheckbox label={t("plan.destacado")} nombre="destacado" valor={plan.destacado}
                onChange={(v) => onChange({ ...plan, destacado: v === "true" })} />
        </quimera-formulario>
    </div>
    );
};

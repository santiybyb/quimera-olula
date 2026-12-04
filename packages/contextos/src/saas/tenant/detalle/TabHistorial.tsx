import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { Provision } from "../diseño.js";
import "./TabHistorial.css";
import { useTSaas } from "../../i18n/index.ts";

const variante = (p: Provision) =>
    p.estado === "correcta" ? "exito" : p.estado === "error" ? "error" : "primario";

export const TabHistorial = ({ provisiones }: { provisiones: Provision[] }) => {
    const t = useTSaas();
    return (
    <div className="TabHistorial">
        {provisiones.map((p) => (
            <details key={p.id} open={p.estado === "error"}>
                <summary>
                    <QEtiqueta variante={variante(p)}>{p.estado.replace("_", " ")}</QEtiqueta>
                    <strong>{p.tipo}</strong>
                    <span>{p.inicio}{p.fin ? ` → ${p.fin}` : ""}</span>
                </summary>
                {p.error && <div className="provision-error">{p.error}</div>}
                {p.log && <pre className="provision-log">{p.log}</pre>}
            </details>
        ))}
        {provisiones.length === 0 && <p>{t("tenant.sinProvisiones")}</p>}
    </div>
    );
};

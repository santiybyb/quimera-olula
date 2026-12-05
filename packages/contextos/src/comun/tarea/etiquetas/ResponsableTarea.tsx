import { AvatarResponsable } from "#/auth/avatar/AvatarResponsable.tsx";
import { tComun } from "../../i18n/index.ts";
import { Tarea } from "../diseño.ts";
import "./EtiquetasTarea.css";

/** Avatar (usuario redondo, grupo cuadrado) y nombre del responsable; el grupo, con su aclaración. */
export const ResponsableTarea = ({ tarea, tamaño = "xs" }: { tarea: Tarea; tamaño?: "xs" | "sm" }) => (
    <span className="responsable-tarea">
        <AvatarResponsable
            tipo={tarea.responsableTipo === "GRUPO" ? "grupo" : "usuario"}
            id={tarea.responsableId}
            nombre={tarea.responsableNombre}
            tamaño={tamaño}
            decorativo
        />
        {tarea.responsableNombre}
        {tarea.responsableTipo === "GRUPO" && (
            <small>· {tComun("tarea.cualquieraDelGrupo")}</small>
        )}
    </span>
);

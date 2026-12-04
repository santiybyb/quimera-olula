import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { Link } from "react-router";
import "./AccionesContacto.css";

// Una acción: enlace externo (tel:, mailto:, WhatsApp, mapa) con href, pantalla de la app con ruta, o botón con
// onClick. Sin href, ruta ni onClick (p. ej. sin teléfono) se muestra atenuada; un botón se atenúa con atenuada
// pero sigue pulsándose (p. ej. para avisar de que falta el dato).
export type AccionContacto = {
    icono: string;
    texto: string;
    href?: string | null;
    ruta?: string;
    onClick?: () => void;
    atenuada?: boolean;
    deshabilitada?: boolean;
};

const Contenido = ({ icono, texto }: Pick<AccionContacto, "icono" | "texto">) => (
    <>
        <span className="icono">
            <QIcono nombre={icono} />
        </span>
        <span>{texto}</span>
    </>
);

// Fila de acciones con icono redondo (Llamar, Email, WhatsApp, Cómo llegar, + Tarea…) de las fichas de
// cliente y de contacto.
export const AccionesContacto = ({ acciones }: { acciones: AccionContacto[] }) => (
    <nav className="AccionesContacto" aria-label="Acciones" style={{ gridTemplateColumns: `repeat(${acciones.length}, 1fr)` }}>
        {acciones.map(({ icono, texto, href, ruta, onClick, atenuada, deshabilitada }) =>
            onClick ? (
                <button key={texto} type="button" className={`accion${atenuada ? " atenuada" : ""}`} onClick={onClick} disabled={deshabilitada}>
                    <Contenido icono={icono} texto={texto} />
                </button>
            ) : ruta ? (
                <Link key={texto} className="accion" to={ruta}>
                    <Contenido icono={icono} texto={texto} />
                </Link>
            ) : href ? (
                <a key={texto} className="accion" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    <Contenido icono={icono} texto={texto} />
                </a>
            ) : (
                <span key={texto} className="accion deshabilitada">
                    <Contenido icono={icono} texto={texto} />
                </span>
            )
        )}
    </nav>
);

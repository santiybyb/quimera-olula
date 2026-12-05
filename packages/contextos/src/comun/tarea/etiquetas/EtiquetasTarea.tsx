import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { useTComun } from "../../i18n/index.ts";
import { EstadoTarea, PrioridadTarea } from "../diseño.ts";
import { prioridadVisible, tonoEstadoTarea } from "../dominio.ts";
import "./EtiquetasTarea.css";

/** Iconos de la propuesta visual (viewBox 12x12). Decorativos: el texto va aparte. */
export const IconoEstadoTarea = ({ estado, tamaño = 12 }: { estado: EstadoTarea; tamaño?: number }) => (
    <svg width={tamaño} height={tamaño} viewBox="0 0 12 12" aria-hidden="true">
        {estado === "HECHA" ? (
            <>
                <circle cx="6" cy="6" r="5" fill="currentColor" />
                <path d="M3.6 6.2 5.3 7.9 8.5 4.4" style={{ stroke: "var(--color-superficie)" }} fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </>
        ) : (
            <>
                <circle cx="6" cy="6" r="4.5" stroke="currentColor" fill="none" strokeWidth="1.5" />
                {estado === "EN_CURSO" && <path d="M6 1.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" />}
                {estado === "CANCELADA" && <path d="M3 9 9 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
            </>
        )}
    </svg>
);

export const IconoRelojTarea = ({ tamaño = 12 }: { tamaño?: number }) => (
    <svg width={tamaño} height={tamaño} viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="4.5" stroke="currentColor" fill="none" strokeWidth="1.5" />
        <path d="M6 3.5V6l1.8 1.2" stroke="currentColor" fill="none" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

export const IconoPrioridadTarea = ({
    prioridad,
    tamaño = 12,
    etiqueta,
}: {
    prioridad: PrioridadTarea;
    tamaño?: number;
    /** Si se da, el icono se anuncia con este texto (cuando va solo, sin etiqueta al lado). */
    etiqueta?: string;
}) => (
    <svg
        width={tamaño}
        height={tamaño}
        viewBox="0 0 12 12"
        className="icono-prioridad-tarea"
        data-prioridad={prioridad}
        role={etiqueta ? "img" : undefined}
        aria-label={etiqueta}
        aria-hidden={etiqueta ? undefined : true}
    >
        {prioridad === "ALTA" && <path d="M3 6.5 6 3.5l3 3M3 9.5l3-3 3 3" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
        {prioridad === "NORMAL" && <path d="M3 6h6" fill="none" strokeWidth="1.7" strokeLinecap="round" />}
        {prioridad === "BAJA" && <path d="M3 4.5l3 3 3-3" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
);

/**
 * Etiqueta cuadrada con flechas. En listas (`enLista`) la prioridad normal no se pinta;
 * con `soloIcono` queda el icono con la prioridad como texto alternativo.
 */
export const EtiquetaPrioridadTarea = ({
    prioridad,
    enLista = false,
    soloIcono = false,
}: {
    prioridad: PrioridadTarea;
    enLista?: boolean;
    soloIcono?: boolean;
}) => {
    const t = useTComun();
    if (!prioridadVisible(prioridad, enLista)) return null;
    const texto = t(`tarea.prioridades.${prioridad}`);
    if (soloIcono) return <IconoPrioridadTarea prioridad={prioridad} etiqueta={texto} />;
    return (
        <QEtiqueta variante="neutro" className="etiqueta-prioridad-tarea">
            <span data-prioridad={prioridad}>
                <IconoPrioridadTarea prioridad={prioridad} />
                {texto}
            </span>
        </QEtiqueta>
    );
};

/** Píldora de estado con el icono que avanza: vacío, a medias, completo. */
export const EtiquetaEstadoTarea = ({ estado }: { estado: EstadoTarea }) => {
    const t = useTComun();
    const { tono, contorno } = tonoEstadoTarea(estado);
    return (
        <EtiquetaEstado
            texto={t(`tarea.estados.${estado}`)}
            tono={tono}
            contorno={contorno}
            icono={<IconoEstadoTarea estado={estado} />}
        />
    );
};

/** Fecha de la tarea; si está vencida, en rojo y con el reloj. */
export const FechaTarea = ({ texto, vencida }: { texto: string; vencida: boolean }) => {
    if (!texto) return null;
    return (
        <span className="fecha-tarea" data-vencida={vencida || undefined}>
            {vencida && <IconoRelojTarea />}
            {texto}
        </span>
    );
};

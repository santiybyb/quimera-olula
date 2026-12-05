import { AvatarResponsable } from "#/auth/avatar/AvatarResponsable.tsx";
import { Link } from "react-router";
import { EtiquetaEstadoTarea, IconoPrioridadTarea } from "../../tarea/etiquetas/EtiquetasTarea.tsx";
import { prioridadTareaDePendiente, prioridadVisible } from "../../tarea/dominio.ts";
import { useTComun } from "../../i18n/index.ts";
import { FuentePendientes, Pendiente } from "../diseño.ts";
import {
    agruparPorOrigen,
    enlaceVinculo,
    esDeGrupo,
    estaVencido,
    fechaDe,
    horaDe,
    rutaPendiente,
} from "../dominio.ts";
import "./ListaPendientes.css";

/** Fecha corta legible (DD/MM) con la hora si la tiene; vacía si no hay fecha. */
const textoFecha = (iso: string | null): string => {
    const fecha = fechaDe(iso);
    if (!fecha) return "";
    const [, mes, dia] = fecha.split("-");
    const hora = horaDe(iso);
    return `${dia}/${mes}${hora ? ` ${hora}` : ""}`;
};

export const FilaPendiente = ({ pendiente, hoy }: { pendiente: Pendiente; hoy: string }) => {
    const t = useTComun();
    const ruta = rutaPendiente(pendiente);
    const vencido = estaVencido(pendiente, hoy);
    const enlace = pendiente.vinculo ? enlaceVinculo(pendiente.vinculo) : null;
    const fecha = textoFecha(pendiente.fecha);

    return (
        <li
            className="fila-pendiente"
            data-vencido={vencido || undefined}
            data-prioridad={pendiente.prioridad}
        >
            <AvatarResponsable
                tipo={pendiente.responsable.tipo}
                id={pendiente.responsable.id}
                tamaño="sm"
            />
            <div className="fila-pendiente-contenido">
            <span className="fila-pendiente-titulo">
                {ruta ? <Link to={ruta}>{pendiente.titulo}</Link> : pendiente.titulo}
            </span>
            <span className="fila-pendiente-datos">
                {fecha && (
                    <span className="fila-pendiente-fecha" data-vencido={vencido || undefined}>
                        {vencido ? `${t("pendientes.vencido")} · ${fecha}` : fecha}
                    </span>
                )}
                {prioridadVisible(prioridadTareaDePendiente(pendiente.prioridad), true) && (
                    <IconoPrioridadTarea
                        prioridad={prioridadTareaDePendiente(pendiente.prioridad)}
                        etiqueta={t(`pendientes.prioridades.${pendiente.prioridad}`)}
                    />
                )}
                {esDeGrupo(pendiente) && (
                    <span className="fila-pendiente-grupo" title={pendiente.responsable.id}>
                        {t("pendientes.deGrupo", { grupo: pendiente.responsable.id })}
                    </span>
                )}
                {pendiente.estado === "en_curso" && <EtiquetaEstadoTarea estado="EN_CURSO" />}
                {enlace &&
                    (enlace.habilitado && enlace.ruta ? (
                        <Link className="fila-pendiente-vinculo" to={enlace.ruta}>
                            {enlace.texto}
                        </Link>
                    ) : (
                        <span
                            className="fila-pendiente-vinculo"
                            aria-disabled="true"
                            title={enlace.ruta ? t("pendientes.sinPermisoVinculo") : undefined}
                        >
                            {enlace.texto}
                        </span>
                    ))}
            </span>
            </div>
        </li>
    );
};

/** Lista compacta de pendientes, plana o agrupada por origen. */
export const ListaPendientes = ({
    pendientes,
    fuentes,
    agrupar = false,
    hoy,
}: {
    pendientes: Pendiente[];
    fuentes: FuentePendientes[];
    agrupar?: boolean;
    hoy: string;
}) => {
    if (!agrupar) {
        return (
            <ul className="ListaPendientes">
                {pendientes.map((p) => (
                    <FilaPendiente key={p.id} pendiente={p} hoy={hoy} />
                ))}
            </ul>
        );
    }
    return (
        <div className="ListaPendientes">
            {agruparPorOrigen(pendientes, fuentes).map((grupo) => (
                <section key={grupo.origen} className="grupo-pendientes">
                    <h3>
                        {grupo.descripcion} <span>({grupo.pendientes.length})</span>
                    </h3>
                    <ul>
                        {grupo.pendientes.map((p) => (
                            <FilaPendiente key={p.id} pendiente={p} hoy={hoy} />
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
};

import { useEffect, useState } from "react";
import { tComun } from "../i18n/index.ts";
import { FestivoAgenda, FiltroPendientes, RespuestaPendientes } from "./diseño.ts";
import { getPendientes } from "./infraestructura.ts";
import { getFestivosCalendario } from "../../empresa/calendario/infraestructura.ts";

type Estado<T> = { datos: T; cargando: boolean; error: string | null };

const mensaje = (e: unknown): string => {
    if (e instanceof Error) return e.message;
    if (typeof e === "object" && e !== null && "nombre" in e) return String((e as { nombre: unknown }).nombre);
    return tComun("pendientes.errorAlObtener");
};

const sinPendientes: RespuestaPendientes = { datos: [], total: 0, fuentes: [], errores: [] };

/** Pendientes del usuario (con rango, solo los que tienen fecha en él). Se recarga al cambiar el filtro. */
export const usePendientes = (filtro: FiltroPendientes = {}): Estado<RespuestaPendientes> => {
    const [estado, setEstado] = useState<Estado<RespuestaPendientes>>({
        datos: sinPendientes,
        cargando: true,
        error: null,
    });
    const { desde, hasta, conHechas } = filtro;
    const origenes = (filtro.origenes ?? []).join(",");

    useEffect(() => {
        let cancelado = false;
        setEstado((previo) => ({ ...previo, cargando: true, error: null }));
        getPendientes({ desde, hasta, conHechas, origenes: origenes ? origenes.split(",") : undefined })
            .then((datos) => {
                if (!cancelado) setEstado({ datos, cargando: false, error: null });
            })
            .catch((e: unknown) => {
                if (!cancelado) setEstado({ datos: sinPendientes, cargando: false, error: mensaje(e) });
            });
        return () => {
            cancelado = true;
        };
    }, [desde, hasta, conHechas, origenes]);

    return estado;
};

/**
 * Festivos de un calendario en un rango. Es un adorno de la agenda: si no hay calendario o el
 * usuario no puede leerlo, la agenda sigue funcionando sin ellos.
 */
export const useFestivos = (calendarioId: string | undefined, desde: string, hasta: string): FestivoAgenda[] => {
    const [festivos, setFestivos] = useState<FestivoAgenda[]>([]);

    useEffect(() => {
        if (!calendarioId) {
            setFestivos([]);
            return;
        }
        let cancelado = false;
        getFestivosCalendario(calendarioId, desde, hasta)
            .then((dias) => {
                if (!cancelado) setFestivos(dias.map((d) => ({ fecha: d.fecha, tipo: d.tipo, descripcion: d.descripcion })));
            })
            .catch(() => {
                if (!cancelado) setFestivos([]);
            });
        return () => {
            cancelado = true;
        };
    }, [calendarioId, desde, hasta]);

    return festivos;
};

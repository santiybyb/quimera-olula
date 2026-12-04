import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { useEffect, useState } from "react";
import Empresa_Urls from "../urls.js";

export type OpcionCalendario = { valor: string; descripcion: string };

type CalendarioBasico = { id: string; descripcion: string };

// Todos: la lista del servidor pagina de 25 en 25 por defecto. Los calendarios son pocos
// (nacional, autonómicos, locales y los de cada empresa).
const criteriaTodos: Criteria = {
    ...criteriaDefecto,
    orden: ["descripcion", "ASC"],
    paginacion: { pagina: 1, limite: 1000 },
};

const obtenerCalendarios = async (): Promise<OpcionCalendario[]> => {
    const { datos } = await RestAPI.getQuery<CalendarioBasico, CalendarioBasico>(
        new Empresa_Urls().CALENDARIO,
        criteriaTodos,
        (c) => c,
        "Error al obtener calendarios",
    );
    return datos.map((c) => ({ valor: String(c.id), descripcion: c.descripcion }));
};

/** Calendarios disponibles como opciones de selector (valor = id). */
export const useOpcionesCalendario = (): OpcionCalendario[] => {
    const [opciones, setOpciones] = useState<OpcionCalendario[]>([]);

    useEffect(() => {
        let activo = true;
        obtenerCalendarios()
            .then((lista) => {
                if (activo) setOpciones(lista);
            })
            .catch(() => {});
        return () => {
            activo = false;
        };
    }, []);

    return opciones;
};

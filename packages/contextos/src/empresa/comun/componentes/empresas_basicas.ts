import { useEffect, useState } from "react";
import { getEmpresasBasicas } from "../../empresa/infraestructura.js";

type EmpresaBasica = { id: string; nombre: string };

let cache: Promise<EmpresaBasica[]> | null = null;

/** Empresas visibles para el usuario; se pide una sola vez por sesión de la página. */
export const empresasBasicas = (): Promise<EmpresaBasica[]> => {
    if (!cache) {
        cache = getEmpresasBasicas().catch((e) => {
            cache = null;
            throw e;
        });
    }
    return cache;
};

/** Mapa id -> nombre de empresa (vacío hasta que llega la respuesta). */
export const useNombresEmpresa = (): Record<string, string> => {
    const [nombres, setNombres] = useState<Record<string, string>>({});

    useEffect(() => {
        let activo = true;
        empresasBasicas()
            .then((lista) => {
                if (activo) setNombres(Object.fromEntries(lista.map((e) => [e.id, e.nombre])));
            })
            .catch(() => {});
        return () => {
            activo = false;
        };
    }, []);

    return nombres;
};

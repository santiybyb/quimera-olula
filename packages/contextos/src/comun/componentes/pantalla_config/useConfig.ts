import { ContextoError } from "@olula/lib/contexto.ts";
import { useContext, useEffect, useState } from "react";

/**
 * Carga y guardado de una configuración de área (una sola fila en bd): guarda la
 * copia leída para saber si hay cambios y solo la sustituye cuando el servidor
 * acepta el guardado.
 *
 * `guardarEnApi` recibe también la copia guardada (para mandar solo lo que ha
 * cambiado) y puede devolver la configuración tal como queda en el servidor:
 * si la devuelve, pasa a ser la guardada y la de pantalla (p. ej. para vaciar
 * una contraseña tecleada); si no, se da por guardada la de pantalla.
 */
export const useConfig = <T extends object>(
    leer: () => Promise<T>,
    guardarEnApi: (config: T, guardada: T) => Promise<T | void>,
) => {
    const { intentar } = useContext(ContextoError);
    const [guardada, setGuardada] = useState<T | null>(null);
    const [config, setConfig] = useState<T | null>(null);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        intentar(async () => {
            const leida = await leer();
            setGuardada(leida);
            setConfig(leida);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const cambiada = !!config && !!guardada
        && JSON.stringify(config) !== JSON.stringify(guardada);

    const cambiar = <K extends keyof T>(campo: K, valor: T[K]) =>
        config && setConfig({ ...config, [campo]: valor });

    const guardar = async () => {
        if (!config || !guardada) return;
        setGuardando(true);
        try {
            await intentar(async () => {
                const nueva = await guardarEnApi(config, guardada);
                setGuardada(nueva ?? config);
                if (nueva) setConfig(nueva);
            });
        } finally {
            // `intentar` relanza el error (ya mostrado): sin esto el botón se
            // quedaría en "Guardando…" tras un fallo.
            setGuardando(false);
        }
    };

    return { config, cambiar, cambiada, guardando, guardar };
};

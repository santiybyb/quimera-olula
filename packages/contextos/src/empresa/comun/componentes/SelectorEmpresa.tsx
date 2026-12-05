import { QSelect, QSelectProps } from "@olula/componentes/atomos/qselect.tsx";
import { useEffect, useState } from "react";
import { empresasBasicas } from "./empresas_basicas.js";

type SelectorEmpresaProps = Omit<QSelectProps, "opciones"> & {
    /** Si se indica, se ofrece una opción con valor vacío con este texto (p.ej. "Compartido"). */
    textoVacio?: string;
};

/**
 * Selector de empresa (GET /empresa/empresa/basicas).
 */
export const SelectorEmpresa = ({ textoVacio, ...props }: SelectorEmpresaProps) => {
    const [opciones, setOpciones] = useState<{ valor: string; descripcion: string }[]>([]);

    useEffect(() => {
        let activo = true;
        empresasBasicas()
            .then((lista) => {
                if (activo) setOpciones(lista.map((e) => ({ valor: e.id, descripcion: e.nombre })));
            })
            .catch(() => {});
        return () => {
            activo = false;
        };
    }, []);

    const todas = textoVacio !== undefined
        ? [{ valor: "", descripcion: textoVacio }, ...opciones]
        : opciones;

    return <QSelect {...props} opciones={todas} />;
};

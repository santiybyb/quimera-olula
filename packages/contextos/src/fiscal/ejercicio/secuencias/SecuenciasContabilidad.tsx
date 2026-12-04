import { MetaTabla, QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { useEffect, useState } from "react";
import { SecuenciaContabilidad } from "../diseño.ts";
import { getSecuenciasContabilidad } from "../infraestructura.ts";
import { tFiscal, useTFiscal } from "#/fiscal/i18n/index.ts";

const metaTabla: MetaTabla<SecuenciaContabilidad> = [
    { id: "nombre", get cabecera() { return tFiscal("ejercicio.nombre"); } },
    { id: "descripcion", get cabecera() { return tFiscal("ejercicio.descripcion"); } },
    { id: "valor", get cabecera() { return tFiscal("ejercicio.valor"); }, tipo: "numero" },
    { id: "valorout", get cabecera() { return tFiscal("ejercicio.valorSinBloqueo"); }, tipo: "numero" },
];

/** Pestaña «Secuencias contabilidad» de ejercicios.ui: co_secuencias del
 * ejercicio (la numeración de asientos, `nasiento`). */
export const SecuenciasContabilidad = ({ ejercicioId }: { ejercicioId: string }) => {
    const t = useTFiscal();
    const [secuencias, setSecuencias] = useState<SecuenciaContabilidad[]>([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let vigente = true;
        setCargando(true);
        getSecuenciasContabilidad(ejercicioId)
            .then((s) => vigente && setSecuencias(s))
            .catch(() => vigente && setSecuencias([]))
            .finally(() => vigente && setCargando(false));
        return () => { vigente = false; };
    }, [ejercicioId]);

    if (!cargando && secuencias.length === 0) {
        return <p>{t("ejercicio.sinSecuenciasContabilidad")}</p>;
    }
    return (
        <QTabla metaTabla={metaTabla} datos={secuencias} cargando={cargando}
            orden={["nombre", "ASC"]} totalEntidades={secuencias.length} />
    );
};

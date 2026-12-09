import { MetaTabla } from "@olula/componentes/index.js";
import { RegistroModelo347 } from "../../diseño.ts";
import { textoEstadoEnvio } from "../../dominio.ts";
import { tContabilidad } from "../../../i18n/index.ts";

export const metaTablaRegistrosModelo347: MetaTabla<RegistroModelo347> = [
    { id: "nifDeclarado", get cabecera() { return tContabilidad("modelo_347.nif"); } },
    { id: "nombre", get cabecera() { return tContabilidad("modelo_347.nombre"); } },
    { id: "clave", get cabecera() { return tContabilidad("modelo_347.clave"); } },
    { id: "importe", get cabecera() { return tContabilidad("modelo_347.importe"); }, tipo: "moneda" },
    { id: "importeT1", get cabecera() { return tContabilidad("modelo_347.t1"); }, tipo: "moneda", prioridad: "baja" },
    { id: "importeT2", get cabecera() { return tContabilidad("modelo_347.t2"); }, tipo: "moneda", prioridad: "baja" },
    { id: "importeT3", get cabecera() { return tContabilidad("modelo_347.t3"); }, tipo: "moneda", prioridad: "baja" },
    { id: "importeT4", get cabecera() { return tContabilidad("modelo_347.t4"); }, tipo: "moneda", prioridad: "baja" },
    { id: "emailsEnvio", get cabecera() { return tContabilidad("modelo_347.emailsEnvio"); } },
    {
        id: "estadoEnvio",
        get cabecera() { return tContabilidad("modelo_347.estadoEnvio"); },
        render: (registro) => textoEstadoEnvio(registro.estadoEnvio),
    },
];

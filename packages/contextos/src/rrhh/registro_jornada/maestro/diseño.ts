import { MetaTabla } from "@olula/componentes/index.js";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { RegistroJornada } from "../diseño.ts";
import { minutosAHorasMinutos } from "../dominio.ts";
import { textoEstadoJornada } from "#/rrhh_comun/dominio.ts";
import { tRrhh } from "#/rrhh_comun/i18n/index.ts";

export type EstadoMaestroJornadas = 'INICIAL' | 'CREANDO_JORNADA' | 'APROBANDO_JORNADAS' | 'REVISANDO_JORNADAS';

export type ContextoMaestroJornadas = {
    estado: EstadoMaestroJornadas;
    jornadas: ListaActivaEntidades<RegistroJornada>;
    mediaMinutos: number;
    seleccionadas: string[];
};

export const metaTablaJornada: MetaTabla<RegistroJornada> = [
    {
        id: "empleadoId",
        get cabecera() { return tRrhh("jornada.id"); },
    },
    {
        id: "empleado",
        get cabecera() { return tRrhh("jornada.empleado"); },
    },
    {
        id: "fecha",
        get cabecera() { return tRrhh("jornada.fecha"); },
        tipo: "fecha",
    },
    {
        id: "horaEntrada",
        get cabecera() { return tRrhh("jornada.entrada"); },
    },
    {
        id: "horaSalida",
        get cabecera() { return tRrhh("jornada.salida"); },
    },
    {
        id: "estado",
        get cabecera() { return tRrhh("jornada.estado"); },
        render: (j: RegistroJornada) => textoEstadoJornada(j.estado),
    },
    {
        id: "minutosJornada",
        get cabecera() { return tRrhh("jornada.jornada"); },
        render: (j: RegistroJornada) => minutosAHorasMinutos(j.minutosJornada),
    },
];

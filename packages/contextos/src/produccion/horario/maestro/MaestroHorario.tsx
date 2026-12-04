import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { HookModelo } from "@olula/lib/useModelo.ts";
import { tiempoEnHorasMinutos } from "../../comun/dominio.ts";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { Horario, HorasHorario, NuevoHorario } from "../diseño.ts";
import {
    horarioVacio,
    LONGITUD_CODIGO_HORARIO,
    LONGITUD_DESCRIPCION_HORARIO,
    metaHorario,
    metaNuevoHorario,
    motivoHorasNoValidas,
    nuevoHorarioVacio,
    tiempoHorario,
} from "../dominio.ts";
import { deleteHorario, getHorario, getHorarios, patchHorario, postHorario } from "../infraestructura.ts";
import "./MaestroHorario.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

// Los id de columna son los campos de la API: con ellos se ordena.
const metaTabla: MetaTabla<Horario> = [
    { id: "id", get cabecera() { return tProduccion("comun.codigo"); }, estilo: "secundario" },
    { id: "descripcion", get cabecera() { return tProduccion("comun.descripcion"); }, estilo: "destacado" },
    { id: "hora_entrada_manana", get cabecera() { return tProduccion("comun.entradaManana"); }, render: (h) => h.horaEntradaManana },
    { id: "hora_salida_manana", get cabecera() { return tProduccion("comun.salidaManana"); }, render: (h) => h.horaSalidaManana },
    { id: "hora_entrada_tarde", get cabecera() { return tProduccion("comun.entradaTarde"); }, render: (h) => h.horaEntradaTarde },
    { id: "hora_salida_tarde", get cabecera() { return tProduccion("comun.salidaTarde"); }, render: (h) => h.horaSalidaTarde },
    { id: "tiempo", get cabecera() { return tProduccion("comun.tiempo"); }, render: (h) => tiempoEnHorasMinutos(h.tiempo) },
];

const consultas = { getUno: getHorario, getLista: getHorarios };

const guardar = (h: Horario) => patchHorario(h.id, h);

/** Las cuatro horas y el tiempo que suman (calculado al vuelo; el servidor guarda el suyo). */
const CamposHoras = <T extends NuevoHorario | Horario>({ modelo }: { modelo: HookModelo<T> }) => {
    const motivo = motivoHorasNoValidas(modelo.modelo as HorasHorario);
    return (
        <>
            <QInput label={tProduccion("comun.entradaManana")} {...modelo.uiProps("horaEntradaManana")} opcional />
            <QInput label={tProduccion("comun.salidaManana")} {...modelo.uiProps("horaSalidaManana")} opcional />
            <QInput label={tProduccion("comun.entradaTarde")} {...modelo.uiProps("horaEntradaTarde")} opcional />
            <QInput label={tProduccion("comun.salidaTarde")} {...modelo.uiProps("horaSalidaTarde")} opcional />
            <QInput
                label={tProduccion("horario.tiempoHMm")}
                nombre="tiempo"
                valor={tiempoEnHorasMinutos(tiempoHorario(modelo.modelo as HorasHorario))}
                soloLectura
            />
            {motivo && <p className="aviso-horas">{motivo}</p>}
        </>
    );
};

/** Producción > Horarios (pr_horarios). */
export const MaestroHorario = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<Horario>
        clase="MaestroHorario"
        titulo={t("horario.titulo")}
        textoNuevo={t("horario.nuevo")}
        metaTabla={metaTabla}
        consultas={consultas}
        tarjeta={(h) => (
            <div key={h.id}>
                <div>{h.id} - {h.descripcion}</div>
                <div>{t("horario.horas", { tiempo: tiempoEnHorasMinutos(h.tiempo) })}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearHorario"
                titulo={t("horario.nuevo")}
                clase="CrearHorario FormHorario"
                meta={metaNuevoHorario}
                vacio={nuevoHorarioVacio}
                crear={postHorario}
                campos={(modelo, focus) => (
                    <>
                        <QInput label={t("comun.codigo")} {...modelo.uiProps("id")} maxLength={LONGITUD_CODIGO_HORARIO} ref={focus} />
                        <QInput label={t("comun.descripcion")} {...modelo.uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_HORARIO} />
                        <CamposHoras modelo={modelo} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<Horario>
                id={id}
                publicar={publicar}
                clase="DetalleHorario FormHorario"
                getUno={getHorario}
                guardar={guardar}
                vacia={horarioVacio}
                meta={metaHorario}
                titulo={(h) => `${h.id} - ${h.descripcion}`}
                tituloBorrar={t("horario.borrar")}
                mensajeBorrar={(h) => t("horario.confirmarBorrar", { id: h.id })}
                borrar={deleteHorario}
                campos={({ modelo, entidad }) => (
                    <quimera-formulario>
                        <QInput label={t("comun.codigo")} nombre="id" valor={entidad.id} soloLectura />
                        <QInput label={t("comun.descripcion")} {...modelo.uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_HORARIO} />
                        <CamposHoras modelo={modelo} />
                    </quimera-formulario>
                )}
            />
        )}
    />
    );
};

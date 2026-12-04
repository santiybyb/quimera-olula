import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { SelectorSeccion } from "../../seccion/SelectorSeccion.tsx";
import { comoBooleano } from "../../comun/dominio.ts";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { SeccionesTrabajador } from "../detalle/SeccionesTrabajador.tsx";
import { Trabajador } from "../diseño.ts";
import {
    LONGITUD_CODIGO_TRABAJADOR,
    LONGITUD_NOMBRE_TRABAJADOR,
    metaNuevoTrabajador,
    metaTrabajador,
    nuevoTrabajadorVacio,
    trabajadorVacio,
} from "../dominio.ts";
import {
    deleteTrabajador,
    getTrabajador,
    getTrabajadores,
    patchTrabajador,
    postTrabajador,
} from "../infraestructura.ts";
import "./MaestroTrabajador.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

// Los id de columna son los campos de la API: con ellos se ordena y se filtra.
const metaTabla: MetaTabla<Trabajador> = [
    { id: "id", get cabecera() { return tProduccion("comun.codigo"); }, estilo: "secundario" },
    { id: "nombre", get cabecera() { return tProduccion("comun.nombre"); }, estilo: "destacado" },
    { id: "seccion", get cabecera() { return tProduccion("trabajador.seccionPrincipal"); }, render: (t) => t.seccion || t.seccionId },
    { id: "de_baja", get cabecera() { return tProduccion("trabajador.deBaja"); }, render: (t) => (comoBooleano(t.deBaja) ? tProduccion("comun.si") : "") },
];

const consultas = { getUno: getTrabajador, getLista: getTrabajadores };

const guardar = (t: Trabajador) =>
    patchTrabajador(t.id, { nombre: t.nombre, seccionId: t.seccionId, deBaja: t.deBaja });

/** Producción > Trabajadores (pr_trabajadores y sus secciones, pr_seccionestrab). */
export const MaestroTrabajador = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<Trabajador>
        clase="MaestroTrabajador"
        titulo={t("trabajador.titulo")}
        textoNuevo={t("trabajador.nuevo")}
        metaTabla={metaTabla}
        consultas={consultas}
        tarjeta={(x) => (
            <div key={x.id}>
                <div>{x.id} - {x.nombre}</div>
                <div>{x.seccion}{comoBooleano(x.deBaja) ? t("trabajador.deBajaParentesis") : ""}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearTrabajador"
                titulo={t("trabajador.nuevo")}
                clase="CrearTrabajador FormTrabajador"
                meta={metaNuevoTrabajador}
                vacio={nuevoTrabajadorVacio}
                crear={postTrabajador}
                campos={({ uiProps }, focus) => (
                    <>
                        <QInput label={t("comun.codigo")} {...uiProps("id")} maxLength={LONGITUD_CODIGO_TRABAJADOR} ref={focus} />
                        <QInput label={t("comun.nombre")} {...uiProps("nombre")} maxLength={LONGITUD_NOMBRE_TRABAJADOR} />
                        <SelectorSeccion label={t("trabajador.seccionPrincipal")} {...uiProps("seccionId")} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<Trabajador>
                id={id}
                publicar={publicar}
                clase="DetalleTrabajador FormTrabajador"
                getUno={getTrabajador}
                guardar={guardar}
                vacia={trabajadorVacio}
                meta={metaTrabajador}
                titulo={(x) => `${x.id} - ${x.nombre}`}
                tituloBorrar={t("trabajador.borrar")}
                mensajeBorrar={(x) => t("trabajador.confirmarBorrar", { id: x.id })}
                borrar={deleteTrabajador}
                campos={({ modelo, entidad, recargar }) => (
                    <>
                        <quimera-formulario>
                            <QInput label={t("comun.codigo")} nombre="id" valor={entidad.id} soloLectura />
                            <QInput label={t("comun.nombre")} {...modelo.uiProps("nombre")} maxLength={LONGITUD_NOMBRE_TRABAJADOR} />
                            <SelectorSeccion label={t("trabajador.seccionPrincipal")} {...modelo.uiProps("seccionId")}
                                descripcionActual={entidad.seccion} />
                            <QCheckbox label={t("trabajador.deBaja")} {...modelo.uiProps("deBaja")} />
                        </quimera-formulario>
                        <SeccionesTrabajador trabajador={entidad} recargar={recargar} />
                    </>
                )}
            />
        )}
    />
    );
};

import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { SelectorTipoCentroCoste } from "../../tipo_centro_coste/SelectorTipoCentroCoste.tsx";
import { CrearSimple } from "../../comun/maestro_simple/CrearSimple.tsx";
import { DetalleSimple } from "../../comun/maestro_simple/DetalleSimple.tsx";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { CentroCoste } from "../diseño.ts";
import {
    centroCosteVacio,
    LONGITUD_CODIGO_CENTRO,
    LONGITUD_DESCRIPCION_CENTRO,
    metaCentroCoste,
    metaNuevoCentroCoste,
    nuevoCentroCosteVacio,
} from "../dominio.ts";
import {
    deleteCentroCoste,
    getCentroCoste,
    getCentrosCoste,
    patchCentroCoste,
    postCentroCoste,
} from "../infraestructura.ts";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const metaTabla: MetaTabla<CentroCoste> = [
    { id: "id", get cabecera() { return tProduccion("comun.codigo"); }, estilo: "secundario", ancho: "20%" },
    { id: "descripcion", get cabecera() { return tProduccion("comun.descripcion"); }, estilo: "destacado" },
    { id: "tipo_centro", get cabecera() { return tProduccion("centro_coste.tipoDeCentro"); }, render: (c) => c.tipoCentro || c.tipoCentroId },
];

const consultas = { getUno: getCentroCoste, getLista: getCentrosCoste };

const guardar = (c: CentroCoste) => patchCentroCoste(c.id, c);

/** Producción > Centros de coste (pr_centroscoste). */
export const MaestroCentroCoste = () => {
    const t = useTProduccion();
    return (
    <MaestroSimple<CentroCoste>
        clase="MaestroCentroCoste"
        titulo={t("centro_coste.titulo")}
        textoNuevo={t("centro_coste.nuevo")}
        metaTabla={metaTabla}
        consultas={consultas}
        tarjeta={(c) => (
            <div key={c.id}>
                <div>{c.id}</div>
                <div>{c.descripcion}</div>
                <div>{c.tipoCentro}</div>
            </div>
        )}
        crear={(publicar) => (
            <CrearSimple
                publicar={publicar}
                nombre="crearCentroCoste"
                titulo={t("centro_coste.nuevo")}
                clase="CrearCentroCoste"
                meta={metaNuevoCentroCoste}
                vacio={nuevoCentroCosteVacio}
                crear={postCentroCoste}
                campos={({ uiProps }, focus) => (
                    <>
                        <QInput label={t("comun.codigo")} {...uiProps("id")} maxLength={LONGITUD_CODIGO_CENTRO} ref={focus} />
                        <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_CENTRO} />
                        <SelectorTipoCentroCoste {...uiProps("tipoCentroId")} />
                    </>
                )}
            />
        )}
        detalle={(id, publicar) => (
            <DetalleSimple<CentroCoste>
                id={id}
                publicar={publicar}
                clase="DetalleCentroCoste"
                getUno={getCentroCoste}
                guardar={guardar}
                vacia={centroCosteVacio}
                meta={metaCentroCoste}
                titulo={(c) => `${c.id} - ${c.descripcion}`}
                tituloBorrar={t("centro_coste.borrar")}
                mensajeBorrar={(c) => t("centro_coste.confirmarBorrar", { id: c.id })}
                borrar={deleteCentroCoste}
                campos={({ modelo, entidad }) => (
                    <quimera-formulario>
                        <QInput label={t("comun.codigo")} nombre="id" valor={entidad.id} soloLectura />
                        <QInput label={t("comun.descripcion")} {...modelo.uiProps("descripcion")} maxLength={LONGITUD_DESCRIPCION_CENTRO} />
                        <SelectorTipoCentroCoste {...modelo.uiProps("tipoCentroId")} descripcionActual={entidad.tipoCentro} />
                    </quimera-formulario>
                )}
            />
        )}
    />
    );
};

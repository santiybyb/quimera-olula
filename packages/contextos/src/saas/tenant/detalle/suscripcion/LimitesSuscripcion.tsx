import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { DerechoLimite, ExcepcionLimite } from "../../suscripcion/diseño.js";
import { textoLimite, textoUsoLimite } from "../../suscripcion/dominio.js";
import { tSaas, useTSaas } from "../../../i18n/index.ts";

const metaTablaLimites = (excepciones: ExcepcionLimite[]): MetaTabla<DerechoLimite> => [
    { id: "nombre", cabecera: tSaas("suscripcion.limite"), render: (l) => `${l.nombre} (${l.unidad})` },
    { id: "uso", cabecera: tSaas("suscripcion.usoValor"), render: (l) => textoUsoLimite(l.uso, l.valor) },
    {
        id: "excepcion",
        cabecera: "",
        render: (l) => excepciones.some((e) => e.limiteId === l.id)
            ? <QEtiqueta variante="advertencia">{tSaas("suscripcion.excepcion")}</QEtiqueta>
            : "",
    },
];

const metaTablaExcepciones = (
    nombre: (id: string) => string, editable: boolean, publicar: EmitirEvento
): MetaTabla<ExcepcionLimite> => [
    { id: "limiteId", cabecera: tSaas("suscripcion.limite"), render: (e) => nombre(e.limiteId) },
    { id: "valor", cabecera: tSaas("suscripcion.valor"), render: (e) => textoLimite(e.valor) },
    { id: "motivo", cabecera: tSaas("suscripcion.motivo") },
    { id: "hasta", cabecera: tSaas("suscripcion.caduca"), render: (e) => (e.hasta ? formatearFechaString(e.hasta) : tSaas("suscripcion.noCaduca")) },
    {
        id: "acciones",
        cabecera: "",
        render: (e) => (
            <>
                <QBoton tamaño="pequeño" variante="borde" deshabilitado={!editable}
                    onClick={() => publicar("editar_excepcion_solicitada", e)}>{tSaas("comun.editar")}</QBoton>
                <QBoton tamaño="pequeño" variante="borde" destructivo deshabilitado={!editable}
                    onClick={() => publicar("quitar_excepcion_solicitada", e)}>{tSaas("suscripcion.quitar")}</QBoton>
            </>
        ),
    },
];

/** Límites efectivos (lo que vale cada uno ahora y cuánto se usa) y excepciones que mandan sobre el plan. */
export const LimitesSuscripcion = ({
    limites,
    excepciones,
    editable,
    publicar,
}: {
    limites: DerechoLimite[];
    excepciones: ExcepcionLimite[];
    editable: boolean;
    publicar: EmitirEvento;
}) => {
    const t = useTSaas();
    const nombre = (id: string) => limites.find((l) => l.id === id)?.nombre ?? id;
    return (
        <div className="LimitesSuscripcion">
            <h4>{t("suscripcion.limitesEfectivos")}</h4>
            <QTabla<DerechoLimite>
                metaTabla={metaTablaLimites(excepciones)}
                datos={limites}
                totalEntidades={limites.length}
                cargando={false}
                orden={[]}
            />

            <h4>{t("suscripcion.excepciones")}</h4>
            <div className="maestro-botones">
                <QBoton variante="borde" deshabilitado={!editable || limites.length === 0}
                    onClick={() => publicar("alta_excepcion_solicitada", null)}>
                    {t("suscripcion.anadirExcepcion")}
                </QBoton>
            </div>
            {excepciones.length === 0
                ? <p>{t("suscripcion.sinExcepciones")}</p>
                : (
                    <QTabla<ExcepcionLimite>
                        metaTabla={metaTablaExcepciones(nombre, editable, publicar)}
                        datos={excepciones}
                        totalEntidades={excepciones.length}
                        cargando={false}
                        orden={[]}
                    />
                )}
        </div>
    );
};

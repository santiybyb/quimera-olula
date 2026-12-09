import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { Entidad } from "@olula/lib/diseño.ts";
import { puede } from "@olula/lib/dominio.ts";
import { useContext, useEffect, useState } from "react";
import { OpcionMaestro } from "../../comun/componentes/SelectorMaestro.tsx";
import { criteriaTodos } from "../../comun/dominio.ts";
import { getSecciones } from "../../seccion/infraestructura.ts";
import { SeccionTrabajador, Trabajador } from "../diseño.ts";
import { seccionesSinAsignar } from "../dominio.ts";
import { deleteSeccionTrabajador, patchSeccionPrincipal, postSeccionTrabajador } from "../infraestructura.ts";
import { useTProduccion } from "../../i18n/index.ts";

type FilaSeccion = SeccionTrabajador & Entidad;

/**
 * Secciones en las que puede trabajar el trabajador (`pr_seccionestrab`): añadir, quitar y
 * marcar la principal. Para elegir una sección nueva hace falta leer las secciones
 * (`produccion.seccion`).
 */
export const SeccionesTrabajador = ({
    trabajador,
    recargar,
}: {
    trabajador: Trabajador;
    recargar: () => Promise<void>;
}) => {
    const t = useTProduccion();
    const { intentar } = useContext(ContextoError);
    const [opciones, setOpciones] = useState<OpcionMaestro[]>([]);
    const [nueva, setNueva] = useState("");

    useEffect(() => {
        if (!puede("produccion.seccion")) return;
        getSecciones(criteriaTodos).then(({ datos }) =>
            setOpciones(datos.map((s) => ({ valor: s.id, descripcion: `${s.id} - ${s.descripcion}` }))));
    }, []);

    const accion = (fn: () => Promise<void>) => async () => {
        await intentar(fn);
        await recargar();
    };

    const anadir = accion(async () => {
        await postSeccionTrabajador(trabajador.id, nueva, trabajador.secciones.length === 0);
        setNueva("");
    });

    const metaTabla: MetaTabla<FilaSeccion> = [
        { id: "seccionId", cabecera: t("comun.seccion"), estilo: "secundario" },
        { id: "descripcion", cabecera: t("comun.descripcion") },
        { id: "principal", cabecera: t("comun.principal"), render: (s) => (s.principal ? t("comun.si") : "") },
        {
            id: "acciones",
            cabecera: "",
            render: (s) => (
                <div className="maestro-botones">
                    {!s.principal && (
                        <QBoton variante="texto" tamaño="pequeño"
                            onClick={accion(() => patchSeccionPrincipal(trabajador.id, s.seccionId))}>
                            {t("trabajador.marcarPrincipal")}
                        </QBoton>
                    )}
                    <QBoton variante="texto" tamaño="pequeño" destructivo
                        onClick={accion(() => deleteSeccionTrabajador(trabajador.id, s.seccionId))}>
                        {t("comun.quitar")}
                    </QBoton>
                </div>
            ),
        },
    ];

    const disponibles = seccionesSinAsignar(opciones, trabajador.secciones);

    return (
        <div className="SeccionesTrabajador">
            <h3>{t("trabajador.secciones")}</h3>
            {disponibles.length > 0 && (
                <div className="anadir-seccion">
                    <QSelect
                        label={t("trabajador.anadirSeccion")}
                        nombre="nuevaSeccion"
                        opcional
                        valor={nueva}
                        opciones={disponibles}
                        onChange={(opcion) => setNueva(opcion?.valor ?? "")}
                    />
                    <QBoton onClick={anadir} deshabilitado={!nueva}>{t("comun.anadir")}</QBoton>
                </div>
            )}
            <QTabla<FilaSeccion>
                metaTabla={metaTabla}
                datos={trabajador.secciones.map((s) => ({ ...s, id: s.seccionId }))}
                cargando={false}
                orden={[]}
            />
        </div>
    );
};

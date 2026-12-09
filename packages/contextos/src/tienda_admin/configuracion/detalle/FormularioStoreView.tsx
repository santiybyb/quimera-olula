import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useMemo } from "react";
import { StoreViewConfiguracion } from "../diseño.ts";
import { cambiosDeEdicionStoreView, edicionDeStoreView, metaEdicionStoreView } from "../dominio.ts";
import { patchStoreView } from "../infraestructura.ts";

export const FormularioStoreView = ({
    websiteId,
    storeView,
    onGuardado,
}: {
    websiteId: number;
    storeView: StoreViewConfiguracion;
    onGuardado: () => Promise<void>;
}) => {
    const { intentar } = useContext(ContextoError);
    const inicial = useMemo(() => edicionDeStoreView(storeView), [storeView]);
    const { modelo, uiProps, valido, modificado } = useModelo(metaEdicionStoreView, inicial);

    const guardar = async () => {
        const ok = await intentar(() =>
            patchStoreView(websiteId, storeView.id, cambiosDeEdicionStoreView(storeView, modelo)))
            .then(() => true)
            .catch(() => false);
        if (ok) await onGuardado();
    };

    return (
        <section className="ConfiguracionTiendaAdmin-grupo">
            <h3>
                {storeView.nombre} {storeView.defecto && <QEtiqueta variante="primario">Por defecto</QEtiqueta>}
            </h3>
            <quimera-formulario>
                <QInput label="Código" nombre="codigo" valor={storeView.codigo} soloLectura />
                <QInput label="Idioma" nombre="idioma" valor={storeView.idioma} soloLectura />
                <QInput label="Nombre" {...uiProps("nombre")} />
                <QInput label="URL base" {...uiProps("urlBase")} />
                <QInput label="Dominio" {...uiProps("dominio")} />
                <QCheckbox label="Activa" {...uiProps("activo")} deshabilitado={storeView.defecto} />
            </quimera-formulario>
            <p className="ConfiguracionTiendaAdmin-ayuda">
                La URL base es la dirección pública de esta tienda. Stripe devuelve al comprador a ella después de pagar.
            </p>
            <div className="ConfiguracionTiendaAdmin-botones">
                <QBoton onClick={guardar} deshabilitado={!valido || !modificado}>
                    Guardar
                </QBoton>
            </div>
        </section>
    );
};

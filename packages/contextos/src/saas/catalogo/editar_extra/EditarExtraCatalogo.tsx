import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { ExtraCatalogo, LimiteCatalogo, ModuloCatalogo } from "../diseño.js";
import { extraAForm, formAExtra, metaExtra, nuevoExtraVacio } from "../dominio.js";
import { putExtra } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

/** Alta (extra = null) y edición de un extra: ambas son un PUT. */
export const EditarExtraCatalogo = ({
    publicar,
    extra,
    limites,
    modulos,
    idsExistentes,
}: {
    publicar: EmitirEvento;
    extra: ExtraCatalogo | null;
    limites: LimiteCatalogo[];
    modulos: ModuloCatalogo[];
    idsExistentes: string[];
}) => {
    const t = useTSaas();
    const nuevo = extra === null;
    const inicial = useMemo(() => (extra ? extraAForm(extra) : nuevoExtraVacio), [extra]);
    const meta = useMemo(() => metaExtra(nuevo, idsExistentes), [nuevo, idsExistentes]);
    const { modelo, uiProps, valido } = useModelo(meta, inicial);

    const guardar_ = useCallback(
        async () => {
            await putExtra(formAExtra(modelo));
            publicar("extra_guardado");
        },
        [modelo, publicar]
    );
    const cancelar_ = useCallback(() => publicar("edicion_cancelada"), [publicar]);

    const [guardar, cancelar] = useForm(guardar_, cancelar_);

    return (
        <QModal abierto={true} nombre="editarExtraCatalogo" titulo={nuevo ? t("catalogo.nuevoExtra") : t("catalogo.extraNombre", { nombre: extra.nombre })} onCerrar={cancelar}>
            <quimera-formulario>
                <QInput label={t("comun.identificador")} {...uiProps("id")} deshabilitado={!nuevo} />
                <QInput label={t("comun.nombre")} {...uiProps("nombre")} />
                <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} />
                <QSelect label={t("catalogo.limiteQueAmplia")} {...uiProps("limiteId")}
                    opciones={[{ valor: "", descripcion: t("catalogo.ningunoServicioPuntual") },
                    ...limites.map((l) => ({ valor: l.id, descripcion: l.nombre }))]} />
                <QInput label={t("catalogo.cantidadPorUnidad")} {...uiProps("cantidad")} tipo="entero" />
                <QSelect label={t("catalogo.moduloRequerido")} {...uiProps("requiereModulo")}
                    opciones={[{ valor: "", descripcion: t("comun.ninguno") },
                    ...modulos.map((m) => ({ valor: m.id, descripcion: m.nombre }))]} />
                <QInput label={t("catalogo.precioMensual")} {...uiProps("precioMensual")} tipo="moneda" />
                <QInput label={t("catalogo.precioAnual")} {...uiProps("precioAnual")} tipo="moneda" />
                <QInput label={t("comun.orden")} {...uiProps("orden")} tipo="entero" />
                <QCheckbox label={t("catalogo.recurrente")} {...uiProps("recurrente")} />
                <QCheckbox label={t("comun.publico")} {...uiProps("publico")} />
                <QCheckbox label={t("comun.activo")} {...uiProps("activo")} />
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={guardar} deshabilitado={!valido}>{t("comun.guardar")}</QBoton>
            </div>
        </QModal>
    );
};

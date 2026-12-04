import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { AlSuperar, LimiteCatalogo, TipoLimite } from "../diseño.js";
import { etiquetaAlSuperar, etiquetaTipoLimite, formALimite, limiteAForm, metaLimite, nuevoLimiteVacio } from "../dominio.js";
import { putLimite } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

/** Alta (limite = null) y edición de un límite: ambas son un PUT. */
export const EditarLimiteCatalogo = ({
    publicar,
    limite,
    idsExistentes,
}: {
    publicar: EmitirEvento;
    limite: LimiteCatalogo | null;
    idsExistentes: string[];
}) => {
    const t = useTSaas();
    const nuevo = limite === null;
    const inicial = useMemo(() => (limite ? limiteAForm(limite) : nuevoLimiteVacio), [limite]);
    const meta = useMemo(() => metaLimite(nuevo, idsExistentes), [nuevo, idsExistentes]);
    const { modelo, uiProps, valido } = useModelo(meta, inicial);

    const guardar_ = useCallback(
        async () => {
            await putLimite(formALimite(modelo));
            publicar("limite_guardado");
        },
        [modelo, publicar]
    );
    const cancelar_ = useCallback(() => publicar("edicion_cancelada"), [publicar]);

    const [guardar, cancelar] = useForm(guardar_, cancelar_);

    return (
        <QModal abierto={true} nombre="editarLimiteCatalogo" titulo={nuevo ? t("catalogo.nuevoLimite") : t("catalogo.limiteNombre", { nombre: limite.nombre })} onCerrar={cancelar}>
            <quimera-formulario>
                <QInput label={t("comun.identificador")} {...uiProps("id")} deshabilitado={!nuevo} />
                <QInput label={t("comun.nombre")} {...uiProps("nombre")} />
                <QInput label={t("catalogo.unidad")} {...uiProps("unidad")} />
                <QSelect label={t("catalogo.tipo")} {...uiProps("tipo")}
                    opciones={(Object.keys(etiquetaTipoLimite) as TipoLimite[])
                        .map((x) => ({ valor: x, descripcion: etiquetaTipoLimite[x] }))} />
                <QSelect label={t("catalogo.alSuperarlo")} {...uiProps("alSuperar")}
                    opciones={(Object.keys(etiquetaAlSuperar) as AlSuperar[])
                        .map((a) => ({ valor: a, descripcion: etiquetaAlSuperar[a] }))} />
                <QInput label={t("catalogo.umbralAviso")} {...uiProps("umbralAviso")} tipo="entero" />
                <QInput label={t("comun.orden")} {...uiProps("orden")} tipo="entero" />
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={guardar} deshabilitado={!valido}>{t("comun.guardar")}</QBoton>
            </div>
        </QModal>
    );
};

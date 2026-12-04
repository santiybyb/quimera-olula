import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { LimiteCatalogo, ModuloCatalogo } from "../diseño.js";
import { claveAporta, formAModulo, metaModulo, moduloAForm } from "../dominio.js";
import { putModulo } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const EditarModuloCatalogo = ({
    publicar,
    modulo,
    limites,
}: {
    publicar: EmitirEvento;
    modulo: ModuloCatalogo;
    limites: LimiteCatalogo[];
}) => {
    const t = useTSaas();
    const inicial = useMemo(() => moduloAForm(modulo, limites), [modulo, limites]);
    const meta = useMemo(() => metaModulo(limites), [limites]);
    const { modelo, uiProps, valido } = useModelo(meta, inicial);

    const guardar_ = useCallback(
        async () => {
            await putModulo(formAModulo(modulo, modelo, limites));
            publicar("modulo_guardado");
        },
        [modulo, modelo, limites, publicar]
    );
    const cancelar_ = useCallback(() => publicar("edicion_cancelada"), [publicar]);

    const [guardar, cancelar] = useForm(guardar_, cancelar_);

    return (
        <QModal abierto={true} nombre="editarModuloCatalogo" titulo={`${t(modulo.plugin ? "comun.plugin" : "comun.modulo")} ${modulo.nombre}`} onCerrar={cancelar}>
            <quimera-formulario>
                <QInput label={t("comun.nombre")} {...uiProps("nombre")} />
                <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} />
                <QInput label={t("catalogo.precioSueltoMensual")} {...uiProps("precioMensual")} tipo="moneda" />
                <QInput label={t("catalogo.precioSueltoAnual")} {...uiProps("precioAnual")} tipo="moneda" />
                <QCheckbox label={t("catalogo.contratableSuelto")} {...uiProps("contratableSuelto")} />
                <QCheckbox label={t("comun.publico")} {...uiProps("publico")} />
                {modulo.plugin && (
                    <>
                        <QSelect label={t("catalogo.varianteAlContratar")} {...uiProps("variante")}
                            opciones={modulo.variantes.map((v) => ({ valor: v, descripcion: v }))} />
                        <p style={{ fontSize: "0.85em", opacity: 0.7 }}>
                            {t("comun.plugin")} <code>{modulo.plugin}</code>{t("catalogo.ayudaPlugin")}
                        </p>
                    </>
                )}
                <h4>{t("catalogo.fichaModulos")}</h4>
                <QTextArea label={t("catalogo.descripcionLarga")} {...uiProps("descripcionLarga")} rows={3} />
                <QTextArea label={t("catalogo.caracteristicas")} {...uiProps("caracteristicas")} rows={4} />
                <QInput label={t("catalogo.palabrasClave")} {...uiProps("palabrasClave")} />
                <h4>{t("catalogo.aportaLimite")}</h4>
                {limites.map((l) => (
                    <QInput key={l.id} label={`${l.nombre} (${l.unidad})`}
                        {...uiProps(claveAporta(l.id))} tipo="entero" opcional />
                ))}
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={guardar} deshabilitado={!valido}>{t("comun.guardar")}</QBoton>
            </div>
        </QModal>
    );
};

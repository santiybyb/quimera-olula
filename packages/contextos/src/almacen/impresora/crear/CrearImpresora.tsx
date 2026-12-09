import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { metaNuevaImpresora, nuevaImpresoraVacia, opcionesModoSalida } from "../dominio.ts";
import { postImpresora } from "../infraestructura.ts";
import "./CrearImpresora.css";
import { useTAlmacen } from "#/almacen/i18n/index.ts";

export const CrearImpresora = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTAlmacen();
    const { modelo, uiProps, valido } = useModelo(metaNuevaImpresora, nuevaImpresoraVacia);

    const crear_ = useCallback(async () => {
        const id = await postImpresora(modelo);
        publicar("impresora_creada", id);
    }, [modelo, publicar]);

    const cancelar_ = useCallback(() => publicar("alta_de_impresora_cancelada"), [publicar]);

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal abierto={true} nombre="crearImpresora" titulo={t("impresora.nuevaImpresoraDeEtiquetas")} onCerrar={cancelar}>
            <div className="CrearImpresora">
                <quimera-formulario>
                    <QInput label={t("impresora.codigo")} {...uiProps("codigo")} maxLength={20} ref={focus} />
                    <QInput label={t("impresora.descripcion")} {...uiProps("descripcion")} />
                    <QInput label={t("impresora.direccionIpONombre")} {...uiProps("host")} />
                    <QInput label={t("impresora.puerto")} {...uiProps("puerto")} />
                    <QInput label={t("impresora.anchoEtiquetaMm")} {...uiProps("anchoMm")} />
                    <QInput label={t("impresora.altoEtiquetaMm")} {...uiProps("altoMm")} />
                    <QInput label={t("impresora.puntosPorMm")} {...uiProps("puntosPorMm")} />
                    <QInput label={t("impresora.desplazamientoXPuntos")} {...uiProps("desplazamientoX")} />
                    <QSelect label={t("impresora.salida")} {...uiProps("modoSalida")} opciones={opcionesModoSalida} />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("impresora.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { formatearDireccionUnaLinea } from "@olula/lib/dominio.ts";
import { HookModelo } from "@olula/lib/useModelo.ts";
import { useState } from "react";
import { CambiarDireccionEmpresa } from "../cambiar_direccion/CambiarDireccionEmpresa.js";
import { Empresa } from "../diseño.js";
import "./TabGeneral.css";
import { useTEmpresa } from "#/empresa/i18n/index.ts";

interface TabGeneralProps {
    form: HookModelo<Empresa>;
    publicar: EmitirEvento;
}

export const TabGeneral = ({ form, publicar }: TabGeneralProps) => {

    const t = useTEmpresa();
    const { uiProps, modelo } = form;
    const [editandoDireccion, setEditandoDireccion] = useState(false);

    const direccionResumen = formatearDireccionUnaLinea({
        tipo_via: modelo.tipoVia,
        nombre_via: modelo.nombreVia,
        numero: modelo.numero,
        otros: modelo.otros,
        cod_postal: modelo.codPostal,
        ciudad: modelo.ciudad,
        provincia_id: Number(modelo.provinciaId),
        provincia: modelo.provincia,
        pais_id: modelo.paisId,
        apartado: modelo.apartado,
        telefono: modelo.telefonoDireccion,
    }).trim();

    const direccionSinDefinir =
        direccionResumen.replace(/[,\s]/g, "").length === 0;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("empresa.nombre")} {...uiProps("nombre")} />
                <QInput label={t("empresa.administrador")} {...uiProps("administrador")} />
                <QInput label={t("empresa.cifNifEspaciado")} {...uiProps("cifNif")} />
                <QInput label={t("empresa.telefono")} {...uiProps("telefono")} />
                <QInput label={t("empresa.email")} {...uiProps("email")} />
                <QInput label={t("empresa.web")} {...uiProps("web")} />
                <QInput label={t("empresa.ejercicio")} {...uiProps("ejercicioId")} />

                <section className="TabGeneral-direccion-resumen">
                    <div className="TabGeneral-direccion-resumen-label">
                        {t("empresa.direccion")}
                    </div>
                    <div className="TabGeneral-direccion-resumen-contenido">
                        <span>
                            {direccionSinDefinir
                                ? t("empresa.direccionSinDefinir")
                                : direccionResumen}
                        </span>
                        <QBoton
                            tamaño="pequeño"
                            variante="texto"
                            onClick={() => setEditandoDireccion(true)}
                        >
                            {t("empresa.editar")}
                        </QBoton>
                    </div>
                </section>
            </quimera-formulario>

            {editandoDireccion && (
                <CambiarDireccionEmpresa
                    empresa={modelo}
                    publicar={publicar}
                    onCerrar={() => setEditandoDireccion(false)}
                />
            )}
        </div>
    );
};

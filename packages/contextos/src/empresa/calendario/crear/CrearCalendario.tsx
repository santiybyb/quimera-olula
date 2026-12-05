import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { Empresa } from "#/comun/componentes/empresa.tsx";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { SelectorCalendario } from "../componentes/SelectorCalendario.js";
import { SelectorDiasSemana } from "../componentes/SelectorDiasSemana.js";
import { alternarDiaSemana, ambitosCalendario, metaNuevoCalendario, nuevoCalendarioVacio } from "../dominio.js";
import { postCalendario } from "../infraestructura.js";
import "./CrearCalendario.css";

/**
 * Modal de alta de calendario. Emite "calendario_creado" con el id o "alta_de_calendario_cancelada".
 * El modelo inicial es una constante (nuevoCalendarioVacio): useModelo se reinicia si cambia su
 * identidad, así que crearlo en cada render borraría lo escrito.
 */
export const CrearCalendario = ({
    publicar,
}: {
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();

    const { modelo, set, uiProps, valido } = useModelo(
        metaNuevoCalendario,
        nuevoCalendarioVacio,
    );

    const crear_ = useCallback(
        async () => {
            const id = await postCalendario(modelo);
            publicar("calendario_creado", id);
        },
        [modelo, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_calendario_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    const empresaProps = uiProps("empresaId", "empresaDescripcion");

    return (
        <QModal
            abierto={true}
            nombre="crearCalendario"
            titulo={t("calendario.crearCalendario")}
            onCerrar={cancelar}
        >
            <div className="CrearCalendario">
                <quimera-formulario>
                    <QInput label={t("calendario.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <QSelect
                        label={t("calendario.ambito")}
                        {...uiProps("ambito")}
                        opciones={ambitosCalendario.map((a) => ({
                            valor: a,
                            descripcion: t(`calendario.ambitos.${a}`),
                        }))}
                    />
                    <SelectorCalendario
                        label={t("calendario.padre")}
                        {...uiProps("padreId", "padreDescripcion")}
                    />
                    <Empresa
                        label={t("calendario.empresaOpcional")}
                        valor={empresaProps.valor as string}
                        descripcion={modelo.empresaDescripcion}
                        nombre="empresaId"
                        onChange={empresaProps.onChange}
                    />
                    <SelectorDiasSemana
                        valor={modelo.diasSemanaLaborables}
                        efectivos={[]}
                        onAlternar={(dia) =>
                            set({
                                ...modelo,
                                diasSemanaLaborables: alternarDiaSemana(modelo.diasSemanaLaborables, [], dia),
                            })
                        }
                    />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("calendario.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useEffect } from "react";
import { Grupo } from "../diseño.ts";
import { grupoVacio, metaGrupo } from "../dominio.ts";
import { patchGrupo } from "../infraestructura.ts";
import { EditorAvatar } from "../../avatar/EditorAvatar.tsx";
import { ReglasGrupo } from "./ReglasGrupo.tsx";
import "./DetalleGrupo.css";
import { useTAuth } from "#/auth/i18n/index.ts";

export const DetalleGrupo = ({
    grupoSeleccionado,
    publicar = async () => {},
}: {
    grupoSeleccionado: Grupo | null;
    publicar?: EmitirEvento;
}) => {
    const t = useTAuth();
    const grupoBase = grupoSeleccionado ?? grupoVacio;
    const { modelo, modificado, uiProps, valido, init } = useModelo(metaGrupo, grupoBase);

    useEffect(() => {
        init(grupoBase);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [grupoSeleccionado?.id]);

    const guardar = async () => {
        if (!grupoSeleccionado) return;
        await patchGrupo(grupoSeleccionado.id, { nombre: modelo.nombre });
        const grupoActualizado: Grupo = { ...grupoSeleccionado, nombre: modelo.nombre };
        publicar("grupo_actualizado", grupoActualizado);
    };

    if (!grupoSeleccionado) return null;

    return (
        <div className="DetalleGrupo">
            <div className="DetalleGrupo-cabecera">
                <quimera-formulario>
                    <QInput label={t("grupos.nombre")} {...uiProps("nombre")} />
                </quimera-formulario>
                {modificado && (
                    <div className="botones maestro-botones">
                        <QBoton onClick={guardar} deshabilitado={!valido}>
                            {t("grupos.guardar")}
                        </QBoton>
                        <QBoton
                            variante="texto"
                            onClick={() => init(grupoBase)}
                        >
                            {t("grupos.cancelar")}
                        </QBoton>
                    </div>
                )}
            </div>
            <section className="DetalleGrupo-avatar">
                <h3>{t("avatar.titulo")}</h3>
                <EditorAvatar
                    tipo="grupo"
                    id={grupoSeleccionado.id}
                    nombre={grupoSeleccionado.nombre || grupoSeleccionado.id}
                />
            </section>
            <ReglasGrupo grupoSeleccionado={grupoSeleccionado} />
        </div>
    );
};

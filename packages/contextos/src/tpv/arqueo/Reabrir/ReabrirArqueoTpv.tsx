import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { ContextoError } from "@olula/lib/contexto.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useCallback, useContext } from "react";
import { ArqueoTpv } from "../diseño.ts";
import { patchReabrirArqueo } from "../infraestructura.ts";
import { useTTpv } from "#/tpv/i18n/index.ts";

export const ReabrirArqueoTpv = ({
    arqueo,
    publicar,
}: {
    arqueo: ArqueoTpv,
    publicar: EmitirEvento;
}) => {
    const t = useTTpv();

    const { intentar } = useContext(ContextoError);

     const aceptar = useCallback(
        async () => {
            await intentar(() => patchReabrirArqueo(arqueo.id));
            publicar("reapertura_hecha");
        },
        [arqueo, intentar, publicar]
    );

    return (
        <QModalConfirmacion
            nombre="confirmarReabrirArqueo"
            abierto={true}
            titulo={t("arqueo.reabrirArqueo")}
            mensaje={t("arqueo.confirmarReabrirArqueo")}
            onCerrar={() => publicar("reapertura_cancelada")}
            onAceptar={aceptar}
        />
    );
};

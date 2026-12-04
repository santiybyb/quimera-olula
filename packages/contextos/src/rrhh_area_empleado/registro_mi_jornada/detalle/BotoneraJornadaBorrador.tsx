import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EstadoBorradorJornada } from "../diseño.ts";
import "./BotoneraJornadaBorrador.css";
import { useTRrhh } from "#/rrhh_comun/i18n/index.ts";

export const BotoneraJornadaBorrador = ({
    estadoBorrador,
    onPausa,
    onStop,
    onPlay,
}: {
    estadoBorrador: EstadoBorradorJornada;
    onPausa: () => void;
    onStop: () => void;
    onPlay: () => void;
}) => {
    const t = useTRrhh();
    if (estadoBorrador === "ACTIVA") {
        return (
            <div className="BotoneraJornadaBorrador">
                <QBoton advertencia ancho tamaño="grande" onClick={onPausa}>{t("mi_jornada.pausar")}</QBoton>
                <QBoton destructivo ancho tamaño="grande" onClick={onStop}>{t("mi_jornada.terminar")}</QBoton>
            </div>
        );
    }
    if (estadoBorrador === "PAUSADA") {
        return (
            <div className="BotoneraJornadaBorrador">
                <QBoton exito ancho tamaño="grande" onClick={onPlay}>{t("mi_jornada.reanudar")}</QBoton>
            </div>
        );
    }
    return null;
};

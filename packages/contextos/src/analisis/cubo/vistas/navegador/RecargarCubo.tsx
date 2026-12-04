import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { useState } from "react";
import { Cubo } from "../../diseño.ts";
import { ejerciciosDesdeTexto } from "../../dominio.ts";
import { useTAnalisis } from "#/analisis/i18n/index.ts";

type RecargarCuboProps = {
    cubo: Cubo;
    avisoAutomatico: boolean;
    onAceptar: (ejercicios: string[]) => void;
    onCerrar: () => void;
};

export const RecargarCubo = ({ cubo, avisoAutomatico, onAceptar, onCerrar }: RecargarCuboProps) => {
    const t = useTAnalisis();
    const [texto, setTexto] = useState(String(new Date().getFullYear()));
    const ejercicios = ejerciciosDesdeTexto(texto);

    return (
        <QModal nombre="recargar-cubo" titulo={t("cubo.recargarCubo", { cubo: cubo.descripcion })} abierto onCerrar={onCerrar}>
            <div className="analisis-recarga">
                <QInput
                    label={t("cubo.ejercicios")}
                    nombre="ejercicios"
                    valor={texto}
                    onChange={setTexto}
                    placeholder="2025, 2026"
                    autoFocus
                />
                <p className="analisis-carga">
                    {avisoAutomatico
                        ? t("cubo.recargaAvisoAutomatico")
                        : t("cubo.recargaAvisoManual")}
                </p>
                <div className="analisis-filtro-botones">
                    <QBoton variante="texto" onClick={onCerrar}>
                        {t("cubo.cancelar")}
                    </QBoton>
                    <QBoton deshabilitado={ejercicios.length === 0} onClick={() => onAceptar(ejercicios)}>
                        {t("cubo.recargar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

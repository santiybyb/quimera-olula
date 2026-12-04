import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { Modelo347, ResultadoCalculoModelo347 } from "../diseño.ts";
import { calcularModelo347 } from "../infraestructura.ts";
import { useTContabilidad } from "../../i18n/index.ts";

/** Confirma el cálculo: sustituye todos los registros, también los cambiados a mano. */
export const CalcularModelo347 = ({
    modelo,
    publicar,
    onCalculado,
}: {
    modelo: Modelo347;
    publicar: EmitirEvento;
    onCalculado: (resultado: ResultadoCalculoModelo347) => void;
}) => {
    const t = useTContabilidad();
    const calcular_ = useCallback(async () => {
        const resultado = await calcularModelo347(modelo.id);
        onCalculado(resultado);
        await publicar("modelo_347_calculado");
    }, [modelo.id, onCalculado, publicar]);

    const cancelar_ = useCallback(() => publicar("calculo_cancelado"), [publicar]);
    const [calcular, cancelar] = useForm(calcular_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="calcularModelo347"
            abierto={true}
            titulo={t("modelo_347.calcularRegistros")}
            mensaje={t("modelo_347.confirmaCalcular", { origen: modelo.origen })}
            onCerrar={cancelar}
            onAceptar={calcular}
        />
    );
};

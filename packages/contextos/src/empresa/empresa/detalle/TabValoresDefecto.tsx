import { Almacen } from "#/almacen/comun/componentes/Almacen.tsx";
import { Divisa } from "#/comun/componentes/divisa.tsx";
import { FormaPago } from "#/comun/componentes/formapago.tsx";
import { SelectorCalendario } from "#/empresa/comun/componentes/SelectorCalendario.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import "./TabValoresDefecto.css";
import { useTEmpresa } from "#/empresa/i18n/index.ts";

interface TabValoresDefectoProps {
    form: FormModelo;
}

export const TabValoresDefecto = ({ form }: TabValoresDefectoProps) => {

    const t = useTEmpresa();
    const { uiProps } = form;

    return (
        <div className="TabValoresDefecto">
            <quimera-formulario>
                <Divisa {...uiProps("divisaId")} nombre="empresa/divisa_id" />
                <FormaPago {...uiProps("formaPagoId")} nombre="empresa/forma_pago_id" />
                <Almacen {...uiProps("almacenId")} nombre="empresa/almacen_id" />
                <SelectorCalendario
                    label={t("empresa.calendarioPorDefecto")}
                    {...uiProps("calendarioId")}
                    nombre="empresa/calendario_id"
                />
                <QInput
                    label={t("empresa.serieFacturacion")}
                    {...uiProps("serieId")}
                    nombre="empresa/serie_id"
                />
            </quimera-formulario>
        </div>
    );
};

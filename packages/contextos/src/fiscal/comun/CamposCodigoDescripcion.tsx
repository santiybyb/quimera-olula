import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { UiProps } from "./maestro/diseño.ts";
import { useTFiscal } from "#/fiscal/i18n/index.ts";

export const CamposCodigoDescripcion = ({ uiProps }: { uiProps: UiProps }) => {
    const t = useTFiscal();
    return <QInput label={t("comun.descripcion")} {...uiProps("descripcion")} />;
};

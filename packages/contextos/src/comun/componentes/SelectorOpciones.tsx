import { QSelect, QSelectProps } from "@olula/componentes/atomos/qselect.tsx";
import { FactoryCtx } from "@olula/lib/factory_ctx.tsx";
import { ReactNode, useContext } from "react";

type ComponenteSelector = (props: QSelectProps) => ReactNode;

/**
 * Desplegable de los selectores de maestros (divisa, forma de pago, grupos de IVA…). Por
 * defecto es un QSelect; una app puede poner otro control con las mismas props en el slot
 * `Comun.selector_opciones` de su factory (p. ej. El Ganso: autocompletar y "Ver todos").
 */
export const SelectorOpciones = (props: QSelectProps) => {
  const { app } = useContext(FactoryCtx);
  const Propio = app.Comun?.selector_opciones as ComponenteSelector | undefined;
  return Propio ? <Propio {...props} /> : <QSelect {...props} />;
};

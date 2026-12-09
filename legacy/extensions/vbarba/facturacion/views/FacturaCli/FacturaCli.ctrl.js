import { applyBunch, shortcutsBunch, shortcutsState } from "quimera/lib";

import { documentoBorradoBunch } from "../../comps";
import data from "./FacturaCli.ctrl.yaml";

export const state = parent => ({
  ...parent,
  ...shortcutsState(data.shortcuts),
  ...data.state,
  logic: {
    ...parent.logic,
    facturaEditable: factura => factura.editable && !factura.impreso,
  },
});

export const bunch = parent => {
  const parentConShortCuts = {
    ...parent,
    ...shortcutsBunch(data.shortcuts),
  };

  return {
    ...parentConShortCuts,
    ...applyBunch(data.bunch, parentConShortCuts),
    ...documentoBorradoBunch(parentConShortCuts, "factura", "Factura", true),
  };
};

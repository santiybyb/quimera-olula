import { Grid, Icon, QSection } from "@quimera/comps";
import { CircularProgress } from "@quimera/thirdparty";
import { DirCliente } from "@quimera-extension/base-ventas";
import Quimera, { getSchemas, PropValidation, useStateValue, util } from "quimera";
import { useEffect } from "react";

import { Cliente, useDirClientePorDefecto } from "../../comps";

function PresupuestoCliNuevo({ callbackGuardado, useStyles, ...props }) {
  const [{ presupuesto, savingPresupuesto }, dispatch] = useStateValue();
  const schema = getSchemas().presupuestoCliNuevo;

  useEffect(() => {
    dispatch({
      type: "onInit",
      payload: {
        callbackPresupuestoChanged: callbackGuardado,
        ...props,
      },
    });
  }, [callbackGuardado]);

  useEffect(() => {
    util.publishEvent(presupuesto.event, callbackGuardado);
  }, [presupuesto.event.serial]);

  console.log("mimensaje_presupuesto", savingPresupuesto);

  useDirClientePorDefecto(presupuesto.buffer.codCliente, "onPresupuestoBufferChanged");

  return (
    <Quimera.Template id="PresupuestoCliNuevo">
      <QSection
        actionPrefix="nuevoPresupuesto"
        alwaysActive
        dynamicComp={() => (
          <Grid container direction="column" spacing={2}>
            <Grid size={12}>
              <Cliente
                id="presupuesto.buffer/codCliente"
                label={`Cliente ${presupuesto.buffer.codCliente ?? ""}`}
                fullWidth
                async
                autoFocus
              />
            </Grid>
            <Grid size={12}>
              <DirCliente
                id="presupuesto.buffer/codDir"
                codCliente={presupuesto.buffer.codCliente}
                soloDirEnvio={true}
                label="Dirección"
                fullWidth
              />
            </Grid>
          </Grid>
        )}
        saveDisabled={() => !schema.isValid(presupuesto.buffer)}
        save={{
          text: !savingPresupuesto ? "Guardar" : <CircularProgress size={20} />,
          icon: !savingPresupuesto ? <Icon>save_alt</Icon> : <></>,
        }}
      ></QSection>
    </Quimera.Template>
  );
}

export default PresupuestoCliNuevo;

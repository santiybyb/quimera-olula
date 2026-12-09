import { Tab, Tabs } from "@olula/componentes/index.js";
import { puede } from "@olula/lib/dominio.ts";
import { MaestroEstadosLead } from "../estadoLead/maestro/MaestroEstadosLead.tsx";
import { MaestroEstadosOportunidad } from "../estadoOportunidadVenta/maestro/MaestroEstadosOportunidad.tsx";
import { MaestroFuentesLead } from "../fuenteLead/maestro/MaestroFuentesLead.tsx";
import { tCrm } from "../i18n/index.ts";

export const OtrosCrm = () => {
  return (
    <Tabs>
      {puede("crm.estado_oportunidad_venta.leer") && (
        <Tab label={tCrm("otros.estadosOportunidad")}>
          <MaestroEstadosOportunidad />
        </Tab>
      )}
      {puede("crm.estado_lead.leer") && (
        <Tab label={tCrm("otros.estadosLead")}>
          <MaestroEstadosLead />
        </Tab>
      )}
      {puede("crm.fuente_lead.leer") && (
        <Tab label={tCrm("otros.fuentesLead")}>
          <MaestroFuentesLead />
        </Tab>
      )}
    </Tabs>
  );
};

import { ApiAgenda } from "#/comun/agenda/infraestructura.ts";
import { useMemo, useState } from "react";
import { apiAgendaCliente } from "../infraestructura.ts";
import { TabCrmContactos } from "./crm_contactos/TabCrmContactos.tsx";
import { RemitentesCliente } from "./remitentes/RemitentesCliente.tsx";

/**
 * Pestaña «Agenda» del cliente: sus contactos y a cuáles se envía cada tipo de documento.
 * Al cambiar la agenda se releen los remitentes (quitar un contacto lo quita también de ellos).
 */
export const TabAgenda = ({ clienteId }: { clienteId: string }) => {
  const [version, setVersion] = useState(0);

  const api = useMemo<ApiAgenda>(() => {
    const avisando = <A extends unknown[]>(fn: (...args: A) => Promise<unknown>) =>
      async (...args: A) => {
        const resultado = await fn(...args);
        setVersion((v) => v + 1);
        return resultado;
      };
    return {
      ...apiAgendaCliente,
      crear: avisando(apiAgendaCliente.crear) as ApiAgenda["crear"],
      cambiar: avisando(apiAgendaCliente.cambiar) as ApiAgenda["cambiar"],
      borrar: avisando(apiAgendaCliente.borrar) as ApiAgenda["borrar"],
      vincular: avisando(apiAgendaCliente.vincular) as ApiAgenda["vincular"],
      desvincular: avisando(apiAgendaCliente.desvincular) as ApiAgenda["desvincular"],
    };
  }, []);

  return (
    <div className="detalle-cliente-tab-contenido">
      <TabCrmContactos entidadId={clienteId} api={api} />
      <RemitentesCliente clienteId={clienteId} version={version} />
    </div>
  );
};

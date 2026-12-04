import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { useEffect, useState } from "react";
import { useTVentas } from "../../../i18n/index.ts";
import { CrmContacto } from "../../diseño.ts";
import { apiAgendaCliente, establecerRemitentesCliente, getRemitentesCliente } from "../../infraestructura.ts";
import { RemitentesCliente as Remitentes, TipoDocumentoEnvio } from "./diseño.ts";
import { destinatarios, remitentesVacios, textoDestinatarios, tiposDocumentoEnvio } from "./dominio.ts";
import { ElegirRemitentes } from "./ElegirRemitentes.tsx";
import "./RemitentesCliente.css";

/**
 * A qué contactos de la agenda se envía por correo cada tipo de documento del cliente
 * (extensión envio_mail de Eneboo). `version` cambia cuando cambia la agenda, para releer.
 */
export const RemitentesCliente = ({ clienteId, version }: { clienteId: string; version: number }) => {
  const t = useTVentas();
  const [remitentes, setRemitentes] = useState<Remitentes>(remitentesVacios);
  const [agenda, setAgenda] = useState<CrmContacto[]>([]);
  const [eligiendo, setEligiendo] = useState<TipoDocumentoEnvio | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vigente = true;
    Promise.all([getRemitentesCliente(clienteId), apiAgendaCliente.cargar(clienteId)]).then(
      ([leidos, contactos]) => {
        if (!vigente) return;
        setRemitentes(leidos);
        setAgenda(contactos);
      },
    );
    return () => {
      vigente = false;
    };
  }, [clienteId, version]);

  const guardar = async (tipo: TipoDocumentoEnvio, contactos: string[]) => {
    setGuardando(true);
    try {
      await establecerRemitentesCliente(clienteId, tipo, contactos);
      setRemitentes(await getRemitentesCliente(clienteId));
      setEligiendo(null);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="remitentes-cliente">
      <h3>{t("cliente.remitentes.titulo")}</h3>
      <p className="ayuda">{t("cliente.remitentes.ayuda")}</p>
      <dl>
        {tiposDocumentoEnvio.map((tipo) => {
          const texto = textoDestinatarios(
            destinatarios(remitentes, tipo, agenda),
            t("cliente.remitentes.sinEmail"),
          );
          return (
            <div key={tipo} className="remitentes-cliente-tipo">
              <dt>{t(`cliente.remitentes.${tipo}`)}</dt>
              <dd className={texto ? "" : "vacio"}>{texto || t("cliente.remitentes.sinContactos")}</dd>
              <QBoton tamaño="pequeño" variante="borde" onClick={() => setEligiendo(tipo)}>
                {t("cliente.remitentes.elegir")}
              </QBoton>
            </div>
          );
        })}
      </dl>

      <QModal
        nombre="elegirRemitentesCliente"
        abierto={eligiendo !== null}
        onCerrar={() => setEligiendo(null)}
        titulo={eligiendo ? t("cliente.remitentes.elegirTitulo", { tipo: t(`cliente.remitentes.${eligiendo}`) }) : ""}
      >
        {eligiendo && (
          <ElegirRemitentes
            agenda={agenda}
            seleccionados={remitentes[eligiendo]}
            guardando={guardando}
            onGuardar={(contactos) => guardar(eligiendo, contactos)}
            onCancelar={() => setEligiendo(null)}
          />
        )}
      </QModal>
    </section>
  );
};

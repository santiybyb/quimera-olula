import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { useState } from "react";
import { useTVentas } from "../../../i18n/index.ts";
import { CrmContacto } from "../../diseño.ts";
import { alternarContacto } from "./dominio.ts";

/** Casillas con los contactos de la agenda: los marcados reciben el tipo de documento. */
export const ElegirRemitentes = ({
  agenda,
  seleccionados,
  guardando,
  onGuardar,
  onCancelar,
}: {
  agenda: CrmContacto[];
  seleccionados: string[];
  guardando: boolean;
  onGuardar: (contactos: string[]) => void;
  onCancelar: () => void;
}) => {
  const t = useTVentas();
  const [seleccion, setSeleccion] = useState(seleccionados);

  return (
    <div className="elegir-remitentes">
      {agenda.length === 0 ? (
        <p>{t("cliente.remitentes.agendaVacia")}</p>
      ) : (
        agenda.map((contacto) => (
          <QCheckbox
            key={contacto.id}
            nombre={`remitente_${contacto.id}`}
            label={`${contacto.nombre} - ${contacto.email || t("cliente.remitentes.sinEmail")}`}
            valor={seleccion.includes(contacto.id)}
            onChange={() => setSeleccion((actual) => alternarContacto(actual, contacto.id))}
          />
        ))
      )}
      <div className="botones">
        <QBoton onClick={() => onGuardar(seleccion)} deshabilitado={guardando}>
          {t("cliente.botones.guardar")}
        </QBoton>
        <QBoton tipo="reset" variante="texto" onClick={onCancelar}>
          {t("cliente.botones.cancelar")}
        </QBoton>
      </div>
    </div>
  );
};

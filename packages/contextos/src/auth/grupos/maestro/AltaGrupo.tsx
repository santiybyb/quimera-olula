import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { grupoVacio, metaNuevoGrupo } from "../dominio.ts";
import "./AltaGrupo.css";
import { useTAuth } from "#/auth/i18n/index.ts";

export const AltaGrupo = ({
  emitir = async () => {},
}: {
  emitir?: EmitirEvento;
}) => {
  const t = useTAuth();
  const nuevoGrupo = useModelo(metaNuevoGrupo, grupoVacio);

  const guardar = async () => {
    try {
      await emitir("alta_de_grupo_confirmada", nuevoGrupo.modelo);
    } catch {
      // El aviso (p. ej. «Ya existe un grupo…») lo muestra la propia llamada; el
      // formulario sigue abierto para corregir el identificador.
    }
  };

  return (
    <div className="AltaGrupo">
      <h2>{t("grupos.nuevoGrupo")}</h2>
      <quimera-formulario>
        <QInput label={t("grupos.identificador")} {...nuevoGrupo.uiProps("id")} />
        <QInput label={t("grupos.nombre")} {...nuevoGrupo.uiProps("nombre")} />
      </quimera-formulario>
      <div className="botones">
        <QBoton onClick={guardar} deshabilitado={!nuevoGrupo.valido}>
          {t("grupos.guardar")}
        </QBoton>
        <QBoton onClick={() => emitir("ALTA_CANCELADA")} variante="texto">
          {t("grupos.cancelar")}
        </QBoton>
      </div>
    </div>
  );
};

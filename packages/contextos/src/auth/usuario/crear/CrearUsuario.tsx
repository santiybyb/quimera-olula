import { QBoton, QInput } from "@olula/componentes/index.ts";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext } from "react";
import { EmpresasUsuario } from "../../comun/componentes/empresas_usuario.tsx";
import { Grupo } from "../../comun/componentes/grupo.tsx";
import { Usuario } from "../diseño.ts";
import { metaNuevoUsuario, nuevoUsuarioVacio } from "../dominio.ts";
import { getUsuario, postUsuario } from "../infraestructura.ts";
import "./CrearUsuario.css";
import { useTAuth } from "#/auth/i18n/index.ts";

export const CrearUsuario = ({
  activo = false,
  publicar = async () => {},
}: {
  activo: boolean;
  publicar?: EmitirEvento;
}) => {
  const t = useTAuth();
  const { intentar } = useContext(ContextoError);
  const usuario = useModelo(metaNuevoUsuario, nuevoUsuarioVacio);

  const crear = async () => {
    const id = await intentar(() =>
      postUsuario(usuario.modelo as Partial<Usuario>)
    );
    const usuarioCreado = await getUsuario(id);
    publicar("usuario_creado", usuarioCreado);
    usuario.init();
  };

  const cancelar = () => {
    usuario.init();
    publicar("creacion_de_usuario_cancelada");
  };

  return (
    <QModal nombre="crearUsuario" abierto={activo} onCerrar={cancelar}>
      <div className="CrearUsuario">
        <h2>{t("usuario.nuevoUsuario")}</h2>
        <quimera-formulario>
          <QInput label={t("usuario.identificador")} {...usuario.uiProps("id")} />
          <QInput label={t("usuario.nombre")} {...usuario.uiProps("nombre")} />
          <QInput label={t("usuario.email")} {...usuario.uiProps("email")} />
          <Grupo {...usuario.uiProps("grupo_id")} />
          <EmpresasUsuario {...usuario.uiProps("empresas")} />
        </quimera-formulario>
        <div className="botones">
          <QBoton onClick={crear} deshabilitado={!usuario.valido}>
            {t("usuario.guardar")}
          </QBoton>
          <QBoton onClick={cancelar} variante="texto">
            {t("usuario.cancelar")}
          </QBoton>
        </div>
      </div>
    </QModal>
  );
};

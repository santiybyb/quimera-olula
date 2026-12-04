import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { FactoryCtx } from "@olula/lib/factory_ctx.js";
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import { BotonLoginPasskey } from "../../passkey/vistas/BotonLoginPasskey.tsx";
import { EnlaceMagicoPasskey } from "../../passkey/vistas/EnlaceMagicoPasskey.tsx";
import { login, mensajeErrorLogin } from "../dominio.ts";
import { permisosGrupo, whoAmI, whoAmIStorage } from "../infraestructura.ts";
import estilos from "./Login.module.css";
import { OlvideMiContrasena } from "./OlvideMiContrasena.tsx";
import { useTAuth } from "#/auth/i18n/index.ts";

type TipoFormato = "email" | "texto";

export const Login = () => {
  const t = useTAuth();
  const navigate = useNavigate();

  const [mostrarContraseña, setMostrarContraseña] = useState(false);
  const [id, setId] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setCargando(true);
    return login(id, contraseña)
      .then(() =>
        whoAmI().then((datosWhoAmI) => {
          whoAmIStorage.actualizar(datosWhoAmI);
          permisosGrupo.actualizar(datosWhoAmI.permisos);
        })
      )
      .then(() => navigate("/"))
      .catch((e) => setError(mensajeErrorLogin(e)))
      .finally(() => setCargando(false));
  };

  const { app } = useContext(FactoryCtx);
  if (!app.Auth) {
    return null;
  }
  // El formato de login se define en la factory de cada proyecto, y puede ser "email" o "texto". Esto permite adaptar el formulario de login a las necesidades de cada proyecto sin modificar el componente Login.

  const enlaceRegistro = app.Auth.enlace_registro as
    | { pregunta?: string; texto: string; url: string }
    | undefined;

  const label_login = app.Auth.formato_login === "email" ? t("login.email") : t("login.usuario");

  return (
    <section className={estilos.login}>
      <div className="title">
        <h1>{t("login.iniciarSesion")}</h1>
      </div>
      <div className={estilos.loginForm}>
        <quimera-formulario>
          <QInput
            label={label_login}
            nombre="id"
            tipo={app.Auth.formato_login as TipoFormato}
            valor={id}
            onChange={(v) => {
              setId(v);
              setError(null);
            }}
            autocompletar='on'
          />
          <QInput
            label={t("login.contrasena")}
            nombre="contraseña"
            tipo={mostrarContraseña ? "texto" : "contraseña"}
            valor={contraseña}
            onChange={(v) => {
              setContraseña(v);
              setError(null);
            }}
          />
          <div>
            <QCheckbox
              label={t("login.mostrarContrasena")}
              nombre=""
              valor={mostrarContraseña}
              onChange={(valor) => setMostrarContraseña(valor === "true")}
              opcional={true}
            />
          </div>
          <div>
            <QBoton tamaño="mediano" ancho onClick={handleLogin} deshabilitado={cargando}>
              {t("login.iniciarSesion")}
            </QBoton>
          </div>
          {error && (
            <p role="alert" className={estilos.error}>
              {error}
            </p>
          )}
        </quimera-formulario>
        <div style={{ marginTop: "0.0rem" }}>
          <OlvideMiContrasena />
        </div>

        <div style={{ textAlign: "center", margin: "1rem 0", color: "var(--color-texto-secundario, #666)" }}>
          {t("login.oContinuaCon")}
        </div>
        <BotonLoginPasskey />
        <div style={{ marginTop: "1rem" }}>
          <EnlaceMagicoPasskey />
        </div>
        {enlaceRegistro && (
          <p style={{ marginTop: "1rem", textAlign: "center" }}>
            {enlaceRegistro.pregunta ? `${enlaceRegistro.pregunta} ` : ""}
            <Link to={enlaceRegistro.url}>{enlaceRegistro.texto}</Link>
          </p>
        )}
      </div>
    </section>
  );
};

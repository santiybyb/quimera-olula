import { BotonRegistrarPasskey } from "../../passkey/vistas/BotonRegistrarPasskey.tsx";
import { useTAuth } from "#/auth/i18n/index.ts";

export const Perfil = () => {
  const t = useTAuth();
  return (
    <div style={{ padding: "2rem" }}>
      <h2>{t("usuario.perfilDeUsuario")}</h2>
      <section style={{ marginTop: "2rem" }}>
        <h3>{t("usuario.passkeys")}</h3>
        <p style={{ marginBottom: "1rem", color: "var(--color-texto-secundario, #666)" }}>
          {t("usuario.registraUnaPasskey")}
        </p>
        <BotonRegistrarPasskey />
      </section>
    </div>
  );
};

export default Perfil;

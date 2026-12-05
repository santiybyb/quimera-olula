import { PantallaConfig } from "#/comun/componentes/pantalla_config/PantallaConfig.tsx";
import { useConfig } from "#/comun/componentes/pantalla_config/useConfig.ts";
import { EnviarCorreo } from "#/comun/correo/enviar/EnviarCorreo.tsx";
import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useState } from "react";
import { useTAuth } from "../../i18n/index.ts";
import { EnvioMail, MiCuenta as MiCuentaModelo } from "../diseño.ts";
import {
    idiomaDesde,
    marcadorPassword,
    opcionesIdioma,
    opcionesProtocolo,
    opcionesTipoAutenticacion,
    protocoloDesde,
    soloDigitosPuerto,
    tipoAutenticacionDesde,
} from "../dominio.ts";
import { getMiCuenta, guardarMiCuenta } from "../infraestructura.ts";
import { EditorAvatar } from "../../avatar/EditorAvatar.tsx";
import "./MiCuenta.css";

/**
 * Mi cuenta: los datos del usuario autenticado, en dos pestañas. "General":
 * nombre y email (solo se ven) y el idioma. "Envío mail": su servidor SMTP y su
 * firma, con los que se mandan sus correos. Todo se guarda con el único botón
 * Guardar, como las pantallas de configuración; al guardar, la interfaz cambia
 * al idioma elegido sin recargar.
 */
export const MiCuenta = () => {
    const t = useTAuth();
    const { config: cuenta, cambiar, cambiada, guardando, guardar } = useConfig(getMiCuenta, guardarMiCuenta);

    if (!cuenta) return null;

    const cambiarEnvioMail = <K extends keyof EnvioMail>(campo: K, valor: EnvioMail[K]) =>
        cambiar("envioMail", { ...cuenta.envioMail, [campo]: valor });

    return (
        <PantallaConfig
            titulo={t("miCuenta.titulo")}
            descripcion={t("miCuenta.descripcion")}
            onGuardar={guardar}
            cambiada={cambiada}
            guardando={guardando}
        >
            <div className="MiCuenta">
                <Tabs children={[
                    <Tab label={t("miCuenta.general")} key="tab-general" children={
                        <TabGeneral cuenta={cuenta} onIdioma={(idioma) => cambiar("idioma", idioma)} />
                    } />,
                    <Tab label={t("miCuenta.envioMail.titulo")} key="tab-envio-mail" children={
                        <TabEnvioMail cuenta={cuenta} cambiada={cambiada} onCambio={cambiarEnvioMail} />
                    } />,
                ]} />
            </div>
        </PantallaConfig>
    );
};

const TabGeneral = ({ cuenta, onIdioma }: {
    cuenta: MiCuentaModelo;
    onIdioma: (idioma: MiCuentaModelo["idioma"]) => void;
}) => {
    const t = useTAuth();
    return (
        <div className="tab-mi-cuenta">
            <section className="grupo-config">
                <h3>{t("miCuenta.datos")}</h3>
                <QInput label={t("miCuenta.nombre")} nombre="nombre" valor={cuenta.nombre} deshabilitado />
                <QInput label={t("miCuenta.email")} nombre="email" valor={cuenta.email ?? ""} deshabilitado />
            </section>
            <section className="grupo-config">
                <h3>{t("avatar.titulo")}</h3>
                <EditorAvatar tipo="usuario" id={cuenta.id} nombre={cuenta.nombre || cuenta.id} />
            </section>
            <section className="grupo-config">
                <h3>{t("miCuenta.preferencias")}</h3>
                <QSelect
                    label={t("miCuenta.idioma")}
                    nombre="idioma"
                    opciones={opcionesIdioma()}
                    valor={cuenta.idioma}
                    onChange={(opcion) => opcion && onIdioma(idiomaDesde(opcion.valor))}
                />
            </section>
        </div>
    );
};

const TabEnvioMail = ({ cuenta, cambiada, onCambio }: {
    cuenta: MiCuentaModelo;
    cambiada: boolean;
    onCambio: <K extends keyof EnvioMail>(campo: K, valor: EnvioMail[K]) => void;
}) => {
    const t = useTAuth();
    const [probando, setProbando] = useState(false);
    const envio = cuenta.envioMail;

    return (
        <div className="tab-mi-cuenta">
            <section className="grupo-config">
                <h3>{t("miCuenta.envioMail.servidorCorreo")}</h3>
                <p className="descripcion-config">{t("miCuenta.envioMail.descripcion")}</p>
                <div className="campos-envio-mail">
                    {/* El remitente ("De") de los correos: solo se ve, lo cambia un administrador. */}
                    <QInput label={t("miCuenta.email")} nombre="envio_mail_email" valor={cuenta.email ?? ""} deshabilitado />
                    <QInput
                        label={t("miCuenta.envioMail.usuario")}
                        nombre="envio_mail_usuario"
                        valor={envio.usuario}
                        opcional
                        onChange={(valor) => onCambio("usuario", valor)}
                    />
                    <QInput
                        label={t("miCuenta.envioMail.password")}
                        nombre="envio_mail_password"
                        tipo="contraseña"
                        valor={envio.password}
                        placeholder={marcadorPassword(envio)}
                        opcional
                        onChange={(valor) => onCambio("password", valor)}
                    />
                    <QInput
                        label={t("miCuenta.envioMail.servidor")}
                        nombre="envio_mail_servidor"
                        valor={envio.servidor}
                        opcional
                        onChange={(valor) => onCambio("servidor", valor)}
                    />
                    <QInput
                        label={t("miCuenta.envioMail.puerto")}
                        nombre="envio_mail_puerto"
                        valor={envio.puerto}
                        maxLength={4}
                        opcional
                        onChange={(valor) => onCambio("puerto", soloDigitosPuerto(valor))}
                    />
                    <QSelect
                        label={t("miCuenta.envioMail.protocolo")}
                        nombre="envio_mail_protocolo"
                        opciones={opcionesProtocolo()}
                        valor={envio.protocolo ?? ""}
                        opcional
                        onChange={(opcion) => onCambio("protocolo", protocoloDesde(opcion?.valor))}
                    />
                    <QSelect
                        label={t("miCuenta.envioMail.tipoAutenticacion")}
                        nombre="envio_mail_tipo_autenticacion"
                        opciones={opcionesTipoAutenticacion()}
                        valor={envio.tipoAutenticacion ?? ""}
                        opcional
                        onChange={(opcion) => onCambio("tipoAutenticacion", tipoAutenticacionDesde(opcion?.valor))}
                    />
                </div>
                <QTextArea
                    label={t("miCuenta.envioMail.firma")}
                    nombre="envio_mail_firma"
                    valor={envio.firma}
                    placeholder={t("miCuenta.envioMail.firmaAyuda")}
                    rows={5}
                    opcional
                    onChange={(valor) => onCambio("firma", valor)}
                />
            </section>

            <div className="probar-envio-mail">
                {cambiada && (
                    <QAviso variante="info">{t("miCuenta.envioMail.guardaAntesDeProbar")}</QAviso>
                )}
                <QBoton variante="borde" deshabilitado={cambiada} onClick={() => setProbando(true)}>
                    {t("miCuenta.envioMail.probar")}
                </QBoton>
            </div>

            {probando && (
                <EnviarCorreo
                    inicial={{
                        para: cuenta.email ?? "",
                        asunto: t("miCuenta.envioMail.asuntoPrueba"),
                        cuerpo: t("miCuenta.envioMail.cuerpoPrueba"),
                    }}
                    onCerrar={() => setProbando(false)}
                />
            )}
        </div>
    );
};

export default MiCuenta;

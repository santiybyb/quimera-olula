import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Usuario } from "#/comun/componentes/usuario.tsx";
import { AgenteTpv } from "#/tpv/comun/componentes/AgenteTpv.tsx";
import { PuntoVentaTpv } from "#/tpv/comun/componentes/PuntoVentaTpv.tsx";
import { SelectorWebsite } from "../../comun/componentes/SelectorWebsite.tsx";
import { useWebsiteActivo } from "../../comun/website_store.ts";
import { MaestroConDetalleFormaEnvio } from "../../forma_envio/maestro/MaestroConDetalleFormaEnvio.tsx";
import { MaestroConDetalleFormaPago } from "../../forma_pago/maestro/MaestroConDetalleFormaPago.tsx";
import { FormularioStoreView } from "../detalle/FormularioStoreView.tsx";
import { WebsiteConfiguracion } from "../diseño.ts";
import {
    cambiosDeEdicion,
    edicionDeWebsite,
    metaEdicionConfiguracion,
} from "../dominio.ts";
import { getWebsiteConfiguracion, patchWebsiteConfiguracion } from "../infraestructura.ts";
import "./ConfiguracionTiendaAdmin.css";

const FormularioWebsite = ({
    website,
    onGuardado,
}: {
    website: WebsiteConfiguracion;
    onGuardado: () => Promise<void>;
}) => {
    const { intentar } = useContext(ContextoError);
    const inicial = useMemo(() => edicionDeWebsite(website), [website]);
    const { modelo, uiProps, modificado } = useModelo(metaEdicionConfiguracion, inicial);

    const guardar = async () => {
        const ok = await intentar(() => patchWebsiteConfiguracion(website.id, cambiosDeEdicion(modelo)))
            .then(() => true)
            .catch(() => false);
        if (ok) await onGuardado();
    };

    return (
        <div className="ConfiguracionTiendaAdmin-general">
            <section className="ConfiguracionTiendaAdmin-grupo">
                <h3>Datos de la tienda</h3>
                <quimera-formulario>
                    <QInput label="Código" nombre="codigo" valor={website.codigo} soloLectura />
                    <QInput label="Nombre" nombre="nombre" valor={website.nombre} soloLectura />
                </quimera-formulario>
            </section>
            <section className="ConfiguracionTiendaAdmin-grupo">
                <h3>Ventas en tienda (TPV)</h3>
                <p className="ConfiguracionTiendaAdmin-ayuda">
                    Punto de venta y agente de las ventas de TPV que se crean con los pedidos pagados en tienda.
                </p>
                <quimera-formulario>
                    <PuntoVentaTpv {...uiProps("tpvPuntoVentaId")} />
                    <AgenteTpv {...uiProps("tpvAgenteId")} />
                </quimera-formulario>
            </section>
            <section className="ConfiguracionTiendaAdmin-grupo">
                <h3>Notificaciones</h3>
                <p className="ConfiguracionTiendaAdmin-ayuda">Usuario que recibe los avisos de la tienda.</p>
                <quimera-formulario>
                    <Usuario {...uiProps("usuarioNotificacionesId", "nombreUsuarioNotificaciones")} />
                </quimera-formulario>
            </section>
            <div className="ConfiguracionTiendaAdmin-botones">
                <QBoton onClick={guardar} deshabilitado={!modificado}>
                    Guardar
                </QBoton>
            </div>
        </div>
    );
};

const StoreViews = ({
    website,
    onGuardado,
}: {
    website: WebsiteConfiguracion;
    onGuardado: () => Promise<void>;
}) => (
    <div className="ConfiguracionTiendaAdmin-general">
        {website.storeViews.map((storeView) => (
            <FormularioStoreView
                key={storeView.id}
                websiteId={website.id}
                storeView={storeView}
                onGuardado={onGuardado}
            />
        ))}
    </div>
);

export const ConfiguracionTiendaAdmin = () => {
    const websiteId = useWebsiteActivo();
    const { intentar } = useContext(ContextoError);
    const [website, setWebsite] = useState<WebsiteConfiguracion | null>(null);

    const cargar = useCallback(async () => {
        if (websiteId === null) return setWebsite(null);
        const leido = await intentar(() => getWebsiteConfiguracion(websiteId)).catch(() => null);
        setWebsite(leido);
    }, [websiteId, intentar]);

    useEffect(() => {
        void cargar();
    }, [cargar]);

    return (
        <div className="ConfiguracionTiendaAdmin">
            <header className="ConfiguracionTiendaAdmin-cabecera">
                <h2>Configuración de la tienda</h2>
                <SelectorWebsite />
            </header>
            <Tabs
                children={[
                    <Tab
                        key="tab-general"
                        label="General"
                        children={website && <FormularioWebsite key={website.id} website={website} onGuardado={cargar} />}
                    />,
                    <Tab
                        key="tab-tiendas"
                        label="Tiendas"
                        children={website && <StoreViews key={website.id} website={website} onGuardado={cargar} />}
                    />,
                    <Tab key="tab-formas-pago" label="Formas de pago" children={<MaestroConDetalleFormaPago embebido />} />,
                    <Tab key="tab-formas-envio" label="Formas de envío" children={<MaestroConDetalleFormaEnvio embebido />} />,
                ]}
            />
        </div>
    );
};

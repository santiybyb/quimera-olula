import { PantallaConfig } from "#/comun/componentes/pantalla_config/PantallaConfig.tsx";
import { useConfig } from "#/comun/componentes/pantalla_config/useConfig.ts";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { ConfigProduccion as Config } from "../diseño.ts";
import { getConfigProduccion, patchConfigProduccion } from "../infraestructura.ts";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const opciones: { campo: keyof Config; nombre: string; label: string }[][] = [
    [
        { campo: "pedidoCompleto", nombre: "pedido_completo", get label() { return tProduccion("config.pedidoCompleto"); } },
    ],
    [
        { campo: "usarTramos", nombre: "usar_tramos", get label() { return tProduccion("config.usarTramos"); } },
        { campo: "mostrarFormulario", nombre: "mostrar_formulario", get label() { return tProduccion("config.mostrarFormulario"); } },
        { campo: "controlTiempo", nombre: "control_tiempo", get label() { return tProduccion("config.controlTiempo"); } },
    ],
];

/**
 * Producción > Configuración (`prodppal_general` y `pr_config`). Se guarda con el botón, como
 * las demás pantallas de configuración (los checkboxes llegan como "true"/"false").
 */
export const ConfigProduccion = () => {
    const t = useTProduccion();
    const { config, cambiar, cambiada, guardando, guardar } = useConfig(getConfigProduccion, patchConfigProduccion);

    if (!config) return null;

    const grupo = (titulo: string, campos: (typeof opciones)[number]) => (
        <section className="grupo-config">
            <h3>{titulo}</h3>
            {campos.map(({ campo, nombre, label }) => (
                <QCheckbox
                    key={nombre}
                    label={label}
                    nombre={nombre}
                    valor={config[campo]}
                    onChange={(valor) => cambiar(campo, valor === "true")}
                />
            ))}
        </section>
    );

    return (
        <PantallaConfig
            titulo={t("config.titulo")}
            descripcion={t("config.descripcion")}
            onGuardar={guardar}
            cambiada={cambiada}
            guardando={guardando}
        >
            {grupo(t("config.ordenes"), opciones[0])}
            {grupo(t("config.terminal"), opciones[1])}
        </PantallaConfig>
    );
};

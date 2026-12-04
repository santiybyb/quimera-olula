import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useState } from "react";
import { ResumenVista } from "../../../vista/diseño.ts";
import { BotonAccion } from "./BotonAccion.tsx";
import { useTAnalisis } from "#/analisis/i18n/index.ts";

type GestionVistasProps = {
    vistas: ResumenVista[];
    vista: ResumenVista | null;
    emitir: (evento: string, payload?: unknown) => void;
};

const SIN_VISTA = "";
const MAX_NOMBRE = 80;

export const GestionVistas = ({ vistas, vista, emitir }: GestionVistasProps) => {
    const t = useTAnalisis();
    const [pidiendoNombre, setPidiendoNombre] = useState(false);
    const [confirmandoBorrado, setConfirmandoBorrado] = useState(false);
    const [nombre, setNombre] = useState("");
    const nombreLimpio = nombre.trim();

    return (
        <div className="analisis-vistas">
            <QSelect
                label={t("vista.vista")}
                nombre="vista"
                valor={vista?.id ?? SIN_VISTA}
                opciones={[
                    { valor: SIN_VISTA, descripcion: t("vista.sinVista") },
                    ...vistas.map((v) => ({ valor: v.id, descripcion: v.nombre })),
                ]}
                onChange={(opcion) =>
                    opcion?.valor ? emitir("vista_abierta", opcion.valor) : emitir("vista_cerrada")
                }
            />
            <BotonAccion
                icono="guardar"
                texto={t("vista.guardar")}
                soloIcono
                deshabilitado={!vista}
                onClick={() => emitir("vista_guardada")}
            />
            <BotonAccion
                icono="copiar"
                texto={t("vista.guardarComo")}
                soloIcono
                onClick={() => {
                    setNombre(vista ? t("vista.copia", { nombre: vista.nombre }) : "");
                    setPidiendoNombre(true);
                }}
            />
            <BotonAccion
                icono="eliminar"
                texto={t("vista.borrarVista")}
                soloIcono
                destructivo
                deshabilitado={!vista}
                onClick={() => setConfirmandoBorrado(true)}
            />

            {pidiendoNombre && (
                <QModal nombre="guardar-vista" titulo={t("vista.guardarVista")} abierto onCerrar={() => setPidiendoNombre(false)}>
                    <div className="analisis-recarga">
                        <QInput label={t("vista.nombre")} nombre="nombre" valor={nombre} onChange={setNombre} maxLength={MAX_NOMBRE} autoFocus />
                        <div className="analisis-filtro-botones">
                            <QBoton variante="texto" onClick={() => setPidiendoNombre(false)}>
                                {t("vista.cancelar")}
                            </QBoton>
                            <QBoton
                                deshabilitado={nombreLimpio.length === 0}
                                onClick={() => {
                                    setPidiendoNombre(false);
                                    emitir("vista_guardada_como", nombreLimpio);
                                }}
                            >
                                {t("vista.guardar")}
                            </QBoton>
                        </div>
                    </div>
                </QModal>
            )}

            <QModalConfirmacion
                nombre="borrar-vista"
                abierto={confirmandoBorrado}
                titulo={t("vista.borrarVista")}
                mensaje={vista ? t("vista.seguroBorrar", { nombre: vista.nombre }) : ""}
                destructivo
                labelAceptar={t("vista.borrar")}
                onCerrar={() => setConfirmandoBorrado(false)}
                onAceptar={() => {
                    setConfirmandoBorrado(false);
                    emitir("vista_borrada");
                }}
            />
        </div>
    );
};

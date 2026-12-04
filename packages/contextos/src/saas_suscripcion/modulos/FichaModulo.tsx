import { iconoModulo } from "#/saas_comun/iconos.ts";
import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useMemo, useState } from "react";
import { PresupuestoCambio } from "../cambiar_plan/PresupuestoCambio.tsx";
import { usePresupuesto } from "../cambiar_plan/presupuesto.ts";
import { tieneDemo } from "../demo/registro.ts";
import { Catalogo, FichaModuloEmpresa, MiSuscripcion } from "../diseño.ts";
import {
    etiquetaEstadoModulo, objetivoDeSuscripcion, objetivoParaModulo, puedeConfirmarCambio, textoPrecioFicha,
} from "../dominio.ts";
import { DemoEmbebida } from "./DemoEmbebida.tsx";
import "./FichaModulo.css";
import { useTSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

type Vista = "ficha" | "demo" | "contratar";

/**
 * Ficha de un módulo: qué hace, qué trae, cuánto cuesta. Desde aquí se prueba (demo con datos
 * de ejemplo en un iframe aislado) y se contrata (presupuesto del servidor y confirmación,
 * con el mismo flujo que «Cambiar de plan»).
 */
export const FichaModulo = ({
    ficha, mi, catalogo, deshabilitado, publicar, onCerrar,
}: {
    ficha: FichaModuloEmpresa;
    mi: MiSuscripcion;
    catalogo: Catalogo;
    deshabilitado: boolean;
    publicar: EmitirEvento;
    onCerrar: () => void;
}) => {
    const t = useTSuscripcion();
    const [vista, setVista] = useState<Vista>("ficha");
    const [enviando, setEnviando] = useState(false);
    const { modulo, estado } = ficha;
    const periodicidad = mi.suscripcion?.periodicidad ?? "mensual";

    const objetivo = useMemo(() => objetivoParaModulo(mi, catalogo, ficha), [mi, catalogo, ficha]);
    const actual = mi.suscripcion ? objetivoDeSuscripcion(mi.suscripcion) : null;
    const planDestino = ficha.estado === "otro_plan" ? ficha.planAlternativo : mi.plan;
    const presupuesto = usePresupuesto(objetivo ?? actual!, vista === "contratar" && objetivo !== null && !deshabilitado);
    const necesita = modulo.dependeDe.map((id) => catalogo.modulos.find((m) => m.id === id)?.nombre ?? id);
    const conDemo = tieneDemo(modulo.id);

    const confirmar = async () => {
        if (!objetivo) return;
        setEnviando(true);
        try {
            await publicar("cambio_confirmado", objetivo);
            onCerrar();
        } finally {
            setEnviando(false);
        }
    };

    const textoContratar = estado === "otro_plan" && ficha.planAlternativo
        ? t("modulos.cambiarAlPlan", { plan: ficha.planAlternativo.nombre })
        : t("modulos.anadirASuscripcion");

    return (
        <QModal nombre="fichaModulo" abierto titulo={modulo.nombre} onCerrar={onCerrar}
            pantallaCompleta={vista === "demo"} anchoEstable>
            <div className={`FichaModulo vista-${vista}`}>
                <header className="ficha-modulo-cabecera">
                    <span className={`ficha-modulo-icono estado-${estado}`}>
                        <QIcono nombre={iconoModulo(modulo)} tamaño="sm" />
                    </span>
                    <span className="ficha-modulo-resumen" title={modulo.descripcion}>{modulo.descripcion}</span>
                    <span className={`ficha-modulo-estado estado-${estado}`}>{etiquetaEstadoModulo[estado]}</span>
                    <span className="ficha-modulo-precio">{textoPrecioFicha(ficha, periodicidad)}</span>
                </header>

                {vista === "demo" && (
                    <DemoEmbebida moduloId={modulo.id} nombre={modulo.nombre} />
                )}

                {vista !== "demo" && (
                    <>
                        {modulo.descripcionLarga && <p className="ficha-modulo-descripcion">{modulo.descripcionLarga}</p>}
                        {modulo.caracteristicas.length > 0 && (
                            <ul className="ficha-modulo-caracteristicas">
                                {modulo.caracteristicas.map((c) => (
                                    <li key={c}><QIcono nombre="check" tamaño="sm" /> {c}</li>
                                ))}
                            </ul>
                        )}
                        {necesita.length > 0 && (
                            <p className="ficha-modulo-detalle">
                                {t("modulos.funcionaJuntoCon", { modulos: necesita.length > 1 ? t("modulos.listaY", { lista: necesita.slice(0, -1).join(", "), ultimo: necesita[necesita.length - 1] }) : necesita.join("") })}
                            </p>
                        )}
                        {ficha.faltan.length > 0 && (
                            <QAviso variante="advertencia">
                                {t("modulos.planNoPermite", { modulos: ficha.faltan.length > 1 ? t("modulos.listaNi", { lista: ficha.faltan.slice(0, -1).join(", "), ultimo: ficha.faltan[ficha.faltan.length - 1] }) : ficha.faltan.join("") })}
                            </QAviso>
                        )}
                        {estado === "no_disponible" && (
                            <p className="ficha-modulo-detalle">{t("modulos.noSeOfreceAhora")}</p>
                        )}
                    </>
                )}

                {vista === "contratar" && objetivo && planDestino && actual && (
                    <PresupuestoCambio
                        estado={presupuesto}
                        plan={planDestino}
                        limites={mi.derechos.limites}
                        puedeConfirmar={!deshabilitado && puedeConfirmarCambio(presupuesto.presupuesto, objetivo, actual)}
                        enviando={enviando}
                        onConfirmar={confirmar}
                    />
                )}

                <div className="botones maestro-botones ficha-modulo-botones">
                    {vista === "demo" ? (
                        <QBoton variante="borde" onClick={() => setVista("ficha")}>{t("modulos.volverALaFicha")}</QBoton>
                    ) : conDemo && (
                        <QBoton variante="borde" onClick={() => setVista("demo")}>{t("modulos.probarConDatos")}</QBoton>
                    )}
                    {objetivo && vista === "ficha" && (
                        <QBoton onClick={() => setVista("contratar")} deshabilitado={deshabilitado}>{textoContratar}</QBoton>
                    )}
                    {vista === "contratar" && (
                        <QBoton variante="texto" onClick={() => setVista("ficha")}>{t("modulos.ahoraNo")}</QBoton>
                    )}
                </div>
            </div>
        </QModal>
    );
};

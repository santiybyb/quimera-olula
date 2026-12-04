import { FilaFormulario } from "#/contabilidad/comun/componentes/FilaFormulario.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { QuimeraAcciones } from "@olula/componentes/moleculas/qacciones.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { puede } from "@olula/lib/dominio.ts";
import { useCallback, useEffect, useState } from "react";
import { EventoColaDetalle } from "../diseño.ts";
import { formatearMarcaTiempo, puedeReiniciarse, textoEstadoEvento, varianteEstadoEvento } from "../dominio.ts";
import { getEventoCola, reiniciarEventoCola } from "../infraestructura.ts";
import "./DetalleEventoCola.css";
import { useTAuth } from "#/auth/i18n/index.ts";

/** El payload es JSON: se enseña con sangría para poder leerlo. */
const legible = (texto: string | null): string => {
    if (!texto) return "";
    try {
        return JSON.stringify(JSON.parse(texto), null, 2);
    } catch {
        return texto;
    }
};

const Campo = ({ label, nombre, valor }: { label: string; nombre: string; valor: string | number | null }) => (
    <QInput label={label} nombre={nombre} valor={valor === null ? "" : String(valor)} soloLectura />
);

/** Ficha del evento (flcolas.ui): sólo lectura, con «Reiniciar proceso». */
export const DetalleEventoCola = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTAuth();
    const [evento, setEvento] = useState<EventoColaDetalle | null>(null);
    const [confirmando, setConfirmando] = useState(false);

    const cargar = useCallback(async (idEvento: string) => {
        setEvento(await getEventoCola(idEvento));
    }, []);

    useEffect(() => {
        setEvento(null);
        if (id) cargar(id).catch(() => setEvento(null));
    }, [id, cargar]);

    if (!id || !evento) return null;

    const reiniciar = async () => {
        await reiniciarEventoCola(evento.id);
        setConfirmando(false);
        const original = evento.padreId ?? evento.id;
        await publicar("evento_reiniciado", original);
        await cargar(original);
    };

    const acciones = [{
        texto: t("evento_cola.reiniciarProceso"),
        onClick: () => setConfirmando(true),
        deshabilitado: !puedeReiniciarse(evento) || !puede("comun.evento_cola.reiniciar"),
    }];

    return (
        <Detalle
            id={id}
            obtenerTitulo={(e: EventoColaDetalle) => `${e.id} · ${e.tipo}`}
            setEntidad={() => {}}
            entidad={evento}
            cerrarDetalle={() => publicar("evento_deseleccionado", null)}
        >
            <div className="DetalleEventoCola">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={acciones} vertical />
                </div>
                <quimera-formulario>
                    <FilaFormulario columnas="1fr 2fr">
                        <Campo label={t("evento_cola.tipoDelEvento")} nombre="tipo" valor={evento.tipo} />
                        <Campo label={t("evento_cola.nombreDeCola")} nombre="cola_id" valor={evento.colaId} />
                    </FilaFormulario>
                    <FilaFormulario>
                        <Campo label={t("evento_cola.fechaCreacion")} nombre="creacion" valor={formatearMarcaTiempo(evento.creacion)} />
                        <Campo label={t("evento_cola.fechaProgramada")} nombre="programada" valor={formatearMarcaTiempo(evento.programada)} />
                        <Campo label={t("evento_cola.fechaInicio")} nombre="inicio" valor={formatearMarcaTiempo(evento.inicio)} />
                        <Campo label={t("evento_cola.fechaFin")} nombre="fin" valor={formatearMarcaTiempo(evento.fin)} />
                    </FilaFormulario>
                    <FilaFormulario>
                        <Campo label={t("evento_cola.intento")} nombre="num_intento" valor={evento.numIntento} />
                        <div className="DetalleEventoCola-estado">
                            <span className="etiqueta">{t("evento_cola.estado")}</span>
                            <QEtiqueta variante={varianteEstadoEvento(evento.estado)}>{textoEstadoEvento(evento.estado)}</QEtiqueta>
                        </div>
                        <Campo label={t("evento_cola.usuario")} nombre="usuario" valor={evento.usuarioId} />
                        <Campo label={t("evento_cola.clave")} nombre="clave" valor={evento.clave} />
                    </FilaFormulario>
                    <FilaFormulario>
                        <Campo label={t("evento_cola.id")} nombre="id" valor={evento.id} />
                        <Campo label={t("evento_cola.idPadre")} nombre="padre_id" valor={evento.padreId} />
                    </FilaFormulario>
                </quimera-formulario>
                <Tabs children={[
                    <Tab key="tab-entrada" label={t("evento_cola.entrada")} children={
                        <pre className="DetalleEventoCola-texto">{legible(evento.payload)}</pre>
                    } />,
                    <Tab key="tab-errores" label={t("evento_cola.errores")} children={
                        <pre className="DetalleEventoCola-texto">{evento.datosError || t("evento_cola.sinErrores")}</pre>
                    } />,
                ]} tabInicial={evento.datosError ? 1 : 0} />
            </div>
            <QModalConfirmacion
                nombre="reiniciar_evento_cola"
                abierto={confirmando}
                titulo={t("evento_cola.reiniciarProceso")}
                mensaje={t("evento_cola.confirmarReinicio")}
                labelAceptar={t("evento_cola.reiniciar")}
                onCerrar={() => setConfirmando(false)}
                onAceptar={reiniciar}
            />
        </Detalle>
    );
};

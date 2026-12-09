import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { QEditorEnriquecido } from "@olula/componentes/moleculas/qeditor_enriquecido.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { ChangeEvent, DragEvent, ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { useTComun } from "../../i18n/index.ts";
import { CampoDirecciones, Correo, CorreoInicial, ErroresCorreo, RemitenteCorreo } from "../diseño.ts";
import {
    anadirAdjuntos,
    correoDesdeInicial,
    correoParaEnviar,
    documentoDesdeTexto,
    puedeEnviar,
    quitarAdjunto,
    tamanoLegible,
    validarCorreo,
} from "../dominio.ts";
import { getRemitenteCorreo, postCorreo } from "../infraestructura.ts";
import "./EnviarCorreo.css";

export interface EnviarCorreoProps {
    /** Valores con los que se abre (destinatarios, asunto, cuerpo en texto plano, adjuntos). */
    inicial?: CorreoInicial;
    /** Título de la cabecera; por defecto "Nuevo correo". */
    titulo?: string;
    /** Cancelar, la X, Escape o "Cerrar" tras enviar. */
    onCerrar: () => void;
    /**
     * Se llama en cuanto el servidor acepta el envío. El modal sigue abierto con
     * el aviso de éxito hasta que el usuario lo cierra (onCerrar); el padre puede
     * cerrarlo antes si lo prefiere.
     */
    onEnviado?: () => void;
    /**
     * Franja opcional bajo la cabecera mientras se edita, p. ej. el progreso y
     * los botones de un envío en serie ("Correo 1 de 3 — Cliente X").
     */
    encabezado?: ReactNode;
}

type Estado = "editando" | "enviando" | "enviado";

/**
 * Modal común para enviar un correo con la configuración SMTP del usuario
 * (Mi cuenta → Envío mail). El remitente y la firma los carga el propio modal.
 *
 * Sin prop `activo`: el padre lo monta cuando toca,
 * `{abierto && <EnviarCorreo inicial={…} onCerrar={() => setAbierto(false)} />}`.
 */
export const EnviarCorreo = ({ inicial, titulo, onCerrar, onEnviado, encabezado }: EnviarCorreoProps) => {
    const t = useTComun();
    const { intentar } = useContext(ContextoError);
    const id = useId();

    const [remitente, setRemitente] = useState<RemitenteCorreo | null>(null);
    const [cargandoRemitente, setCargandoRemitente] = useState(true);
    const [correo, setCorreo] = useState<Correo>(() => correoDesdeInicial(inicial));
    // El documento inicial del editor no cambia: el editor lleva su propio estado.
    const [documentoInicial] = useState(() => documentoDesdeTexto(inicial?.cuerpo ?? ""));
    const [errores, setErrores] = useState<ErroresCorreo>({});
    const [estado, setEstado] = useState<Estado>("editando");
    const [verCc, setVerCc] = useState(!!inicial?.cc);
    const [verCco, setVerCco] = useState(!!inicial?.cco);

    useEffect(() => {
        let vigente = true;
        const cargar = async () => {
            try {
                const leido = await intentar(getRemitenteCorreo);
                if (vigente) setRemitente(leido);
            } catch {
                // Ya lo ha mostrado `intentar`; sin remitente no se puede enviar.
            } finally {
                if (vigente) setCargandoRemitente(false);
            }
        };
        cargar();
        return () => { vigente = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const enviando = estado === "enviando";

    const cambiar = <K extends keyof Correo>(campo: K, valor: Correo[K]) =>
        setCorreo((actual) => ({ ...actual, [campo]: valor }));

    const cambiarDirecciones = (campo: CampoDirecciones, valor: string) => {
        cambiar(campo, valor);
        if (errores[campo]) {
            setErrores((actuales) => {
                const resto = { ...actuales };
                delete resto[campo];
                return resto;
            });
        }
    };

    const cerrar = () => {
        if (!enviando) onCerrar();
    };

    const enviar = async () => {
        const encontrados = validarCorreo(correo);
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) {
            if (encontrados.cc) setVerCc(true);
            if (encontrados.cco) setVerCco(true);
            return;
        }
        setEstado("enviando");
        try {
            await intentar(() => postCorreo(correoParaEnviar(correo, remitente)));
        } catch {
            // El error ya lo ha mostrado `intentar`; se puede corregir y reintentar.
            setEstado("editando");
            return;
        }
        setEstado("enviado");
        onEnviado?.();
    };

    const firma = remitente?.firma ?? null;
    const sinConfigurar = !!remitente && !remitente.configurado;

    return (
        <QModal
            nombre="enviar_correo"
            abierto={true}
            onCerrar={cerrar}
            bloquearCierre={enviando}
            mostrarCabecera={false}
        >
            <div className="EnviarCorreo" aria-busy={enviando}>
                <div className="cabecera-correo">
                    <span className="icono-correo" aria-hidden="true">
                        <QIcono nombre="correo" tamaño="md" />
                    </span>
                    <h2 id={`${id}-titulo`}>{titulo ?? t("correo.titulo")}</h2>
                    <button
                        type="button"
                        className="cerrar-correo"
                        onClick={cerrar}
                        disabled={enviando}
                        aria-label={t("correo.cerrar")}
                        title={t("correo.cerrar")}
                    >
                        <QIcono nombre="cerrar" tamaño="sm" />
                    </button>
                </div>

                {estado === "enviado" ? (
                    <Enviado para={correoParaEnviar(correo, remitente).para} onCerrar={onCerrar} />
                ) : (
                    <>
                        {encabezado && (
                            // Mientras se envía, sus botones quedan deshabilitados como el resto del modal.
                            <fieldset className="encabezado-correo" disabled={enviando}>{encabezado}</fieldset>
                        )}
                        <div className="contenido-correo">
                            {sinConfigurar && (
                                <QAviso variante="advertencia" className="aviso-correo">
                                    {t("correo.sinConfigurar")}
                                </QAviso>
                            )}

                            <div className="campos-correo">
                                <Fila etiqueta={t("correo.de")}>
                                    <span className={`remitente ${remitente?.email ? "" : "vacio"}`}>
                                        {cargandoRemitente
                                            ? t("correo.cargandoRemitente")
                                            : remitente?.email || t("correo.sinRemitente")}
                                    </span>
                                </Fila>

                                <FilaDirecciones
                                    id={`${id}-para`}
                                    etiqueta={t("correo.para")}
                                    valor={correo.para}
                                    error={errores.para}
                                    deshabilitado={enviando}
                                    autoFocus={!correo.para}
                                    onChange={(valor) => cambiarDirecciones("para", valor)}
                                    extra={(!verCc || !verCco) && (
                                        <span className="enlaces-copia">
                                            {!verCc && (
                                                <button type="button" onClick={() => setVerCc(true)}
                                                    title={t("correo.anadirCc")} aria-label={t("correo.anadirCc")}>
                                                    {t("correo.cc")}
                                                </button>
                                            )}
                                            {!verCco && (
                                                <button type="button" onClick={() => setVerCco(true)}
                                                    title={t("correo.anadirCco")} aria-label={t("correo.anadirCco")}>
                                                    {t("correo.cco")}
                                                </button>
                                            )}
                                        </span>
                                    )}
                                />

                                {verCc && (
                                    <FilaDirecciones
                                        id={`${id}-cc`}
                                        etiqueta={t("correo.cc")}
                                        valor={correo.cc}
                                        error={errores.cc}
                                        deshabilitado={enviando}
                                        onChange={(valor) => cambiarDirecciones("cc", valor)}
                                    />
                                )}

                                {verCco && (
                                    <FilaDirecciones
                                        id={`${id}-cco`}
                                        etiqueta={t("correo.cco")}
                                        valor={correo.cco}
                                        error={errores.cco}
                                        deshabilitado={enviando}
                                        onChange={(valor) => cambiarDirecciones("cco", valor)}
                                    />
                                )}

                                <Fila etiqueta={t("correo.asunto")} htmlFor={`${id}-asunto`}>
                                    <input
                                        id={`${id}-asunto`}
                                        type="text"
                                        value={correo.asunto}
                                        placeholder={t("correo.marcadorAsunto")}
                                        disabled={enviando}
                                        autoComplete="off"
                                        onChange={(e) => cambiar("asunto", e.target.value)}
                                    />
                                </Fila>
                            </div>

                            <div className="editor-correo" role="group" aria-label={t("correo.cuerpo")}>
                                <QEditorEnriquecido
                                    valor={documentoInicial}
                                    deshabilitado={enviando}
                                    marcadorPosicion={t("correo.marcadorCuerpo")}
                                    onChange={(_, html) => cambiar("cuerpoHtml", html)}
                                />
                            </div>

                            {firma && (
                                <div className={`firma-correo ${correo.incluirFirma ? "" : "excluida"}`}>
                                    <QCheckbox
                                        label={t("correo.incluirFirma")}
                                        nombre="incluir_firma"
                                        valor={correo.incluirFirma}
                                        opcional
                                        deshabilitado={enviando}
                                        onChange={(valor) => cambiar("incluirFirma", valor === "true")}
                                    />
                                    {/* Texto plano: los saltos de línea los respeta el CSS (pre-wrap). */}
                                    <div className="vista-firma" role="note" aria-label={t("correo.firma")}>{firma}</div>
                                </div>
                            )}

                            <Adjuntos
                                adjuntos={correo.adjuntos}
                                deshabilitado={enviando}
                                onCambio={(adjuntos) => cambiar("adjuntos", adjuntos)}
                            />
                        </div>

                        <div className="pie-correo">
                            <QBoton variante="texto" onClick={cerrar} deshabilitado={enviando}>
                                {t("correo.cancelar")}
                            </QBoton>
                            <QBoton onClick={enviar} deshabilitado={!puedeEnviar(remitente, enviando)}>
                                <span className="boton-enviar">
                                    <QIcono nombre="enviar" tamaño="sm" />
                                    {enviando ? t("correo.enviando") : t("correo.enviar")}
                                </span>
                            </QBoton>
                        </div>
                    </>
                )}
            </div>
        </QModal>
    );
};

const Fila = ({ etiqueta, htmlFor, error, children }: {
    etiqueta: string;
    htmlFor?: string;
    error?: string;
    children: ReactNode;
}) => (
    <div className={`fila-correo ${error ? "con-error" : ""}`}>
        <label className="etiqueta-correo" htmlFor={htmlFor}>{etiqueta}</label>
        <div className="valor-correo">{children}</div>
        {error && <div className="error-correo" role="alert">{error}</div>}
    </div>
);

const FilaDirecciones = ({ id, etiqueta, valor, error, deshabilitado, autoFocus, extra, onChange }: {
    id: string;
    etiqueta: string;
    valor: string;
    error?: string;
    deshabilitado: boolean;
    autoFocus?: boolean;
    extra?: ReactNode;
    onChange: (valor: string) => void;
}) => {
    const t = useTComun();
    return (
        <Fila etiqueta={etiqueta} htmlFor={id} error={error}>
            <input
                id={id}
                type="text"
                inputMode="email"
                value={valor}
                placeholder={t("correo.marcadorDirecciones")}
                disabled={deshabilitado}
                autoFocus={autoFocus}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!error}
                onChange={(e) => onChange(e.target.value)}
            />
            {extra}
        </Fila>
    );
};

const Adjuntos = ({ adjuntos, deshabilitado, onCambio }: {
    adjuntos: File[];
    deshabilitado: boolean;
    onCambio: (adjuntos: File[]) => void;
}) => {
    const t = useTComun();
    const refInput = useRef<HTMLInputElement>(null);
    const [arrastrando, setArrastrando] = useState(false);

    const anadir = (ficheros: FileList | null) => {
        if (ficheros && ficheros.length > 0) onCambio(anadirAdjuntos(adjuntos, Array.from(ficheros)));
    };

    const alElegir = (e: ChangeEvent<HTMLInputElement>) => {
        anadir(e.target.files);
        // Para poder volver a elegir el mismo fichero tras quitarlo.
        e.target.value = "";
    };

    const alArrastrar = (e: DragEvent<HTMLDivElement>) => {
        if (deshabilitado || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setArrastrando(true);
    };

    const alSoltar = (e: DragEvent<HTMLDivElement>) => {
        if (deshabilitado) return;
        e.preventDefault();
        setArrastrando(false);
        anadir(e.dataTransfer.files);
    };

    return (
        <div
            className={`adjuntos-correo ${arrastrando ? "arrastrando" : ""}`}
            onDragOver={alArrastrar}
            onDragLeave={() => setArrastrando(false)}
            onDrop={alSoltar}
        >
            <input ref={refInput} type="file" multiple hidden onChange={alElegir} disabled={deshabilitado} />
            {adjuntos.length > 0 && (
                <ul className="lista-adjuntos" aria-label={t("correo.adjuntos")}>
                    {adjuntos.map((fichero, indice) => (
                        <li key={`${fichero.name}-${fichero.size}-${fichero.lastModified}`} className="chip-adjunto">
                            <QIcono nombre="fichero" tamaño="sm" />
                            <span className="nombre-adjunto" title={fichero.name}>{fichero.name}</span>
                            <span className="tamano-adjunto">{tamanoLegible(fichero.size)}</span>
                            <button
                                type="button"
                                className="quitar-adjunto"
                                disabled={deshabilitado}
                                onClick={() => onCambio(quitarAdjunto(adjuntos, indice))}
                                aria-label={t("correo.quitarAdjunto", { nombre: fichero.name })}
                                title={t("correo.quitarAdjunto", { nombre: fichero.name })}
                            >
                                <QIcono nombre="cerrar" tamaño="xs" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="zona-adjuntar">
                {arrastrando ? (
                    <span className="texto-soltar">{t("correo.sueltaAqui")}</span>
                ) : (
                    <>
                        <button
                            type="button"
                            className="boton-adjuntar"
                            disabled={deshabilitado}
                            onClick={() => refInput.current?.click()}
                        >
                            <QIcono nombre="subir" tamaño="sm" />
                            {t("correo.adjuntar")}
                        </button>
                        <span className="texto-arrastrar">{t("correo.arrastraAqui")}</span>
                    </>
                )}
            </div>
        </div>
    );
};

const Enviado = ({ para, onCerrar }: { para: string; onCerrar: () => void }) => {
    const t = useTComun();
    return (
        <div className="enviado-correo" role="status">
            <span className="icono-enviado" aria-hidden="true">
                <QIcono nombre="check" tamaño="lg" />
            </span>
            <h3>{t("correo.enviado")}</h3>
            <p>{t("correo.enviadoA", { para })}</p>
            <div className="pie-correo">
                <QBoton onClick={onCerrar}>{t("correo.cerrar")}</QBoton>
            </div>
        </div>
    );
};

export default EnviarCorreo;

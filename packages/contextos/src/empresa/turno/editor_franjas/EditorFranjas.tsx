import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useId } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { DIAS_SEMANA, cruzaMedianoche, errorFranjas } from "../dominio.js";
import { ErrorFranjas, FranjaTurno } from "../diseño.js";
import "./EditorFranjas.css";

const CLAVES_DIA = [
    "turno.dia1", "turno.dia2", "turno.dia3", "turno.dia4", "turno.dia5", "turno.dia6", "turno.dia7",
] as const;

const FRANJA_NUEVA = { horaInicio: "09:00", horaFin: "17:00" };

/**
 * Editor semanal de franjas: una lista por día (1 = lunes … 7 = domingo) con hora de inicio y
 * fin. Es un componente controlado: el padre guarda la lista y decide cuándo enviarla.
 * Una franja con fin <= inicio cruza la medianoche y se marca con "+1".
 */
export const EditorFranjas = ({
    franjas,
    onChange,
    deshabilitado = false,
}: {
    franjas: FranjaTurno[];
    onChange: (franjas: FranjaTurno[]) => void;
    deshabilitado?: boolean;
}) => {
    const t = useTEmpresa();
    // Prefijo único: el editor puede estar en el alta (modal) y en el detalle a la vez.
    const prefijoId = useId();

    const cambiar = (franja: FranjaTurno, cambios: Partial<FranjaTurno>) =>
        onChange(franjas.map((f) => (f === franja ? { ...f, ...cambios } : f)));

    const quitar = (franja: FranjaTurno) => onChange(franjas.filter((f) => f !== franja));

    const anadir = (dia: number) =>
        onChange([...franjas, { diaSemana: dia, ...FRANJA_NUEVA }]);

    const error = errorFranjas(franjas);

    return (
        <div className="EditorFranjas">
            {DIAS_SEMANA.map((dia) => {
                // Sin ordenar por hora: la fila no debe saltar mientras se edita.
                const delDia = franjas.filter((f) => f.diaSemana === dia);
                const nombreDia = t(CLAVES_DIA[dia - 1]);
                const idDia = `${prefijoId}-dia-${dia}`;
                return (
                    <div
                        className="EditorFranjas-dia"
                        key={dia}
                        data-dia={dia}
                        role="group"
                        aria-labelledby={idDia}
                    >
                        <div className="EditorFranjas-nombre-dia" id={idDia}>{nombreDia}</div>
                        <div className="EditorFranjas-franjas">
                            {delDia.length === 0 && (
                                <span className="EditorFranjas-vacio">{t("turno.sinFranjas")}</span>
                            )}
                            {delDia.map((franja, i) => (
                                <div className="EditorFranjas-franja" key={`${dia}-${i}`}>
                                    <input
                                        type="time"
                                        aria-label={`${nombreDia} ${t("turno.inicio")}`}
                                        value={franja.horaInicio}
                                        disabled={deshabilitado}
                                        onChange={(e) => cambiar(franja, { horaInicio: e.target.value })}
                                    />
                                    <span aria-hidden="true">-</span>
                                    <input
                                        type="time"
                                        aria-label={`${nombreDia} ${t("turno.fin")}`}
                                        value={franja.horaFin}
                                        disabled={deshabilitado}
                                        onChange={(e) => cambiar(franja, { horaFin: e.target.value })}
                                    />
                                    {cruzaMedianoche(franja) && (
                                        <span
                                            className="EditorFranjas-siguiente"
                                            role="img"
                                            aria-label={t("turno.cruzaLaMedianoche")}
                                            title={t("turno.cruzaLaMedianoche")}
                                        >
                                            {t("turno.diaSiguiente")}
                                        </span>
                                    )}
                                    <QBoton
                                        tamaño="pequeño"
                                        variante="texto"
                                        deshabilitado={deshabilitado}
                                        onClick={() => quitar(franja)}
                                        props={{
                                            "aria-label": `${t("turno.quitarFranja")}: ${nombreDia} ${franja.horaInicio}-${franja.horaFin}`,
                                        }}
                                    >
                                        {t("turno.quitarFranja")}
                                    </QBoton>
                                </div>
                            ))}
                        </div>
                        <QBoton
                            tamaño="pequeño"
                            variante="texto"
                            deshabilitado={deshabilitado}
                            onClick={() => anadir(dia)}
                            props={{ "aria-label": `${t("turno.anadirFranja")}: ${nombreDia}` }}
                        >
                            {t("turno.anadirFranja")}
                        </QBoton>
                    </div>
                );
            })}
            {error && <div className="EditorFranjas-error" role="alert">{textoError(error, t)}</div>}
        </div>
    );
};

const textoError = (error: ErrorFranjas, t: ReturnType<typeof useTEmpresa>): string => {
    switch (error.codigo) {
        case "hora_no_valida":
            return t("turno.franjaConHoraNoValida", { dia: t(CLAVES_DIA[error.dia - 1]) });
        case "misma_hora":
            return t("turno.franjaMismaHora", { dia: t(CLAVES_DIA[error.dia - 1]) });
        case "solape":
            return t("turno.franjasSolapadas", {
                dia: t(CLAVES_DIA[error.dia - 1]),
                franja: error.franja,
                otroDia: t(CLAVES_DIA[error.otroDia - 1]),
                otraFranja: error.otraFranja,
            });
    }
};

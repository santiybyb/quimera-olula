import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorFranjas } from "../editor_franjas/EditorFranjas.js";
import { FranjaTurno, Turno } from "../diseño.js";
import { franjasValidas, mismasFranjas } from "../dominio.js";
import { putFranjasTurno } from "../infraestructura.js";
import "./TabFranjas.css";

/**
 * Tab de franjas: edita un borrador local de la semana y lo envía completo
 * (PUT /empresa/turno/<id>/franjas) al pulsar Guardar.
 */
export const TabFranjas = ({
    turno,
    publicar,
}: {
    turno: Turno;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const [borrador, setBorrador] = useState<FranjaTurno[]>(turno.franjas);

    // Si el servidor trae otras franjas (turno distinto o tras guardar), el borrador las toma.
    // Un refresco por otro motivo (p.ej. la descripción) no pisa lo que se está editando.
    const delServidor = useRef(turno.franjas);
    useEffect(() => {
        if (!mismasFranjas(turno.franjas, delServidor.current)) {
            delServidor.current = turno.franjas;
            setBorrador(turno.franjas);
        }
    }, [turno.franjas]);
    useEffect(() => {
        delServidor.current = turno.franjas;
        setBorrador(turno.franjas);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [turno.id]);

    const modificado = !mismasFranjas(borrador, turno.franjas);

    const guardar = useCallback(async () => {
        await putFranjasTurno(turno.id, borrador);
        publicar("franjas_cambiadas");
    }, [turno.id, borrador, publicar]);

    return (
        <div className="TabFranjas">
            <EditorFranjas franjas={borrador} onChange={setBorrador} />
            <div className="TabFranjas-botones">
                <QBoton onClick={guardar} deshabilitado={!modificado || !franjasValidas(borrador)}>
                    {t("turno.guardarFranjas")}
                </QBoton>
                <QBoton
                    variante="borde"
                    onClick={() => setBorrador(turno.franjas)}
                    deshabilitado={!modificado}
                >
                    {t("turno.descartarCambios")}
                </QBoton>
            </div>
        </div>
    );
};

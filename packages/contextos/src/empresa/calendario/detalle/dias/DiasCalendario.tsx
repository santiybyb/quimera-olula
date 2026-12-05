import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { ListaEntidades } from "@olula/lib/ListaEntidades.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { BorrarDiaCalendario } from "../../borrar_dia/BorrarDiaCalendario.js";
import { CambiarDiaCalendario } from "../../cambiar_dia/CambiarDiaCalendario.js";
import { CopiarDiasCalendario } from "../../copiar_dias/CopiarDiasCalendario.js";
import { CrearDiaCalendario } from "../../crear_dia/CrearDiaCalendario.js";
import { CalendarioConDias, DiaCalendario, NuevoDiaCalendario } from "../../diseño.js";
import { diaEsEditable, diasDelAnio } from "../../dominio.js";
import { EstadoDetalleCalendario } from "../diseño.js";
import { DiasLista } from "./DiasLista.js";
import "./DiasCalendario.css";
import { VistaAnualCalendario } from "./VistaAnualCalendario.js";

/**
 * Orquestador de los días del calendario: vista anual, lista de días del año, acciones y
 * modales (alta, cambio, borrado, copia). Los días heredados se ven pero solo se pueden
 * anular creando uno propio (pulsándolos en la vista anual): no se cambian ni borran aquí.
 */
export const DiasCalendario = ({
    calendario,
    dias,
    anio,
    turnos,
    altaDia,
    estado,
    publicar,
}: {
    calendario: CalendarioConDias;
    dias: ListaEntidades<DiaCalendario>;
    anio: number;
    turnos: Record<string, string>;
    altaDia: NuevoDiaCalendario;
    estado: EstadoDetalleCalendario;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const editable = diaEsEditable(dias.activo);

    return (
        <div className="DiasCalendario">
            <div className="botones maestro-botones">
                <QBoton onClick={() => publicar("alta_dia_solicitada")}>
                    {t("calendario.nuevoDia")}
                </QBoton>
                <QBoton
                    onClick={() => publicar("cambio_dia_solicitado")}
                    deshabilitado={!editable}
                >
                    {t("calendario.cambiar")}
                </QBoton>
                <QBoton
                    onClick={() => publicar("baja_dia_solicitada")}
                    deshabilitado={!editable}
                >
                    {t("calendario.borrar")}
                </QBoton>
                <QBoton onClick={() => publicar("copia_dias_solicitada")}>
                    {t("calendario.copiarDias")}
                </QBoton>
            </div>

            <VistaAnualCalendario
                anio={anio}
                dias={calendario.dias}
                diasLaborables={calendario.diasSemanaLaborablesEfectivos}
                onCambiarAnio={(a) => publicar("anio_cambiado", a)}
                onPulsarDia={(fecha) => publicar("dia_pulsado", fecha)}
            />

            <h3>{t("calendario.diasDelAnio", { anio })}</h3>
            <DiasLista
                dias={diasDelAnio(calendario.dias, anio)}
                seleccionado={dias.activo?.id}
                turnos={turnos}
                publicar={publicar}
            />

            {estado === "CREANDO_DIA" && (
                <CrearDiaCalendario
                    calendario={calendario}
                    inicial={altaDia}
                    publicar={publicar}
                />
            )}
            {dias.activo && estado === "CAMBIANDO_DIA" && (
                <CambiarDiaCalendario
                    calendario={calendario}
                    dia={dias.activo}
                    turnos={turnos}
                    publicar={publicar}
                />
            )}
            {dias.activo && estado === "BORRANDO_DIA" && (
                <BorrarDiaCalendario
                    calendario={calendario}
                    dia={dias.activo}
                    publicar={publicar}
                />
            )}
            {estado === "COPIANDO_DIAS" && (
                <CopiarDiasCalendario
                    calendario={calendario}
                    anio={anio}
                    publicar={publicar}
                />
            )}
        </div>
    );
};

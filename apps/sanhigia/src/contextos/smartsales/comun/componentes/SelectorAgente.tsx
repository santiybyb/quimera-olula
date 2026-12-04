import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { useAgenteSeguido } from "../useAgenteSeguido.ts";

const alfabetico = new Intl.Collator("es", { sensitivity: "base" });

// Selector del agente cuyos datos se ven (supervisores y superusuarios): una lista desplegable con los agentes
// que el usuario puede ver, por orden alfabético. Lo comparten todas las pantallas de SmartSales y el agente
// elegido se mantiene al cambiar de pantalla (useAgenteSeguido). Quien solo ve su propio agente no lo ve.
export const SelectorAgente = () => {
    const { agentes, agenteSeguido, puedeVerOtros, seguirAgente } = useAgenteSeguido();

    if (!puedeVerOtros) return null;

    const opciones = agentes
        .map((agente) => ({ valor: agente.codigo, descripcion: agente.nombre }))
        .sort((a, b) => alfabetico.compare(a.descripcion, b.descripcion));

    return (
        <QSelect
            label="Agente"
            nombre="agente_seguido"
            valor={agenteSeguido ?? ""}
            opciones={opciones}
            onChange={(opcion) => opcion && seguirAgente(opcion.valor)}
        />
    );
};

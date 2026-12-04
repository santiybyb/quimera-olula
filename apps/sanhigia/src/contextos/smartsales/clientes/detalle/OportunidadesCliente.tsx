import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { useState } from "react";
import { rutasSmartsales } from "../../comun/rutas.ts";
import { EtiquetaAfinidad } from "../../comun/componentes/EtiquetaAfinidad.tsx";
import { Sugerencia } from "../../nueva_tarea/diseño.ts";

const ARTICULOS_VISIBLES = 10;

type Props = {
    codCliente: string;
    oportunidades: Sugerencia[];
};

// Subfamilias recomendadas al cliente. Al pulsar una se despliegan sus artículos recomendados (de más a menos
// recomendados, sin nivel de afinidad: ver ArticuloRecomendado) para crear el trato de un artículo concreto
// (con el precio de la tarifa del cliente) o de toda la subfamilia.
export const OportunidadesCliente = ({ codCliente, oportunidades }: Props) => {
    const [abiertas, setAbiertas] = useState<Set<string>>(new Set());
    const [completas, setCompletas] = useState<Set<string>>(new Set());

    const alternar = (conjunto: Set<string>, codigo: string) => {
        const nuevo = new Set(conjunto);
        if (nuevo.has(codigo)) nuevo.delete(codigo);
        else nuevo.add(codigo);
        return nuevo;
    };

    if (oportunidades.length === 0) return <p className="vacio">Sin recomendaciones para este cliente</p>;

    return (
        <ul className="oportunidades">
            {oportunidades.map((o) => {
                const abierta = abiertas.has(o.codSubfamilia);
                const articulos = completas.has(o.codSubfamilia) ? o.articulos : o.articulos.slice(0, ARTICULOS_VISIBLES);
                return (
                    <li key={o.codSubfamilia}>
                        <div className="subfamilia">
                            {o.articulos.length > 0 ? (
                                <button
                                    type="button"
                                    className="desplegar"
                                    aria-expanded={abierta}
                                    onClick={() => setAbiertas((actuales) => alternar(actuales, o.codSubfamilia))}
                                >
                                    <QIcono nombre={abierta ? "abajo" : "derecha"} tamaño="sm" />
                                    <span>
                                        {o.descripcion} <span className="secundario">({o.articulos.length})</span>
                                    </span>
                                </button>
                            ) : (
                                <span className="desplegar sin-articulos">{o.descripcion}</span>
                            )}
                            <EtiquetaAfinidad score={o.score} conPorcentaje />
                            <QBoton
                                variante="borde"
                                tamaño="pequeño"
                                enlace={rutasSmartsales.nuevoTratoDesde(codCliente, { tipo: "subfamilia", codigo: o.codSubfamilia })}
                            >
                                Crear trato
                            </QBoton>
                        </div>
                        {abierta && (
                            <ul className="articulos">
                                {articulos.map((articulo) => (
                                    <li key={articulo.referencia}>
                                        <span className="articulo">
                                            {articulo.descripcion}
                                            <span className="secundario">{articulo.referencia}</span>
                                        </span>
                                        <QBoton
                                            variante="borde"
                                            tamaño="pequeño"
                                            enlace={rutasSmartsales.nuevoTratoDesde(codCliente, { tipo: "articulo", codigo: articulo.referencia })}
                                        >
                                            Crear trato
                                        </QBoton>
                                    </li>
                                ))}
                                {o.articulos.length > ARTICULOS_VISIBLES && (
                                    <li className="ver-todos">
                                        <QBoton
                                            variante="texto"
                                            tamaño="pequeño"
                                            onClick={() => setCompletas((actuales) => alternar(actuales, o.codSubfamilia))}
                                        >
                                            {completas.has(o.codSubfamilia) ? "Ver menos" : `Ver todos (${o.articulos.length})`}
                                        </QBoton>
                                    </li>
                                )}
                            </ul>
                        )}
                    </li>
                );
            })}
        </ul>
    );
};

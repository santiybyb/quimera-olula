import { urlFicha, urlListado } from "#/almacen/comun/fichas.ts";
import { getArticulos } from "#/almacen/articulo/infraestructura.ts";
import { Zona } from "#/almacen/zona/diseño.ts";
import { getZonasLista } from "#/almacen/zona/infraestructura.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { useEffect, useState } from "react";
import "./UsosClaseAlmacenamiento.css";

/**
 * Dónde se usa una clase de almacenamiento (doc sga_ergonomia.md): cuántos artículos la tienen
 * (con enlace a su listado filtrado) y qué zonas la admiten.
 */
export const UsosClaseAlmacenamiento = ({ claseId }: { claseId: string }) => {
    const [articulos, setArticulos] = useState<number | null>(null);
    const [zonas, setZonas] = useState<Zona[] | null>(null);

    useEffect(() => {
        let vigente = true;
        getArticulos([["clase_almacenamiento_id", "=", claseId]], ["id"], { limite: 1, pagina: 1 })
            .then((r) => vigente && setArticulos(r.total))
            .catch(() => vigente && setArticulos(null));
        getZonasLista([], ["codigo"], { limite: 500, pagina: 1 })
            .then((r) => vigente && setZonas(r.datos.filter((z) => z.clasesAdmitidas.includes(claseId))));
        return () => { vigente = false; };
    }, [claseId]);

    return (
        <section className="UsosClaseAlmacenamiento" aria-label="Usos de la clase">
            <h4>Usos</h4>
            <div className="usos-fila">
                <span>
                    {articulos === null ? "Artículos: …" : `${articulos.toLocaleString("es-ES")} artículos con esta clase`}
                </span>
                <QBoton variante="borde" tamaño="pequeño" enlace={urlListado.articulosDeClase(claseId)}>
                    Ver artículos
                </QBoton>
            </div>
            <div className="usos-fila">
                <span>Zonas que la admiten:</span>
                {zonas === null ? <span>…</span>
                    : zonas.length === 0 ? <span>ninguna</span>
                        : (
                            <ul>
                                {zonas.map((z) => (
                                    <li key={z.id}>
                                        <ValorConEnlace href={urlFicha.zona(z.id)} etiqueta={`Abrir zona ${z.codigo}`}>
                                            {z.codigo}
                                        </ValorConEnlace>
                                    </li>
                                ))}
                            </ul>
                        )}
            </div>
        </section>
    );
};

import { LineaOrdenAlmacen, OrdenAlmacen } from "#/almacen/orden/diseño.ts";
import { DimensionLectura, FaseLectura } from "#/almacen/orden/pasos/diseño.ts";
import {
    LecturaEnCurso,
    LineaAfectada,
    avanceFase,
    cantidadDeLectura,
    pasosDeLectura,
} from "#/almacen/orden/pasos/lector.ts";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { ReactNode } from "react";
import { tAlmacen, useTAlmacen } from "../../../../i18n/index.ts";

const nombreDimension = (d: DimensionLectura): string =>
    ({
        origen: tAlmacen("orden.origen"),
        que: tAlmacen("orden.articulo"),
        cantidad: tAlmacen("orden.cantidad"),
        destino: tAlmacen("orden.destino"),
    })[d];

const varianteAvance = (total: number, prevista: number) =>
    total <= 0 ? "error" : total < prevista ? "advertencia" : "exito";

/** Líneas completas de la fase sobre las que tienen pasos en ella. */
export const AvanceFase = ({ orden, fase }: { orden: OrdenAlmacen; fase: FaseLectura }) => {
    const tx = useTAlmacen();
    const { completas, total } = avanceFase(orden, fase);
    return (
        <QEtiqueta tamaño="md" variante={completas >= total ? "exito" : "neutro"} className="LeerPasosOrden__avance">
            {tx("orden.lineasCompletas", { completas, total })}
        </QEtiqueta>
    );
};

/** Las dimensiones que se leen con estos pasos: hechas, la que toca y las que faltan. */
export const PasosLectura = ({ lectura, linea }: { lectura: LecturaEnCurso; linea: LineaOrdenAlmacen | null }) => {
    const pasos = pasosDeLectura(lectura.def, linea, lectura.valores);
    if (pasos.length === 0) return null;
    return (
        <ol className="LeerPasosOrden__pasos">
            {pasos.map(({ dimension, estado }, i) => (
                <li
                    key={dimension}
                    className={`LeerPasosOrden__paso LeerPasosOrden__paso--${estado}`}
                    aria-current={estado === "actual" ? "step" : undefined}
                >
                    <span className="LeerPasosOrden__paso-marca">{estado === "hecho" ? "✓" : i + 1}</span>
                    {nombreDimension(dimension)}
                </li>
            ))}
        </ol>
    );
};

/** Un dato leído; en naranja, con lo previsto, si no coincide con lo que prevé la línea. */
const Dato = ({ valor, previsto }: { valor: string; previsto?: string | null }) =>
    previsto && previsto !== valor
        ? <span className="LeerPasosOrden__discrepancia" title={tAlmacen("orden.previstoValor", { valor: previsto })}>
              {valor} <small>({tAlmacen("orden.previstoValor", { valor: previsto })})</small>
          </span>
        : <span>{valor}</span>;

const describirLectura = (
    lectura: LecturaEnCurso,
    linea: LineaOrdenAlmacen | null,
    numero: number | null,
    orden: OrdenAlmacen,
    fase: FaseLectura,
): ReactNode[] => {
    const v = lectura.valores;
    if (v.palet) {
        return [<strong key="p">{tAlmacen("orden.paleLpn", { lpn: v.palet.lpn })}</strong>,
            ...(v.ubicacionDestino ? [<span key="d">→ {v.ubicacionDestino}</span>] : [])];
    }
    const partes: ReactNode[] = [];
    if (v.cajaOrigen) partes.push(<strong key="c"><Dato valor={tAlmacen("orden.cajaLpn", { lpn: v.cajaOrigen })} previsto={linea?.cajaOrigen ? tAlmacen("orden.cajaLpn", { lpn: linea.cajaOrigen }) : null} /></strong>);
    else if (v.idCajaOrigen === null && (v.ubicacionOrigen ?? linea?.ubicacionOrigen)) partes.push(<span key="u">{tAlmacen("orden.valorSuelto", { valor: v.ubicacionOrigen ?? linea?.ubicacionOrigen ?? "" })}</span>);
    const sku = v.sku ?? (lectura.def.que === "LINEA" ? linea?.sku : undefined);
    if (sku) partes.push(<span key="s">{sku}</span>);
    if (v.loteId) partes.push(<span key="l"><Dato valor={`${tAlmacen("orden.lote")} ${v.loteId}`} previsto={linea?.loteId ? `${tAlmacen("orden.lote")} ${linea.loteId}` : null} /></span>);
    const cantidad = linea ? cantidadDeLectura(lectura, linea, orden, fase) : null;
    if (cantidad !== null) partes.push(<strong key="n">{tAlmacen("orden.cantidadUds", { cantidad })}</strong>);
    const destino = v.cajaDestino
        ? tAlmacen("orden.cajaLpn", { lpn: v.cajaDestino })
        : v.ubicacionDestino ?? null;
    if (destino) {
        const previsto = linea?.cajaDestino ? tAlmacen("orden.cajaLpn", { lpn: linea.cajaDestino }) : linea?.ubicacionDestino;
        partes.push(<span key="d">→ <Dato valor={destino} previsto={v.cajaDestino ? null : previsto} /></span>);
    }
    if (numero) partes.push(<QEtiqueta key="#" variante="gris">{tAlmacen("orden.lineaNumero", { numero })}</QEtiqueta>);
    return partes;
};

/** Lo leído y aún sin registrar: una fila por caja, palé o artículo, con la línea a la que va. */
export const EnEstaLectura = ({
    orden,
    fase,
    lecturas,
    lineaDe,
}: {
    orden: OrdenAlmacen;
    fase: FaseLectura;
    lecturas: LecturaEnCurso[];
    lineaDe: (id: string | null) => LineaOrdenAlmacen | null;
}) => {
    const tx = useTAlmacen();
    const filas = lecturas
        .map((x) => {
            const linea = lineaDe(x.lineaId);
            const numero = linea ? orden.lineas.findIndex((l) => l.id === linea.id) + 1 : 0;
            return describirLectura(x, linea, numero || null, orden, fase);
        })
        .filter((partes) => partes.length > 0);
    if (filas.length === 0) return null;
    return (
        <section className="LeerPasosOrden__bloque">
            <h4 className="LeerPasosOrden__titulo-bloque">{tx("orden.enEstaLectura")}</h4>
            <ul className="LeerPasosOrden__lecturas">
                {filas.map((partes, i) => <li key={i}>{partes}</li>)}
            </ul>
        </section>
    );
};

const BarraAvance = ({ hecho, total, prevista }: { hecho: number; total: number; prevista: number }) => {
    const pct = (n: number) => `${Math.min(100, prevista > 0 ? (n / prevista) * 100 : 0)}%`;
    return (
        <span className={`LeerPasosOrden__barra LeerPasosOrden__barra--${varianteAvance(total, prevista)}`} aria-hidden>
            <span className="LeerPasosOrden__barra-suma" style={{ width: pct(total) }} />
            <span className="LeerPasosOrden__barra-hecho" style={{ width: pct(hecho) }} />
        </span>
    );
};

const FilaLinea = ({ afectada }: { afectada: LineaAfectada }) => {
    const { linea, numero, hecho, suma, sumaIncompleta, prevista } = afectada;
    const total = hecho + suma;
    const hayLectura = suma > 0 || sumaIncompleta;
    return (
        <tr>
            <td className="LeerPasosOrden__linea-numero">{numero}</td>
            <td>
                <div>{linea.sku} · {linea.articulo}</div>
                {linea.loteId && <small className="q-texto-secundario">{tAlmacen("orden.lote")} {linea.loteId}</small>}
            </td>
            <td className="LeerPasosOrden__linea-avance">
                {hayLectura && (
                    <span className="q-texto-secundario">
                        {hecho} + {suma}{sumaIncompleta ? "+?" : ""} →{" "}
                    </span>
                )}
                <QEtiqueta tamaño="md" variante={varianteAvance(total, prevista)} className="LeerPasosOrden__progreso">
                    {total}/{prevista}
                </QEtiqueta>
                <BarraAvance hecho={hecho} total={total} prevista={prevista} />
            </td>
        </tr>
    );
};

/** Líneas que tocan las lecturas: lo hecho, lo que suma lo leído y cómo quedarán. */
export const LineasAfectadas = ({ afectadas, titulo }: { afectadas: LineaAfectada[]; titulo: string }) => {
    if (afectadas.length === 0) return null;
    return (
        <section className="LeerPasosOrden__bloque">
            <h4 className="LeerPasosOrden__titulo-bloque">{titulo}</h4>
            <table className="LeerPasosOrden__lineas">
                <tbody>
                    {afectadas.map((a) => <FilaLinea key={a.linea.id} afectada={a} />)}
                </tbody>
            </table>
        </section>
    );
};

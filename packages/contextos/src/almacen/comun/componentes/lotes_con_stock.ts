import { DesgloseCajaStockUbicacion } from "#/almacen/ubicacion/diseño.ts";

export type LoteConStock = { lote: string; caducidad: string | null; cantidad: number };

/** Lotes con su caducidad y su total (sin los que suman cero), por caducidad y lote. */
export const lotesConStock = (desglose: DesgloseCajaStockUbicacion[]): LoteConStock[] => {
    const mapa = new Map<string, LoteConStock>();
    for (const d of desglose) {
        if (!d.idLote) continue;
        const l = mapa.get(d.idLote) ?? { lote: d.idLote, caducidad: d.caducidad, cantidad: 0 };
        l.cantidad += d.cantidad;
        mapa.set(d.idLote, l);
    }
    return Array.from(mapa.values())
        .filter((l) => l.cantidad !== 0)
        .sort((a, b) => (a.caducidad ?? "9999").localeCompare(b.caducidad ?? "9999") || a.lote.localeCompare(b.lote));
};

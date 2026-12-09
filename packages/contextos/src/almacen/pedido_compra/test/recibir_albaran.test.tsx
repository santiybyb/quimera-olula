import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { LineaPedidoCompra } from "../diseño.ts";
import { RecibirAlbaran } from "../vistas/recibir_albaran/RecibirAlbaran.tsx";

// El lote de verdad consulta la API: aquí basta con un campo que, al salir, da el lote escrito
// como nuevo (sin sku), o como registrado si se llama «L-EXISTE».
vi.mock("#/almacen/comun/componentes/Lote.tsx", () => ({
    Lote: ({ onChange, label }: { onChange: (o: unknown) => void; label: string }) => (
        <input
            aria-label={label}
            onBlur={(e) => {
                const v = e.target.value;
                onChange(v === "L-EXISTE"
                    ? { valor: v, descripcion: v, id: v, sku: "A1", caducidad: "2027-01-01" }
                    : { valor: v, descripcion: v });
            }}
        />
    ),
}));

const linea = (porLotes: boolean, id = "1"): LineaPedidoCompra => ({
    id, articuloId: `ART${id}`, sku: `A${id}`, descripcion: `Artículo ${id}`,
    cantidad: 10, cantidadRecibida: 0, cerrada: false, porLotes,
});

const detectada = (linea_pedido_id: string, cantidad: number) => ({
    linea_pedido_id, cantidad, lote_id: null, caducidad: null, tipo_caja_id: null,
    num_cajas: null, subcaja_compra_id: null, palet_num: null,
});

const recibir = (lineas: LineaPedidoCompra[], cantidades: number[]) =>
    render(
        <RecibirAlbaran
            publicar={vi.fn()}
            pedidoCompraId="P1"
            proveedorId="PR1"
            almacenId="ALM"
            lineasPedido={lineas}
            lineasDetectadas={lineas.map((l, i) => detectada(l.id, cantidades[i]))}
        />
    );

beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
});

describe("[recibir-albaran-lotes] recibir por línea y por lote", () => {
    test("un lote nuevo lleva el foco a su caducidad", () => {
        recibir([linea(true)], [4]);

        const lote = screen.getByLabelText("Lote");
        lote.focus();
        fireEvent.change(lote, { target: { value: "L-NUEVO" } });
        fireEvent.blur(lote);

        expect(document.activeElement).toBe(document.querySelector('input[name="caducidad"]'));
    });

    test("un lote ya registrado muestra su caducidad y no la pide", () => {
        recibir([linea(true)], [4]);

        const lote = screen.getByLabelText("Lote");
        fireEvent.change(lote, { target: { value: "L-EXISTE" } });
        fireEvent.blur(lote);

        expect(document.querySelector('input[name="caducidad"]')).toBeNull();
        expect(screen.getByText("2027-01-01")).toBeInTheDocument();
    });

    test("la recibida de una línea por lotes es la suma de sus lotes; la de una sin lotes se escribe", () => {
        recibir([linea(true, "1"), linea(false, "2")], [4, 7]);

        const filas = document.querySelectorAll("tr.recibir-fila-linea");
        expect(filas).toHaveLength(2);
        expect(filas[0].querySelector(".recibir-suma")?.textContent).toBe("4");
        expect(filas[1].querySelector(".recibir-suma")).toBeNull();
        expect(filas[1].querySelector("input")).not.toBeNull();
        expect(document.querySelectorAll("tr.recibir-fila-lote")).toHaveLength(1);
    });
});

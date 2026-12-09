import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OrdenAlmacen } from "../diseño.ts";
import { ordenNoEsMia, ordenVacia } from "../dominio.ts";

const adquirirOrden = vi.fn(async () => {});
vi.mock("../infraestructura.ts", () => ({ adquirirOrden: (...a: unknown[]) => adquirirOrden(...(a as [])) }));

const { AdquirirOrdenDetalle } = await import("../vistas/adquirir/AdquirirOrdenDetalle.tsx");

const orden = (idResponsable: string | null, estado = "PENDIENTE"): OrdenAlmacen =>
    ({ ...ordenVacia(), id: "T0000015", tipo: "TRASPASO", estado, idResponsable });

describe("[orden-adquirir] adquirir desde el detalle", () => {
    beforeEach(() => {
        localStorage.setItem("whoami", JSON.stringify({ usuario_id: "oscar" }));
        adquirirOrden.mockClear();
    });
    afterEach(() => localStorage.removeItem("whoami"));

    test("solo es mía si la tengo adquirida: libre o de otro, no se lee", () => {
        expect(ordenNoEsMia(orden("ana"))).toBe(true);
        expect(ordenNoEsMia(orden(null))).toBe(true);
        expect(ordenNoEsMia(orden("oscar"))).toBe(false);
    });

    test("libre: el botón con el usuario la adquiere sin preguntar", async () => {
        const onAdquirida = vi.fn();
        render(<AdquirirOrdenDetalle orden={orden(null)} onAdquirida={onAdquirida} />);

        fireEvent.click(screen.getByRole("button", { name: "Adquirir la orden para oscar" }));

        await waitFor(() => expect(onAdquirida).toHaveBeenCalled());
        expect(adquirirOrden).toHaveBeenCalledWith("T0000015", false);
    });

    test("de otro: pide confirmación y se la quita", async () => {
        const onAdquirida = vi.fn();
        render(<AdquirirOrdenDetalle orden={orden("ana")} onAdquirida={onAdquirida} />);
        expect(screen.getByText("La tiene ana")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Adquirir la orden para oscar" }));
        expect(adquirirOrden).not.toHaveBeenCalled();
        fireEvent.click(screen.getByText("Quedármela"));

        await waitFor(() => expect(onAdquirida).toHaveBeenCalled());
        expect(adquirirOrden).toHaveBeenCalledWith("T0000015", true);
    });

    test("propia: solo la marca del candado; terminada: nada", () => {
        const { container, rerender } = render(<AdquirirOrdenDetalle orden={orden("oscar")} onAdquirida={vi.fn()} />);
        expect(screen.queryByRole("button")).toBeNull();
        expect(container.textContent).toContain("oscar");

        rerender(<AdquirirOrdenDetalle orden={orden(null, "TERMINADA")} onAdquirida={vi.fn()} />);
        expect(container.textContent).toBe("");
    });
});

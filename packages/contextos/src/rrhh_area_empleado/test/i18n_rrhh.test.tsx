import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { metaTablaJornada } from "#/rrhh/registro_jornada/maestro/diseño.ts";
import { metaRegistroJornada, registroJornadaVacio, textoEstadoJornada } from "#/rrhh_comun/dominio.ts";
import { BotoneraJornadaBorrador } from "../registro_mi_jornada/detalle/BotoneraJornadaBorrador.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("RRHH (registro de jornada) en español e inglés", () => {
    test("las columnas del maestro se traducen al leerlas", async () => {
        expect(metaTablaJornada.map((c) => c.cabecera)).toEqual(
            ["Id", "Empleado", "Fecha", "Entrada", "Salida", "Estado", "Jornada"]);
        await cambiarIdioma("en");
        expect(metaTablaJornada.map((c) => c.cabecera)).toEqual(
            ["Id", "Employee", "Date", "Clock-in", "Clock-out", "Status", "Workday"]);
    });

    test("estados: se traduce lo que se ve, el valor guardado no cambia", async () => {
        expect(textoEstadoJornada("APROBADA")).toBe("Aprobada");
        await cambiarIdioma("en");
        expect(textoEstadoJornada("APROBADA")).toBe("Approved");
        expect(textoEstadoJornada("OTRO")).toBe("OTRO");
    });

    test("validaciones en el idioma activo", async () => {
        const jornada = { ...registroJornadaVacio, horaEntrada: "09:00", horaSalida: "08:00" };
        const validar = metaRegistroJornada.campos!.horaSalida!.validacion!;
        await cambiarIdioma("en");
        expect(validar(jornada)).toBe("The clock-out time cannot be earlier than the last recorded time");
    });

    test("un componente cambia de idioma en caliente", async () => {
        render(<BotoneraJornadaBorrador estadoBorrador="ACTIVA" onPausa={() => {}} onStop={() => {}} onPlay={() => {}} />);
        expect(screen.getByText("Pausar")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Pause")).toBeInTheDocument();
        expect(screen.getByText("Finish")).toBeInTheDocument();
    });
});

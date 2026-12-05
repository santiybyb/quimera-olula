import { queryPendientes } from "./infraestructura.ts";

describe("queryPendientes", () => {
    test("pide las hechas solo si se le dice", () => {
        expect(queryPendientes({ desde: "2026-12-07", hasta: "2026-12-13" }))
            .toBe("?desde=2026-12-07&hasta=2026-12-13");
        expect(queryPendientes({ desde: "2026-12-07", hasta: "2026-12-13", conHechas: true }))
            .toBe("?desde=2026-12-07&hasta=2026-12-13&con_hechas=true");
    });
});

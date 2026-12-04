import { MaestroConDetalleCalendario } from "./calendario/maestro/MaestroConDetalleCalendario.tsx";
import { ConfigEmpresa } from "./config/vistas/ConfigEmpresa.tsx";
import { MaestroConDetalleCentroTrabajo } from "./centro_trabajo/maestro/MaestroConDetalleCentroTrabajo.tsx";
import { MaestroConDetalleTurno } from "./turno/maestro/MaestroConDetalleTurno.tsx";
import { MaestroConDetalleEmpresa } from "./empresa/maestro/MaestroConDetalleEmpresa.tsx";

export class RouterFactoryEmpresaOlula {
    static router = {
        "empresa/calendario": MaestroConDetalleCalendario,
        "empresa/centro_trabajo": MaestroConDetalleCentroTrabajo,
        "empresa/config": ConfigEmpresa,
        "empresa/empresa": MaestroConDetalleEmpresa,
        "empresa/turno": MaestroConDetalleTurno,
    }
}

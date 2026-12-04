import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { puede } from "@olula/lib/dominio.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { useEffect, useMemo, useState } from "react";
import { CrearDivisa } from "../crear/CrearDivisa.tsx";
import { DetalleDivisa } from "../detalle/DetalleDivisa.tsx";
import { Divisa } from "../diseño.ts";
import { REGLA_DIVISA } from "../dominio.ts";
import { criteriaDivisasDefecto, metaFiltroDivisa, metaTablaDivisa } from "./diseño.ts";
import { getMaquina } from "./maquina.ts";
import {
  getTasasConversion,
  patchTasasConversion,
  TasaConversion,
} from "../../../comun/divisa/infraestructura.ts";

/** Divisas (Eneboo `divisas.ui`), en Organización > Tablas generales. */
export const MaestroConDetalleDivisa = () => {

    const [tasas, setTasas] = useState<TasaConversion[]>([]);

    const metaTablaConTasas = useMemo(() => {
      if (tasas.length === 0) {
        return metaTablaDivisa;
      }

      const columnaNueva = {
        id: "tasaConversionNueva",
        cabecera: "Nueva tasa",
        tipo: "numero" as const,
        render: (divisa: Divisa) => {
          const tasa = tasas.find(({ quote }) => quote === divisa.id);

          if (!tasa) return "—";

          return (
            <span style={{ color: "red", fontWeight: 600 }}>
              {tasa.rate.toLocaleString("es-ES")}
            </span>
          );
        },
      };

      const posicion = metaTablaDivisa.findIndex(
        ({ id }) => id === "tasaConversion"
      );

      return [
        ...metaTablaDivisa.slice(0, posicion + 1),
        columnaNueva,
        ...metaTablaDivisa.slice(posicion + 1),
      ];
    }, [tasas]);

    const criteriaInicial = useMemo(criteriaDivisasDefecto, []);

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        divisas: listaActivaEntidadesInicial<Divisa>(undefined, criteriaInicial),
    });

    const { estado, divisas } = ctx;

    const autorizado = puede(REGLA_DIVISA);

    const consultarDivisas = async () => {
      try {
        const respuesta = await getTasasConversion();
        setTasas(respuesta);
      } catch (error) {
        console.error("Error al consultar las divisas:", error);
      }
    };

    const actualizarDivisas = async () => {
      try {
        await patchTasasConversion(tasas);

        emitir("recarga_de_divisas_solicitada", divisas.criteria);

        setTasas([]);
      } catch (error) {
        console.error("Error al actualizar las divisas:", error);
      }
    };

    useEffect(() => {
        if (!autorizado) return;
        emitir("recarga_de_divisas_solicitada", divisas.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!autorizado) {
        return <p>No tienes permiso para ver las divisas.</p>;
    }

    return (
      <div className="Divisa">
        <MaestroDetalle<Divisa>
          seleccionada={divisas.activo}
          Maestro={
            <>
              <h2>Divisas</h2>
              <Listado<Divisa>
                metaTabla={metaTablaConTasas}
                metaFiltro={metaFiltroDivisa}
                criteria={divisas.criteria}
                modoInicial="tabla"
                entidades={divisas.lista}
                totalEntidades={divisas.total}
                seleccionada={divisas.activo}
                renderAcciones={() => (
                  <div className="maestro-botones">
                    <QBoton onClick={() => emitir("crear_divisa_solicitado")}>
                      Nueva divisa
                    </QBoton>

                    <QBoton onClick={consultarDivisas}>
                      Consultar divisas
                    </QBoton>

                    <QBoton
                      onClick={actualizarDivisas}
                      deshabilitado={tasas.length === 0}
                    >
                      Actualizar divisas
                    </QBoton>
                  </div>
                )}
                onSeleccion={(payload) =>
                  emitir("divisa_seleccionado", payload)
                }
                onCriteriaChanged={(payload) =>
                  emitir("criteria_cambiado", payload)
                }
                onSiguientePagina={(payload) =>
                  emitir("siguiente_pagina", payload)
                }
              />
            </>
          }
          Detalle={<DetalleDivisa id={divisas.activo} publicar={emitir} />}
        />

        {estado === "CREANDO" && <CrearDivisa publicar={emitir} />}
      </div>
    );
};
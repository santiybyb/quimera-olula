import { MetaTabla } from "@olula/componentes/index.js";
import { TiempoTarea } from "../diseño.ts";
import { articuloDelTiempo, tareaDelTiempo } from "../dominio.ts";
import { tProduccion } from "../../i18n/index.ts";

// Los id de columna son los campos de la API: con ellos se ordena y se filtra. Tiempos en minutos.
export const metaTablaTiempos: MetaTabla<TiempoTarea> = [
    { id: "tipo_centro_id", get cabecera() { return tProduccion("tiempo_tarea.tipoDeCentro"); }, ancho: "18%", render: (t) => t.tipoCentro || t.tipoCentroId },
    { id: "codigo_tarea", get cabecera() { return tProduccion("tiempo_tarea.tarea"); }, ancho: "34%", estilo: "destacado", render: tareaDelTiempo },
    { id: "articulo_id", get cabecera() { return tProduccion("comun.articulo"); }, ancho: "24%", render: articuloDelTiempo },
    { id: "coste_inicial", get cabecera() { return tProduccion("tiempo_tarea.inicial"); }, ancho: "12%", tipo: "numero", render: (t) => String(t.costeInicial ?? "") },
    { id: "coste_unidad", get cabecera() { return tProduccion("tiempo_tarea.porUnidad"); }, ancho: "12%", tipo: "numero", render: (t) => String(t.costeUnidad ?? "") },
];

import { PLANTILLA_FICHA } from "#/almacen/comun/fichas.ts";
import { FiltroUbicaciones, filtroUbicaciones } from "#/almacen/comun/dominio.ts";
import { PrecargaOpciones, QAutocompletar } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { RestAPI } from "@olula/lib/api/rest_api.js";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { tAlmacen } from "../../i18n/index.ts";


interface UbicacionProps extends FiltroUbicaciones {
  /** Plantilla de la URL de su ficha (↗); "" para no enlazar. */
  enlace?: string;
  descripcion?: string;
  valor: string;
  nombre?: string;
  label?: string;
  autoFocus?: boolean;
  ref?: React.RefObject<HTMLInputElement | null>;
  /** Con pocas ubicaciones posibles, selector en lugar de autocompletar; con una sola, fija. */
  precargar?: Omit<PrecargaOpciones, "clave">;
  onChange: (opcion: { valor: string; descripcion: string } | null) => void;
}

export const Ubicacion = ({
  enlace = PLANTILLA_FICHA.ubicacion,
  descripcion = "",
  valor,
  nombre = "ubicacion_id2",
  label = tAlmacen("comun.ubicacion"),
  zonaId,
  funcionZona,
  almacenId,
  precargar,
  onChange,
  ...props
}: UbicacionProps) => {
    const filtro = filtroUbicaciones({ zonaId, funcionZona, almacenId });

    const obtenerOpciones = async (texto: string, id?: string) => {
        const criteria: Criteria = {
            ...criteriaDefecto,
            // Por id no se filtra: el valor ya puesto se describe aunque no cumpla el filtro.
            filtro: id
                ? [["id", "=", id]]
                : [...filtro, ["codigo", "~", texto]],
            orden: ["codigo", "ASC"],
            ...(precargar && !id && texto === ""
                ? { paginacion: { pagina: 1, limite: precargar.umbral + 1 } }
                : {}),
        };

        const ubicaciones = await getTagsUbicacion(criteria);

        return ubicaciones.map((ubicacion) => ({
            valor: ubicacion.id,
            descripcion: ubicacion.codigo,
        }));
    };

    return (
        <QAutocompletar
            label={label}
            nombre={nombre}
            enlace={enlace}
            onChange={onChange}
            valor={valor}
            obtenerOpciones={obtenerOpciones}
            descripcion={descripcion}
            precargar={precargar && { ...precargar, clave: JSON.stringify(filtro) }}
            {...props}
        />
    );
};

// INFRAESTRUCTURA
interface TagUbicacionApi {
    id: string;
    codigo: string;
}

const url = `/almacen/ubicacion`;


const getTagsUbicacion = async (criteria: Criteria): Promise<TagUbicacionApi[]> => {

    const respuesta = await RestAPI.getQuery<TagUbicacionApi, TagUbicacionApi>(
        url,
        criteria,
    )
    return respuesta.datos
};

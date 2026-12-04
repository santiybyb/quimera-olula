import { Almacen } from "#/almacen/comun/componentes/Almacen.tsx";
import { useTAlmacen } from "#/almacen/i18n/index.ts";
import {
    CamposExtraLoteProps,
    CamposExtraLoteRecibidoProps,
    CamposExtraNuevoLoteProps,
} from "#/almacen/lote/campos_extra.tsx";
import { CampoFecha } from "#/produccion/comun/componentes/CampoFecha.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";

/** Alta del lote: almacén (obligatorio) y fecha disponible. */
export const CamposNuevoLoteLascunas = ({ modelo }: CamposExtraNuevoLoteProps) => {
    const t = useTAlmacen();
    return (
        <>
            <Almacen {...modelo.uiProps("almacenId")} />
            <CampoFecha label={t("lote.fechaDisponible")} {...modelo.uiProps("fechaDisponible")} />
        </>
    );
};

/** Ficha del lote: almacén y fecha disponible, editables con permiso. */
export const CamposLoteLascunas = ({ uiProps, editable }: CamposExtraLoteProps) => {
    const t = useTAlmacen();
    return (
        <>
            <Almacen {...uiProps("almacenId")} />
            <CampoFecha label={t("lote.fechaDisponible")} {...uiProps("fechaDisponible")} soloLectura={!editable} />
        </>
    );
};

/** Lote nuevo recibido en una línea de albarán de compra: su fecha disponible. */
export const CamposLoteRecibidoLascunas = ({ fechaDisponible, cambiar }: CamposExtraLoteRecibidoProps) => {
    const t = useTAlmacen();
    return (
        <QInput
            label={t("lote.fechaDisponible")}
            tipo="fecha"
            nombre="fecha_disponible_lote"
            valor={fechaDisponible}
            onChange={(valor) => cambiar({ fechaDisponible: valor ?? "" })}
        />
    );
};

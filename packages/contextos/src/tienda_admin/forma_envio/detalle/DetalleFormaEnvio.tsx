import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useEffect, useMemo } from "react";
import { FormaEnvioTienda } from "../diseño.ts";
import { edicionDeForma, esRecogida, metaEdicionFormaEnvio, TEXTO_ENTREGA_PADRES, textoTipo } from "../dominio.ts";
import { contextoDetalleFormaEnvioInicial, guardarDatos } from "./detalle.ts";
import "./DetalleFormaEnvio.css";
import { getMaquina } from "./maquina.ts";

export const DetalleFormaEnvio = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const { ctx, emitir } = useMaquina(getMaquina, contextoDetalleFormaEnvioInicial, publicar);

    useEffect(() => {
        emitir("forma_envio_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.forma.id) return null;

    return (
        <Detalle
            id={id}
            obtenerTitulo={(f: FormaEnvioTienda) => f.nombre}
            obtenerEstado={(f: FormaEnvioTienda) => (
                <QEtiqueta variante={esRecogida(f) ? "primario" : "gris"}>{textoTipo(f.tipo)}</QEtiqueta>
            )}
            setEntidad={() => {}}
            entidad={ctx.forma}
            cerrarDetalle={() => emitir("forma_envio_deseleccionada", null, true)}
        >
            <FormularioFormaEnvio forma={ctx.forma} publicar={emitir} />
        </Detalle>
    );
};

const FormularioFormaEnvio = ({ forma, publicar }: { forma: FormaEnvioTienda; publicar: EmitirEvento }) => {
    const { intentar } = useContext(ContextoError);
    const inicial = useMemo(() => edicionDeForma(forma), [forma]);
    const { modelo, uiProps, valido, modificado } = useModelo(metaEdicionFormaEnvio, inicial);

    const guardar = async () => {
        const guardado = await intentar(() => guardarDatos(forma, modelo)).catch(() => false);
        if (guardado) await publicar("forma_envio_guardada");
    };

    return (
        <div className="DetalleFormaEnvio">
            <quimera-formulario>
                <QInput label="Código" nombre="codigo" valor={forma.codigo} soloLectura />
                <QInput label="Tipo" nombre="tipo" valor={textoTipo(forma.tipo)} soloLectura />
                <QInput label="Nombre" {...uiProps("nombre")} />
                <QInput label="Descripción" {...uiProps("descripcion")} />
                {esRecogida(forma) && <QCheckbox label={TEXTO_ENTREGA_PADRES} {...uiProps("entregaPadres")} />}
                <QInput label="Orden" {...uiProps("orden")} />
                <QCheckbox label="Activa" {...uiProps("activo")} />
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={guardar} deshabilitado={!valido || !modificado}>
                    Guardar
                </QBoton>
            </div>
        </div>
    );
};

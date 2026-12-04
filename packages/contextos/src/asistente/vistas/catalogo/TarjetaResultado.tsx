import { z } from "zod";
import { CommonSchemas } from "@a2ui/web_core/v0_9";
import { createComponentImplementation } from "@a2ui/react/v0_9";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import "./TarjetaResultado.css";

// El backend envía `context: { ruta, parametros: { id } }` y el esquema estándar de A2UI no
// admite objetos como valor de contexto (@a2ui 0.10 lo valida y descartaría la tarjeta).
// Se reutiliza la descripción de CommonSchemas.Action para que el binder la siga tratando
// como acción y la convierta en callback.
const AccionNavegar = z
    .object({
        event: z.object({
            name: z.string(),
            context: z.record(z.unknown()).optional(),
        }),
    })
    .describe(CommonSchemas.Action.description ?? "");

export const TarjetaResultadoApi = {
    name: "TarjetaResultado",
    schema: z.object({
        titulo: CommonSchemas.DynamicString,
        detalles: z.array(z.object({ etiqueta: z.string(), valor: z.string() })).optional(),
        textoBoton: CommonSchemas.DynamicString.optional(),
        accion: AccionNavegar,
    }),
};

export const TarjetaResultado = createComponentImplementation(TarjetaResultadoApi, ({ props }) => (
    <div className="asistente-resultado">
        <p className="asistente-resultado__titulo">{String(props.titulo)}</p>
        {props.detalles && props.detalles.length > 0 && (
            <dl className="asistente-resultado__detalles">
                {props.detalles.map((d, i) => (
                    <div className="asistente-resultado__fila" key={i}>
                        <dt>{d.etiqueta}</dt>
                        <dd>{d.valor}</dd>
                    </div>
                ))}
            </dl>
        )}
        <div className="asistente-resultado__acciones">
            <QBoton exito onClick={props.accion as unknown as () => void}>
                {String(props.textoBoton ?? "Ver detalle")}
            </QBoton>
        </div>
    </div>
));

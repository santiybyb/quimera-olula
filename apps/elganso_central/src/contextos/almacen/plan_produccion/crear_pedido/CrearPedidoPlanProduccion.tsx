import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useForm } from "@olula/lib/useForm.ts";
import { useCallback, useMemo } from "react";
import { CabeceraPlanProduccion, LineaPlanProduccion } from "../diseño.ts";
import { resumenPedido } from "../dominio.ts";
import { postPedidoPlanProduccion } from "../infraestructura.ts";
import "./CrearPedidoPlanProduccion.css";

/**
 * Confirma y crea el pedido de proveedor de las líneas seleccionadas de la rejilla.
 * Si la selección no se puede pedir, explica el motivo. Emite "pedido_creado" (con
 * el pedido) o "creacion_de_pedido_cancelada".
 */
export const CrearPedidoPlanProduccion = ({
    plan,
    lineas,
    rejillaSinGuardar,
    publicar,
}: {
    plan: CabeceraPlanProduccion;
    lineas: LineaPlanProduccion[];
    rejillaSinGuardar: boolean;
    publicar: EmitirEvento;
}) => {
    const { resumen, motivo } = useMemo(() => {
        try {
            return { resumen: resumenPedido(lineas, rejillaSinGuardar), motivo: null };
        } catch (e) {
            return { resumen: null, motivo: (e as Error).message };
        }
    }, [lineas, rejillaSinGuardar]);

    const crear_ = useCallback(async () => {
        const pedido = await postPedidoPlanProduccion(plan.id, lineas.map((l) => l.id!));
        publicar("pedido_creado", pedido);
    }, [plan.id, lineas, publicar]);

    const cancelar_ = useCallback(() => publicar("creacion_de_pedido_cancelada"), [publicar]);

    const [crear, cancelar] = useForm(crear_, cancelar_);

    return (
        <QModal abierto={true} nombre="crearPedidoPlanProduccion" titulo="Crear pedido de proveedor" onCerrar={cancelar}>
            <div className="CrearPedidoPlanProduccion">
                {resumen ? (
                    <>
                        <p>
                            Se creará un pedido a <strong>{resumen.proveedor}</strong>
                            {resumen.almacen && <> para el almacén <strong>{resumen.almacen}</strong></>} con{" "}
                            {resumen.lineas.length} referencias y {resumen.unidades} unidades, una línea por talla.
                        </p>
                        <ul className="crear-pedido-referencias">
                            {resumen.lineas.map((l) => (
                                <li key={l.referencia}>{l.referencia} {l.descripcion}</li>
                            ))}
                        </ul>
                        <div className="botones maestro-botones">
                            <QBoton variante="borde" onClick={cancelar}>Cancelar</QBoton>
                            <QBoton onClick={crear}>Crear pedido</QBoton>
                        </div>
                    </>
                ) : (
                    <>
                        <p role="alert">No se puede crear el pedido. {motivo}.</p>
                        <div className="botones maestro-botones">
                            <QBoton onClick={cancelar}>Cerrar</QBoton>
                        </div>
                    </>
                )}
            </div>
        </QModal>
    );
};

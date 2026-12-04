import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { AccionesContacto } from "../../comun/componentes/AccionesContacto.tsx";
import { ModalProcesando } from "../../comun/componentes/ModalProcesando.tsx";
import { Posicion } from "../../comun/geolocalizacion.ts";
import { rutasSmartsales } from "../../comun/rutas.ts";
import { ClienteCampania, DatosContacto, TareaEnCurso, TipoContacto } from "../diseño.ts";
import { avisoFaltaContacto, enlaceContacto, tiposContacto } from "../dominio.ts";
import { contactarCliente, prepararContacto } from "../infraestructura.ts";

type Props = {
    cliente: ClienteCampania;
    posicion: Posicion | null;
};

const SIN_DATOS: DatosContacto = { telefono: null, email: null };

// "Contactar" a un cliente de la campaña: pide el tipo de tarea, la crea para hoy ya en curso y abre el
// teléfono, el correo o WhatsApp (la visita abre su pantalla). Si ya hay otra tarea en curso, avisa sin crear
// nada; si al cliente le falta el teléfono o el email, avisa y deja continuar igualmente.
export const ContactarCliente = ({ cliente, posicion }: Props) => {
    const { intentar } = useContext(ContextoError);
    const navigate = useNavigate();
    const [abierto, setAbierto] = useState(false);
    const [enCurso, setEnCurso] = useState<TareaEnCurso | null>(null);
    const [datos, setDatos] = useState<DatosContacto>(SIN_DATOS);
    const [sinDato, setSinDato] = useState<{ tipo: TipoContacto; aviso: string } | null>(null);
    const [procesando, setProcesando] = useState(false);

    const abrir = async () => {
        setProcesando(true);
        try {
            const preparacion = await intentar(() => prepararContacto(cliente.idTrato));
            setEnCurso(preparacion.enCurso);
            setDatos(preparacion.datos);
            setSinDato(null);
            setAbierto(true);
        } finally {
            setProcesando(false);
        }
    };

    const contactar = async (tipo: TipoContacto) => {
        setProcesando(true);
        try {
            const creado = await intentar(() => contactarCliente(cliente.idTrato, tipo, posicion));
            const enlace = enlaceContacto(tipo, creado);
            if (enlace) {
                if (tipo === "Whatsapp") window.open(enlace, "_blank", "noopener");
                else window.location.href = enlace;
            }
            navigate(rutasSmartsales.tarea(creado.idTarea));
        } finally {
            setProcesando(false);
        }
    };

    const elegir = (tipo: TipoContacto) => {
        const aviso = avisoFaltaContacto(tipo, datos);
        if (aviso) setSinDato({ tipo, aviso });
        else contactar(tipo).catch(() => undefined);
    };

    const contenido = () => {
        if (enCurso) {
            return (
                <>
                    <p>
                        Ya tienes una tarea en curso: <strong>{enCurso.titulo}</strong>. Finalízala antes de contactar a otro cliente.
                    </p>
                    <div className="acciones">
                        <QBoton variante="borde" onClick={() => setAbierto(false)}>
                            Cancelar
                        </QBoton>
                        <QBoton enlace={rutasSmartsales.tarea(enCurso.id)}>Ir a la tarea en curso</QBoton>
                    </div>
                </>
            );
        }
        if (sinDato) {
            return (
                <>
                    <p>
                        {sinDato.aviso} Si continúas, se crea la tarea en curso y se abre su pantalla, sin abrir{" "}
                        {sinDato.tipo === "Email" ? "el correo" : sinDato.tipo === "Whatsapp" ? "WhatsApp" : "el teléfono"}.
                    </p>
                    <div className="acciones">
                        <QBoton variante="borde" onClick={() => setSinDato(null)} deshabilitado={procesando}>
                            Elegir otro
                        </QBoton>
                        <QBoton onClick={() => contactar(sinDato.tipo).catch(() => undefined)} deshabilitado={procesando}>
                            Continuar igualmente
                        </QBoton>
                    </div>
                </>
            );
        }
        return (
            <>
                <p>¿Cómo vas a contactarlo? Se crea la tarea para ahora y queda en curso.</p>
                <AccionesContacto
                    acciones={tiposContacto.map(({ tipo, texto, icono }) => ({
                        icono,
                        texto,
                        onClick: () => elegir(tipo),
                        atenuada: !!avisoFaltaContacto(tipo, datos),
                        deshabilitada: procesando,
                    }))}
                />
            </>
        );
    };

    return (
        <>
            <QBoton variante="borde" tamaño="pequeño" onClick={() => abrir().catch(() => undefined)} deshabilitado={procesando}>
                Contactar
            </QBoton>
            <ModalProcesando
                procesando={procesando}
                nombre={`contactar_${cliente.idTrato}`}
                titulo={`Contactar a ${cliente.nombre}`}
                abierto={abierto}
                onCerrar={() => setAbierto(false)}
            >
                <div className="dialogo contactar">{contenido()}</div>
            </ModalProcesando>
        </>
    );
};

import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/moleculas/qacciones.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { descargarDocumento } from "@olula/lib/api/documentos.ts";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { puede } from "@olula/lib/dominio.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useCallback, useContext, useEffect, useState } from "react";
import { BorrarModelo347 } from "../borrar/BorrarModelo347.tsx";
import { Modelo347, ResultadoCalculoModelo347 } from "../diseño.ts";
import {
    etiquetaModelo347,
    nombreFicheroModelo347,
    nombreInformeModelo347,
    REGLA_MODELO_347,
    textoResultadoCalculo,
} from "../dominio.ts";
import { getFicheroModelo347, getHojaModelo347, getReportModelo347 } from "../infraestructura.ts";
import { CalcularModelo347 } from "./CalcularModelo347.tsx";
import { contextoDetalleModelo347Inicial, guardarModelo347, metaModelo347 } from "./detalle.ts";
import "./DetalleModelo347.css";
import { getMaquina } from "./maquina.ts";
import { RegistrosModelo347 } from "./registros/RegistrosModelo347.tsx";
import { TabGeneral } from "./TabGeneral.tsx";
import { useTContabilidad } from "../../i18n/index.ts";

export const DetalleModelo347 = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTContabilidad();
    const { intentar } = useContext(ContextoError);
    const { ctx, emitir } = useMaquina(getMaquina, contextoDetalleModelo347Inicial, publicar);
    const [mensaje, setMensaje] = useState<string | null>(null);
    // Cambia tras calcular: la pestaña de registros vuelve a leerlos.
    const [version, setVersion] = useState(0);

    const autoGuardar = useCallback(
        async (modelo: Modelo347) => {
            await guardarModelo347(ctx, modelo);
            await emitir("modelo_347_guardado");
        },
        [ctx, emitir]
    );

    const formModelo = useModelo(metaModelo347, ctx.modelo, autoGuardar);
    const { estado, modelo } = ctx;

    useEffect(() => {
        emitir("modelo_347_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const onCalculado = useCallback((resultado: ResultadoCalculoModelo347) => {
        setVersion((v) => v + 1);
        setMensaje(textoResultadoCalculo(resultado));
    }, []);

    const descargarFichero = useCallback(async () => {
        const blob = await intentar(() => getFicheroModelo347(modelo.id));
        await descargarDocumento(blob, nombreFicheroModelo347(modelo));
    }, [intentar, modelo]);

    const imprimir = useCallback(async (formato: "pdf" | "xlsx") => {
        const blob = await intentar(() =>
            formato === "pdf" ? getReportModelo347(modelo.id) : getHojaModelo347(modelo.id));
        await descargarDocumento(blob, nombreInformeModelo347(modelo, formato));
    }, [intentar, modelo]);

    if (!modelo.id) return null;

    const autorizado = puede(REGLA_MODELO_347);
    const acciones = [
        {
            texto: t("modelo_347.calcularRegistros"),
            onClick: () => emitir("calculo_solicitado"),
            deshabilitado: !autorizado,
            principal: true,
        },
        {
            texto: t("modelo_347.descargarFichero"),
            onClick: descargarFichero,
            deshabilitado: !autorizado || modelo.totalEntidades === 0,
        },
        {
            texto: t("modelo_347.imprimirPdf"),
            onClick: () => imprimir("pdf"),
            deshabilitado: !autorizado,
        },
        {
            texto: t("modelo_347.exportarExcel"),
            onClick: () => imprimir("xlsx"),
            deshabilitado: !autorizado,
        },
        {
            texto: t("modelo_347.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            deshabilitado: !autorizado,
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={etiquetaModelo347}
            setEntidad={() => {}}
            entidad={modelo}
            cerrarDetalle={() => emitir("modelo_347_deseleccionado", null, true)}
        >
            <div className="DetalleModelo347">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={acciones} vertical />
                </div>
                <Tabs children={[
                    <Tab
                        label={t("modelo_347.general")}
                        key="tab-general"
                        children={<TabGeneral form={formModelo} modelo={modelo} />}
                    />,
                    <Tab
                        label={t("modelo_347.registros")}
                        key="tab-registros"
                        children={
                            <RegistrosModelo347
                                modelo={modelo}
                                version={version}
                                onCambiado={() => emitir("modelo_347_guardado")}
                            />
                        }
                    />,
                ]} />
            </div>

            {estado === "CONFIRMANDO_CALCULO" && (
                <CalcularModelo347 modelo={modelo} publicar={emitir} onCalculado={onCalculado} />
            )}
            {estado === "BORRANDO" && <BorrarModelo347 modelo={modelo} publicar={emitir} />}
            {mensaje !== null && (
                <QModalConfirmacion
                    nombre="resultadoModelo347"
                    abierto={true}
                    titulo={t("modelo_347.titulo")}
                    mensaje={mensaje}
                    mostrarCancelar={false}
                    onCerrar={() => setMensaje(null)}
                    onAceptar={() => setMensaje(null)}
                />
            )}
        </Detalle>
    );
};

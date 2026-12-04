import { useAplicarImpuestoDefecto } from "#/almacen/config/useImpuestoDefecto.ts";
import { ArticuloLinea, CamposArticuloLinea } from "#/ventas/comun/componentes/articulo_linea/ArticuloLinea.tsx";
import { GrupoIvaProducto } from "#/ventas/comun/componentes/grupo_iva_producto.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { plugin } from "@olula/lib/dominio.js";
import { useForm } from "@olula/lib/useForm.js";
import { ProcesarEvento } from "@olula/lib/useMaquina.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useState } from "react";
import type { ModeloNuevaLinea } from "../../venta/diseño.ts";
import { postLinea, queryNuevaLinea } from "../infraestructura.ts";
import "./CrearLinea.css";
import {
    camposConCambiosServidor,
    metaNuevaLinea,
    nuevaLineaInicial,
} from "./dominio.ts";
import { useTVentas } from "../../i18n/index.ts";

export const CrearLinea = ({
  albaranId,
  publicar,
}: {
  albaranId: string;
  publicar: ProcesarEvento;
}) => {
    const t = useTVentas();
    const onModeloListo = useCallback(
        async (nuevaLinea: ModeloNuevaLinea, campo?: string) => {
            if (campo && !(camposConCambiosServidor as readonly string[]).includes(campo)) return;
            const resultado = await queryNuevaLinea(albaranId, nuevaLinea);
            if (resultado.porLotes) {
                return { ...resultado, cantidad: 0 };
            }
            return resultado;
        },
        [albaranId]
    );

    const lineaArticulo = useModelo(metaNuevaLinea, nuevaLineaInicial, onModeloListo);
    useAplicarImpuestoDefecto(lineaArticulo, "idGrupoIvaProducto", "linea");
    const linea = lineaArticulo.modelo;

    const onArticuloCambiado = useCallback(
        async (cambios: Partial<CamposArticuloLinea>) => {
            const extra = cambios.idArticulo !== undefined ? { pvpUnitario: null } : {};
            const extra2 = cambios.porLotes ? { cantidad: 0 } : {};
            lineaArticulo.set({ ...linea, ...cambios, ...extra, ...extra2 });
        },
        [linea, lineaArticulo]
    );

    const crear_ = useCallback(async () => {
        const porLotes = lineaArticulo.modelo.porLotes;
        const modelo = porLotes
            ? { ...lineaArticulo.modelo, cantidad: 0 }
            : lineaArticulo.modelo;
        const lineaConId = await postLinea(albaranId, modelo);
        publicar(porLotes ? "linea_por_lotes_creada" : "linea_creada", lineaConId);
    }, [lineaArticulo, albaranId, publicar]);

    const cancelar_ = useCallback(
        () => publicar("crear_linea_cancelado"),
        [publicar]
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const valido = lineaArticulo.valido;
    const [mostrarMas, setMostrarMas] = useState(false);
    const libre = linea.tipoArticulo === "libre";
    const ivaIncluidoActivo = plugin("iva_incluido") === "activo";
    const porLotes = !!linea.porLotes;
    console.log("LINEA", linea, porLotes);

    return (
        <QModal
            abierto={true}
            nombre="crear_linea_albaran"
            titulo={t("documento.formLinea.crear")}
            onCerrar={cancelar}
        >
            <div className="CrearLinea">
                <quimera-formulario>
                    <ArticuloLinea
                        tipoArticulo={linea.tipoArticulo}
                        idArticulo={linea.idArticulo}
                        descripcionArticulo={linea.descripcionArticulo}
                        descripcion={linea.descripcion ?? ""}
                        porLotes={porLotes}
                        nombre="idArticulo_nueva_linea_albaran"
                        onChange={onArticuloCambiado}
                    />
                    {porLotes ? (
                        <p className="aviso-por-lotes">{t("comun.articuloPorLotes")}</p>
                    ) : (
                        <QInput label={t("documento.formLinea.cantidad")} {...lineaArticulo.uiProps("cantidad")} />
                    )}
                    <QInput label={t("documento.formLinea.pvpUnitario")} {...lineaArticulo.uiProps("pvpUnitario")} />
                    <QInput label={t("documento.formLinea.total")} {...lineaArticulo.uiProps("pvpTotal")} />

                    <div className="mostrar-mas-fila">
                        <button
                            type="button"
                            className="mostrar-mas-btn"
                            onClick={() => setMostrarMas((v) => !v)}
                        >
                            {mostrarMas ? t("documento.formLinea.menosOpciones") : t("documento.formLinea.masOpciones")}
                        </button>
                    </div>

                    {mostrarMas && (
                        <>
                            <div className="seccion-separador">{t("comun.seccionDescuento")}</div>
                            <QInput label={t("documento.formLinea.descuento")} {...lineaArticulo.uiProps("dtoPorcentual")} />
                            <QInput label={t("documento.formLinea.dtoLineal")} {...lineaArticulo.uiProps("dtoLineal")} />

                            <div className="seccion-separador">{t("comun.seccionImpuestos")}</div>
                            <GrupoIvaProducto {...lineaArticulo.uiProps("idGrupoIvaProducto")} soloLectura={!libre} />
                            <QInput label={t("documento.formLinea.iva")} {...lineaArticulo.uiProps("tipoIva")} soloLectura />
                            <QInput label={t("documento.formLinea.recargo")} {...lineaArticulo.uiProps("tipoRecargo")} soloLectura />
                            {ivaIncluidoActivo &&
                                <QCheckbox label={t("documento.formLinea.ivaIncluido")} {...lineaArticulo.uiProps("ivaIncluido")} soloLectura={!libre} />
                            }
                            <QInput label={t("documento.formLinea.irpf")} {...lineaArticulo.uiProps("tipoIrpf")} />
                        </>
                    )}
                </quimera-formulario>
                <div className="botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {porLotes ? t("documento.formLinea.anadirCantidades") : t("documento.formLinea.crearBoton")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};

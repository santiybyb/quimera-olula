import { beforeEach, describe, expect, test, vi } from "vitest";
import { DatosCheckout, DireccionCheckout } from "#/tienda_online/checkout/diseño.ts";
import { ContextoCheckout } from "#/tienda_online/checkout/detalle/diseño.ts";

const patchDatosCheckout = vi.fn();
const postIniciarPago = vi.fn();
const postConfirmarPedido = vi.fn();
const obtenerToken = vi.fn();
const recargarCarrito = vi.fn();
const olvidarCarrito = vi.fn();
const obtenerCarrito = vi.fn();
const codigoStoreViewActivo = vi.fn();
const redirigirA = vi.fn();
const getCuenta = vi.fn();
const getPaises = vi.fn();

vi.mock("#/tienda_online/checkout/infraestructura.ts", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    patchDatosCheckout: (token: string, body: unknown) => patchDatosCheckout(token, body),
    postIniciarPago: (token: string) => postIniciarPago(token),
    postConfirmarPedido: (token: string) => postConfirmarPedido(token),
}));

vi.mock("#/tienda_online/comun/carrito_store.ts", () => ({
    obtenerToken: () => obtenerToken(),
    recargarCarrito: () => recargarCarrito(),
    olvidarCarrito: () => olvidarCarrito(),
    obtenerCarrito: () => obtenerCarrito(),
}));

vi.mock("#/tienda_online/comun/storeview.ts", () => ({
    codigoStoreViewActivo: () => codigoStoreViewActivo(),
}));

vi.mock("#/tienda_online/cuenta/infraestructura.ts", () => ({
    getCuenta: () => getCuenta(),
    getPaises: () => getPaises(),
}));

vi.mock("#/tienda_online/checkout/navegacion.ts", () => ({
    redirigirA: (url: string) => redirigirA(url),
}));

const { cambiarDatos, cargarCuenta, confirmarPedido, elegirDireccion, guardarDatos, iniciarPago, volverADatos } = await import(
    "#/tienda_online/checkout/detalle/detalle.ts"
);
const { getMaquina } = await import("#/tienda_online/checkout/detalle/maquina.ts");

const direccion: DireccionCheckout = {
    nombreVia: "Mayor",
    tipoVia: null,
    numero: null,
    otros: null,
    codPostal: "28001",
    ciudad: "Madrid",
    provincia: null,
    paisId: "ES",
    telefono: null,
};

const datos: DatosCheckout = {
    email: "ana@example.com",
    nombre: "Ana",
    idFiscal: null,
    telefono: null,
    direccionFacturacion: direccion,
    envioDistinto: false,
    direccionEnvio: { ...direccion, nombreVia: "", codPostal: "", ciudad: "", paisId: "" },
    idFormaEnvio: 1,
    idFormaPago: 11,
};

const contexto = (estado: ContextoCheckout["estado"], d: DatosCheckout = datos): ContextoCheckout => ({
    estado,
    datos: d,
    errores: {},
    error: null,
    cuentaCargada: true,
    cuenta: null,
    paises: [],
    idDireccionFacturacion: null,
    idDireccionEnvio: null,
});

type Resultado = ContextoCheckout | [ContextoCheckout, unknown[]];
const ctxDe = (r: Resultado): ContextoCheckout => (Array.isArray(r) ? r[0] : r);

const errorApi = (estado: number, descripcion = "texto del backend") => ({
    nombre: "Error",
    descripcion,
    estado,
});

beforeEach(() => {
    patchDatosCheckout.mockReset();
    postIniciarPago.mockReset();
    postConfirmarPedido.mockReset();
    obtenerToken.mockReset();
    recargarCarrito.mockReset();
    olvidarCarrito.mockReset();
    obtenerCarrito.mockReset();
    codigoStoreViewActivo.mockReset();
    redirigirA.mockReset();
    sessionStorage.clear();
    obtenerToken.mockReturnValue("tok-1");
    recargarCarrito.mockResolvedValue(undefined);
    codigoStoreViewActivo.mockReturnValue("sanhigia_es");
});

describe("[checkout-datos-03] Con errores de validación no se avanza", () => {
    test("checkout_datos_03_con_errores_vuelve_a_datos_con_errores_y_sin_llamar_a_la_api", async () => {
        const r = ctxDe(await guardarDatos(contexto("GUARDANDO", { ...datos, email: "", nombre: "" })));

        expect(r.estado).toBe("DATOS");
        expect(r.errores.email).toBeTruthy();
        expect(r.errores.nombre).toBeTruthy();
        expect(patchDatosCheckout).not.toHaveBeenCalled();
    });
});

describe("[checkout-maquina-01] [DATOS] continuar → GUARDANDO → REVISION", () => {
    test("checkout_maquina_01_envia_el_patch_con_snake_case_y_recarga", async () => {
        patchDatosCheckout.mockResolvedValue(undefined);

        await guardarDatos(contexto("GUARDANDO"));

        expect(patchDatosCheckout).toHaveBeenCalledOnce();
        const [token, body] = patchDatosCheckout.mock.calls[0];
        expect(token).toBe("tok-1");
        expect(body.email).toBe("ana@example.com");
        expect(body.direccion_facturacion.nombre_via).toBe("Mayor");
        expect(body.direccion_envio).toBeNull();
        expect(recargarCarrito).toHaveBeenCalledOnce();
    });

    test("checkout_maquina_01_pasa_a_revision_sin_errores", async () => {
        patchDatosCheckout.mockResolvedValue(undefined);

        const r = ctxDe(await guardarDatos(contexto("GUARDANDO")));

        expect(r.estado).toBe("REVISION");
        expect(r.errores).toEqual({});
        expect(r.error).toBeNull();
        expect(r.datos).toEqual(datos);
    });
});

describe("[checkout-maquina-02] [GUARDANDO] error → DATOS", () => {
    test("checkout_maquina_02_400_muestra_el_texto_del_backend", async () => {
        patchDatosCheckout.mockRejectedValue(errorApi(400, "El email no es válido"));

        const r = ctxDe(await guardarDatos(contexto("GUARDANDO")));

        expect(r.estado).toBe("DATOS");
        expect(r.error).toBe("El email no es válido");
        expect(olvidarCarrito).not.toHaveBeenCalled();
        expect(recargarCarrito).not.toHaveBeenCalled();
    });

    test.each([404, 409])("checkout_maquina_02_%i_olvida_el_carrito_y_avisa", async (estado) => {
        patchDatosCheckout.mockRejectedValue(errorApi(estado));

        const r = ctxDe(await guardarDatos(contexto("GUARDANDO")));

        expect(olvidarCarrito).toHaveBeenCalledOnce();
        expect(r.estado).toBe("DATOS");
        expect(r.error).toBe("Este carrito ya no está disponible");
    });
});

describe("[checkout-maquina-04] [REVISION] pagar → PAGANDO → REDIRIGIENDO", () => {
    test("checkout_maquina_04_envia_el_post_de_pago_con_el_token_del_almacen", async () => {
        postIniciarPago.mockResolvedValue("https://pasarela/x");

        await iniciarPago(contexto("PAGANDO"));

        expect(postIniciarPago).toHaveBeenCalledWith("tok-1");
    });

    test("checkout_maquina_04_guarda_el_token_en_session_storage_bajo_la_clave_del_storeview", async () => {
        postIniciarPago.mockResolvedValue("https://pasarela/x");

        await iniciarPago(contexto("PAGANDO"));

        expect(sessionStorage.getItem("tienda_online.pago_en_curso.sanhigia_es")).toBe("tok-1");
    });

    test("checkout_maquina_04_redirige_a_la_url_recibida_y_pasa_a_redirigiendo", async () => {
        postIniciarPago.mockResolvedValue("https://pasarela/x");

        const r = ctxDe(await iniciarPago(contexto("PAGANDO")));

        expect(redirigirA).toHaveBeenCalledExactlyOnceWith("https://pasarela/x");
        expect(r.estado).toBe("REDIRIGIENDO");
    });

    test("checkout_maquina_04_guarda_el_token_antes_de_redirigir", async () => {
        postIniciarPago.mockResolvedValue("https://pasarela/x");
        let guardadoAlRedirigir: string | null = null;
        redirigirA.mockImplementation(() => {
            guardadoAlRedirigir = sessionStorage.getItem("tienda_online.pago_en_curso.sanhigia_es");
        });

        await iniciarPago(contexto("PAGANDO"));

        expect(guardadoAlRedirigir).toBe("tok-1");
    });
});

describe("[checkout-maquina-05] [PAGANDO] error 400 → DATOS", () => {
    test("checkout_maquina_05_muestra_el_texto_del_backend_y_recarga", async () => {
        postIniciarPago.mockRejectedValue(errorApi(400, "Stock insuficiente: REF1"));

        const r = ctxDe(await iniciarPago(contexto("PAGANDO")));

        expect(r.estado).toBe("DATOS");
        expect(r.error).toBe("Stock insuficiente: REF1");
        expect(recargarCarrito).toHaveBeenCalledOnce();
    });

    test("checkout_maquina_05_no_redirige_ni_guarda_token", async () => {
        postIniciarPago.mockRejectedValue(errorApi(400));

        await iniciarPago(contexto("PAGANDO"));

        expect(redirigirA).not.toHaveBeenCalled();
        expect(sessionStorage.getItem("tienda_online.pago_en_curso.sanhigia_es")).toBeNull();
    });
});

describe("[checkout-maquina-06] [PAGANDO] otro error → REVISION", () => {
    const MENSAJE = "No se ha podido iniciar el pago. Inténtalo de nuevo.";

    test("checkout_maquina_06_500_vuelve_a_revision_con_mensaje_generico", async () => {
        postIniciarPago.mockRejectedValue(errorApi(500, "fallo pasarela"));

        const r = ctxDe(await iniciarPago(contexto("PAGANDO")));

        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe(MENSAJE);
        expect(olvidarCarrito).not.toHaveBeenCalled();
        expect(redirigirA).not.toHaveBeenCalled();
    });

    test("checkout_maquina_06_error_sin_estado_vuelve_a_revision", async () => {
        postIniciarPago.mockRejectedValue(new Error("red"));

        const r = ctxDe(await iniciarPago(contexto("PAGANDO")));

        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe(MENSAJE);
    });

    test.each([404, 409])("checkout_maquina_06_%i_ademas_olvida_el_carrito", async (estado) => {
        postIniciarPago.mockRejectedValue(errorApi(estado));

        const r = ctxDe(await iniciarPago(contexto("PAGANDO")));

        expect(olvidarCarrito).toHaveBeenCalledOnce();
        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe(MENSAJE);
    });
});

describe("[checkout-maquina-08] [REVISION] confirmar → CONFIRMANDO → CONFIRMADO_OK", () => {
    test("checkout_maquina_08_envia_el_post_de_confirmar_con_el_token_del_almacen", async () => {
        postConfirmarPedido.mockResolvedValue(undefined);

        await confirmarPedido(contexto("CONFIRMANDO"));

        expect(postConfirmarPedido).toHaveBeenCalledWith("tok-1");
        expect(postIniciarPago).not.toHaveBeenCalled();
    });

    test("checkout_maquina_08_guarda_el_token_y_navega_a_checkout_ok", async () => {
        postConfirmarPedido.mockResolvedValue(undefined);
        let guardadoAlNavegar: string | null = null;
        redirigirA.mockImplementation(() => {
            guardadoAlNavegar = sessionStorage.getItem("tienda_online.pago_en_curso.sanhigia_es");
        });

        const r = ctxDe(await confirmarPedido(contexto("CONFIRMANDO")));

        expect(guardadoAlNavegar).toBe("tok-1");
        expect(redirigirA).toHaveBeenCalledExactlyOnceWith("/checkout/ok");
        expect(r.estado).toBe("CONFIRMADO_OK");
        expect(r.error).toBeNull();
    });
});

describe("[checkout-maquina-09] [CONFIRMANDO] error 400 → DATOS y otro error → REVISION", () => {
    const MENSAJE = "No se ha podido confirmar el pedido. Inténtalo de nuevo.";

    test("checkout_maquina_09_400_vuelve_a_datos_con_el_texto_del_backend_y_recarga", async () => {
        postConfirmarPedido.mockRejectedValue(errorApi(400, "Stock insuficiente: REF1"));

        const r = ctxDe(await confirmarPedido(contexto("CONFIRMANDO")));

        expect(r.estado).toBe("DATOS");
        expect(r.error).toBe("Stock insuficiente: REF1");
        expect(recargarCarrito).toHaveBeenCalledOnce();
        expect(redirigirA).not.toHaveBeenCalled();
        expect(sessionStorage.getItem("tienda_online.pago_en_curso.sanhigia_es")).toBeNull();
    });

    test("checkout_maquina_09_500_vuelve_a_revision_con_mensaje_generico", async () => {
        postConfirmarPedido.mockRejectedValue(errorApi(500));

        const r = ctxDe(await confirmarPedido(contexto("CONFIRMANDO")));

        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe(MENSAJE);
        expect(olvidarCarrito).not.toHaveBeenCalled();
    });

    test.each([404, 409])("checkout_maquina_09_%i_ademas_olvida_el_carrito", async (estado) => {
        postConfirmarPedido.mockRejectedValue(errorApi(estado));

        const r = ctxDe(await confirmarPedido(contexto("CONFIRMANDO")));

        expect(olvidarCarrito).toHaveBeenCalledOnce();
        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe(MENSAJE);
    });
});

const direccionCuenta = (id: string, extra: object = {}) => ({
    id, nombreVia: `Calle ${id}`, numero: "1", codPostal: "28001", ciudad: "Madrid",
    provincia: null, paisId: "ES", envio: false, facturacion: false, ...extra,
});

const cuenta = {
    email: "cuenta@example.com",
    nombre: "Cuenta",
    idFiscal: "12345678Z",
    telefono: "600123456",
    clienteId: "C1",
    direcciones: [
        direccionCuenta("1", { facturacion: true }),
        direccionCuenta("2", { envio: true }),
    ],
};

const vacios: DatosCheckout = {
    ...datos,
    email: "",
    nombre: "",
    direccionFacturacion: { ...direccion, nombreVia: "", codPostal: "", ciudad: "" },
};

describe("[checkout-cuenta-01] Carga de la cuenta", () => {
    beforeEach(() => {
        getCuenta.mockReset();
        getPaises.mockReset();
        getPaises.mockResolvedValue([{ id: "ES", nombre: "España" }]);
    });

    test("checkout_cuenta_01_la_maquina_atiende_cargar_cuenta_y_direccion_elegida", () => {
        expect(getMaquina().DATOS.cargar_cuenta).toEqual([cargarCuenta]);
        expect(getMaquina().DATOS.direccion_elegida).toEqual([elegirDireccion]);
    });

    test("checkout_cuenta_01_sin_sesion_queda_el_checkout_de_invitado", async () => {
        getCuenta.mockRejectedValue(errorApi(401));

        const r = ctxDe(await cargarCuenta({ ...contexto("DATOS", vacios), cuentaCargada: false }));

        expect(r.cuentaCargada).toBe(true);
        expect(r.cuenta).toBeNull();
        expect(r.datos).toEqual(vacios);
        expect(r.paises).toEqual([{ id: "ES", nombre: "España" }]);
    });

    test("checkout_cuenta_02_con_cuenta_rellena_los_datos_y_elige_sus_direcciones", async () => {
        getCuenta.mockResolvedValue(cuenta);

        const r = ctxDe(await cargarCuenta({ ...contexto("DATOS", vacios), cuentaCargada: false }));

        expect(r.cuenta).toEqual(cuenta);
        expect(r.datos).toMatchObject({ email: "cuenta@example.com", nombre: "Cuenta", idFiscal: "12345678Z", telefono: "600123456" });
        expect(r.datos.direccionFacturacion.nombreVia).toBe("Calle 1");
        expect(r.idDireccionFacturacion).toBe("1");
        expect(r.idDireccionEnvio).toBe("2");
    });

    test("checkout_cuenta_02_si_el_carrito_ya_tenia_datos_no_los_pisa_salvo_el_email", async () => {
        getCuenta.mockResolvedValue(cuenta);

        const r = ctxDe(await cargarCuenta(contexto("DATOS")));

        expect(r.datos.nombre).toBe("Ana");
        expect(r.datos.email).toBe("cuenta@example.com");
        expect(r.idDireccionFacturacion).toBeNull();
    });

    test("checkout_cuenta_01_si_fallan_los_paises_sigue_sin_lista", async () => {
        getCuenta.mockRejectedValue(errorApi(404));
        getPaises.mockRejectedValue(errorApi(500));

        const r = ctxDe(await cargarCuenta({ ...contexto("DATOS"), cuentaCargada: false }));

        expect(r.paises).toEqual([]);
        expect(r.cuentaCargada).toBe(true);
    });
});

describe("[checkout-cuenta-03] Elegir dirección", () => {
    const conCuenta = (): ContextoCheckout => ({ ...contexto("DATOS"), cuenta, idDireccionFacturacion: "1" });

    test("checkout_cuenta_03_copia_la_direccion_elegida", async () => {
        const r = ctxDe(await elegirDireccion(conCuenta(), { tipo: "facturacion", id: "2" }));

        expect(r.idDireccionFacturacion).toBe("2");
        expect(r.datos.direccionFacturacion.nombreVia).toBe("Calle 2");
    });

    test("checkout_cuenta_03_usar_otra_direccion_deja_el_formulario_vacio", async () => {
        const r = ctxDe(await elegirDireccion(conCuenta(), { tipo: "facturacion", id: null }));

        expect(r.idDireccionFacturacion).toBeNull();
        expect(r.datos.direccionFacturacion.nombreVia).toBe("");
        expect(r.datos.direccionFacturacion.paisId).toBe("ES");
    });

    test("checkout_cuenta_04_la_de_envio_va_aparte", async () => {
        const r = ctxDe(await elegirDireccion(conCuenta(), { tipo: "envio", id: "1" }));

        expect(r.idDireccionEnvio).toBe("1");
        expect(r.idDireccionFacturacion).toBe("1");
        expect(r.datos.direccionEnvio.nombreVia).toBe("Calle 1");
    });
});

describe("[checkout-datos-12] Al pagar o confirmar se guarda antes la dedicatoria si ha cambiado", () => {
    const conDedicatoria = { ...datos, dedicatoria: "Para Lucía" };

    test("checkout_datos_12_cambiada_envia_el_patch_antes_del_pago", async () => {
        obtenerCarrito.mockReturnValue({ dedicatoria: null });
        patchDatosCheckout.mockResolvedValue(undefined);
        postIniciarPago.mockResolvedValue("https://pasarela/x");

        await iniciarPago(contexto("PAGANDO", conDedicatoria));

        expect(patchDatosCheckout).toHaveBeenCalledOnce();
        expect(patchDatosCheckout.mock.calls[0][1].dedicatoria).toBe("Para Lucía");
        expect(patchDatosCheckout.mock.invocationCallOrder[0])
            .toBeLessThan(postIniciarPago.mock.invocationCallOrder[0]);
    });

    test("checkout_datos_12_cambiada_envia_el_patch_antes_de_confirmar", async () => {
        obtenerCarrito.mockReturnValue({ dedicatoria: null });
        patchDatosCheckout.mockResolvedValue(undefined);
        postConfirmarPedido.mockResolvedValue(undefined);

        await confirmarPedido(contexto("CONFIRMANDO", conDedicatoria));

        expect(patchDatosCheckout).toHaveBeenCalledOnce();
        expect(patchDatosCheckout.mock.invocationCallOrder[0])
            .toBeLessThan(postConfirmarPedido.mock.invocationCallOrder[0]);
    });

    test("checkout_datos_12_sin_cambios_no_envia_el_patch", async () => {
        obtenerCarrito.mockReturnValue({ dedicatoria: "Para Lucía" });
        postIniciarPago.mockResolvedValue("https://pasarela/x");

        await iniciarPago(contexto("PAGANDO", conDedicatoria));

        expect(patchDatosCheckout).not.toHaveBeenCalled();
        expect(postIniciarPago).toHaveBeenCalledOnce();
    });

    test("checkout_datos_12_si_el_patch_falla_con_409_olvida_el_carrito_y_no_paga", async () => {
        obtenerCarrito.mockReturnValue({ dedicatoria: null });
        patchDatosCheckout.mockRejectedValue(errorApi(409));

        const r = ctxDe(await iniciarPago(contexto("PAGANDO", conDedicatoria)));

        expect(postIniciarPago).not.toHaveBeenCalled();
        expect(olvidarCarrito).toHaveBeenCalledOnce();
        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe("Este carrito ya no está disponible");
        expect(r.datos.dedicatoria).toBe("Para Lucía");
    });

    test("checkout_datos_12_si_el_patch_falla_con_otro_error_muestra_el_texto_y_no_confirma", async () => {
        obtenerCarrito.mockReturnValue({ dedicatoria: null });
        patchDatosCheckout.mockRejectedValue(errorApi(400, "dedicatoria demasiado larga"));

        const r = ctxDe(await confirmarPedido(contexto("CONFIRMANDO", conDedicatoria)));

        expect(postConfirmarPedido).not.toHaveBeenCalled();
        expect(r.estado).toBe("REVISION");
        expect(r.error).toBe("dedicatoria demasiado larga");
        expect(r.datos.dedicatoria).toBe("Para Lucía");
    });
});

describe("[checkout-maquina-10] En REVISION se puede cambiar la dedicatoria", () => {
    test("checkout_maquina_10_revision_acepta_datos_cambiados", () => {
        expect(getMaquina().REVISION.datos_cambiados).toEqual([cambiarDatos]);
    });
});

describe("[checkout-datos-13] Modificar datos conserva la dedicatoria escrita en la revisión", () => {
    test("checkout_datos_13_volver_y_continuar_guarda_la_dedicatoria", async () => {
        patchDatosCheckout.mockResolvedValue(undefined);

        const enDatos = ctxDe(await volverADatos(contexto("REVISION", { ...datos, dedicatoria: "Para Lucía" })));
        await guardarDatos({ ...enDatos, estado: "GUARDANDO" });

        expect(enDatos.datos.dedicatoria).toBe("Para Lucía");
        expect(patchDatosCheckout.mock.calls[0][1].dedicatoria).toBe("Para Lucía");
    });
});

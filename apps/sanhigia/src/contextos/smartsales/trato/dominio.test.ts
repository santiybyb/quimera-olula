import { TratoDetalle, TratoDetalleAPI } from "./diseño.ts";
import {
    accionGanar,
    accionInicialDesdeTexto,
    errorCreandoDocumento,
    cambioEstado,
    datosConDireccionUnica,
    datosDocumentoIniciales,
    documentoParaAPI,
    documentoSinClienteParaAPI,
    edicionParaAPI,
    erroresDocumento,
    puedeAsociarPedido,
    puedeBorrar,
    puedeCrearPresupuesto,
    puedePerder,
    SIN_DIRECCION,
    textoBotonGanar,
    textoConfirmarBorrado,
    tratoDesdeAPI,
} from "./dominio.ts";

const FARMA = "7";

const tratoAPI = (datos: Partial<TratoDetalleAPI> = {}): TratoDetalleAPI => ({
    idtrato: 40,
    titulo: "Trato",
    valor: 100,
    estado: "-",
    idtipotrato: 3,
    tipotrato: "Venta",
    fecha: "2026-10-01",
    horaalta: "10:30:00",
    codcliente: "000123",
    nombrecliente: "Clínica",
    codcontacto: null,
    nombrecontacto: null,
    codagente: "A1",
    idcampania: null,
    descripcionperdida: null,
    idpresupuesto: null,
    codpresupuesto: null,
    idpedido: null,
    codpedido: null,
    exigirgenerarpedido: false,
    idlicencia: null,
    familias: null,
    ...datos,
});

const trato = (datos: Partial<TratoDetalleAPI> = {}): TratoDetalle => tratoDesdeAPI(tratoAPI(datos));

describe("tratoDesdeAPI", () => {
    test("lee las familias guardadas como en legacy", () => {
        const familias = '{"codfamilia":"BIO","descripcion":"Biomateriales"};{"codfamilia":"IMP","descripcion":"Implantes"}';
        expect(trato({ familias }).familias).toEqual([
            { codfamilia: "BIO", descripcion: "Biomateriales" },
            { codfamilia: "IMP", descripcion: "Implantes" },
        ]);
    });

    test("trata un estado vacío como abierto", () => {
        expect(trato({ estado: null }).estado).toBe("-");
    });
});

describe("accionGanar", () => {
    test("un trato farma pide los datos de la licencia", () => {
        expect(accionGanar(trato({ idtipotrato: 7 }), FARMA)).toBe("licencia");
    });

    test("si el tipo exige pedido y hay presupuesto, se aprueba", () => {
        expect(accionGanar(trato({ exigirgenerarpedido: true, idpresupuesto: 5 }), FARMA)).toBe("aprobar_presupuesto");
    });

    test("si el tipo exige pedido y no hay presupuesto, se crea el pedido", () => {
        expect(accionGanar(trato({ exigirgenerarpedido: true }), FARMA)).toBe("crear_pedido");
    });

    test("si el tipo exige pedido y el trato ya lo tiene, se gana directamente", () => {
        expect(accionGanar(trato({ exigirgenerarpedido: true, idpedido: 8 }), FARMA)).toBe("ganar");
        expect(textoBotonGanar(trato({ exigirgenerarpedido: true, idpedido: 8 }), FARMA)).toBe("Ganado");
    });

    test("en el resto de casos se gana directamente", () => {
        expect(accionGanar(trato(), FARMA)).toBe("ganar");
    });

    test("el trato de una tarea única se gana directamente aunque su tipo exija pedido", () => {
        expect(accionGanar(trato({ idtipotrato: 9, exigirgenerarpedido: true }), FARMA, "9")).toBe("ganar");
        expect(textoBotonGanar(trato({ idtipotrato: 9, exigirgenerarpedido: true }), FARMA, "9")).toBe("Ganado");
    });
});

test("accionInicialDesdeTexto solo acepta las acciones conocidas", () => {
    expect(accionInicialDesdeTexto("pedido")).toBe("pedido");
    expect(accionInicialDesdeTexto("borrar")).toBeNull();
    expect(accionInicialDesdeTexto(null)).toBeNull();
});

describe("textoBotonGanar", () => {
    test("muestra la acción pendiente o Ganado si ya lo está", () => {
        expect(textoBotonGanar(trato({ exigirgenerarpedido: true }), FARMA)).toBe("Crear pedido");
        expect(textoBotonGanar(trato({ exigirgenerarpedido: true, idpresupuesto: 5 }), FARMA)).toBe("Aprobar presupuesto");
        expect(textoBotonGanar(trato({ exigirgenerarpedido: true, estado: "Ganado" }), FARMA)).toBe("Ganado");
    });
});

describe("botones del trato", () => {
    test("no se puede perder con pedido o licencia", () => {
        expect(puedePerder(trato({ idpedido: 1 }))).toBe(false);
        expect(puedePerder(trato({ idlicencia: 1 }))).toBe(false);
        expect(puedePerder(trato())).toBe(true);
    });

    test("crear presupuesto solo sin documentos y sin perder", () => {
        expect(puedeCrearPresupuesto(trato())).toBe(true);
        expect(puedeCrearPresupuesto(trato({ idpresupuesto: 5 }))).toBe(false);
        expect(puedeCrearPresupuesto(trato({ estado: "Perdido" }))).toBe(false);
    });

    test("asociar pedido solo si el tipo lo exige y no hay documentos", () => {
        expect(puedeAsociarPedido(trato({ exigirgenerarpedido: true }))).toBe(true);
        expect(puedeAsociarPedido(trato())).toBe(false);
        expect(puedeAsociarPedido(trato({ exigirgenerarpedido: true, idpresupuesto: 5 }))).toBe(false);
    });
});

describe("puedeBorrar", () => {
    test("nunca un trato ganado", () => {
        expect(puedeBorrar(trato({ estado: "Ganado" }), "A1", FARMA, true)).toBe(false);
    });

    test("un trato farma solo su agente", () => {
        expect(puedeBorrar(trato({ idtipotrato: 7 }), "A2", FARMA, true)).toBe(false);
        expect(puedeBorrar(trato({ idtipotrato: 7 }), "A1", FARMA, false)).toBe(true);
    });

    test("el resto su agente o quien tenga permiso", () => {
        expect(puedeBorrar(trato(), "A2", FARMA, false)).toBe(false);
        expect(puedeBorrar(trato(), "A2", FARMA, true)).toBe(true);
    });
});

test("textoConfirmarBorrado avisa de lo que se borra con el trato", () => {
    expect(textoConfirmarBorrado(true, true)).toBe("El trato se eliminará definitivamente, así como las tareas y el presupuesto.");
    expect(textoConfirmarBorrado(false, false)).toBe("El trato se eliminará definitivamente.");
});

test("cambioEstado solo guarda la causa si se pierde", () => {
    expect(cambioEstado("Perdido", "3")).toEqual({ estado: "Perdido", idperdida: 3 });
    expect(cambioEstado("Ganado", "3")).toEqual({ estado: "Ganado", idperdida: null });
});

test("edicionParaAPI recorta el título y guarda las familias como en legacy", () => {
    expect(
        edicionParaAPI({
            titulo: "  Nuevo  ",
            valor: 50,
            idTipoTrato: "3",
            codContacto: null,
            familias: [{ codfamilia: "BIO", descripcion: "Biomateriales" }],
        })
    ).toEqual({
        titulo: "Nuevo",
        valor: 50,
        idtipotrato: 3,
        codcontacto: null,
        familias: '{"codfamilia":"BIO","descripcion":"Biomateriales"}',
    });
});

describe("documentos del trato", () => {
    const cliente = { valor: "000777", descripcion: "Clínica nueva" };

    test("el diálogo arranca con Venta regular, que pasa la validación del evento", () => {
        expect(datosDocumentoIniciales.codEvento).toBe("ventaregular");
        expect(erroresDocumento("presupuesto", datosDocumentoIniciales, false)).toEqual([]);
    });

    test("si se pide la dirección es obligatoria, en pedido y en presupuesto", () => {
        expect(erroresDocumento("pedido", datosDocumentoIniciales, true)).toEqual(["Elige la dirección de envío"]);
        expect(erroresDocumento("presupuesto", datosDocumentoIniciales, true)).toEqual(["Elige la dirección de envío"]);
        expect(erroresDocumento("pedido", datosDocumentoIniciales, false)).toEqual([]);
    });

    test("con una sola dirección de envío viene elegida, con el origen si es de Canarias", () => {
        const unica = { conDireccion: true, direcciones: [{ valor: "9", descripcion: "C/ Mayor" }], direccionUnica: "9", canarias: false };
        expect(datosConDireccionUnica(datosDocumentoIniciales, unica)).toMatchObject({ codDireccion: "9", regimenIva: null });
        expect(datosConDireccionUnica(datosDocumentoIniciales, { ...unica, canarias: true })).toMatchObject({
            codDireccion: "9",
            regimenIva: "Exportaciones",
        });
        expect(datosConDireccionUnica(datosDocumentoIniciales, SIN_DIRECCION).codDireccion).toBeNull();
    });

    test("sin cliente en el trato hay que elegir cliente y dirección, también en el presupuesto", () => {
        expect(erroresDocumento("pedido", datosDocumentoIniciales, false, true)).toEqual(["Elige el cliente"]);
        const conCliente = { ...datosDocumentoIniciales, cliente };
        expect(erroresDocumento("presupuesto", conCliente, true, true)).toEqual(["Elige la dirección de envío"]);
        expect(erroresDocumento("presupuesto", { ...conCliente, codDireccion: "9" }, true, true)).toEqual([]);
    });

    test("presupuesto sin cliente para un cliente no registrado: basta el nombre", () => {
        const noRegistrado = { ...datosDocumentoIniciales, noRegistrado: { nombre: "", direccion: "" } };
        expect(erroresDocumento("presupuesto", noRegistrado, true, true)).toEqual(["Indica el nombre del cliente"]);
        const conNombre = { ...noRegistrado, noRegistrado: { nombre: "Clínica Sol", direccion: "" } };
        expect(erroresDocumento("presupuesto", conNombre, true, true)).toEqual([]);
        expect(documentoSinClienteParaAPI("presupuesto", trato({ codcliente: null }), conNombre, "A9", "2026-11-20")).toEqual({
            idtrato: 40,
            codagente: "A1",
            codagentemkt: "A9",
            nombrecliente: "Clínica Sol",
            direccion: "-",
            cifnif: "-",
            sh_codevento: "ventaregular",
        });
    });

    test("pedido sin cliente: alta normal con el agente del trato y el usuario como agente de marketing", () => {
        const datos = { ...datosDocumentoIniciales, cliente, codDireccion: "9" };
        expect(documentoSinClienteParaAPI("pedido", trato({ codcliente: null }), datos, "A9", "2026-11-20")).toEqual({
            idtrato: 40,
            codagente: "A1",
            codagentemkt: "A9",
            codcliente: "000777",
            coddir: "9",
            regimeniva: null,
            codevento: "ventaregular",
            fechasalida: "2026-11-20",
            sh_ctrlestadoborr: true,
        });
    });

    test("el presupuesto manda el evento en sh_codevento y el pedido como borrador", () => {
        const datos = { ...datosDocumentoIniciales, codDireccion: "9", codEvento: "C1" };
        expect(documentoParaAPI("presupuesto", trato(), datos, "2026-10-28")).toMatchObject({ idtrato: 40, sh_codevento: "C1" });
        expect(documentoParaAPI("pedido", trato(), datos, "2026-10-28")).toMatchObject({
            codevento: "C1",
            fechasalida: "2026-10-28",
            sh_ctrlestadoborr: true,
        });
    });
});

describe("errorCreandoDocumento", () => {
    test("muestra el motivo que da el ERP al rechazar el pedido", () => {
        const error = { nombre: "Error 500", descripcion: "El cliente no está validado en VIES" };
        expect(errorCreandoDocumento("pedido", error)).toBe("No se ha podido crear el pedido: El cliente no está validado en VIES");
    });

    test("lee el mensaje de una respuesta JSON y descarta una página HTML", () => {
        expect(errorCreandoDocumento("presupuesto", { descripcion: '{"tipo": 4, "msg": ["Falta la dirección"]}' })).toBe(
            "No se ha podido crear el presupuesto: Falta la dirección"
        );
        expect(errorCreandoDocumento("pedido", { descripcion: "<html>Server Error</html>" })).toBe("No se ha podido crear el pedido.");
        expect(errorCreandoDocumento("pedido", null)).toBe("No se ha podido crear el pedido.");
    });
});

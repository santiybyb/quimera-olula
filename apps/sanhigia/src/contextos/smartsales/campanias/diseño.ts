import { Contexto } from "@olula/lib/diseño.ts";

export type TipoCampania = "inactivos" | "ventaCruzada" | "captacion";

export type TipoProductoCampania = "subfamilia" | "listadearticulos";

export type ProductoCampania = {
    codigo: string;
    descripcion: string;
};

export type FormularioCampania = {
    tipo: TipoCampania;
    tipoProducto: TipoProductoCampania;
    subfamilia: ProductoCampania | null;
    articulos: ProductoCampania[];
    modoIncluidos: "alguno" | "todos";
    excluidos: ProductoCampania[];
    modoExcluidos: "ninguno" | "alguno";
    dias: number;
    desde: string;
    hasta: string;
    umbral: number;
    nombre: string;
    descripcion: string;
};

export type CampaniaAPI = {
    tipo: TipoCampania;
    tipoproducto: TipoProductoCampania;
    subfamilia: string | null;
    productos: string | null;
    diasdesdeultimacompra: number | null;
    fechainicioultimacompra: string | null;
    fechafinultimacompra: string | null;
    umbralrecomendacion: number | null;
    nombre: string;
    descripcion: string | null;
    codagente: string | null;
};

export type ClientePrevio = {
    codCliente: string;
    nombre: string;
    ciudad: string | null;
    afinidad: number | null;
};

export type ClientePrevioAPI = {
    codcliente: string;
    nombre: string;
    ciudad: string | null;
    afinidad: number | null;
};

export type EstadoNuevaCampania = "DEFINIENDO" | "REVISANDO" | "CREADA";

export type ContextoNuevaCampania = Contexto<EstadoNuevaCampania> & {
    formulario: FormularioCampania;
    agente: string | null;
    clientes: ClientePrevio[];
    idCampania: string | null;
    errores: string[];
};

export type CampaniaLista = {
    id: string;
    nombre: string;
    descripcion: string | null;
    tipo: TipoCampania;
    fechaAlta: string | null;
    totales: number;
    ganados: number;
    perdidos: number;
    // Clientes con pedidos de productos de la campaña desde su alta.
    conseguidos: number;
};

export type CampaniaListaAPI = {
    idcampania: number;
    nombre: string;
    descripcion: string | null;
    tipo: TipoCampania;
    fechaalta: string | null;
    totales: number;
    ganados: number;
    perdidos: number;
    conseguidos?: number;
};

export type ClienteCampania = {
    codCliente: string;
    nombre: string;
    ciudad: string | null;
    latitud: number | null;
    longitud: number | null;
    idTrato: string;
    estado: string;
    afinidad: number | null;
    ventas12Meses: number;
    ultimaCompra: string | null;
    ventasCampania: number;
};

export type ClienteCampaniaAPI = {
    codcliente: string;
    nombre: string;
    ciudad: string | null;
    latitud: number | null;
    longitud: number | null;
    idtrato: number;
    estado: string;
    afinidad: number | null;
    ventas12meses: number;
    ultimacompra: string | null;
    ventascampania: number;
};

// Criterios con los que se eligieron los clientes de la campaña.
export type ConfiguracionCampania = {
    tipoProducto: TipoProductoCampania;
    subfamilia: ProductoCampania | null;
    articulos: ProductoCampania[];
    modoIncluidos: "alguno" | "todos" | null;
    excluidos: ProductoCampania[];
    modoExcluidos: "ninguno" | "alguno" | null;
    dias: number | null;
    desde: string | null;
    hasta: string | null;
    umbral: number | null;
};

export type ConfiguracionCampaniaAPI = {
    tipoproducto: TipoProductoCampania;
    subfamilia: ProductoCampania | null;
    articulos: ProductoCampania[];
    modoincluidos: "alguno" | "todos" | null;
    excluidos: ProductoCampania[];
    modoexcluidos: "ninguno" | "alguno" | null;
    diasdesdeultimacompra: number | null;
    fechainicioultimacompra: string | null;
    fechafinultimacompra: string | null;
    umbralrecomendacion: number | null;
};

export type ResumenCampania = {
    id: string;
    nombre: string;
    descripcion: string | null;
    tipo: TipoCampania;
    fechaAlta: string | null;
    codAgente: string | null;
    configuracion: ConfiguracionCampania | null;
    clientes: ClienteCampania[];
};

export type ResumenCampaniaAPI = {
    idcampania: number;
    nombre: string;
    descripcion: string | null;
    tipo: TipoCampania;
    fechaalta: string | null;
    codagente?: string | null;
    configuracion?: ConfiguracionCampaniaAPI | null;
    clientes: ClienteCampaniaAPI[];
};

// "Contactar" a un cliente desde su campaña: el tipo de la tarea que se crea en curso.
export type TipoContacto = "Llamada" | "Email" | "Whatsapp" | "Cita";

export type TareaEnCurso = { id: string; titulo: string; tipo: string };

export type DatosContacto = { telefono: string | null; email: string | null };

export type ContactoCreado = DatosContacto & { idTarea: string };

import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export interface ClienteListaRegalos {
    codigo: string;
    nombre: string;
}

export interface ListaRegalos extends Entidad {
    id: string;
    websiteId: number;
    cliente: ClienteListaRegalos | null;
    nombre: string;
    descripcion: string;
    token: string;
    slug: string;
    codigo: string;
    url: string | null;
    publicada: boolean;
    creada: string;
    lineas: LineaListaRegalos[];
    regalos: RegaloListaRegalos[];
}

export interface ProductoRegaloListaRegalos {
    lineaId: string;
    referencia: string;
    descripcion: string;
    cantidad: number;
}

export interface RegaloListaRegalos {
    carritoId: string;
    fecha: string | null;
    comprador: string;
    email: string;
    telefono: string;
    dedicatoria: string | null;
    formaEnvio: string;
    entregaPadres: boolean;
    total: number;
    productos: ProductoRegaloListaRegalos[];
}

export type EstadoPagoLineaLista = "PENDIENTE" | "RESERVADO" | "PAGADO_TARJETA" | "PAGADO_TPV";

export type EstadoEnvioLineaLista = "PENDIENTE" | "POR_ENTREGAR_COMPRADOR" | "POR_ENTREGAR_PADRES" | "ENTREGADO";

export interface ImagenLineaListaRegalos {
    url: string;
    alt: string;
}

export interface LineaListaRegalos extends Entidad {
    id: string;
    referencia: string;
    descripcion: string;
    precio: number;
    cantidad: number;
    cantidadVendida: number;
    pendiente: number;
    orden: number;
    sinControlStock: boolean;
    stock: number;
    entregada: boolean;
    estadoPago: EstadoPagoLineaLista;
    estadoEnvio: EstadoEnvioLineaLista;
    imagen: ImagenLineaListaRegalos | null;
}

export interface TotalesListaRegalos {
    total: number;
    vendido: number;
    reservado: number;
}

export interface ItemListaRegalos extends Entidad {
    id: string;
    websiteId: number;
    cliente: ClienteListaRegalos | null;
    nombre: string;
    publicada: boolean;
    creada: string;
    lineas: number;
    unidades: number;
    vendidas: number;
}

export interface NuevaListaRegalos extends Modelo {
    clienteId: string;
    clienteNombre: string;
    nombre: string;
    direccion: string;
    fecha: Date;
    descripcion: string;
}

export interface EdicionListaRegalos extends Modelo {
    clienteId: string;
    clienteNombre: string;
    nombre: string;
    direccion: string;
    descripcion: string;
}

export interface NuevaLineaListaRegalos extends Modelo {
    referencia: string;
    descripcion: string;
    precio: number | null;
}

export interface EdicionLineaListaRegalos extends Modelo {
    precio: number | null;
}

export interface FiltrosListaRegalos {
    websiteId: number | null;
    texto: string;
    desde: string;
    hasta: string;
}

export type CambiosListaRegalos = {
    clienteId?: string | null;
    nombre?: string;
    descripcion?: string;
    publicada?: boolean;
    slug?: string;
};

export type CambiosLineaListaRegalos = {
    precio?: number;
    orden?: number;
    entregada?: boolean;
};

export type CambioOrdenLinea = { id: string; orden: number };

export type GetListaRegalos = (id: string) => Promise<ListaRegalos>;
export type GetListasRegalos = (filtros: FiltrosListaRegalos, criteria: Criteria) => RespuestaLista<ItemListaRegalos>;
export type PostListaRegalos = (websiteId: number, nueva: NuevaListaRegalos) => Promise<string>;
export type PatchListaRegalos = (id: string, cambios: CambiosListaRegalos) => Promise<void>;
export type DeleteListaRegalos = (id: string) => Promise<void>;
export type PostLineaListaRegalos = (id: string, nueva: NuevaLineaListaRegalos) => Promise<string>;
export type PatchLineaListaRegalos = (id: string, lineaId: string, cambios: CambiosLineaListaRegalos) => Promise<void>;
export type DeleteLineaListaRegalos = (id: string, lineaId: string) => Promise<void>;
export type LiberarLineaListaRegalos = (id: string, lineaId: string) => Promise<void>;

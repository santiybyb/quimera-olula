import { FactoryAuthOlula } from '#/auth/factory.ts';
import { menuTiendaAdmin } from '#/tienda_admin/menu.ts';
import { FactoryTiendaListaRegalos } from '#/tienda_lista_regalos/factory.ts';
import { FactoryVentasOlula } from '#/ventas/factory.ts';
import { menuVentas } from '#/ventas/menu.ts';
import { OlulaWordmark } from '@olula/componentes/tema/Olula.jsx';
import { FactoryTpvDulceBebe } from './contextos/tpv/factory.ts';

class FactoryComponentesDulceBebe {
    static cabecera_logo = () => OlulaWordmark({ color: '#ffffff', bowlColor: '#ffffff', className: 'logo-app', style: {} });
}

class FactoryComunDulceBebe {
    static menu = {
        "Administración/Credenciales": { url: "/comun/credencial-externa", regla: "comun.credencial_externa" },
    };
}

class FactoryVentasDulceBebe extends FactoryVentasOlula {
    static override menu = {
        "Ventas": menuVentas["Ventas"],
        "Ventas/Pedidos": menuVentas["Ventas/Pedidos"],
        "Ventas/Albaranes": menuVentas["Ventas/Albaranes"],
        "Ventas/Facturas": menuVentas["Ventas/Facturas"],
        "Ventas/Artículos": menuVentas["Ventas/Artículos"],
    };
}

class FactoryTiendaAdminDulceBebe {
    static menu = {
        "Tienda online": menuTiendaAdmin["Tienda online"],
        "Tienda online/Artículos web": menuTiendaAdmin["Tienda online/Artículos web"],
        "Tienda online/Categorías": menuTiendaAdmin["Tienda online/Categorías"],
        "Tienda online/Pedidos": menuTiendaAdmin["Tienda online/Pedidos"],
        "Tienda online/Configuración": menuTiendaAdmin["Tienda online/Configuración"],
    };
}

export class FactoryDulceBebe {
    Auth = FactoryAuthOlula;
    Componentes = FactoryComponentesDulceBebe;
    TPV = FactoryTpvDulceBebe;
    Comun = FactoryComunDulceBebe;
    Ventas = FactoryVentasDulceBebe;
    TiendaAdmin = FactoryTiendaAdminDulceBebe;
    TiendaListaRegalos = FactoryTiendaListaRegalos;
}

export default FactoryDulceBebe;

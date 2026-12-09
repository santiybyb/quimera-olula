/**
 * URLs de API para el módulo empresa.
 * Patrón: clase con propiedades readonly (igual a ventas/comun/urls.ts y tpv/comun/urls.ts).
 */

class Empresa_Urls {
    readonly EMPRESA = `/empresa/empresa`;
    readonly EMPRESAS_BASICAS = `/empresa/empresa/basicas`;
    readonly CONFIG = `/empresa/config`;
    readonly TURNO = `/empresa/turno`;
    readonly CENTRO_TRABAJO = `/empresa/centro_trabajo`;
    readonly CALENDARIO = `/empresa/calendario`;
}

export default Empresa_Urls;

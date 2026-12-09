import { MetaModelo, stringNoVacio } from '@olula/lib/dominio.ts';
import { tokenAcceso, tokenRefresco } from '../login/infraestructura.ts';
import { Usuario } from "./diseño";
import { logout as logoutAPI } from './infraestructura.ts';
import { tAuth } from "#/auth/i18n/index.ts";


export const logout = async () => {
    const token = tokenRefresco.obtener();
    if (!token) return;

    return logoutAPI(token).then(() => {
        tokenAcceso.eliminar();
        tokenRefresco.eliminar();
    });
}

export const usuarioVacio: Usuario = {
    id: "",
    nombre: "",
    email: "",
    grupo_id: "",
    empresas: [],
};

export const metaUsuario: MetaModelo<Usuario> = {
    campos: {
        id: { requerido: true },
        nombre: { requerido: true, validacion: (m: Usuario) => stringNoVacio(m.nombre || "") },
        email: { requerido: true, validacion: (m: Usuario) => stringNoVacio(m.email || "") },
        grupo_id: { requerido: false },
        empresas: { requerido: false },
    },
};

export const nuevoUsuarioVacio: Partial<Usuario> = {
    nombre: "",
    grupo_id: "",
    empresas: [],
};

export const metaNuevoUsuario: MetaModelo<Partial<Usuario>> = {
    campos: {
        nombre: { requerido: true, validacion: (m) => stringNoVacio(m.nombre || "") },
        email: { requerido: true, validacion: (m) => stringNoVacio(m.email || "") },
        id: { requerido: true, validacion: (m) => stringNoVacio(m.id || "") },
        grupo_id: { requerido: false },
        empresas: { requerido: false },
    },
};

export const metaTablaUsuario = [
    // { id: "id", cabecera: "ID" },
    { id: "nombre", get cabecera() { return tAuth("usuario.nombre"); } },
    { id: "grupo_id", get cabecera() { return tAuth("usuario.grupo"); } },
];
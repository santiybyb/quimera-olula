import "./menu-usuario.css";

import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { puedeAlguna } from "@olula/lib/dominio.ts";
import { FactoryCtx } from "@olula/lib/factory_ctx.tsx";
import { TEMAS, useTema } from "@olula/lib/tema.ts";
import { ElementoMenu, ElementoMenuPadre } from "@olula/lib/menu.ts";
import { type ComponentType, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { QAvatar } from "../atomos/qavatar.tsx";
import { QIcono } from "../atomos/qicono.tsx";
import { estaAutentificado } from "../plantilla/autenticacion";
import { useMenuControl } from "../plantilla/useMenuControl";
import { nombreMenu, tComponentes, useTComponentes } from "../i18n/textos.ts";
import { elementoMiCuenta } from "./mi_cuenta.ts";

// Tipo exportado para que las apps puedan usarlo en sus factories
export type MenuUsuarioElementos = ElementoMenu[];

// Función opcional para procesar elementos antes de renderizarlos
export type ProcesoElementosFn = (
  elementos: MenuUsuarioElementos
) => MenuUsuarioElementos;

// Elementos por defecto si la app no proporciona los suyos: debajo del usuario
// (avatar y nombre), «Mi cuenta» y «Cerrar sesión», sin secciones.
const elementosDelMenuDefault: MenuUsuarioElementos = [
  { ...elementoMiCuenta, icono: "usuario" },
  {
    nombre: "Cerrar sesión",
    url: "/logout",
    icono: "cerrar_sesion",
  },
];

const URL_SALIR = "/logout";

/** Id del usuario conectado (el `usuario_id` del whoami guardado al entrar). */
const usuarioConectado = (): string => {
  try {
    const whoami = JSON.parse(localStorage.getItem("whoami") ?? "{}");
    return typeof whoami?.usuario_id === "string" ? whoami.usuario_id : "";
  } catch {
    return "";
  }
};

const CLAVE_NOMBRE = "nombre-usuario";

/** Nombre del usuario conectado, guardado la última vez que se leyó de «Mi cuenta». */
const nombreGuardado = (usuarioId: string): string => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_NOMBRE) ?? "{}");
    return guardado?.id === usuarioId && typeof guardado?.nombre === "string" ? guardado.nombre : "";
  } catch {
    return "";
  }
};

/** El nombre del usuario (de `GET /auth/mi_cuenta`); mientras llega, el último conocido o su id. */
const useNombreUsuario = (usuarioId: string): string => {
  const [nombre, setNombre] = useState(() => nombreGuardado(usuarioId));

  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    RestAPI.get<{ datos: { nombre?: string | null } }>("/auth/mi_cuenta")
      .then((respuesta) => {
        const leido = respuesta?.datos?.nombre?.trim();
        if (!vigente || !leido) return;
        setNombre(leido);
        try {
          localStorage.setItem(CLAVE_NOMBRE, JSON.stringify({ id: usuarioId, nombre: leido }));
        } catch {
          // Sin almacenamiento local: solo se pierde el nombre al recargar.
        }
      })
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [usuarioId]);

  return nombre || usuarioId;
};

/** Selector Automático / Claro / Oscuro: un grupo de radios con aspecto de botones. */
const SelectorTema = () => {
  const { tema, cambiar } = useTema();
  const titulo = tComponentes("tema.titulo");
  return (
    <div className="menu-usuario-tema" role="radiogroup" aria-label={titulo}>
      <span className="menu-usuario-tema-titulo">{titulo}</span>
      <div className="menu-usuario-tema-opciones">
        {TEMAS.map((opcion) => (
          <button
            key={opcion}
            type="button"
            role="radio"
            aria-checked={tema === opcion}
            onClick={() => cambiar(opcion)}
          >
            {tComponentes(`tema.${opcion}`)}
          </button>
        ))}
      </div>
    </div>
  );
};

/**
 * Avatar del usuario en la cabecera del menú. Lo aporta la app (`Componentes.menu_usuario_avatar`)
 * porque el avatar personalizado vive en `@olula/ctx`, que este paquete no puede importar.
 */
export type AvatarMenuUsuario = ComponentType<{ usuarioId: string; nombre: string }>;

export const MenuUsuarioBase = (props: {
  elementos?: MenuUsuarioElementos;
  procesarElementos?: ProcesoElementosFn;
  Avatar?: AvatarMenuUsuario;
}) => {
  const { Avatar } = props;
  const { menuAbierto, cerrarMenu } = useMenuControl();
  // «Mi cuenta», «Cerrar sesión»… en el idioma activo (repinta al cambiarlo).
  useTComponentes();
  const usuarioId = usuarioConectado();
  const usuario = useNombreUsuario(usuarioId);
  const refPanel = useRef<HTMLElement>(null);
  const abierto = menuAbierto.usuario;

  // Se cierra al pulsar fuera o con Esc. El botón de la cabecera ya lo alterna.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      const destino = e.target as Element;
      if (refPanel.current?.contains(destino)) return;
      if (destino.closest?.("#etiqueta-menu-usuario-abierto, #boton-menu-usuario")) return;
      cerrarMenu("usuario");
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cerrarMenu("usuario");
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", esc);
    };
  }, [abierto, cerrarMenu]);

  // No mostrar menú si no está autenticado
  if (!estaAutentificado()) {
    return null;
  }

  let elementosDelMenu = props.elementos || elementosDelMenuDefault;

  // Procesar elementos si se proporciona una función
  if (props.procesarElementos) {
    elementosDelMenu = props.procesarElementos(elementosDelMenu);
  }

  const renderizaElemento = (elemento: ElementoMenu) => {
    if ("regla" in elemento && elemento.regla && !puedeAlguna(elemento.regla)) {
      return null;
    }

    if ("url" in elemento && elemento.url) {
      const salir = elemento.url === URL_SALIR;
      return (
        <li key={elemento.nombre} data-salir={salir || undefined}>
          <Link
            to={elemento.url}
            className="menu-usuario-fila"
            onClick={() => cerrarMenu("usuario")}
          >
            <span className="menu-usuario-icono" aria-hidden="true">
              {elemento.icono && <QIcono nombre={elemento.icono} tamaño="sm" />}
            </span>
            {nombreMenu(elemento.nombre)}
          </Link>
        </li>
      );
    }

    const subelementos = (elemento as ElementoMenuPadre).subelementos
      .map((subelemento) => renderizaElemento(subelemento))
      .filter(Boolean);
    if (!subelementos.length) return null;

    // Las secciones de las apps (Usuario, Sesión…) son un título, no un desplegable.
    return (
      <li key={elemento.nombre} className="menu-usuario-seccion">
        <h2>{nombreMenu(elemento.nombre)}</h2>
        <ul>{subelementos}</ul>
      </li>
    );
  };

  const elementos = elementosDelMenu.map((elemento) =>
    renderizaElemento(elemento)
  );

  return (
    <menu-usuario className={abierto ? "activo" : ""}>
      <aside id="menu-usuario" ref={refPanel} aria-label={usuario || undefined}>
        {usuario && (
          <div className="menu-usuario-cabecera">
            {Avatar ? (
              <Avatar usuarioId={usuarioId} nombre={usuario} />
            ) : (
              <QAvatar nombre={usuario} tamaño="md" decorativo />
            )}
            <div className="menu-usuario-identidad">
              <span className="menu-usuario-nombre">{usuario}</span>
              {usuarioId && usuarioId !== usuario && (
                <span className="menu-usuario-id">{usuarioId}</span>
              )}
            </div>
          </div>
        )}
        <SelectorTema />
        <nav>
          <ul>{elementos}</ul>
        </nav>
      </aside>
    </menu-usuario>
  );
};

export const MenuUsuario = () => {
  const { app } = useContext(FactoryCtx);
  const elementos = app.Componentes?.menu_usuario_elementos as
    | MenuUsuarioElementos
    | undefined;
  const procesarElementos = app.Componentes?.menu_usuario_procesar_elementos as
    | ProcesoElementosFn
    | undefined;

  const Avatar = app.Componentes?.menu_usuario_avatar as
    | AvatarMenuUsuario
    | undefined;

  return (
    <MenuUsuarioBase
      Avatar={Avatar}
      elementos={elementos}
      procesarElementos={procesarElementos}
    />
  );
};

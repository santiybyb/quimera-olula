import { nombreMenu, useTComponentes } from "../i18n/textos.ts";
import { ElementoMenu, ElementoMenuHijo, visibleEnMenu } from "@olula/lib/menu.ts";
import { puedeAlguna } from "@olula/lib/dominio.ts";
import { usePreferencia } from "@olula/lib/usePreferencia.ts";
import { FactoryCtx } from "@olula/lib/factory_ctx.tsx";
import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { QIcono } from "../atomos/qicono.tsx";
import { QInput } from "../atomos/qinput.tsx";
import { useEsMovil } from "../maestro/useEsMovil.ts";
import { useMenuControl } from "../plantilla/useMenuControl";
import {
  agruparPorArea,
  esPadre,
  normalizar,
  PantallaMenu,
  partesCoincidencia,
} from "./dominio.ts";
import "./menu-lateral.css";
import { usePantallasMenu } from "./usePantallasMenu.ts";

const ICONO_GRUPO = "menu_grupo";

type Grupo = {
  nombre: string;
  icono: string;
  area?: string;
  /** Hoja de primer nivel (p. ej. Inicio): enlace directo, sin desplegable. */
  url?: string;
  items: ElementoMenuHijo[];
};

const Resaltado = ({ texto, filtro }: { texto: string; filtro: string }) => {
  const { antes, coincide, despues } = partesCoincidencia(texto, filtro);
  return (
    <>
      {antes}
      {coincide && <mark>{coincide}</mark>}
      {despues}
    </>
  );
};

export const MenuLateral = () => {
  // Nombres de las entradas en el idioma activo (repinta al cambiarlo).
  const t = useTComponentes();
  useTComponentes();
  const control = useMenuControl();
  const esMovil = useEsMovil();
  const { menu, conSesion, urlActual, favoritos, recientes } = usePantallasMenu();
  const [filtro, setFiltro] = useState("");
  const [gruposAbiertos, setGruposAbiertos] = usePreferencia<
    Record<string, boolean>
  >("menu.lateral.grupos-abiertos", {});
  // Posición del desplegable respecto al carril: bajo el icono, o por encima si el
  // icono está en la mitad inferior (así no se sale de la pantalla).
  const [flyout, setFlyout] = useState<
    { grupo: string; top?: number; bottom?: number } | null
  >(null);
  const refCarril = useRef<HTMLElement>(null);

  const { app } = useContext(FactoryCtx);
  const expandido = esMovil || control.lateralExpandido;
  const ocultoAlPlegar = app.Componentes?.menu_lateral_plegado === "oculto";
  const q = normalizar(filtro.trim());

  // El desplegable del carril se cierra al navegar, al pulsar fuera o con Esc.
  useEffect(() => setFlyout(null), [urlActual, expandido]);
  useEffect(() => {
    if (!flyout) return;
    const fuera = (e: MouseEvent) => {
      if (!refCarril.current?.contains(e.target as Node)) setFlyout(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setFlyout(null);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", esc);
    };
  }, [flyout]);

  const visible = (e: ElementoMenu) => visibleEnMenu(e, puedeAlguna, conSesion);
  const grupos: Grupo[] = menu.filter(visible).flatMap((e): Grupo[] => {
    if (!esPadre(e)) {
      const hoja = e as ElementoMenuHijo;
      return [{ nombre: hoja.nombre, icono: hoja.icono ?? ICONO_GRUPO, url: hoja.url, items: [] }];
    }
    const items = e.subelementos.filter(visible);
    return items.length
      ? [{ nombre: e.nombre, icono: e.icono ?? ICONO_GRUPO, area: e.area, items }]
      : [];
  });

  // Se filtra por el nombre en el idioma activo y por el original en español.
  const coincide = (texto: string) =>
    !q || normalizar(nombreMenu(texto)).includes(q) || normalizar(texto).includes(q);
  const gruposFiltrados = grupos
    .map((g) => ({
      ...g,
      items:
        coincide(g.nombre) || !q ? g.items : g.items.filter((i) => coincide(i.nombre)),
    }))
    .filter((g) => (g.url ? coincide(g.nombre) : g.items.length > 0));

  const contieneActual = (g: Grupo) =>
    g.url ? g.url === urlActual : g.items.some((i) => i.url === urlActual);
  const cerrarEnMovil = () => control.cerrarMenu("lateral");

  const alternarGrupo = (nombre: string) =>
    setGruposAbiertos({ ...gruposAbiertos, [nombre]: !gruposAbiertos[nombre] });

  const fila = (p: PantallaMenu, icono: string) => (
    <li key={`${icono}-${p.url}`}>
      <Link
        to={p.url}
        className="menu-fila"
        aria-current={p.url === urlActual ? "page" : undefined}
        onClick={cerrarEnMovil}
      >
        <QIcono nombre={icono} tamaño="sm" />
        <span className="menu-fila-texto">{p.nombre}</span>
        {p.grupo && <span className="menu-fila-grupo">{p.grupo}</span>}
      </Link>
    </li>
  );

  const renderGrupo = (g: Grupo) => {
    const actual = contieneActual(g);
    if (g.url) {
      return (
        <li key={g.nombre}>
          <Link
            to={g.url}
            className="menu-grupo"
            data-actual={actual || undefined}
            aria-current={actual ? "page" : undefined}
            onClick={cerrarEnMovil}
          >
            <QIcono nombre={g.icono} tamaño="md" />
            <span className="menu-grupo-nombre">
              <Resaltado texto={nombreMenu(g.nombre)} filtro={filtro} />
            </span>
          </Link>
        </li>
      );
    }
    const abierto = q ? true : !!gruposAbiertos[g.nombre];
    const idLista = `menu-grupo-${normalizar(g.nombre).replace(/\W+/g, "-")}`;
    return (
      <li key={g.nombre}>
        <button
          type="button"
          className="menu-grupo"
          data-actual={actual || undefined}
          aria-expanded={abierto}
          aria-controls={idLista}
          onClick={() => alternarGrupo(g.nombre)}
        >
          <QIcono nombre={g.icono} tamaño="md" />
          <span className="menu-grupo-nombre">
            <Resaltado texto={nombreMenu(g.nombre)} filtro={filtro} />
          </span>
          {actual && !abierto && (
            <span className="menu-grupo-punto" title={t("ui.menu.contieneLaPantallaActual")} />
          )}
          <span className="menu-grupo-cuenta">{g.items.length}</span>
          <span className="menu-grupo-flecha" aria-hidden="true">
            <QIcono nombre="derecha" tamaño="xs" />
          </span>
        </button>
        {abierto && (
          <ul id={idLista} className="menu-pantallas">
            {g.items.map((i) => {
              const esFavorito = control.favoritos.includes(i.url);
              return (
                <li key={i.url}>
                  <Link
                    to={i.url}
                    className="menu-pantalla"
                    aria-current={i.url === urlActual ? "page" : undefined}
                    onClick={cerrarEnMovil}
                  >
                    <Resaltado texto={nombreMenu(i.nombre)} filtro={filtro} />
                  </Link>
                  <button
                    type="button"
                    className="menu-estrella"
                    data-favorito={esFavorito || undefined}
                    aria-pressed={esFavorito}
                    aria-label={
                      esFavorito
                        ? t("ui.menu.quitarNombreDeFavoritos", { nombre: nombreMenu(i.nombre) })
                        : t("ui.menu.anadirNombreAFavoritos", { nombre: nombreMenu(i.nombre) })
                    }
                    onClick={() => control.alternarFavorito(i.url)}
                  >
                    <QIcono
                      nombre={esFavorito ? "estrella_rellena" : "estrella"}
                      tamaño="xs"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };

  const renderExpandido = () => (
    <>
      <div className="menu-filtro">
        <QIcono nombre="buscar" tamaño="sm" />
        <QInput
          nombre="filtro_menu"
          label=""
          condensado
          placeholder={t("ui.menu.filtrarElMenu")}
          valor={filtro}
          onChange={(v) => setFiltro(v)}
        />
      </div>
      <nav className="menu-cuerpo" aria-label={t("ui.menu.menuPrincipal")}>
        {!q && favoritos.length > 0 && (
          <section className="menu-seccion" aria-labelledby="menu-favoritos">
            <h2 id="menu-favoritos">{t("ui.menu.favoritos")}</h2>
            <ul>{favoritos.map((p) => fila(p, "estrella_rellena"))}</ul>
          </section>
        )}
        {!q && recientes.length > 0 && (
          <section className="menu-seccion" aria-labelledby="menu-recientes">
            <h2 id="menu-recientes">{t("ui.menu.recientes")}</h2>
            <ul>{recientes.map((p) => fila(p, "reloj"))}</ul>
          </section>
        )}
        {agruparPorArea(gruposFiltrados).map(({ area, grupos: delArea }) => (
          <section
            key={area || "sin-area"}
            className="menu-seccion"
            aria-label={area ? nombreMenu(area) : t("ui.menu.general")}
          >
            {area && <h2>{nombreMenu(area)}</h2>}
            <ul>{delArea.map(renderGrupo)}</ul>
          </section>
        ))}
        {gruposFiltrados.length === 0 && (
          <div className="menu-sin-resultados">
            <span>{t("ui.menu.ningunaPantallaContieneFiltro", { filtro })}</span>
            <button type="button" onClick={control.abrirBusqueda}>
              {t("ui.menu.buscarEnTodoCtrlK")}
            </button>
          </div>
        )}
      </nav>
      {!esMovil && (
        <div className="menu-pie">
          <button
            type="button"
            className="menu-fila"
            onClick={control.alternarLateralExpandido}
          >
            <QIcono nombre="menu_contraer" tamaño="sm" />
            {t("ui.menu.contraerMenu")}
          </button>
        </div>
      )}
    </>
  );

  const grupoFlyout = grupos.find((g) => g.nombre === flyout?.grupo);
  // El carril sigue el mismo orden que el menú expandido (por áreas).
  const gruposCarril = agruparPorArea(grupos).flatMap((a) => a.grupos);

  const posicionFlyout = (grupo: string, boton: HTMLElement) => {
    const carril = refCarril.current?.getBoundingClientRect();
    const icono = boton.getBoundingClientRect();
    if (!carril) return { grupo, top: 0 };
    return icono.top - carril.top > carril.height / 2
      ? { grupo, bottom: carril.bottom - icono.bottom }
      : { grupo, top: icono.top - carril.top };
  };

  const renderCarril = () => (
    <nav className="menu-carril" aria-label={t("ui.menu.menuPrincipal")} ref={refCarril}>
      <button
        type="button"
        className="menu-carril-boton"
        aria-label={t("ui.menu.buscarCtrlK")}
        title={t("ui.menu.buscarCtrlK")}
        onClick={control.abrirBusqueda}
      >
        <QIcono nombre="buscar" tamaño="md" />
      </button>
      <span className="menu-carril-separador" aria-hidden="true" />
      {/* Solo los grupos hacen scroll: búsqueda y expandir quedan siempre a la vista. */}
      <div className="menu-carril-grupos" onScroll={() => setFlyout(null)}>
      {gruposCarril.map((g) =>
        g.url ? (
          <Link
            key={g.nombre}
            to={g.url}
            className="menu-carril-boton"
            data-actual={contieneActual(g) || undefined}
            aria-label={nombreMenu(g.nombre)}
            title={nombreMenu(g.nombre)}
          >
            <QIcono nombre={g.icono} tamaño="md" />
          </Link>
        ) : (
          <button
            key={g.nombre}
            type="button"
            className="menu-carril-boton"
            data-actual={contieneActual(g) || undefined}
            data-abierto={flyout?.grupo === g.nombre || undefined}
            aria-label={nombreMenu(g.nombre)}
            aria-expanded={flyout?.grupo === g.nombre}
            title={nombreMenu(g.nombre)}
            onClick={(e) =>
              setFlyout(
                flyout?.grupo === g.nombre
                  ? null
                  : posicionFlyout(g.nombre, e.currentTarget)
              )
            }
          >
            <QIcono nombre={g.icono} tamaño="md" />
          </button>
        )
      )}
      </div>
      <button
        type="button"
        className="menu-carril-boton menu-carril-expandir"
        aria-label={t("ui.menu.expandirMenu")}
        title={t("ui.menu.expandirMenu")}
        onClick={control.alternarLateralExpandido}
      >
        <QIcono nombre="menu_expandir" tamaño="md" />
      </button>
      {grupoFlyout && flyout && (
        <div
          className="menu-flyout"
          role="dialog"
          aria-label={nombreMenu(grupoFlyout.nombre)}
          style={{ top: flyout.top, bottom: flyout.bottom }}
        >
          <span className="menu-flyout-titulo">{nombreMenu(grupoFlyout.nombre)}</span>
          <ul>
            {grupoFlyout.items.map((i) => (
              <li key={i.url}>
                <Link
                  to={i.url}
                  className="menu-pantalla"
                  aria-current={i.url === urlActual ? "page" : undefined}
                >
                  {nombreMenu(i.nombre)}
                  {control.favoritos.includes(i.url) && (
                    <QIcono nombre="estrella_rellena" tamaño="xs" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );

  // Sin sesión y sin entradas públicas (p. ej. en el login) no hay menú que enseñar.
  if ((!expandido && ocultoAlPlegar) || (!conSesion && grupos.length === 0)) {
    return <menu-lateral data-modo="oculto" />;
  }

  return (
    <menu-lateral
      className={control.menuAbierto.lateral ? "activo" : ""}
      data-modo={expandido ? "expandido" : "contraido"}
    >
      <aside id="menu-principal">
        {expandido ? renderExpandido() : renderCarril()}
      </aside>
    </menu-lateral>
  );
};

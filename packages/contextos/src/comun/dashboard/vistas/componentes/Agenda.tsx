import { AvatarResponsable } from "#/auth/avatar/AvatarResponsable.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { localeActual } from "@olula/lib/i18n/i18n.ts";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useTComun } from "../../../i18n/index.ts";
import { VistaAgenda } from "../../../pendientes/diseño.ts";
import {
  diasDelRango,
  estaVencido,
  festivosDelDia,
  hoyISO,
  horaDe,
  mismoMes,
  moverAncla,
  pendientesDelDia,
  rangoAgenda,
  rutaPendiente,
} from "../../../pendientes/dominio.ts";
import { useFestivos, usePendientes } from "../../../pendientes/usePendientes.ts";
import { ComponenteDashboard } from "../../diseño.ts";
import { MarcoComponente } from "./MarcoComponente.tsx";
import "./Agenda.css";

const DIAS_SEMANA = 7;

/**
 * Agenda con vista de semana y de mes: los pendientes con fecha en el rango visible y, si el
 * componente tiene `opciones.calendario_id`, los festivos de ese calendario. Rejilla propia.
 */
export const Agenda = ({ componente }: { componente: ComponenteDashboard }) => {
  const t = useTComun();
  const hoy = useMemo(() => hoyISO(), []);
  const [vista, setVista] = useState<VistaAgenda>("semana");
  const [ancla, setAncla] = useState(hoy);

  const { desde, hasta } = rangoAgenda(vista, ancla);
  const { datos, cargando, error } = usePendientes({ desde, hasta, conHechas: true });
  const festivos = useFestivos(componente.opciones.calendario_id, desde, hasta);
  const dias = useMemo(() => diasDelRango(desde, hasta), [desde, hasta]);

  const formatoCabecera = new Intl.DateTimeFormat(localeActual(), { weekday: "short", timeZone: "UTC" });
  const formatoTitulo = new Intl.DateTimeFormat(localeActual(), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const titulo =
    vista === "mes"
      ? formatoTitulo.format(new Date(`${ancla.slice(0, 7)}-01T00:00:00Z`))
      : `${desde.slice(8)}/${desde.slice(5, 7)} – ${hasta.slice(8)}/${hasta.slice(5, 7)}`;

  return (
    <MarcoComponente
      titulo={componente.titulo}
      pie={
        datos.errores.length > 0 ? (
          <p className="aviso-pendientes" role="status">
            {t("pendientes.avisoErrores", { origenes: datos.errores.join(", ") })}
          </p>
        ) : undefined
      }
      error={error}
    >
      <div className="Agenda">
        <div className="agenda-barra">
          <QBoton
            tamaño="pequeño"
            variante="borde"
            onClick={() => setAncla(moverAncla(vista, ancla, -1))}
            props={{ "aria-label": t("agendaPendientes.anterior"), title: t("agendaPendientes.anterior") }}
          >
            ‹
          </QBoton>
          <QBoton tamaño="pequeño" variante="borde" onClick={() => setAncla(hoy)}>
            {t("agendaPendientes.hoy")}
          </QBoton>
          <QBoton
            tamaño="pequeño"
            variante="borde"
            onClick={() => setAncla(moverAncla(vista, ancla, 1))}
            props={{ "aria-label": t("agendaPendientes.siguiente"), title: t("agendaPendientes.siguiente") }}
          >
            ›
          </QBoton>
          <span className="agenda-titulo" aria-live="polite">
            {titulo}
          </span>
          <span className="agenda-vistas">
            {(["semana", "mes"] as const).map((v) => (
              <QBoton
                key={v}
                tamaño="pequeño"
                variante={vista === v ? "solido" : "borde"}
                onClick={() => setVista(v)}
                props={{ "aria-pressed": vista === v }}
              >
                {t(`agendaPendientes.${v}`)}
              </QBoton>
            ))}
          </span>
        </div>

        <div className="agenda-rejilla" data-vista={vista} data-cargando={cargando || undefined}>
          {dias.slice(0, DIAS_SEMANA).map((d) => (
            <div key={`cab-${d}`} className="agenda-cabecera">
              {formatoCabecera.format(new Date(`${d}T00:00:00Z`))}
            </div>
          ))}
          {dias.map((dia) => {
            const pendientes = pendientesDelDia(datos.datos, dia);
            const delDia = festivosDelDia(festivos, dia);
            return (
              <div
                key={dia}
                className="agenda-dia"
                data-hoy={dia === hoy || undefined}
                data-fuera={(vista === "mes" && !mismoMes(dia, ancla)) || undefined}
                data-festivo={delDia.some((f) => f.tipo === "FESTIVO") || undefined}
              >
                <span className="agenda-numero">{Number(dia.slice(8))}</span>
                {delDia.map((f) => (
                  <span key={f.descripcion} className="agenda-festivo" title={f.descripcion}>
                    {f.descripcion}
                  </span>
                ))}
                {pendientes.map((p) => {
                  const ruta = rutaPendiente(p);
                  const hora = horaDe(p.fecha);
                  const texto = `${hora && dia === p.fecha?.slice(0, 10) ? `${hora} ` : ""}${p.titulo}`;
                  return (
                    <span
                      key={p.id}
                      className="agenda-pendiente"
                      data-vencido={estaVencido(p, hoy) || undefined}
                      data-hecha={p.estado === "hecha" || undefined}
                      data-prioridad={p.prioridad}
                      title={p.titulo}
                    >
                      <AvatarResponsable
                        tipo={p.responsable.tipo}
                        id={p.responsable.id}
                        nombre={p.responsable.id}
                        tamaño="xxs"
                        decorativo
                      />
                      <span className="agenda-pendiente-texto">
                        {ruta ? <Link to={ruta}>{texto}</Link> : texto}
                      </span>
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </MarcoComponente>
  );
};

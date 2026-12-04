import { OlulaWordmark } from "@olula/componentes/tema/Olula.jsx";
import {
    IconBuildingFactory2, IconBuildingStore, IconSeedling, IconTool, IconTrendingUp, IconTruck,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Periodicidad } from "../../saas_suscripcion/diseño.ts";
import { FormularioRegistro } from "../registro/FormularioRegistro.tsx";
import { usePlanRegistro } from "../registro/usePlanRegistro.ts";
import {
    ANCLA_PLANES, ANCLA_REGISTRO, construirTarjetasPlanes, diasPruebaDestacado, primerPlanConMcp, textoCtaPrueba,
} from "./dominio.ts";
import estilos from "./Landing.module.css";
import { tRegistro, useTRegistro } from "#/saas_registro/i18n/index.ts";

const irA = (ancla: string) =>
    document.getElementById(ancla)?.scrollIntoView({ behavior: "smooth", block: "start" });

const PREGUNTAS = [
    {
        get pregunta() { return tRegistro("landing.p1"); },
        get respuesta() { return tRegistro("landing.r1"); },
    },
    {
        get pregunta() { return tRegistro("landing.p2"); },
        get respuesta() { return tRegistro("landing.r2"); },
    },
    {
        get pregunta() { return tRegistro("landing.p3"); },
        get respuesta() { return tRegistro("landing.r3"); },
    },
    {
        get pregunta() { return tRegistro("landing.p4"); },
        get respuesta() { return tRegistro("landing.r4"); },
    },
];

/**
 * Página de bienvenida de Olula SaaS: qué es, qué ofrece, planes y registro de empresa.
 * Es la página de acceso de quien llega sin sesión; el login queda en un enlace.
 */


/** Las tres etapas de crecimiento con Olula. */
const PASOS = [
    {
        Icono: IconSeedling,
        get titulo() { return tRegistro("landing.paso1Titulo"); },
        get lema() { return tRegistro("landing.paso1Lema"); },
        get texto() { return tRegistro("landing.paso1Texto"); },
    },
    {
        Icono: IconTrendingUp,
        get titulo() { return tRegistro("landing.paso2Titulo"); },
        get lema() { return tRegistro("landing.paso2Lema"); },
        get texto() { return tRegistro("landing.paso2Texto"); },
    },
    {
        Icono: IconTool,
        get titulo() { return tRegistro("landing.paso3Titulo"); },
        get lema() { return tRegistro("landing.paso3Lema"); },
        get texto() { return tRegistro("landing.paso3Texto"); },
    },
];

/** Ejemplos de cómo va creciendo una empresa en Olula, activando capacidades por orden. */
const CAMINOS = [
    {
        get sector() { return tRegistro("landing.retail"); }, Icono: IconBuildingStore,
        get pasos() { return [tRegistro("landing.tpv"), tRegistro("landing.multitienda"), tRegistro("landing.ecommerce"), tRegistro("landing.retail360"), tRegistro("landing.b2b")]; },
    },
    {
        get sector() { return tRegistro("landing.distribucion"); }, Icono: IconTruck,
        get pasos() { return [tRegistro("landing.almacen"), tRegistro("landing.trazabilidad"), tRegistro("landing.agencias"), tRegistro("landing.sga"), tRegistro("landing.b2b")]; },
    },
    {
        get sector() { return tRegistro("landing.produccion"); }, Icono: IconBuildingFactory2,
        get pasos() {
            return [tRegistro("landing.escandallo"), tRegistro("landing.procesos"), tRegistro("landing.seguimientoPlanta"),
                tRegistro("landing.integracionProveedores"), tRegistro("landing.agencias"), tRegistro("landing.b2b")];
        },
    },
];

/** Contacto comercial (el mismo de las landings de yeboyebo.es). */
const ENLACE_CONTACTO =
    "mailto:antonio@yeboyebo.es?subject=" + encodeURIComponent("Quiero información sobre Olula") +
    "&body=" + encodeURIComponent("Hola equipo de Yeboyebo,\n\nMe interesa Olula para mi empresa.\n\nGracias.");

/** Capturas reales del ERP (las de los mails de novedades), con su explicación. */
const FILAS_CAPTURAS = [
    {
        imagen: "/landing/Dashboard.png", ancho: 1130, alto: 560,
        get alt() { return tRegistro("landing.c1Alt"); },
        get antetitulo() { return tRegistro("landing.c1Antetitulo"); },
        get titulo() { return tRegistro("landing.c1Titulo"); },
        get texto() { return tRegistro("landing.c1Texto"); },
        get puntos() { return [tRegistro("landing.c1P1"), tRegistro("landing.c1P2"), tRegistro("landing.c1P3")]; },
    },
    {
        imagen: "/landing/DashboardMapa.png", ancho: 1130, alto: 523,
        get alt() { return tRegistro("landing.c2Alt"); },
        get antetitulo() { return tRegistro("landing.c2Antetitulo"); },
        get titulo() { return tRegistro("landing.c2Titulo"); },
        get texto() { return tRegistro("landing.c2Texto"); },
        get puntos() { return [tRegistro("landing.c2P1"), tRegistro("landing.c2P2"), tRegistro("landing.c2P3")]; },
    },
    {
        imagen: "/landing/BancosConectados.png", ancho: 1108, alto: 961,
        get alt() { return tRegistro("landing.c3Alt"); },
        get antetitulo() { return tRegistro("landing.c3Antetitulo"); },
        get titulo() { return tRegistro("landing.c3Titulo"); },
        get texto() { return tRegistro("landing.c3Texto"); },
        get puntos() { return [tRegistro("landing.c3P1"), tRegistro("landing.c3P2"), tRegistro("landing.c3P3")]; },
    },
];

export const Landing = () => {
    const t = useTRegistro();
    const plan = usePlanRegistro();
    const { catalogo, cargando, periodicidad, setPlanId, setPeriodicidad } = plan;
    const [enviado, setEnviado] = useState(false);
    const { hash } = useLocation();

    // Enlace directo a un ancla (p. ej. desde el login): el router no hace scroll por sí solo.
    useEffect(() => {
        if (hash) irA(hash.slice(1));
    }, [hash]);

    const dias = diasPruebaDestacado(catalogo);
    const planMcp = primerPlanConMcp(catalogo);
    const tarjetas = catalogo ? construirTarjetasPlanes(catalogo, periodicidad) : [];

    const elegirPlan = (id: string) => {
        setPlanId(id);
        irA(ANCLA_REGISTRO);
    };

    return (
        <div className={estilos.pagina}>
            <header className={estilos.cabecera}>
                <div className={estilos.cabeceraContenido}>
                    <Link to="/" className={estilos.logo} aria-label={t("landing.olulaInicio")}>
                        <OlulaWordmark color="currentColor" bowlColor="currentColor" className="" style={{ height: "1.75rem", width: "auto", display: "block" }} />
                    </Link>
                    <Link to="/login" className={estilos.entrar}>{t("landing.entrar")}</Link>
                </div>
            </header>

            <main>
                <div className={estilos.heroFondo}>
                    <section className={`${estilos.seccion} ${estilos.hero}`}>
                        <h1>{t("landing.creceConOlula")}</h1>
                        <p className={estilos.lead}>
                            {t("landing.lead")}
                        </p>
                        <div className={estilos.heroAcciones}>
                            <button type="button" className={estilos.botonPrimario} onClick={() => irA(ANCLA_REGISTRO)}>
                                {textoCtaPrueba(dias)}
                            </button>
                            <button type="button" className={estilos.botonSecundario} onClick={() => irA(ANCLA_PLANES)}>
                                {t("landing.verPlanes")}
                            </button>
                        </div>
                        {dias > 0 && <p className={estilos.nota}>{t("landing.sinTarjeta")}</p>}
                        <figure className={estilos.captura}>
                            <img src="/landing/ERPOnline.png" width={1138} height={603}
                                alt={t("landing.altHero")} />
                        </figure>
                    </section>
                </div>

                <section className={estilos.seccion} aria-labelledby="titulo-origen">
                    <h2 id="titulo-origen">{t("landing.origenTitulo")}</h2>
                    <div className={estilos.origen}>
                        <p>{t("landing.origen1")}</p>
                        <p>{t("landing.origen2")}</p>
                        <p>{t("landing.origen3")}</p>
                    </div>
                </section>

                <section className={`${estilos.seccion} ${estilos.camino}`} aria-labelledby="titulo-camino">
                    <span className={estilos.antetitulo}>{t("landing.tuCamino")}</span>
                    <h2 id="titulo-camino">{t("landing.caminoTitulo")}</h2>

                    <ol className={estilos.pasos}>
                        {PASOS.map(({ Icono, titulo, lema, texto }, i) => (
                            <li key={titulo} className={estilos.paso}>
                                <span className={estilos.pasoIcono} aria-hidden="true"><Icono size={26} stroke={1.6} /></span>
                                <span className={estilos.pasoNumero}>{t("landing.paso", { n: i + 1 })}</span>
                                <h3>{titulo}</h3>
                                <p className={estilos.pasoLema}>{lema}</p>
                                <p>{texto}</p>
                            </li>
                        ))}
                    </ol>

                    <div className={estilos.caminosPanel}>
                        <div className={estilos.caminosCabecera}>
                            <h3>{t("landing.caminosDeEjemplo")}</h3>
                            <p>
                                {t("landing.ningunaEmpresa")}{" "}
                                <strong>{t("landing.compatibles")}</strong>{t("landing.sinDivisiones")}
                            </p>
                        </div>
                        <ul className={estilos.caminos}>
                            {CAMINOS.map(({ sector, Icono, pasos }) => (
                                <li key={sector} className={estilos.caminoSector}>
                                    <span className={estilos.caminoTitulo}>
                                        <Icono size={20} stroke={1.7} aria-hidden="true" />
                                        {sector}
                                    </span>
                                    <ol aria-label={t("landing.caminoDe", { sector })}>
                                        {pasos.map((paso) => <li key={paso}>{paso}</li>)}
                                    </ol>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className={estilos.taller}>
                        <div>
                            <h3>{t("landing.tallerTitulo")}</h3>
                            <p>{t("landing.tallerTexto")}</p>
                        </div>
                        <a className={estilos.botonTaller} href={ENLACE_CONTACTO}>{t("landing.hablaConNosotros")}</a>
                    </div>
                </section>

                <section className={estilos.seccion} aria-labelledby="titulo-ventajas">
                    <h2 id="titulo-ventajas">{t("landing.loQueEncuentras")}</h2>
                    <ul className={estilos.ventajas}>
                        <li>
                            <h3>{t("landing.v1Titulo")}</h3>
                            <p>{t("landing.v1Texto")}</p>
                        </li>
                        <li>
                            <h3>{t("landing.v2Titulo")}</h3>
                            <p>{t("landing.v2Texto")}</p>
                        </li>
                        <li>
                            <h3>{t("landing.v3Titulo")}</h3>
                            <p>
                                {t("landing.v3Texto")}
                                {planMcp ? t("landing.desdeElPlan", { plan: planMcp }) : ""}.
                            </p>
                        </li>
                        <li>
                            <h3>{t("landing.v4Titulo")}</h3>
                            <p>{t("landing.v4Texto")}</p>
                        </li>
                        <li>
                            <h3>{t("landing.v5Titulo")}</h3>
                            <p>{t("landing.v5Texto")}</p>
                        </li>
                        <li>
                            <h3>{t("landing.v6Titulo")}</h3>
                            <p>{t("landing.v6Texto")}</p>
                        </li>
                    </ul>
                </section>

                <section className={estilos.seccion} aria-labelledby="titulo-capturas">
                    <h2 id="titulo-capturas">{t("landing.asiSeTrabaja")}</h2>
                    <div className={estilos.filas}>
                        {FILAS_CAPTURAS.map((f) => (
                            <article key={f.imagen} className={estilos.fila}>
                                <figure className={estilos.captura}>
                                    <img src={f.imagen} width={f.ancho} height={f.alto} loading="lazy" alt={f.alt} />
                                </figure>
                                <div className={estilos.filaTexto}>
                                    <span className={estilos.antetitulo}>{f.antetitulo}</span>
                                    <h3>{f.titulo}</h3>
                                    <p>{f.texto}</p>
                                    <ul>
                                        {f.puntos.map((punto) => <li key={punto}>{punto}</li>)}
                                    </ul>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section id={ANCLA_PLANES} className={estilos.seccion} aria-labelledby="titulo-planes">
                    <h2 id="titulo-planes">{t("landing.planes")}</h2>
                    {catalogo && tarjetas.length > 0 ? (
                        <>
                            <div className={estilos.periodicidad} role="radiogroup" aria-label={t("landing.periodicidadFacturacion")}>
                                {(["mensual", "anual"] as Periodicidad[]).map((p) => (
                                    <button key={p} type="button" role="radio" aria-checked={periodicidad === p}
                                        className={periodicidad === p ? estilos.activo : ""}
                                        onClick={() => setPeriodicidad(p)}>
                                        {p === "mensual" ? t("landing.mensual") : t("landing.anual")}
                                    </button>
                                ))}
                            </div>
                            <ul className={estilos.planes}>
                                {tarjetas.map((tarjeta) => (
                                    <li key={tarjeta.id} className={`${estilos.plan} ${tarjeta.destacado ? estilos.destacado : ""}`}>
                                        {tarjeta.destacado && <span className={estilos.etiqueta}>{t("landing.recomendado")}</span>}
                                        <h3>{tarjeta.nombre}</h3>
                                        <p className={estilos.precio}>{tarjeta.precio}</p>
                                        {tarjeta.ahorro && <p className={estilos.ahorro}>{tarjeta.ahorro}</p>}
                                        {tarjeta.descripcion && <p className={estilos.descripcionPlan}>{tarjeta.descripcion}</p>}
                                        <ul className={estilos.incluye}>
                                            {tarjeta.usuarios && <li>{tarjeta.usuarios}</li>}
                                            {tarjeta.consultasIa && <li>{tarjeta.consultasIa}</li>}
                                            {tarjeta.modulos.map((m) => <li key={m}>{m}</li>)}
                                        </ul>
                                        {tarjeta.diasPrueba > 0 && <p className={estilos.nota}>{t("landing.diasGratisSinTarjeta", { dias: tarjeta.diasPrueba })}</p>}
                                        <button type="button"
                                            className={tarjeta.destacado ? estilos.botonPrimario : estilos.botonSecundario}
                                            onClick={() => elegirPlan(tarjeta.id)}>
                                            {t("landing.empezarConEstePlan")}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            <p className={estilos.nota}>{t("landing.preciosSinIva")}</p>
                        </>
                    ) : (
                        <p className={estilos.aviso} role="status">
                            {cargando
                                ? t("landing.cargandoPlanes")
                                : t("landing.sinPlanes")}
                        </p>
                    )}
                </section>

                <section id={ANCLA_REGISTRO} className={`${estilos.seccion} ${estilos.registro}`} aria-labelledby="titulo-registro">
                    <h2 id="titulo-registro">{enviado ? t("landing.revisaTuCorreo") : t("landing.creaTuEmpresa")}</h2>
                    {!enviado && dias > 0 && (
                        <p className={estilos.nota}>{t("landing.diasGratis", { dias })}</p>
                    )}
                    <div className={estilos.cajaRegistro}>
                        <FormularioRegistro plan={plan} tituloAviso={false} onEnviado={() => setEnviado(true)} />
                    </div>
                    <p className={estilos.yaCuenta}>
                        {t("landing.yaTienesCuenta")} <Link to="/login">{t("landing.entrar")}</Link>
                    </p>
                </section>

                <div className={estilos.bandaFinal}>
                    <section className={estilos.seccion} aria-labelledby="titulo-faq">
                        <h2 id="titulo-faq">{t("landing.preguntasFrecuentes")}</h2>
                        <dl className={estilos.preguntas}>
                            {PREGUNTAS.map((p) => (
                                <div key={p.pregunta}>
                                    <dt>{p.pregunta}</dt>
                                    <dd>{p.respuesta}</dd>
                                </div>
                            ))}
                        </dl>

                        <div className={estilos.contacto}>
                            <div>
                                <h3>{t("landing.prefieresPersona")}</h3>
                                <p>{t("landing.contamos")}</p>
                            </div>
                            <a className={estilos.botonContacto} href={ENLACE_CONTACTO}>
                                {t("landing.escribenos")}
                            </a>
                        </div>
                    </section>
                </div>
            </main>

            <footer className={estilos.pie}>
                <div className={estilos.pieContenido}>
                    <span>
                        {t("landing.pieOlulaEs")}{" "}
                        <a href="https://yeboyebo.es" target="_blank" rel="noopener noreferrer">yeboyebo</a>
                        {t("landing.pieAnios")}
                    </span>
                    <nav className={estilos.pieEnlaces} aria-label={t("landing.enlacesDelPie")}>
                        <a href={ENLACE_CONTACTO}>{t("landing.contacto")}</a>
                        <a href="https://yeboyebo.es" target="_blank" rel="noopener noreferrer">yeboyebo.es</a>
                        <Link to="/login">{t("landing.entrar")}</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
};

import { Catalog } from "@a2ui/web_core/v0_9";
import { basicCatalog, type ReactComponentImplementation } from "@a2ui/react/v0_9";
import { Boton } from "#/asistente/vistas/catalogo/Boton.tsx";
import { Formulario } from "#/asistente/vistas/catalogo/Formulario.tsx";
import { Tabla } from "#/asistente/vistas/catalogo/Tabla.tsx";
import { TarjetaDatos } from "#/asistente/vistas/catalogo/TarjetaDatos.tsx";
import { TarjetaConfirmacion } from "#/asistente/vistas/catalogo/TarjetaConfirmacion.tsx";
import { TarjetaResultado } from "#/asistente/vistas/catalogo/TarjetaResultado.tsx";
import { TarjetaMetrica } from "#/asistente/vistas/catalogo/TarjetaMetrica.tsx";
import { ListaSeleccion } from "#/asistente/vistas/catalogo/ListaSeleccion.tsx";

// Mismo catalogId que el básico — el backend no tiene que cambiar el createSurface,
// solo empezar a usar los nombres de componente nuevos (Tabla/TarjetaDatos/Boton/
// TarjetaConfirmacion/Formulario/TarjetaResultado/TarjetaMetrica/ListaSeleccion) dentro
// de updateComponents.
const componentes = [
    ...basicCatalog.components.values(), Tabla, TarjetaDatos, Boton, TarjetaConfirmacion, Formulario,
    TarjetaResultado, TarjetaMetrica, ListaSeleccion,
];
const funciones = [...basicCatalog.functions.values()];

export const catalogoAsistente = new Catalog<ReactComponentImplementation>(
    basicCatalog.id, componentes, funciones
);

// @a2ui 0.10 cambió el id del catálogo básico v0_9 (antes …/v0_9/basic_catalog.json, ahora
// …/v0_9/catalogs/basic/catalog.json). El backend aún envía el antiguo en createSurface:
// registramos el mismo catálogo con ese id para no romper el contrato.
export const ID_CATALOGO_BASICO_ANTERIOR = "https://a2ui.org/specification/v0_9/basic_catalog.json";

export const catalogoAsistenteAnterior = new Catalog<ReactComponentImplementation>(
    ID_CATALOGO_BASICO_ANTERIOR, componentes, funciones
);

export const catalogosAsistente = [catalogoAsistente, catalogoAsistenteAnterior];

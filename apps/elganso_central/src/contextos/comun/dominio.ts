/** Opción de un selector de maestro (como las de QSelect). */
export type OpcionSelector = { valor: string; descripcion: string; [dato: string]: unknown };

const normalizar = (texto: string) =>
    texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Las opciones cuyo código o descripción contienen todas las palabras de `texto` (sin
 * distinguir mayúsculas ni acentos). Primero las que empiezan por el texto en el código.
 */
export const filtrarOpciones = <T extends OpcionSelector>(opciones: T[], texto: string): T[] => {
    const buscado = normalizar(texto.trim());
    const palabras = buscado.split(/\s+/).filter(Boolean);
    if (palabras.length === 0) return opciones;
    const coinciden = opciones.filter((o) => {
        const campos = normalizar(`${o.valor} ${o.descripcion}`);
        return palabras.every((p) => campos.includes(p));
    });
    const empiezan = (o: T) => normalizar(o.valor).startsWith(buscado);
    return [...coinciden.filter(empiezan), ...coinciden.filter((o) => !empiezan(o))];
};

/** "CÓDIGO - Descripción", o solo uno si el otro falta o es igual. */
export const etiquetaOpcion = (o: { valor: string; descripcion: string }): string =>
    !o.descripcion || o.descripcion === o.valor ? o.valor : `${o.valor} - ${o.descripcion}`;

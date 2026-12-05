/** Tonos del avatar: el nombre es el que viaja a la API (`color`). */
export const TONOS_AVATAR = [
  "azul",
  "verde_azulado",
  "violeta",
  "rosa",
  "indigo",
  "cian",
  "olula",
  "gris",
] as const;

export type TonoAvatar = (typeof TONOS_AVATAR)[number];

export const esTonoAvatar = (valor: unknown): valor is TonoAvatar =>
  typeof valor === "string" && (TONOS_AVATAR as readonly string[]).includes(valor);

/**
 * Iniciales de un nombre: las de las dos primeras palabras o, con una sola, sus dos primeras
 * letras. En mayúsculas; vacío si no hay nombre.
 */
export const inicialesDe = (nombre: string | undefined | null): string => {
  const palabras = (nombre ?? "").trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "";
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase();
  return palabras[0].slice(0, 2).toUpperCase();
};

/** Las iniciales a pintar: las elegidas (máx. 2) o, si no hay, las del nombre. */
export const inicialesAvatar = (
  nombre: string | undefined | null,
  iniciales?: string | null,
): string => {
  const propias = (iniciales ?? "").trim().slice(0, 2).toUpperCase();
  return propias || inicialesDe(nombre);
};

/** Tono estable a partir de una semilla (el id): la misma semilla da siempre el mismo tono. */
export const tonoPorDefecto = (semilla: string | undefined | null): TonoAvatar => {
  let h = 0;
  for (const c of semilla ?? "") h = (h * 31 + c.charCodeAt(0)) % 997;
  return TONOS_AVATAR[h % TONOS_AVATAR.length];
};

/** El tono elegido o, sin él, el de por defecto por hash de la semilla (o del nombre). */
export const tonoAvatar = (
  color: string | undefined | null,
  semilla?: string | null,
  nombre?: string | null,
): TonoAvatar => (esTonoAvatar(color) ? color : tonoPorDefecto(semilla || nombre));

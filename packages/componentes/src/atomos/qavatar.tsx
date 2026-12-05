import { useEffect, useState } from "react";
import { inicialesAvatar, tonoAvatar } from "./avatar.ts";
import "./qavatar.css";

export type TamañoAvatar = "xxs" | "xs" | "sm" | "md" | "lg" | "xl";

interface QAvatarProps {
  nombre?: string;
  /**
   * xxs 16 px, xs 24 px, sm 32 px, md 48 px, lg 64 px, xl 112 px. (sm, md y lg conservan
   * el tamaño que tenían antes de añadir los pequeños.)
   */
  tamaño?: TamañoAvatar;
  forma?: "circulo" | "cuadrado";
  /** Nombre de tono (`azul`, `verde_azulado`...). Sin él, el de por defecto por hash de la semilla. */
  color?: string | null;
  /** Con qué se calcula el tono por defecto (el id); sin ella ni `color`, el avatar es el de siempre. */
  semilla?: string;
  /** Sustituye a las iniciales del nombre. */
  iniciales?: string | null;
  /** Url de la imagen; si no carga, se muestran las iniciales. */
  imagen?: string | null;
  /** Con el nombre al lado, el avatar es decoración y no se anuncia. */
  decorativo?: boolean;
  className?: string;
}

export const QAvatar = ({
  nombre,
  tamaño = "md",
  forma = "circulo",
  color,
  semilla,
  iniciales,
  imagen,
  decorativo = false,
  className = "",
  children,
}: React.PropsWithChildren<QAvatarProps>) => {
  const [imagenFallida, setImagenFallida] = useState(false);

  useEffect(() => setImagenFallida(false), [imagen]);

  const conTono = Boolean(color) || Boolean(semilla);
  const mostrarImagen = Boolean(imagen) && !imagenFallida;

  return (
    <div
      className={`q-avatar ${tamaño} ${className}`}
      data-forma={forma}
      data-tono={conTono ? tonoAvatar(color, semilla, nombre) : undefined}
      data-imagen={mostrarImagen || undefined}
      role={decorativo ? undefined : "img"}
      aria-label={decorativo ? undefined : nombre || undefined}
      aria-hidden={decorativo || undefined}
    >
      {mostrarImagen ? (
        <img src={imagen ?? undefined} alt="" onError={() => setImagenFallida(true)} />
      ) : (
        (children ?? inicialesAvatar(nombre, iniciales))
      )}
    </div>
  );
};

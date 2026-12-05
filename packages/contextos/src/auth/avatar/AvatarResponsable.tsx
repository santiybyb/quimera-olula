import { QAvatar, TamañoAvatar } from "@olula/componentes/atomos/qavatar.tsx";
import { TipoAvatar } from "./diseño.ts";
import { useAvatar, useImagenAvatar } from "./useAvatares.ts";

/**
 * Avatar de un usuario (redondo) o de un grupo (cuadrado): el personalizado si lo tiene
 * (imagen, color, iniciales) y, si no, sus iniciales en un tono que sale del id.
 * Con el nombre escrito al lado, se pasa `decorativo`.
 */
export const AvatarResponsable = ({
    tipo,
    id,
    nombre,
    tamaño = "sm",
    decorativo = false,
}: {
    tipo: TipoAvatar;
    id: string;
    nombre?: string;
    tamaño?: TamañoAvatar;
    decorativo?: boolean;
}) => {
    const avatar = useAvatar(tipo, id);
    const imagen = useImagenAvatar(avatar, tamaño !== "xl");

    return (
        <QAvatar
            nombre={nombre || id}
            semilla={id}
            forma={tipo === "grupo" ? "cuadrado" : "circulo"}
            tamaño={tamaño}
            color={avatar?.color}
            iniciales={avatar?.iniciales}
            imagen={imagen}
            decorativo={decorativo}
        />
    );
};

/** El avatar del usuario conectado en el menú de la cabecera (`Componentes.menu_usuario_avatar`). */
export const AvatarUsuarioMenu = ({ usuarioId, nombre }: { usuarioId: string; nombre: string }) => (
    <AvatarResponsable tipo="usuario" id={usuarioId} nombre={nombre} tamaño="md" decorativo />
);

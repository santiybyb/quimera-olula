import { PLANTILLA_FICHA } from "#/almacen/comun/fichas.ts";
import { QSelect } from "@olula/componentes/index.js";
import { QAutocompletarProps } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { Filtro, Orden } from "@olula/lib/diseño.ts";
import { FactoryCtx } from "@olula/lib/factory_ctx.tsx";
import { ReactNode, useContext, useEffect, useState } from "react";
import { obtenerAlmacenes } from "../../almacen/infraestructura.ts";
import { tAlmacen } from "../../i18n/index.ts";

export type AlmacenProps = Omit<QAutocompletarProps, "obtenerOpciones" | "label"> & { label?: string };

type OpcionAlmacen = {
  valor: string;
  descripcion: string;
};

/**
 * Selector de almacén. Una app con muchos almacenes puede poner su propio control (mismas
 * props) en el slot `Comun.selector_almacen` de su factory: el desplegable solo trae la
 * primera página.
 */
export const Almacen = (props: AlmacenProps) => {
  const { app } = useContext(FactoryCtx);
  const Propio = app.Comun?.selector_almacen as ((p: AlmacenProps) => ReactNode) | undefined;
  return Propio ? <Propio {...props} /> : <AlmacenDesplegable {...props} />;
};

const AlmacenDesplegable = ({
  enlace = PLANTILLA_FICHA.almacen,
  valor,
  nombre = "codalmacen",
  label = tAlmacen("comun.almacen"),
  onChange,
  ...props
}: AlmacenProps) => {
  const [opciones, setOpciones] = useState<OpcionAlmacen[]>([]);

  useEffect(() => {
    obtenerAlmacenes(undefined as unknown as Filtro, undefined as unknown as Orden).then(
      (almacenes) =>
        setOpciones(almacenes.map((a) => ({ valor: a.id, descripcion: a.nombre })))
    );
  }, []);

  return (
    <QSelect
      label={label}
      nombre={nombre}
      enlace={enlace}
      valor={valor}
      onChange={onChange}
      opciones={opciones}
      {...props}
    />
  );
};

import { QMultiCheckbox } from "@olula/componentes/atomos/qmulticheckbox.tsx";
import { ValorControl } from "@olula/lib/useModelo.ts";
import { useEffect, useState } from "react";
import { getEmpresasBasicas } from "../../../empresa/empresa/infraestructura.ts";
import { useTAuth } from "#/auth/i18n/index.ts";

interface EmpresasUsuarioProps {
  valor?: ValorControl;
  nombre?: string;
  onChange?: (v: ValorControl, e?: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EmpresasUsuario = ({
  nombre = "empresas",
  valor,
  onChange,
}: EmpresasUsuarioProps) => {
  const t = useTAuth();
  const [opciones, setOpciones] = useState<{ valor: string; descripcion: string }[]>([]);

  useEffect(() => {
    getEmpresasBasicas().then((empresas) =>
      setOpciones(empresas.map((e) => ({ valor: e.id, descripcion: e.nombre })))
    );
  }, []);

  return (
    <QMultiCheckbox
      label={t("usuario.empresas")}
      nombre={nombre}
      valor={valor as string}
      opciones={opciones}
      onChange={onChange as (v: string, e: React.ChangeEvent<HTMLInputElement>) => void}
    />
  );
};

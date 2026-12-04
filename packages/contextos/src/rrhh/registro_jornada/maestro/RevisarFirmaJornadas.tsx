import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QFechaHora } from "@olula/componentes/atomos/qfechahora.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useCallback, useState } from "react";
import { ResultadoVerificacionJornada } from "../diseño.ts";
import { getVerificarFirma } from "../infraestructura.ts";
import { useTRrhh } from "#/rrhh_comun/i18n/index.ts";

export const RevisarFirmaJornadas = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTRrhh();
    const [desde, setDesde] = useState('');
    const [cargando, setCargando] = useState(false);
    const [resultado, setResultado] = useState<ResultadoVerificacionJornada | null>(null);

    const verificar = useCallback(async () => {
        setCargando(true);
        try {
            const res = await getVerificarFirma(desde || null);
            setResultado(res);
        } finally {
            setCargando(false);
        }
    }, [desde]);

    const cerrar = useCallback(() => publicar("jornadas_revisadas"), [publicar]);
    const cancelar = useCallback(() => publicar("revision_de_firma_cancelada"), [publicar]);

    return (
        <QModal nombre="revisarFirmaJornadas" titulo={t("jornada.verificarFirmaDeJornadas")} abierto={true} onCerrar={cancelar}>
            {!resultado ? (
                <div>
                    <quimera-formulario>
                        <QFechaHora
                            label={t("jornada.desde")}
                            nombre="desde"
                            valor={desde}
                            onChange={(v) => setDesde(v)}
                            deshabilitado={cargando}
                            opcional={true}
                        />
                    </quimera-formulario>
                    <div className="botones maestro-botones">
                        <QBoton onClick={verificar} deshabilitado={cargando}>
                            {cargando ? t("jornada.verificando") : t("jornada.verificar")}
                        </QBoton>
                        <QBoton onClick={cancelar} variante="texto" deshabilitado={cargando}>
                            {t("jornada.cancelar")}
                        </QBoton>
                    </div>
                </div>
            ) : (
                <div>
                    <p><strong>{t("jornada.resultado")}</strong> {resultado.verificada ? t("jornada.firmaValida") : t("jornada.firmaInvalida")}</p>
                    <p>{t("jornada.totalEventos", { total: resultado.totalEventos })}</p>
                    <p>{t("jornada.eventosPrefirma", { total: resultado.eventosPrefirma })}</p>
                    {resultado.primerIdInvalido !== null && (
                        <p>{t("jornada.primerEventoInvalido", { id: resultado.primerIdInvalido })}</p>
                    )}
                    <div className="botones maestro-botones">
                        <QBoton onClick={cerrar}>{t("jornada.cerrar")}</QBoton>
                    </div>
                </div>
            )}
        </QModal>
    );
};

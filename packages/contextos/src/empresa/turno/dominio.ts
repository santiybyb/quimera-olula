import { ErrorFranjas, FranjaTurno } from "./diseño.js";

const MINUTOS_DIA = 24 * 60;
const MINUTOS_SEMANA = 7 * MINUTOS_DIA;

export const DIAS_SEMANA = [1, 2, 3, 4, 5, 6, 7] as const;

const HORA = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const horaValida = (hora: string): boolean => HORA.test(hora);

/** Minutos desde las 00:00 de una hora 'HH:MM' (NaN si no es válida). */
export const minutosDeHora = (hora: string): number => {
    const m = HORA.exec(hora);
    return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};

/** Una franja con fin <= inicio acaba al día siguiente. */
export const cruzaMedianoche = (f: FranjaTurno): boolean =>
    minutosDeHora(f.horaFin) <= minutosDeHora(f.horaInicio);

/** Minutos que dura la franja (cruzando la medianoche si hace falta). */
export const duracionFranja = (f: FranjaTurno): number =>
    (((minutosDeHora(f.horaFin) - minutosDeHora(f.horaInicio)) % MINUTOS_DIA) + MINUTOS_DIA) % MINUTOS_DIA;

export const minutosSemana = (franjas: FranjaTurno[]): number =>
    franjas.reduce((total, f) => total + duracionFranja(f), 0);

/** [inicio, fin) en minutos desde el lunes a las 00:00; el fin puede pasar del domingo. */
const intervaloSemanal = (f: FranjaTurno): [number, number] => {
    const inicio = (f.diaSemana - 1) * MINUTOS_DIA + minutosDeHora(f.horaInicio);
    return [inicio, inicio + duracionFranja(f)];
};

const textoFranja = (f: FranjaTurno): string => `${f.horaInicio}-${f.horaFin}`;

/** Ordena por día de la semana y hora de inicio (no modifica el original). */
export const ordenarFranjas = (franjas: FranjaTurno[]): FranjaTurno[] =>
    [...franjas].sort((a, b) => intervaloSemanal(a)[0] - intervaloSemanal(b)[0]);

export const franjasDelDia = (franjas: FranjaTurno[], dia: number): FranjaTurno[] =>
    ordenarFranjas(franjas.filter((f) => f.diaSemana === dia));

/**
 * Valida las franjas igual que el servidor: horas bien formadas, inicio distinto de fin
 * y sin solapes, contando la franja del domingo que cruza al lunes.
 * Devuelve el primer problema encontrado o null si son válidas.
 */
export const errorFranjas = (franjas: FranjaTurno[]): ErrorFranjas | null => {
    for (const f of franjas) {
        if (!horaValida(f.horaInicio) || !horaValida(f.horaFin)) {
            return { codigo: "hora_no_valida", dia: f.diaSemana };
        }
        if (minutosDeHora(f.horaInicio) === minutosDeHora(f.horaFin)) {
            return { codigo: "misma_hora", dia: f.diaSemana };
        }
    }
    // Dos semanas seguidas para ver también el solape domingo noche → lunes.
    const intervalos = franjas
        .flatMap((franja) => {
            const [inicio, fin] = intervaloSemanal(franja);
            return [0, MINUTOS_SEMANA].map((d) => ({ inicio: inicio + d, fin: fin + d, franja }));
        })
        .sort((a, b) => a.inicio - b.inicio || a.fin - b.fin);

    for (let i = 0; i < intervalos.length - 1; i++) {
        const anterior = intervalos[i];
        const siguiente = intervalos[i + 1];
        if (siguiente.inicio < anterior.fin) {
            return {
                codigo: "solape",
                dia: anterior.franja.diaSemana,
                franja: textoFranja(anterior.franja),
                otroDia: siguiente.franja.diaSemana,
                otraFranja: textoFranja(siguiente.franja),
            };
        }
    }
    return null;
};

export const franjasValidas = (franjas: FranjaTurno[]): boolean => errorFranjas(franjas) === null;

/** Compara dos listas de franjas sin tener en cuenta el orden. */
export const mismasFranjas = (a: FranjaTurno[], b: FranjaTurno[]): boolean => {
    const clave = (f: FranjaTurno) => `${f.diaSemana}|${f.horaInicio}|${f.horaFin}`;
    const ka = a.map(clave).sort();
    const kb = b.map(clave).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i]);
};

/** Horas de la semana a partir de los minutos: 2310 -> "38:30". */
export const horasSemana = (minutos: number): string => {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return `${horas}:${String(mins).padStart(2, "0")}`;
};

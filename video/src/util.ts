import { Easing, interpolate } from "remotion";

export const LADO = 1080;
export const FIJO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Avance 0→1 entre `ini` y `ini + dur`, con curva de salida suave. */
export const avance = (f: number, ini: number, dur: number, curva = Easing.out(Easing.cubic)) =>
  interpolate(f, [ini, ini + dur], [0, 1], { ...FIJO, easing: curva });

/** Estilo de entrada: sube, se enfoca y aparece. */
export const entrada = (f: number, ini: number, dur = 22, sube = 28): React.CSSProperties => {
  const p = avance(f, ini, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * sube}px)`, filter: `blur(${(1 - p) * 8}px)` };
};

/** Salida de toda una escena en sus últimos fotogramas. */
export const salida = (f: number, total: number, dur = 16): React.CSSProperties => {
  const p = avance(f, total - dur, dur, Easing.in(Easing.cubic));
  return { opacity: 1 - p, filter: `blur(${p * 10}px)`, transform: `scale(${1 + p * 0.04})` };
};

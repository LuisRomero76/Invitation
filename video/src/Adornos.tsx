import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { COLOR } from "./datos";
import { F } from "./fuentes";
import { LADO, avance } from "./util";

/* ---------- Marco dorado art déco, con un destello que lo recorre ---------- */
const m = 30, c = 34, sep = 12, L1 = 230, L2 = 130;
const exterior = `M${m + c} ${m} H${LADO - m - c} L${LADO - m} ${m + c} V${LADO - m - c} L${LADO - m - c} ${LADO - m} H${m + c} L${m} ${LADO - m - c} V${m + c} Z`;
const escuadras = (d: number, l: number) =>
  [
    `M${d + l} ${d} H${d} V${d + l}`,
    `M${LADO - d - l} ${d} H${LADO - d} V${d + l}`,
    `M${d} ${LADO - d - l} V${LADO - d} H${d + l}`,
    `M${LADO - d} ${LADO - d - l} V${LADO - d} H${LADO - d - l}`,
  ];
const puntas = (d: number, l: number) => [
  [d + l, d], [d, d + l], [LADO - d - l, d], [LADO - d, d + l],
  [d, LADO - d - l], [d + l, LADO - d], [LADO - d, LADO - d - l], [LADO - d - l, LADO - d],
];

export const Marco: React.FC<{ fin: number }> = ({ fin }) => {
  const f = useCurrentFrame();
  const curva = Easing.inOut(Easing.cubic);
  const p1 = avance(f, 4, 70, curva);
  const p2 = avance(f, 30, 50, curva);
  const p3 = avance(f, 50, 50, curva);
  const puntos = avance(f, 80, 14);
  const fuera = 1 - avance(f, fin - 14, 14);
  return (
    <AbsoluteFill style={{ opacity: fuera }}>
      <svg width={LADO} height={LADO} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="brillo-marco" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <g fill="none" stroke={COLOR.oro} strokeWidth={2} opacity={0.9}>
          <path d={exterior} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} />
          {escuadras(m + sep, L1).map((d, i) => <path key={"a" + i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />)}
          {escuadras(m + sep * 2, L2).map((d, i) => <path key={"b" + i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p3} />)}
        </g>
        {[...puntas(m + sep, L1), ...puntas(m + sep * 2, L2)].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4} fill={COLOR.oro} opacity={puntos} />
        ))}
        {/* destello que viaja por el borde */}
        <path
          d={exterior} pathLength={1} fill="none" stroke="#FFF3D0" strokeWidth={5} strokeLinecap="round"
          strokeDasharray="0.05 0.95" strokeDashoffset={-f / 260} filter="url(#brillo-marco)" opacity={0.85 * puntos}
        />
        <path
          d={exterior} pathLength={1} fill="none" stroke="#FFF3D0" strokeWidth={2} strokeLinecap="round"
          strokeDasharray="0.05 0.95" strokeDashoffset={-f / 260 + 0.5} opacity={0.7 * puntos}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Sello de lacre con las iniciales ---------- */
const borde = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 55 + Math.sin(a * 7) * 1.6 + Math.sin(a * 13 + 1) * 1.1 + Math.sin(a * 3 + 2) * 0.8;
    pts.push(`${(60 + Math.cos(a) * r).toFixed(1)} ${(60 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
})();

export const Sello: React.FC<{ iniciales: string; giro: number; mitad?: "izq" | "der"; tam: number }> = ({ iniciales, giro, mitad, tam }) => {
  const id = `s-${mitad ?? "todo"}`;
  return (
    <svg viewBox="-14 -14 148 148" width={tam} height={tam} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`${id}-lacre`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#34577D" />
          <stop offset=".55" stopColor="#1A3350" />
          <stop offset="1" stopColor="#0D1C2D" />
        </radialGradient>
        <clipPath id={`${id}-corte`}>
          {mitad === "izq" && <path d="M-20 -20 H62 L56 30 L64 62 L55 95 L60 140 H-20 Z" />}
          {mitad === "der" && <path d="M62 -20 H140 V140 H60 L55 95 L64 62 L56 30 Z" />}
          {!mitad && <rect x="-20" y="-20" width="160" height="160" />}
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-corte)`}>
        <path d={borde} fill={`url(#${id}-lacre)`} />
        <circle cx="60" cy="60" r="44" fill="none" stroke={COLOR.oro} strokeWidth="1.4" />
        <circle cx="60" cy="60" r="39" fill="none" stroke={COLOR.oro} strokeWidth=".6" opacity=".7" />
        <text x="60" y="71" textAnchor="middle" fontFamily={F.titulo} fontWeight={600} fontSize="30" fill={COLOR.oroClaro} letterSpacing="1">
          {iniciales}
        </text>
        <path d="M60 24 l3 3 -3 3 -3 -3 Z M60 90 l3 3 -3 3 -3 -3 Z" fill={COLOR.oro} />
      </g>
      {!mitad && (
        <circle
          cx="60" cy="60" r="68" fill="none" stroke={COLOR.oro} strokeWidth=".7" strokeDasharray="1.5 5" opacity=".7"
          transform={`rotate(${giro} 60 60)`}
        />
      )}
    </svg>
  );
};

/* ---------- Rótulo con líneas a los lados ---------- */
export const Filete: React.FC<{ texto: string; f: number; ini: number; tam?: number }> = ({ texto, f, ini, tam = 22 }) => {
  const p = avance(f, ini, 26);
  const linea = avance(f, ini + 6, 30, Easing.inOut(Easing.cubic));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: p }}>
      <span style={{ width: 70 * linea, height: 1.5, background: COLOR.oro }} />
      <span
        style={{
          fontFamily: F.titulo, fontWeight: 500, fontSize: tam, color: COLOR.oro, textTransform: "uppercase",
          letterSpacing: `${0.6 - 0.28 * p}em`, marginRight: `-${0.6 - 0.28 * p}em`, whiteSpace: "nowrap",
        }}
      >
        {texto}
      </span>
      <span style={{ width: 70 * linea, height: 1.5, background: COLOR.oro }} />
    </div>
  );
};

/* ---------- Ornamento: línea, rombo, línea ---------- */
export const Ornamento: React.FC<{ f: number; ini: number; ancho?: number }> = ({ f, ini, ancho = 110 }) => {
  const p = avance(f, ini, 30, Easing.inOut(Easing.cubic));
  const rombo = avance(f, ini + 10, 20, Easing.out(Easing.back(2)));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, height: 16 }}>
      <span style={{ width: ancho * p, height: 1.5, background: `linear-gradient(90deg, rgba(217,180,108,0), ${COLOR.oro})` }} />
      <span style={{ width: 10, height: 10, border: `1.5px solid ${COLOR.oro}`, transform: `rotate(${45 + (1 - rombo) * 180}deg) scale(${rombo})` }} />
      <span style={{ width: ancho * p, height: 1.5, background: `linear-gradient(90deg, ${COLOR.oro}, rgba(217,180,108,0))` }} />
    </div>
  );
};

/* ---------- Confeti calculado fotograma a fotograma ---------- */
export type Estallido = { f: number; x: number; y: number; n: number; semilla: string; fuerza?: number; dir?: number; abanico?: number; lluvia?: boolean };
const COLORES = ["#D9B46C", "#F2DDAE", "#B8924F", "#F4EEE3", "#E8C98A", "#9DB1C4"];
const ARRASTRE = 0.95, GRAVEDAD = 0.42;

export const Confeti: React.FC<{ eventos: Estallido[] }> = ({ eventos }) => {
  const f = useCurrentFrame();
  const piezas: React.ReactNode[] = [];
  for (const e of eventos) {
    const t0 = f - e.f;
    if (t0 < 0 || t0 > 260) continue;
    for (let i = 0; i < e.n; i++) {
      const r = (k: string) => random(`${e.semilla}-${i}-${k}`);
      let x: number, y: number, t: number;
      if (e.lluvia) {
        t = t0 - r("ini") * 110;
        if (t < 0) continue;
        x = r("x") * LADO + Math.sin(t * 0.06 + r("fase") * 6) * 34;
        y = -30 + t * (2.6 + r("v") * 2.8);
      } else {
        t = t0;
        const ang = -Math.PI / 2 + (e.dir ?? 0) + (r("a") - 0.5) * Math.PI * (e.abanico ?? 1.1);
        const v = (11 + r("v") * 21) * (e.fuerza ?? 1);
        const suma = (1 - Math.pow(ARRASTRE, t)) / (1 - ARRASTRE);
        x = e.x + Math.cos(ang) * v * suma + Math.sin(t * 0.08 + r("fase") * 6) * 14 * Math.min(1, t / 40);
        y = e.y + Math.sin(ang) * v * suma + (GRAVEDAD / (1 - ARRASTRE)) * (t - suma);
      }
      if (y > LADO + 40 || x < -60 || x > LADO + 60) continue;
      const ancho = 9 + r("w") * 8;
      const alto = r("forma") < 0.3 ? ancho : ancho * 1.7;
      const giro = r("g0") * 360 + t * (r("vg") - 0.5) * 18;
      const vuelta = Math.cos(t * (0.14 + r("vf") * 0.24) + r("f0") * 6);
      const fuera = e.lluvia ? 1 : Math.min(1, Math.max(0, (230 - t) / 40));
      piezas.push(
        <div
          key={`${e.semilla}-${i}`}
          style={{
            position: "absolute", left: x, top: y, width: ancho, height: alto, borderRadius: 1.5,
            background: COLORES[Math.floor(r("c") * COLORES.length)], opacity: fuera,
            transform: `translate(-50%, -50%) rotate(${giro}deg) scaleY(${vuelta})`,
          }}
        />,
      );
    }
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{piezas}</AbsoluteFill>;
};

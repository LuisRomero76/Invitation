import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR } from "./datos";

/* ---------- Gradientes compartidos (los mismos de la página) ---------- */
export const Defs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
    <defs>
      <linearGradient id="g-pliegues" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#040405" /><stop offset=".07" stopColor="#1A191D" /><stop offset=".12" stopColor="#4A4850" />
        <stop offset=".17" stopColor="#151417" /><stop offset=".27" stopColor="#040405" /><stop offset=".37" stopColor="#1F1E23" />
        <stop offset=".44" stopColor="#5E5A64" /><stop offset=".5" stopColor="#18171A" /><stop offset=".6" stopColor="#050506" />
        <stop offset=".7" stopColor="#26252A" /><stop offset=".78" stopColor="#6C6872" /><stop offset=".84" stopColor="#1C1B1E" />
        <stop offset=".93" stopColor="#08080A" /><stop offset="1" stopColor="#38363C" />
      </linearGradient>
      <linearGradient id="g-volumen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopOpacity=".75" /><stop offset=".22" stopOpacity="0" /><stop offset=".75" stopOpacity="0" /><stop offset="1" stopOpacity=".7" />
      </linearGradient>
      <linearGradient id="g-cinta" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8A6326" /><stop offset=".18" stopColor="#F6E2A8" /><stop offset=".34" stopColor="#B98B3E" />
        <stop offset=".5" stopColor="#FFF1C8" /><stop offset=".66" stopColor="#A97B33" /><stop offset=".82" stopColor="#F0D592" /><stop offset="1" stopColor="#8A6326" />
      </linearGradient>
      <linearGradient id="g-oro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F7E4AE" /><stop offset=".45" stopColor="#D9B46A" /><stop offset="1" stopColor="#9E742F" />
      </linearGradient>
      <linearGradient id="g-tapa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A383E" /><stop offset="1" stopColor="#0B0B0C" /></linearGradient>
      <linearGradient id="g-gorro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#050505" /><stop offset=".55" stopColor="#2A292E" /><stop offset="1" stopColor="#050505" /></linearGradient>
      <filter id="f-suave"><feGaussianBlur stdDeviation="2.2" /></filter>
    </defs>
  </svg>
);

/* ---------- Escenario: fondo con foco de luz y polvo de oro ---------- */
export const Escenario: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(65% 55% at 50% 42%, #242226 0%, transparent 72%), ${COLOR.azabache}` }}>
    <Defs />
    <Polvo />
    {children}
  </AbsoluteFill>
);

export const Polvo: React.FC<{ n?: number }> = ({ n = 55 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const z = random(`z${i}`);
        const x0 = random(`x${i}`) * width;
        const y0 = random(`y${i}`) * height;
        const vel = 0.25 + z * 0.9;
        const y = ((y0 - frame * vel) % (height + 40) + height + 40) % (height + 40) - 20;
        const x = x0 + Math.sin(frame / (40 + z * 30) + i) * 10;
        const brillo = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / (12 + random(`b${i}`) * 25) + i));
        const estrella = random(`e${i}`) < 0.16;
        const tam = (estrella ? 26 : 8) * (0.5 + z);
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: x - tam / 2, top: y - tam / 2, width: tam, height: tam,
              opacity: brillo * (0.35 + z * 0.65),
              background: estrella
                ? "linear-gradient(90deg, transparent, #FFF6DA, transparent) center / 100% 2px no-repeat, linear-gradient(0deg, transparent, #FFF6DA, transparent) center / 2px 100% no-repeat, radial-gradient(circle, rgba(255,240,200,.95), transparent 28%)"
                : "radial-gradient(circle, rgba(255,244,214,1) 0%, rgba(241,223,174,.7) 25%, rgba(212,175,106,0) 70%)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Cortina de satén. abierto: 0 = cerrada, 1 = fuera de cuadro ---------- */
export const Cortina: React.FC<{ lado: "izq" | "der"; abierto: number }> = ({ lado, abierto }) => {
  const { width } = useVideoConfig();
  const ancho = width * 0.56;
  const dx = abierto * (ancho + 40);
  const transform = lado === "izq"
    ? `translateX(${-dx}px) scaleX(${1 - abierto * 0.3})`
    : `translateX(${dx}px) scaleX(${-(1 - abierto * 0.3)})`;
  return (
    <svg
      viewBox="0 0 100 1000" preserveAspectRatio="none"
      style={{
        position: "absolute", top: "-2%", height: "104%", width: ancho,
        [lado === "izq" ? "left" : "right"]: 0, transform,
        transformOrigin: lado === "izq" ? "left center" : "right center",
        filter: "drop-shadow(0 0 28px rgba(0,0,0,.85))",
      }}
    >
      <path d="M0 0 H100 C97 280 86 430 85 600 C84 760 92 880 97 1000 H0 Z" fill="url(#g-pliegues)" />
      <g fill="none" stroke="#fff" filter="url(#f-suave)">
        <path d="M78 0 C75 280 66 430 65 600 C64 760 71 880 75 1000" strokeOpacity=".08" strokeWidth="5" />
        <path d="M44 0 C42 300 37 450 37 600 C37 760 40 880 42 1000" strokeOpacity=".07" strokeWidth="4" />
        <path d="M96 0 C93 280 83 430 82 600 C81 760 89 880 94 1000" strokeOpacity=".12" strokeWidth="2" />
      </g>
      <path d="M0 0 H100 C97 280 86 430 85 600 C84 760 92 880 97 1000 H0 Z" fill="url(#g-volumen)" />
    </svg>
  );
};

/* ---------- Birrete negro con borde y borla dorados ---------- */
export const Birrete: React.FC<{ ancho: number; style?: React.CSSProperties; borla?: number }> = ({ ancho, style, borla = 0 }) => (
  <svg viewBox="0 0 200 150" style={{ width: ancho, overflow: "visible", filter: "drop-shadow(0 16px 16px rgba(0,0,0,.6))", ...style }}>
    <path d="M52 62 V92 C52 114 148 114 148 92 V62 Z" fill="url(#g-gorro)" />
    <path d="M52 92 C52 114 148 114 148 92" fill="none" stroke="url(#g-oro)" strokeWidth="5" />
    <polygon points="8,52 100,86 192,52 192,58 100,92 8,58" fill="url(#g-oro)" />
    <polygon points="100,18 192,52 100,86 8,52" fill="url(#g-tapa)" stroke="url(#g-oro)" strokeWidth="1.6" strokeLinejoin="round" />
    <g style={{ transformOrigin: "100px 52px", transformBox: "view-box", transform: `rotate(${borla}deg)` }}>
      <path d="M100 52 Q140 52 168 64 V104" fill="none" stroke="#E9CD8C" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="163" y="100" width="10" height="7" rx="2" fill="url(#g-oro)" />
      <path d="M162 107 H174 L178 136 H158 Z" fill="url(#g-oro)" />
      <path d="M162 112 L160 136 M166 112 L165 136 M170 112 L171 136 M174 112 L176 136" stroke="#8A6326" strokeWidth=".8" />
    </g>
    <circle cx="100" cy="52" r="4" fill="url(#g-oro)" />
  </svg>
);

/* ---------- Cinta dorada que se dibuja (progreso 0 → 1) ---------- */
export const CINTA_ALTA = "M150 -10 C95 30 150 70 118 104 C86 138 56 102 92 86 C132 68 150 150 104 186 C64 218 118 250 132 282 C146 314 112 340 120 372";
export const CINTA_BAJA = "M10 -12 C40 30 -6 70 30 110 C58 140 96 112 70 92 C40 70 8 150 52 190 C88 222 40 262 30 296 C22 326 58 344 44 374";
export const Cinta: React.FC<{ d: string; progreso: number; style: React.CSSProperties }> = ({ d, progreso, style }) => (
  <svg viewBox="0 0 160 360" style={{ position: "absolute", overflow: "visible", ...style }}>
    <path d={d} pathLength={1} fill="none" stroke="url(#g-cinta)" strokeWidth={6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - progreso} />
  </svg>
);

/* ---------- Confeti dorado con física simple y determinista ---------- */
const COLORES = ["#F5E3B0", "#D9B46A", "#E8C987", "#FFF4D6", "#B48840"];
export const Confeti: React.FC<{ desde: number; x: number; y: number; n: number; semilla: string; fuerza?: number }> = ({ desde, x, y, n, semilla, fuerza = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t > 150) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const ang = random(`${semilla}a${i}`) * Math.PI * 2;
        const vel = (3 + random(`${semilla}v${i}`) * 11) * fuerza;
        const vx = Math.cos(ang) * vel;
        const vy = Math.sin(ang) * vel - 6 * fuerza;
        const amort = (1 - Math.pow(0.97, t)) / 0.03; // desplazamiento con rozamiento
        const px = x + vx * amort;
        const py = y + vy * amort + 0.09 * t * t;
        const rot = random(`${semilla}r${i}`) * 360 + t * (random(`${semilla}w${i}`) * 16 - 8);
        const tam = 10 + random(`${semilla}t${i}`) * 10;
        const vida = 90 + random(`${semilla}l${i}`) * 60;
        const op = interpolate(t, [0, vida - 30, vida], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: px, top: py, width: tam, height: tam / 2,
              background: COLORES[i % COLORES.length], opacity: op,
              transform: `rotate(${rot}deg) scaleY(${Math.cos((rot * Math.PI) / 90)})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

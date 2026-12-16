import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { FIJO, LADO, avance } from "./util";

/*
 * Capas de fondo que viven durante todo el video (no se cortan entre escenas):
 * la foto con un movimiento de cámara continuo, la penumbra que se levanta al
 * abrir el sello, las velas que se encienden, los pulsos de la red y el bokeh.
 */

const IW = 1152, IH = 864;
const K = LADO / IH; // escala para cubrir el cuadro

export const VELAS = [[75, 471], [175, 454], [123, 531], [1056, 400], [1095, 467], [1019, 535], [1132, 515]];
const NODOS = [
  [16, 80], [115, 52], [209, 57], [300, 74], [93, 121], [140, 137], [71, 169],
  [765, 112], [805, 79], [919, 47], [1026, 59], [896, 100], [962, 99], [1053, 124],
  [985, 151], [929, 180], [1078, 190], [1033, 231], [1012, 259], [1083, 293], [74, 285],
];
const PULSOS = [[1, 5], [5, 20], [2, 3], [0, 1], [4, 6], [8, 11], [11, 14], [9, 15], [14, 18], [10, 12], [13, 16], [7, 8]];

// Fotogramas clave de la cámara (coinciden con el inicio de cada escena)
export const CLAVES = [0, 150, 420, 608, 872, 1110];
const ZOOM = [1.0, 1.05, 1.16, 1.24, 1.2, 1.04];
const CX = [576, 576, 560, 720, 430, 576];
const CY = [432, 440, 470, 520, 520, 450];

const camara = (f: number) => {
  const op = { ...FIJO, easing: Easing.inOut(Easing.sin) };
  const z = interpolate(f, CLAVES, ZOOM, op);
  const s = K * z;
  const medio = LADO / 2 / s;
  const cx = Math.min(IW - medio, Math.max(medio, interpolate(f, CLAVES, CX, op)));
  const cy = Math.min(IH - medio, Math.max(medio, interpolate(f, CLAVES, CY, op)));
  return { s, x: LADO / 2 - cx * s, y: LADO / 2 - cy * s };
};

/** Temblor corto cuando el sello golpea el papel */
export const temblor = (f: number) => {
  const t = f - 27;
  if (t < 0 || t > 14) return "none";
  const a = 7 * (1 - t / 14);
  return `translate(${Math.sin(t * 9.1) * a}px, ${Math.cos(t * 7.3) * a}px)`;
};

const Vela: React.FC<{ x: number; y: number; i: number; f: number }> = ({ x, y, i, f }) => {
  const luz = avance(f, 128 + i * 7, 24);
  const parpadeo = 1 + 0.08 * Math.sin(f * 0.5 + i * 1.7) + 0.05 * Math.sin(f * 1.31 + i) + 0.03 * Math.sin(f * 2.9 + i * 2);
  const vaiven = Math.sin(f * 0.23 + i) * 4 + Math.sin(f * 0.71 + i * 3) * 2;
  return (
    <>
      <div
        style={{
          position: "absolute", left: x - 95, top: y - 105, width: 190, height: 190, borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(255,196,118,.55), rgba(255,160,80,.18) 48%, rgba(255,150,70,0))",
          opacity: luz * (0.75 + (parpadeo - 1) * 2.5), transform: `scale(${parpadeo})`, mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute", left: x - 7, top: y - 30, width: 14, height: 30, borderRadius: "50% 50% 45% 45% / 65% 65% 35% 35%",
          background: "radial-gradient(ellipse at 50% 72%, #FFFBEA 0%, #FFE2A0 35%, rgba(255,176,82,.85) 62%, rgba(255,150,60,0) 100%)",
          opacity: luz, transformOrigin: "50% 100%", transform: `skewX(${vaiven}deg) scaleY(${parpadeo})`, mixBlendMode: "screen",
        }}
      />
    </>
  );
};

const Red: React.FC<{ f: number }> = ({ f }) => (
  <svg viewBox={`0 0 ${IW} ${IH}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <defs>
      <filter id="difuso" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
    </defs>
    {NODOS.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={3} fill="#DDE7F0" opacity={0.25 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.09 + i * 1.3))} />
    ))}
    {PULSOS.map(([a, b], i) => {
      const dur = 70 + (i % 4) * 22;
      const t = ((f + i * 37) % dur) / dur;
      const [x1, y1] = NODOS[a], [x2, y2] = NODOS[b];
      const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      const o = Math.sin(t * Math.PI);
      return (
        <g key={i} opacity={o}>
          <circle cx={x} cy={y} r={7} fill="#F2DDAE" filter="url(#difuso)" />
          <circle cx={x} cy={y} r={2.6} fill="#FFF6DE" />
        </g>
      );
    })}
  </svg>
);

export const Escenario: React.FC<{ fin: number }> = ({ fin }) => {
  const f = useCurrentFrame();
  const c = camara(f);
  // penumbra: casi a oscuras hasta que se abre el sello, y vuelve al final
  const penumbra = interpolate(f, [0, 118, 200, fin - 40, fin], [0.86, 0.86, 0.22, 0.22, 0.7], FIJO);
  return (
    <AbsoluteFill style={{ background: "#0B1620", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", left: 0, top: 0, width: IW, height: IH, transformOrigin: "0 0",
          transform: `translate(${c.x}px, ${c.y}px) scale(${c.s})`,
        }}
      >
        <Img src={staticFile("fondo.webp")} style={{ position: "absolute", inset: 0, width: IW, height: IH }} />
        <div style={{ position: "absolute", inset: 0, background: "#08111A", opacity: penumbra }} />
        <Red f={f} />
        {VELAS.map(([x, y], i) => <Vela key={i} x={x} y={y} i={i} f={f} />)}
      </div>
      <Bokeh f={f} />
      {/* viñeta y velo central para que el texto se lea sobre la foto */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 46% 40% at 50% 46%, rgba(9,17,25,.5), rgba(9,17,25,0) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(5,10,15,0) 58%, rgba(5,10,15,.6) 100%)" }} />
    </AbsoluteFill>
  );
};

const DISCOS = Array.from({ length: 26 }, (_, i) => {
  const r = (k: string) => random(`bokeh-${i}-${k}`);
  const chico = i >= 16; // los últimos son polvo dorado fino
  return {
    x: r("x") * LADO, y: r("y") * LADO,
    t: chico ? 4 + r("t") * 5 : 30 + r("t") * 80,
    a: chico ? 0.5 + r("a") * 0.4 : 0.08 + r("a") * 0.16,
    v: chico ? 0.5 + r("v") * 0.7 : 0.15 + r("v") * 0.35,
    fase: r("fase") * Math.PI * 2,
    chico,
  };
});

const Bokeh: React.FC<{ f: number }> = ({ f }) => {
  const luz = 0.35 + 0.65 * avance(f, 120, 70);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      {DISCOS.map((d, i) => {
        const y = ((d.y - f * d.v) % (LADO + 200) + LADO + 200) % (LADO + 200) - 100;
        const x = d.x + Math.sin(f * 0.012 + d.fase) * 40;
        const brillo = 0.55 + 0.45 * Math.sin(f * 0.05 + d.fase);
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: x - d.t / 2, top: y - d.t / 2, width: d.t, height: d.t, borderRadius: "50%",
              background: d.chico
                ? "radial-gradient(closest-side, #FFF4D6, rgba(242,221,174,0))"
                : "radial-gradient(closest-side, rgba(240,196,120,1), rgba(232,180,100,.75) 70%, rgba(232,180,100,0))",
              opacity: d.a * brillo * luz,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

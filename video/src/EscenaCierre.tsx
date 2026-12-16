import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, DATOS } from "./datos";
import { F } from "./fuentes";
import { Birrete, Cinta, CINTA_ALTA, CINTA_BAJA } from "./piezas";

const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.2, 0.7, 0.2, 1);
const aparecer = (frame: number, desde: number, dur = 25): React.CSSProperties => ({
  opacity: interpolate(frame, [desde, desde + dur], [0, 1], lim),
  transform: `translateY(${interpolate(frame, [desde, desde + dur], [24, 0], { ...lim, easing: suave })}px)`,
});

export const EscenaCierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const firma = interpolate(frame, [18, 60], [0, 110], { ...lim, easing: Easing.bezier(0.5, 0, 0.2, 1) });
  const filete = interpolate(frame, [55, 85], [0, 1], { ...lim, easing: suave });
  const fundido = interpolate(frame, [durationInFrames - 24, durationInFrames], [1, 0], lim);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: fundido }}>
      <Cinta d={CINTA_ALTA} progreso={interpolate(frame, [0, 70], [0, 1], { ...lim, easing: suave })} style={{ width: 190, top: -20, right: 50 }} />
      <Cinta d={CINTA_BAJA} progreso={interpolate(frame, [10, 80], [0, 1], { ...lim, easing: suave })} style={{ width: 190, bottom: 20, left: 50 }} />

      <Birrete ancho={170} borla={Math.sin(frame / 14) * 4} style={{ marginBottom: 6, transform: `translateY(${Math.sin(frame / 22) * 6}px)`, ...aparecer(frame, 0) }} />
      <p style={{ margin: 0, padding: "0 40px", fontFamily: F.firma, fontSize: 180, lineHeight: 1.1, color: COLOR.marfil, clipPath: `inset(-20% ${100 - Math.min(100, firma)}% -20% -10%)` }}>
        Te espero
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 20, width: 380, margin: "30px 0 40px", opacity: filete, transform: `scaleX(${filete})` }}>
        <span style={{ flex: 1, height: 2, background: `linear-gradient(90deg, transparent, ${COLOR.oro})` }} />
        <span style={{ width: 14, height: 14, background: COLOR.oro, transform: "rotate(45deg)" }} />
        <span style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${COLOR.oro}, transparent)` }} />
      </div>
      <p style={{ margin: 0, fontFamily: F.texto, fontStyle: "italic", fontSize: 46, color: COLOR.ceniza, ...aparecer(frame, 70) }}>
        Confirma tu asistencia en
      </p>
      <p style={{ margin: "14px 0 0", fontFamily: F.sans, fontWeight: 600, fontSize: 50, letterSpacing: "0.08em", color: COLOR.oroClaro, ...aparecer(frame, 82) }}>
        {DATOS.sitio}
      </p>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { COLOR, DATOS } from "./datos";
import { F } from "./fuentes";

const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.2, 0.7, 0.2, 1);
const aparecer = (frame: number, desde: number, dur = 25): React.CSSProperties => ({
  opacity: interpolate(frame, [desde, desde + dur], [0, 1], lim),
  transform: `translateY(${interpolate(frame, [desde, desde + dur], [26, 0], { ...lim, easing: suave })}px)`,
});

const Momento: React.FC<{ hora: string; pendiente?: boolean; titulo: string; lugar: string; detalle?: string; desde: number }> = ({ hora, pendiente, titulo, lugar, detalle, desde }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", paddingLeft: 70, ...aparecer(frame, desde) }}>
      <span style={{ position: "absolute", left: 3, top: 22, width: 22, height: 22, background: COLOR.azabache, border: `2px solid ${COLOR.oro}`, transform: "rotate(45deg)" }} />
      <p style={{ margin: 0, fontFamily: pendiente ? F.texto : F.display, fontStyle: pendiente ? "italic" : "normal", fontWeight: pendiente ? 400 : 600, fontSize: pendiente ? 52 : 68, lineHeight: 1.1, color: pendiente ? COLOR.ceniza : COLOR.marfil }}>
        {hora}
      </p>
      <p style={{ margin: "10px 0 12px", fontFamily: F.sans, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", textTransform: "uppercase", color: COLOR.oro }}>{titulo}</p>
      <p style={{ margin: 0, fontFamily: F.texto, fontSize: 46, lineHeight: 1.2, color: COLOR.marfil, fontStyle: "normal" }}>{lugar}</p>
      {detalle && <p style={{ margin: "6px 0 0", fontFamily: F.texto, fontStyle: "italic", fontSize: 36, color: COLOR.ceniza }}>{detalle}</p>}
    </div>
  );
};

export const EscenaPrograma: React.FC = () => {
  const frame = useCurrentFrame();
  const hilo = interpolate(frame, [18, 75], [0, 1], { ...lim, easing: suave });
  return (
    <AbsoluteFill style={{ padding: "110px 120px", justifyContent: "center" }}>
      <p style={{ margin: 0, textAlign: "center", fontFamily: F.display, fontWeight: 600, fontSize: 84, letterSpacing: "0.08em", textTransform: "uppercase", color: COLOR.oro, ...aparecer(frame, 0) }}>
        El programa
      </p>
      <p style={{ margin: "8px 0 64px", textAlign: "center", fontFamily: F.texto, fontStyle: "italic", fontSize: 44, color: COLOR.oroClaro, ...aparecer(frame, 8) }}>
        {DATOS.fechaTexto}
      </p>
      <div style={{ position: "relative", display: "grid", gap: 64 }}>
        <span style={{ position: "absolute", left: 13, top: 30, bottom: 60, width: 2, background: `linear-gradient(${COLOR.oro}, rgba(217,180,106,.15))`, transform: `scaleY(${hilo})`, transformOrigin: "top" }} />
        <Momento desde={24} hora={DATOS.acto.hora || "Hora por confirmar"} pendiente={!DATOS.acto.hora} titulo="Ceremonia de colación" lugar={DATOS.acto.lugar} />
        <Momento desde={52} hora={DATOS.recepcion.hora} titulo={DATOS.recepcion.titulo} lugar={DATOS.recepcion.lugar} detalle={DATOS.recepcion.direccion} />
      </div>
    </AbsoluteFill>
  );
};

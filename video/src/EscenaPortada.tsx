import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, DATOS } from "./datos";
import { F } from "./fuentes";
import { Birrete, Cinta, CINTA_ALTA, CINTA_BAJA, Confeti, Cortina } from "./piezas";

/* Momentos clave (en cuadros, a 30 fps) */
const LANZAR = 105; // el birrete sale volando
const ABRIR = 112; // el telón empieza a abrirse
const TARJETA = 150; // aparece la tarjeta completa

const suave = Easing.bezier(0.2, 0.7, 0.2, 1);
const aparecer = (frame: number, desde: number, dur = 25) => ({
  opacity: interpolate(frame, [desde, desde + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  transform: `translateY(${interpolate(frame, [desde, desde + dur], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave })}px)`,
});

export const EscenaPortada: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  /* ---- Telón ---- */
  const abierto = interpolate(frame, [ABRIR, ABRIR + 60], [0, 1], { ...lim, easing: Easing.bezier(0.65, 0, 0.25, 1) });

  /* ---- Resumen (telón cerrado) ---- */
  const salidaResumen = interpolate(frame, [LANZAR, LANZAR + 14], [1, 0], lim);
  const caidaResumen = spring({ frame: frame - 18, fps, config: { damping: 11, stiffness: 90 } });
  const vuelo = interpolate(frame, [LANZAR, LANZAR + 6, LANZAR + 38], [0, 14, -height * 0.85], { ...lim, easing: Easing.in(Easing.quad) });
  const giro = interpolate(frame, [LANZAR, LANZAR + 38], [0, -540], lim);
  const firmaResumen = interpolate(frame, [38, 85], [0, 110], { ...lim, easing: Easing.bezier(0.5, 0, 0.2, 1) });

  /* ---- Tarjeta completa ---- */
  const aterriza = spring({ frame: frame - TARJETA, fps, config: { damping: 10, stiffness: 70 } });
  const firma = interpolate(frame, [TARJETA + 25, TARJETA + 70], [0, 110], { ...lim, easing: Easing.bezier(0.5, 0, 0.2, 1) });
  const espaciado = interpolate(frame, [TARJETA + 50, TARJETA + 90], [0.4, 0.06], { ...lim, easing: suave });
  const apellidoOp = interpolate(frame, [TARJETA + 50, TARJETA + 80], [0, 1], lim);
  const borla = Math.sin(frame / 14) * 4;

  const centro: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" };
  const caps = (tam: number, esp: number, extra?: React.CSSProperties): React.CSSProperties => ({
    fontFamily: F.sans, fontSize: tam, letterSpacing: `${esp}em`, paddingLeft: `${esp}em`, textTransform: "uppercase", margin: 0, ...extra,
  });

  return (
    <AbsoluteFill>
      {/* Tarjeta completa, detrás del telón */}
      {frame >= TARJETA - 5 && (
        <div style={centro}>
          <Cinta d={CINTA_ALTA} progreso={interpolate(frame, [TARJETA + 20, TARJETA + 100], [0, 1], { ...lim, easing: suave })} style={{ width: 180, top: -30, right: -40 }} />
          <Cinta d={CINTA_BAJA} progreso={interpolate(frame, [TARJETA + 35, TARJETA + 115], [0, 1], { ...lim, easing: suave })} style={{ width: 180, bottom: -40, left: -40 }} />

          <p style={{ ...caps(28, 0.42, { color: COLOR.marfil, marginBottom: 18 }), ...aparecer(frame, TARJETA + 10) }}>Acto de colación</p>
          <Birrete
            ancho={230}
            borla={borla}
            style={{
              marginBottom: -36, position: "relative", zIndex: 1, opacity: Math.min(1, aterriza * 2),
              transform: `translateY(${(1 - aterriza) * -520}px) rotate(${(1 - aterriza) * 200}deg)`,
            }}
          />
          <p style={{ fontFamily: F.firma, fontSize: 176, lineHeight: 1.05, margin: 0, color: COLOR.marfil, padding: "0 40px", clipPath: `inset(-20% ${100 - Math.min(100, firma)}% -20% -10%)`, textShadow: "0 4px 18px rgba(0,0,0,.7)", position: "relative", zIndex: 2 }}>
            {DATOS.nombres}
          </p>
          <p style={{ fontFamily: F.display, fontWeight: 700, fontSize: 78, letterSpacing: `${espaciado}em`, textTransform: "uppercase", color: COLOR.oro, margin: "-6px 0 0", lineHeight: 1.1, opacity: apellidoOp, textShadow: "0 2px 0 #6E5022, 0 4px 12px rgba(0,0,0,.6)", whiteSpace: "nowrap" }}>
            {DATOS.apellidos}
          </p>
          <p style={{ ...caps(28, 0.22, { fontWeight: 600, color: "#1A1408", background: COLOR.pastilla, borderRadius: 999, padding: "16px 40px 12px 46px", margin: "32px 0 22px", boxShadow: "0 8px 18px rgba(0,0,0,.45)" }), ...aparecer(frame, TARJETA + 80) }}>
            Se gradúa como
          </p>
          <p style={{ ...caps(44, 0.26, { fontWeight: 300, color: COLOR.marfil }), ...aparecer(frame, TARJETA + 92) }}>{DATOS.titulo}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", columnGap: 30, width: 600, marginTop: 34, ...aparecer(frame, TARJETA + 105) }}>
            {[DATOS.diaSemana, DATOS.dia, DATOS.mes].map((t, i) =>
              i === 1 ? (
                <span key={t} style={{ fontFamily: F.display, fontWeight: 600, fontSize: 104, lineHeight: 1, color: COLOR.oro }}>{t}</span>
              ) : (
                <span key={t} style={{ ...caps(30, 0.2, { color: COLOR.marfil, borderTop: `1px solid ${COLOR.linea}`, borderBottom: `1px solid ${COLOR.linea}`, padding: "14px 0 10px" }) }}>{t}</span>
              ),
            )}
            <span style={{ ...caps(28, 0.5, { gridColumn: "1 / -1", color: COLOR.ceniza, marginTop: 14 }) }}>{DATOS.anio}</span>
          </div>
        </div>
      )}

      {/* Telón */}
      {abierto < 1 && (
        <>
          <Cortina lado="izq" abierto={abierto} />
          <Cortina lado="der" abierto={abierto} />
        </>
      )}

      {/* Resumen sobre el telón cerrado */}
      <div style={{ position: "absolute", inset: 0, opacity: salidaResumen, background: `radial-gradient(closest-side, rgba(9,9,10,.92), rgba(9,9,10,.7) 60%, transparent)`, backgroundSize: "900px 760px", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
      <div style={centro}>
        <p style={{ ...caps(30, 0.4, { color: COLOR.oroClaro, marginBottom: 26 }), ...aparecer(frame, 8), opacity: aparecer(frame, 8).opacity * salidaResumen }}>Tienes una invitación</p>
        <Birrete
          ancho={200}
          borla={borla}
          style={{
            marginBottom: -24,
            opacity: Math.min(1, caidaResumen * 2),
            transform: `translateY(${(1 - caidaResumen) * -80 + vuelo}px) rotate(${giro + (1 - caidaResumen) * -12}deg) scale(${interpolate(frame, [LANZAR, LANZAR + 38], [1, 0.7], lim)})`,
          }}
        />
        <p style={{ fontFamily: F.firma, fontSize: 170, lineHeight: 1.1, margin: 0, padding: "0 40px", color: COLOR.marfil, clipPath: `inset(-20% ${100 - Math.min(100, firmaResumen)}% -20% -10%)`, opacity: salidaResumen, textShadow: "0 4px 18px rgba(0,0,0,.8)" }}>
          {DATOS.nombres}
        </p>
        <p style={{ ...caps(32, 0.3, { color: COLOR.oro, marginTop: 18 }), ...aparecer(frame, 70), opacity: aparecer(frame, 70).opacity * salidaResumen }}>
          {DATOS.dia} · {DATOS.mes} · {DATOS.anio}
        </p>
      </div>

      {/* Lluvia de confeti al lanzar el birrete */}
      <Confeti desde={LANZAR + 2} x={width / 2} y={height * 0.42} n={50} semilla="a" />
      <Confeti desde={LANZAR + 22} x={width / 2} y={height * 0.08} n={90} semilla="b" fuerza={1.2} />
      <Confeti desde={LANZAR + 28} x={width * 0.15} y={height * 0.18} n={40} semilla="c" />
      <Confeti desde={LANZAR + 28} x={width * 0.85} y={height * 0.18} n={40} semilla="d" />
    </AbsoluteFill>
  );
};

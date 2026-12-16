import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Filete, Ornamento, Sello } from "./Adornos";
import { COLOR, DATOS } from "./datos";
import { F } from "./fuentes";
import { FIJO, avance, entrada, salida } from "./util";

const Centro: React.FC<{ children: React.ReactNode; estilo?: React.CSSProperties }> = ({ children, estilo }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", ...estilo }}>
    {children}
  </AbsoluteFill>
);

/** Texto manuscrito que se "escribe" de izquierda a derecha, con la punta brillando */
const Manuscrito: React.FC<{ texto: string; f: number; ini: number; dur?: number; tam: number }> = ({ texto, f, ini, dur = 50, tam }) => {
  const p = avance(f, ini, dur, Easing.inOut(Easing.cubic));
  const x = -14 + p * 128;
  const punta = Math.sin(p * Math.PI);
  return (
    <div style={{ position: "relative", padding: "0 40px" }}>
      <div
        style={{
          fontFamily: F.firma, fontSize: tam, lineHeight: 1.15, color: COLOR.crema, whiteSpace: "nowrap",
          WebkitMaskImage: `linear-gradient(90deg, #000 ${x}%, transparent ${x + 14}%)`,
          maskImage: `linear-gradient(90deg, #000 ${x}%, transparent ${x + 14}%)`,
        }}
      >
        {texto}
      </div>
      <div
        style={{
          position: "absolute", left: `${Math.min(100, Math.max(0, x + 7))}%`, top: "52%", width: 60, height: 60, marginLeft: -30, marginTop: -30,
          borderRadius: "50%", background: "radial-gradient(closest-side, #FFF6DE, rgba(242,221,174,.5) 40%, rgba(242,221,174,0))",
          opacity: punta, mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

/* ===================== 1. Sello que se abre ===================== */
export const Apertura: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const golpe = spring({ frame: f - 16, fps, config: { damping: 13, stiffness: 160, mass: 0.9 } });
  const escala = interpolate(golpe, [0, 1], [2.4, 1]) * (1 + 0.05 * avance(f, 96, 20, Easing.inOut(Easing.sin)));
  const aparece = avance(f, 16, 6);
  const onda = avance(f, 27, 32);
  const rompe = avance(f, 118, 36);
  const mitades = 1 - avance(f, 130, 22);
  const textos = 1 - avance(f, 102, 14, Easing.in(Easing.cubic));
  const destello = interpolate(f, [113, 119, 140], [0, 0.9, 0], FIJO);
  const barrido = avance(f, 122, 50, Easing.inOut(Easing.cubic));
  const tam = 300;
  return (
    <AbsoluteFill>
      <Centro estilo={{ gap: 34 }}>
        <div style={{ opacity: textos }}>
          <Filete texto="Tienes una invitación" f={f} ini={40} />
        </div>
        <div style={{ position: "relative", width: tam, height: tam }}>
          {/* onda del golpe */}
          {f >= 27 && (
            <div
              style={{
                position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${COLOR.oro}`,
                transform: `scale(${0.8 + onda * 1.1})`, opacity: (1 - onda) * 0.8,
              }}
            />
          )}
          {f < 118 ? (
            <div style={{ position: "absolute", inset: 0, opacity: aparece, transform: `scale(${escala})` }}>
              <Sello iniciales={DATOS.iniciales} giro={f * 0.6} tam={tam} />
            </div>
          ) : (
            <>
              <div style={{ position: "absolute", inset: 0, opacity: mitades, transform: `translate(${-rompe * 320}px, ${rompe * rompe * 90}px) rotate(${-rompe * 30}deg) scale(1.05)` }}>
                <Sello iniciales={DATOS.iniciales} giro={0} tam={tam} mitad="izq" />
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: mitades, transform: `translate(${rompe * 320}px, ${rompe * rompe * 90}px) rotate(${rompe * 30}deg) scale(1.05)` }}>
                <Sello iniciales={DATOS.iniciales} giro={0} tam={tam} mitad="der" />
              </div>
            </>
          )}
          <div
            style={{
              position: "absolute", left: "50%", top: "50%", width: 300, height: 300, margin: -150, borderRadius: "50%",
              background: "radial-gradient(closest-side, #FFF6DE, rgba(242,221,174,.55) 35%, rgba(242,221,174,0))",
              opacity: destello, transform: `scale(${0.4 + avance(f, 113, 26) * 2.8})`, mixBlendMode: "screen",
            }}
          />
        </div>
        <div style={{ opacity: textos, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ ...entrada(f, 56), fontFamily: F.titulo, fontWeight: 500, fontSize: 22, letterSpacing: "0.3em", color: COLOR.crema }}>
            LUIS F. ROMERO TABOADA
          </div>
          <div style={{ ...entrada(f, 66), fontFamily: F.texto, fontStyle: "italic", fontSize: 28, color: COLOR.humo }}>
            18 de diciembre de 2026
          </div>
        </div>
      </Centro>
      {/* barrido de luz cálida al abrirse */}
      {f > 120 && (
        <AbsoluteFill
          style={{
            background: "linear-gradient(105deg, rgba(255,214,150,0) 35%, rgba(255,214,150,.28) 50%, rgba(255,214,150,0) 65%)",
            transform: `translateX(${-120 + barrido * 240}%)`, mixBlendMode: "screen",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* ===================== 2. Nombre y título ===================== */
export const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const apellidos = DATOS.apellidos.toUpperCase().split("");
  const profesion = DATOS.titulo.toUpperCase();
  const escritas = Math.floor(avance(f, 112, 34, Easing.linear) * profesion.length);
  const cursor = f >= 108 && f < 170 && f % 16 < 9;
  const pastilla = avance(f, 100, 22, Easing.out(Easing.back(1.6)));
  return (
    <Centro estilo={salida(f, dur)}>
      <Filete texto="Acto de colación · 2026" f={f} ini={6} />
      <div style={{ marginTop: 26 }}>
        <Manuscrito texto={DATOS.nombres} f={f} ini={16} tam={150} />
      </div>
      <div style={{ display: "flex", marginTop: -6, fontFamily: F.titulo, fontWeight: 600, fontSize: 42, letterSpacing: "0.2em", marginRight: "-0.2em", color: COLOR.oro }}>
        {apellidos.map((l, i) => {
          const p = avance(f, 50 + i * 2.2, 18);
          return (
            <span key={i} style={{ display: "inline-block", minWidth: l === " " ? "0.4em" : undefined, opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
              {l}
            </span>
          );
        })}
      </div>
      <div style={{ margin: "30px 0 32px" }}>
        <Ornamento f={f} ini={84} />
      </div>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 16, padding: "13px 30px 13px 14px", borderRadius: 999,
          border: "1.5px solid rgba(217,180,108,.55)", background: "rgba(11,22,32,.62)",
          opacity: avance(f, 100, 10), transform: `scale(${0.85 + 0.15 * pastilla})`,
        }}
      >
        <span style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 15, color: COLOR.noche, background: COLOR.oro, borderRadius: 8, padding: "6px 9px" }}>
          {"</>"}
        </span>
        <span style={{ fontFamily: F.titulo, fontWeight: 500, fontSize: 24, letterSpacing: "0.16em", color: COLOR.crema, whiteSpace: "pre" }}>
          {profesion.slice(0, escritas)}
          <span style={{ display: "inline-block", width: 0, position: "relative" }}>
            <span style={{ position: "absolute", left: 2, top: -22, width: 2, height: 28, background: COLOR.oroClaro, opacity: cursor ? 1 : 0 }} />
          </span>
          <span style={{ opacity: 0 }}>{profesion.slice(escritas)}</span>
        </span>
      </div>
      <div style={{ ...entrada(f, 140), marginTop: 26, fontFamily: F.texto, fontStyle: "italic", fontSize: 30, color: COLOR.humo }}>
        {DATOS.universidad}
      </div>
    </Centro>
  );
};

/* ===================== 3. La fecha ===================== */
const Digito: React.FC<{ valor: number; vueltas: number; f: number; ini: number; dur: number; alto: number }> = ({ valor, vueltas, f, ini, dur, alto }) => {
  const total = vueltas * 10 + valor;
  const v = (x: number) => avance(x, ini, dur, Easing.out(Easing.cubic)) * total;
  const actual = v(f);
  const velocidad = Math.abs(actual - v(f - 1)) * alto;
  const pos = actual % 10;
  return (
    <div
      style={{
        height: alto, overflow: "hidden",
        WebkitMaskImage: "linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)",
        maskImage: "linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)",
      }}
    >
      <div style={{ transform: `translateY(${-pos * alto}px)`, filter: `blur(${Math.min(6, velocidad * 0.05)}px)` }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
          <div key={i} style={{ height: alto, lineHeight: `${alto}px` }}>{d}</div>
        ))}
      </div>
    </div>
  );
};

export const Fecha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const arco = avance(f, 8, 64, Easing.inOut(Easing.cubic));
  const R = 196, C = 2 * Math.PI * R;
  const ang = -90 + arco * 360;
  const punto = [230 + R * Math.cos((ang * Math.PI) / 180), 230 + R * Math.sin((ang * Math.PI) / 180)];
  return (
    <Centro estilo={salida(f, dur)}>
      <Filete texto="Reserva la fecha" f={f} ini={4} />
      <div style={{ position: "relative", width: 460, height: 460, marginTop: 30, opacity: avance(f, 6, 16) }}>
        <svg width={460} height={460} style={{ position: "absolute", inset: 0 }}>
          <circle cx={230} cy={230} r={R - 16} fill="rgba(11,22,32,.55)" />
          <g transform={`rotate(${f * 0.25} 230 230)`} opacity={0.6}>
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i / 60) * Math.PI * 2;
              const largo = i % 5 === 0 ? 12 : 5;
              return (
                <line
                  key={i} x1={230 + Math.cos(a) * 218} y1={230 + Math.sin(a) * 218} x2={230 + Math.cos(a) * (218 - largo)} y2={230 + Math.sin(a) * (218 - largo)}
                  stroke={COLOR.oro} strokeWidth={i % 5 === 0 ? 2 : 1} opacity={avance(f, 10 + i * 0.6, 8)}
                />
              );
            })}
          </g>
          <circle cx={230} cy={230} r={R} fill="none" stroke="rgba(217,180,108,.22)" strokeWidth={1} />
          <circle
            cx={230} cy={230} r={R} fill="none" stroke={COLOR.oro} strokeWidth={2.5} strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - arco)} transform="rotate(-90 230 230)"
          />
          <circle cx={punto[0]} cy={punto[1]} r={6} fill={COLOR.oroClaro} opacity={arco > 0 ? 0.95 : 0} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ ...entrada(f, 26, 20, 14), fontFamily: F.titulo, fontWeight: 500, fontSize: 22, letterSpacing: "0.42em", marginRight: "-0.42em", color: COLOR.oro }}>
            {DATOS.diaSemana.toUpperCase()}
          </div>
          <div style={{ display: "flex", fontFamily: F.titulo, fontWeight: 600, fontSize: 168, color: COLOR.crema, margin: "4px 0 2px" }}>
            <Digito valor={Math.floor(DATOS.dia / 10)} vueltas={1} f={f} ini={14} dur={44} alto={180} />
            <Digito valor={DATOS.dia % 10} vueltas={3} f={f} ini={14} dur={60} alto={180} />
          </div>
          <div style={{ ...entrada(f, 52, 20, 14), fontFamily: F.titulo, fontWeight: 500, fontSize: 22, letterSpacing: "0.3em", marginRight: "-0.3em", color: COLOR.crema }}>
            {DATOS.mes.toUpperCase()} · {DATOS.anio}
          </div>
        </AbsoluteFill>
      </div>
    </Centro>
  );
};

/* ===================== 4. El programa ===================== */
const Birrete: React.FC<{ p: number }> = ({ p }) => (
  <svg width={58} height={58} viewBox="0 0 64 64" fill="none" stroke={COLOR.oro} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {["M4 22 L32 10 L60 22 L32 34 Z", "M16 28 V42 C16 49 48 49 48 42 V28", "M60 22 V38", "M60 38 l-3 7 h6 Z"].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, p * 1.6 - i * 0.2))} />
    ))}
  </svg>
);
const Copas: React.FC<{ p: number }> = ({ p }) => (
  <svg width={58} height={58} viewBox="0 0 64 64" fill="none" stroke={COLOR.oro} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {[
      "M10 8 H26 L24 26 C23 32 13 32 12 26 Z", "M18 31 V50", "M12 52 H24",
      "M38 8 H54 L52 26 C51 32 41 32 40 26 Z", "M46 31 V50", "M40 52 H52", "M30 4 L32 0 M34 6 L38 3",
    ].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, p * 1.8 - i * 0.12))} />
    ))}
  </svg>
);

const Momento: React.FC<{ f: number; ini: number; icono: "birrete" | "copas"; rotulo: string; hora: string; lugar: string; detalle: string }> = ({ f, ini, icono, rotulo, hora, lugar, detalle }) => {
  const p = avance(f, ini, 26);
  const nodo = avance(f, ini - 4, 16, Easing.out(Easing.back(3)));
  const trazo = avance(f, ini + 6, 40, Easing.inOut(Easing.cubic));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${COLOR.oro}`, background: COLOR.noche, display: "grid", placeItems: "center", transform: `scale(${nodo})`, flex: "none" }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLOR.oroClaro }} />
      </div>
      <div
        style={{
          width: 730, display: "flex", alignItems: "center", gap: 28, padding: "26px 32px", borderRadius: 24, textAlign: "left",
          background: "linear-gradient(160deg, rgba(20,34,46,.88), rgba(9,17,25,.9))", border: "1.5px solid rgba(217,180,108,.3)",
          opacity: p, transform: `translateX(${(1 - p) * 80}px)`, filter: `blur(${(1 - p) * 8}px)`,
        }}
      >
        {icono === "birrete" ? <Birrete p={trazo} /> : <Copas p={trazo} />}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontFamily: F.titulo, fontWeight: 600, fontSize: 17, letterSpacing: "0.18em", color: COLOR.oro, whiteSpace: "nowrap" }}>{rotulo}</span>
            <span style={{ fontFamily: hora.includes(":") ? F.titulo : F.texto, fontStyle: hora.includes(":") ? "normal" : "italic", fontWeight: hora.includes(":") ? 600 : 500, fontSize: 24, whiteSpace: "nowrap", color: hora.includes(":") ? COLOR.oroClaro : COLOR.humo }}>
              {hora}
            </span>
          </div>
          <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 34, lineHeight: 1.15, color: COLOR.crema }}>{lugar}</div>
          <div style={{ fontFamily: F.texto, fontStyle: "italic", fontSize: 24, color: COLOR.humo }}>{detalle}</div>
        </div>
      </div>
    </div>
  );
};

export const Programa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const linea = avance(f, 26, 80, Easing.inOut(Easing.cubic));
  const viaje = ((f - 106) % 70) / 70;
  return (
    <Centro estilo={salida(f, dur)}>
      <Filete texto="El programa" f={f} ini={4} />
      <div style={{ ...entrada(f, 12), marginTop: 18, fontFamily: F.texto, fontWeight: 600, fontSize: 46, color: COLOR.crema }}>
        Viernes 18 de diciembre
      </div>
      <div style={{ position: "relative", marginTop: 46, display: "flex", flexDirection: "column", gap: 40 }}>
        {/* línea del tiempo */}
        <div style={{ position: "absolute", left: 10, top: -20, bottom: -20, width: 2, background: `linear-gradient(180deg, rgba(217,180,108,0), ${COLOR.oro} 15%, ${COLOR.oro} 85%, rgba(217,180,108,0))`, transformOrigin: "top", transform: `scaleY(${linea})` }} />
        {f > 106 && (
          <div style={{ position: "absolute", left: 11, top: `${-20 + viaje * 110}%`, width: 14, height: 14, margin: -7, borderRadius: "50%", background: "radial-gradient(closest-side, #FFF6DE, rgba(242,221,174,0))", opacity: Math.sin(viaje * Math.PI) }} />
        )}
        <Momento
          f={f} ini={40} icono="birrete" rotulo="CEREMONIA DE COLACIÓN"
          hora={DATOS.acto.hora || "Hora por confirmar"} lugar={DATOS.acto.lugar} detalle={DATOS.universidad.replace("Universidad ", "U. ")}
        />
        <Momento
          f={f} ini={84} icono="copas" rotulo="RECEPCIÓN" hora={DATOS.recepcion.hora}
          lugar={DATOS.recepcion.titulo} detalle={`${DATOS.recepcion.lugar} · Av. Circunvalación`}
        />
      </div>
    </Centro>
  );
};

/* ===================== 5. Cierre ===================== */
export const Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const salto = spring({ frame: f - 74, fps, config: { damping: 12, stiffness: 140 } });
  const brillo = ((f - 100) % 75) / 75;
  return (
    <Centro estilo={{ opacity: 1 - avance(f, dur - 16, 16, Easing.in(Easing.cubic)) }}>
      <Manuscrito texto="Te espero" f={f} ini={8} dur={46} tam={140} />
      <div style={{ margin: "18px 0 40px" }}>
        <Ornamento f={f} ini={42} />
      </div>
      <Filete texto="Confirma tu asistencia en" f={f} ini={58} tam={20} />
      <div
        style={{
          position: "relative", overflow: "hidden", marginTop: 26, padding: "18px 40px", borderRadius: 999, background: COLOR.oro,
          fontFamily: F.titulo, fontWeight: 600, fontSize: 28, letterSpacing: "0.06em", color: COLOR.noche,
          opacity: avance(f, 74, 8), transform: `scale(${0.7 + 0.3 * salto})`,
        }}
      >
        {DATOS.sitio}
        {f > 100 && (
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,250,235,.65) 50%, rgba(255,255,255,0) 60%)", transform: `translateX(${-100 + brillo * 200}%)` }} />
        )}
      </div>
      <div style={{ ...entrada(f, 96), marginTop: 30, fontFamily: F.texto, fontStyle: "italic", fontSize: 28, color: COLOR.humo }}>
        Viernes 18 de diciembre de 2026
      </div>
    </Centro>
  );
};

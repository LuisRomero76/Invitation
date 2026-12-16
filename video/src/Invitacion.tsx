import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Confeti, Marco, type Estallido } from "./Adornos";
import { Apertura, Cierre, Fecha, Nombre, Programa } from "./Escenas";
import { Escenario, temblor } from "./Fondo";
import { FIJO } from "./util";

// Cada escena entra un poco antes de que termine la anterior (se funden)
export const ESCENAS = {
  apertura: { de: 0, dur: 165 },
  nombre: { de: 150, dur: 240 },
  fecha: { de: 378, dur: 186 },
  programa: { de: 552, dur: 246 },
  cierre: { de: 786, dur: 210 },
};
export const DURACION = ESCENAS.cierre.de + ESCENAS.cierre.dur; // 996 = 33,2 s

const CONFETI: Estallido[] = [
  { f: 121, x: 540, y: 560, n: 130, fuerza: 1.1, semilla: "sello" },
  { f: ESCENAS.nombre.de + 150, x: 40, y: 1090, n: 70, fuerza: 1.55, dir: 0.42, abanico: 0.45, semilla: "izq" },
  { f: ESCENAS.nombre.de + 150, x: 1040, y: 1090, n: 70, fuerza: 1.55, dir: -0.42, abanico: 0.45, semilla: "der" },
  { f: ESCENAS.cierre.de + 70, x: 0, y: 0, n: 150, lluvia: true, semilla: "lluvia" },
];

// La música se usa solo si existe video/public/musica.mp3
const MUSICA = "musica.mp3";
const hayMusica = () => getStaticFiles().some((f) => f.name === MUSICA);

export const Invitacion: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const escena = (clave: keyof typeof ESCENAS, Componente: React.FC<{ dur: number }>) => (
    <Sequence name={clave} from={ESCENAS[clave].de} durationInFrames={ESCENAS[clave].dur} premountFor={fps}>
      <Componente dur={ESCENAS[clave].dur} />
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ background: "#0B1620" }}>
      <AbsoluteFill style={{ transform: temblor(f) }}>
        <Escenario fin={durationInFrames} />
        {escena("apertura", Apertura)}
        {escena("nombre", Nombre)}
        {escena("fecha", Fecha)}
        {escena("programa", Programa)}
        {escena("cierre", Cierre)}
        <Confeti eventos={CONFETI} />
      </AbsoluteFill>
      <Marco fin={durationInFrames} />
      <AbsoluteFill style={{ background: "#0B1620", opacity: interpolate(f, [durationInFrames - 12, durationInFrames - 1], [0, 1], FIJO) }} />
      {hayMusica() && (
        <Audio
          src={staticFile(MUSICA)}
          volume={(v) => interpolate(v, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 0.85, 0.85, 0], FIJO)}
        />
      )}
    </AbsoluteFill>
  );
};

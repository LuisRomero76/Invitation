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
  nombre: { de: 150, dur: 270 },
  fecha: { de: 408, dur: 200 },
  programa: { de: 596, dur: 276 },
  cierre: { de: 860, dur: 250 },
};
export const DURACION = ESCENAS.cierre.de + ESCENAS.cierre.dur; // 1110 fotogramas = 37 s exactos

const CONFETI: Estallido[] = [
  { f: 121, x: 540, y: 560, n: 130, fuerza: 1.1, semilla: "sello" },
  { f: ESCENAS.nombre.de + 150, x: 40, y: 1090, n: 70, fuerza: 1.55, dir: 0.42, abanico: 0.45, semilla: "izq" },
  { f: ESCENAS.nombre.de + 150, x: 1040, y: 1090, n: 70, fuerza: 1.55, dir: -0.42, abanico: 0.45, semilla: "der" },
  { f: ESCENAS.cierre.de + 70, x: 0, y: 0, n: 150, lluvia: true, semilla: "lluvia" },
];

// La música se usa solo si existe video/public/musica.mp3 ("Amigos", Enanitos Verdes).
// Tramo elegido: desde 1:54.83, para que el golpe que sigue a la pausa de 1:58.8
// caiga justo cuando se rompe el sello (fotograma 119), y el final enérgico de la
// canción acompañe el confeti.
const MUSICA = "musica.mp3";
const INICIO_MUSICA = 114.83; // segundos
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
          trimBefore={Math.round(INICIO_MUSICA * fps)}
          volume={(v) => interpolate(v, [0, fps * 0.8, durationInFrames - 2.5 * fps, durationInFrames], [0, 0.9, 0.9, 0], FIJO)}
        />
      )}
    </AbsoluteFill>
  );
};

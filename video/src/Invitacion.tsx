import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { getStaticFiles, interpolate, staticFile, useVideoConfig } from "remotion";
import { EscenaCierre } from "./EscenaCierre";
import { EscenaPortada } from "./EscenaPortada";
import { EscenaPrograma } from "./EscenaPrograma";
import { Escenario } from "./piezas";

export const DURACION = 390 + 200 + 180 - 2 * 20;

// La música se usa solo si existe video/public/musica.mp3
const MUSICA = "musica.mp3";
const hayMusica = () => getStaticFiles().some((f) => f.name === MUSICA);

export const Invitacion: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <Escenario>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Portada" durationInFrames={390} premountFor={fps}>
          <EscenaPortada />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 20 })} />
        <TransitionSeries.Sequence name="Programa" durationInFrames={200} premountFor={fps}>
          <EscenaPrograma />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 20 })} />
        <TransitionSeries.Sequence name="Cierre" durationInFrames={180} premountFor={fps}>
          <EscenaCierre />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      {hayMusica() && (
        <Audio
          src={staticFile(MUSICA)}
          volume={(f) => interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 0.8, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      )}
    </Escenario>
  );
};

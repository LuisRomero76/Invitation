import React from "react";
import { Composition } from "remotion";
import { DURACION, Invitacion } from "./Invitacion";

export const RemotionRoot: React.FC = () => (
  <Composition id="Invitacion" component={Invitacion} durationInFrames={DURACION} fps={30} width={1080} height={1080} />
);

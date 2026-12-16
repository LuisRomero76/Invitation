import React from "react";
import { Composition, Folder } from "remotion";
import { EscenaCierre } from "./EscenaCierre";
import { EscenaPortada } from "./EscenaPortada";
import { EscenaPrograma } from "./EscenaPrograma";
import { DURACION, Invitacion } from "./Invitacion";
import { Escenario } from "./piezas";

const conFondo = (Escena: React.FC) => {
  const ConFondo: React.FC = () => (
    <Escenario>
      <Escena />
    </Escenario>
  );
  return ConFondo;
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Invitacion" component={Invitacion} durationInFrames={DURACION} fps={30} width={1080} height={1080} />
      <Folder name="Escenas">
        <Composition id="Portada" component={conFondo(EscenaPortada)} durationInFrames={390} fps={30} width={1080} height={1080} />
        <Composition id="Programa" component={conFondo(EscenaPrograma)} durationInFrames={200} fps={30} width={1080} height={1080} />
        <Composition id="Cierre" component={conFondo(EscenaCierre)} durationInFrames={180} fps={30} width={1080} height={1080} />
      </Folder>
    </>
  );
};

import { loadFont as cargarCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as cargarGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as cargarCormorant } from "@remotion/google-fonts/CormorantGaramond";

// Las mismas tres familias de la página web
export const F = {
  titulo: cargarCinzel("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily,
  firma: cargarGreatVibes("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  texto: cargarCormorant("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily,
};
cargarCormorant("italic", { weights: ["400", "500"], subsets: ["latin"] });

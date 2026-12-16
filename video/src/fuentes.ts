import { loadFont as cargarCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as cargarGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as cargarJosefin } from "@remotion/google-fonts/JosefinSans";
import { loadFont as cargarGaramond } from "@remotion/google-fonts/EBGaramond";

export const F = {
  display: cargarCinzel("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily,
  firma: cargarGreatVibes("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  sans: cargarJosefin("normal", { weights: ["300", "400", "600"], subsets: ["latin"] }).fontFamily,
  texto: cargarGaramond("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

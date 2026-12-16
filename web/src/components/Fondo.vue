<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { reducido } from "../util.js";

/*
 * Fondo fotográfico + capas animadas alineadas con la foto.
 * Todas las coordenadas están en píxeles de la imagen original (1152 × 864);
 * el "escenario" escala la foto y sus capas juntas, así nunca se desalinean.
 */
const props = defineProps({ encendido: Boolean });

const IW = 1152, IH = 864;

const velas = [
  { x: 75, y: 471, w: 16, h: 22 },
  { x: 175, y: 454, w: 17, h: 23 },
  { x: 123, y: 531, w: 14, h: 17 },
  { x: 1056, y: 400, w: 16, h: 22 },
  { x: 1095, y: 467, w: 15, h: 21 },
  { x: 1019, y: 535, w: 14, h: 17 },
  { x: 1132, y: 515, w: 8, h: 11 },
].map((v, i) => ({
  ...v,
  dur: (1.1 + ((i * 37) % 9) / 10).toFixed(2), // ritmos distintos
  retraso: (-(i * 0.43)).toFixed(2),
  orden: [0, 2, 1, 4, 3, 5, 6][i],
}));

/* Red de nodos que ya está dibujada en la foto (esquinas superiores) */
const nodos = [
  [16, 80], [115, 52], [209, 57], [300, 74], [93, 121], [140, 137], [71, 169],
  [765, 112], [805, 79], [919, 47], [1026, 59], [896, 100], [962, 99], [1053, 124],
  [985, 151], [929, 180], [1078, 190], [1033, 231], [1012, 259], [1083, 293], [74, 285],
];
const aristas = [
  [0, 1], [1, 2], [2, 3], [1, 5], [2, 5], [3, 5], [1, 4], [4, 6], [5, 6], [6, 20], [5, 20],
  [8, 9], [8, 11], [7, 8], [9, 11], [9, 12], [9, 10], [9, 15], [10, 12], [10, 14], [11, 12],
  [11, 15], [11, 14], [12, 15], [12, 14], [14, 15], [14, 13], [14, 16], [14, 18], [13, 16], [13, 18],
];
/* Pulsos de "datos" que recorren algunas líneas */
const pulsos = [[1, 5], [5, 20], [2, 3], [0, 1], [8, 11], [11, 14], [9, 15], [14, 18], [10, 12], [13, 16]].map(([a, b], i) => {
  const [x1, y1] = nodos[a], [x2, y2] = nodos[b];
  return { d: `M${x1} ${y1} L${x2} ${y2}`, dur: 2.4 + (i % 4) * 0.7, inicio: (i * 1.3) % 7 };
});

/* Red extra para la franja superior cuando la pantalla es vertical */
const extension = ref({ alto: 0, nodos: [], lineas: [] });
function redExtra(ancho, alto) {
  let s = 17;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const pts = [];
  const n = Math.round(Math.max(8, (ancho * alto) / 9000));
  for (let i = 0; i < n; i++) {
    // Se concentra en los costados para dejar libre el centro (texto)
    const lado = r() < 0.5 ? r() * 0.3 : 0.7 + r() * 0.3;
    pts.push([lado * ancho, r() * alto]);
  }
  const lineas = [];
  pts.forEach((p, i) => {
    pts.map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])])
      .filter(([j]) => j > i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 2)
      .forEach(([j, d]) => d < 170 && lineas.push([p, pts[j]]));
  });
  extension.value = { alto, nodos: pts, lineas };
}

/* Encaje responsivo: horizontal = cubrir; vertical = foto ampliada y anclada abajo */
const escenario = ref({ w: IW, h: IH, x: 0, y: 0 });
const vertical = ref(false);
const ancho = ref(false);
function medir() {
  const W = window.innerWidth, H = window.innerHeight, A = W / H;
  let s, fx;
  if (A > 1.9) {
    // ultrapanorámico: no se amplía de más; los costados se funden con el azul
    s = (H * 1.12) / IH;
    fx = 0.5;
  } else if (A >= 1.05) {
    s = Math.max(W / IW, H / IH);
    fx = 0.5;
  } else {
    // de 1.05 (casi cuadrada) a 0.46 (celular alto): ampliar entre 1.0 y 1.3 el ancho
    const t = Math.min(1, Math.max(0, (1.05 - A) / 0.59));
    s = (W * (1 + 0.3 * t)) / IW;
    s = Math.max(s, (H * 0.4) / IH); // nunca demasiado bajita
    // corre la foto a la izquierda: el portátil entra entero y el birrete queda a medias
    fx = 0.5 + 0.28 * t;
  }
  const w = IW * s, h = IH * s;
  escenario.value = { w, h, x: (W - w) * fx, y: H - h }; // anclada abajo
  vertical.value = H - h > 4;
  ancho.value = w < W - 4;
  if (vertical.value) redExtra(W, H - h + h * 0.18);
  else extension.value = { alto: 0, nodos: [], lineas: [] };
}

/* Bokeh: discos dorados desenfocados que flotan */
const lienzo = ref(null);
let ctx, discos = [], raf = 0, W = 0, H = 0, quieto = false;
function prepararBokeh() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  lienzo.value.width = W * dpr; lienzo.value.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(26, Math.max(12, (W * H) / 42000)));
  const base = Math.min(W, H);
  discos = Array.from({ length: n }, () => ({
    x: Math.random() * W,
    y: Math.random() * H * 0.85,
    r: base * (0.012 + Math.random() * 0.035),
    vx: (Math.random() - 0.5) * 0.06,
    vy: -0.04 - Math.random() * 0.1,
    a: 0.08 + Math.random() * 0.16,
    fase: Math.random() * Math.PI * 2,
    vel: 0.3 + Math.random() * 0.6,
  }));
}
function dibujarBokeh(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  for (const d of discos) {
    if (!quieto) {
      d.x += d.vx; d.y += d.vy;
      if (d.y < -d.r * 2) { d.y = H * 0.9 + d.r; d.x = Math.random() * W; }
      if (d.x < -d.r * 2) d.x = W + d.r; else if (d.x > W + d.r * 2) d.x = -d.r;
    }
    const alfa = d.a * (0.55 + 0.45 * Math.sin(t * 0.001 * d.vel + d.fase));
    const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
    g.addColorStop(0, `rgba(240,196,120,${alfa})`);
    g.addColorStop(0.72, `rgba(232,180,100,${alfa * 0.8})`);
    g.addColorStop(1, "rgba(232,180,100,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
function cuadro(t) {
  dibujarBokeh(t);
  raf = requestAnimationFrame(cuadro);
}

function alCambiarTamano() { medir(); prepararBokeh(); if (quieto) dibujarBokeh(0); }
function alVisibilidad() {
  if (quieto) return;
  if (document.hidden) cancelAnimationFrame(raf);
  else raf = requestAnimationFrame(cuadro);
}

onMounted(() => {
  quieto = reducido();
  medir();
  ctx = lienzo.value.getContext("2d");
  prepararBokeh();
  if (quieto) dibujarBokeh(0);
  else raf = requestAnimationFrame(cuadro);
  window.addEventListener("resize", alCambiarTamano);
  document.addEventListener("visibilitychange", alVisibilidad);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", alCambiarTamano);
  document.removeEventListener("visibilitychange", alVisibilidad);
});

const pct = (v, total) => `${(v / total) * 100}%`;
</script>

<template>
  <div class="fondo" :class="{ encendido: props.encendido }" aria-hidden="true">
    <!-- Franja superior extendida (pantallas verticales) -->
    <svg v-if="extension.alto" class="extension" :width="'100%'" :height="extension.alto">
      <line v-for="(l, i) in extension.lineas" :key="'l' + i" :x1="l[0][0]" :y1="l[0][1]" :x2="l[1][0]" :y2="l[1][1]" />
      <circle v-for="(p, i) in extension.nodos" :key="'n' + i" :cx="p[0]" :cy="p[1]" r="2.4" :style="{ animationDelay: `${-(i % 7) * 0.6}s` }" />
    </svg>

    <div
      class="escenario"
      :class="{ vertical, ancho }"
      :style="{ width: escenario.w + 'px', height: escenario.h + 'px', transform: `translate(${escenario.x}px, ${escenario.y}px)` }"
    >
      <div class="acercamiento">
        <img class="foto" src="/assets/fondo.webp" :width="IW" :height="IH" alt="" fetchpriority="high" />

        <!-- Red: nodos que parpadean y pulsos que viajan -->
        <svg class="red" :viewBox="`0 0 ${IW} ${IH}`" preserveAspectRatio="none">
          <circle v-for="(n, i) in nodos" :key="i" class="nodo" :cx="n[0]" :cy="n[1]" r="4" :style="{ animationDelay: `${-(i * 0.37) % 4}s` }" />
          <circle v-for="(p, i) in pulsos" :key="'p' + i" class="pulso" r="2.6">
            <animateMotion :path="p.d" :dur="p.dur + 's'" :begin="p.inicio + 's'" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" :dur="p.dur + 's'" :begin="p.inicio + 's'" repeatCount="indefinite" />
          </circle>
        </svg>

        <!-- Llamas de las velas -->
        <div
          v-for="(v, i) in velas"
          :key="'v' + i"
          class="vela"
          :style="{
            left: pct(v.x, IW), top: pct(v.y, IH),
            width: pct(v.w * 1.15, IW), height: pct(v.h * 1.25, IH),
            '--dur': v.dur + 's', '--retraso': v.retraso + 's', '--orden': v.orden,
          }"
        >
          <span class="halo"></span>
          <span class="llama"></span>
        </div>
      </div>
    </div>

    <canvas ref="lienzo" class="bokeh"></canvas>
    <div class="velo-bajo"></div>
    <div class="penumbra"></div>
  </div>
</template>

<style scoped>
.fondo {
  position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none;
  background: linear-gradient(180deg, #0F1C25 0%, #12202A 52%, #111D27 70%, #1E150F 86%, #241710 100%);
}
.escenario { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.acercamiento {
  position: absolute; inset: 0; transform-origin: 22% 100%;
  transform: scale(calc(1 + var(--avance, 0) * 0.06));
  transition: transform .3s linear;
}
.foto { position: absolute; inset: 0; width: 100%; height: 100%; display: block; user-select: none; }
.escenario.vertical .foto {
  -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 16%);
  mask-image: linear-gradient(180deg, transparent 0, #000 16%);
}
.escenario.ancho {
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 9%, #000 91%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 9%, #000 91%, transparent 100%);
}
.escenario.vertical .red { -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 16%); mask-image: linear-gradient(180deg, transparent 0, #000 16%); }

/* Franja superior */
.extension { position: absolute; left: 0; top: 0; }
.extension line { stroke: rgba(168, 186, 204, .2); stroke-width: 1; }
.extension circle { fill: rgba(190, 208, 224, .55); animation: titilar 4.2s ease-in-out infinite; }

/* Red */
.red { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.nodo { fill: rgba(205, 222, 238, .9); opacity: 0; animation: titilar 4s ease-in-out infinite; }
.pulso { fill: #F3D9A0; }

/* Velas */
.vela { position: absolute; transform: translate(-50%, -58%); }
.llama, .halo { position: absolute; left: 50%; bottom: 0; display: block; mix-blend-mode: screen; }
.llama {
  width: 100%; height: 100%; translate: -50% 0;
  border-radius: 50% 50% 46% 46% / 62% 62% 38% 38%;
  background: radial-gradient(60% 55% at 50% 70%, #FFFDF2 0%, #FFE7A8 38%, rgba(255, 170, 70, .75) 68%, rgba(255, 140, 40, 0) 100%);
  transform-origin: 50% 100%;
  opacity: 0; scale: .2;
  transition: opacity .6s ease, scale .8s cubic-bezier(.2, 1.6, .4, 1);
  transition-delay: calc(1.1s + var(--orden) * .28s);
  animation: parpadeo var(--dur) ease-in-out infinite var(--retraso);
}
.halo {
  width: 900%; aspect-ratio: 1; translate: -50% 42%;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255, 196, 110, .38), rgba(255, 170, 80, .12) 45%, rgba(255, 150, 60, 0));
  opacity: 0;
  transition: opacity 1.2s ease;
  transition-delay: calc(1.1s + var(--orden) * .28s);
  animation: respirar calc(var(--dur) * 1.7) ease-in-out infinite var(--retraso);
}
.encendido .llama { opacity: .95; scale: 1; }
.encendido .halo { opacity: 1; }

/* Bokeh y penumbra */
.bokeh { position: absolute; inset: 0; width: 100%; height: 100%; }
.penumbra { position: absolute; inset: 0; background: #050A10; opacity: .8; transition: opacity 2.6s ease .5s; }
.encendido .penumbra { opacity: 0; }

/* Pantallas muy bajas (celular acostado): el texto pasa sobre los objetos */
.velo-bajo { position: absolute; inset: 0; background: rgba(9, 17, 25, .5); display: none; }
@media (max-height: 520px) and (orientation: landscape) { .velo-bajo { display: block; } }

@keyframes parpadeo {
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  22% { transform: scale(.94, 1.08) skewX(-3deg); }
  41% { transform: scale(1.04, .95) skewX(2deg); }
  63% { transform: scale(.97, 1.1) skewX(-1deg); }
  82% { transform: scale(1.02, .97) skewX(3deg); }
}
@keyframes respirar { 0%, 100% { scale: 1; filter: brightness(1); } 35% { scale: .92; filter: brightness(.8); } 70% { scale: 1.06; filter: brightness(1.12); } }
@keyframes titilar { 0%, 100% { opacity: 0; } 50% { opacity: .85; } }

@media (prefers-reduced-motion: reduce) {
  .llama, .halo, .nodo, .extension circle { animation: none !important; }
  .nodo { opacity: .5; }
  .pulso { display: none; }
}
</style>

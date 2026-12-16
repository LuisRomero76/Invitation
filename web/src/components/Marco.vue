<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

/* Marco dorado art déco que se recalcula con el tamaño de la pantalla:
   las esquinas tienen tamaño fijo y nunca se deforman. */
const props = defineProps({ visible: Boolean });
const W = ref(window.innerWidth);
const H = ref(window.innerHeight);
const medir = () => { W.value = window.innerWidth; H.value = window.innerHeight; };
onMounted(() => window.addEventListener("resize", medir));
onBeforeUnmount(() => window.removeEventListener("resize", medir));

const g = computed(() => {
  const w = W.value, h = H.value;
  const chico = Math.min(w, h) < 600;
  const m = chico ? 9 : 22;          // distancia al borde
  const sep = chico ? 6 : 9;          // separación entre líneas
  const c = chico ? 14 : 30;          // chaflán de la línea exterior
  const L1 = Math.min(w, h) * (chico ? 0.3 : 0.24); // brazo de la escuadra media
  const L2 = L1 * 0.55;               // brazo de la escuadra interior

  const x0 = m, y0 = m, x1 = w - m, y1 = h - m;
  const exterior = `M${x0 + c} ${y0} H${x1 - c} L${x1} ${y0 + c} V${y1 - c} L${x1 - c} ${y1} H${x0 + c} L${x0} ${y1 - c} V${y0 + c} Z`;

  const escuadras = [];
  const puntos = [];
  [[sep, L1], [sep * 2, L2]].forEach(([d, L]) => {
    const a = m + d, b = w - m - d, cc = h - m - d;
    escuadras.push(
      `M${a} ${a + L} V${a} H${a + L}`,
      `M${b - L} ${a} H${b} V${a + L}`,
      `M${b} ${cc - L} V${cc} H${b - L}`,
      `M${a + L} ${cc} H${a} V${cc - L}`,
    );
    puntos.push([a, a + L], [a + L, a], [b - L, a], [b, a + L], [b, cc - L], [b - L, cc], [a + L, cc], [a, cc - L]);
  });
  return { w, h, exterior, escuadras, puntos, trazo: chico ? 1 : 1.3, r: chico ? 2.2 : 3 };
});
</script>

<template>
  <svg class="marco" :class="{ visible: props.visible }" :viewBox="`0 0 ${g.w} ${g.h}`" :width="g.w" :height="g.h" aria-hidden="true">
    <path class="linea" :d="g.exterior" pathLength="1" :stroke-width="g.trazo" />
    <path v-for="(d, i) in g.escuadras" :key="i" class="linea" :d="d" pathLength="1" :stroke-width="g.trazo * 0.9" :style="{ transitionDelay: `${0.5 + (i % 4) * 0.08 + (i >= 4 ? 0.25 : 0)}s` }" />
    <circle v-for="(p, i) in g.puntos" :key="'p' + i" class="punto" :cx="p[0]" :cy="p[1]" :r="g.r" />
  </svg>
</template>

<style scoped>
.marco { position: fixed; inset: 0; z-index: 30; pointer-events: none; }
.linea { fill: none; stroke: #D3BD8B; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: .9; transition: stroke-dashoffset 2.4s cubic-bezier(.6, 0, .2, 1) .2s; }
.punto { fill: #D3BD8B; opacity: 0; transition: opacity .6s ease 2.2s; }
.visible .linea { stroke-dashoffset: 0; }
.visible .punto { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .linea, .punto { transition: none; } }
</style>

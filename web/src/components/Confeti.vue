<script setup>
import { ref } from "vue";
import { reducido } from "../util.js";

/*
 * Confeti dorado animado solo con CSS (transform y opacity).
 * El navegador lo mueve en su hilo de composición, así que sigue cayendo
 * aunque el dedo esté haciendo scroll en el celular.
 * Uso: ref.value.estallido(x, y, n, fuerza)
 */
const capa = ref(null);
const COLORES = ["#F7DFA2", "#E6B85C", "#FFF1CF", "#C98E3A", "#D9B46C", "#B8C7D6"];

function estallido(x, y, n = 80, fuerza = 1) {
  if (reducido() || !capa.value) return;
  const alto = window.innerHeight;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const vel = (0.35 + Math.random() * 0.65) * fuerza;
    const dx = Math.cos(ang) * vel * 260;
    const sube = (90 + Math.random() * 200) * fuerza * (0.6 + Math.max(0, -Math.sin(ang)) * 0.8);
    const cae = alto - y + 80 + Math.random() * 120;
    const dur = 2.4 + Math.random() * 1.6;
    const t = 7 + Math.random() * 8;

    const pieza = document.createElement("i");
    pieza.className = "pieza";
    pieza.style.cssText =
      `left:${x}px;top:${y}px;--dx:${dx.toFixed(1)}px;--sube:${(-sube).toFixed(1)}px;--cae:${cae.toFixed(1)}px;` +
      `--dur:${dur.toFixed(2)}s;--giro:${(Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720)}deg;` +
      `--volteo:${(0.5 + Math.random() * 1.2).toFixed(2)}s`;
    const vertical = document.createElement("i");
    vertical.className = "pieza__y";
    const papel = document.createElement("i");
    papel.className = "pieza__papel";
    papel.style.cssText = `width:${t.toFixed(1)}px;height:${(t / 2).toFixed(1)}px;background:${COLORES[i % COLORES.length]}`;
    vertical.appendChild(papel);
    pieza.appendChild(vertical);
    vertical.addEventListener("animationend", () => pieza.remove(), { once: true });
    frag.appendChild(pieza);
  }
  capa.value.appendChild(frag);
}

defineExpose({ estallido });
</script>

<template>
  <div ref="capa" class="confeti" aria-hidden="true"></div>
</template>

<style>
.confeti { position: fixed; inset: 0; z-index: 60; pointer-events: none; overflow: hidden; }
.confeti .pieza {
  position: absolute; display: block; will-change: transform;
  animation: confeti-x var(--dur) cubic-bezier(.12, .7, .3, 1) both;
}
.confeti .pieza__y {
  display: block; will-change: transform, opacity;
  animation: confeti-y var(--dur) linear both;
}
.confeti .pieza__papel {
  display: block; border-radius: 1px; will-change: transform;
  animation: confeti-giro var(--volteo) linear infinite;
}
@keyframes confeti-x { to { transform: translateX(var(--dx)); } }
@keyframes confeti-y {
  0% { transform: translateY(0); opacity: 1; animation-timing-function: cubic-bezier(.2, .75, .4, 1); }
  24% { transform: translateY(var(--sube)); animation-timing-function: cubic-bezier(.45, 0, .85, .6); }
  82% { opacity: 1; }
  100% { transform: translateY(var(--cae)); opacity: 0; }
}
@keyframes confeti-giro {
  from { transform: rotate(0) rotateX(0); }
  to { transform: rotate(var(--giro)) rotateX(360deg); }
}
</style>

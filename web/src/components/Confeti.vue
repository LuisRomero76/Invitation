<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { reducido } from "../util.js";

/* Lluvia de confeti dorado sobre un canvas. Uso: ref.value.estallido(x, y, n) */
const lienzo = ref(null);
const COLORES = ["#F7DFA2", "#E6B85C", "#FFF1CF", "#C98E3A", "#E8834A"];
let ctx, piezas = [], corriendo = false, W = 0, H = 0;

function medir() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  lienzo.value.width = W * dpr; lienzo.value.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function cuadro() {
  ctx.clearRect(0, 0, W, H);
  for (let i = piezas.length - 1; i >= 0; i--) {
    const p = piezas[i];
    p.vy += 0.14; p.vx *= 0.985; p.vy *= 0.985;
    p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida--;
    if (p.vida <= 0 || p.y > H + 40) { piezas.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.vida / 40);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, Math.cos(p.rot * 2));
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2);
    ctx.restore();
  }
  if (piezas.length) requestAnimationFrame(cuadro);
  else { corriendo = false; ctx.clearRect(0, 0, W, H); }
}

function estallido(x, y, n = 80, fuerza = 1) {
  if (reducido()) return;
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const vel = (2.5 + Math.random() * 9) * fuerza;
    piezas.push({
      x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 5 * fuerza,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      t: 7 + Math.random() * 8, color: COLORES[i % COLORES.length], vida: 90 + Math.random() * 70,
    });
  }
  if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
}

onMounted(() => { ctx = lienzo.value.getContext("2d"); medir(); window.addEventListener("resize", medir); });
onBeforeUnmount(() => window.removeEventListener("resize", medir));
defineExpose({ estallido });
</script>

<template>
  <canvas ref="lienzo" class="confeti" aria-hidden="true"></canvas>
</template>

<style scoped>
.confeti { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 60; pointer-events: none; }
</style>

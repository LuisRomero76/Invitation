<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { INVITACION as C } from "../config.js";

const ahora = ref(Date.now());
let id;
onMounted(() => { id = setInterval(() => (ahora.value = Date.now()), 1000); });
onBeforeUnmount(() => clearInterval(id));

const meta = new Date(C.acto.fecha).getTime();
const finDia = meta + (C.acto.hora ? (C.acto.duracionHoras || 3) * 3600e3 : 864e5);
const resto = computed(() => Math.max(0, Math.floor((meta - ahora.value) / 1000)));
const celdas = computed(() => {
  const s = resto.value;
  return [
    ["días", Math.floor(s / 86400)],
    ["horas", Math.floor((s % 86400) / 3600)],
    ["minutos", Math.floor((s % 3600) / 60)],
    ["segundos", s % 60],
  ].map(([e, v]) => [e, String(v).padStart(2, "0")]);
});
const fin = computed(() => (resto.value > 0 ? "" : ahora.value < finDia ? "¡Hoy es el gran día!" : "¡Gracias por acompañarme!"));
</script>

<template>
  <section class="bloque" aria-labelledby="t-cuenta">
    <p class="antetitulo filete">La cuenta regresiva</p>
    <h2 id="t-cuenta" class="titulo">{{ fin ? fin : "Faltan" }}</h2>
    <div v-if="!fin" class="cuenta" role="timer">
      <div v-for="[etiqueta, valor] in celdas" :key="etiqueta" class="cuenta__celda vidrio">
        <Transition name="paleta" mode="out-in">
          <span :key="valor" class="cuenta__num">{{ valor }}</span>
        </Transition>
        <small>{{ etiqueta }}</small>
      </div>
    </div>
    <p v-if="!C.acto.hora" class="nota">La hora de la ceremonia se confirmará pronto.</p>
  </section>
</template>

<style scoped>
.cuenta { display: grid; grid-template-columns: repeat(4, 1fr); gap: .6rem; }
.cuenta__celda { display: grid; justify-items: center; gap: .35rem; padding: 1.2rem .4rem 1rem; border-radius: 18px; overflow: hidden; }
.cuenta__num { display: block; font-family: var(--f-titulo); font-weight: 500; font-size: clamp(2.1rem, 10vw, 3.4rem); line-height: 1; font-variant-numeric: tabular-nums; color: var(--crema); }
.cuenta small { font-style: italic; font-size: 1.02rem; font-weight: 500; line-height: 1; color: var(--oro); }
.paleta-enter-active, .paleta-leave-active { transition: transform .35s var(--suave), opacity .35s; }
.paleta-enter-from { transform: translateY(-60%); opacity: 0; }
.paleta-leave-to { transform: translateY(60%); opacity: 0; }
</style>

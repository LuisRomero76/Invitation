<script setup>
/* Marco dorado art déco hecho solo con CSS: se pega a los bordes de la pantalla
   aunque cambie la barra del navegador, y las esquinas nunca se deforman. */
defineProps({ visible: Boolean });
const esquinas = ["si", "sd", "ii", "id"]; // superior/inferior · izquierda/derecha
</script>

<template>
  <div class="marco" :class="{ visible }" aria-hidden="true">
    <span class="lado arriba"></span>
    <span class="lado abajo"></span>
    <span class="lado izq"></span>
    <span class="lado der"></span>
    <span v-for="e in esquinas" :key="'c' + e" class="chaflan" :class="e"></span>
    <span v-for="e in esquinas" :key="'a' + e" class="escuadra larga" :class="e"></span>
    <span v-for="e in esquinas" :key="'b' + e" class="escuadra corta" :class="e"></span>
  </div>
</template>

<style scoped>
.marco {
  --oro: #D3BD8B;
  --m: 22px;        /* distancia al borde */
  --sep: 9px;       /* separación entre líneas */
  --c: 30px;        /* chaflán de la línea exterior */
  --g: 1.3px;       /* grosor */
  --punto: 6px;
  --larga: min(24vw, 24vh);
  --corta: calc(var(--larga) * .55);
  position: fixed; inset: 0; z-index: 30; pointer-events: none;
}
@media (max-width: 600px), (max-height: 600px) {
  .marco { --m: 9px; --sep: 6px; --c: 14px; --g: 1px; --punto: 4.4px; --larga: min(30vw, 30vh); }
}
.marco span { position: absolute; display: block; }

/* Línea exterior: cuatro lados + cuatro chaflanes */
.lado { background: var(--oro); opacity: .9; transition: transform 2.2s cubic-bezier(.6, 0, .2, 1) .2s; }
.arriba, .abajo { left: calc(var(--m) + var(--c)); right: calc(var(--m) + var(--c)); height: var(--g); transform: scaleX(0); }
.arriba { top: var(--m); }
.abajo { bottom: var(--m); }
.izq, .der { top: calc(var(--m) + var(--c)); bottom: calc(var(--m) + var(--c)); width: var(--g); transform: scaleY(0); }
.izq { left: var(--m); }
.der { right: var(--m); }

.chaflan { width: calc(var(--c) * 1.4142); height: var(--g); background: var(--oro); opacity: 0; transition: opacity .6s ease 1.6s; }
.chaflan.si { left: var(--m); top: calc(var(--m) + var(--c)); transform-origin: 0 50%; rotate: -45deg; }
.chaflan.sd { right: var(--m); top: calc(var(--m) + var(--c)); transform-origin: 100% 50%; rotate: 45deg; }
.chaflan.ii { left: var(--m); bottom: calc(var(--m) + var(--c)); transform-origin: 0 50%; rotate: 45deg; }
.chaflan.id { right: var(--m); bottom: calc(var(--m) + var(--c)); transform-origin: 100% 50%; rotate: -45deg; }

/* Escuadras interiores con un punto en cada extremo */
.escuadra { border: 0 solid var(--oro); opacity: .9; transform: scale(0); transition: transform 1.6s cubic-bezier(.6, 0, .2, 1) .6s; }
.escuadra.larga { --d: calc(var(--m) + var(--sep)); width: var(--larga); height: var(--larga); }
.escuadra.corta { --d: calc(var(--m) + var(--sep) * 2); width: var(--corta); height: var(--corta); transition-delay: .9s; }
.escuadra.si { top: var(--d); left: var(--d); border-top-width: var(--g); border-left-width: var(--g); transform-origin: 0 0; }
.escuadra.sd { top: var(--d); right: var(--d); border-top-width: var(--g); border-right-width: var(--g); transform-origin: 100% 0; }
.escuadra.ii { bottom: var(--d); left: var(--d); border-bottom-width: var(--g); border-left-width: var(--g); transform-origin: 0 100%; }
.escuadra.id { bottom: var(--d); right: var(--d); border-bottom-width: var(--g); border-right-width: var(--g); transform-origin: 100% 100%; }
.escuadra::before, .escuadra::after {
  content: ""; position: absolute; width: var(--punto); height: var(--punto); border-radius: 50%; background: var(--oro);
  opacity: 0; transition: opacity .6s ease 2.2s;
}
/* puntos: uno al final del brazo horizontal y otro al final del vertical */
.escuadra.si::before { top: calc(var(--punto) / -2 - var(--g) / 2); right: calc(var(--punto) / -2); }
.escuadra.si::after { left: calc(var(--punto) / -2 - var(--g) / 2); bottom: calc(var(--punto) / -2); }
.escuadra.sd::before { top: calc(var(--punto) / -2 - var(--g) / 2); left: calc(var(--punto) / -2); }
.escuadra.sd::after { right: calc(var(--punto) / -2 - var(--g) / 2); bottom: calc(var(--punto) / -2); }
.escuadra.ii::before { bottom: calc(var(--punto) / -2 - var(--g) / 2); right: calc(var(--punto) / -2); }
.escuadra.ii::after { left: calc(var(--punto) / -2 - var(--g) / 2); top: calc(var(--punto) / -2); }
.escuadra.id::before { bottom: calc(var(--punto) / -2 - var(--g) / 2); left: calc(var(--punto) / -2); }
.escuadra.id::after { right: calc(var(--punto) / -2 - var(--g) / 2); top: calc(var(--punto) / -2); }

.visible .lado, .visible .escuadra { transform: none; }
.visible .chaflan, .visible .escuadra::before, .visible .escuadra::after { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .lado, .escuadra, .chaflan, .escuadra::before, .escuadra::after { transition: none; }
}
</style>

<script setup>
/* Marco dorado art déco hecho solo con CSS.
   En el celular la barra del navegador se oculta y aparece al hacer scroll. Un marco
   que ocupe "de arriba a abajo" se queda con el alto viejo hasta soltar el dedo y su
   borde inferior sube. Por eso son dos mitades: la de arriba pegada arriba y la de
   abajo pegada abajo (el navegador las mantiene en su borde mientras la barra se
   mueve). Cada mitad mide medio alto MÁXIMO de pantalla, así que se solapan un poco
   en el centro y nunca queda un hueco. */
defineProps({ visible: Boolean });
</script>

<template>
  <div class="marco" :class="{ visible }" aria-hidden="true">
    <div v-for="m in ['sup', 'inf']" :key="m" class="mitad" :class="m">
      <span class="lado horiz"></span>
      <span class="lado vert izq"></span>
      <span class="lado vert der"></span>
      <span class="chaflan izq"></span>
      <span class="chaflan der"></span>
      <span class="escuadra larga izq"></span>
      <span class="escuadra larga der"></span>
      <span class="escuadra corta izq"></span>
      <span class="escuadra corta der"></span>
    </div>
  </div>
</template>

<style scoped>
.marco {
  --oro: #C9B383;   /* sólido: el solape de las mitades no se nota */
  --m: 22px;        /* distancia al borde */
  --sep: 9px;       /* separación entre líneas */
  --c: 30px;        /* chaflán de la línea exterior */
  --g: 1.3px;       /* grosor */
  --punto: 6px;
  --larga: min(24vw, 24vh);
  --corta: calc(var(--larga) * .55);
  pointer-events: none;
}
@media (max-width: 600px), (max-height: 600px) {
  .marco { --m: 9px; --sep: 6px; --c: 14px; --g: 1px; --punto: 4.4px; --larga: min(30vw, 30vh); }
}
.mitad { position: fixed; left: 0; right: 0; height: 50vh; height: 50lvh; z-index: 30; pointer-events: none; }
.sup { top: 0; }
.inf { bottom: 0; }
.mitad span { position: absolute; display: block; }

/* Línea exterior */
.lado { background: var(--oro); transition: transform 2.2s cubic-bezier(.6, 0, .2, 1) .2s; }
.horiz { left: calc(var(--m) + var(--c)); right: calc(var(--m) + var(--c)); height: var(--g); transform: scaleX(0); }
.sup .horiz { top: var(--m); }
.inf .horiz { bottom: var(--m); }
.vert { width: var(--g); transform: scaleY(0); }
.sup .vert { top: calc(var(--m) + var(--c)); bottom: 0; transform-origin: 50% 0; }
.inf .vert { bottom: calc(var(--m) + var(--c)); top: 0; transform-origin: 50% 100%; }
.vert.izq { left: var(--m); }
.vert.der { right: var(--m); }

.chaflan { width: calc(var(--c) * 1.4142); height: var(--g); background: var(--oro); opacity: 0; transition: opacity .6s ease 1.6s; }
.sup .chaflan { top: calc(var(--m) + var(--c)); }
.inf .chaflan { bottom: calc(var(--m) + var(--c)); }
.chaflan.izq { left: var(--m); transform-origin: 0 50%; }
.chaflan.der { right: var(--m); transform-origin: 100% 50%; }
.sup .chaflan.izq, .inf .chaflan.der { rotate: -45deg; }
.sup .chaflan.der, .inf .chaflan.izq { rotate: 45deg; }

/* Escuadras interiores con un punto en cada extremo */
.escuadra { border: 0 solid var(--oro); transform: scale(0); transition: transform 1.6s cubic-bezier(.6, 0, .2, 1) .6s; }
.escuadra.larga { --d: calc(var(--m) + var(--sep)); width: var(--larga); height: var(--larga); }
.escuadra.corta { --d: calc(var(--m) + var(--sep) * 2); width: var(--corta); height: var(--corta); transition-delay: .9s; }
.sup .escuadra { top: var(--d); border-top-width: var(--g); }
.inf .escuadra { bottom: var(--d); border-bottom-width: var(--g); }
.escuadra.izq { left: var(--d); border-left-width: var(--g); }
.escuadra.der { right: var(--d); border-right-width: var(--g); }
.sup .escuadra.izq { transform-origin: 0 0; }
.sup .escuadra.der { transform-origin: 100% 0; }
.inf .escuadra.izq { transform-origin: 0 100%; }
.inf .escuadra.der { transform-origin: 100% 100%; }

.escuadra::before, .escuadra::after {
  content: ""; position: absolute; width: var(--punto); height: var(--punto); border-radius: 50%; background: var(--oro);
  opacity: 0; transition: opacity .6s ease 2.2s;
}
/* ::before = punta del brazo horizontal; ::after = punta del brazo vertical */
.sup .escuadra::before { top: calc(var(--punto) / -2 - var(--g) / 2); }
.inf .escuadra::before { bottom: calc(var(--punto) / -2 - var(--g) / 2); }
.escuadra.izq::before { right: calc(var(--punto) / -2); }
.escuadra.der::before { left: calc(var(--punto) / -2); }
.escuadra.izq::after { left: calc(var(--punto) / -2 - var(--g) / 2); }
.escuadra.der::after { right: calc(var(--punto) / -2 - var(--g) / 2); }
.sup .escuadra::after { bottom: calc(var(--punto) / -2); }
.inf .escuadra::after { top: calc(var(--punto) / -2); }

.visible .lado, .visible .escuadra { transform: none; }
.visible .chaflan, .visible .escuadra::before, .visible .escuadra::after { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .lado, .escuadra, .chaflan, .escuadra::before, .escuadra::after { transition: none; }
}
</style>

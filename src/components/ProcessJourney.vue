<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import WhatsAppIcon from "./WhatsAppIcon.vue";

const steps = [
  {
    title: "Escolha o curso",
    description: "Veja para quem é e compare Formação e Atualização.",
  },
  {
    title: "Converse com a equipe",
    description:
      "Pelo WhatsApp, confirmamos os requisitos e as condições de matrícula.",
    whatsapp: true,
  },
  {
    title: "Receba o acesso",
    description: "Após a confirmação, seu login chega pelo WhatsApp.",
  },
];

const ROUTE_DURATION_MS = 1200;
const grid = ref(null);
const route = ref("");
const viewBox = ref("0 0 1 1");
const visible = ref(false);
// Moment at which the line reaches each marker.
const arrivals = ref(steps.map(() => 0));
let resizeObserver;
let gridObserver;
let motionQuery;
let resizeFrame;

function measureRoute() {
  if (!grid.value) return;
  const bounds = grid.value.getBoundingClientRect();
  const markers = grid.value.querySelectorAll(".process-step-marker");
  if (markers.length !== steps.length || !bounds.width || !bounds.height) return;

  const points = [...markers].map((marker) => {
    const rect = marker.getBoundingClientRect();
    return [
      rect.left - bounds.left + rect.width / 2,
      rect.top - bounds.top + rect.height / 2,
    ];
  });
  const distances = [0];
  points.slice(1).forEach(([x, y], index) => {
    const [previousX, previousY] = points[index];
    distances.push(distances[index] + Math.hypot(x - previousX, y - previousY));
  });
  const total = distances.at(-1) || 1;

  arrivals.value = distances.map((value) =>
    Math.round((value / total) * ROUTE_DURATION_MS),
  );
  viewBox.value = `0 0 ${bounds.width} ${bounds.height}`;
  route.value = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
}

function scheduleMeasure() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(measureRoute);
}
function show() {
  visible.value = true;
  gridObserver?.disconnect();
}
function onMotionChange(event) {
  if (event.matches) show();
}

onMounted(async () => {
  await nextTick();
  if (!grid.value) return;
  measureRoute();

  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(grid.value);
  } else {
    window.addEventListener("resize", scheduleMeasure);
  }

  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  motionQuery.addEventListener("change", onMotionChange);
  if (typeof IntersectionObserver === "undefined" || motionQuery.matches) {
    show();
    return;
  }
  gridObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) show();
    },
    { root: document.getElementById("public-scroll"), threshold: 0.4 },
  );
  gridObserver.observe(grid.value);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener("resize", scheduleMeasure);
  gridObserver?.disconnect();
  motionQuery?.removeEventListener("change", onMotionChange);
  cancelAnimationFrame(resizeFrame);
});
</script>

<template>
  <div
    ref="grid"
    class="process-grid process-journey"
    :class="{ 'is-visible': visible }"
    :style="{ '--route-duration': `${ROUTE_DURATION_MS}ms` }"
  >
    <svg
      v-if="route"
      class="process-route"
      :viewBox="viewBox"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path class="process-route-base" :d="route" />
      <path class="process-route-progress" :d="route" pathLength="1" />
    </svg>
    <article
      v-for="(step, index) in steps"
      :key="step.title"
      class="process-step"
      :style="{ '--arrival': `${arrivals[index]}ms` }"
    >
      <span class="process-step-marker">{{ index + 1 }}</span>
      <h3 :class="{ 'process-whatsapp-title': step.whatsapp }">
        <WhatsAppIcon v-if="step.whatsapp" />{{ step.title }}
      </h3>
      <p>{{ step.description }}</p>
    </article>
  </div>
</template>

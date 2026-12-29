<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import TestimonialCard from "./TestimonialCard.vue";

const props = defineProps({
  items: { type: Array, required: true },
});

const trackRef = ref(null);
const cardRefs = ref([]);
const activeIndex = ref(0);
const positions = ref([]);
const reducedMotion = ref(false);
let mediaQuery = null;
let scrollEndTimer = null;
let resizeObserver = null;
let measuredWidth = 0;

function setCardRef(el, index) {
  if (el) cardRefs.value[index] = el;
}

function updateReducedMotion() {
  reducedMotion.value = mediaQuery?.matches ?? false;
}

function scrollToIndex(index, behavior = reducedMotion.value ? "instant" : "smooth") {
  const track = trackRef.value;
  const position = positions.value[index];
  if (!track || !position) return;
  track.scrollTo({ left: position.left, behavior });
}

function clampIndex(index) {
  const max = positions.value.length - 1;
  return Math.max(0, Math.min(max, index));
}

function refreshPositions() {
  const track = trackRef.value;
  if (!track) return;

  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  const nextPositions = [];
  cardRefs.value.forEach((card, slideIndex) => {
    if (!card) return;
    const left = Math.min(maxScroll, Math.max(0, card.offsetLeft - track.offsetLeft));
    if (nextPositions.every((position) => Math.abs(position.left - left) > 2))
      nextPositions.push({ left, slideIndex });
  });
  const readingSlide = positions.value[activeIndex.value]?.slideIndex;
  const resized = measuredWidth !== 0 && measuredWidth !== track.clientWidth;
  measuredWidth = track.clientWidth;
  positions.value = nextPositions;
  // Rotating the phone or resizing keeps the testimonial being read in place.
  if (resized && readingSlide !== undefined) {
    let index = 0;
    nextPositions.forEach((position, candidate) => {
      if (position.slideIndex <= readingSlide) index = candidate;
    });
    activeIndex.value = index;
    scrollToIndex(index, "instant");
    return;
  }
  syncActiveIndexFromScroll();
}

function goTo(index) {
  activeIndex.value = clampIndex(index);
  scrollToIndex(activeIndex.value);
}

function next() {
  goTo(activeIndex.value + 1 >= positions.value.length ? 0 : activeIndex.value + 1);
}
function prev() {
  goTo(activeIndex.value - 1 < 0 ? positions.value.length - 1 : activeIndex.value - 1);
}

function syncActiveIndexFromScroll() {
  const track = trackRef.value;
  if (!track) return;
  let closest = 0;
  let closestDistance = Infinity;
  positions.value.forEach((position, index) => {
    const distance = Math.abs(position.left - track.scrollLeft);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = index;
    }
  });
  activeIndex.value = closest;
}
function onScroll() {
  clearTimeout(scrollEndTimer);
  scrollEndTimer = setTimeout(syncActiveIndexFromScroll, 100);
}

function onKeydown(event) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    next();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    prev();
  } else if (event.key === "Home") {
    event.preventDefault();
    goTo(0);
  } else if (event.key === "End") {
    event.preventDefault();
    goTo(positions.value.length - 1);
  }
}

watch(
  () => props.items.length,
  () => {
    cardRefs.value = [];
    activeIndex.value = 0;
    nextTick(() => {
      refreshPositions();
      scrollToIndex(0, "instant");
    });
  },
);

onMounted(async () => {
  mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  updateReducedMotion();
  mediaQuery.addEventListener("change", updateReducedMotion);
  await nextTick();
  refreshPositions();
  resizeObserver = new ResizeObserver(refreshPositions);
  if (trackRef.value) resizeObserver.observe(trackRef.value);
});
onBeforeUnmount(() => {
  clearTimeout(scrollEndTimer);
  resizeObserver?.disconnect();
  mediaQuery?.removeEventListener("change", updateReducedMotion);
});
</script>

<template>
  <div class="testimonial-carousel">
    <div class="testimonial-carousel-viewport" :class="{ 'has-navigation': positions.length > 1 }">
      <button
        v-if="positions.length > 1"
        class="testimonial-nav prev"
        type="button"
        aria-label="Depoimento anterior"
        @click="prev"
      >
        <ChevronLeft :size="20" />
      </button>
      <div
        ref="trackRef"
        class="testimonial-track"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Depoimentos de clientes"
        tabindex="0"
        @scroll="onScroll"
        @keydown="onKeydown"
      >
        <div
          v-for="(item, index) in items"
          :key="item.id"
          :ref="(el) => setCardRef(el, index)"
          class="testimonial-slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${index + 1} de ${items.length}`"
        >
          <TestimonialCard
            :name="item.name"
            :content="item.content"
            :rating="item.rating"
            :avatar-url="item.avatarUrl"
            :avatar-alt="item.avatarAlt"
            :is-fallback="item.isFallback"
          />
        </div>
      </div>
      <button
        v-if="positions.length > 1"
        class="testimonial-nav next"
        type="button"
        aria-label="Próximo depoimento"
        @click="next"
      >
        <ChevronRight :size="20" />
      </button>
    </div>
    <div
      v-if="positions.length > 1"
      class="testimonial-dots"
      role="group"
      aria-label="Selecionar depoimento"
    >
      <button
        v-for="(position, index) in positions"
        :key="position.slideIndex"
        type="button"
        class="testimonial-dot"
        :class="{ active: index === activeIndex }"
        :aria-current="index === activeIndex ? 'true' : undefined"
        :aria-label="`Ir para grupo de depoimentos ${index + 1} de ${positions.length}`"
        @click="goTo(index)"
      ></button>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import WhatsAppIcon from "./WhatsAppIcon.vue";

defineEmits(["click"]);

// On wide screens the button sits in the page margin. Below this width it would
// share space with the content, so it steps aside while the visitor reads and
// wherever there are controls or another contact action.
const FREE_MARGIN_WIDTH = 1360;
const button = ref(null);
const hidden = ref(false);
let scroller;
let resizeObserver;
let frame = 0;
let lastTop = 0;
let readingDown = false;

function update() {
  frame = 0;
  if (!scroller || !button.value) return;
  const top = scroller.scrollTop;
  if (Math.abs(top - lastTop) > 6) {
    readingDown = top > lastTop;
    lastTop = top;
  }
  if (window.innerWidth >= FREE_MARGIN_WIDTH) {
    hidden.value = false;
    return;
  }
  const area = button.value.getBoundingClientRect();
  const busy = [
    ...scroller.querySelectorAll(
      "[data-float-hide], .course-card, .blog-card, .blog-article",
    ),
  ].some(
    (element) => {
      const rect = element.getBoundingClientRect();
      return (
        rect.height > 0 &&
        rect.top < area.bottom + 12 &&
        rect.bottom > area.top - 12 &&
        rect.right > area.left &&
        rect.left < area.right
      );
    },
  );
  hidden.value = busy || (readingDown && top > 0);
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

onMounted(() => {
  scroller = document.getElementById("public-scroll");
  scroller?.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(schedule);
    const content = document.getElementById("conteudo-principal");
    if (content) resizeObserver.observe(content);
  }
  update();
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  scroller?.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  resizeObserver?.disconnect();
});
</script>

<template>
  <button
    ref="button"
    class="whatsapp-float"
    :class="{ 'is-hidden': hidden }"
    data-analytics-kind="whatsapp"
    data-analytics-label="WhatsApp · Botão flutuante"
    type="button"
    aria-label="Tire suas dúvidas pelo WhatsApp"
    @click="$emit('click')"
  >
    <WhatsAppIcon :size="56" />
  </button>
</template>

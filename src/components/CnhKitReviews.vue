<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { ChevronLeft, ChevronRight, Quote } from "lucide-vue-next";

// Depoimentos de quem usou o kit. Os nomes aparecem abreviados e sem foto,
// a pedido das pessoas, para preservar a privacidade delas.
const reviews = [
  {
    name: "Júlia F.",
    text: "To tirando minha primeira cnh e não sabia nem por onde começar. O plano de 7 dias me ajudou a estudar um pouco depois do trabalho sem tentar ver tudo de uma vez.",
  },
  {
    name: "Matheus R.",
    text: "Recebi o acesso por email e abri os pdf tudo pelo celular. Já comecei pelas questões do primeiro bloco no mesmo dia.",
  },
  {
    name: "Camila A.",
    text: "O gabarito comentado foi o que mais me ajudou. Tinha umas pergunta que eu acertava no chute, aí na explicação eu entendia o motivo da resposta.",
  },
  {
    name: "Rafael N.",
    text: "Baixei os pdf pela plataforma e deixei salvo no celular. Gostei dos cartões pq dava pra revisar rapidinho no intervalo do almoço.",
  },
  {
    name: "Beatriz M.",
    text: "Eu sempre errava questão de quem passa primeiro no cruzamento. Anotei no caderno de erros e refiz elas no outro dia. Podia ter mais exercício desse tipo.",
  },
];

const track = ref(null);
const current = ref(0);
const atStart = ref(true);
const atEnd = ref(false);
const pageCount = ref(reviews.length);
let frame = 0;

function initials(name) {
  return name.replace(/\./g, "").split(" ").map((part) => part[0]).join("");
}

// Posição de cada card dentro da faixa, a partir do primeiro.
function positions() {
  const items = track.value ? [...track.value.children] : [];
  return items.map((item) => item.offsetLeft - items[0].offsetLeft);
}

function updateState() {
  frame = 0;
  const element = track.value;
  if (!element) return;
  const stops = positions();
  const maxScroll = element.scrollWidth - element.clientWidth;
  // Quantas posições diferentes a faixa tem: com 3 cards visíveis, só 3 das 5.
  const reachable = stops.filter((stop) => stop < maxScroll - 4).length + 1;
  pageCount.value = Math.min(stops.length, Math.max(1, reachable));
  const left = element.scrollLeft;
  let nearest = 0;
  stops.forEach((stop, index) => {
    if (Math.abs(stop - left) < Math.abs(stops[nearest] - left)) nearest = index;
  });
  atStart.value = left <= 4;
  atEnd.value = left >= maxScroll - 4;
  current.value = atEnd.value ? pageCount.value - 1 : Math.min(nearest, pageCount.value - 1);
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateState);
}

function goTo(index) {
  const stops = positions();
  if (!stops.length) return;
  const maxScroll = track.value.scrollWidth - track.value.clientWidth;
  const target = Math.min(stops[Math.max(0, Math.min(index, stops.length - 1))], maxScroll);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.value.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
}

function step(direction) {
  goTo(current.value + direction);
}

onMounted(() => {
  updateState();
  window.addEventListener("resize", scheduleUpdate, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", scheduleUpdate);
  cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="reviews" aria-roledescription="carrossel" aria-label="Depoimentos">
    <ul ref="track" class="reviews-track" @scroll.passive="scheduleUpdate">
      <li
        v-for="(review, index) in reviews"
        :key="review.name"
        class="review"
        aria-roledescription="slide"
        :aria-label="`${index + 1} de ${reviews.length}`"
      >
        <Quote class="review-mark" :size="28" aria-hidden="true" />
        <blockquote>
          <p>{{ review.text }}</p>
        </blockquote>
        <footer>
          <span class="review-avatar" :data-tone="index % 5" aria-hidden="true">{{ initials(review.name) }}</span>
          <span>
            <strong>{{ review.name }}</strong>
            <small>Estudou com o kit</small>
          </span>
        </footer>
      </li>
    </ul>

    <div class="reviews-controls">
      <button type="button" class="reviews-arrow" aria-label="Depoimento anterior" :disabled="atStart" @click="step(-1)">
        <ChevronLeft :size="22" aria-hidden="true" />
      </button>
      <div class="reviews-dots">
        <button
          v-for="index in pageCount"
          :key="index"
          type="button"
          :aria-label="`Ir para a posição ${index} de ${pageCount}`"
          :aria-current="current === index - 1 ? 'true' : undefined"
          @click="goTo(index - 1)"
        ></button>
      </div>
      <button type="button" class="reviews-arrow" aria-label="Próximo depoimento" :disabled="atEnd" @click="step(1)">
        <ChevronRight :size="22" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.reviews-arrow {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--cnh-line);
  border-radius: 50%;
  background: var(--cnh-panel);
  color: var(--cnh-text);
  cursor: pointer;
}
.reviews-arrow:hover:not(:disabled) { border-color: var(--cnh-accent); color: var(--cnh-accent); }
.reviews-arrow:disabled { opacity: .35; cursor: default; }
.reviews-arrow:focus-visible, .reviews-dots button:focus-visible { outline: 2px solid var(--cnh-accent); outline-offset: 3px; }
.reviews-controls { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 16px; }

.reviews-track {
  display: grid;
  grid-auto-columns: calc((100% - 32px) / 3);
  grid-auto-flow: column;
  gap: 16px;
  margin: 0;
  padding: 4px 2px 8px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  position: relative;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  list-style: none;
}
.reviews-track::-webkit-scrollbar { display: none; }

.review {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px 22px 20px;
  border: 1px solid var(--cnh-line);
  border-top: 3px solid var(--cnh-accent);
  border-radius: 16px;
  background: linear-gradient(160deg, #142a42, #0c1828);
  scroll-snap-align: start;
}
.review-mark { color: var(--cnh-accent); opacity: .85; }
.review blockquote { flex: 1; margin: 0; }
.review blockquote p { margin: 0; color: var(--cnh-text); font-size: 1rem; line-height: 1.6; }
.review footer { display: flex; align-items: center; gap: 12px; padding-top: 14px; border-top: 1px solid var(--cnh-line); }
.review footer strong { display: block; }
.review footer small { color: var(--cnh-muted); font-size: .85rem; }

.review-avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-weight: 800;
  letter-spacing: .02em;
}
.review-avatar[data-tone="0"] { background: #ffc72c; color: #102238; }
.review-avatar[data-tone="1"] { background: #136ab7; color: #fff; }
.review-avatar[data-tone="2"] { background: #8fe3c4; color: #0e3459; }
.review-avatar[data-tone="3"] { background: #fc9b95; color: #102238; }
.review-avatar[data-tone="4"] { background: #dbe7f5; color: #0e3459; }

.reviews-dots { display: flex; justify-content: center; gap: 2px; }
.reviews-dots button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.reviews-dots button::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: #3b5170; }
.reviews-dots button[aria-current="true"]::before { width: 22px; border-radius: 99px; background: var(--cnh-accent); }

@media (max-width: 900px) {
  .reviews-track { grid-auto-columns: calc((100% - 16px) / 2); }
}
@media (max-width: 650px) {
  .reviews-track { grid-auto-columns: 86%; gap: 12px; }
  .review { padding: 20px 18px 18px; }
}
@media (prefers-reduced-motion: no-preference) {
  .reviews-dots button::before { transition: width .25s ease, background .25s ease; }
}
</style>

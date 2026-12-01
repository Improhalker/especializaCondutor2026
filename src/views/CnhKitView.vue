<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { RouterLink } from "vue-router";
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  CircleAlert,
  HeartPulse,
  Leaf,
  LockKeyhole,
  Monitor,
  PenLine,
  RotateCcw,
  Scale,
  ShieldCheck,
  Signpost,
  Smartphone,
  Wrench,
  X,
} from "lucide-vue-next";
import CnhVslPlayer from "../components/CnhVslPlayer.vue";
import CnhKitCta from "../components/CnhKitCta.vue";
import TestimonialCard from "../components/testimonials/TestimonialCard.vue";
import { getTestimonials } from "../services/api";
import coverMain from "../assets/cnh-kit-pdf-1.webp";
import coverExtras from "../assets/cnh-kit-pdf-2.webp";
import coverCards from "../assets/cnh-kit-pdf-3.webp";
import coverErrors from "../assets/cnh-kit-pdf-4.webp";
import coverChecklist from "../assets/cnh-kit-pdf-5.webp";
import pageQuestions from "../assets/cnh-kit-dentro-questoes.webp";
import pageScenarios from "../assets/cnh-kit-dentro-cenarios.webp";
import pageCards from "../assets/cnh-kit-dentro-cartoes.webp";
import pageErrors from "../assets/cnh-kit-dentro-erros.webp";
import pageChecklist from "../assets/cnh-kit-dentro-checklist.webp";
import pagePlan from "../assets/cnh-kit-dentro-plano.webp";
import { cnhKitOffer } from "../config/cnhKit";

const highlights = [
  { value: "105", label: "questões comentadas" },
  { value: "5", label: "PDFs para celular ou impressão" },
  { value: "24", label: "cartões de revisão" },
  { value: "7", label: "dias de plano de estudo" },
];

const pdfs = [
  {
    title: "Kit Aprovação Teórica",
    pages: "31 páginas",
    lead: "O caderno principal. É por ele que você começa.",
    items: [
      "60 questões em três blocos de 20, com folha de respostas",
      "Gabarito comentado que explica a regra por trás de cada resposta",
      "Guia com 14 placas e 20 pontos de atenção que costumam confundir",
    ],
    cover: coverMain,
    page: pageQuestions,
    pageAlt: "Página do Bloco de treino 1, com questões de legislação e sinalização",
  },
  {
    title: "Caderno de Questões Extras",
    pages: "20 páginas",
    lead: "Situações do dia a dia para treinar a decisão, e não só decorar.",
    example: "O sinal está verde, mas a fila ocupa toda a saída do cruzamento. Qual é a ação correta?",
    items: [
      "45 questões em três práticas de 15",
      "Cruzamentos, ultrapassagem, chuva, socorro e outras situações",
      "Gabarito comentado com a referência da regra",
    ],
    cover: coverExtras,
    page: pageScenarios,
    pageAlt: "Página da Prática extra 1, com questões sobre situações de trânsito",
  },
  {
    title: "Cartões de Revisão",
    pages: "10 páginas",
    lead: "Perguntas curtas para responder de memória. A resposta fica na página seguinte.",
    items: [
      "24 cartões em seis temas",
      "Revisões rápidas, no celular ou impressos",
      "Cada resposta indica onde conferir a regra",
    ],
    cover: coverCards,
    page: pageCards,
    pageAlt: "Página com os cartões de revisão 1 a 6",
  },
  {
    title: "Caderno de Erros",
    pages: "7 páginas",
    lead: "Cada erro vira uma regra escrita com as suas palavras.",
    items: [
      "Placar para acompanhar seus acertos a cada bloco",
      "12 fichas de correção: o que confundiu, qual é a regra e onde consultar",
      "Revisão espaçada depois de 1, 3 e 7 dias",
    ],
    cover: coverErrors,
    page: pageErrors,
    pageAlt: "Página com as fichas de correção do Caderno de Erros",
  },
  {
    title: "Checklist da Prova",
    pages: "1 página",
    lead: "Para chegar ao dia do exame sem esquecer nada.",
    items: [
      "O que conferir na véspera",
      "O que observar antes de começar e enquanto responde",
      "A regra nacional da prova: 30 questões e mínimo de 20 acertos",
    ],
    cover: coverChecklist,
    page: pageChecklist,
    pageAlt: "Checklist para o dia da prova, com itens para a véspera e para o exame",
  },
];

const webPages = [
  { title: "Treino com correção", text: "Responda os blocos dos PDFs 01 e 02 e veja o resultado na hora." },
  { title: "Vocabulário", text: "Termos como bordo da pista, faixa de trânsito e ponto cego, explicados." },
  { title: "Biblioteca", text: "Todos os cadernos organizados em um só lugar." },
];

const steps = [
  { icon: PenLine, title: "Treine", text: "Resolva um bloco sem consultar e marque as respostas que deu no chute." },
  { icon: BookOpenCheck, title: "Entenda", text: "Confira o gabarito comentado. Ele explica a regra, e não só a letra certa." },
  { icon: RotateCcw, title: "Revise", text: "Anote o erro no caderno, use os cartões e refaça depois de 1, 3 e 7 dias." },
];

const topics = [
  { icon: Scale, label: "Legislação" },
  { icon: Signpost, label: "Sinalização" },
  { icon: ShieldCheck, label: "Direção defensiva" },
  { icon: HeartPulse, label: "Primeiros socorros" },
  { icon: Leaf, label: "Meio ambiente e cidadania" },
  { icon: Wrench, label: "Mecânica básica" },
];

const forWho = [
  "Vai fazer a prova teórica da primeira habilitação",
  "Se confunde com placas parecidas ou fica entre duas alternativas",
  "Quer estudar com um roteiro, e não com questões soltas",
  "Já fez a prova e quer entender onde errou",
];

const notFor = [
  "Não é material oficial do Detran nem substitui as orientações do seu estado.",
  "Não garante aprovação. O kit organiza o seu treino, e o resultado vem da sua prática.",
];

const answers = [
  "Dê a preferência",
  "Parada obrigatória",
  "Proibido estacionar",
  "Sentido proibido",
];
const correctAnswer = "Parada obrigatória";
const selectedAnswer = ref("");
const testimonials = ref([]);

// Barra fixa de compra: aparece depois que o botão do topo sai da tela e some
// quando outro botão de compra já está visível, para não repetir o CTA.
const heroActions = ref(null);
const buyBox = ref(null);
const lastBox = ref(null);
const ctaState = reactive({ heroPassed: false, buyVisible: false, lastVisible: false });
const showSticky = computed(() => Boolean(cnhKitOffer.checkoutUrl) && ctaState.heroPassed && !ctaState.buyVisible && !ctaState.lastVisible);
let frame = 0;

function isOnScreen(element) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

function updateCtaState() {
  frame = 0;
  // O botão do topo conta como "passado" só quando já saiu por cima da tela.
  ctaState.heroPassed = Boolean(heroActions.value) && heroActions.value.getBoundingClientRect().bottom < 0;
  ctaState.buyVisible = isOnScreen(buyBox.value);
  ctaState.lastVisible = isOnScreen(lastBox.value);
}

function scheduleCtaUpdate() {
  if (!frame) frame = requestAnimationFrame(updateCtaState);
}

onMounted(() => {
  updateCtaState();
  window.addEventListener("scroll", scheduleCtaUpdate, { passive: true });
  window.addEventListener("resize", scheduleCtaUpdate, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", scheduleCtaUpdate);
  window.removeEventListener("resize", scheduleCtaUpdate);
  cancelAnimationFrame(frame);
});

onMounted(async () => {
  try {
    testimonials.value = (await getTestimonials()).slice(0, 3);
  } catch {
    // A oferta funciona mesmo quando os depoimentos estão indisponíveis.
    testimonials.value = [];
  }
});

const questions = [
  {
    question: "Para quem é o kit?",
    answer: "Para quem está tirando a primeira habilitação e quer praticar para a prova teórica, inclusive quem já fez a prova e está se preparando para tentar de novo.",
  },
  {
    question: "Posso estudar pelo celular?",
    answer: "Sim. Os cinco PDFs abrem no celular, no tablet ou no computador, e também podem ser impressos. O guia Comece aqui, que vem no ZIP, traz o link para o treino com correção no navegador.",
  },
  {
    question: "Quais assuntos aparecem nos simulados?",
    answer: "Os exercícios abordam legislação de trânsito, sinalização, direção defensiva, primeiros socorros, meio ambiente, cidadania e mecânica básica.",
  },
  {
    question: "Preciso seguir o plano de 7 dias à risca?",
    answer: "Você pode adaptar o roteiro ao tempo que tem. A ideia é alternar prática e revisão, começando pelos assuntos em que você mais erra.",
  },
];
</script>

<template>
  <div class="cnh-landing">
    <a class="cnh-skip" href="#conteudo-principal">Pular para o conteúdo</a>
    <main id="conteudo-principal" tabindex="-1">
      <section class="cnh-hero cnh-wrap" aria-labelledby="cnh-title">

        <div class="kit-lead">
          <h1 id="cnh-title">Vai fazer a prova teórica do Detran <strong>pela primeira vez?</strong></h1>
          <p class="cnh-intro">
            Aprenda a reconhecer placas e a resolver situações de trânsito com 105 questões comentadas e um plano de sete dias para estudar para a primeira CNH.
          </p>
        </div>
        <CnhVslPlayer />
        <p class="watch-note">↑ Assista ao vídeo acima para entender como funciona</p>
        <div ref="heroActions" class="cnh-hero-actions">
          <CnhKitCta />
          <template v-if="cnhKitOffer.checkoutUrl">
            <p v-if="cnhKitOffer.price" class="cnh-price">{{ cnhKitOffer.price }}</p>
            <p class="cnh-format"><LockKeyhole :size="15" aria-hidden="true" /> Pagamento pela Eduzz</p>
            <RouterLink class="cnh-more" :to="{ hash: '#kit' }">Ver o que vem no kit</RouterLink>
          </template>
          <span class="cnh-format"><Smartphone :size="17" aria-hidden="true" /> Estude pelo celular ou imprima</span>
        </div>
      </section>

      <section id="kit" class="cnh-section cnh-wrap kit-inside" aria-labelledby="cnh-kit-title">
        <header class="kit-head">
          <p class="kit-label">Por dentro do kit</p>
          <h2 id="cnh-kit-title">Tudo o que você recebe para estudar com método</h2>
          <p>São cinco PDFs que se completam: você treina, entende o porquê de cada resposta, anota o que errou e revisa antes da prova. As imagens abaixo são páginas reais de cada caderno.</p>
        </header>

        <ul class="kit-stats" aria-label="O kit em números">
          <li v-for="item in highlights" :key="item.label">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </li>
        </ul>

        <ol class="kit-books">
          <li v-for="(pdf, index) in pdfs" :key="pdf.title" class="kit-book">
            <figure class="kit-shot">
              <img class="kit-page" :src="pdf.page" :alt="pdf.pageAlt" width="720" height="654" loading="lazy" />
              <img class="kit-cover" :src="pdf.cover" alt="" width="240" height="339" loading="lazy" />
            </figure>
            <div class="kit-book-text">
              <p class="kit-book-meta"><span>PDF {{ index + 1 }}</span> {{ pdf.pages }}</p>
              <h3>{{ pdf.title }}</h3>
              <p class="kit-book-lead">{{ pdf.lead }}</p>
              <p v-if="pdf.example" class="kit-book-example">“{{ pdf.example }}”</p>
              <ul>
                <li v-for="item in pdf.items" :key="item"><Check :size="18" aria-hidden="true" /> {{ item }}</li>
              </ul>
            </div>
          </li>
        </ol>

        <div class="kit-web">
          <div class="kit-web-intro">
            <Monitor :size="26" aria-hidden="true" />
            <div>
              <h3>E mais três páginas para estudar no navegador</h3>
              <p>O guia Comece aqui, que vem no ZIP, abre essas páginas no site da Especializa Condutor.</p>
            </div>
          </div>
          <ul>
            <li v-for="item in webPages" :key="item.title"><strong>{{ item.title }}</strong> {{ item.text }}</li>
          </ul>
        </div>

        <div ref="buyBox" class="cnh-purchase kit-buy">
          <p class="kit-edition">Edição atual: 105 questões, 15 a mais do que as 90 apresentadas no vídeo.</p>
          <p v-if="cnhKitOffer.price" class="cnh-price">{{ cnhKitOffer.price }}</p>
          <CnhKitCta />
          <p v-if="cnhKitOffer.checkoutUrl" class="cnh-format"><LockKeyhole :size="15" aria-hidden="true" /> Pagamento pela Eduzz. O kit chega no seu e-mail depois da confirmação.</p>
        </div>
      </section>

      <section class="cnh-section cnh-wrap kit-method" aria-labelledby="kit-method-title">
        <div class="kit-method-text">
          <p class="kit-label">Como você vai estudar</p>
          <h2 id="kit-method-title">Um roteiro de sete dias, no seu ritmo</h2>
          <p>O plano já vem montado. Se você tiver menos tempo, adapte as sessões à sua rotina. O que importa é repetir o ciclo:</p>
          <ol class="kit-steps">
            <li v-for="(step, index) in steps" :key="step.title">
              <span class="kit-step-icon"><component :is="step.icon" :size="20" aria-hidden="true" /></span>
              <div>
                <h3>{{ index + 1 }}. {{ step.title }}</h3>
                <p>{{ step.text }}</p>
              </div>
            </li>
          </ol>
        </div>
        <figure class="kit-shot kit-shot-plan">
          <img class="kit-page" :src="pagePlan" alt="Página Seu plano de 7 dias, com uma tarefa para cada dia" width="720" height="654" loading="lazy" />
        </figure>
      </section>

      <section class="cnh-section cnh-wrap cnh-preview" aria-labelledby="cnh-preview-title">
        <div class="cnh-preview-intro">
          <h2 id="cnh-preview-title">Você reconhece esta placa?</h2>
          <p>Responda a uma questão do kit e veja como funciona o gabarito comentado.</p>
        </div>
        <div class="cnh-question">
          <fieldset>
            <legend>O que indica a placa vermelha, de oito lados, com a palavra PARE?</legend>
            <label
              v-for="(answer, index) in answers"
              :key="answer"
              class="cnh-answer"
              :class="{
                'is-correct': selectedAnswer && answer === correctAnswer,
                'is-incorrect': selectedAnswer === answer && answer !== correctAnswer,
              }"
            >
              <input v-model="selectedAnswer" type="radio" name="questao-exemplo" :value="answer" />
              <span class="cnh-answer-letter" aria-hidden="true">{{ 'ABCD'[index] }}</span>
              <span>{{ answer }}</span>
              <Check v-if="selectedAnswer && answer === correctAnswer" :size="19" aria-hidden="true" />
              <X v-else-if="selectedAnswer === answer" :size="19" aria-hidden="true" />
            </label>
          </fieldset>
          <div class="cnh-feedback" aria-live="polite" aria-atomic="true">
            <p v-if="selectedAnswer">
              <strong>{{ selectedAnswer === correctAnswer ? 'Você acertou!' : 'A resposta é parada obrigatória.' }}</strong>
              O formato de oito lados ajuda a reconhecer essa placa mesmo de longe.
            </p>
          </div>
          <div v-if="selectedAnswer" class="kit-inline-cta">
            <p>Essa é 1 das 105 questões comentadas do kit.</p>
            <CnhKitCta />
          </div>
        </div>
      </section>

      <section class="cnh-section cnh-wrap kit-fit" aria-labelledby="kit-topics-title">
        <div class="kit-topics">
          <p class="kit-label">Assuntos</p>
          <h2 id="kit-topics-title">O que você vai praticar</h2>
          <p>As questões cobrem os mesmos temas da prova teórica da primeira habilitação.</p>
          <ul>
            <li v-for="topic in topics" :key="topic.label"><component :is="topic.icon" :size="19" aria-hidden="true" /> {{ topic.label }}</li>
          </ul>
        </div>
        <div class="kit-audience">
          <h3>O kit é para você se:</h3>
          <ul class="kit-yes">
            <li v-for="item in forWho" :key="item"><Check :size="18" aria-hidden="true" /> {{ item }}</li>
          </ul>
          <h3>Para ser transparente:</h3>
          <ul class="kit-no">
            <li v-for="item in notFor" :key="item"><CircleAlert :size="18" aria-hidden="true" /> {{ item }}</li>
          </ul>
        </div>
      </section>

      <section v-if="testimonials.length" class="cnh-section cnh-wrap kit-reviews" aria-labelledby="kit-reviews">
        <p class="kit-label">Depoimentos</p>
        <h2 id="kit-reviews">Quem já estudou com a Especializa</h2>
        <p>Alunos dos cursos de especialização contam como foi a experiência com a escola.</p>
        <div class="kit-review-grid">
          <TestimonialCard v-for="item in testimonials" :key="item.id" :name="item.name" :content="item.content" :rating="item.rating" :avatar-url="item.avatar?.url" :avatar-alt="item.avatar?.alt_text" />
        </div>
      </section>

      <section class="cnh-section cnh-wrap cnh-faq" aria-labelledby="cnh-faq-title">
        <h2 id="cnh-faq-title">Dúvidas antes de começar</h2>
        <details v-for="item in questions" :key="item.question">
          <summary>{{ item.question }} <ChevronDown :size="21" aria-hidden="true" /></summary>
          <p>{{ item.answer }}</p>
        </details>
      </section>
      <section ref="lastBox" class="cnh-section cnh-wrap kit-last">
        <h2>Comece pelo primeiro simulado</h2>
        <p>Separe uma folha para as respostas. Ao terminar o bloco, use o gabarito para escolher o que revisar amanhã.</p>
        <CnhKitCta />
      </section>
    </main>

    <aside class="kit-sticky" :class="{ 'is-visible': showSticky }" aria-label="Comprar o Kit Aprovação Teórica" :aria-hidden="!showSticky" :inert="!showSticky">
      <div class="cnh-wrap kit-sticky-inner">
        <p class="kit-sticky-info">
          <strong>Kit Aprovação Teórica</strong>
          <span>{{ cnhKitOffer.price }}<span class="kit-sticky-extra"> · 105 questões comentadas</span></span>
        </p>
        <CnhKitCta label="Quero o kit" />
      </div>
    </aside>

    <footer class="cnh-footer">
      <div class="cnh-wrap cnh-footer-inner">
        <div>
          <RouterLink to="/" aria-label="Especializa Condutor — início">
            <img src="/brand/especializa-condutor.png" alt="Especializa Condutor" width="961" height="259" loading="lazy" />
          </RouterLink>

        </div>
        <nav aria-label="Informações legais">
          <RouterLink to="/politica-de-privacidade">Política de Privacidade</RouterLink>
          <RouterLink to="/termos-de-uso">Termos de Uso</RouterLink>
        </nav>
      </div>
    </footer>
  </div>
</template>

<style scoped src="../styles/cnh-kit.css"></style>

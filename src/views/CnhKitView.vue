<script setup>
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import {
  Check,
  ChevronDown,
  FileText,
  LockKeyhole,
  Smartphone,
  X,
} from "lucide-vue-next";
import CnhVslPlayer from "../components/CnhVslPlayer.vue";
import CnhPurchasePreview from "../components/CnhPurchasePreview.vue";
import CnhKitCta from "../components/CnhKitCta.vue";
import TestimonialCard from "../components/testimonials/TestimonialCard.vue";
import { getTestimonials } from "../services/api";
import coverMain from "../assets/cnh-kit-pdf-1.webp";
import coverExtras from "../assets/cnh-kit-pdf-2.webp";
import coverCards from "../assets/cnh-kit-pdf-3.webp";
import coverErrors from "../assets/cnh-kit-pdf-4.webp";
import coverChecklist from "../assets/cnh-kit-pdf-5.webp";
import { cnhKitOffer } from "../config/cnhKit";

const pdfs = [
  {
    title: "Kit Aprovação Teórica",
    description: "60 questões em três blocos de 20 com gabarito comentado, plano de 7 dias, guia com 14 referências de sinalização e 20 pontos de atenção.",
    cover: coverMain,
  },
  {
    title: "Caderno de Questões Extras",
    description: "45 questões sobre situações de trânsito, em três práticas de 15, com folhas de resposta e gabarito comentado.",
    cover: coverExtras,
  },
  {
    title: "Cartões de Revisão",
    description: "24 cartões de pergunta e resposta, em seis temas, para tentar responder de memória.",
    cover: coverCards,
  },
  {
    title: "Caderno de Erros",
    description: "Placar de prática, 12 fichas de correção e uma folha de revisão espaçada.",
    cover: coverErrors,
  },
  {
    title: "Checklist da Prova",
    description: "Uma página para conferir na véspera, antes de começar e enquanto responde.",
    cover: coverChecklist,
  },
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
    answer: "Sim. Extraia o ZIP e abra os cinco PDFs no celular, tablet ou computador. Para usar o treino interativo, mantenha a pasta reunida e abra Comece-aqui.html em um navegador com JavaScript. Os PDFs também podem ser impressos.",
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
        <div class="cnh-hero-actions">
          <CnhKitCta />
          <template v-if="cnhKitOffer.checkoutUrl">
            <p v-if="cnhKitOffer.price" class="cnh-price">{{ cnhKitOffer.price }}</p>
            <p class="cnh-format"><LockKeyhole :size="15" aria-hidden="true" /> Pagamento pela Kiwify</p>
            <RouterLink class="cnh-more" :to="{ hash: '#kit' }">Ver o que vem no kit</RouterLink>
          </template>
          <span class="cnh-format"><Smartphone :size="17" aria-hidden="true" /> Estude pelo celular ou imprima</span>
        </div>
      </section>

      <section id="kit" class="cnh-section cnh-wrap" aria-labelledby="cnh-kit-title">
        <div class="cnh-offer">
          <h2 id="cnh-kit-title">O que vou aprender?</h2>
          <p>Você vai praticar como identificar uma placa de parada obrigatória, interpretar regras de preferência e reconhecer situações de risco. Os exercícios também abordam primeiros socorros, meio ambiente, cidadania e mecânica básica.</p>
          <h3>Para quem é esse conteúdo?</h3>
          <p>Para quem está tirando a primeira CNH e ainda se confunde com as placas ou fica em dúvida entre duas alternativas. O gabarito explica a resposta para você entender o erro e saber o que revisar.</p>
          <h3>Como começo a estudar?</h3>
          <p>Extraia o arquivo ZIP do kit e abra Comece-aqui.html no navegador. Comece pelo primeiro bloco de 20 questões, confira suas respostas no gabarito e anote suas dúvidas no Caderno de Erros. Depois, use os cartões para revisar antes do próximo bloco.</p>
          <h3>O que vem no kit?</h3>
          <p class="kit-edition">A edição atual traz mais 15 questões além das 90 apresentadas no vídeo.</p>
          <p class="cnh-offer-lead">
            <FileText :size="18" aria-hidden="true" /> 5 PDFs, com 105 questões comentadas ao todo
          </p>
          <ol class="cnh-pdfs">
            <li v-for="(pdf, index) in pdfs" :key="pdf.title">
              <img :src="pdf.cover" alt="" width="240" height="339" loading="lazy" />
              <div>
                <span class="cnh-pdf-number">PDF {{ index + 1 }}</span>
                <h3>{{ pdf.title }}</h3>
                <p>{{ pdf.description }}</p>
              </div>
            </li>
          </ol>
          <p class="cnh-extras">
            <Check :size="18" aria-hidden="true" />
            O arquivo ZIP também traz três páginas para estudar no navegador: biblioteca, treino com correção e vocabulário.
          </p>
          <div class="cnh-purchase">
            <p v-if="cnhKitOffer.price" class="cnh-price">{{ cnhKitOffer.price }}</p>
            <CnhKitCta />
            <template v-if="cnhKitOffer.checkoutUrl">
              <p class="cnh-format"><LockKeyhole :size="15" aria-hidden="true" /> Pagamento pela Kiwify</p>
            </template>
          </div>
        </div>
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
      <section class="cnh-section cnh-wrap kit-last">
        <h2>Comece pelo primeiro simulado</h2>
        <p>Separe uma folha para as respostas. Ao terminar o bloco, use o gabarito para escolher o que revisar amanhã.</p>
        <CnhKitCta />
      </section>
    </main>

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
    <CnhPurchasePreview />
  </div>
</template>

<style scoped src="../styles/cnh-kit.css"></style>

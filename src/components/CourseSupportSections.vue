<script setup>
import { whatsappUrl } from "../services/api";
import TestimonialsSection from "./testimonials/TestimonialsSection.vue";
import ProcessJourney from "./ProcessJourney.vue";
import WhatsAppIcon from "./WhatsAppIcon.vue";
import SkeletonTestimonials from "./loading/SkeletonTestimonials.vue";
import SkeletonFaqList from "./loading/SkeletonFaqList.vue";

defineProps({
  testimonials: { type: Array, default: () => [] },
  faqs: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" },
});
defineEmits(["retry"]);
</script>

<template>
  <section id="como-funciona" class="section container process">
    <div class="section-heading">
      <h2>Como funciona</h2>
      <p>Três passos entre escolher o curso e começar a estudar.</p>
    </div>
    <ProcessJourney />
  </section>

  <div v-if="error" class="container feedback" role="alert">
    <p>Não foi possível carregar os depoimentos e as perguntas frequentes.</p>
    <button class="button" type="button" @click="$emit('retry')">
      Tentar novamente
    </button>
  </div>
  <SkeletonTestimonials v-if="loading" />
  <TestimonialsSection v-else-if="!error" :testimonials="testimonials" />

  <section
    v-if="loading || (!error && faqs.length)"
    class="section container faq"
    :aria-busy="loading"
    data-float-hide
  >
    <div class="section-heading">
      <h2>Perguntas frequentes</h2>
    </div>
    <template v-if="loading">
      <span class="sr-only" role="status">Carregando perguntas frequentes</span>
      <SkeletonFaqList :count="6" />
    </template>
    <template v-else>
      <details v-for="faq in faqs" :key="faq.id ?? faq.question">
        <summary>{{ faq.question }} <span aria-hidden="true">+</span></summary>
        <p>{{ faq.answer }}</p>
      </details>
    </template>
  </section>

  <slot />

  <section class="cta-band" data-float-hide>
    <div class="container cta-inner">
      <h2>Ainda em dúvida sobre o curso certo?</h2>
      <a
        class="button button-white"
        data-analytics-kind="whatsapp"
        data-analytics-label="WhatsApp · Faixa de atendimento"
        :href="whatsappUrl('Olá! Gostaria de saber mais sobre os cursos da Especializa Condutor.')"
      >
        <WhatsAppIcon /> Perguntar no WhatsApp
      </a>
    </div>
  </section>
</template>

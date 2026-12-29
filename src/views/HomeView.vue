<script setup>
import { computed, onMounted, onBeforeUnmount, nextTick, ref } from "vue";
import { getHome, whatsappUrl } from "../services/api";
import { courseLabel } from "../services/modalities";
import CourseCard from "../components/CourseCard.vue";
import CourseSupportSections from "../components/CourseSupportSections.vue";
import BlogHighlights from "../components/blog/BlogHighlights.vue";
import HeroSection from "../components/HeroSection.vue";
import ModalityGuide from "../components/ModalityGuide.vue";
import WhatsAppIcon from "../components/WhatsAppIcon.vue";
import PublicErrorState from "../components/PublicErrorState.vue";
import SkeletonBase from "../components/loading/SkeletonBase.vue";
import SkeletonCourseGrid from "../components/loading/SkeletonCourseGrid.vue";
import SkeletonTestimonials from "../components/loading/SkeletonTestimonials.vue";
import SkeletonFaqList from "../components/loading/SkeletonFaqList.vue";
import { setPageSeo } from "../services/seo";
import { useRoute } from "vue-router";
const route = useRoute();
const data = ref(null);
const error = ref("");
let active = true;
onBeforeUnmount(() => {
  active = false;
});
async function load() {
  error.value = "";
  try {
    const result = await getHome();
    if (!active) return;
    data.value = result;
    setPageSeo("home");
    await nextTick();
    if (active && route.hash)
      document.getElementById(route.hash.slice(1))?.scrollIntoView();
  } catch (e) {
    if (!active) return;
    error.value = e.message;
    setPageSeo("error");
  }
}
onMounted(load);

// The most searched courses come first; the order from the panel fills the rest.
const heroPriority = [/mopp|perigosos/i, /escolar/i, /coletivo|passageiros/i];
const heroCourses = computed(() => {
  const courses = data.value?.featured_courses || [];
  const preferred = heroPriority
    .map((pattern) => courses.find((course) => pattern.test(course.slug)))
    .filter(Boolean);
  return [...new Set([...preferred, ...courses])].slice(0, 3);
});
function talkAbout(course = "") {
  const suffix = course
    ? ` o curso ${course}`
    : " os cursos da Especializa Condutor";
  window.location.assign(
    whatsappUrl(`Olá! Gostaria de saber mais sobre${suffix}.`),
  );
}
</script>
<template>
  <HeroSection class="hero motion-hero" :appearance="data?.hero" data-float-hide>
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow light">Cursos para motoristas</p>
        <h1>
          Especialize sua rota.
          <strong>Conduza novas oportunidades.</strong>
        </h1>
        <p class="hero-description">
          Estude online e conte com nossa equipe para escolher o curso e fazer a
          matrícula.
        </p>
        <div class="hero-actions">
          <RouterLink class="button button-white" to="/cursos"
            >Ver cursos</RouterLink
          ><button
            class="button button-outline"
            type="button"
            @click="talkAbout()"
            data-analytics-kind="whatsapp"
            data-analytics-label="WhatsApp · Hero da Home"
          >
            <WhatsAppIcon /> Falar com um consultor
          </button>
        </div>
        <nav
          v-if="!error"
          class="hero-courses"
          aria-label="Cursos mais procurados"
          :aria-busy="!data"
        >
          <template v-if="data">
            <RouterLink
              v-for="course in heroCourses"
              :key="course.id"
              :to="`/cursos/${encodeURIComponent(course.slug)}`"
              data-analytics-kind="navigation"
              :data-analytics-label="`Hero da Home · ${courseLabel(course)}`"
              >{{ courseLabel(course) }}</RouterLink
            >
          </template>
        </nav>
      </div>
    </div>
  </HeroSection>
  <section class="trust-strip" aria-label="Sobre os cursos">
    <ul class="container trust-items">
      <li>Conteúdo online</li>
      <li>Parceria comercial com a IBAC Brasil</li>
      <li>Orientação até a matrícula</li>
    </ul>
  </section>
  <template v-if="!data && !error">
    <section class="section container">
      <div class="section-heading split" aria-hidden="true">
        <div>
          <SkeletonBase variant="text" width="70%" height="34px" />
        </div>
      </div>
      <SkeletonCourseGrid :count="6" />
    </section>
    <SkeletonTestimonials />
    <section class="section container faq" aria-hidden="true">
      <div class="section-heading" style="text-align: center">
        <SkeletonBase variant="text" width="160px" height="12px" style="margin: 0 auto 15px" />
        <SkeletonBase variant="text" width="320px" height="30px" style="margin: 0 auto" />
      </div>
      <SkeletonFaqList :count="3" />
    </section>
  </template>
  <div v-else-if="error" class="container">
    <PublicErrorState @retry="load" />
  </div>
  <div v-else-if="data" class="content-fade-in">
    <section class="section container home-courses">
      <div class="section-heading split">
        <h2>Qual curso você procura?</h2>
        <RouterLink class="text-link all-courses" to="/cursos"
          >Ver todos os cursos
          <span class="link-arrow" aria-hidden="true">→</span></RouterLink
        >
      </div>
      <div class="course-grid">
        <CourseCard
          v-for="(course, index) in data.featured_courses"
          :key="course.id"
          :course="course"
          v-reveal="{ delay: (index % 3) * 60 }"
        />
      </div>
      <ModalityGuide />
    </section>
    <CourseSupportSections
      :testimonials="data.testimonials"
      :faqs="data.faqs"
    >
      <BlogHighlights title="Do blog" source="Home" />
    </CourseSupportSections>
  </div>
</template>

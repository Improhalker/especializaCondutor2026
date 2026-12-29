<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getCourses, getHome } from "../services/api";
import CourseCard from "../components/CourseCard.vue";
import CourseSupportSections from "../components/CourseSupportSections.vue";
import HeroSection from "../components/HeroSection.vue";
import ModalityGuide from "../components/ModalityGuide.vue";
import PublicErrorState from "../components/PublicErrorState.vue";
import SkeletonCourseGrid from "../components/loading/SkeletonCourseGrid.vue";
import { waitForSkeleton } from "../components/loading/waitForSkeleton";
import { setPageSeo } from "../services/seo";
const route = useRoute();
const router = useRouter();
const courses = ref([]);
const categories = ref([]);
const hero = ref(null);
const error = ref("");
const loading = ref(true);
const supportContent = ref(null);
const supportLoading = ref(true);
const supportError = ref("");
let active = true;
onBeforeUnmount(() => {
  active = false;
});
async function load() {
  const startedAt = performance.now();
  loading.value = true;
  error.value = "";
  try {
    const data = await getCourses();
    if (!active) return;
    courses.value = data.courses;
    categories.value = data.categories;
    hero.value = data.hero;
    setPageSeo("courses");
  } catch (e) {
    if (!active) return;
    error.value = e.message;
    setPageSeo("error");
  } finally {
    if (active) {
      if (!error.value) await waitForSkeleton(startedAt);
      if (active) loading.value = false;
    }
  }
}
async function loadSupportContent() {
  const startedAt = performance.now();
  supportLoading.value = true;
  supportError.value = "";
  try {
    const data = await getHome();
    if (!active) return;
    supportContent.value = data;
  } catch (e) {
    if (!active) return;
    supportError.value = e.message;
  } finally {
    if (active) {
      if (!supportError.value) await waitForSkeleton(startedAt);
      if (active) supportLoading.value = false;
    }
  }
}
onMounted(() => {
  load();
  loadSupportContent();
});
// The filter lives in the URL, so it survives a visit to a course page. A
// category that no longer exists falls back to every course.
const selected = computed(() =>
  categories.value.length > 1 &&
  categories.value.some((category) => category.slug === route.query.categoria)
    ? route.query.categoria
    : "all",
);
function select(slug) {
  const { categoria, ...query } = route.query;
  router.replace({ query: slug === "all" ? query : { ...query, categoria: slug } });
}
const visibleCourses = computed(() =>
  selected.value === "all"
    ? courses.value
    : courses.value.filter(
        (course) => course.category?.slug === selected.value,
      ),
);
</script>
<template>
  <HeroSection class="page-hero motion-hero" :appearance="hero">
    <div class="container">
      <h1>Cursos para motoristas</h1>
      <p>Veja para quem é cada curso, as modalidades e a carga horária.</p>
    </div>
  </HeroSection>
  <section class="section container catalog" aria-label="Cursos disponíveis">
    <div
      v-if="!loading && !error && categories.length > 1"
      class="filters"
      role="group"
      aria-label="Filtrar por categoria"
    >
      <button
        :class="{ active: selected === 'all' }"
        :aria-pressed="selected === 'all'"
        type="button"
        @click="select('all')"
      >
        Todos</button
      ><button
        v-for="category in categories"
        :key="category.id"
        :class="{ active: selected === category.slug }"
        :aria-pressed="selected === category.slug"
        type="button"
        @click="select(category.slug)"
      >
        {{ category.name }}
      </button>
    </div>
    <SkeletonCourseGrid v-if="loading" :count="6" />
    <PublicErrorState v-else-if="error" @retry="load" />
    <p v-else-if="!visibleCourses.length" class="empty-catalog" role="status">
      Nenhum curso disponível no momento. Fale com nossa equipe para tirar suas
      dúvidas.
    </p>
    <div v-else class="course-grid content-fade-in">
      <CourseCard
        v-for="(course, index) in visibleCourses"
        :key="course.id"
        :course="course"
        v-reveal="{ delay: (index % 3) * 60 }"
      />
    </div>
    <ModalityGuide v-if="!loading && visibleCourses.length" />
  </section>
  <CourseSupportSections
    :testimonials="supportContent?.testimonials"
    :faqs="supportContent?.faqs"
    :loading="supportLoading"
    :error="supportError"
    @retry="loadSupportContent"
  />
</template>

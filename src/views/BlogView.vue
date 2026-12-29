<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { getBlogPosts } from "../services/api";
import { setPageSeo } from "../services/seo";
import BlogPostCard from "../components/blog/BlogPostCard.vue";
import PublicErrorState from "../components/PublicErrorState.vue";
import SkeletonCourseGrid from "../components/loading/SkeletonCourseGrid.vue";
import { waitForSkeleton } from "../components/loading/waitForSkeleton";

const route = useRoute();
const posts = ref([]);
const meta = ref(null);
const categories = ref([]);
const list = ref(null);
const loading = ref(true);
const error = ref(false);
let generation = 0;

const page = computed(() => {
  const value = Number.parseInt(route.query.pagina, 10);
  return Number.isFinite(value) && value > 0 ? value : 1;
});
const category = computed(() => {
  const value = route.query.categoria;
  return typeof value === "string" ? value.trim().slice(0, 60) : "";
});
const listLink = (number, theme = category.value) => ({
  name: "blog",
  query: {
    ...(theme ? { categoria: theme } : {}),
    ...(number > 1 ? { pagina: String(number) } : {}),
  },
});

const emptyTitle = computed(() => {
  if (page.value > 1) return "Não há artigos nesta página.";
  return category.value
    ? "Nenhum artigo publicado neste tema."
    : "Os primeiros artigos estão a caminho.";
});

async function load() {
  const startedAt = performance.now();
  const current = ++generation;
  loading.value = true;
  error.value = false;
  try {
    const payload = await getBlogPosts(page.value, 9, category.value);
    if (current !== generation) return;
    posts.value = payload.data;
    meta.value = payload.meta;
    categories.value = payload.meta?.categories || [];
    setPageSeo("blog");
  } catch {
    if (current !== generation) return;
    error.value = true;
    setPageSeo("error");
  } finally {
    if (current === generation) {
      if (!error.value) await waitForSkeleton(startedAt);
      if (current === generation) loading.value = false;
    }
  }
}
watch([page, category], load, { immediate: true });
// A new page starts at the top of the list; choosing a theme keeps the place.
function showListTop() {
  list.value?.scrollIntoView({ behavior: "instant" });
}
onBeforeUnmount(() => generation++);
</script>

<template>
  <div class="blog-page">
    <header class="legal-hero blog-hero">
      <div class="container">
        <h1>Blog do motorista</h1>
        <p>Estrada, documentação e cursos especializados, em textos curtos.</p>
      </div>
    </header>
    <section ref="list" class="section container blog-list-section" aria-label="Artigos">
      <nav v-if="categories.length > 1" class="blog-themes" aria-label="Temas do blog">
        <ul>
          <li>
            <RouterLink
              :to="listLink(1, '')"
              :class="{ active: !category }"
              :aria-current="!category ? 'true' : undefined"
              >Todos</RouterLink
            >
          </li>
          <li v-for="item in categories" :key="item">
            <RouterLink
              :to="listLink(1, item)"
              :class="{ active: item === category }"
              :aria-current="item === category ? 'true' : undefined"
              >{{ item }}</RouterLink
            >
          </li>
        </ul>
      </nav>
      <SkeletonCourseGrid v-if="loading" :count="3" />
      <PublicErrorState v-else-if="error" @retry="load" />
      <div v-else-if="!posts.length" class="blog-empty" role="status">
        <h2>{{ emptyTitle }}</h2>
        <p>Enquanto isso, conheça os cursos ou fale com nossa equipe para tirar suas dúvidas.</p>
        <div class="hero-actions">
          <RouterLink v-if="page > 1 || category" class="button" :to="listLink(1, '')">Ver todos os artigos</RouterLink>
          <RouterLink class="button" :class="{ 'button-secondary': page > 1 || category }" to="/cursos">Ver todos os cursos</RouterLink>
        </div>
      </div>
      <template v-else>
        <div class="blog-grid content-fade-in">
          <BlogPostCard v-for="post in posts" :key="post.id" :post="post" />
        </div>
        <nav v-if="meta && meta.last_page > 1" class="blog-pagination" aria-label="Paginação dos artigos">
          <RouterLink v-if="meta.current_page > 1" class="button button-secondary" :to="listLink(meta.current_page - 1)" rel="prev" @click="showListTop">← Mais recentes</RouterLink>
          <span aria-current="page">Página {{ meta.current_page }} de {{ meta.last_page }}</span>
          <RouterLink v-if="meta.current_page < meta.last_page" class="button button-secondary" :to="listLink(meta.current_page + 1)" rel="next" @click="showListTop">Mais antigos →</RouterLink>
        </nav>
      </template>
    </section>
  </div>
</template>

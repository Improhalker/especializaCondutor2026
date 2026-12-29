<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { BadgeCheck, Check } from "lucide-vue-next";
import { getCourse, trackWhatsAppClick, whatsappUrl } from "../services/api";
import { setPageSeo } from "../services/seo";
import {
  formatPrice,
  modalityHint,
  modalityWorkload,
  sortModalities,
} from "../services/modalities";
import { backToListing } from "../services/scrollMemory";
import MediaImage from "../components/admin/media/MediaImage.vue";
import HeroSection from "../components/HeroSection.vue";
import WhatsAppIcon from "../components/WhatsAppIcon.vue";
import NotFoundView from "./NotFoundView.vue";
import PublicErrorState from "../components/PublicErrorState.vue";
import SkeletonHero from "../components/loading/SkeletonHero.vue";
import SkeletonCourseDetails from "../components/loading/SkeletonCourseDetails.vue";
import { waitForSkeleton } from "../components/loading/waitForSkeleton";
import CourseCharacteristics from "../components/CourseCharacteristics.vue";
import CourseTestimonials from "../components/testimonials/CourseTestimonials.vue";
const props = defineProps({ slug: { type: String, required: true } });
const router = useRouter();
const course = ref(null);
const loading = ref(true);
const error = ref(false);
const notFound = ref(false);
const selectedModality = ref(null);
const switched = ref(false);
let generation = 0;
async function load() {
  const startedAt = performance.now();
  const current = ++generation;
  course.value = null;
  selectedModality.value = null;
  switched.value = false;
  error.value = false;
  notFound.value = false;
  loading.value = true;
  setPageSeo("loading");
  try {
    const result = await getCourse(props.slug);
    if (current !== generation) return;
    course.value = result;
    selectedModality.value = sortModalities(result.modalities)[0]?.id || null;
    setPageSeo("course", result);
  } catch (failure) {
    if (current !== generation) return;
    notFound.value = [404, 410].includes(failure.status);
    error.value = !notFound.value;
    setPageSeo(notFound.value ? "not-found" : "error");
  } finally {
    if (current === generation) {
      if (course.value) await waitForSkeleton(startedAt);
      if (current === generation) loading.value = false;
    }
  }
}
watch(() => props.slug, load, { immediate: true });

const orderedModalities = computed(() =>
  sortModalities(course.value?.modalities),
);
const modality = computed(() =>
  orderedModalities.value.find((item) => item.id === selectedModality.value),
);
const workload = computed(() => modalityWorkload(modality.value?.workload));
const price = computed(() =>
  modality.value?.price_mode === "visible"
    ? formatPrice(modality.value.price)
    : "",
);
const enrollLabel = computed(() =>
  price.value || modality.value?.price_mode === "hidden"
    ? "Falar sobre a matrícula"
    : "Consultar valor e matrícula pelo WhatsApp",
);
// Some courses register only contact instructions as requirements. Those belong
// next to the contact action, not in a list of requirements.
const isInstruction = (text) =>
  /^(consulte|confirme|fale|entre em contato|tenha)\b/i.test(text.trim());
const requirements = computed(() => course.value?.requirements || []);
const onlyInstructions = computed(() => requirements.value.every(isInstruction));
function select(id) {
  switched.value = id !== selectedModality.value || switched.value;
  selectedModality.value = id;
}
function talk() {
  if (!course.value) return;
  const current = modality.value;
  const message =
    current?.whatsapp_message ||
    `Olá! Tenho interesse no curso ${course.value.name}${current?.name ? ` — ${current.name}` : ""}.`;
  trackWhatsAppClick({
    course_id: course.value.id,
    course_modality_id: current?.id,
  });
  window.location.assign(whatsappUrl(message));
}

// The fixed action on phones appears after the enrollment box leaves the screen
// and gives way to the footer.
const enrollBox = ref(null);
const barVisible = ref(false);
let barObserver;
const onScreen = new Map();
watch(enrollBox, async (box) => {
  barObserver?.disconnect();
  onScreen.clear();
  barVisible.value = false;
  if (!box || typeof IntersectionObserver === "undefined") return;
  await nextTick();
  const footer = document.querySelector(".site-footer");
  barObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        onScreen.set(entry.target, {
          visible: entry.isIntersecting,
          above: entry.boundingClientRect.top < 0,
        });
      const enroll = onScreen.get(box);
      barVisible.value = Boolean(
        enroll && !enroll.visible && enroll.above && !onScreen.get(footer)?.visible,
      );
    },
    { root: document.getElementById("public-scroll") },
  );
  barObserver.observe(box);
  if (footer) barObserver.observe(footer);
});
onBeforeUnmount(() => {
  generation++;
  barObserver?.disconnect();
});
</script>
<template>
  <template v-if="loading">
    <SkeletonHero />
    <section class="section course-surface">
      <div class="container">
        <SkeletonCourseDetails />
      </div>
    </section>
  </template>
  <NotFoundView v-else-if="notFound" />
  <div v-else-if="error" class="container">
    <PublicErrorState @retry="load" />
  </div>
  <div v-else-if="course" class="course-page content-fade-in">
    <HeroSection class="course-hero motion-hero" :appearance="course.hero">
      <div class="container course-hero-grid">
        <div>
          <RouterLink
            class="crumb"
            to="/cursos"
            @click.capture="backToListing($event, router, '/cursos')"
            >← Todos os cursos</RouterLink
          >
          <h1>{{ course.name }}</h1>
          <p v-if="course.summary">{{ course.summary }}</p>
        </div>
        <div v-if="course.cover?.url" class="course-cover-hero">
          <MediaImage
            :src="course.cover.url"
            :alt="course.cover.alt_text"
            :width="course.cover.width"
            :height="course.cover.height"
            eager
          />
        </div>
        <div v-else class="course-symbol" :class="`art-${course.slug}`" aria-hidden="true">
          <span>{{ course.short_name || course.name }}</span>
        </div>
      </div>
    </HeroSection>
    <section class="section course-surface" data-float-hide>
      <div class="container course-layout">
        <div v-if="orderedModalities.length > 1" class="course-choice">
          <h2 id="modality-title">Escolha a modalidade</h2>
          <div class="modality-selector" role="group" aria-labelledby="modality-title">
            <button
              v-for="item in orderedModalities"
              :key="item.id"
              :class="{ selected: item.id === selectedModality }"
              :aria-pressed="item.id === selectedModality"
              type="button"
              @click="select(item.id)"
            >
              <span class="modality-check" aria-hidden="true"
                ><Check v-if="item.id === selectedModality" :size="15" :stroke-width="3"
              /></span>
              <strong>{{ item.name }}</strong>
              <span v-if="modalityWorkload(item.workload)" class="modality-hours">{{
                modalityWorkload(item.workload)
              }}</span>
              <small v-if="modalityHint(item.name) || item.description">{{
                modalityHint(item.name) || item.description
              }}</small>
            </button>
          </div>
          <p class="modality-status" role="status">
            <template v-if="switched && modality"
              >Informações e contato atualizados para
              <strong>{{ modality.name }}</strong
              >.</template
            >
          </p>
        </div>
        <div v-else-if="modality" class="course-choice">
          <h2>{{ modality.name }}</h2>
          <p v-if="workload || modalityHint(modality.name)" class="course-single-modality">
            <strong v-if="workload">{{ workload }}</strong>
            {{ modalityHint(modality.name) }}
          </p>
        </div>
        <div v-else class="course-choice">
          <h2>Modalidades sob consulta</h2>
          <p class="course-single-modality">
            Fale com nossa equipe para saber as opções disponíveis deste curso.
          </p>
        </div>

        <aside ref="enrollBox" class="course-aside" aria-label="Matrícula">
          <p v-if="modality" class="course-aside-choice">
            <strong>{{ modality.name }}</strong
            ><span v-if="workload">{{ workload }}</span>
          </p>
          <p v-if="price" class="course-aside-price">{{ price }}</p>
          <p v-if="modality?.price_label">{{ modality.price_label }}</p>
          <button
            class="button button-full"
            type="button"
            @click="talk"
            data-analytics-kind="whatsapp"
            :data-analytics-label="`WhatsApp · ${modality?.name || 'Curso'} · Conteúdo do curso`"
          >
            <WhatsAppIcon :size="26" /><span>{{ enrollLabel }}</span>
          </button>
          <ul v-if="requirements.length && onlyInstructions" class="course-aside-notes">
            <li v-for="requirement in requirements" :key="requirement">
              {{ requirement }}
            </li>
          </ul>
        </aside>

        <div class="course-main">
          <div v-if="modality || course.description" :key="modality?.id" class="course-content modality-detail">
            <section v-if="modality">
              <h2>O que está incluído na {{ modality.name }}</h2>
              <p v-if="modality.description">{{ modality.description }}</p>
              <ul v-if="modality.features?.length" class="check-list">
                <li v-for="item in modality.features" :key="item">{{ item }}</li>
              </ul>
              <div v-if="modality.bonuses?.length" class="bonus-box">
                <h3>Benefícios extras</h3>
                <span v-for="bonus in modality.bonuses" :key="bonus">{{ bonus }}</span>
              </div>
            </section>
            <CourseCharacteristics v-if="modality" :modality="modality" part="study" title="Como funciona o curso" />
            <CourseCharacteristics v-if="modality" :modality="modality" part="completion" title="O que acontece depois">
              <p>
                O registro da especialização e um eventual exame dependem do
                curso, da modalidade e do Detran responsável pela sua CNH.
              </p>
            </CourseCharacteristics>
            <section v-if="requirements.length && !onlyInstructions">
              <h2>O que você precisa para se matricular</h2>
              <ul class="check-list">
                <li v-for="requirement in requirements" :key="requirement">
                  {{ requirement }}
                </li>
              </ul>
            </section>
            <section v-if="course.description">
              <h2>Sobre o curso</h2>
              <p class="course-description">{{ course.description }}</p>
            </section>
            <button
              class="text-link course-help"
              type="button"
              @click="talk"
              data-analytics-kind="whatsapp"
              :data-analytics-label="`WhatsApp · ${modality?.name || 'Curso'} · Barra de ajuda`"
            >
              Tirar dúvidas com um consultor
              <span class="link-arrow" aria-hidden="true">→</span>
            </button>
          </div>
          <div class="course-regulatory-note">
            <BadgeCheck :size="24" aria-hidden="true" />
            <p>
              <strong>Curso ofertado em parceria com a IBAC Brasil.</strong>
              A instituição parceira é homologada pela SENATRAN. Conteúdos e
              cargas horárias seguem a Resolução CONTRAN nº 1.020/2025 e a
              Portaria SENATRAN nº 923/2025.
            </p>
          </div>
          <section v-if="course.faqs?.length" class="faq course-faq">
            <h2>Perguntas sobre este curso</h2>
            <details v-for="faq in course.faqs" :key="faq.id">
              <summary>{{ faq.question }} <span aria-hidden="true">+</span></summary>
              <p>{{ faq.answer }}</p>
            </details>
          </section>
        </div>
      </div>
    </section>
    <CourseTestimonials />
    <div class="course-bar" :class="{ 'is-visible': barVisible }" :inert="!barVisible">
      <p>
        <strong>{{ modality?.name || course.short_name || course.name }}</strong>
        <span v-if="price || workload">{{ price || workload }}</span>
      </p>
      <button
        class="button"
        type="button"
        @click="talk"
        data-analytics-kind="whatsapp"
        :data-analytics-label="`WhatsApp · ${modality?.name || 'Curso'} · Barra fixa`"
      >
        <WhatsAppIcon /> Falar sobre a matrícula
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import MediaImage from "./admin/media/MediaImage.vue";
import { shortWorkload, sortModalities } from "../services/modalities";

const props = defineProps({ course: { type: Object, required: true } });
const modalities = computed(() =>
  sortModalities(props.course.modality_summary).map((item) => ({
    name: item.name,
    workload: shortWorkload(item.workload),
  })),
);
</script>
<template>
  <article class="course-card">
    <div v-if="course.cover?.url" class="course-cover-image">
      <MediaImage
        :src="course.cover.url"
        :alt="course.cover.alt_text"
        :width="course.cover.width"
        :height="course.cover.height"
      />
    </div>
    <div v-else class="course-art" :class="`art-${course.slug}`" aria-hidden="true">
      <span>{{ course.short_name || course.name }}</span>
      <div class="road"></div>
    </div>
    <div class="course-card-body">
      <h3>{{ course.name }}</h3>
      <p v-if="course.summary">{{ course.summary }}</p>
      <ul v-if="modalities.length" class="course-card-modalities" aria-label="Modalidades">
        <li v-for="item in modalities" :key="item.name">
          <strong>{{ item.name }}</strong
          ><template v-if="item.workload"> · {{ item.workload }}</template>
        </li>
      </ul>
      <RouterLink
        class="text-link"
        :to="`/cursos/${encodeURIComponent(course.slug)}`"
        data-analytics-label="Conhecer o curso →"
        >Conhecer o curso<span class="sr-only">: {{ course.name }}</span>
        <span class="link-arrow" aria-hidden="true">→</span></RouterLink
      >
    </div>
  </article>
</template>

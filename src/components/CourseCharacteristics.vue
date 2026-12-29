<script setup>
import { computed } from "vue";
import { Clock3, MonitorPlay, Video, BookOpen, ClipboardCheck, BadgeCheck, Headphones, KeyRound } from "lucide-vue-next";
import { courseCharacteristicRows } from "../services/courseCharacteristics";

const props = defineProps({
  modality: { type: Object, required: true },
  title: { type: String, required: true },
  part: { type: String, default: "study" },
});
const completionKeys = ["assessment", "certificate"];
// The workload is already shown in the modality choice.
const rows = computed(() =>
  courseCharacteristicRows(props.modality).filter(
    (row) =>
      row.key !== "workload" &&
      completionKeys.includes(row.key) === (props.part === "completion"),
  ),
);
const icons = { clock: Clock3, monitor: MonitorPlay, video: Video, book: BookOpen, assessment: ClipboardCheck, certificate: BadgeCheck, support: Headphones, access: KeyRound };
</script>

<template>
  <section v-if="rows.length">
    <h2>{{ title }}</h2>
    <dl class="course-characteristics">
      <div v-for="row in rows" :key="row.key" class="course-characteristic">
        <component :is="icons[row.icon]" :size="21" aria-hidden="true" />
        <div>
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      </div>
    </dl>
    <slot />
  </section>
</template>

<style scoped>
.course-characteristics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; margin: 0; }
.course-characteristic { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.course-characteristic > svg { flex: 0 0 auto; color: #136ab7; margin-top: 2px; }
.course-characteristic > div { min-width: 0; }
.course-characteristic dt { font-size: .84rem; line-height: 1.5; font-weight: 700; color: #446178; margin: 0 0 2px; }
.course-characteristic dd { margin: 0; color: #0e3459; font-size: .97rem; line-height: 1.5; overflow-wrap: anywhere; }
@media (max-width: 560px) { .course-characteristics { grid-template-columns: 1fr; gap: 16px; } }
</style>

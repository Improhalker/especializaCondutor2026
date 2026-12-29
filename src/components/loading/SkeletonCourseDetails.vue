<script setup>
import SkeletonBase from "./SkeletonBase.vue";
import SkeletonText from "./SkeletonText.vue";
import SkeletonFaqList from "./SkeletonFaqList.vue";
</script>

<template>
  <div class="course-layout" role="status" aria-busy="true">
    <span class="sr-only">Carregando conteúdo</span>
    <div class="course-choice" aria-hidden="true">
      <SkeletonBase variant="text" width="240px" height="26px" style="margin-bottom: 16px" />
      <div class="modality-selector">
        <div v-for="n in 2" :key="n" class="skeleton-modality-option">
          <SkeletonBase variant="text" width="120px" height="18px" />
          <SkeletonText :lines="2" height="13px" gap="7px" />
        </div>
      </div>
    </div>
    <aside class="course-aside skeleton-on-dark" aria-hidden="true">
      <SkeletonBase variant="text" width="60%" height="22px" style="margin-bottom: 14px" />
      <SkeletonText :lines="1" height="14px" />
      <SkeletonBase variant="button" width="100%" height="56px" style="margin-top: 16px" />
    </aside>
    <div class="course-main" aria-hidden="true">
      <div class="course-content modality-detail">
        <SkeletonBase variant="text" width="260px" height="24px" style="margin-bottom: 18px" />
        <SkeletonText :lines="6" height="14px" gap="12px" last-line-width="60%" />
      </div>
      <section class="faq course-faq">
        <SkeletonBase variant="text" width="250px" height="26px" style="margin-bottom: 20px" />
        <SkeletonFaqList :count="3" />
      </section>
    </div>
  </div>
</template>

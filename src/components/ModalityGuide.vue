<script setup>
import { modalityGuide } from "../services/modalities";
</script>

<template>
  <div class="modality-guide">
    <h3>Formação ou Atualização?</h3>
    <dl>
      <div v-for="item in modalityGuide" :key="item.key">
        <dt>{{ item.name }}</dt>
        <dd>{{ item.description }}</dd>
      </div>
    </dl>
  </div>
</template>

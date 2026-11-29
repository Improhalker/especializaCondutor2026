<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { ShoppingBag, X } from "lucide-vue-next";
import { cnhKitOffer } from "../config/cnhKit";

const buyerMessages = [...new Set(cnhKitOffer.buyerFirstNames)]
  .map((name) => `${name} comprou o kit.`);
const messages = buyerMessages.length ? buyerMessages : ["O kit já teve venda confirmada."];
const title = "Kit Aprovação Teórica";
const notice = ref("");
let lastNotice = "";
let nextNotice;
let hideNotice;

function showNotice() {
  if (!document.hidden && !document.fullscreenElement) {
    const candidates = messages.length === 1
      ? messages
      : messages.filter((message) => message !== lastNotice);
    lastNotice = candidates[Math.floor(Math.random() * candidates.length)];
    notice.value = lastNotice;
    hideNotice = window.setTimeout(() => { notice.value = ""; }, 6000);
  }
  nextNotice = window.setTimeout(showNotice, 60000);
}

function stopNotices() {
  window.clearTimeout(nextNotice);
  window.clearTimeout(hideNotice);
  notice.value = "";
}

onMounted(() => {
  nextNotice = window.setTimeout(showNotice, 15000);
});
onUnmounted(stopNotices);
</script>

<template>
  <Transition name="purchase">
    <aside v-if="notice" class="purchase-notice" :aria-label="title">
      <ShoppingBag :size="22" aria-hidden="true" />
      <p><strong>{{ title }}</strong><span>{{ notice }}</span></p>
      <button type="button" aria-label="Dispensar avisos do kit" @click="stopNotices">
        <X :size="17" aria-hidden="true" />
      </button>
    </aside>
  </Transition>
</template>

<style scoped>
.purchase-notice {
  position: fixed;
  z-index: 5;
  left: max(12px, env(safe-area-inset-left));
  bottom: max(12px, env(safe-area-inset-bottom));
  width: min(330px, calc(100% - 24px));
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px 6px 12px 14px;
  color: var(--cnh-text);
  background: #11243a;
  border: 1px solid #47617c;
  border-left: 3px solid var(--cnh-accent);
  border-radius: 10px;
  box-shadow: 0 8px 26px #0006;
}
.purchase-notice > svg, strong { color: var(--cnh-accent); }
p { margin: 0; line-height: 1.35; font-size: .95rem; }
strong { display: block; margin-bottom: 3px; }
button { display: grid; place-items: center; width: 44px; height: 44px; background: transparent; border: 0; color: inherit; }
button:focus-visible { outline: 2px solid var(--cnh-accent); }
@media (prefers-reduced-motion: no-preference) {
  .purchase-enter-active, .purchase-leave-active { transition: transform .22s ease, opacity .22s ease; }
  .purchase-enter-from, .purchase-leave-to { transform: translateX(-12px); opacity: 0; }
}
</style>

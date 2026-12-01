<script setup>
import { computed, ref, useId } from "vue";
import { useRoute } from "vue-router";
import { ShoppingBag } from "lucide-vue-next";
import { cnhKitOffer } from "../config/cnhKit";

const props = defineProps({
  label: { type: String, default: "Quero estudar para a prova" },
});
const open = ref(false);
const noticeId = useId();
const route = useRoute();

// Repassa as UTMs da landing para o checkout, para a Eduzz atribuir a venda ao anúncio.
const TRACKING_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
const checkoutHref = computed(() => {
  if (!cnhKitOffer.checkoutUrl) return "";
  const url = new URL(cnhKitOffer.checkoutUrl);
  for (const key of TRACKING_KEYS) {
    const value = route.query[key];
    if (typeof value === "string" && value) url.searchParams.set(key, value);
  }
  return url.toString();
});

function trackCheckout() {
  if (typeof window.fbq === "function") window.fbq("track", "InitiateCheckout");
}
</script>

<template>
  <div class="kit-cta">
    <a v-if="checkoutHref" :href="checkoutHref" class="kit-button" @click="trackCheckout">
      <ShoppingBag :size="18" aria-hidden="true" /> {{ props.label }}
    </a>
    <button v-else type="button" class="kit-button" :aria-expanded="open" :aria-controls="noticeId" @click="open = !open">
      <ShoppingBag :size="18" aria-hidden="true" /> {{ props.label }}
    </button>
    <p v-show="open" :id="noticeId">As vendas abrem em breve. O pagamento pela Eduzz ficará disponível aqui.</p>
  </div>
</template>

<style scoped>
.kit-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .65rem;
  width: 100%;
  min-height: 52px;
  padding: .85rem 1.4rem;
  border: 1px solid #ffda70;
  border-radius: 9px;
  background: linear-gradient(115deg, #ffe080, #ffc72c 65%);
  color: #102238;
  font-weight: 800;
  box-shadow: 0 5px 22px #ffc72c1f;
}
.kit-button:focus-visible { outline: 3px solid white; outline-offset: 4px; }
.kit-cta p { margin: .75rem 0 0; color: var(--cnh-muted); font-size: .95rem; }
@media (prefers-reduced-motion: no-preference) {
  .kit-button { transition: transform .2s, box-shadow .2s; }
  .kit-button:hover { transform: translateY(-2px); box-shadow: 0 9px 24px #ffc72c35; }
}
</style>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { Instagram } from "lucide-vue-next";
import RegulatoryTrust from "./components/RegulatoryTrust.vue";
import WhatsAppFloat from "./components/WhatsAppFloat.vue";
import WhatsAppIcon from "./components/WhatsAppIcon.vue";
import { whatsappUrl, trackWhatsAppClick } from "./services/api";
import { restoreScroll } from "./services/scrollMemory";
const route = useRoute();
const menuOpen = ref(false);
const menuButton = ref(null);
const header = ref(null);
const isAdmin = computed(
  () => route.path === "/admin" || route.path.startsWith("/admin/"),
);
const navigation = [
  { label: "Início", to: "/", section: ["home"] },
  { label: "Cursos", to: "/cursos", section: ["courses", "course"] },
  { label: "Blog", to: "/blog", section: ["blog", "blog-post"] },
  { label: "Quem somos", to: "/quem-somos", section: ["about"] },
];
const howItWorks = { path: "/", hash: "#como-funciona" };
const isCurrent = (item) => item.section.includes(route.name);
const ariaCurrent = (item) =>
  route.path === item.to ? "page" : isCurrent(item) ? "true" : undefined;

function closeMenu({ returnFocus = false } = {}) {
  menuOpen.value = false;
  if (returnFocus) menuButton.value?.focus();
}
function onMenuKeydown(event) {
  if (event.key === "Escape") closeMenu({ returnFocus: true });
}
function onOutsidePointer(event) {
  if (!header.value?.contains(event.target)) closeMenu();
}
function toggleMenuListeners(active) {
  const method = active ? "addEventListener" : "removeEventListener";
  document[method]("keydown", onMenuKeydown);
  document[method]("pointerdown", onOutsidePointer);
}
watch(menuOpen, toggleMenuListeners);
onBeforeUnmount(() => toggleMenuListeners(false));

function scrollToHash(hash) {
  document.getElementById(hash.slice(1))?.scrollIntoView();
}
// The router ignores a repeated link, so the visitor would stay where they are.
function followHowItWorks() {
  closeMenu();
  if (route.path === "/" && route.hash === howItWorks.hash)
    scrollToHash(howItWorks.hash);
}
function skipToContent() {
  const content = document.getElementById("conteudo-principal");
  content?.focus({ preventScroll: true });
  content?.scrollIntoView();
}
function openWhatsApp() {
  trackWhatsAppClick({});
  window.location.assign(
    whatsappUrl(
      "Olá! Gostaria de saber mais sobre os cursos da Especializa Condutor.",
    ),
  );
}
watch(
  () => [route.fullPath, route.path],
  async ([, path], [, previousPath]) => {
    closeMenu();
    await nextTick();
    const pathChanged = path !== previousPath;
    if (pathChanged)
      document
        .getElementById("conteudo-principal")
        ?.focus({ preventScroll: true });
    if (restoreScroll()) return;
    if (route.hash) scrollToHash(route.hash);
    // Filters and pagination change only the query; each view keeps its place.
    else if (pathChanged)
      document
        .getElementById("public-scroll")
        ?.scrollTo({ top: 0, behavior: "instant" });
  },
);
</script>

<template>
  <RouterView v-if="isAdmin || route.meta.standalone" />
  <div v-else class="public-site">
    <a class="skip-link" href="#conteudo-principal" @click.prevent="skipToContent">Pular para o conteúdo</a>
    <div id="public-scroll" class="public-scroll">
      <header ref="header" class="site-header">
        <div class="container header-inner">
          <RouterLink
            class="brand"
            to="/"
            aria-label="Especializa Condutor - Início"
          >
            <img
              src="/brand/especializa-condutor.png"
              alt="Especializa Condutor"
              width="961"
              height="259"
            />
          </RouterLink>
          <button
            ref="menuButton"
            class="menu-button"
            type="button"
            :aria-expanded="menuOpen"
            aria-controls="public-navigation"
            :aria-label="menuOpen ? 'Fechar menu' : 'Abrir menu'"
            @click="menuOpen = !menuOpen"
          >
            <span></span><span></span><span></span>
          </button>
          <nav
            id="public-navigation"
            class="main-nav"
            :class="{ open: menuOpen }"
            aria-label="Principal"
          >
            <RouterLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              :class="{ 'is-current': isCurrent(item) }"
              :aria-current="ariaCurrent(item)"
              @click="closeMenu()"
              >{{ item.label }}</RouterLink
            >
            <RouterLink
              :to="howItWorks"
              :aria-current="undefined"
              @click="followHowItWorks"
              >Como funciona</RouterLink
            >
            <button
              class="button button-small"
              type="button"
              @click="openWhatsApp"
              data-analytics-kind="whatsapp"
              data-analytics-label="WhatsApp · Cabeçalho"
            >
              <WhatsAppIcon /> Falar no WhatsApp
            </button>
          </nav>
        </div>
      </header>
      <main id="conteudo-principal" tabindex="-1"><RouterView /></main>
      <footer class="site-footer" data-float-hide>
        <RegulatoryTrust />
        <div class="container footer-grid">
          <div>
            <img
              class="footer-logo"
              src="/brand/especializa-condutor.png"
              alt="Especializa Condutor"
              width="961"
              height="259"
              loading="lazy"
            />
            <p>
              Cursos especializados ofertados em parceria com a IBAC Brasil,
              com atendimento próximo em cada etapa.
            </p>
          </div>
          <div>
            <p class="footer-title">Navegue</p>
            <RouterLink to="/">Início</RouterLink
            ><RouterLink to="/cursos">Cursos</RouterLink
            ><RouterLink to="/blog">Blog</RouterLink
            ><RouterLink to="/quem-somos">Quem somos</RouterLink>
          </div>
          <div>
            <p class="footer-title">Atendimento</p>
            <button class="footer-link" type="button" @click="openWhatsApp" data-analytics-kind="whatsapp" data-analytics-label="WhatsApp · Rodapé">
              <WhatsAppIcon /> WhatsApp: (19) 99906-5094
            </button>
            <a class="footer-link" href="mailto:especializacondutor@gmail.com">
              especializacondutor@gmail.com
            </a>
            <a
              class="footer-link"
              href="https://www.instagram.com/especializacondutor/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram da Especializa Condutor (abre em nova aba)"
            >
              <Instagram :size="20" aria-hidden="true" />
              @especializacondutor
            </a>
            <p class="muted">
              Consulte condições e requisitos com nossa equipe.
            </p>
          </div>
          <div>
            <p class="footer-title">Informações legais</p>
            <nav class="footer-legal" aria-label="Informações legais">
              <RouterLink to="/politica-de-privacidade"
                >Política de Privacidade</RouterLink
              >
              <RouterLink to="/termos-de-uso">Termos de Uso</RouterLink>
            </nav>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© {{ new Date().getFullYear() }} Especializa Condutor. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
    <WhatsAppFloat @click="openWhatsApp" />
  </div>
</template>

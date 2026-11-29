<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { Instagram } from "lucide-vue-next";
import RegulatoryTrust from "./components/RegulatoryTrust.vue";
import WhatsAppIcon from "./components/WhatsAppIcon.vue";
import { whatsappUrl, trackWhatsAppClick } from "./services/api";
const route = useRoute();
const menuOpen = ref(false);
const menuButton = ref(null);
const isHome = computed(() => route.name === "home");
const isAdmin = computed(
  () => route.path === "/admin" || route.path.startsWith("/admin/"),
);
function closeMenu() {
  menuOpen.value = false;
  menuButton.value?.focus();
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
  () => route.fullPath,
  async () => {
    menuOpen.value = false;
    await nextTick();
    const scroll = document.getElementById("public-scroll");
    if (route.hash)
      document.getElementById(route.hash.slice(1))?.scrollIntoView();
    else scroll?.scrollTo({ top: 0, behavior: "instant" });
  },
);
</script>

<template>
  <RouterView v-if="isAdmin || route.meta.standalone" />
  <div v-else class="public-site">
    <a class="skip-link" href="#conteudo-principal">Pular para o conteúdo</a>
    <div id="public-scroll" class="public-scroll">
      <header class="site-header">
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
            @keydown.esc="closeMenu"
          >
            <span></span><span></span><span></span>
          </button>
          <nav
            id="public-navigation"
            class="main-nav"
            :class="{ open: menuOpen }"
            aria-label="Principal"
            @keydown.esc="closeMenu"
          >
            <RouterLink to="/">Início</RouterLink
            ><RouterLink to="/cursos">Cursos</RouterLink
            ><RouterLink to="/blog">Blog</RouterLink
            ><RouterLink to="/quem-somos">Quem somos</RouterLink>
            <a v-if="isHome" href="#como-funciona" @click="menuOpen = false"
              >Como funciona</a
            >
            <RouterLink v-else to="/#como-funciona">Como funciona</RouterLink>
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
      <footer class="site-footer">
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
    <button
      class="whatsapp-float"
      data-analytics-kind="whatsapp"
      data-analytics-label="WhatsApp · Botão flutuante"
      type="button"
      aria-label="Tire suas dúvidas pelo WhatsApp"
      @click="openWhatsApp"
    >
      <WhatsAppIcon :size="56" />
    </button>
  </div>
</template>

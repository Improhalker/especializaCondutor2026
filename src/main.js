import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { startSiteAnalytics } from "./services/siteAnalytics";
import { reveal } from "./directives/reveal";
import { startScrollMemory } from "./services/scrollMemory";
import "./styles/main.css";
import "./styles/admin.css";
import "./styles/analytics.css";
import "./styles/media.css";
import "./styles/public.css";
import "./styles/hero.css";
import "./styles/motion.css";
import "./styles/blog.css";
startScrollMemory(router);
const app = createApp(App).directive("reveal", reveal).use(router);

// Resolve the initial route and its layout before rendering the app.
router.isReady().then(() => {
  app.mount("#app");
  const stopAnalytics = startSiteAnalytics(router);
  if (import.meta.hot) import.meta.hot.dispose(stopAnalytics);
});

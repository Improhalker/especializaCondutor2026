// Match the final HTTPS origin after the production domain redirect.
export const SITE_ORIGIN = "https://www.especializacondutor.com.br";
export const CNH_KIT_PATH = "/kit-prova-teorica";

// Keep public, indexable routes in one place for the router, SEO tags and sitemap.
export const INDEXABLE_PAGES = Object.freeze({
  home: "/",
  courses: "/cursos",
  blog: "/blog",
  about: "/quem-somos",
  privacy: "/politica-de-privacidade",
  terms: "/termos-de-uso",
});

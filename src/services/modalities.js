const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export const modalityGuide = [
  {
    key: "formacao",
    name: "Formação",
    description: "Para quem faz esta especialização pela primeira vez.",
  },
  {
    key: "atualizacao",
    name: "Atualização",
    description:
      "Para quem já fez o curso e precisa atualizar a qualificação.",
  },
];

export function modalityHint(name) {
  const key = normalize(name);
  return modalityGuide.find((item) => item.key === key)?.description || "";
}

/** Formação first; the order configured in the panel is kept for the others. */
export function sortModalities(modalities) {
  const priority = (item) => (normalize(item.name) === "formacao" ? 0 : 1);
  return [...(modalities || [])].sort((a, b) => priority(a) - priority(b));
}

// Older records use these texts in place of a workload.
const placeholders = ["formacao completa", "atualizacao do curso"];

export function modalityWorkload(workload) {
  const value = typeof workload === "string" ? workload.trim() : "";
  return placeholders.includes(normalize(value)) ? "" : value;
}

export function shortWorkload(workload) {
  const value = modalityWorkload(workload);
  const hours = value.match(/^(\d+)\s*(?:h|horas?)$/i);
  return hours ? `${hours[1]} h` : value;
}

/** The part before the dash: "MOPP — Transporte de..." becomes "MOPP". */
export function courseLabel(course) {
  return course.name.split(/\s+[—–-]\s+/)[0].trim() || course.name;
}

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPrice(price) {
  if (price == null || String(price).trim() === "") return "";
  const value = Number(price);
  return Number.isFinite(value) ? currency.format(value) : String(price);
}

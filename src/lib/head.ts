/** Metadados padrão de cada tela do app. */
export function pageHead(title: string, description: string) {
  const full = `${title} · Precificação Instituto Chicolli`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

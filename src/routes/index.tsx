import { createFileRoute, redirect } from "@tanstack/react-router";

// O app não tem página pública: a raiz leva ao Início (que pede login quando preciso).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Precificação · Instituto Chicolli" },
      {
        name: "description",
        content: "App de precificação do Instituto Chicolli: despesas, insumos, fichas técnicas e preços.",
      },
      { property: "og:title", content: "Precificação · Instituto Chicolli" },
      {
        property: "og:description",
        content: "App de precificação do Instituto Chicolli: despesas, insumos, fichas técnicas e preços.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/inicio" });
  },
});

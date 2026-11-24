import { createFileRoute } from "@tanstack/react-router";

// Preview wrapper only: the deliverable is the plain HTML/CSS prototype in public/nexus/.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEXUS — Asistente académico con IA" },
      { name: "description", content: "Prototipo HTML/CSS de NEXUS, asistente académico para estudiantes de RIWI." },
      { property: "og:title", content: "NEXUS — Asistente académico con IA" },
      { property: "og:description", content: "Tu conexión con el conocimiento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <iframe title="Prototipo NEXUS" src="/nexus/index.html" style={{ border: 0, width: "100vw", height: "100vh", display: "block" }} />;
}

import { createFileRoute, Link } from "@tanstack/react-router";

import { AvisoIA, Layout } from "@/components/nexus/Layout";

export const Route = createFileRoute("/ayuda")({
  head: () => ({
    meta: [
      { title: "Ayuda y coaches · NEXUS" },
      { name: "description", content: "Cuándo consultar a tu coach o a un profesional en lugar de a NEXUS." },
      { property: "og:title", content: "Ayuda y coaches · NEXUS" },
      { property: "og:description", content: "Supervisión humana para decisiones de alto impacto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ayuda,
});

const CASOS = [
  ["Calificaciones y sanciones", "Notas, retroalimentación, sanciones académicas y permanencia en RIWI."],
  ["Salud", "Síntomas, bienestar o tratamientos: consulta a un profesional de la salud."],
  ["Decisiones legales y financieras", "Contratos, despidos, deudas o becas: consulta a un profesional."],
  ["Información confidencial", "Contraseñas, documentos o datos privados no deben compartirse con un asistente."],
];

function Ayuda() {
  return (
    <Layout miga="Ayuda">
      <section className="help" aria-labelledby="h1">
        <p className="eyebrow">Supervisión humana</p>
        <h1 id="h1">Cuando lo importante necesita a una persona</h1>
        <p className="lead">NEXUS detecta consultas personales de alto impacto y no las envía al modelo. Para estos temas, habla con tu coach o un profesional:</p>
        <ul className="help-grid">{CASOS.map(([t, d]) => <li key={t} className="tile"><h2>{t}</h2><p>{d}</p></li>)}</ul>
        <section className="contact" aria-labelledby="contact-h">
          <h2 id="contact-h">Contactar a tu coach</h2>
          <p className="muted">NEXUS no envía mensajes ni tiene acceso a sistemas de RIWI. Usa los canales oficiales (aula virtual o sesión presencial) para comunicarte con tu coach asignado.</p>
          <div className="actions"><Link to="/" className="btn btn-ghost">Volver al inicio</Link></div>
        </section>
        <AvisoIA />
      </section>
    </Layout>
  );
}

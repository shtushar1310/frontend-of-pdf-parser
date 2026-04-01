import PageMeta from "../components/PageMeta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { featuredProjects } from "../data/siteContent";

const projectNarratives = [
  {
    title: "Portfolio Direction One",
    label: "Editorial Brand Presence",
    body:
      "Soft luxury tones, oversized serif headings, and cleaner hierarchy for creatives who want their online presence to feel thoughtful and high-end.",
  },
  {
    title: "Portfolio Direction Two",
    label: "Modern Developer Identity",
    body:
      "Sharper information design with strong readability and clearer technical storytelling, perfect for case studies and recruiter-facing pages.",
  },
  {
    title: "Portfolio Direction Three",
    label: "Inquiry-focused Experience",
    body:
      "A contact-first direction for freelancers and consultants who want their site to feel premium while still driving more conversations.",
  },
];

export default function ProjectsPage() {
  return (
    <>
      <PageMeta title="Projects | Ashu Portfolio" />

      <Reveal className="page-hero">
        <p className="eyebrow">Projects</p>
        <h1>Project layouts that read like finished case studies, not placeholders.</h1>
        <p className="page-hero__text">
          The project page uses larger surfaces, stronger typography, and clearer content grouping so each project feels like a real presentation rather than a simple card list.
        </p>
      </Reveal>

      <Reveal className="surface-panel">
        <SectionHeading
          eyebrow="Featured Concepts"
          title="Three portfolio directions with distinct personality."
          description="Each direction shows a different way the same portfolio can feel premium while staying practical and responsive."
        />
        <div className="project-grid">
          {featuredProjects.map((project) => (
            <article key={project.title} className={`project-card project-card--${project.accent}`}>
              <div className="project-card__topline">
                <span>{project.category}</span>
                <span>Live-ready</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <ul className="pill-list">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Reveal>

      <section className="narrative-grid">
        {projectNarratives.map((item, index) => (
          <Reveal key={item.title} className="surface-panel" delay={index * 100}>
            <p className="eyebrow">{item.label}</p>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
          </Reveal>
        ))}
      </section>
    </>
  );
}

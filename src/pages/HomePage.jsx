import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { featuredProjects, heroMetrics, processHighlights, signaturePillars, siteConfig } from "../data/siteContent";

export default function HomePage() {
  return (
    <>
      <PageMeta title="Ashu Portfolio | Elegant React Portfolio" />

      <section className="hero-section">
        <Reveal className="hero-section__copy">
          <p className="eyebrow">React Portfolio Design</p>
          <h1>Elegant websites that make your work look established.</h1>
          <p className="hero-section__text">
            This portfolio is designed to feel more like a premium digital studio than a practice page, with refined typography,
            layered atmosphere, and calm interactions that guide attention naturally.
          </p>

          <div className="button-row">
            <Link className="button button--solid" to="/projects">
              Explore Projects
            </Link>
            <a className="button button--ghost" href={siteConfig.resumePath} download>
              Download Resume
            </a>
          </div>
        </Reveal>

        <Reveal className="hero-showcase" delay={140}>
          <div className="hero-showcase__panel hero-showcase__panel--primary">
            <span className="chip">Now available for portfolio projects</span>
            <h2>Styled for trust, built with React, ready for real visitors.</h2>
            <p>
              A portfolio should feel composed, thoughtful, and valuable before someone reads every line. That is the direction here.
            </p>
          </div>

          <div className="hero-showcase__panel hero-showcase__panel--floating">
            <p className="eyebrow">Design Mood</p>
            <ul className="stack-list">
              <li>Warm editorial typography</li>
              <li>Layered ambient lighting</li>
              <li>Subtle reveal motion</li>
            </ul>
          </div>

          <div className="metric-strip">
            {heroMetrics.map((metric) => (
              <article key={metric.label} className="metric-strip__card">
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal className="surface-panel" delay={80}>
        <SectionHeading
          eyebrow="Signature Direction"
          title="Built to feel premium, not temporary."
          description="The new visual language leans into softer luxury, stronger rhythm, and better balance between personality and professionalism."
        />
        <div className="feature-grid">
          {signaturePillars.map((pillar, index) => (
            <article key={pillar.title} className="feature-card feature-card--tall">
              <span className="feature-card__index">0{index + 1}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <section className="editorial-section">
        <Reveal className="editorial-section__story">
          <SectionHeading
            eyebrow="Why This Feels Better"
            title="More polish in the details, more confidence in the presentation."
            description="Each section now uses stronger composition, more intentional negative space, and richer surfaces to make the whole experience feel elegant."
          />
        </Reveal>

        <Reveal className="editorial-section__details" delay={120}>
          {processHighlights.map((item) => (
            <article key={item.title} className="detail-card">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <Reveal className="surface-panel" delay={100}>
        <SectionHeading
          eyebrow="Selected Work"
          title="Project sections shaped like real portfolio stories."
          description="The project presentation now feels more intentional, with larger cards, stronger accents, and a cleaner reading flow."
        />
        <div className="project-grid">
          {featuredProjects.map((project, index) => (
            <article
              key={project.title}
              className={`project-card project-card--${project.accent}`}
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <div className="project-card__topline">
                <span>{project.category}</span>
                <span>2026</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <ul className="pill-list">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="cta-banner" delay={120}>
        <div>
          <p className="eyebrow">Ready To Launch</p>
          <h2>Give your portfolio the kind of presence that feels ready for real clients and recruiters.</h2>
        </div>
        <Link className="button button--solid" to="/contact">
          Start a Conversation
        </Link>
      </Reveal>
    </>
  );
}

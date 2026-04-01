import PageMeta from "../components/PageMeta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { aboutPrinciples, siteConfig, timeline, toolkit } from "../data/siteContent";

export default function AboutPage() {
  return (
    <>
      <PageMeta title="About | Ashu Portfolio" />

      <Reveal className="page-hero">
        <p className="eyebrow">About</p>
        <h1>A calmer, more elevated way to present who you are and what you do.</h1>
        <p className="page-hero__text">
          The about page should do more than list skills. It should communicate perspective, care, and the level of craft people can expect when they work with you.
        </p>
      </Reveal>

      <section className="two-column-layout">
        <Reveal className="surface-panel">
          <SectionHeading
            eyebrow="Profile"
            title={`${siteConfig.name} builds polished digital identities with a frontend mindset.`}
            description="The focus is on designing portfolio experiences that feel composed and believable, with enough character to stand out and enough clarity to earn trust."
          />
        </Reveal>

        <Reveal className="surface-panel" delay={120}>
          <div className="quote-card">
            <p className="quote-card__mark">"</p>
            <p className="quote-card__text">
              Good portfolio design does not shout. It frames the work beautifully, removes friction, and makes the next step feel obvious.
            </p>
          </div>
        </Reveal>
      </section>

      <Reveal className="surface-panel" delay={80}>
        <SectionHeading
          eyebrow="Principles"
          title="The design values shaping this portfolio."
          description="These choices are what move the site away from a practice look and closer to a more elegant final product."
        />
        <div className="principles-list">
          {aboutPrinciples.map((principle, index) => (
            <article key={principle} className="principle-item">
              <span>{index + 1}</span>
              <p>{principle}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <section className="two-column-layout">
        <Reveal className="surface-panel">
          <SectionHeading
            eyebrow="Approach"
            title="A page structure that grows with your work."
            description="The React setup makes it easier to add future projects, replace placeholder text, and keep the website feeling consistent as it evolves."
          />
          <div className="timeline-list">
            {timeline.map((item) => (
              <article key={item.step} className="timeline-item">
                <span className="timeline-item__step">{item.step}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal className="surface-panel" delay={120}>
          <SectionHeading
            eyebrow="Toolkit"
            title="Capabilities this site is designed to express."
            description="A premium portfolio still needs practical foundations. These are the strengths the design points toward."
          />
          <div className="pill-list pill-list--dense">
            {toolkit.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}

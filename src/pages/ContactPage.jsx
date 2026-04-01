import { useState } from "react";
import PageMeta from "../components/PageMeta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { siteConfig } from "../data/siteContent";

export default function ContactPage() {
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) {
      setStatus({
        type: "error",
        message: "Please complete the required fields before sending your message.",
      });
      return;
    }

    if (siteConfig.email.includes("replace-with-your-email")) {
      setStatus({
        type: "error",
        message: "Add your real email in src/data/siteContent.js before using the contact form.",
      });
      return;
    }

    const formData = new FormData(form);
    formData.append("_subject", "New portfolio enquiry");
    formData.append("_template", "table");
    formData.append("_captcha", "false");

    try {
      setIsSubmitting(true);
      setStatus({ type: "", message: "Sending your message..." });

      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(siteConfig.email)}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Unable to send message");
      }

      form.reset();
      setStatus({
        type: "success",
        message: "Thanks, your enquiry has been sent successfully.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: "Something went wrong while sending. Please try again in a moment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <PageMeta title="Contact | Ashu Portfolio" />

      <Reveal className="page-hero">
        <p className="eyebrow">Contact</p>
        <h1>A contact page that feels more personal, more premium, and ready for real enquiries.</h1>
        <p className="page-hero__text">
          Visitors can use the form below to reach your email inbox. Once you replace the placeholder email, this becomes a working enquiry flow through FormSubmit.
        </p>
      </Reveal>

      <section className="contact-layout">
        <Reveal className="surface-panel contact-panel">
          <SectionHeading
            eyebrow="Direct Details"
            title="Start the conversation your way."
            description="Use the mail link, download the resume, or fill the enquiry form. The layout is intentionally calmer to build trust."
          />

          <div className="contact-facts">
            <div>
              <span>Email</span>
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </div>
            <div>
              <span>Location</span>
              <p>{siteConfig.location}</p>
            </div>
            <div>
              <span>Availability</span>
              <p>Open to freelance projects and portfolio builds</p>
            </div>
          </div>

          <a className="button button--ghost" href={siteConfig.resumePath} download>
            Download Resume
          </a>
        </Reveal>

        <Reveal className="surface-panel contact-panel" delay={120}>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="field">
                <span>Your Name</span>
                <input type="text" name="name" placeholder="Enter your full name" required />
              </label>

              <label className="field">
                <span>Email Address</span>
                <input type="email" name="email" placeholder="you@example.com" required />
              </label>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>Company</span>
                <input type="text" name="company" placeholder="Brand or company name" />
              </label>

              <label className="field">
                <span>Project Type</span>
                <select name="projectType" defaultValue="Portfolio Website">
                  <option>Portfolio Website</option>
                  <option>Landing Page</option>
                  <option>Case Study Refresh</option>
                  <option>UI Design Support</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Message</span>
              <textarea
                name="message"
                rows="7"
                placeholder="Tell me about your project, idea, or any question you have..."
                required
              />
            </label>

            <div className="form-actions">
              <button className="button button--solid" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
              <p className={`form-status${status.type ? ` is-${status.type}` : ""}`}>{status.message}</p>
            </div>
          </form>
        </Reveal>
      </section>
    </>
  );
}

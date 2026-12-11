import React from "react";

const hasText = (v) => typeof v === "string" && v.trim();
const nonEmpty = (arr = []) => arr.filter(Boolean);

const ResumePreview = ({ resume, printMode = false }) => {
  const p = resume.personal || {};
  const color = resume.themeColor || "#2563eb";
  const template = resume.template || "modern";

  const section = (title, content) => content ? (
    <section className="resume-section">
      <h3 style={{ color }}>{title}</h3>
      {content}
    </section>
  ) : null;

  return (
    <div className={`resume-paper resume-template-${template} ${printMode ? "resume-print" : ""}`} style={{ fontFamily: resume.font || "Inter" }}>
      <header className="resume-header" style={{ borderColor: color }}>
        <div>
          <h1>{p.fullName || "Your Name"}</h1>
          {hasText(p.headline) && <div className="resume-headline">{p.headline}</div>}
          <div className="resume-contact">
            {[p.email, p.phone, p.location, p.website, p.linkedin, p.github].filter(hasText).map((x, i) => <span key={`${x}-${i}`}>{x}</span>)}
          </div>
        </div>
      </header>

      {section("Professional Summary", hasText(resume.summary) && <p>{resume.summary}</p>)}

      {section("Experience", nonEmpty(resume.experience).some(x => x.company || x.role || x.description) && resume.experience.map((x, i) => (x.company || x.role || x.description) ? (
        <article className="resume-entry" key={i}>
          <div className="resume-entry-top"><strong>{x.role || "Role"}</strong><span>{[x.start, x.end].filter(Boolean).join(" – ")}</span></div>
          {x.company && <div className="resume-muted">{x.company}</div>}
          {x.description && <p>{x.description}</p>}
        </article>
      ) : null))}

      {section("Education", nonEmpty(resume.education).some(x => x.institution || x.degree) && resume.education.map((x, i) => (x.institution || x.degree) ? (
        <article className="resume-entry" key={i}>
          <div className="resume-entry-top"><strong>{x.degree || "Degree"}</strong><span>{[x.start, x.end].filter(Boolean).join(" – ")}</span></div>
          {x.institution && <div className="resume-muted">{x.institution}</div>}
          {x.description && <p>{x.description}</p>}
        </article>
      ) : null))}

      {section("Projects", nonEmpty(resume.projects).some(x => x.name || x.description) && resume.projects.map((x, i) => (x.name || x.description) ? (
        <article className="resume-entry" key={i}>
          <div className="resume-entry-top"><strong>{x.name || "Project"}</strong>{x.link && <span>{x.link}</span>}</div>
          {x.description && <p>{x.description}</p>}
        </article>
      ) : null))}

      {section("Skills", nonEmpty(resume.skills).length > 0 && <div className="resume-chips">{nonEmpty(resume.skills).map((x, i) => <span key={i} style={{ borderColor: color }}>{x}</span>)}</div>)}

      {section("Certifications", nonEmpty(resume.certifications).some(x => x.name) && resume.certifications.map((x, i) => x.name ? (
        <div className="resume-line" key={i}><strong>{x.name}</strong><span>{[x.issuer, x.year].filter(Boolean).join(" • ")}</span></div>
      ) : null))}

      {section("Languages", nonEmpty(resume.languages).length > 0 && <p>{resume.languages.join(" • ")}</p>)}
      {section("Achievements", nonEmpty(resume.achievements).length > 0 && <ul>{resume.achievements.map((x, i) => <li key={i}>{x}</li>)}</ul>)}
      {section("Interests", nonEmpty(resume.interests).length > 0 && <p>{resume.interests.join(" • ")}</p>)}
    </div>
  );
};

export default ResumePreview;

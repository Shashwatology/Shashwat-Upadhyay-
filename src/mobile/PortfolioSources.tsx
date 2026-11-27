import { useState } from "react";
import { BookOpen, BriefcaseBusiness, Cpu, FileText, X } from "lucide-react";
import PortfolioDialog from "./PortfolioDialog";
import { publications } from "../../supabase/functions/_shared/portfolio";

const tracks = [
  {
    name: "Research",
    file: "Research",
    focus: "Publications, research systems and academic experience.",
    icon: BookOpen,
  },
  {
    name: "AI / ML engineering",
    file: "AI_ML",
    focus: "Computer vision, model evaluation and deployed ML systems.",
    icon: Cpu,
  },
  {
    name: "Consulting",
    file: "Consulting",
    focus: "Public-sector transformation, quantitative analysis and strategy.",
    icon: BriefcaseBusiness,
  },
];
export function ResumeLibrary({ onClose }: { onClose: () => void }) {
  return (
    <PortfolioDialog titleId="resume-title" onClose={onClose}>
      <div className="dialog-top">
        <h2 id="resume-title">Choose a résumé</h2>
        <button
          onClick={onClose}
          className="icon-btn push"
          aria-label="Close résumés"
        >
          <X />
        </button>
      </div>
      <div className="resume-library">
        <p className="micro">28 October 2026 · PDF</p>
        {tracks.map((t) => (
          <a
            key={t.file}
            target="_blank"
            rel="noreferrer"
            href={
              import.meta.env.BASE_URL +
              "resumes/Shashwat_" +
              t.file +
              "_Resume_2026-10-28.pdf"
            }
          >
            <t.icon size={21} />
            <span>
              <strong>{t.name}</strong>
              <small>{t.focus}</small>
            </span>
            <FileText size={16} />
          </a>
        ))}
      </div>
    </PortfolioDialog>
  );
}
export function PublicationIndex() {
  const [all, setAll] = useState(false);
  return (
    <section
      id="research"
      className="section-bound research-section publication-section"
    >
      <div className="shell">
        <header className="section-head">
          <div>
            <p className="kicker">
              <i />
              Research index
            </p>
            <h2>
              Selected <em>publications.</em>
            </h2>
          </div>
          <button
            className="line-button"
            onClick={() => setAll(!all)}
            aria-expanded={all}
          >
            {all ? "Show selected" : "All research outputs"}
            <span className="count">{publications.length}</span>
          </button>
        </header>
        <div className="publications">
          {publications.slice(0, all ? publications.length : 3).map((p) => (
            <article
              className={"publication" + (p.imprint ? " feature-chapter" : "")}
              key={p.title}
            >
              <span className="pub-status">{p.status}</span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.venue}</p>
                {p.authors && <p className="chapter-authors">{p.authors}</p>}
                {p.imprint && <p className="chapter-imprint">{p.imprint}</p>}
              </div>
              {p.url && (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={"Read source for " + p.title}
                >
                  {p.imprint ? "Read chapter ↗" : "Source"}
                </a>
              )}
            </article>
          ))}
        </div>
        <p className="provenance">
          <a
            href="https://scholar.google.com/citations?user=ulC0-soAAAAJ"
            target="_blank"
            rel="noreferrer"
          >
            View Google Scholar profile ↗
          </a>
        </p>
      </div>
    </section>
  );
}

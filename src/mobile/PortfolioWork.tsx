import { useState } from "react";
import {
  BookOpen,
  Code2,
  ExternalLink,
  FolderOpen,
  Plus,
  X,
} from "lucide-react";
import { projects } from "../../supabase/functions/_shared/portfolio";
import InstrumentPrint from "./InstrumentPrint";

import PortfolioDialog from "./PortfolioDialog";
import twin from "@/assets/portfolio/digital-twin.webp";
import breathe from "@/assets/portfolio/breathesync.webp";
import prep from "@/assets/portfolio/prepzen.webp";
import sampark from "@/assets/portfolio/sampark.webp";
import wardos from "@/assets/portfolio/wardos.webp";
import paarijaat from "@/assets/portfolio/paarijaat.webp";

const collections = [...new Set(projects.map((project) => project.collection))];

const art: Record<string, string> = {
  "digital-twin": twin,
  breathesync: breathe,
  prepzen: prep,
  sampark,
  wardos,
  paarijaat,
};
const marks: Record<string, [string, string]> = {
  impact: ["IMPACT", "Public transport"],
  nilm: ["NILM", "Grid disturbance"],
  gradify: ["Gradify", "Academic platform"],
  "digital-twin": ["25 km", "Transport corridor"],
  physiofm: ["rPPG", "Optical pulse"],
  sentinelai: ["SSH", "Behavioral signals"],
  breathesync: ["Breathe", "Respiratory monitoring"],
  prepzen: ["PrepZen", "Learning platform"],
  sampark: ["Sampark", "Private messaging"],
  wardos: ["WardOS", "Remote monitoring"],
  paarijaat: ["Paarijaat", "Visual identity"],
};
function Plate({ id }: { id: string }) {
  const [label, desc] = marks[id];
  return (
    <span
      aria-hidden="true"
      className={
        "work-visual work-plate plate-" +
        id +
        (id === "digital-twin" ? " city-print" : "")
      }
    >
      {id === "digital-twin" ? (
        <img className="project-poster" alt="" src={twin} />
      ) : id === "physiofm" || id === "sentinelai" ? (
        <InstrumentPrint pulse={id === "physiofm"} />
      ) : (
        <span className="plate-graph">
          {Array.from({ length: 15 }, (_, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </span>
      )}
      <span className="plate-type">
        <b>{label}</b>
        <small>{desc}</small>
      </span>
      <span className="open-mark">
        <Plus size={16} />
      </span>
    </span>
  );
}
export default function PortfolioWork({
  projectId,
  openCase,
  closeCase,
}: {
  projectId: string;
  openCase: (id: string) => void;
  closeCase: () => void;
}) {
  const active = projects.find((project) => project.id === projectId);
  const [all, setAll] = useState(false);
  return (
    <section id="projects" className="work-section section-bound">
      <div className="shell">
        <header className="section-head">
          <div>
            <p className="kicker">
              <i />
              Project archive
            </p>
            <h2>
              {all ? (
                <>
                  Project <em>index.</em>
                </>
              ) : (
                <>
                  <span className="work-heading-phone">Selected <em>work.</em></span><span className="work-heading-desktop">Case study</span>
                </>
              )}
            </h2>
          </div>
          <button
            className="line-button"
            aria-pressed={all}
            aria-controls="project-browser"
            onClick={() => setAll(!all)}
          >
            {all ? "Show selected" : "View all projects"}{" "}
            <span className="count">{all ? "3" : projects.length}</span>
          </button>
        </header>
        <div id="project-browser">
          {all ? (
            <div className="project-index">
              {collections.map((collection) => (
                <section key={collection} className="index-collection">
                  <h3>
                    <FolderOpen size={18} aria-hidden="true" />
                    {collection}
                  </h3>
                  <ul>
                    {projects
                      .filter((project) => project.collection === collection)
                      .map((project) => (
                        <li key={project.id}>
                          <a
                            href={"#project/" + project.id}
                            aria-haspopup="dialog"
                            onClick={(event) => {
                              if (
                                event.metaKey ||
                                event.ctrlKey ||
                                event.shiftKey ||
                                event.altKey
                              )
                                return;
                              event.preventDefault();
                              openCase(project.id);
                            }}
                          >
                            <span className="index-title">{project.title}</span>
                            <span className="index-tools">{project.tools}</span>
                            <BookOpen size={16} aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="work-grid">
              {projects.slice(0, 3).map((p) => (
                <article key={p.id} className="work-item">
                  <button
                    className="work-open"
                    aria-haspopup="dialog"
                    onClick={() => openCase(p.id)}
                  >
                    <span className="work-field">{p.field}</span>
                    <span className="work-title">{p.title}</span>
                    <span className="work-summary">{p.description}</span>
                    <Plate id={p.id} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
      {active && (
        <PortfolioDialog
          className="case-sheet"
          titleId="project-title"
          onClose={closeCase}
        >
          <div className="dialog-top">
            <span className="kicker">
              <BookOpen size={16} />
              Case notes
            </span>
            <button
              className="icon-btn push"
              onClick={closeCase}
              aria-label="Close case notes"
            >
              <X />
            </button>
          </div>
          <div className="case-body">
            <p className="micro">{active.field}</p>
            <h2 id="project-title">{active.title}</h2>
            <p>{active.detail}</p>
            <p className="case-tools">{active.tools}</p>
            {art[active.id] ? (
              <a
                href={art[active.id]}
                target="_blank"
                rel="noreferrer"
                aria-label={"Open full-size image of " + active.title}
              >
                <img src={art[active.id]} alt={active.alt} />
              </a>
            ) : (
              <Plate id={active.id} />
            )}
            {(active.url || active.repo) && (
              <div className="buttons">
                {active.url && (
                  <a
                    className="btn primary"
                    href={active.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={16} /> Visit project
                  </a>
                )}
                {active.repo && (
                  <a
                    className="btn secondary"
                    href={active.repo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Code2 size={17} /> Source code
                  </a>
                )}
              </div>
            )}
          </div>
        </PortfolioDialog>
      )}
    </section>
  );
}

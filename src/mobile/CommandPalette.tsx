import { useEffect, useRef } from "react";
import { Command } from "cmdk";
import { Search, X } from "lucide-react";
import PortfolioDialog from "./PortfolioDialog";
import {
  contactEmail,
  projects,
  publications,
} from "../../supabase/functions/_shared/portfolio";

export function CommandPalette({
  open,
  onOpen,
  onClose,
  onProject,
  onAsk,
  onPhoneTheme,
  onTerminal,
  onResumes,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: (selection?: () => void) => void;
  onProject: (id: string) => void;
  onAsk: () => void;
  onPhoneTheme: () => void;
  onTerminal: () => void;
  onResumes: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]") && !open) return;
        event.preventDefault();
        if (open) onClose();
        else onOpen();
      }
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [open, onOpen, onClose]);
  const select = onClose;
  if (!open) return null;
  return (
    <PortfolioDialog titleId="commands-title" onClose={() => onClose()}>
      <div className="dialog-top">
        <h2 id="commands-title">Find in portfolio</h2>
        <button
          className="icon-btn push"
          aria-label="Close commands"
          onClick={() => onClose()}
        >
          <X />
        </button>
      </div>
      <Command label="Portfolio commands" className="folio-commands">
        <label>
          <Search size={18} />
          <Command.Input
            ref={input}
            placeholder="Search projects, résumés, and more…"
            aria-label="Search commands"
          />
        </label>
        <Command.List>
          <Command.Empty>No matching commands.</Command.Empty>
          <Command.Group heading="Projects">
            {projects.map((project) => (
              <Command.Item
                key={project.id}
                value={project.title}
                keywords={[project.field, project.tools, project.collection]}
                onSelect={() => select(() => onProject(project.id))}
              >
                {project.title}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Navigate">
            <Command.Item
              keywords={["book", "chapter", "IGI", "publication", "DOI"]}
              onSelect={() =>
                select(() => {
                  location.hash = "research";
                })
              }
            >
              {publications[0].title}
            </Command.Item>
            <Command.Item
              keywords={["internship", "AI development", "experience"]}
              onSelect={() =>
                select(() => {
                  location.hash = "experience";
                })
              }
            >
              Starvox Labs · AI/ML Intern
            </Command.Item>
            {Object.entries({
              hero: "Home",
              projects: "Projects",
              research: "Research",
              experience: "Experience",
              skills: "Skills",
              writing: "Writing",
              connect: "Contact",
            }).map(([id, label]) => (
              <Command.Item
                key={id}
                onSelect={() =>
                  select(() => {
                    location.hash = id;
                    document.getElementById(id)?.scrollIntoView();
                  })
                }
              >
                Go to {label}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Actions">
            <Command.Item onSelect={() => select(onAsk)}>
              Ask Shashwat
            </Command.Item>
            <Command.Item
              keywords={["resume", "CV", "research", "AI/ML", "consulting"]}
              onSelect={() => select(onResumes)}
            >
              Choose a résumé
            </Command.Item>
            <Command.Item
              onSelect={() =>
                select(() => {
                  location.href = "mailto:" + contactEmail;
                })
              }
            >
              Email Shashwat
            </Command.Item>
            <Command.Item onSelect={() => select(onTerminal)}>
              Open terminal
            </Command.Item>
            <Command.Item
              onSelect={() =>
                select(() => {
                  if (window.matchMedia("(max-width: 690px)").matches) {
                    onPhoneTheme();
                    return;
                  }
                  const light =
                    document.documentElement.classList.toggle("folio-light");
                  try {
                    localStorage.setItem(
                      "theme-mode",
                      light ? "light" : "dark",
                    );
                  } catch {
                    /* Storage is optional. */
                  }
                })
              }
            >
              Toggle theme
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </PortfolioDialog>
  );
}

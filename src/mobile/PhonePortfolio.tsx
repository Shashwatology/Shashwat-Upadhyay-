import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import {
  Camera,
  ChevronDown,
  Linkedin,
  SunMoon,
  Github,
  Files,
  Mail,
  Menu,
  Terminal,
  X,
} from "lucide-react";
import {
  MobileDock,
  MobileProfile,
  PixelMark,
} from "./MobilePortfolio";
import { PublicationIndex, ResumeLibrary } from "./PortfolioSources";
import PortfolioWork from "./PortfolioWork";
import PortfolioSocialLinks from "./PortfolioSocialLinks";
import PortfolioDialog from "./PortfolioDialog";
import PremiumAIBot from "./PremiumAIBot";
import { CommandPalette } from "./CommandPalette";
import { useKonamiCode } from "./useKonamiCode";
import {
  contactEmail,
  experience,
} from "../../supabase/functions/_shared/portfolio";

const Activity = lazy(() => import("./PortfolioActivity"));
const Gallery = lazy(() => import("./PortfolioGallery"));
const TerminalFooter = lazy(() => import("./TerminalFooter"));
const nav = [
  ["Work", "projects"],
  ["Research", "research"],
  ["About", "about"],
];

const notes = [
  [
    "Publication",
    "My first Best Paper Award",
    "https://www.linkedin.com/posts/shashwatupadhyay_scopus-research-innovation-activity-7390887400320864256-dCkg",
  ],
  [
    "Field notes",
    "A summer building digital twins",
    "https://www.linkedin.com/posts/shashwatupadhyay_digitaltwin-urbanmobility-smartcities-activity-7355525141906210816-cNqW",
  ],
];

export default function PhonePortfolio() {
  const root = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  const searchSelection = useRef<(() => void) | null>(null);
  const [phoneDark, setPhoneDark] = useState(
    () => localStorage.getItem("portfolio-phone-theme") === "dark",
  );
  const [panel, setPanel] = useState<
    | "terminal"
    | "chapter"
    | "gallery"
    | "activity"
    | "resumes"
    | null
  >(null);
  const [hash, setHash] = useState(() => location.hash.slice(1));
  const chatOpen = hash === "ask";
  const commandsOpen = hash === "search";
  const pageHash = chatOpen
    ? String(history.state?.chatFrom ?? "")
    : commandsOpen
      ? String(history.state?.searchFrom ?? "")
      : hash;
  const mobileView = pageHash.startsWith("project/")
    ? "projects"
    : pageHash === "projects" || pageHash === "research"
      ? pageHash
      : "hero";
  function togglePhoneTheme() {
    setPhoneDark(!phoneDark);
    localStorage.setItem("portfolio-phone-theme", phoneDark ? "light" : "dark");
  }
  const openSearch = useCallback(() => {
    history.pushState({ searchFrom: location.hash.slice(1) }, "", "#search");
    setHash("search");
  }, []);
  const closeSearch = useCallback((action?: () => void) => {
    searchSelection.current = action ?? null;
    if (typeof history.state?.searchFrom === "string") history.back();
    else location.replace("#hero");
  }, []);
  useEffect(() => {
    if (commandsOpen || !searchSelection.current) return;
    const action = searchSelection.current;
    searchSelection.current = null;
    requestAnimationFrame(action);
  }, [commandsOpen]);
  function setChatOpen(value: boolean) {
    if (value && !chatOpen) {
      history.pushState({ chatFrom: location.hash.slice(1) }, "", "#ask");
      setHash("ask");
    } else if (!value && chatOpen) {
      if (typeof history.state?.chatFrom === "string") history.back();
      else location.replace("#hero");
    }
  }
  function openCase(id: string) {
    history.pushState({ portfolioCase: true }, "", "#project/" + id);
    setHash("project/" + id);
  }
  function closeCase() {
    if (history.state?.portfolioCase) history.back();
    else location.replace("#projects");
  }
  const unlock = useCallback(() => setPanel("chapter"), []);
  useKonamiCode(unlock);
  useEffect(() => {
    const portfolio = root.current;
    if (!portfolio) return;
    const phone = window.matchMedia("(max-width: 690px)");
    let press: {
      control: HTMLElement;
      id: number;
      x: number;
      y: number;
    } | null = null;
    function clearPress() {
      press?.control.removeAttribute("data-touch-pressed");
      press = null;
    }
    function startPress(event: PointerEvent) {
      if (!phone.matches || !event.isPrimary || event.pointerType === "mouse")
        return;
      clearPress();
      const control =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(
              "a[href], button:enabled, summary",
            )
          : null;
      if (!control) return;
      press = {
        control,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
      control.setAttribute("data-touch-pressed", "");
    }
    function movePress(event: PointerEvent) {
      if (
        press?.id === event.pointerId &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8
      )
        clearPress();
    }
    function finishPress(event: PointerEvent) {
      if (press?.id === event.pointerId) clearPress();
    }
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    portfolio.addEventListener("pointerdown", startPress, options);
    window.addEventListener("pointermove", movePress, options);
    window.addEventListener("pointerup", finishPress, options);
    window.addEventListener("pointercancel", finishPress, options);
    window.addEventListener("scroll", clearPress, options);
    window.addEventListener("blur", clearPress, options);
    return () => {
      controller.abort();
      clearPress();
    };
  }, []);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const site = root.current;
      if (!site) return;
      const controls = new AbortController();
      const options = { signal: controls.signal };
      const mark = site.querySelector(".wordmark");
      const letters = mark?.querySelectorAll("path");
      const animateMark = () => {
        if (!letters?.length) return;
        gsap.fromTo(
          letters,
          { y: 3, skewX: -8 },
          {
            y: 0,
            skewX: 0,
            stagger: 0.055,
            duration: 0.38,
            ease: "back.out(1.3)",
            overwrite: true,
          },
        );
      };
      mark?.addEventListener("pointerenter", animateMark, options);
      mark?.addEventListener("focus", animateMark, options);
      site
        .querySelectorAll<HTMLAnchorElement>(
          ".network-list a",
        )
        .forEach((link) => {
          const icon = link.querySelector(".network-mark");
          if (!icon) return;
          const lift = () =>
            gsap.fromTo(
              icon,
              { y: 2 },
              { y: -2, duration: 0.2, ease: "power2.out", overwrite: true },
            );
          const settle = () =>
            gsap.to(icon, { y: 0, duration: 0.2, overwrite: true });
          link.addEventListener("pointerenter", lift, options);
          link.addEventListener("focus", lift, options);
          link.addEventListener("pointerleave", settle, options);
          link.addEventListener("blur", settle, options);
        });
      site
        .querySelectorAll<HTMLDetailsElement>(".career-row")
        .forEach((row) => {
          row.addEventListener(
            "toggle",
            () => {
              const detail = row.querySelector("p");
              if (row.open && detail)
                gsap.fromTo(
                  detail,
                  { y: -5, opacity: 0.3 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.24,
                    clearProps: "transform,opacity",
                    overwrite: true,
                  },
                );
            },
            options,
          );
        });
      return () => {
        controls.abort();
        gsap.killTweensOf(
          site.querySelectorAll(
            ".wordmark path,.network-mark,.career-row p",
          ),
        );
        gsap.set(
          site.querySelectorAll(
            ".wordmark path,.network-mark,.career-row p",
          ),
          { clearProps: "transform,opacity" },
        );
      };
    });
    return () => media.revert();
  }, []);
  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, []);
  useLayoutEffect(() => {
    if (!hash) return;
    const phone = window.matchMedia("(max-width: 690px)").matches;
    if (phone && ["hero", "projects", "research"].includes(hash))
      window.scrollTo({ top: 0, behavior: "instant" });
    else document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
  }, [hash]);
  useLayoutEffect(() => {
    const site = root.current;
    if (!site) return;
    const media = gsap.matchMedia();
    media.add("(max-width: 690px) and (prefers-reduced-motion: no-preference)", (context) => {
      const targets = {
        hero: ".blueprint-identity > *, .overview-lines li, .profile-networks a, .profile-contributions, .phone-feature, .career-row",
        projects: "#projects .section-head, #projects .work-item",
        research: "#research .section-head, #research .publication",
      };
      const observer = new IntersectionObserver((entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
        if (!entering.length) return;
        entering.forEach((element) => observer.unobserve(element));
        context.add(() => {
          gsap.from(entering, {
            y: 14, opacity: 0.62, duration: 0.46,
            stagger: { each: 0.035, amount: Math.min(0.22, entering.length * 0.035) },
            ease: "power3.out", clearProps: "transform,opacity",
          });
        });
      });
      site.querySelectorAll(targets[mobileView]).forEach((element) => observer.observe(element));
      return () => observer.disconnect();
    }, site);
    return () => media.revert();
  }, [mobileView]);
  useEffect(() => {
    if (!menu) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest(".topbar"))
        setMenu(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [menu]);
  return (
    <div className={"folio" + (phoneDark ? " phone-dark" : "")} ref={root}>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="shell nav-inner">
          <a
            className="wordmark"
            href="#hero"
            aria-label="Shashwat Upadhyay, home"
          >
            <PixelMark />
          </a>
          <div className="phone-header-tools">
            <a
              href="https://github.com/Shashwatology"
              aria-label="Shashwat on GitHub"
              target="_blank"
              rel="noreferrer"
            >
              <Github size={17} />
            </a>
            <button
              aria-label="Dark appearance"
              aria-pressed={phoneDark}
              onClick={togglePhoneTheme}
            >
              <SunMoon size={17} />
            </button>
          </div>
          <button
            ref={menuButton}
            className="mobile-menu icon-btn"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-nav"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          {menu && (
            <nav
              id="mobile-nav"
              className="mobile-nav"
              aria-label="Mobile navigation"
            >
              {[
                ...nav,
                ["Contact", "connect"],
                ["Experience", "experience"],
                ["Skills", "skills"],
              ].map(([name, id]) => (
                <a key={id} href={"#" + id} onClick={() => setMenu(false)}>
                  {name}
                </a>
              ))}
              <button
                onClick={() => {
                  setMenu(false);
                  setPanel("resumes");
                }}
              >
                Résumés
              </button>
            </nav>
          )}
        </div>
      </header>
      <main id="main-content" tabIndex={-1} data-mobile-view={mobileView}>
        <section id="hero" className="hero shell">
          <MobileProfile
            dark={phoneDark}
            openPhoto={() => setPanel("gallery")}
            openActivity={() => setPanel("activity")}
            featured={() => openCase("digital-twin")}
            resumes={() => setPanel("resumes")}
          />
        </section>
        <PortfolioWork
          projectId={hash.startsWith("project/") ? hash.slice(8) : ""}
          openCase={openCase}
          closeCase={closeCase}
        />
        <PublicationIndex />
        <section id="about" className="section-bound about-section">
          <div className="shell">
            <header className="section-head">
              <div>
                <p className="kicker">
                  <i />
                  About Shashwat
                </p>
                <h2>
                  <span className="mobile-about-title">About</span>
                </h2>
              </div>
            </header>
            <div className="about-grid">
              <div>
                <p className="about-lead">
                  My work starts with something I can observe. A traffic
                  corridor in Jaipur. A signal from a wearable. A page a machine
                  can’t yet read.
                </p>
                <p>
                  I study Data Science at IIT Madras and Cyber Security at Shah
                  & Anchor Kutchhi Engineering College. Away from the screen, I
                  keep a camera close and make time for music.
                </p>
              </div>
              <div className="degree-list">
                <span className="micro">Education</span>
                <p>
                  <strong>IIT Madras</strong>BS · Data Science & Applications ·
                  2023–2028
                </p>
                <p>
                  <strong>SAKEC, Mumbai</strong>BVoc · Cyber Security ·
                  2024–2028
                </p>
                <button
                  className="line-button"
                  onClick={() => setPanel("resumes")}
                >
                  Explore the résumés
                </button>
              </div>
            </div>
            <div id="experience" className="career">
              <div>
                <p className="kicker">
                  <i />
                  Experience
                </p>
                <h3>In the field</h3>
              </div>
              <div>
                {experience.map((e) => (
                  <details className="career-row" key={e.place + e.role}>
                    <summary>
                      <span>
                        <strong>{e.place}</strong>
                        <small>{e.role}</small>
                      </span>
                      <span className="career-date">{e.dates}</span>
                      <ChevronDown size={17} />
                    </summary>
                    <p>{e.note}</p>
                  </details>
                ))}
              </div>
            </div>
            <div id="skills" className="skills-line">
              <h3>Toolkit</h3>
              <p>
                Python · PyTorch · Computer vision · OCR · Unity 3D · React ·
                SQL · MQTT
              </p>
            </div>
          </div>
        </section>
        <section id="writing" className="section-bound notes-section">
          <div className="shell">
            <header className="section-head">
              <div>
                <p className="kicker">
                  <i />
                  Writing
                </p>
                <h2>
                  Field <em>notes.</em>
                </h2>
              </div>
            </header>
            <div className="notes-grid desk-papers">
              <button
                className="resume-stack"
                aria-haspopup="dialog"
                onClick={() => setPanel("resumes")}
              >
                <Files size={23} />
                <strong>Curriculum vitae</strong>
                <span>Research · AI/ML · Consulting</span>
                <small>Open résumés</small>
              </button>
              {notes.map(([type, title, url]) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  <span className="micro">{type}</span>
                  <h3>{title}</h3>
                  <span className="note-source">
                    <Linkedin size={15} />
                    Read on LinkedIn
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <footer id="connect">
          <div className="shell">
            <p className="kicker">
              <i />
              Contact
            </p>
            <h2>
              Let’s <em>talk.</em>
            </h2>
            <a className="contact-address" href={"mailto:" + contactEmail}>
              {contactEmail}
            </a>
            <PortfolioSocialLinks placement="footer" />
            <div className="footer-base">
              <span>© {new Date().getFullYear()} Shashwat Upadhyay</span>
              <button onClick={() => setPanel("gallery")}>
                <Camera size={16} />
                Photo & film journal
              </button>
              <button onClick={() => setPanel("activity")}>
                GitHub activity
              </button>
              <button onClick={() => setPanel("terminal")}>
                <Terminal size={16} /> Terminal
              </button>
              <a href="#hero">Back to top</a>
            </div>
          </div>
        </footer>
      </main>
      <PremiumAIBot openCase={openCase} open={chatOpen} setOpen={setChatOpen} />
      <MobileDock
        active={mobileView}
        ask={() => setChatOpen(true)}
        search={openSearch}
      />
      {panel === "resumes" && <ResumeLibrary onClose={() => setPanel(null)} />}
      <CommandPalette
        open={commandsOpen}
        onOpen={openSearch}
        onClose={closeSearch}
        onProject={openCase}
        onAsk={() => setChatOpen(true)}
        onPhoneTheme={togglePhoneTheme}
        onResumes={() => setPanel("resumes")}
        onTerminal={() => setPanel("terminal")}
      />
      {panel === "terminal" && (
        <PortfolioDialog
          titleId="terminal-heading"
          onClose={() => setPanel(null)}
        >
          <div className="dialog-top">
            <h2 id="terminal-heading">Portfolio terminal</h2>
            <button
              className="icon-btn push"
              aria-label="Close terminal"
              onClick={() => setPanel(null)}
            >
              <X />
            </button>
          </div>
          <Suspense fallback={<p>Loading terminal…</p>}>
            <TerminalFooter onUnlockSecret={unlock} />
          </Suspense>
        </PortfolioDialog>
      )}
      {panel === "activity" && (
        <Suspense fallback={null}>
          <Activity onClose={() => setPanel(null)} />
        </Suspense>
      )}
      {panel === "gallery" && (
        <Suspense fallback={null}>
          <Gallery onClose={() => setPanel(null)} />
        </Suspense>
      )}
      {panel === "chapter" && (
        <PortfolioDialog
          titleId="chapter-heading"
          onClose={() => setPanel(null)}
        >
          <div className="dialog-top">
            <span className="micro">Hidden chapter</span>
            <button
              className="icon-btn push"
              aria-label="Close chapter"
              onClick={() => setPanel(null)}
            >
              <X />
            </button>
          </div>
          <div className="case-body">
            <h2 id="chapter-heading">The invisible researcher.</h2>
            <p>
              My first research paper examined an IoMT wearable for remote
              patient monitoring. It received the Best Paper Award at DASDA.
            </p>
            <a
              className="line-button"
              href={notes[0][2]}
              target="_blank"
              rel="noreferrer"
            >
              Read the story
            </a>
          </div>
        </PortfolioDialog>
      )}
    </div>
  );
}

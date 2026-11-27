import { useEffect, useState, type CSSProperties } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  Clock3,
  Code2,
  ChevronRight,
  Check,
  Copy,
  FileText,
  Expand,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  UserRound,
} from "lucide-react";
import ProfileBlueprint from "./ProfileBlueprint";
import jaipurPoster from "@/assets/portfolio/digital-twin.webp";
import illustratedAvatar from "@/assets/portfolio/shashwat-portrait-glasses.webp";
import ContributionCalendar from "./ContributionCalendar";
import PortfolioSocialLinks from "./PortfolioSocialLinks";
import { contactEmail } from "../../supabase/functions/_shared/portfolio";

export function PixelMark() {
  return (
    <svg
      className="pixel-mark"
      aria-hidden="true"
      viewBox="0 0 60 28"
      fill="currentColor"
    >
      <path d="M7 1h20l-4 5H9L6 9l2 2h12l5 5v5l-6 6H0l4-5h13l3-3-2-3H6l-5-5V7Z" />
      <path d="M32 1h6l-3 18 2 3h9l3-3 3-18h6l-4 21-6 5H33l-5-6Z" />
    </svg>
  );
}
function indiaTime() {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}
export function MobileProfile({
  resumes,
  featured,
  openPhoto,
  openActivity,
  dark,
}: {
  resumes: () => void;
  featured: () => void;
  openPhoto: () => void;
  openActivity: () => void;
  dark: boolean;
}) {
  const [clock, setClock] = useState(indiaTime);
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => {
    if (!copyStatus) return;
    const timer = window.setTimeout(() => setCopyStatus(""), 2200);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus("Email copied");
    } catch {
      setCopyStatus("Copy unavailable");
    }
  }
  useEffect(() => {
    const t = window.setInterval(() => setClock(indiaTime()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="mobile-profile blueprint-profile">
      <ProfileBlueprint dark={dark} />
      <div id="profile-overview" className="blueprint-identity">
        <button
          type="button"
          className="blueprint-avatar"
          aria-label="View Shashwat’s illustrated portrait"
          aria-haspopup="dialog"
          onClick={openPhoto}
        >
          <img src={illustratedAvatar} alt="" width="832" height="832" />
          <span className="portrait-expand" aria-hidden="true"><Expand size={12} /></span>
        </button>
        <div>
          <h1>Shashwat Upadhyay</h1>
          <p>
            I build digital twins
            <br />
            and study biosignals.
          </p>
        </div>
      </div>
      <div className="hatch-line" aria-hidden="true" />
      <ul className="overview-lines">
        <li>
          <Code2 />
          <span>
            AI/ML Intern at <strong>Starvox Labs</strong>
          </span>
        </li>
        <li>
          <MapPin />
          <span>Mumbai, India</span>
        </li>
        <li>
          <Clock3 />
          <span>
            {clock} <small>India Standard Time</small>
          </span>
        </li>
        <li className="email-row">
          <a className="profile-action" href={"mailto:" + contactEmail}>
            <Mail aria-hidden="true" />
            <span>{contactEmail}</span>
          </a>
          <button
            type="button"
            className="copy-mail"
            aria-label="Copy email address"
            onClick={copyEmail}
          >
            {copyStatus === "Email copied" ? (
              <Check size={15} />
            ) : (
              <Copy size={15} />
            )}
          </button>
          <span className="copy-status" role="status">
            {copyStatus}
          </span>
        </li>
        <li>
          <button
            className="profile-action"
            onClick={resumes}
            aria-haspopup="dialog"
          >
            <FileText aria-hidden="true" />
            <span>Research, AI/ML &amp; consulting résumés</span>
          </button>
        </li>
      </ul>
      <PortfolioSocialLinks placement="profile" />
      <ContributionCalendar openActivity={openActivity} />
      <button
        className="phone-feature"
        onClick={featured}
        aria-haspopup="dialog"
      >
        <img src={jaipurPoster} width={44} height={46} alt="" />
        <span>
          <small>Featured project</small>
          <strong>Jaipur digital twin</strong>
        </span>
        <ChevronRight size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
export function MobileDock({
  active,
  ask,
  search,
}: {
  active: string;
  ask: () => void;
  search: () => void;
}) {
  const items = [
    { id: "hero", name: "Profile", icon: UserRound },
    { id: "projects", name: "Work", icon: BriefcaseBusiness },
    { id: "research", name: "Papers", icon: BookOpen },
  ];
  return (
    <div className="phone-toolbelt">
      <button
        type="button"
        className="phone-search"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          search();
        }}
      >
        <Search size={16} aria-hidden="true" /> Search…
      </button>
      <nav
        className="profile-dock"
        aria-label="Profile navigation"
        style={
          {
            "--dock-index": Math.max(
              0,
              items.findIndex((item) => item.id === active),
            ),
          } as CSSProperties
        }
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={"#" + item.id}
            aria-label={item.name}
            title={item.name}
            aria-current={active === item.id ? "page" : undefined}
          >
            <item.icon size={16} />
            <span>{item.name}</span>
          </a>
        ))}
        <button
          onClick={ask}
          aria-haspopup="dialog"
          aria-label="Ask"
          title="Ask"
        >
          <MessageCircle size={16} />
          <span>Ask</span>
        </button>
      </nav>
    </div>
  );
}

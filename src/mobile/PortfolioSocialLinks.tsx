import { featuredProfiles } from "../../supabase/functions/_shared/portfolio";

const sprite = import.meta.env.BASE_URL + "icons/profile-networks.svg";

export default function PortfolioSocialLinks({ placement }: { placement: "profile" | "footer" }) {
  return (
    <nav
      className={"network-list " + (placement === "profile" ? "profile-networks" : "social-links")}
      aria-label={placement === "profile" ? "Social profiles" : "Connect with Shashwat"}
    >
      {featuredProfiles.map(([name, url]) => (
        <a key={name} data-network={name} aria-label={name} href={url} target="_blank" rel="noopener noreferrer">
          <svg className="network-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <use href={sprite + "#" + name.toLowerCase().replace(/\s+/g, "")} />
          </svg>
          <span className="network-name" aria-hidden="true">{name}</span>
        </a>
      ))}
    </nav>
  );
}

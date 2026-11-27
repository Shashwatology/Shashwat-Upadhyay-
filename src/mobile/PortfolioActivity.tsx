import { useEffect, useState } from "react";
import { X } from "lucide-react";
import PortfolioDialog from "./PortfolioDialog";
import ContributionCalendar from "./ContributionCalendar";

type Activity = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
};
const labels: Record<string, string> = {
  PushEvent: "Pushed changes",
  CreateEvent: "Created a ref",
  WatchEvent: "Starred a repository",
  PullRequestEvent: "Pull request activity",
  IssuesEvent: "Issue activity",
  IssueCommentEvent: "Commented on an issue",
  ForkEvent: "Forked a repository",
  ReleaseEvent: "Release activity",
};

export default function PortfolioActivity({
  onClose,
}: {
  onClose: () => void;
}) {
  const [events, setEvents] = useState<Activity[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => controller.abort(), 8000);
    (async () => {
      try {
        const res = await fetch(
          "https://api.github.com/users/Shashwatology/events/public?per_page=5",
          { signal: controller.signal },
        );
        if (!res.ok) throw Error("GitHub unavailable");
        const result: Activity[] = await res.json();
        if (active) {
          setEvents(result);
          setState("ready");
        }
      } catch {
        if (active) setState("failed");
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <PortfolioDialog titleId="activity-heading" onClose={onClose}>
      <div className="dialog-top">
        <h2 id="activity-heading">Public GitHub activity</h2>
        <button
          className="icon-btn push"
          aria-label="Close activity"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      <ContributionCalendar />
      <div className="case-body">
        <div aria-live="polite">
          {state === "loading" && <p>Fetching public activity…</p>}
          {state === "failed" && (
            <p>GitHub’s activity feed is unavailable right now.</p>
          )}
          {state === "ready" && events.length === 0 && (
            <p>No recent public events.</p>
          )}
          {state === "ready" &&
            events.map((event) => (
              <p key={event.id} className="activity-row">
                <span className="micro">
                  {new Date(event.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span>
                  {labels[event.type] || "Repository activity"} ·{" "}
                  <a
                    href={"https://github.com/" + event.repo.name}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {event.repo.name}
                  </a>
                </span>
              </p>
            ))}
        </div>
        <a
          className="line-button"
          href="https://github.com/Shashwatology"
          target="_blank"
          rel="noreferrer"
        >
          Visit GitHub profile
        </a>
      </div>
    </PortfolioDialog>
  );
}

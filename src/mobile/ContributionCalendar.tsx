import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import calendar from "@/assets/portfolio/contribution-calendar.json";

const firstDay = Date.parse(calendar.start + "T00:00:00Z");
const month = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});
const end = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(calendar.end + "T00:00:00Z"));
const weekLabels = calendar.weeks.map((_, i) => {
  const sunday = new Date(firstDay + i * 7 * 86400000);
  return sunday.getUTCDate() <= 7 ? month.format(sunday) : "";
});

const dayLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const days = calendar.counts.map((count, index) => ({
  count,
  date: dayLabel.format(firstDay + index * 86400000),
}));

export default function ContributionCalendar({
  openActivity,
}: {
  openActivity?: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const day = selected === null ? null : days[selected];
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // The profile also mounts on desktop. Wait until its phone view has a width.
    const observer = new ResizeObserver(() => {
      if (el.clientWidth) {
        el.scrollLeft = el.scrollWidth;
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <figure className="profile-contributions">
      <header className="calendar-head">
        <h2>
          <Github size={16} aria-hidden="true" /> GitHub
        </h2>
        {openActivity ? (
          <button type="button" onClick={openActivity} aria-haspopup="dialog">
            Recent activity <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <a
            href="https://github.com/Shashwatology"
            target="_blank"
            rel="noreferrer"
          >
            @Shashwatology <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
      </header>
      <div
        ref={scroller}
        className="calendar-scroll"
        role="region"
        tabIndex={0}
        aria-label={`GitHub contribution calendar, ${calendar.total} contributions from ${calendar.start} to ${calendar.end}. Tap a day or use the arrow keys to explore.`}
        onKeyDown={(event) => {
          const offsets: Record<string, number> = {
            ArrowLeft: -7,
            ArrowRight: 7,
            ArrowUp: -1,
            ArrowDown: 1,
          };
          if (!(event.key in offsets)) return;
          event.preventDefault();
          const next = Math.max(
            0,
            Math.min(
              days.length - 1,
              (selected ?? days.length - 1) + offsets[event.key],
            ),
          );
          setSelected(next);
          event.currentTarget
            .querySelector(`[data-day="${next}"]`)
            ?.scrollIntoView({ block: "nearest", inline: "nearest" });
        }}
        onPointerOver={(event) => {
          const cell =
            event.target instanceof HTMLElement
              ? event.target.dataset.day
              : undefined;
          if (cell !== undefined && event.pointerType !== "touch")
            setSelected(Number(cell));
        }}
        onClick={(event) => {
          const cell =
            event.target instanceof HTMLElement
              ? event.target.dataset.day
              : undefined;
          if (cell !== undefined) setSelected(Number(cell));
        }}
      >
        <div className="calendar-weeks" aria-hidden="true">
          {calendar.weeks.map((week, index) => (
            <div className="calendar-week" key={index}>
              <span>{weekLabels[index]}</span>
              {Array.from(week, (level, day) => (
                <i
                  key={day}
                  data-level={level}
                  data-day={index * 7 + day}
                  data-selected={selected === index * 7 + day || undefined}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <a
          href="https://github.com/Shashwatology?tab=overview"
          target="_blank"
          rel="noreferrer"
        >
          {calendar.total} GitHub contributions
        </a>
        <span aria-live="polite">
          {day
            ? `${day.date} · ${day.count} ${day.count === 1 ? "contribution" : "contributions"}`
            : `Through ${end}`}
        </span>
      </figcaption>
    </figure>
  );
}

import {
  contactEmail,
  experience,
  projects,
  publications,
  type Turn,
} from "../../supabase/functions/_shared/portfolio";

export interface PortfolioReply {
  content: string;
  source: string;
  spokenContent?: string;
  links?: { label: string; url: string }[];
  projectId?: string;
  topic?: "chapter" | "starvox";
}
export type ChatMessage = Turn & Partial<Omit<PortfolioReply, "content">>;
type Track = "AI_ML" | "Consulting" | "Research";

function trackFor(text: string): Track | undefined {
  if (/consulting|consultant|strategy/i.test(text)) return "Consulting";
  if (/ai\s*[/&-]?\s*ml|engineer|recruit|hiring|hire/i.test(text))
    return "AI_ML";
  if (/research|academi|phd|collaborat/i.test(text)) return "Research";
}
function resumeLink(track: Track) {
  return {
    label: (track === "AI_ML" ? "AI/ML" : track) + " résumé",
    url:
      import.meta.env.BASE_URL +
      "resumes/Shashwat_" +
      track +
      "_Resume_2026-10-28.pdf",
  };
}
function visitorName(text: string) {
  if (/\b(?:mera naam kya|my name is what)\b/i.test(text)) return;
  return text.match(
    /\b(?:my name is|call me|mera naam)\s+([\p{L}][\p{L}'’-]{0,30})/iu,
  )?.[1];
}
const aliases: Record<string, RegExp> = {
  "digital-twin":
    /digital twin|jaipur (?:project|twin)|jaipur\s*(?:ka|ke|mein|me)\s*(?:project|twin)/i,
  physiofm: /physio\s*f\s*m/i,
  breathesync: /breathe?\s*sync/i,
  sentinelai: /sentinel\s*ai/i,
};
function projectIn(text: string) {
  const words =
    " " +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim() +
    " ";
  return projects.find((p) => {
    if (p.id === "impact")
      return (
        /\bIMPACT\b/.test(text) ||
        /\bimpact (?:project|framework|architecture)\b|^(?:tell me about )?impact[?.!]*$/i.test(
          text.trim(),
        )
      );
    return (
      words.includes(" " + p.id.replace(/-/g, " ") + " ") ||
      words.includes(" " + p.title.toLowerCase() + " ") ||
      aliases[p.id]?.test(text)
    );
  });
}
const findings: Record<string, [string, string]> = {
  "digital-twin": [
    "One scenario on the 25 km Jaipur corridor reduced simulated peak congestion by 18%. The work informed a JCTSL proposal.",
    "Jaipur ke 25 km corridor ki simulation mein ek scenario se peak congestion 18% kam hua. Is study ka use JCTSL ki transport proposal mein hua.",
  ],
  physiofm: [
    "Shashwat tracked gradients and prediction variance on UBFC-rPPG to investigate why the model stopped learning. He presented the study at SHMS 2026 as Paper 123.",
    "Shashwat ne UBFC-rPPG par gradients aur prediction variance track karke training collapse study kiya. Ye kaam SHMS 2026 mein Paper 123 ke roop mein present hua.",
  ],
};
function note(
  content: string,
  extra: Partial<PortfolioReply> = {},
): PortfolioReply {
  return { source: "Portfolio notes", content, ...extra };
}
export function conversationNote(
  message: string,
  history: ChatMessage[],
): PortfolioReply | undefined {
  const previous = history[history.length - 1];
  const userTurns = [
    message,
    ...history
      .filter((m) => m.role === "user")
      .reverse()
      .map((m) => m.content),
  ];
  const hinglish =
    /\b(kya|kaun|kaise|usme|usmein|isme|kitna|batao|bataiye|mera|kahan|kaunsa|kaunse|kaam|hai|tha|kiya|milegi|bhi)\b/i.test(
      message,
    );
  const track = userTurns.map(trackFor).find(Boolean);
  const name = userTurns.map(visitorName).find(Boolean);
  if (
    /^(?:hi|hii|hey|hello|namaste)(?:\s+(?:there|bro|bhai|shashwat))?[.!?\s]*$/i.test(
      message.trim(),
    )
  )
    return note(
      (name ? "Hi " + name : "Hi") +
        "! I’m Shashwat’s portfolio assistant. Would you like to explore his Jaipur digital twin, his AI work at Starvox Labs, or his latest publication?",
    );
  const followup =
    /\b(it|its|this|that|there|those|used|tools?|stack|results?|outcome|impact|improvement|dataset|repo|source code|case notes|real-world|actual traffic|observed|tell me more|usme|usmein|isme|iska|uska|kitna|aur batao)\b/i.test(
      message,
    );
  const namedProject = projectIn(message);
  if (
    /\b(star\s*vox(?:\s*labs)?|current (?:role|internship|job)|where (?:does (?:he|shashwat(?: upadhyay)?)|do you) (?:currently )?work|internship kahan)\b/i.test(
      message,
    ) ||
    (previous?.topic === "starvox" &&
      /\b(there|wahan|that role|that internship)\b/i.test(message) &&
      !namedProject)
  ) {
    const content = hinglish
      ? "Shashwat Starvox Labs mein AI/ML Intern hain. Wahan unka kaam AI development par hai."
      : "Shashwat is an AI/ML Intern at Starvox Labs, where he works on AI development.";
    const specifics = /stack|tools?|model|clients?|projects?/i.test(message);
    return note(
      content +
        (specifics
          ? " His portfolio hasn’t listed specific Starvox projects or tools yet."
          : ""),
      { topic: "starvox" },
    );
  }
  if (
    /book chapter|semantic drift|latest publication/i.test(message) ||
    (previous?.topic === "chapter" &&
      /\b(doi|link|read it|(?:co-?)?authors?|who (?:else|wrote)|publisher|published|when|kab|kahan)\b/i.test(
        message,
      ))
  ) {
    const chapter = publications.find((p) => p.imprint)!;
    const content = /\bdoi\b/i.test(message)
      ? "The chapter’s DOI is " +
        chapter.url.replace("https://doi.org/", "") +
        "."
      : /co-?authors?|who (?:else|wrote)|authors\b/i.test(message)
        ? "The chapter’s authors are " + chapter.authors + "."
        : hinglish
          ? "Shashwat “" +
            chapter.title +
            "” ke first author hain. IGI Global ne ise 6 November 2026 ko publish kiya."
          : "Shashwat is first author of “" +
            chapter.title +
            "”. " +
            chapter.imprint +
            ".";
    return note(content, {
      source: "Publication record",
      topic: "chapter",
      links: [{ label: "Read the chapter", url: chapter.url }],
    });
  }
  if (/résumé|resume|\bcv\b/i.test(message)) {
    const tracks: Track[] = track
      ? [track]
      : ["AI_ML", "Research", "Consulting"];
    return note(
      track
        ? "Here’s the résumé for the " +
            (track === "AI_ML" ? "AI/ML engineering" : track.toLowerCase()) +
            " track."
        : "Shashwat has three résumés. Choose the one closest to your work.",
      { links: tracks.map(resumeLink) },
    );
  }
  if (/contact|reach (?:him|out)|email/i.test(message))
    return note(
      "You can reach Shashwat at " +
        contactEmail +
        " for collaborations and project enquiries.",
      { links: [{ label: "Email Shashwat", url: "mailto:" + contactEmail }] },
    );
  const position = experience.find(
    (job) =>
      message.toLowerCase().includes(job.place.toLowerCase()) ||
      (job.place.includes("Dhanbad") && /dhanbad/i.test(message)),
  );
  if (position && !namedProject)
    return note(
      position.role +
        " at " +
        position.place +
        " (" +
        position.dates +
        "). " +
        position.note,
    );
  if (/\b(award|best paper)\b/i.test(message)) {
    const paper = publications.find((p) => p.venue.includes("Best Paper"))!;
    return note(
      "Shashwat’s paper “" +
        paper.title +
        "” won the Best Paper Award at DASDA in November 2025.",
      { links: [{ label: "Read the paper", url: paper.url }] },
    );
  }
  const project =
    namedProject ||
    (followup &&
    !/\b(paper|publication|education|internship|role)\b/i.test(message)
      ? projects.find((p) => p.id === previous?.projectId)
      : undefined);
  if (project) {
    const extra = { projectId: project.id };
    if (
      /\b(tools?|stack|tech(?:nology|nologies)?|built with|kaunse tools)\b/i.test(
        message,
      )
    ) {
      const stack = project.tools.split(" · ").join(", ");
      return note(
        hinglish
          ? project.title + " mein Shashwat ne " + stack + " use kiye."
          : "For " + project.title + ", Shashwat worked with " + stack + ".",
        extra,
      );
    }
    if (/github|repo|source code/i.test(message))
      return note(
        project.repo
          ? "Here’s Shashwat’s repository for " + project.title + "."
          : "The portfolio has case notes for " +
              project.title +
              ". A public repository isn’t listed.",
        {
          ...extra,
          links: project.repo
            ? [{ label: "Open repository", url: project.repo }]
            : [],
        },
      );
    if (
      project.id === "digital-twin" &&
      /real[- ]world|actual traffic|observed|measured on the road|on the ground/i.test(
        message,
      )
    )
      return note(
        "The 18 percent reduction was measured in the simulation. The portfolio records a proposal for Jaipur’s transport service. It doesn’t report a measured change in real traffic.",
        extra,
      );
    const finding = findings[project.id];
    if (
      finding &&
      (hinglish || /result|outcome|improvement|impact|achieve/i.test(message))
    )
      return note(finding[hinglish ? 1 : 0], extra);
    const details = project.detail
      .replace(/\bI\b/g, "Shashwat")
      .replace(/\bmy\b/g, "his");
    return note(project.description + " " + details, {
      ...extra,
      spokenContent:
        project.id === "digital-twin"
          ? "At MNIT Jaipur, Shashwat used maps and traffic observations to model a 25 kilometre corridor in Unity. In one simulation, peak congestion fell by 18 percent. That work informed a proposal for the city’s transport service."
          : undefined,
    });
  }
  if (/(?:what(?:’s|'s| is) my name|mera naam kya)/i.test(message))
    return note(
      name
        ? "You asked me to call you " + name + "."
        : "What would you like me to call you?",
    );
  const audience =
    /\b(hiring|recruiter|recruiting|i.?m a researcher|i am a researcher|looking to collaborate|research collaboration|consulting role)\b/i.test(
      message,
    );
  if (visitorName(message) || audience) {
    if (track) {
      const focus =
        track === "Consulting"
          ? "the Jaipur digital twin and his work at WorldQuant"
          : track === "Research"
            ? "PhysioFM and his published book chapter on vision–language models"
            : "his AI development at Starvox Labs and his computer vision work at IIT (ISM) Dhanbad";
      const opening = name ? "Hi " + name + ". For " : "For ";
      return note(
        opening +
          (track === "AI_ML" ? "machine learning" : track.toLowerCase()) +
          ", I’d start with " +
          focus +
          ".",
        { links: [resumeLink(track)] },
      );
    }
    if (name)
      return note(
        hinglish
          ? name +
              ", aap Shashwat ke kis project ya research ke baare mein jaanna chahenge?"
          : "Hi " +
              name +
              ". Are you here for Shashwat’s engineering work, research or consulting projects?",
      );
  }
}

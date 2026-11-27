import {
  experience,
  profile,
  research,
  socialProfiles,
} from "../../supabase/functions/_shared/portfolio";

import {
  conversationNote,
  type ChatMessage,
  type PortfolioReply,
} from "./portfolioConversation";

export const suggestions = [
  "How did the Jaipur digital twin work?",
  "What does Shashwat do at Starvox Labs?",
  "Where can I read his book chapter?",
  "How can I contact him?",
];

function portfolioNote(question: string) {
  const q = question.toLowerCase();
  if (/contact|reach him|email|collaborat|hire|hiring/.test(q))
    return profile.contact;
  if (/paper|award|publication/.test(q)) return profile.papers;
  if (/project|built|work samples|portfolio work/.test(q))
    return "Start with the Jaipur digital twin, a Unity model of a real transport corridor. Other selected work includes PhysioFM for physiological signal research and SentinelAI for defensive anomaly detection. Open Selected work for the case notes.";
  if (/research|working on/.test(q))
    return (
      "His research explores " +
      research.map((r) => r.name.toLowerCase()).join(", ") +
      ". " +
      profile.papers
    );
  if (/skill|stack|tools|language|technolog/.test(q)) return profile.skills;
  if (/study|studies|education|degree|college|university/.test(q))
    return profile.education;
  if (/intern|experience|worldquant|dhanbad|mnit/.test(q))
    return (
      experience
        .map((e) => e.place + " — " + e.role + " (" + e.dates + ")")
        .join(". ") + "."
    );
  if (/who is|about him|about shashwat|introduc|based|where.*from/.test(q))
    return profile.intro + " " + profile.education;
  return "My portfolio notes cover Shashwat’s projects, research, education, skills and contact details. Try “Tell me about BreatheSync” or “Which paper won an award?”";
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
const publicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;
const useLocalModel = import.meta.env.DEV && __LOCAL_CHAT__;
export const hasModel = !!(supabaseUrl && publicKey) || useLocalModel;

export async function getPortfolioReply(
  message: string,
  history: ChatMessage[],
  signal: AbortSignal,
): Promise<PortfolioReply> {
  const answer = conversationNote(message, history);
  if (answer) return answer;
  const namedProfiles = socialProfiles.filter(([name]) =>
    name !== "X"
      ? message.toLowerCase().includes(name.toLowerCase())
      : /\b(?:twitter|x profile)\b/i.test(message),
  );
  if (
    namedProfiles.length &&
    /link|profile|account|find|connect|scholar|where/i.test(message)
  ) {
    return {
      content: "You can find Shashwat here.",
      source: "Portfolio profiles",
      links: namedProfiles.map(([label, url]) => ({ label, url })),
    };
  }
  const fallback = () => ({
    content: portfolioNote(message),
    source: "Portfolio notes",
  });
  if (!hasModel) return fallback();
  try {
    const useCloud = Boolean(supabaseUrl && publicKey);
    const endpoint = useCloud
      ? supabaseUrl + "/functions/v1/chat"
      : "/api/local-chat";
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (useCloud) {
      headers.apikey = publicKey;
      // Legacy anon keys are JWTs. Publishable keys belong only in the apikey header.
      if (publicKey.split(".").length === 3)
        headers.Authorization = "Bearer " + publicKey;
    }
    const result = await fetch(endpoint, {
      method: "POST",
      headers,
      signal,
      body: JSON.stringify({
        message,
        conversationHistory: history
          .slice(-6)
          .map(({ role, content }) => ({ role, content })),
      }),
    });
    if (!result.ok) return fallback();
    const data = await result.json();
    if (typeof data.reply === "string" && data.reply.trim())
      return {
        content: data.reply.trim(),
        source: useCloud ? "AI assistant" : "Local AI",
      };
  } catch {
    /* A portfolio answer is still available if the model is unreachable. */
  }
  return fallback();
}

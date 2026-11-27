export const contactEmail = "shashwatology.s@gmail.com";
export const featuredProfiles = [
  ["LinkedIn", "https://www.linkedin.com/in/shashwatupadhyay/"],
  ["GitHub", "https://github.com/Shashwatology"],
  ["TryHackMe", "https://tryhackme.com/p/shashwatology.s"],
  ["LeetCode", "https://leetcode.com/u/shashwatology/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=ulC0-soAAAAJ"],
  ["ResearchGate", "https://www.researchgate.net/profile/Shashwat-Upadhyay-2"],
  ["Instagram", "https://www.instagram.com/_shashwatology/"],
] as const;

export const socialProfiles = [
  ...featuredProfiles,
  ["Medium", "https://medium.com/@shashwatology.s"],
  ["X", "https://x.com/_Shashwatology"],
] as const;

export const publications = [
  {
    title:
      "Semantic Drift Before Inference: A Preprocessing Attack Surface in Vision–Language Models",
    status: "Published chapter",
    venue:
      "Adaptive Defense and Intelligent Security Architectures for AI-Driven Cybersecurity",
    authors:
      "Shashwat Anil Kumar Upadhyay, Sargam Bijendra Sharma, Rohan Appasaheb Borgalli and Rupali Vairagade",
    imprint: "IGI Global Scientific Publishing · 6 Nov 2026 · pp. 171–202",
    url: "https://doi.org/10.4018/979-8-2600-5116-0.ch006",
  },
  {
    title:
      "An IoMT-Based Wearable Prototype for Sustainable Remote Patient Monitoring",
    status: "Published",
    venue: "DASDA · November 2025 · Best Paper Award",
    url: "https://www.researchgate.net/publication/397178065_An_IoMT-Based_Wearable_Prototype_Sustainable_Remote_Patient_Monitoring",
  },
  {
    title:
      "Protocol-Driven Framework for Implementing an Integrated Multimodal Transportation System in Jaipur, India",
    status: "Published",
    venue: "IAUC proceedings · August 2026 · p. 122",
    url: "https://in.linkedin.com/in/shashwatupadhyay",
  },
  {
    title:
      "PhysioFM: A Diagnostic Framework for Transformer-Based Remote Photoplethysmography",
    status: "Presented",
    venue: "SHMS · October 2026 · Paper 123",
    url: "https://github.com/Shashwatology/PhysioFM",
  },
  {
    title: "Technology Intervention for an Efficient Judicial System",
    status: "Published",
    venue: "Conference paper · July 2025 · With Y. Jain",
    url: "https://www.researchgate.net/publication/394205684_Technology_Intervention_for_an_Efficient_Judicial_System",
  },
  {
    title:
      "Attention-Augmented Hybrid Architectures for Low-Resolution Image Classification",
    status: "Under review",
    venue: "ICAN submission",
    url: "",
  },
  {
    title:
      "SentinelAI: Adaptive Behavioral Risk Framework for Real-Time SSH Threat Detection",
    status: "Under review",
    venue: "Security systems manuscript",
    url: "https://github.com/Shashwatology/SentinelAI",
  },
  {
    title:
      "Do Grid-Edge Disturbances Compound? A Factorial Study of NILM under PV, EV, and Voltage Deviation",
    status: "In preparation",
    venue: "Manuscript · SANKET listed as the target venue",
    url: "",
  },
];

export const experience = [
  {
    place: "Starvox Labs",
    role: "AI/ML Intern",
    dates: "Current",
    note: "I work on AI development as an AI/ML intern at Starvox Labs.",
  },
  {
    place: "MNIT Jaipur",
    role: "Researcher, AMRUT Centre",
    dates: "May 2025 – present",
    note: "Working on intelligent transport under Prof. Nand Kumar. The IMPACT architecture connects public transit, ticketing and mobility interoperability for a JCTSL systems proposal.",
  },
  {
    place: "IIT (ISM) Dhanbad",
    role: "Machine Learning Research Intern",
    dates: "Nov – Dec 2025",
    note: "Developed YOLOv8 and segmentation pipelines for a scientific imaging corpus of over 12,000 samples. The AI/ML résumé reports an accuracy improvement from 81% to 92% and 96% OCR extraction accuracy over more than 5,000 documents.",
  },
  {
    place: "WorldQuant",
    role: "Research Consultant",
    dates: "Apr – Sep 2025",
    note: "Used statistical learning to model market signals and evaluate predictive performance.",
  },
  {
    place: "NIT Warangal",
    role: "Summer Research Internship Programme",
    dates: "2025",
    note: "Selected for the Summer Research Internship Programme in data science and machine learning.",
  },
  {
    place: "MNIT Jaipur",
    role: "Summer Research Intern",
    dates: "May – Jul 2024",
    note: "Modelled a transportation corridor in Unity at the AMRUT Centre and contributed to a smart mobility proposal.",
  },
];

export const research = [
  {
    name: "Intelligence for medical wearables",
    field: "Healthcare AI",
    text: "How can a clinician understand a wearable’s prediction while keeping patient data private? I’m exploring explainable models, encrypted data flows and access control for remote monitoring.",
  },
  {
    name: "Watermarking diffusion models",
    field: "Generative models",
    text: "I’m investigating how to embed attribution signals in a model’s latent representation and measure what survives regeneration or fine-tuning.",
  },
  {
    name: "Reading documents visually",
    field: "Computer vision",
    text: "I’m studying how to match a question to a visual region on a page, even when OCR and annotated text are unavailable.",
  },
];

export const projects = [
  {
    id: "digital-twin",
    collection: "Public infrastructure",
    title: "Jaipur digital twin",
    field: "Urban simulation",
    tools: "Unity 3D · Geospatial data",
    description:
      "A 25 km transport corridor model built to test mobility interventions in Jaipur.",
    detail:
      "At MNIT Jaipur’s AMRUT Centre, I combined GIS layers and traffic observations in Unity 3D. A scenario reduced simulated peak congestion by 18%. The work informed a public-transport modernization proposal for JCTSL.",
    alt: "Research poster showing the Jaipur corridor map and traffic simulation",
    url: "",
    repo: "",
  },
  {
    id: "physiofm",
    collection: "Machine learning",
    title: "PhysioFM",
    field: "Physiological signals",
    tools: "PyTorch · Swin-V2 · rPPG",
    description:
      "A diagnostic study of why a video-based heart-rate model stopped learning.",
    detail:
      "Working with the UBFC-rPPG dataset, I monitored gradients and prediction variance to investigate training collapse in a spatial-temporal transformer. The work was presented at SHMS 2026 as Paper 123.",
    alt: "",
    url: "",
    repo: "https://github.com/Shashwatology/PhysioFM",
  },
  {
    id: "sentinelai",
    collection: "Machine learning",
    title: "SentinelAI",
    field: "Defensive machine learning",
    tools: "Isolation Forest · FastAPI · Streamlit",
    description:
      "A behavioral risk model for prioritizing unusual SSH authentication activity.",
    detail:
      "This defensive system scores authentication behavior, compares anomaly-detection baselines and surfaces results for review. The research résumé distinguishes host-authentication and network-flow evaluations.",
    alt: "",
    url: "",
    repo: "https://github.com/Shashwatology/SentinelAI",
  },
  {
    id: "breathesync",
    collection: "Machine learning",
    title: "BreatheSync",
    field: "Healthcare AI",
    tools: "Python · AI · IoT",
    description:
      "A respiratory health platform that brings symptom tracking and voice-based signals together.",
    detail:
      "I built the full-stack monitoring platform, integrated health analytics and connected its interface to secure backend APIs.",
    alt: "BreatheSync respiratory health product interface",
    url: "https://breathesync.vercel.app/",
    repo: "https://github.com/Shashwatology/BreatheSync",
  },
  {
    id: "impact",
    collection: "Public infrastructure",
    title: "IMPACT",
    field: "Public-sector consulting",
    tools: "Public transit · Interoperability",
    description:
      "An open architecture for integrated ticketing and public transport in Jaipur.",
    detail:
      "I proposed a framework connecting digital ticketing and mobility services. The work contributed to a systems proposal for Jaipur City Transport Services Ltd. and appears in the 2026 IAUC proceedings.",
    alt: "",
    url: "",
    repo: "",
  },
  {
    id: "nilm",
    collection: "Machine learning",
    title: "NILM robustness study",
    field: "Time-series research",
    tools: "PyTorch · Seq2Point · UK-DALE",
    description:
      "A controlled study of how solar, EV and voltage disturbances affect load disaggregation.",
    detail:
      "I used a factorial design to separate individual disturbance effects from interactions in a Seq2Point model. The October research résumé lists the manuscript as in preparation.",
    alt: "",
    url: "",
    repo: "",
  },
  {
    id: "gradify",
    collection: "Products and design",
    title: "Gradify",
    field: "Education",
    tools: "Academic productivity · IITM BS",
    description:
      "A team-built academic companion for students in the IIT Madras BS programme.",
    detail:
      "The app brings study materials and review tools together. The team’s launch post credits my contribution to data collection and validation.",
    alt: "",
    url: "https://www.linkedin.com/posts/gtxprime_iitm-iitmbs-datascience-activity-7378317792564887552-5YjO",
    repo: "",
  },
  {
    id: "prepzen",
    collection: "Products and design",
    title: "PrepZen",
    field: "Education",
    tools: "Next.js · React",
    description:
      "Study roadmaps, past exam questions and notes collected in one place for students.",
    detail:
      "The web app organizes learning material around a student’s next task, from choosing a roadmap to revising with previous papers.",
    alt: "PrepZen learning platform homepage",
    url: "https://prepzen.vercel.app/",
    repo: "https://github.com/Shashwatology/Prepzen",
  },
  {
    id: "sampark",
    collection: "Products and design",
    title: "Sampark",
    field: "Private messaging",
    tools: "React · WebSockets",
    description:
      "An identity-based messaging experiment that lets people connect without exchanging phone numbers.",
    detail:
      "The project explores real-time conversations and privacy-conscious identity design.",
    alt: "Sampark private messaging landing page",
    url: "https://sarsh.vercel.app/",
    repo: "https://github.com/Shashwatology/SarSh",
  },
  {
    id: "wardos",
    collection: "Machine learning",
    title: "WardOS",
    field: "Medical wearables",
    tools: "MQTT · IoMT",
    description:
      "A wearable prototype that reports patient signals and sends alerts to ward staff.",
    detail:
      "Sensor readings travel over MQTT. An anomaly-detection workflow flags changes for a nurse to review. The project was presented at a hardware hackathon.",
    alt: "WardOS hardware hackathon presentation poster",
    url: "",
    repo: "",
  },
  {
    id: "paarijaat",
    collection: "Products and design",
    title: "Paarijaat Homestay",
    field: "Visual identity",
    tools: "Brand design",
    description:
      "A visual identity for a homestay in Ayodhya, built around a branching tree mark.",
    detail:
      "The identity pairs a detailed botanical symbol with a high-contrast wordmark.",
    alt: "Paarijaat Homestay identity featuring a tree illustration",
    url: "",
    repo: "",
  },
];

export const profile = {
  intro:
    "Shashwat Upadhyay is a machine learning researcher and product builder based in Mumbai, India. He works on AI development as an AI/ML Intern at Starvox Labs. His research spans computer vision, digital twins and health technology.",
  education:
    "He studies Data Science and Applications at IIT Madras and Cyber Security at Shah & Anchor Kutchhi Engineering College.",
  papers:
    "Shashwat is first author of the published book chapter “Semantic Drift Before Inference: A Preprocessing Attack Surface in Vision–Language Models.” IGI Global published it on 6 November 2026, pages 171–202. DOI: 10.4018/979-8-2600-5116-0.ch006. His IoMT wearable paper won the DASDA Best Paper Award.",
  skills:
    "His toolkit includes Python, PyTorch, YOLO, CNNs, OCR, Unity 3D, React, SQL and MQTT.",
  contact:
    "Email " +
    contactEmail +
    " for research collaborations and project enquiries. His GitHub handle is Shashwatology.",
};

export const portfolioContext = [
  ...Object.values(profile),
  ...socialProfiles.map(([name, url]) => name + ": " + url),
  ...publications.map((p) => [p.title, p.status, p.venue, p.authors, p.imprint, p.url].filter(Boolean).join(". ")),
  ...projects.map(
    (p) =>
      p.title + ": " + p.description + " " + p.detail + " Tools: " + p.tools,
  ),
  ...experience.map(
    (e) => e.place + ", " + e.role + ", " + e.dates + ". " + e.note,
  ),
  ...research.map((r) => r.name + ". " + r.text),
].join("\n");

export type Turn = { role: "user" | "assistant"; content: string };
export function parseQuestion(body: unknown) {
  if (
    !body ||
    typeof body !== "object" ||
    !("message" in body) ||
    typeof body.message !== "string"
  )
    return null;
  const message = body.message.trim();
  if (!message || message.length > 1000) return null;
  const history =
    "conversationHistory" in body && Array.isArray(body.conversationHistory)
      ? body.conversationHistory
      : [];
  const conversationHistory: Turn[] = history
    .slice(-6)
    .filter(
      (turn): turn is Turn =>
        !!turn &&
        (turn.role === "user" || turn.role === "assistant") &&
        typeof turn.content === "string",
    )
    .map((turn) => ({ role: turn.role, content: turn.content.slice(0, 750) }));
  return { message, conversationHistory };
}
export const assistantPrompt =
  "You are Shashwat Upadhyay’s AI portfolio assistant. Visitors asking about your work mean Shashwat’s work. Refer to him by name and use I only for your role as his guide. Use the conversation to resolve follow-ups and remember a name or interest the visitor volunteered. Answer the question in the visitor’s language, including conversational Hinglish. For recruiting, cite relevant work and results. For research, cite a specific project, method or publication. Use the verified notes below for facts and label simulations and publication status precisely. Keep replies to two or three sentences that sound natural when spoken. If the notes lack an answer, say what detail is missing.\n" +
  portfolioContext;

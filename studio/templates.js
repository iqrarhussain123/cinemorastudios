const contact = {
  type: "callout",
  text: "Choose a time",
  caption: "Talk through your next project with Iqrar",
  url: "/booking",
  tone: "pine",
  align: "center",
  motion: "rise",
};
export const templates = {
  Blank: {
    title: "",
    description: "",
    blocks: [{ type: "paragraph", text: "" }],
  },
  "Service overview": {
    title: "Turn one podcast episode into a week of content",
    description:
      "Send us an episode. We’ll pull out the moments that stand on their own and edit them for short-form video.",
    blocks: [
      {
        type: "statement",
        text: "Start with five free clips",
        caption: "Try the edits on your own footage before you commit.",
        tone: "sage",
        align: "center",
      },
      { type: "heading", text: "What to bring" },
      {
        type: "paragraph",
        text: "Bring a link to an episode you’re proud of. Tell us who you’d like to reach and what you want them to remember.",
      },
      {
        type: "faq",
        text: "Can I see examples first?",
        caption:
          "You can watch founder interviews and finished clips on our podcast distribution page.",
      },
      {
        type: "button",
        text: "Browse founder reels",
        url: "/podcast-distribution#case-studies",
      },
      contact,
    ],
  },
  "Project spotlight": {
    title: "Who saw the posts?",
    description:
      "A closer look at audience discovery on LinkedIn, using a year of content performance data.",
    blocks: [
      {
        type: "metric",
        text: "121,312",
        caption: "Impressions in the reporting period",
        tone: "pine",
        align: "center",
        motion: "fade",
      },
      { type: "heading", text: "Beyond existing connections" },
      {
        type: "paragraph",
        text: "LinkedIn attributed 82% of impressions to people outside the account’s network. The posts reached 67,023 members in total.",
      },
      {
        type: "button",
        text: "Explore LinkedIn ghostwriting",
        url: "/ghostwriting-for-linkedin",
      },
    ],
  },
  "Founder guide": {
    title: "How to find a short clip inside a long interview",
    description:
      "Start with a moment your audience will recognize. Then listen for the decision that changed what happened next.",
    blocks: [
      { type: "heading", text: "Find the decision" },
      {
        type: "paragraph",
        text: "Listen for a point where the speaker had two real options. Start the clip just before they name the one they chose.",
      },
      {
        type: "statement",
        text: "Would a new viewer understand the stakes?",
        tone: "cream",
        align: "center",
      },
      { type: "heading", text: "Play it back without the introduction" },
      {
        type: "paragraph",
        text: "Ask a colleague to explain what changed in one sentence. If they need the host’s question to understand the answer, keep it in the cut.",
      },
      contact,
    ],
  },
};

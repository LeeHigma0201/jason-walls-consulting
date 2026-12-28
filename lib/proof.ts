// The three numbers the home page draws as dots. Each one traces to PORTFOLIO-EVIDENCE.md, section 9.
// `dots` is exactly how many dots are drawn. Google and Bing report rounded figures (1.79K, 25.1K).
export type ProofId = "ai" | "google" | "code";
export type Proof = { id: ProofId; tab: string; line1: string; line2: string; caption: string; source: string; alt: string; dots: number };

export const PROOF: Proof[] = [
  {
    id: "ai", tab: "AI", line1: "AI cited my work", line2: "25.1K times.", dots: 25100,
    caption: "Every dot is one. Drag through them.",
    source: "Bing’s count, August 28 to November 27, 2026",
    alt: "Portrait of Jason Walls in a hard hat and sunglasses, drawn with one dot for each time an AI answer cited ChargeRight.",
  },
  {
    id: "google", tab: "Google", line1: "Google sent me", line2: "1.79K clicks.", dots: 1790,
    caption: "Every dot is one click.",
    source: "Search Console, August 30 to November 29, 2026",
    alt: "A giant pointer drawn with one dot for each click from Google search to ChargeRight.",
  },
  {
    id: "code", tab: "Code", line1: "My app passed", line2: "1,583 tests.", dots: 1583,
    caption: "Every dot is one test.",
    source: "ChargeRight, full run, December 27, 2026",
    alt: "Two ChargeRight screens on iPhone, surrounded by one dot for each automated test that passed.",
  },
];

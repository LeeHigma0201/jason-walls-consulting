// Claude courses Jason finished. Each has a completion email from Anthropic Education; dates and source are in PORTFOLIO-EVIDENCE.md, section 10.
// "Introduction to subagents" is left off on purpose: see the same section.
export const COURSES = [
  { group: "Build with it", names: ["Claude Code 101", "Claude Code in Action", "Introduction to agent skills", "Introduction to Claude Cowork"] },
  { group: "Connect it to your tools", names: ["Introduction to Model Context Protocol", "Model Context Protocol: Advanced Topics", "Claude with Amazon Bedrock", "Claude with Google Cloud’s Vertex AI"] },
  { group: "Use it with care", names: ["AI Fluency: Framework & Foundations", "AI Fluency for Builders", "AI Fluency for Small Businesses", "AI Capabilities and Limitations"] },
] as const;

export const COURSE_COUNT = COURSES.reduce((n, c) => n + c.names.length, 0);

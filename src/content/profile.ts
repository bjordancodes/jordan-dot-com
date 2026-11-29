export const profile = {
  name: "Jordan Fjordbak",
  role: "Senior full-stack engineer",
  location: "Dallas, TX",
  headline:
    "I build and run full-stack products: Node.js and TypeScript backends, React and Next.js web apps, and React Native apps.",
  summary:
    "Eight years in, most recently leading engineering at a real estate platform while still writing production code every day. I work with AI coding agents daily, and every project here shows the conversation behind the code.",
  seeking:
    "Looking for a senior individual contributor role, remote or in Dallas–Fort Worth.",
  links: {
    github: "https://github.com/bjordancodes",
    linkedin: "https://www.linkedin.com/in/bjordancodes/",
  },
  stack: [
    "TypeScript",
    "Node.js",
    "React",
    "Next.js",
    "React Native",
    "PostgreSQL",
    "Firebase",
    "Google Cloud",
    "Kubernetes",
    "Vercel",
  ],
};

/** The "Built in the open" section. */
export const projects = {
  intro:
    "Small projects built with an AI coding agent. Each one ships with its build log: the decisions, the conversation, and what every file does.",
  list: [
    {
      name: "This site",
      blurb: "Next.js, TypeScript and Tailwind. The first logged project.",
      hasBuildLog: true,
    },
    {
      name: "First game",
      blurb: "In progress. Playable here, with its own repository and build log.",
      hasBuildLog: false,
    },
  ],
};

export type Role = {
  company: string;
  title: string;
  dates: string;
  blurb: string;
  points: string[];
};

export const experience: Role[] = [
  {
    company: "The Real Time App",
    title: "VP of Technology",
    dates: "2024 – 2026",
    blurb:
      "Hands-on engineering lead for a real estate platform with web and mobile apps for agents, transaction coordinators and their clients. Started as contract backend architect, then joined full-time.",
    points: [
      "Designed the PostgreSQL database and a Firebase layer that keeps three applications in sync.",
      "Built 43 REST APIs as serverless Node.js functions on Vercel.",
      "Shipped the MLS (NTREIS) and Follow Up Boss integrations.",
      "Designed transaction coordinators as a new user type, so one coordinator works across many agents' accounts.",
      "Brought AI agents into the team workflow: Claude Code for implementation, Greptile for pull request review.",
    ],
  },
  {
    company: "Alto",
    title: "Backend Engineer → Senior Engineer → Team Lead",
    dates: "2018 – 2024",
    blurb:
      "Five years at a rideshare company, from backend engineer to leading the business experience team.",
    points: [
      "Built and maintained 100+ Node.js microservices in Express and TypeScript on Kubernetes (Google Cloud).",
      "Led a team of 5 engineers while continuing to ship code.",
      "Owned the B2B web portal; features like vouchers raised B2B utilization 20%.",
      "Set up a new on-call rotation and escalation policies, cutting on-call tickets 40%.",
      "Contributed to the React Native rider and driver apps.",
    ],
  },
];

export const before =
  "Before software I taught high school English in Dallas, which is where I learned to explain complicated things to people who didn't ask to hear them.";

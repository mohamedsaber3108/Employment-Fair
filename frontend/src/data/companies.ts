import type { Company, Booth, Job, Recruiter } from "@/types";

const COMPANY_DEFS: Array<{
  id: string;
  name: string;
  industry: string;
  size: string;
  tier: Company["tier"];
  logo: string;
  hq: string;
  founded: number;
  desc: string;
  values: string[];
  testimonials: Company["culture"]["testimonials"];
}> = [
  {
    id: "co_tahaluf",
    name: "Tahaluf Digital",
    industry: "Technology",
    size: "1,000–5,000",
    tier: "platinum",
    logo: "🟢",
    hq: "Cairo, Egypt",
    founded: 2018,
    desc: "Tahaluf is a joint venture building the digital backbone for Egypt's biggest events and platforms.",
    values: ["Bold", "Inventive", "Collaborative"],
    testimonials: [
      { name: "Layla A.", role: "Software Engineer", quote: "USAM is how I found Tahaluf — best decision I made in college." },
      { name: "Omar S.", role: "Product Designer", quote: "We move fast here, but never alone." },
    ],
  },
  {
    id: "co_aramco_digital",
    name: "Aramco Digital",
    industry: "Energy & Tech",
    size: "5,000+",
    tier: "platinum",
    logo: "🟡",
    hq: "Alexandria, Egypt",
    founded: 2020,
    desc: "Aramco's digital arm — building AI, cloud, and data products for the world's largest energy company.",
    values: ["Integrity", "Excellence", "Citizenship"],
    testimonials: [
      { name: "Hala M.", role: "Data Scientist", quote: "The scale of problems we solve here is unmatched." },
    ],
  },
  {
    id: "co_careem",
    name: "Careem",
    industry: "Technology",
    size: "1,000–5,000",
    tier: "featured",
    logo: "🟢",
    hq: "Giza, Egypt",
    founded: 2012,
    desc: "The Everything App for the greater Middle East. Operating across Egypt and the region.",
    values: ["Be the Owner", "Move Fast", "Win Together"],
    testimonials: [
      { name: "Yousef R.", role: "Backend Engineer", quote: "Real ownership from day one." },
    ],
  },
  {
    id: "co_stc",
    name: "STC Pay",
    industry: "Fintech",
    size: "1,000–5,000",
    tier: "featured",
    logo: "🟣",
    hq: "Cairo, Egypt",
    founded: 2018,
    desc: "Egypt's leading digital wallet, serving millions.",
    values: ["Trust", "Innovation", "Customer Obsession"],
    testimonials: [
      { name: "Salma F.", role: "Mobile Engineer", quote: "Fintech that actually ships." },
    ],
  },
  {
    id: "co_sary",
    name: "Sary",
    industry: "E-commerce",
    size: "500–1,000",
    tier: "basic",
    logo: "🟠",
    hq: "Cairo, Egypt",
    founded: 2018,
    desc: "B2B marketplace connecting small businesses to wholesalers across the GCC.",
    values: ["Ambition", "Hustle", "Empowerment"],
    testimonials: [{ name: "Mariam T.", role: "Analyst", quote: "Felt impact in week one." }],
  },
  {
    id: "co_nana",
    name: "Nana Direct",
    industry: "Grocery Tech",
    size: "500–1,000",
    tier: "basic",
    logo: "🍃",
    hq: "Cairo, Egypt",
    founded: 2016,
    desc: "Online grocery serving Egypt with same-day delivery.",
    values: ["Care", "Speed", "Quality"],
    testimonials: [{ name: "Khalid Z.", role: "Ops Lead", quote: "Real operations, real scale." }],
  },
  {
    id: "co_jahez",
    name: "Jahez",
    industry: "Food Tech",
    size: "500–1,000",
    tier: "basic",
    logo: "🍽️",
    hq: "Cairo, Egypt",
    founded: 2016,
    desc: "Leading food delivery platform across the Kingdom.",
    values: ["Speed", "Reliability", "Community"],
    testimonials: [{ name: "Noura B.", role: "PM", quote: "Customer love is real here." }],
  },
  {
    id: "co_unifonic",
    name: "Unifonic",
    industry: "SaaS / Comms",
    size: "200–500",
    tier: "basic",
    logo: "💬",
    hq: "Cairo, Egypt",
    founded: 2006,
    desc: "Customer engagement platform powering messaging for global brands.",
    values: ["Customer First", "Build It", "Be Bold"],
    testimonials: [{ name: "Tariq H.", role: "Engineer", quote: "Truly remote-friendly." }],
  },
  {
    id: "co_zid",
    name: "Zid",
    industry: "E-commerce SaaS",
    size: "200–500",
    tier: "basic",
    logo: "🛒",
    hq: "Cairo, Egypt",
    founded: 2017,
    desc: "Helping merchants in MENA launch and grow online stores.",
    values: ["Merchant Obsession", "Craft", "Trust"],
    testimonials: [{ name: "Aisha K.", role: "Designer", quote: "We design for real shopkeepers." }],
  },
  {
    id: "co_foodics",
    name: "Foodics",
    industry: "Restaurant Tech",
    size: "500–1,000",
    tier: "basic",
    logo: "🍔",
    hq: "Cairo, Egypt",
    founded: 2014,
    desc: "All-in-one restaurant management platform across MENA.",
    values: ["Hospitality", "Craftsmanship", "Growth"],
    testimonials: [{ name: "Faisal A.", role: "Engineer", quote: "Solving real F&B problems." }],
  },
];

export const MOCK_COMPANIES: Company[] = COMPANY_DEFS.map((c) => ({
  id: c.id,
  name: c.name,
  industry: c.industry,
  size: c.size,
  tier: c.tier,
  logoUrl: c.logo,
  description: c.desc,
  hq: c.hq,
  founded: c.founded,
  boothId: `${c.id}_booth`,
  coverUrl: `https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80&sig=${c.id}`,
  website: `https://${c.id.replace("co_", "")}.example.com`,
  culture: {
    workStyle: c.tier === "platinum" ? "hybrid" : c.tier === "featured" ? "hybrid" : "onsite",
    values: c.values,
    teamSize: c.size === "5,000+" ? 6200 : c.size === "1,000–5,000" ? 1800 : c.size === "500–1,000" ? 740 : 320,
    nationalities: c.tier === "platinum" ? 28 : 12,
    locations: c.tier === "platinum" ? ["Cairo", "Alexandria", "Giza", "London"] : [c.hq.split(",")[0]],
    growthStat: c.tier === "platinum" ? "80% of managers promoted internally" : "Doubled headcount in 2 years",
    benefits: [
      "Competitive salary + equity",
      "Private health insurance",
      "Learning budget",
      "Hybrid work",
      "Relocation support",
    ],
    testimonials: c.testimonials,
    usamAlumniCount: c.tier === "platinum" ? 47 : c.tier === "featured" ? 22 : 8,
  },
}));

// ---- Booths ----
export const MOCK_BOOTHS: Booth[] = MOCK_COMPANIES.map((c, idx) => ({
  id: c.boothId,
  companyId: c.id,
  status: idx % 5 === 0 ? "ready" : "live",
  description: c.description,
  openRoleIds: [`${c.id}_job1`, `${c.id}_job2`, `${c.id}_job3`],
  recruiterIds: [`${c.id}_rec1`, `${c.id}_rec2`],
  chatHours: { open: "09:00", close: "18:00" },
  stats: {
    visitorsTotal: 200 + idx * 90,
    visitorsToday: 30 + idx * 12,
    cvsReceived: 5 + idx * 3,
    meetingsBooked: 2 + idx,
    activeNow: c.tier === "platinum" ? 45 - idx : 8,
  },
}));

// ---- Jobs (3 per company) ----
const JOB_TEMPLATES = [
  {
    suffix: "job1",
    titles: { tech: "Software Engineer", default: "Associate Analyst" },
    desc: "Build production systems alongside senior engineers. Mentorship from day one.",
    required: ["JavaScript", "React", "SQL"],
    nice: ["TypeScript", "AWS", "Docker"],
    type: "full-time" as const,
  },
  {
    suffix: "job2",
    titles: { tech: "Data Scientist", default: "Operations Specialist" },
    desc: "Work with massive datasets to drive product and business decisions.",
    required: ["Python", "SQL", "Statistics"],
    nice: ["ML", "Spark", "Tableau"],
    type: "full-time" as const,
  },
  {
    suffix: "job3",
    titles: { tech: "Product Designer Intern", default: "Marketing Intern" },
    desc: "Summer internship — ship real features and learn from senior designers.",
    required: ["Figma", "Communication"],
    nice: ["Prototyping", "User Research"],
    type: "internship" as const,
  },
];

export const MOCK_JOBS: Job[] = MOCK_COMPANIES.flatMap((c) =>
  JOB_TEMPLATES.map((t) => {
    const isTech = c.industry.toLowerCase().includes("tech") || c.industry.toLowerCase().includes("saas") || c.industry.toLowerCase().includes("fintech");
    return {
      id: `${c.id}_${t.suffix}`,
      companyId: c.id,
      title: isTech ? t.titles.tech : t.titles.default,
      type: t.type,
      workStyle: c.culture.workStyle,
      location: c.hq,
      salaryRange: t.type === "internship" ? undefined : "Competitive",
      experienceLevel: t.suffix === "job3" ? "entry" : "mid",
      description: t.desc,
      requiredSkills: t.required,
      niceToHaveSkills: t.nice,
      postedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      applicationsCount: 30 + Math.floor(Math.random() * 70),
    };
  }),
);

// ---- Recruiters ----
const RECRUITER_NAMES = [
  "Mona Khaled", "Yasmin Ali", "Hassan Omar", "Lina Ibrahim",
  "Karim Saad", "Reem Fahad", "Adel Nasser", "Dina Salim",
];

export const MOCK_RECRUITERS: Recruiter[] = MOCK_COMPANIES.flatMap((c, i) => [
  {
    id: `${c.id}_rec1`,
    companyId: c.id,
    name: RECRUITER_NAMES[i % RECRUITER_NAMES.length],
    title: "Head of Talent",
    role: "admin",
    avatarUrl: `https://i.pravatar.cc/150?img=${i + 5}`,
    assignedJobCategories: ["all"],
    isOnline: true,
  },
  {
    id: `${c.id}_rec2`,
    companyId: c.id,
    name: RECRUITER_NAMES[(i + 3) % RECRUITER_NAMES.length],
    title: "Senior Recruiter",
    role: "recruiter",
    avatarUrl: `https://i.pravatar.cc/150?img=${i + 15}`,
    assignedJobCategories: ["engineering"],
    isOnline: i % 2 === 0,
  },
]);

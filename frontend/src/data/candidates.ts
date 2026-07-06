import type { CandidateProfile, PrivacySettings } from "@/types";
import { calculateProfileScore } from "@/lib/profile-score";

const DEFAULT_PRIVACY: PrivacySettings = {
  publicProfile: true,
  allowEmployerView: true,
  blockedCompanyIds: [],
  showUniversity: true,
  showGraduationYear: true,
  showSkills: true,
  showCareerGoals: true,
  allowAIUsage: true,
};

interface CandidateSeed {
  id: string;
  name: string;
  username: string;
  university: string;
  major: string;
  graduationYear: number;
  completeness: "full" | "partial" | "minimal";
  skills?: string[];
  careerGoals?: string[];
  cv?: boolean;
  linkedin?: boolean;
  avatar?: boolean;
}

const SKILL_POOL = [
  "JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL", "Java",
  "AWS", "Docker", "Figma", "ML", "Statistics", "Spark", "Tableau",
  "Communication", "Prototyping", "User Research", "C++",
];

const GOALS_POOL = [
  "Software Engineer", "Data Scientist", "Product Designer",
  "Operations Specialist", "Marketing Intern", "Backend Engineer",
];

const UNIS = [
  "King Saud University", "Cairo University", "KAUST", "AUB",
  "American University in Cairo", "King Fahd University", "UAEU",
];

function seeds(): CandidateSeed[] {
  const names = [
    "Ahmed Hassan", "Layla Mahmoud", "Omar Saeed", "Sara Khalil",
    "Yousef Tariq", "Mariam Adel", "Noura Sami", "Khalid Nabil",
    "Hala Rami", "Tarek Hisham", "Salma Karim", "Faisal Anas",
    "Aisha Munir", "Rami Bashir", "Dina Faris", "Hassan Walid",
    "Reem Yousri", "Mohamed Galal", "Nada Ezzat", "Adam Sherif",
  ];
  return names.map((name, i) => {
    const completeness: CandidateSeed["completeness"] =
      i < 5 ? "full" : i < 15 ? "partial" : "minimal";
    return {
      id: `cand_${i + 1}`,
      name,
      username: name.toLowerCase().replace(/\s/g, "-"),
      university: UNIS[i % UNIS.length],
      major: i % 3 === 0 ? "Computer Science" : i % 3 === 1 ? "Business Administration" : "Engineering",
      graduationYear: 2025 + (i % 3),
      completeness,
      skills:
        completeness === "full"
          ? SKILL_POOL.slice(i % 4, (i % 4) + 7)
          : completeness === "partial"
          ? SKILL_POOL.slice(0, 3)
          : SKILL_POOL.slice(0, 1),
      careerGoals:
        completeness === "full"
          ? [GOALS_POOL[i % GOALS_POOL.length], GOALS_POOL[(i + 1) % GOALS_POOL.length]]
          : completeness === "partial"
          ? [GOALS_POOL[i % GOALS_POOL.length]]
          : [],
      cv: completeness !== "minimal",
      linkedin: completeness === "full",
      avatar: completeness !== "minimal",
    };
  });
}

export const MOCK_CANDIDATES: CandidateProfile[] = seeds().map((s, i) => {
  const base = {
    id: s.id,
    userId: `user_${s.id}`,
    name: s.name,
    username: s.username,
    avatarUrl: s.avatar ? `https://i.pravatar.cc/300?img=${(i % 40) + 1}` : undefined,
    university: s.university,
    major: s.major,
    graduationYear: s.graduationYear,
    bio: s.completeness === "full"
      ? `${s.major} senior at ${s.university}, looking for opportunities in tech.`
      : undefined,
    skills: s.skills ?? [],
    careerGoals: s.careerGoals ?? [],
    cvFileName: s.cv ? `${s.username}_CV.pdf` : undefined,
    cvStrengthScore: s.cv ? (s.completeness === "full" ? 85 : 62) : undefined,
    linkedinUrl: s.linkedin ? `https://linkedin.com/in/${s.username}` : undefined,
    preferences: {
      jobTypes: (s.completeness === "minimal" ? [] : ["full-time"]) as CandidateProfile["preferences"]["jobTypes"],
      workStyle: (s.completeness === "full" ? ["hybrid", "remote"] : s.completeness === "partial" ? ["hybrid"] : []) as CandidateProfile["preferences"]["workStyle"],
      locations: s.completeness === "minimal" ? [] : ["Cairo", "Alexandria"],
      industries: s.completeness === "full" ? ["Technology", "Fintech"] : s.completeness === "partial" ? ["Technology"] : [],
    },
    profileScore: 0,
    usamPoints: s.completeness === "full" ? 240 : s.completeness === "partial" ? 80 : 20,
    badges: s.completeness === "full" ? ["top_candidate", "early_bird"] : [],
    fairHistory: s.completeness === "full" ? ["evt_ended_winter"] : [],
    privacy: { ...DEFAULT_PRIVACY },
    createdAt: new Date().toISOString(),
  };
  base.profileScore = calculateProfileScore(base);
  return base;
});

export const DEFAULT_CANDIDATE_ID = "cand_1";

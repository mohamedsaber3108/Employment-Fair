export interface Speaker {
  id: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  avatarUrl?: string;
  topics: string[];
}

export const MOCK_SPEAKERS: Speaker[] = [
  {
    id: "spk_1",
    name: "Dr. Layla Haddad",
    title: "Chief People Officer",
    company: "Aramco Digital",
    bio: "20+ years leading talent strategy across MENA's largest enterprises.",
    topics: ["Leadership", "AI in HR", "Future of Work"],
  },
  {
    id: "spk_2",
    name: "Omar Khalil",
    title: "VP of Engineering",
    company: "Careem",
    bio: "Built engineering teams from 5 to 500 across 7 countries.",
    topics: ["Engineering Culture", "Scaling Teams"],
  },
  {
    id: "spk_3",
    name: "Reem Al-Sabah",
    title: "Founder & CEO",
    company: "Tamatem Games",
    bio: "Pioneer of Arabic mobile gaming, scaling content for 250M+ users.",
    topics: ["Entrepreneurship", "Product"],
  },
];

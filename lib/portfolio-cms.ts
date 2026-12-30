import { institutions, restoreTimeline, schoolMedia, timelineMedia } from "./education";
import { HERO_NAME, HERO_ROLE, FLIP_WORDS } from "@/constants/hero-constants";
import { SKILL_CHIPS } from "@/constants/skills-constants";
import { MY_PROJECTS } from "@/constants/projects-constants";
import { EXPERIENCES } from "@/constants/experience-constants";
import { SERVICES } from "@/constants/services-constants";
import { type Project, type Service, type Experience } from "@/types/portfolio-types";

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  url: string;
  imageUrl?: string;
  description: string;
};

export type ContactMethodType =
  | "email"
  | "phone"
  | "github"
  | "linkedin"
  | "whatsapp"
  | "website"
  | "other";

export type ContactMethod = {
  id: string;
  type: ContactMethodType;
  label: string;
  value: string;
  href: string;
  enabled: boolean;
};

export type CmsData = {
  cv?: import("./cv").PortfolioCV;
  profileVersion?: number;
  name: string;
  photoUrl: string;
  email: string;
  role: string;
  prefix: string;
  lead: string;
  subtitle: string;
  availability: string;
  heroWords: string[];
  meteorWords: string[];
  animation: {
    sphere:boolean; walker:boolean; companion:boolean; planets:boolean;
    heroScene:string; aboutScene:string; backgroundPresetVersion?:number; warOverlay?:number;
    enabled: boolean;
    heroAutoFit: boolean;
    nameEnabled: boolean;
    duration: number;
    holdDuration: number;
    rhythm: number;
    fontWeight: number;
    nameDuration: number;
    nameRhythm: number;
    wordCycle: boolean;
    fontLoop: boolean;
    letterMorph: boolean;
    nameFontLoop: boolean;
  };
  skills: string[];
  projectsV2?: boolean;
  projects: Project[];
  services: Service[];
  institutions: Experience[];
  experiences: Experience[];
  certificates: Certificate[];
  socials: { label: string; url: string }[];
  contactMethods: ContactMethod[];
  about: string;
};

export const DEFAULT_CMS: CmsData = {
  profileVersion: 2,
  name: HERO_NAME,
  email: "kanilkanchana98@gmail.com",
  photoUrl: "/profile/kanil-profile.png",
  role: HERO_ROLE,
  prefix: "building",
  lead: "AI Tools",
  subtitle: "From computer vision to backend APIs.",
  availability: "Open to AI/ML, web and backend internships",
  heroWords: FLIP_WORDS,
  meteorWords: ["ML", "YOLO", "ONNX", "PHP", "Python", "Laravel", "React", "Next.js", "JavaScript", "TypeScript", "SQL", "REST API", "Node.js", "HTML", "CSS", "Docker", "Git", "OpenCV", "AI"],
  animation: {
    sphere:true, walker:true, companion:true, planets:true,
    heroScene:"original",aboutScene:"robo-war",backgroundPresetVersion:1,warOverlay:65,
    enabled: true,
    heroAutoFit: true,
    nameEnabled: true,
    duration: 5.5,
    holdDuration: 2.2,
    rhythm: 200,
    fontWeight: 700,
    nameDuration: 10,
    nameRhythm: 420,
    wordCycle: true,
    fontLoop: true,
    letterMorph: true,
    nameFontLoop: true,
  },
  skills: SKILL_CHIPS,
  projects: MY_PROJECTS,
  services: SERVICES,
  institutions,
  experiences: EXPERIENCES,
  certificates: [
    {
      id: "cert-1",
      title: "Certificate in Computer Science with AI",
      issuer: "NIBM",
      year: "",
      url: "",
      description: "Computer Science and AI foundational studies",
    },
    {
      id: "cert-2",
      title: "Computer Graphic Designer — Level 4",
      issuer: "Vocational Training Center — Ruwanwella",
      year: "2023",
      url: "",
      description: "",
    },
  ],
  socials: [{ label: "MovieStream", url: "https://moviestream.my" }],
  contactMethods: [
    {
      id: "contact-email",
      type: "email",
      label: "Email",
      value: "kanilkanchana98@gmail.com",
      href: "mailto:kanilkanchana98@gmail.com",
      enabled: true,
    },
    {
      id: "contact-phone",
      type: "phone",
      label: "Phone",
      value: "",
      href: "",
      enabled: false,
    },
    {
      id: "contact-github",
      type: "github",
      label: "GitHub",
      value: "GitHub",
      href: "",
      enabled: false,
    },
    {
      id: "contact-linkedin",
      type: "linkedin",
      label: "LinkedIn",
      value: "LinkedIn",
      href: "",
      enabled: false,
    },
  ],
  about:
    "I study Computer Science with AI at NIBM. I work on machine learning applications, computer vision and the backend systems that power web and mobile apps.",
};

export function normalizeCms(raw: unknown): CmsData {
  if (!raw || typeof raw !== "object") return DEFAULT_CMS;
  const r = { ...raw } as Partial<CmsData> & {education?:Experience[]};
  if (Array.isArray(r.education) && !Array.isArray(r.institutions)) {
    const old=r.education;
    r.experiences=restoreTimeline(r.experiences ?? [],old);
    const current=old.find(e=>/NIBM/i.test(e.job));
    r.institutions=institutions.map((card,i)=>i===0 ? {
      ...card,logoUrl:current?.logoUrl ?? card.logoUrl,
      campusPhoto:current?.campusPhoto || card.campusPhoto,
      showPhoto:current?.showPhoto ?? true,hidden:current?.hidden
    } : {...card,logoUrl:current?.universityLogo ?? card.logoUrl});
    r.institutions.push(...old.filter(e=>e!==current && (e.logoUrl || e.campusPhoto)));
  }
  delete r.education;
  if (!r.profileVersion) {
    if (r.role === "Web & Backend Developer") r.role = HERO_ROLE;
    if (r.lead === "Web Apps") r.lead = DEFAULT_CMS.lead;
    if (r.subtitle === "Reliable, scalable digital solutions." || r.subtitle === "web & backend systems.") r.subtitle = DEFAULT_CMS.subtitle;
    if (r.availability === "Open to Web & Backend Internship Opportunities") r.availability = DEFAULT_CMS.availability;
    if (r.about === "I'm studying Computer Science with AI at NIBM and focus on practical web development, Laravel/PHP backends, databases and Python experiments.") r.about = DEFAULT_CMS.about;
    if (Array.isArray(r.heroWords)) r.heroWords = [...new Set([...FLIP_WORDS, ...r.heroWords])];
    if (Array.isArray(r.meteorWords)) r.meteorWords = [...new Set(["ML","YOLO","ONNX",...r.meteorWords])];
    if (Array.isArray(r.skills)) r.skills = [...new Set([...SKILL_CHIPS.slice(0,7), ...r.skills])];
    if (Array.isArray(r.services)) {
      const original = r.services;
      const previous = original.find(s=>s.title==="Python & AI Experiments");
      if (previous) {
        const nextId = Math.max(...original.map(s=>s.id))+1;
        r.services = [
          {...SERVICES[3], id:previous.id, icon:previous.icon},
          {...SERVICES[4], id:nextId},
          ...original.filter(s=>s!==previous),
          {...SERVICES[5], id:nextId+1},
        ];
      }
    }
  }
  return {
    ...DEFAULT_CMS,
    ...r,
    animation: {
      ...DEFAULT_CMS.animation,
      ...(r.animation ?? {}),
      aboutScene: !r.animation?.backgroundPresetVersion && r.animation?.aboutScene === "nebula"
        ? "robo-war"
        : r.animation?.aboutScene ?? DEFAULT_CMS.animation.aboutScene,
      backgroundPresetVersion: 1,
      warOverlay: typeof r.animation?.warOverlay === "number" && Number.isFinite(r.animation.warOverlay)
        ? Math.min(100, Math.max(0, Math.round(r.animation.warOverlay)))
        : 65,
    },
    heroWords:
      Array.isArray(r.heroWords) && r.heroWords.length
        ? r.heroWords.filter((x) => typeof x === "string").slice(0, 15)
        : DEFAULT_CMS.heroWords,
    meteorWords:
      Array.isArray(r.meteorWords) && r.meteorWords.length
        ? r.meteorWords.filter((x) => typeof x === "string" && x.trim()).slice(0, 40)
        : DEFAULT_CMS.meteorWords,
    skills: Array.isArray(r.skills) ? r.skills : DEFAULT_CMS.skills,
    projectsV2: r.projectsV2 === true,
    projects: Array.isArray(r.projects) ? r.projects : DEFAULT_CMS.projects,
    services: Array.isArray(r.services) ? r.services : DEFAULT_CMS.services,
    certificates: Array.isArray(r.certificates)
      ? r.certificates
      : DEFAULT_CMS.certificates,
    institutions: Array.isArray(r.institutions)?r.institutions.map(schoolMedia):institutions,
    experiences: Array.isArray(r.experiences)
      ? r.experiences.map(timelineMedia)
      : DEFAULT_CMS.experiences,
    socials: Array.isArray(r.socials) ? r.socials : DEFAULT_CMS.socials,
    contactMethods: Array.isArray(r.contactMethods)
      ? r.contactMethods
      : DEFAULT_CMS.contactMethods,
  };
}

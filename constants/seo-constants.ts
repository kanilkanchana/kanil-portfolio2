import { HERO_LOCATION, HERO_NAME, HERO_ROLE } from "./hero-constants";
import { CONTACT_EMAIL, MY_SOCIALS } from "./social-constants";
export const SITE_URL = "https://www.kanilkanchana.site";
export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
export const SITE_NAME = `${HERO_NAME} | ${HERO_ROLE}`;
export const SITE_TITLE = SITE_NAME;
export const SITE_DESCRIPTION = "Explore Kanil Kanchana’s AI and machine learning projects, from vehicle detection with YOLO and ONNX to image processing in Python, alongside web apps and backend APIs.";
export const SITE_TAGLINE = "AI, machine learning, computer vision and web development.";
export const OG_IMAGE = "/og.jpg";
export const OG_IMAGE_ALT = `${HERO_NAME} portfolio`;
export const OG_LOCALE = "en_US";
export const OG_IMAGES = [{url: OG_IMAGE, width: 1200, height: 630, alt: OG_IMAGE_ALT}];
export const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "";
export const SITE_KEYWORDS = [HERO_NAME,"Web Developer","Backend Developer","Laravel","PHP","Python","AI","Machine Learning","Computer Vision","YOLO","ONNX","Node.js",HERO_LOCATION,"Sri Lanka","Internship"];
export const HOME_TITLE = "Kanil Kanchana | AI/ML & Backend Developer Portfolio";
export const HOME_DESCRIPTION = "Explore Kanil Kanchana’s portfolio of computer vision, Laravel and full-stack web projects. View project details, download my CV or get in touch.";
export const ADMIN_TITLE = "Contact submissions";
export const ADMIN_DESCRIPTION = "Private contact inbox, requires Supabase setup.";
export const ADMIN_LOGIN_TITLE = "Sign in";
export const ADMIN_LOGIN_DESCRIPTION = "Sign in to your contact inbox.";
export const SITE_SECTIONS = [
{name:"Home",hash:"#home",description:`${HERO_NAME} portfolio`},
{name:"About",hash:"#about",description:`About ${HERO_NAME}`},
{name:"Services",hash:"#services",description:"Computer vision, machine learning, web and backend development"},
{name:"Work",hash:"#work",description:"Projects"},
{name:"Contact",hash:"#contact",description:"Contact options"},
] as const;
export const SOCIAL_PROFILES = Array.from(new Set([...MY_SOCIALS.map((s)=>s.href), "https://www.linkedin.com/in/kanil-kanchana-4a8441191/", "https://github.com/kanilkanchana"]));
export const CONTACT_POINT_EMAIL = CONTACT_EMAIL;

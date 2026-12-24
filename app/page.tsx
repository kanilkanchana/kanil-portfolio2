import { JsonLd } from "@/components/seo/json-ld";
import {publicEducation} from "@/lib/education";
import { type Metadata } from "next";
import { loadCms } from "@/lib/portfolio-cms-loader";
import { publicProjects } from "@/lib/project-display";
import { HomePage } from "@/components/portfolio/home-page";
import { HERO_NAME } from "@/constants/hero-constants";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  OG_IMAGES,
  OG_LOCALE,
  SITE_NAME,
  SITE_URL,
} from "@/constants/seo-constants";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "profile",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    locale: OG_LOCALE,
    images: OG_IMAGES,
    firstName: HERO_NAME.split(" ")[0],
    lastName: HERO_NAME.split(" ").slice(1).join(" "),
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: OG_IMAGES,
  },
};

export const dynamic = "force-dynamic";
export default async function Home() {
  const data = await loadCms();
  return <><JsonLd /><HomePage data={{ ...data, cv: data.cv?.visible ? {...data.cv,path:""} : undefined, experiences: data.experiences.filter(e=>!e.hidden).map(publicEducation), institutions: data.institutions.filter(e=>!e.hidden).map(publicEducation), projects: publicProjects(data.projects) }} /></>;
}

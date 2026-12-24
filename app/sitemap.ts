import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/seo-constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL + "/" }];
}

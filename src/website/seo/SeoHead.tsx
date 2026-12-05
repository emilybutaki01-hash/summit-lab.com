import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import seoConfig from "./seo-pages.json";

type SeoPage = (typeof seoConfig.pages)[number];

const pageByPath = new Map<string, SeoPage>(
  seoConfig.pages.map((page) => [page.path, page]),
);

function addOrUpdateMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

function addOrUpdateCanonical(url: string | null) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.append(element);
  }
  element.href = url;
}

function metadataForPath(pathname: string): SeoPage | null {
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const exactMatch = pageByPath.get(normalizedPath);
  if (exactMatch) return exactMatch;

  const dynamicPage = seoConfig.pages.find((page) => {
    if (page.path === "/trainings") return normalizedPath.startsWith("/trainings/");
    if (page.path === "/consultancy") return normalizedPath.startsWith("/consultancy/");
    if (page.path === "/gallery") return normalizedPath.startsWith("/gallery/");
    if (page.path === "/blog") return normalizedPath.startsWith("/blog/");
    return false;
  });

  if (!dynamicPage) return null;
  const slug = normalizedPath.split("/").filter(Boolean).at(-1);
  const readableSlug = slug
    ?.replace(/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

  return readableSlug
    ? {
        ...dynamicPage,
        title: `${readableSlug.replace(/\b\w/g, (letter) => letter.toUpperCase())} | ${dynamicPage.title.split(" | ").at(-1)}`,
      }
    : dynamicPage;
}

export function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = metadataForPath(pathname);
    const title = page?.title ?? "Page not found | Summit Lab Training & Consultancy";
    const description = page?.description ?? "The requested Summit Lab page could not be found.";
    const canonical = page
      ? `${seoConfig.siteUrl}${pathname === "/" ? "/" : pathname.replace(/\/+$/, "")}`
      : null;
    const image = `${seoConfig.siteUrl}${seoConfig.image}`;

    document.title = title;
    addOrUpdateMeta("name", "description", description);
    addOrUpdateMeta("name", "robots", page ? "index, follow" : "noindex, follow");
    addOrUpdateCanonical(canonical);
    addOrUpdateMeta("property", "og:type", "website");
    addOrUpdateMeta("property", "og:site_name", "Summit Lab Training & Consultancy");
    addOrUpdateMeta("property", "og:title", title);
    addOrUpdateMeta("property", "og:description", description);
    addOrUpdateMeta("property", "og:image", image);
    if (canonical) addOrUpdateMeta("property", "og:url", canonical);
    else document.head.querySelector('meta[property="og:url"]')?.remove();
    addOrUpdateMeta("name", "twitter:card", "summary_large_image");
    addOrUpdateMeta("name", "twitter:title", title);
    addOrUpdateMeta("name", "twitter:description", description);
    addOrUpdateMeta("name", "twitter:image", image);
  }, [pathname]);

  return null;
}

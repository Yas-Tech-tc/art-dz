import { SITE_URL } from "../config";

export function getImageUrl(path) {
  if (typeof path !== "string" || path.length === 0) return null;
  if (path.startsWith("https://")) return path;
  if (path.startsWith("/") && !path.startsWith("//")) return SITE_URL ? `${SITE_URL}${path}` : null;
  return null;
}

export function getImages(product) {
  const all = [product.imageUrl, ...(product.images ?? [])].filter(Boolean);
  return [...new Set(all)].map(getImageUrl).filter(Boolean);
}
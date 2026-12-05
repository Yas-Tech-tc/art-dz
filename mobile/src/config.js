export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";
export const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL ?? "";

if (!API_URL.startsWith("https://")) {
  console.warn("EXPO_PUBLIC_API_URL doit commencer par https:// (voir le fichier .env).");
}
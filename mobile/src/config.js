export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "https://art-z-api.onrender.com/api";
export const SITE_URL =
  process.env.EXPO_PUBLIC_SITE_URL || "https://art-dz.vercel.app";

if (!API_URL.startsWith("https://")) {
  console.warn("EXPO_PUBLIC_API_URL doit commencer par https:// (voir le fichier .env).");
}

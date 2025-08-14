import { z } from "zod";
const ManifestItem = z.object({
  persona: z.enum(["hypatia","hectae","hella"]),
  style: z.string(),
  file: z.string(),
  url: z.string().url(),
  width: z.number(),
  height: z.number(),
  alt: z.string(),
  license: z.string().optional(),
  version: z.string()
});
export type ManifestItem = z.infer<typeof ManifestItem>;
export type Persona = "hypatia"|"hectae"|"hella";

function baseUrl() {
  if (process.env.STORAGE_BACKEND === "firebase")
    return `https://storage.googleapis.com/${process.env.FIREBASE_PROJECT_ID}.appspot.com`;
  const host = process.env.AVATAR_CDN_HOST;
  return host ? `https://${host}` : `https://storage.googleapis.com/${process.env.AVATAR_BUCKET}`;
}

export async function fetchManifest(): Promise<ManifestItem[]> {
  const res = await fetch(`${baseUrl()}/avatars/manifest.v1.json`, { cache: "no-store" });
  if (!res.ok) throw new Error(`manifest ${res.status}`);
  const json = await res.json(); const arr = z.array(ManifestItem).parse(json);
  return arr;
}

export function selectAvatar(manifest:ManifestItem[], persona:Persona) {
  return manifest.find(m=>m.persona===persona && m.style==="welcoming-realistic");
}

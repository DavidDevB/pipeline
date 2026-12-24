// Adresse IP du visiteur, telle que transmise par l'hébergeur (Vercel) ; null si elle est inconnue.
import { headers } from "next/headers";

export async function readClientIp(): Promise<string | null> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || null;
}

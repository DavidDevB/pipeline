// Cookie de session : lecture, écriture, et garde des pages réservées aux connectés.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, type User } from "@/services/auth.service";

export const SESSION_COOKIE = "pipeline_session";

export async function readSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function writeSessionCookie(token: string, expiresAt: Date): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

// Utilisateur connecté, ou redirection vers la connexion.
export async function requireUser(): Promise<User> {
  const user = await getSessionUser(await readSessionToken());
  if (!user) redirect("/connexion");
  return user;
}

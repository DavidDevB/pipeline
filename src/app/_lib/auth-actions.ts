"use server";

import { redirect } from "next/navigation";
import type { AuthFormState } from "@/components/auth-form";
import {
  signIn,
  signOut,
  signUp,
  type AuthError,
  type AuthResult,
} from "@/services/auth.service";
import { readClientIp } from "./client-ip";
import {
  clearSessionCookie,
  readSessionToken,
  writeSessionCookie,
} from "./session";

const messages: Record<AuthError, string> = {
  email_invalide: "Saisis une adresse e-mail valide.",
  mot_de_passe_trop_court: "Le mot de passe doit faire au moins 8 caractères.",
  email_deja_utilise: "Un compte existe déjà avec cet e-mail.",
  identifiants_invalides: "E-mail ou mot de passe incorrect.",
  trop_de_tentatives: "Trop de tentatives de connexion. Réessaie dans 15 minutes.",
};

async function finish(result: AuthResult): Promise<AuthFormState> {
  if (!result.ok) return { error: messages[result.error] };
  await writeSessionCookie(result.token, result.expiresAt);
  redirect("/stock");
}

function credentials(formData: FormData) {
  return { email: formData.get("email"), password: formData.get("password") };
}

export async function signUpAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  return finish(await signUp(credentials(formData)));
}

export async function signInAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  return finish(await signIn({ ...credentials(formData), ip: await readClientIp() }));
}

export async function logoutAction(): Promise<void> {
  const token = await readSessionToken();
  if (token) await signOut(token);
  await clearSessionCookie();
  redirect("/connexion");
}

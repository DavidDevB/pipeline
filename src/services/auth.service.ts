// Règles métier des comptes : inscription, connexion, sessions.
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { clearAttempts, recordAttempt } from "@/data/login-attempt.repository";
import {
  deleteSession,
  findSessionUser,
  insertSession,
} from "@/data/session.repository";
import { findUserByEmail, insertUser, type User } from "@/data/user.repository";

export type { User };

export type AuthError =
  | "email_invalide"
  | "mot_de_passe_trop_court"
  | "email_deja_utilise"
  | "identifiants_invalides"
  | "trop_de_tentatives";

export type AuthResult =
  | { ok: true; user: User; token: string; expiresAt: Date }
  | { ok: false; error: AuthError };

const MIN_PASSWORD_LENGTH = 8;
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY_LENGTH = 64;

// Connexion : nombre de tentatives permises par période, pour un même compte et pour une même IP.
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_ACCOUNT = 10;
const MAX_ATTEMPTS_PER_IP = 30;

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

function parseEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return EMAIL.test(email) ? email : null;
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const key = await scryptAsync(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(key, expected);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function openSession(user: User): Promise<AuthResult> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await insertSession({ tokenHash: hashToken(token), userId: user.id, expiresAt });
  return { ok: true, user, token, expiresAt };
}

export async function signUp(input: {
  email: unknown;
  password: unknown;
}): Promise<AuthResult> {
  const email = parseEmail(input.email);
  if (!email) return { ok: false, error: "email_invalide" };

  const password = input.password;
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: "mot_de_passe_trop_court" };
  }

  if (await findUserByEmail(email)) {
    return { ok: false, error: "email_deja_utilise" };
  }

  // Le compte peut avoir été créé entre la vérification et l'insertion (inscriptions simultanées).
  const user = await insertUser({ email, passwordHash: await hashPassword(password) });
  if (!user) return { ok: false, error: "email_deja_utilise" };
  return openSession(user);
}

// Clé hachée : ni l'e-mail ni l'IP ne sont enregistrés en clair.
function attemptKey(kind: "compte" | "ip", value: string): string {
  return createHash("sha256").update(`${kind}:${value}`).digest("hex");
}

// Compte la tentative avant de vérifier le mot de passe, pour que des essais simultanés soient tous comptés.
// L'IP passe d'abord : une IP bloquée ne peut plus faire bloquer d'autres comptes.
async function isAttemptAllowed(email: string, ip: string | null): Promise<boolean> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ATTEMPT_WINDOW_MS);
  if (ip && (await recordAttempt(attemptKey("ip", ip), now, expiresAt)) > MAX_ATTEMPTS_PER_IP) {
    return false;
  }
  const attempts = await recordAttempt(attemptKey("compte", email), now, expiresAt);
  return attempts <= MAX_ATTEMPTS_PER_ACCOUNT;
}

export async function signIn(input: {
  email: unknown;
  password: unknown;
  ip: string | null;
}): Promise<AuthResult> {
  const email = parseEmail(input.email);
  const password = input.password;
  if (!email || typeof password !== "string") {
    return { ok: false, error: "identifiants_invalides" };
  }

  if (!(await isAttemptAllowed(email, input.ip))) {
    return { ok: false, error: "trop_de_tentatives" };
  }

  const account = await findUserByEmail(email);
  if (!account || !(await verifyPassword(password, account.passwordHash))) {
    return { ok: false, error: "identifiants_invalides" };
  }

  await clearAttempts(attemptKey("compte", email));
  return openSession({ id: account.id, email: account.email });
}

export async function getSessionUser(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  return findSessionUser(hashToken(token), new Date());
}

export async function signOut(token: string): Promise<void> {
  await deleteSession(hashToken(token));
}

// Accès aux comptes en base : lire et écrire, sans règle métier.
import { getDb, type Db } from "./db";

export type User = { id: number; email: string };
export type UserWithPassword = User & { passwordHash: string };

export function userRepository(db: Db) {
  return {
    // Crée le compte, ou renvoie null si l'e-mail est déjà pris (même en cas d'inscriptions simultanées).
    async insertUser(user: { email: string; passwordHash: string }): Promise<User | null> {
      const result = await db.execute({
        sql: `INSERT INTO users (email, password_hash) VALUES (?, ?)
              ON CONFLICT (email) DO NOTHING
              RETURNING id, email`,
        args: [user.email, user.passwordHash],
      });
      const row = result.rows[0];
      return row ? { id: Number(row.id), email: String(row.email) } : null;
    },

    async findUserByEmail(email: string): Promise<UserWithPassword | null> {
      const result = await db.execute({
        sql: "SELECT id, email, password_hash FROM users WHERE email = ?",
        args: [email],
      });
      const row = result.rows[0];
      if (!row) return null;
      return {
        id: Number(row.id),
        email: String(row.email),
        passwordHash: String(row.password_hash),
      };
    },
  };
}

const app = async () => userRepository(await getDb());

export const insertUser = async (user: { email: string; passwordHash: string }) =>
  (await app()).insertUser(user);
export const findUserByEmail = async (email: string) =>
  (await app()).findUserByEmail(email);

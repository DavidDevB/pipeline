// Compteurs de tentatives de connexion : lire, écrire, supprimer, sans règle métier.
import { getDb, type Db } from "./db";

export function loginAttemptRepository(db: Db) {
  return {
    // Ajoute une tentative et renvoie le total de la clé, en une transaction (sans perte si plusieurs
    // arrivent en même temps). `expiresAt` ne sert qu'à la première : les suivantes ne la repoussent pas.
    async recordAttempt(key: string, now: Date, expiresAt: Date): Promise<number> {
      const [, result] = await db.batch(
        [
          {
            sql: "DELETE FROM login_attempts WHERE expires_at <= ?",
            args: [now.toISOString()],
          },
          {
            sql: `INSERT INTO login_attempts (key, count, expires_at) VALUES (?, 1, ?)
                  ON CONFLICT (key) DO UPDATE SET count = count + 1
                  RETURNING count`,
            args: [key, expiresAt.toISOString()],
          },
        ],
        "write",
      );
      return Number(result.rows[0].count);
    },

    async clearAttempts(key: string): Promise<void> {
      await db.execute({ sql: "DELETE FROM login_attempts WHERE key = ?", args: [key] });
    },
  };
}

const app = async () => loginAttemptRepository(await getDb());

export const recordAttempt = async (key: string, now: Date, expiresAt: Date) =>
  (await app()).recordAttempt(key, now, expiresAt);
export const clearAttempts = async (key: string) => (await app()).clearAttempts(key);

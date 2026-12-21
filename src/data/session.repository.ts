// Accès aux sessions en base : lire, écrire, supprimer, sans règle métier.
import { getDb, type Db } from "./db";
import type { User } from "./user.repository";

export type NewSession = { tokenHash: string; userId: number; expiresAt: Date };

export function sessionRepository(db: Db) {
  return {
    async insertSession(session: NewSession): Promise<void> {
      await db.execute({
        sql: "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
        args: [session.tokenHash, session.userId, session.expiresAt.toISOString()],
      });
    },

    // Utilisateur d'une session non expirée à la date `now`, sinon null.
    async findSessionUser(tokenHash: string, now: Date): Promise<User | null> {
      const result = await db.execute({
        sql: `SELECT users.id, users.email FROM sessions
              JOIN users ON users.id = sessions.user_id
              WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
        args: [tokenHash, now.toISOString()],
      });
      const row = result.rows[0];
      return row ? { id: Number(row.id), email: String(row.email) } : null;
    },

    async deleteSession(tokenHash: string): Promise<void> {
      await db.execute({
        sql: "DELETE FROM sessions WHERE token_hash = ?",
        args: [tokenHash],
      });
    },
  };
}

const app = async () => sessionRepository(await getDb());

export const insertSession = async (session: NewSession) =>
  (await app()).insertSession(session);
export const findSessionUser = async (tokenHash: string, now: Date) =>
  (await app()).findSessionUser(tokenHash, now);
export const deleteSession = async (tokenHash: string) =>
  (await app()).deleteSession(tokenHash);

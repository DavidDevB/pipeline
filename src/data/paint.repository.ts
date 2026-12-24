// Accès aux peintures en base : lire et écrire, sans règle métier.
import { getDb, type Db } from "./db";

export type Paint = { id: number; color: string; quantity: number };

type Row = Record<string, unknown>;

function toPaint(row: Row): Paint {
  return {
    id: Number(row.id),
    color: String(row.color),
    quantity: Number(row.quantity),
  };
}

export function paintRepository(db: Db) {
  return {
    async insertPaint(userId: number, paint: Omit<Paint, "id">): Promise<Paint> {
      const result = await db.execute({
        sql: "INSERT INTO paints (user_id, color, quantity) VALUES (?, ?, ?) RETURNING id, color, quantity",
        args: [userId, paint.color, paint.quantity],
      });
      return toPaint(result.rows[0]);
    },

    async findPaintByColor(userId: number, color: string): Promise<Paint | null> {
      const result = await db.execute({
        sql: "SELECT id, color, quantity FROM paints WHERE user_id = ? AND color = ?",
        args: [userId, color],
      });
      return result.rows[0] ? toPaint(result.rows[0]) : null;
    },

    async listPaints(userId: number): Promise<Paint[]> {
      const result = await db.execute({
        sql: "SELECT id, color, quantity FROM paints WHERE user_id = ? ORDER BY id",
        args: [userId],
      });
      return result.rows.map(toPaint);
    },

    // Ajoute delta à la quantité en une seule requête (sans perte si deux arrivent en même temps).
    // Renvoie null si rien n'a changé : peinture absente du stock, ou quantité qui deviendrait négative.
    async changeQuantity(userId: number, paintId: number, delta: number): Promise<Paint | null> {
      const result = await db.execute({
        sql: `UPDATE paints SET quantity = quantity + ?
              WHERE id = ? AND user_id = ? AND quantity + ? >= 0
              RETURNING id, color, quantity`,
        args: [delta, paintId, userId, delta],
      });
      return result.rows[0] ? toPaint(result.rows[0]) : null;
    },

    // Sans effet si la peinture n'est pas dans le stock de l'utilisateur.
    async deletePaint(userId: number, paintId: number): Promise<void> {
      await db.execute({
        sql: "DELETE FROM paints WHERE id = ? AND user_id = ?",
        args: [paintId, userId],
      });
    },
  };
}

const app = async () => paintRepository(await getDb());

export const insertPaint = async (userId: number, paint: Omit<Paint, "id">) =>
  (await app()).insertPaint(userId, paint);
export const findPaintByColor = async (userId: number, color: string) =>
  (await app()).findPaintByColor(userId, color);
export const listPaints = async (userId: number) => (await app()).listPaints(userId);
export const changeQuantity = async (userId: number, paintId: number, delta: number) =>
  (await app()).changeQuantity(userId, paintId, delta);
export const deletePaint = async (userId: number, paintId: number) =>
  (await app()).deletePaint(userId, paintId);

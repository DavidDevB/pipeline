// Migrations du schéma, appliquées dans l'ordre et une seule fois.
// Ajouter une migration = ajouter une entrée à la fin, ne jamais modifier une entrée existante.
export const migrations: { id: string; sql: string }[] = [
  {
    id: "001_create_paints",
    sql: `CREATE TABLE paints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      color TEXT NOT NULL UNIQUE,
      quantity INTEGER NOT NULL CHECK (quantity >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  },
];

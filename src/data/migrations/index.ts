// Migrations du schéma, appliquées dans l'ordre et une seule fois.
// Ajouter une migration = ajouter une entrée à la fin, ne jamais modifier une entrée existante.
export type Migration = { id: string; sql: string | string[] };

export const migrations: Migration[] = [
  {
    id: "001_create_paints",
    sql: `CREATE TABLE paints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      color TEXT NOT NULL UNIQUE,
      quantity INTEGER NOT NULL CHECK (quantity >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  },
  {
    // Comptes et sessions. Les peintures du lot 1 n'ont pas de propriétaire : elles sont supprimées.
    id: "002_auth",
    sql: [
      `CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        expires_at TEXT NOT NULL
      )`,
      "CREATE INDEX sessions_user_id ON sessions (user_id)",
      "DROP TABLE paints",
      `CREATE TABLE paints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        color TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity >= 0),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (user_id, color)
      )`,
    ],
  },
  {
    // Compteurs de tentatives de connexion, par compte et par adresse IP.
    id: "003_login_attempts",
    sql: [
      `CREATE TABLE login_attempts (
        key TEXT PRIMARY KEY,
        count INTEGER NOT NULL,
        expires_at TEXT NOT NULL
      )`,
      "CREATE INDEX login_attempts_expires_at ON login_attempts (expires_at)",
    ],
  },
];

---
paths:
  - "src/data/**"
---

# Couche données

`src/data`.

## Règles

- Seule couche qui parle à la base : client, connexion, requêtes, migrations et schéma vivent ici et nulle part ailleurs.
- Aucune règle métier : lire, écrire, supprimer, et c'est tout. « Épuisé » ou « à racheter » se décident dans le service.
- Expose des fonctions typées qui renvoient des objets simples, sans fuite de types du driver ou de l'ORM vers les couches du dessus.
- N'importe rien des couches du dessus (`@/services`, `@/app`, `@/components`).
- Les identifiants de connexion viennent de l'environnement (`.env.local`, documentés dans `.env.example`), jamais en dur.
- Base légère type SQLite, facile à migrer. Le système de fichiers de Vercel n'est pas persistant : pas de fichier `.db` local en production.

## Comment vérifier

```bash
# Aucun accès base hors de src/data (liste à compléter quand la base sera choisie)
grep -rnE "better-sqlite3|@libsql|drizzle-orm|@prisma|kysely|\bpg\b|postgres" src --include="*.ts" --include="*.tsx" | grep -v "^src/data/"

# Aucun import des couches du dessus
grep -rnE "@/(services|app|components)" src/data
```

Les deux commandes doivent ne rien renvoyer. Puis `pnpm test`.

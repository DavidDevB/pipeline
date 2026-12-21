---
paths:
  - "src/services/**"
---

# Couche service

`src/services`.

## Règles

- Porte toutes les règles métier : ajout et retrait de peintures, quantités, statut épuisé, liste de courses.
- Appelée par la présentation, appelle uniquement la couche données (`@/data/...`). Jamais d'accès direct à la base ni d'import de driver ou d'ORM.
- N'importe rien de la présentation (`@/app`, `@/components`) et n'en connaît pas les détails (pas de JSX).
- Tests d'abord : pour toute nouvelle règle, on écrit d'abord le test dans `*.service.test.ts`, on le voit échouer (`pnpm test`), puis on écrit le code qui le fait passer.
- Dans ses tests, la couche données est mockée avec `vi.mock("@/data/...")` : on teste la règle, pas la base.

## Comment vérifier

```bash
# Chaque fichier de service a son test
for f in $(find src/services -name "*.ts" ! -name "*.test.ts"); do
  [ -f "${f%.ts}.test.ts" ] || echo "Test manquant : $f"
done

# Aucun import de la présentation ni de JSX
grep -rnE "@/(app|components)|from \"react\"" src/services

# Le test a précédé le code : il apparaît dans un commit antérieur ou identique
git log --diff-filter=A --format="%h %ad" --date=iso -- src/services/<nom>.test.ts src/services/<nom>.ts
```

La boucle et le `grep` ne doivent rien renvoyer, et `pnpm test` doit être vert.

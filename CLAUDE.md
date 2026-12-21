# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Produit

Gestion de stock de peintures de figurines (voir `INTENT.md`, source de vérité du périmètre) : ajout/retrait de peintures, quantités, statut épuisé, liste de courses. Seul attribut d'une peinture : sa couleur. Authentification requise. Déploiement sur Vercel.

Critères d'acceptation : inscription + connexion, ajout d'une peinture au stock, persistance après redémarrage.

Découpage en lots livrables, avec leurs critères d'acceptation : `lots.md`. On livre les lots dans l'ordre.

## Commandes

- `pnpm dev` — serveur de dev (Turbopack)
- `pnpm build` / `pnpm start`
- `pnpm lint` — ESLint 10 (flat config, `eslint-config-next` core-web-vitals + typescript)
- `pnpm test` — Vitest en une passe ; `pnpm test:watch` en mode watch
- `pnpm dlx shadcn@latest add <composant>` — ajoute un composant shadcn dans `src/components/ui`

Node ≥ 24.15 requis par Vitest 5 (`.nvmrc` : 26.15.1, faire `nvm use`).

## Tests

Vitest (`vitest.config.mts`), environnement `node` par défaut. Tests co-localisés `*.test.ts(x)`. Les tests de composants commencent par `// @vitest-environment jsdom` et utilisent Testing Library. Dans les tests de service, mocker la couche données avec `vi.mock`.

## Architecture

Trois couches, dans `src/` (alias `@/*` → `src/*`) :

- **Présentation** : `src/app` (App Router) et `src/components` (`ui/` réservé à shadcn).
- **Service** : `src/services` — logique métier ; appelé par la présentation, appelle la couche données.
- **Données** : `src/data` — **seule** couche autorisée à accéder à la base. Base légère type SQLite, facile à migrer (à choisir : attention, le système de fichiers de Vercel n'est pas persistant).

Chaque couche contient un exemple vide (`example.*`) avec son test, à remplacer par les vraies fonctionnalités.

## Particularités de la stack

- Next.js 16.5 / React 19.3 : lire `node_modules/next/dist/docs/` avant d'écrire du code Next (APIs différentes des versions connues).
- `next.config.ts` active `cacheComponents`, `partialPrefetching` et `reactCompiler` (pas besoin de `useMemo`/`useCallback` manuels).
- Tailwind v4 sans `tailwind.config` : thème et variables CSS dans `src/app/globals.css`, chargé via le loader Turbopack `@tailwindcss/turbopack`.
- shadcn/ui style `base-nova`, basé sur `@base-ui/react` (pas Radix), icônes `lucide-react`.
- `cn` est réexporté depuis le paquet `cn` dans `src/lib/utils.ts` (pas `clsx` + `tailwind-merge`).
- Les types globaux de route (`LayoutProps<"/">`, `PageProps`) sont générés par Next.
- Secrets dans `.env.local` ; documenter les clés dans `.env.example`.

---
paths:
  - "src/app/**"
  - "src/components/**"
---

# Couche présentation

`src/app` (App Router) et `src/components`.

## Règles

- N'appelle que la couche service (`@/services/...`). Jamais d'import depuis `@/data`, jamais d'accès direct à la base.
- Aucune règle métier ici : calculs, validations métier et décisions (« épuisé », « à racheter ») viennent du service.
- N'utilise que les composants du design system : `src/components/ui` (shadcn, thème Atelier). Un composant manquant s'ajoute avec `pnpm dlx shadcn@latest add <composant>`, pas en HTML stylé à la main.
- Aucune couleur en dur : pas d'hexadécimal, `rgb()`, `oklch()`, ni de classes de palette Tailwind (`zinc-500`, `bg-red-600`, `bg-[#…]`). Seulement les jetons du thème : `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, `border-border`, `text-destructive`…
- Les jetons se modifient dans `src/app/globals.css`, jamais dans un composant.
- `src/components/ui/` est réservé à shadcn : on n'y met pas nos composants.

## Comment vérifier

```bash
# Aucun import de la couche données
grep -rn "@/data" src/app src/components

# Aucune couleur en dur (hors ui/ et globals.css)
grep -rnE "#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(|hsl\(|-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(-[0-9]{2,3})?\b|-\[#" \
  src/app src/components --include="*.tsx" --exclude-dir=ui
```

Les deux commandes doivent ne rien renvoyer. Puis `pnpm lint` et `pnpm test`.

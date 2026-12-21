Lis CLAUDE.md avant tout travail.

# Intention

## Produit

Une application de gestion de stock de peintures de figurines. Permet l'ajout, le retrait, la gestion des quantités, si épuisé ou non et liste des courses. Pas d'attributs de peinture à part les couleurs.

## Architecture

- Trois couches : **présentation**, **service** et **données**.
- Seule la couche données accède à la base.
- Base légère de type SQLite, facilement migrable.
- Authentification
- Tests unitaires.

## Contraintes

- Next.js
- shadcn/ui
- Déploiement sur Vercel

## Hors périmètre

- charte de conversion

## Critères d'acceptation

- Je m'inscris et je me connecte.
- J'ajoute une peinture au stock.
- Après redémarrage, mes peintures sont toujours là.

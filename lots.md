# Lots de Pipeline

Chaque lot traverse les trois couches (page → service testé d'abord → données) et respecte `.claude/rules/`. Hors périmètre : aucune charte de conversion entre gammes ou marques. Seul attribut d'une peinture : sa couleur, choisie avec un sélecteur (le nom viendra plus tard). « Épuisée » = quantité à 0.

## Lot 1 · Ajouter une peinture à mon stock

**Parcours**

Sur l'écran Stock, je choisis une couleur avec le sélecteur et une quantité, je valide. La peinture apparaît dans la liste sous forme de pastille de couleur avec sa quantité. Elle y est toujours après un redémarrage du serveur.

**Critères d'acceptation**

- [ ] Étant donné un stock vide, quand j'ajoute la couleur #4A6B3A en quantité 2, alors la liste affiche une pastille #4A6B3A avec « 2 ».
- [ ] Étant donné une peinture ajoutée, quand le serveur redémarre, alors elle est toujours dans la liste.
- [ ] Étant donné le formulaire, quand je valide une quantité négative ou non entière, alors un message d'erreur s'affiche et rien n'est enregistré.
- [ ] Étant donné #4A6B3A déjà en stock, quand je l'ajoute à nouveau, alors un message m'indique qu'elle existe déjà.

Ce lot fixe aussi le choix de la base, qui doit être persistante sur Vercel. Les peintures créées ici sont des données de développement, non conservées au lot 2.

## Lot 2 · Créer mon compte et me connecter

**Parcours**

Je m'inscris avec un e-mail et un mot de passe, puis je me connecte. Le stock n'est accessible que connecté, et chacun ne voit que ses propres peintures.

**Critères d'acceptation**

- [ ] Étant donné un visiteur, quand il s'inscrit avec un e-mail valide et un mot de passe, alors il est connecté et arrive sur son stock, vide.
- [ ] Étant donné un compte existant, quand je me connecte avec un mauvais mot de passe, alors un message d'erreur s'affiche.
- [ ] Étant donné un visiteur non connecté, quand il ouvre l'écran Stock, alors il est redirigé vers la connexion.
- [ ] Étant donné deux comptes, quand chacun consulte son stock, alors il ne voit que ses propres peintures.
- [ ] Étant donné un utilisateur connecté, quand il se déconnecte, alors l'écran Stock n'est plus accessible.

Les peintures sans propriétaire du lot 1 sont supprimées par la migration de ce lot.

## Lot 3 · Ajuster la quantité d'une peinture

**Parcours**

Dans la liste, j'augmente ou je diminue la quantité d'une peinture. À 0, elle passe au statut « épuisée ».

**Critères d'acceptation**

- [ ] Étant donné une peinture en quantité 2, quand je clique sur « − », alors la quantité passe à 1 et reste enregistrée.
- [ ] Étant donné une quantité à 1, quand je la diminue, alors elle passe à 0 et la peinture affiche « Épuisée ».
- [ ] Étant donné une quantité à 0, quand je clique sur « − », alors rien ne change (pas de quantité négative).
- [ ] Étant donné une peinture épuisée, quand j'augmente sa quantité, alors le statut « Épuisée » disparaît.

## Lot 4 · Retirer une peinture de mon stock

**Parcours**

Je supprime une peinture dont je ne veux plus. Une confirmation m'est demandée, puis elle disparaît définitivement.

**Critères d'acceptation**

- [ ] Étant donné une peinture en stock, quand je la retire et confirme, alors elle n'apparaît plus, même après redémarrage.
- [ ] Étant donné la demande de confirmation, quand j'annule, alors la peinture reste dans le stock.
- [ ] Étant donné deux comptes, quand l'un retire une peinture, alors le stock de l'autre n'est pas modifié.

## Lot 5 · Consulter ma liste de courses

**Parcours**

L'écran Liste de courses affiche automatiquement toutes mes peintures épuisées. Quand j'en rachète une, je saisis la quantité achetée : elle revient dans mon stock et sort de la liste.

**Critères d'acceptation**

- [ ] Étant donné une peinture dont la quantité passe à 0, quand j'ouvre la liste de courses, alors elle y figure.
- [ ] Étant donné une peinture en quantité 1 ou plus, quand j'ouvre la liste, alors elle n'y figure pas.
- [ ] Étant donné une peinture dans la liste, quand je la marque rachetée avec une quantité de 2, alors son stock passe à 2 et elle sort de la liste.
- [ ] Étant donné aucune peinture épuisée, quand j'ouvre la liste, alors un message indique qu'il n'y a rien à racheter.

La liste est déduite du stock (quantité à 0) : rien n'est stocké à part.

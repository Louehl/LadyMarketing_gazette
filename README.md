# La Gazette de Mieux Assuré

Gazette interne en stories, signée Lady Marketing.

- `index.html` : la gazette lue par les collaborateurs. Elle charge l'édition publiée (ligne `en_ligne` de la table `gazette` dans Supabase).
- `studio/` : le studio d'édition. Connexion avec le compte de l'application des avis ; seuls les e-mails de la table `gazette_editeurs` peuvent publier.
- Hébergement : GitHub Pages (branche `main`, dossier racine). Chaque modification poussée est mise en ligne automatiquement.
- Le contenu (textes, potins, anniversaires…) n'est pas dans ce dépôt : il est stocké dans Supabase.

## Publier une édition
1. Ouvrir `/studio/` sur le site, se connecter.
2. Modifier les rubriques (aperçu en direct).
3. « Enregistrer le brouillon » pour sauvegarder, « Publier » (deux clics) pour mettre en ligne.

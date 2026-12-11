# Import Elementor : landing page application mobile (MONARK IT)

Contenu identique à `mobile-app-landing/` (HTML, CSS, JS, images, vidéos). Rien n'est réécrit : la page entière est placée dans un widget « HTML » Elementor.

## Fichiers
- `elementor-template-mobile-app-landing-draft-preview.json` : import immédiat, sans rien téléverser (images, polices, vidéos et scripts lus depuis l'aperçu GitHub Pages). Pour tester.
- `elementor-template-mobile-app-landing.json` : version définitive, lit les fichiers dans `https://solutions.monarkit.net/wp-content/uploads/monarkit-mobile-app/`.
- `elementor-template-merci.json` : page de confirmation (merci.html).
- `wordpress-upload/` : à copier tel quel (FTP / gestionnaire de fichiers) dans `wp-content/uploads/monarkit-mobile-app/`.

## Étapes
1. WordPress > Elementor > Modèles > Importer : choisir le JSON (compte administrateur, car le JSON contient scripts, formulaire et SVG).
2. Pages > Ajouter : modèle « Elementor Canvas », insérer le modèle importé, enregistrer en **brouillon**.
3. Réglages de la page : titre SEO « Création d'application mobile au Maroc | MONARK IT » et description (voir `<head>` de index.html) ; ces balises ne passent pas par le widget.
4. Quand `formEndpoint` sera rempli dans `config.js`, mettre aussi `thankYouUrl` sur l'adresse de la page Merci.

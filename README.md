# MONARK IT — landing page « développement d'application mobile »

Page statique (HTML, CSS, JS ; GSAP inclus en local, aucun service externe) pour la campagne Google Ads mobile.

## Voir la page
Ouvrir `index.html` dans un navigateur.

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | Page et textes |
| `styles.css` | Design (couleurs en haut du fichier) |
| `script.js` | Formulaires, onglets, événements de suivi |
| `motion.js` | Animations au défilement (GSAP + ScrollTrigger, copiés dans `assets/js/`) |
| `assets/video/` | Vidéo « Parlons de votre prochain projet » (format large et vertical) ; source dans `../video-source/` |
| `config.js` | **À remplir** : destination du formulaire et GTM |
| `merci.html` | Page de confirmation, déclenche la conversion |
| `assets/` | Images et polices |

## Mise en ligne
1. `config.js` → `formEndpoint` : URL qui reçoit les demandes (POST `multipart/form-data`, réponse 2xx).
   Champs : `nom`, `telephone`, `email`, `type_projet`, `besoin`, `email_type`, `page`, `gclid`, `utm_*`.
   Si l'URL est sur un autre domaine, elle doit autoriser les requêtes CORS. Tant qu'elle est vide, **aucune demande n'est envoyée**.
2. Prévoir un anti-spam côté serveur (la page n'a qu'un champ piège).
3. `config.js` → `gtmId` : `GTM-WXPWNG2` (conteneur de la page actuelle).
4. Dans GTM, créer les déclencheurs « Événement personnalisé » :
   - `generate_lead` (conversion principale, émise sur `merci.html`)
   - `click_phone`, `click_whatsapp` (conversions secondaires)
   - `click_devis`, `form_start`, `video_son` (analyse)
   Vérifier que les balises actuelles ne comptent pas la conversion deux fois.
5. Héberger le dossier, par exemple sous `solutions.monarkit.net/application-mobile/`.
6. Envoyer une demande de test et vérifier sa réception et la conversion dans Google Ads.
7. Activer la compression gzip ou Brotli sur l'hébergement, puis mesurer la page en ligne avec PageSpeed Insights.
   Mesure locale du 30/11/2026 (Lighthouse mobile, compression active) : performance 96/100, SEO 100, bonnes pratiques 100, accessibilité 96.

## Version en ligne (aperçu)
- Adresse : https://monarkit-application-mobile.netlify.app (publiée le 01/12/2026, compte Netlify studio@monarkit.net).
- Ne pas publier ce fichier README (notes internes). L'aperçu est masqué des moteurs de recherche (fichier `_headers` avec `X-Robots-Tag: noindex`) : le retirer pour la version définitive.
- Le badge « Powered by Netlify » est désactivé dans les réglages du projet (il recouvrait le bouton de devis sur téléphone).
- Mesure en ligne : performance mobile 97 à 98/100 (Lighthouse).

## Recommandations RMD
- Formulaire : 5 champs (nom, téléphone, e-mail, type de projet, besoin), dans le haut de page, comme demandé par RMD ; le champ « Société » a été retiré. Le formulaire du bouton « Devis gratuit » est identique.
- Adresse conseillée : /application-mobile-maroc. Titre 50 caractères, description 142 caractères.
- « 14+ ans (depuis 2012) » : 2026 − 2012 = 14. Harmoniser avec « 16 ans » et Sortlist (2018). Durées du bloc « Cadrage / Développement / Lancement » à faire confirmer par Barry.
- Réalisations : un seul des six projets affichés est une application mobile (Domy). Chellal, cité dans l'onglet « Services et santé », n'a plus de fiche.
- Groupes d'annonces et enchères (« Maximiser les clics », CPC maximum 15 MAD) : à régler dans Google Ads, pas dans la page.

## À valider par Monark IT avant publication
- Chiffres repris de la page actuelle : « 14+ ans d'opérations (depuis 2012) » et « 100+ avis publics Google ». La page actuelle mentionne aussi « plus de 16 ans d'expérience » et Sortlist une fondation en 2018 : à harmoniser.
- Vidéo de Salim : la version en ligne est allégée (720p et 480p) ; elle n'a pas de sous-titres.
- « 500+ projets livrés », « 300+ clients », « 4,9/5 sur Google ».
- « Réponse sous 2 h ouvrées », « 15 à 30 jours de support offerts », compensation en cas de retard.
- Numéro `+212 666 778 023`.
- Textes des fiches par secteur (exemples de fonctionnalités, pas des projets réalisés).
- Les trois téléphones du haut montrent une application de paiement fictive, dessinée pour cette page (style inspiré d'une référence, sans en reprendre le logo, les textes ni les images).
- Écrans de téléphone et cartes de fonctionnalités : exemples dessinés (noms, prix et chiffres fictifs), signalés comme tels sur la page.
- Mise en page inspirée de https://az-italic.webflow.io/ ; aucun texte, image ou code n'en est repris.
- « Projet piloté depuis Marrakech » et « un interlocuteur du premier atelier à la production » ; visio de 30 minutes et compte-rendu sous 48 h.
- Les 13 logos partenaires viennent de solutions.monarkit.net. À vérifier : Microsoft a arrêté le programme BizSpark en 2018, et le programme IBM affiché est ancien lui aussi.
- Vidéo : montage original (style inspiré d'une référence, sans en reprendre les images) ; les personnes visibles sur les photos doivent avoir donné leur accord.
- Écran « Deluxy Marrakech » (Secteurs, hôtellerie) : interface fournie. « satstmo » ressemble à un texte provisoire ; si c'est le projet d'un client, obtenir son accord.
- Écran pharmacie (Secteurs, services et santé) : carte fournie (Conakry), titre et menu ajoutés. À corriger dans la maquette d'origine : « Ré server », « itineraire », « Ajouter au favoris ». Confirmer que ce projet peut être montré ; fournir un export au double de la taille (750 px de large au minimum) pour plus de netteté.
- Réalisations (02/12/2026) : six projets (PlayPal, Domy, Chellal, Remedia, Research Guide, GLAMS) ; Maison Sucrée, Game Battle Arena, AlphaCRM et Sarouty retirés à la demande. Research Guide : le texte de la fiche est déduit de la capture (profil, publications, stages industriels) ; à confirmer, ainsi que l'autorisation d'afficher les écrans (laboratoire JPL visible). Mockup GLAMS fourni.
- Réalisations (11/12/2026) : huit projets (Domy, PlayPal, Chellal, Remedia, Research Guide, Monark Core, formation médicale, réseau de franchises) ; GLAMS retiré. Monark Core, formation médicale et franchises : écrans **conçus pour la démonstration** (pas des captures réelles), source `mobile-app-landing-elementor/mockup-src/phone.html` (contenus fictifs : « Sara », « Karim », « Cardio Formation », chiffres). Remplacer par de vraies captures si possible.
- Domy, Chellal et Remedia : mockups fournis par l'utilisateur (écrans réels). [Ancienne note, à ignorer pour ces trois projets :] téléphones inclinés générés (Codex) d'après les écrans fournis. Chellal : l'écran d'origine était trop flou ou presque vide ; les lignes d'ordonnances (numéros, références, dates, noms de médicaments) sont inventées pour la démonstration. Remedia : textes repris de la capture, mais mise en page redessinée et photo de profil différente. Remplacer par de vraies captures dès que possible.
- Section « Pensée pour les entreprises » : illustration en code (frise Cadrage, Développement, Lancement avec les quatre engagements) à côté du téléphone Domy généré ; remplace l'ancienne image Domy avec carte « Stack technique ».
- Domy : le téléphone incliné a été regénéré (Codex) d'après l'écran de confirmation de rendez-vous ; les textes sont repris à l'identique, mais la mise en page est redessinée (pas la capture d'origine). Fournir une capture plate de l'application pour un rendu fidèle. Les encarts d'exemple de la maquette Figma n'apparaissent plus.
- PlayPal : écran fourni par l'utilisateur ; le texte de la fiche est déduit de cet écran (aucune autre source) et la mention « iOS et Android » est à confirmer. Le téléphone incliné a été généré (Codex) à partir de l'écran fourni ; image `playpal-mockup.webp`.
- Réalisations : neuf projets (huit ci-dessous, plus PlayPal) ;  (les six de Figma, plus Chellal et Maison Sucrée repris de la page actuelle, sans logo, images de 480 px à remplacer par de vraies captures) repris de la maquette Figma « LANDING PAGE MONARKIT - RMD AOUT ». Domy est placé en premier (seul projet mobile). Texte d'AlphaCRM repris de la page actuelle (la maquette répétait celui de Remedia) ; phrase de Sarouty corrigée. Les visuels de Domy et GLAMS contiennent des encarts d'exemple (« Vit premium », « 120 $ », « 90 % »).
- Autorisation d'afficher les avis, logos partenaires et photos. L'avis « Sarra, Medica » vient de Sortlist.
- Politique de confidentialité : elle doit couvrir ce formulaire et le suivi publicitaire.

## Sources du contenu
solutions.monarkit.net, monarkit.net/fr/services/developpement-mobile, sortlist.com/agency/monarkit (consultés le 28/11/2026).

## Modifier la vidéo
Dans `../video-source/` (hors du dossier à mettre en ligne) :
1. `build_composition.py` : images, textes et enchaînement.
2. `python build_composition.py`, puis `npm install puppeteer-core` (une fois) et `node render.js` (Chrome et ffmpeg requis).
3. Aperçu en direct : ouvrir `composition.html?play` dans Chrome.

La version avec le titre incrusté, pour les réseaux sociaux, est dans `../video/`.

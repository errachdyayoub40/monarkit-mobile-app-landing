# Génère les pages légales (design de la landing) : versions autonomes + versions plugin.
import re,os
ROOT=r'E:\Claude-Projects\LP monarkit.solutions'
SITE=ROOT+r'\mobile-app-landing'
PLUG=ROOT+r'\mobile-app-landing-elementor\plugin\monarkit-mobile-landing'

def ul(items): return '<ul>'+''.join(f'<li>{i}</li>' for i in items)+'</ul>'

CONF=[
("1. Introduction",["La présente Politique de confidentialité vous informe de la manière dont notre site https://solutions.monarkit.net/ collecte, utilise et protège vos données personnelles, conformément au RGPD."]),
("2. Finalités du traitement",["Les données personnelles sont collectées uniquement pour des finalités déterminées, explicites et légitimes, telles que :",
 ul(["la gestion des demandes de contact ;","l’établissement de devis ;","la gestion de la relation client ;","l’envoi de communications (si consentement) ;","la réalisation de statistiques de fréquentation ;","la sécurisation du site internet."])]),
("3. Base légale du traitement",["La base légale d’un traitement est ce qui autorise sa mise en œuvre, ce qui donne à un organisme le droit de collecter ou d’utiliser des données personnelles.","Six bases légales sont prévues par le RGPD :",
 ul(["le consentement ;","le contrat ;","l’obligation légale ;","la sauvegarde des intérêts vitaux ;","l’intérêt public ;","les intérêts légitimes."])]),
("4. Données collectées",["Lorsque vous visitez et utilisez notre site, nous pouvons automatiquement recueillir et conserver les renseignements suivants :",
 ul(["<strong>Cookies et technologies similaires</strong> : données collectées via les cookies et technologies similaires, selon leur finalité ;","<strong>Données de navigation</strong> : pages consultées, durée de navigation, profondeur de défilement et interactions avec les éléments du site ;","<strong>Informations sur l’agent utilisateur</strong> : navigateur utilisé, type d’appareil et langue de l’appareil ;","<strong>Données de session</strong> : informations relatives à votre session et à votre utilisation du site ;","<strong>Données analytiques</strong> : données relatives à l’utilisation et à la fréquentation du site ;","<strong>Journaux d’erreurs</strong> : informations techniques liées aux erreurs et dysfonctionnements du site ;","<strong>URL de référence</strong> : page ou site depuis lequel vous avez accédé à notre site."])]),
("5. Utilisations des données",["Les données personnelles recueillies sur notre site seront utilisées uniquement aux fins précisées dans la présente politique ou indiquées sur les pages pertinentes de notre site. Nous n’utilisons pas vos données au-delà de ce que nous divulguerons.","Les données que nous recueillons automatiquement sont utilisées aux fins suivantes :",
 ul(["Amélioration de l’expérience utilisateur ;","Analyses et rapports ;","Sécurité et détection de fraude."]),
 "Les données que nous recueillons lorsque l’utilisateur exécute certaines fonctions peuvent être utilisées aux fins suivantes : support utilisateur et service client."]),
("6. Durée de conservation",["Conformément au principe de limitation de la conservation prévu par la réglementation applicable en matière de protection des données personnelles, les données collectées sont conservées uniquement pendant la durée nécessaire à la réalisation des finalités pour lesquelles elles ont été collectées.","À l’expiration des durées de conservation applicables, les données sont supprimées, anonymisées ou archivées lorsque leur conservation demeure nécessaire afin de respecter une obligation légale ou de permettre l’exercice ou la défense de droits en justice.",
 "<h3>Données relatives aux prospects et demandes de contact</h3>","Les données collectées dans le cadre d’une demande de renseignement, d’un formulaire de contact, d’une demande de devis ou d’une démarche de prospection commerciale sont conservées pendant une durée maximale de trois ans à compter du dernier contact émanant de la personne concernée.","Ces données peuvent notamment être conservées au sein des outils de gestion de la relation client (CRM) ainsi que dans les outils d’analyse et de suivi commercial utilisés par la société.",
 "<h3>Données relatives aux clients</h3>","Les données nécessaires à la gestion de la relation commerciale et à l’exécution des prestations sont conservées pendant toute la durée de la relation contractuelle.","À l’issue de celle-ci, certaines données peuvent être archivées pour la durée nécessaire au respect des obligations légales, comptables, fiscales ou à la gestion d’éventuels contentieux.",
 "<h3>Données comptables et de facturation</h3>","Les factures, pièces comptables et documents justificatifs sont conservés pendant une durée de dix ans conformément aux obligations légales applicables.",
 "<h3>Journaux techniques et données de sécurité</h3>","Les journaux de connexion, traces techniques, historiques d’accès et données de sécurité sont conservés pendant une durée proportionnée aux besoins de sécurisation des systèmes d’information ainsi qu’au respect des obligations légales applicables.",
 "<h3>Cookies et autres traceurs</h3>","Les choix exprimés par les utilisateurs concernant le dépôt de cookies sont conservés pendant une durée maximale de six mois.","Les cookies soumis au consentement sont conservés pour une durée maximale de treize mois à compter de leur dépôt sur le terminal de l’utilisateur.",
 "<h3>Conservation prolongée en cas d’obligation légale ou de litige</h3>","Certaines données peuvent être conservées au-delà des durées mentionnées ci-dessus lorsque leur conservation est requise par une disposition légale ou réglementaire, ou lorsqu’elle est nécessaire à la constatation, à l’exercice ou à la défense de droits en justice.","Dans ce cadre, les données concernées peuvent être archivées pour la durée correspondant aux délais de prescription applicables ou aux obligations légales de conservation.",
 "<h3>Révision des durées de conservation</h3>","La société procède régulièrement à un examen des données conservées afin de s’assurer que leur conservation demeure justifiée au regard des finalités poursuivies, des obligations légales applicables et du principe de minimisation des données."]),
("7. Partage des données",["Conformément à l’article 13 du Règlement Général sur la Protection des Données (RGPD), les données personnelles collectées sont accessibles uniquement aux personnes et organismes ayant besoin d’en connaître dans le cadre de leurs missions ou lorsqu’une obligation légale l’impose.","Les accès aux données sont strictement limités selon le principe du « besoin d’en connaître » et font l’objet de mesures de sécurité adaptées.",
 "<h3>Destinataires internes</h3>","Au sein de MONARK IT, les données personnelles peuvent être accessibles aux seules personnes habilitées, dans la limite de leurs attributions respectives, notamment :",
 ul(["la direction ;","le service commercial ;","les chefs de projet ;","le service support ;","les administrateurs systèmes et personnels techniques habilités."]),
 "Certaines données peuvent également être enregistrées dans les outils internes de gestion de la relation client (CRM). L’accès à ces informations est limité aux collaborateurs autorisés en fonction de leurs missions. Chaque utilisateur ne peut consulter que les données nécessaires à l’exercice de ses fonctions.",
 "<h3>Destinataires externes</h3>","Dans le cadre de son activité, MONARK IT peut faire appel à des prestataires techniques agissant en qualité de sous-traitants et susceptibles d’accéder à certaines données personnelles pour le compte de la société, notamment :",
 ul(["les prestataires d’hébergement du site internet et des infrastructures informatiques ;","les fournisseurs de services de messagerie professionnelle ;","les prestataires de maintenance et d’assistance informatique ;","les fournisseurs de solutions de gestion des demandes de support et de ticketing ;","les fournisseurs d’outils de mesure d’audience et d’analyse statistique ;","les prestataires de services cloud et de stockage de données ;","tout autre sous-traitant dont l’intervention est nécessaire à la fourniture des services proposés."]),
 "Ces prestataires sont soumis à des obligations contractuelles de confidentialité et de sécurité conformes à la réglementation applicable en matière de protection des données personnelles."]),
("8. Gestion des cookies",["Les cookies sont des fichiers déposés sur le terminal de l’utilisateur permettant notamment de mémoriser certaines informations relatives à sa navigation. Le site utilise des cookies afin d’améliorer l’expérience utilisateur. Vous pouvez configurer votre navigateur pour les accepter ou les refuser.",
 ul(["<strong>Cookies strictement nécessaires</strong> : connexion à un espace sécurisé, conservation du panier d’achat, mémorisation des préférences techniques et fonctionnement normal du site ;","<strong>Cookies soumis à consentement</strong> : cookies analytiques, cookies publicitaires, cookies de personnalisation, pixels marketing et outils de suivi comportemental."])]),
("9. Sécurité des données",["Conformément à l’article 32 du RGPD, le responsable du traitement doit mettre en œuvre des mesures techniques et organisationnelles appropriées afin de garantir un niveau de sécurité adapté aux risques présentés par le traitement des données personnelles.",
 "<h3>Contrôles de conformité</h3>",
 ul(["Chiffrement et sécurisation des communications ;","Gestion des accès et authentification ;","Surveillance et détection des incidents ;","Pratiques de développement sécurisées ;","Gestion des vulnérabilités et audits de sécurité ;"]),
 "<h3>Pratiques de développement sécurisées</h3>","Notre équipe de développement suit des pratiques de codage sécurisées pour réduire le risque de vulnérabilités et de failles de sécurité sur notre site Web. De plus, nous disposons d’une procédure de réponse aux incidents de sécurité définis."]),
("10. Sauvegarde et continuité d’activité",["MONARK IT met en œuvre des mesures destinées à préserver la disponibilité, l’intégrité et la résilience des données et des systèmes d’information.","Ces mesures peuvent notamment comprendre :",
 ul(["la réalisation de sauvegardes régulières des données et des environnements techniques ;","la mise en place de procédures de restauration ;","la vérification périodique de la capacité à restaurer les données dans des délais appropriés ;","des dispositifs visant à limiter les conséquences d’un incident technique ou de sécurité."])]),
("11. Modifications",["Cette politique de confidentialité peut être mise à jour périodiquement afin de rester conforme aux exigences légales et de tenir compte de l’évolution de nos pratiques en matière de collecte et de traitement des données personnelles. Nous vous invitons à consulter régulièrement cette politique afin de prendre connaissance d’éventuelles modifications. Lorsque cela est nécessaire, nous pourrons vous informer directement par courriel de toute modification importante."]),
]
MENT=[
("1. Éditeur du site",["Le présent site est édité par : <strong>MONARK IT</strong>",
 '<dl class="legal-dl"><div><dt>Forme juridique</dt><dd>SARL</dd></div><div><dt>Capital social</dt><dd>100 000,00 MAD</dd></div><div><dt>Siège social</dt><dd>Bureau 18, 5ᵉ étage, Centre d’affaires Bergis, Av. My Abdellah, Marrakech – Maroc</dd></div><div><dt>Numéro d’immatriculation (ICE)</dt><dd>002032229000001</dd></div><div><dt>E-mail</dt><dd><a href="mailto:contact@monarkit.net">contact@monarkit.net</a></dd></div><div><dt>Téléphone</dt><dd><a href="tel:+212666778023">+212 666 778 023</a></dd></div></dl>']),
("2. Directeur de la publication",["Le directeur de la publication est : <strong>Salim EL BOUANANI</strong> (<a href=\"mailto:salim@monarkit.net\">salim@monarkit.net</a>), en qualité de COO."]),
("3. Hébergement",["Le site est hébergé par : <strong>O2switch</strong>",
 '<dl class="legal-dl"><div><dt>Adresse</dt><dd>Bureau 18, 5ᵉ étage, Centre d’affaires Bergis, Av. My Abdellah, Marrakech – Maroc</dd></div><div><dt>Site web</dt><dd><a href="https://solutions.monarkit.net/">https://solutions.monarkit.net/</a></dd></div><div><dt>Téléphone</dt><dd><a href="tel:+212666778023">+212 666 778 023</a></dd></div></dl>']),
("4. Description des services",["Le site https://solutions.monarkit.net/ présente les services et solutions proposés par MONARK IT, notamment dans les domaines de l’informatique, du développement de solutions numériques et de l’accompagnement technologique des entreprises.","Les services présentés sur le site peuvent évoluer en fonction des besoins des clients et des évolutions technologiques."]),
("5. Propriété intellectuelle",["L’ensemble du contenu présent sur ce site (textes, images, logos, éléments graphiques, etc.) est la propriété exclusive de MONARK IT, sauf mention contraire.","Toute reproduction, distribution ou utilisation sans autorisation préalable est strictement interdite."]),
("6. Limitations de responsabilité",["L’éditeur s’efforce d’assurer l’exactitude et la disponibilité des informations publiées sur le site https://solutions.monarkit.net/. Toutefois, sa responsabilité ne saurait être engagée en cas d’erreur, d’omission, d’interruption ou d’indisponibilité du site, notamment lorsque celles-ci résultent de circonstances indépendantes de sa volonté."]),
("7. Gestion des données personnelles",["Les données personnelles collectées sont traitées conformément à la <a href=\"{{PRIV}}\">politique de confidentialité</a> disponible sur le site."]),
]
def article(sections):
    out=''
    for t,ps in sections:
        out+=f'<section class="legal-sec"><h2>{t}</h2>'
        for p in ps:
            out+= p if p.startswith('<') else f'<p>{p}</p>'
        out+='</section>\n'
    return out

def body(title,lead,sections):
    return f'''<header class="top" id="top">
  <div class="wrap top-in">
    <a href="{{{{HOME}}}}" class="logo"><img src="assets/img/logo-monarkit-couleur.png" alt="MONARK IT" width="170" height="34"></a>
    <nav aria-label="Navigation principale"><a href="{{{{HOME}}}}">← Retour à la page</a></nav>
    <div class="top-cta">
      <a class="tel" href="tel:+212666778023"><svg class="ico"><use href="#i-phone"/></svg><span>+212 666 778 023</span></a>
      <a class="btn btn-primary" href="{{{{HOME}}}}#devis">Devis gratuit</a>
    </div>
  </div>
</header>
<main id="contenu" class="legal-page">
  <section class="legal-hero"><div class="wrap narrow"><p class="kicker">MONARK IT</p><h1>{title}</h1><p class="legal-lead">{lead}</p></div></section>
  <div class="wrap narrow legal-body">
{article(sections)}  </div>
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div>
      <img src="assets/img/logo-monarkit-couleur.png" alt="MONARK IT" width="170" height="34" loading="lazy">
      <p>MONARK IT conçoit des applications mobiles iOS et Android, web et IA sur mesure. Depuis Marrakech, nous vous accompagnons du cadrage à la publication sur les stores, code source transféré.</p>
    </div>
    <div class="foot-col"><h4>Page</h4><a href="{{{{HOME}}}}">Retour à la page</a><a href="{{{{HOME}}}}#realisations">Réalisations</a><a href="{{{{HOME}}}}#methode">Méthode</a></div>
    <div class="foot-col"><h4>Contact</h4><a href="tel:+212666778023">+212 666 778 023</a><a href="mailto:contact@monarkit.net">contact@monarkit.net</a><a href="https://wa.me/212666778023" target="_blank" rel="noopener">WhatsApp</a></div>
    <div class="foot-col"><h4>Légal</h4><a href="{{{{PRIV}}}}">Confidentialité</a><a href="{{{{MENT}}}}">Mentions légales</a></div>
    <p class="copy">© 2026 MONARK IT · Bureau 18, 5ᵉ étage, Centre d'affaires Bergis, Av. My Abdellah, Marrakech · Doha, Qatar</p>
  </div>
</footer>
'''
SYMS=re.search(r'<svg[^>]*style="display:none".*?</svg>|<svg[^>]*hidden.*?</svg>',open(SITE+r'\index.html',encoding='utf-8').read(),re.S).group(0)

pages={
 'confidentialite':("Politique de confidentialité","Comment MONARK IT collecte, utilise et protège vos données personnelles, conformément au RGPD.",CONF),
 'mentions-legales':("Mentions légales","Informations légales relatives à l’éditeur et à l’hébergement du site.",MENT),
}
def head(title,desc):
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | MONARK IT</title>
<meta name="description" content="{desc}">
<link rel="icon" href="assets/img/favicon.png">
<link rel="preload" href="assets/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body>
'''
for slug,(t,lead,secs) in pages.items():
    b=body(t,lead,secs)
    # version autonome
    s=b.replace('{{HOME}}','index.html').replace('{{PRIV}}','confidentialite.html').replace('{{MENT}}','mentions-legales.html')
    open(SITE+f'\\{slug}.html','w',encoding='utf-8').write(head(t,lead)+SYMS+'\n'+s+'</body>\n</html>\n')
    # version plugin (corps seulement ; remplacements faits par le PHP)
    open(PLUG+f'\\page-{slug}.html','w',encoding='utf-8').write(SYMS+'\n'+b.replace('{{PRIV}}','{{PRIV}}'))
print('ok')

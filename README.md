# Carrosserie Pro Dynamique — site web

Site vitrine statique (HTML / CSS / JavaScript) avec un formulaire de devis en PHP.
Aucun framework, aucune dépendance à installer, aucune base de données.

---

## 1. Mise en ligne en 6 étapes

### Étape 1 — Remplacer le nom de domaine

Le domaine provisoire `https://www.carrosserieprodynamique.ch` figure dans plusieurs
fichiers. Faites un **rechercher / remplacer dans tout le dossier** :

```
https://www.carrosserieprodynamique.ch   →   https://votre-vrai-domaine.ch
```

Fichiers concernés : les 9 fichiers `.html`, `sitemap.xml`, `robots.txt`.

### Étape 2 — Renseigner l'adresse e-mail du formulaire

Ouvrir `form/config.php` et modifier :

```php
define('DESTINATAIRE', 'adresse@du-client.ch');       // reçoit les demandes
define('EXPEDITEUR',   'site@votre-domaine.ch');      // doit appartenir au domaine du site
```

> ⚠️ L'adresse d'expédition **doit** appartenir au domaine du site, sinon les messages
> partent dans les indésirables. Ne mettez jamais l'adresse du visiteur ici.

### Étape 3 — Compléter les mentions légales

Dans `mentions-legales.html` et `politique-confidentialite.html`, remplacer les
mentions `[à compléter]` :

- raison sociale exacte et numéro IDE (CHE-…) ;
- adresse e-mail professionnelle ;
- nom et adresse de l'hébergeur.

### Étape 4 — Faire confirmer les horaires

Les horaires proviennent de la **fiche Google Business publique** de l'entreprise.
Faites-les valider par le client, puis modifiez-les à **deux endroits** :

- `contact.html` — le tableau `<table class="horaires">` ;
- `index.html` — le bloc `openingHoursSpecification` dans les données structurées.

### Étape 5 — Remplacer les avis clients

Voir la section 4 ci-dessous. **À faire avant la mise en ligne.**

### Étape 6 — Transférer et activer

1. Envoyer tout le contenu du dossier à la racine du serveur (FTP ou gestionnaire de fichiers).
2. Vérifier que **PHP est activé** (version 7.4 ou supérieure) — nécessaire au formulaire.
3. Installer le certificat SSL, puis **décommenter** les lignes HTTPS et `www` dans `.htaccess`.
4. Tester le formulaire en envoyant une demande réelle avec une photo.
5. Soumettre `sitemap.xml` dans Google Search Console.
6. Sur la fiche Google Business du client, ajouter l'adresse du site.

---

## 2. Structure des fichiers

```
index.html                    Accueil
services.html                 Détail des prestations
realisations.html             Galerie
a-propos.html                 Présentation de l'atelier
devis.html                    Formulaire de demande de devis
contact.html                  Coordonnées, horaires, plan
mentions-legales.html         ⚠️ à compléter
politique-confidentialite.html ⚠️ à compléter
merci.html                    Confirmation après envoi (non indexée)

assets/css/style.css          Toute la mise en forme (sommaire en haut du fichier)
assets/js/site-data.js        ★ CONTENUS : photos, prestations, avis
assets/js/main.js             Sliders, menu, filtres, validation du formulaire
assets/img/                   Images en WebP, 3 tailles chacune

form/config.php               ★ RÉGLAGES : adresse e-mail, limites
form/devis.php                Traitement du formulaire (ne rien modifier)

.htaccess                     Compression, cache, sécurité, redirections
sitemap.xml  robots.txt       Référencement
```

**En pratique, vous ne modifierez que deux fichiers :** `assets/js/site-data.js`
pour le contenu, `form/config.php` pour l'e-mail.

---

## 3. Ajouter une photo de réalisation

1. **Préparer l'image** — format WebP, largeur 1080 px, portrait de préférence
   (les photos de l'atelier sont au format téléphone, la galerie est conçue pour).
   Nommer le fichier en minuscules, avec des tirets et des mots-clés utiles au
   référencement : `audi-a3-peinture-fribourg.webp`.

   Le site charge trois tailles automatiquement. Déposez donc **trois fichiers** :
   ```
   audi-a3-peinture-fribourg-480.webp
   audi-a3-peinture-fribourg-720.webp
   audi-a3-peinture-fribourg-1080.webp
   ```
   (un outil comme Squoosh ou ImageMagick fait ça en quelques secondes)

2. **Ajouter une ligne** dans `assets/js/site-data.js`, tableau `REALISATIONS` :

```js
{
  image: "audi-a3-peinture-fribourg",           // sans le -480 / -720 / -1080
  categorie: ["peinture", "carrosserie"],       // une ou plusieurs catégories
  legende: "Audi A3 — remise en peinture",      // affiché sur la photo
  alt: "Audi A3 grise après remise en peinture" // accessibilité + référencement
},
```

3. Enregistrer. C'est tout — la galerie, les filtres et le compteur se mettent à jour seuls.

**Catégories disponibles :** `carrosserie`, `peinture`, `covering`, `renovation`, `mecanique`.

Les mêmes principes s'appliquent aux tableaux `HERO` (photos d'accueil),
`ATELIER` (section À propos) et `PRESTATIONS`.

---

## 4. Remplacer les avis clients ⚠️

Les quatre avis affichés sont des **résumés** d'avis réellement publiés sur Google.
Ils ne doivent pas rester en l'état : ce ne sont pas des citations exactes.

**Option A — les vrais avis (le plus simple)**
Ouvrir la fiche Google de l'entreprise, copier le texte exact et le prénom de
chaque avis, puis remplacer le tableau `AVIS` dans `site-data.js`.

**Option B — un flux dynamique**
Brancher Google Places API, Elfsight, Trustindex ou équivalent, puis supprimer le
tableau `AVIS` et le slider correspondant dans `index.html`.

La note « 4,9 / 5 — 17 avis » est affichée telle quelle mais **volontairement
absente des données structurées** : Google pénalise les notes auto-déclarées
sur son propre site. La note remonte déjà via la fiche Google Business.

---

## 5. Polices de caractères

Le site charge IBM Plex depuis Google Fonts. C'est pratique, mais l'adresse IP du
visiteur est transmise à Google (mentionné dans la politique de confidentialité).

**Pour une conformité LPD / RGPD maximale**, hébergez les polices vous-même :

1. Télécharger IBM Plex Sans, IBM Plex Sans Condensed et IBM Plex Mono
   (licence libre SIL Open Font License) au format `.woff2`.
2. Les placer dans `assets/fonts/`.
3. Dans chaque `.html`, supprimer les trois lignes `<link>` vers `fonts.googleapis.com`
   et `fonts.gstatic.com`.
4. Ajouter les déclarations `@font-face` en haut de `assets/css/style.css`.
5. Retirer le paragraphe Google Fonts de `politique-confidentialite.html`.

Bonus : le site se charge plus vite.

---

## 6. Ce qui est déjà en place

**Référencement**
Titre et description uniques par page, Open Graph et Twitter Card, URL canoniques,
fil d'Ariane balisé, données structurées `AutoRepair` (adresse, coordonnées GPS,
horaires, zone desservie, catalogue de prestations), `sitemap.xml`, `robots.txt`,
titres H1-H3 hiérarchisés, textes alternatifs sur toutes les images, noms de
fichiers descriptifs.

**Performances**
Images en WebP, trois tailles avec `srcset`, chargement différé, dimensions
déclarées (pas de sauts de mise en page), préchargement de l'image d'accueil,
compression et cache navigateur configurés dans `.htaccess`.

**Accessibilité**
Navigation au clavier complète, focus visible, lien d'évitement, libellés de
formulaire associés, messages d'erreur annoncés, contrastes conformes,
`prefers-reduced-motion` respecté, zones tactiles d'au moins 44 px.

**Sécurité du formulaire**
Validation côté serveur (celle du navigateur peut être contournée), champ piège,
contrôle du délai de remplissage, limitation par adresse IP, vérification réelle du
contenu des fichiers envoyés, protection contre l'injection d'en-têtes,
journal de secours si l'envoi échoue.

---

## 7. Points à surveiller

- **Photos en basse définition** — trois images sources font moins de 1080 px de
  large (BMW M5, deux photos de cabine). Elles ont été agrandies ; demandez les
  originaux au client si possible.
- **Catégorie « Covering »** — une seule photo disponible. Demandez au client des
  photos de covering, ou retirez le filtre dans `index.html` et `realisations.html`.
- **Plaques d'immatriculation** — deux plaques lisibles ont été floutées. Faites de
  même sur toute nouvelle photo, ou demandez l'accord du propriétaire du véhicule.
- **Document AXA** — le partenariat avec l'agence AXA n'est pas affiché sur le site :
  le logo AXA et les coordonnées de l'agent sont des données de tiers. Une section
  « partenaire » peut être ajoutée si le client fournit une autorisation écrite.
- **Mesure d'audience** — aucun outil de suivi n'est installé. Si vous ajoutez
  Google Analytics ou Matomo, chargez-le dans `main.js` à l'endroit indiqué
  (section 10), uniquement après acceptation du bandeau cookies.

---

Conception et réalisation : Darko Spasenov.

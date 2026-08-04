/* =========================================================================
   CARROSSERIE PRO DYNAMIQUE — DONNÉES DU SITE
   -------------------------------------------------------------------------
   C'EST LE SEUL FICHIER À MODIFIER POUR :
     • ajouter / retirer des photos de réalisations   -> REALISATIONS
     • modifier les textes des prestations            -> PRESTATIONS
     • remplacer les avis clients                     -> AVIS
     • changer le téléphone, l'adresse, les horaires  -> ENTREPRISE

   AJOUTER UNE PHOTO DE RÉALISATION (3 étapes) :
     1. déposer l'image dans  assets/img/
        (format .webp conseillé, largeur 1080 px, nom en minuscules avec
         des tirets et des mots-clés : audi-a3-peinture-fribourg.webp)
     2. ajouter une ligne dans le tableau REALISATIONS ci-dessous
     3. enregistrer — rien d'autre à faire, les sliders se mettent à jour
   ========================================================================= */

/* ---- Coordonnées de l'entreprise ---------------------------------------
   Modifier ici met à jour les sliders et les scripts.
   ATTENTION : le téléphone et l'adresse apparaissent AUSSI en clair dans
   le HTML de chaque page (bon pour le référencement) — pensez à les
   modifier également dans les fichiers .html si vous les changez.        */
const ENTREPRISE = {
  nom: "Carrosserie Pro Dynamique",
  telephone: "078 329 48 49",
  telephoneLien: "tel:+41783294849",
  adresse: "La Maison Rouge 18, 1754 Corjolens",
  // Lien vers la fiche Google (avis + itinéraire)
  googleAvis: "https://www.google.com/maps/place/?q=place_id:ChIJ9zVUpdhxjkcRb6w5noRrG_0",
  googleItineraire: "https://www.google.com/maps/dir/?api=1&destination=Carrosserie+Pro+Dynamique+La+Maison+Rouge+18+1754+Corjolens",
  note: "4,9",
  nombreAvis: 17
};

/* ---- Prestations mises en avant sur l'accueil ---------------------------
   image : nom du fichier dans assets/img/ SANS le suffixe de taille
           (le site charge automatiquement -480 / -720 / -1080)            */
const PRESTATIONS = [
  {
    nom: "Réparation carrosserie",
    desc: "Réparation des dégâts légers ou importants après un choc.",
    image: "atelier-carrosserie-reparation-avry-fribourg",
    alt: "Atelier de carrosserie à Corjolens, véhicules en cours de réparation"
  },
  {
    nom: "Peinture automobile",
    desc: "Retouches précises ou remise en peinture complète.",
    image: "peinture-complete-elements-carrosserie-fribourg",
    alt: "Éléments de carrosserie fraîchement peints en rouge dans la cabine de peinture"
  },
  {
    nom: "Covering",
    desc: "Personnalisation ou protection de votre véhicule.",
    image: "audi-rs5-cabine-peinture-covering-fribourg",
    alt: "Audi RS5 noire préparée en cabine pour un covering"
  },
  {
    nom: "Mécanique et diagnostic",
    desc: "Recherche de panne, entretien et interventions mécaniques.",
    image: "porsche-718-gt4-rs-atelier-mecanique-fribourg",
    alt: "Porsche 718 GT4 RS dans l'atelier mécanique de Carrosserie Pro Dynamique"
  },
  {
    nom: "Préparation expertise",
    desc: "Contrôle et préparation du véhicule avant son expertise.",
    image: "bmw-m5-carrosserie-pro-dynamique-corjolens",
    alt: "BMW M5 devant l'enseigne Carrosserie Pro Dynamique à Corjolens"
  },
  {
    nom: "Protection et polish",
    desc: "Correction des défauts et protection durable de la carrosserie.",
    image: "lamborghini-huracan-atelier-carrosserie-fribourg",
    alt: "Lamborghini Huracán devant l'atelier de Carrosserie Pro Dynamique"
  }
];

/* ---- Réalisations -------------------------------------------------------
   categorie : "carrosserie" | "peinture" | "covering" | "renovation" | "mecanique"
               (une photo peut appartenir à plusieurs catégories :
                categorie: ["peinture", "carrosserie"])
   legende   : texte court affiché sur la photo
   alt       : description pour l'accessibilité et le référencement        */
const REALISATIONS = [
  {
    image: "lamborghini-huracan-atelier-carrosserie-fribourg",
    categorie: ["renovation", "carrosserie"],
    legende: "Lamborghini Huracán — passage à l'atelier",
    alt: "Lamborghini Huracán grise devant l'atelier Carrosserie Pro Dynamique à Corjolens"
  },
  {
    image: "peinture-complete-elements-carrosserie-fribourg",
    categorie: ["peinture"],
    legende: "Remise en peinture — éléments démontés en cabine",
    alt: "Portière et aile peintes en rouge dans la cabine de peinture"
  },
  {
    image: "bmw-m5-carrosserie-pro-dynamique-corjolens",
    categorie: ["carrosserie", "renovation"],
    legende: "BMW M5 — véhicule terminé",
    alt: "BMW M5 grise terminée devant l'enseigne Carrosserie Pro Dynamique"
  },
  {
    image: "peinture-capot-ailes-cabine-fribourg",
    categorie: ["peinture"],
    legende: "Capot et ailes — application du vernis",
    alt: "Capot et ailes noirs suspendus dans la cabine de peinture après vernissage"
  },
  {
    image: "audi-rs3-carrosserie-peinture-fribourg",
    categorie: ["carrosserie", "peinture"],
    legende: "Audi RS3 — finition brillante",
    alt: "Audi RS3 noire terminée devant l'atelier"
  },
  {
    image: "atelier-carrosserie-reparation-avry-fribourg",
    categorie: ["carrosserie", "mecanique"],
    legende: "Atelier — réparations en cours",
    alt: "Intérieur de l'atelier avec plusieurs véhicules en cours de réparation et un pont élévateur"
  },
  {
    image: "audi-rs5-cabine-peinture-covering-fribourg",
    categorie: ["peinture", "covering"],
    legende: "Audi RS5 — préparation en cabine",
    alt: "Audi RS5 noire en cabine de peinture"
  },
  {
    image: "peinture-cabine-masquage-vehicule-fribourg",
    categorie: ["peinture"],
    legende: "Masquage complet avant peinture",
    alt: "Véhicule entièrement masqué avant l'application de la peinture"
  },
  {
    image: "audi-rsq3-atelier-carrosserie-fribourg",
    categorie: ["carrosserie", "renovation"],
    legende: "Audi RS Q3 — véhicule prêt à être restitué",
    alt: "Audi RS Q3 rouge terminée dans l'atelier"
  },
  {
    image: "porsche-718-gt4-rs-atelier-mecanique-fribourg",
    categorie: ["mecanique", "renovation"],
    legende: "Porsche 718 GT4 RS — intervention atelier",
    alt: "Porsche 718 GT4 RS grise dans l'atelier"
  },
  {
    image: "preparation-peinture-cabine-carrosserie-avry",
    categorie: ["peinture", "carrosserie"],
    legende: "Préparation en cabine — protection des surfaces",
    alt: "Véhicule protégé et masqué dans la cabine de peinture"
  },
  {
    image: "finition-interieur-vehicule-premium-fribourg",
    categorie: ["renovation"],
    legende: "Contrôle des finitions",
    alt: "Intérieur d'un véhicule premium après contrôle des finitions"
  }
];

/* ---- Photos du hero (page d'accueil) ----------------------------------- */
const HERO = [
  {
    image: "lamborghini-huracan-atelier-carrosserie-fribourg",
    legende: "Atelier — Corjolens",
    alt: "Lamborghini Huracán devant l'atelier Carrosserie Pro Dynamique à Corjolens"
  },
  {
    image: "peinture-complete-elements-carrosserie-fribourg",
    legende: "Cabine de peinture",
    alt: "Éléments de carrosserie peints en rouge dans la cabine de peinture"
  },
  {
    image: "bmw-m5-carrosserie-pro-dynamique-corjolens",
    legende: "Véhicule terminé",
    alt: "BMW M5 terminée devant l'enseigne Carrosserie Pro Dynamique"
  },
  {
    image: "atelier-carrosserie-reparation-avry-fribourg",
    legende: "Réparations en cours",
    alt: "Atelier de carrosserie avec plusieurs véhicules en réparation"
  },
  {
    image: "audi-rs5-cabine-peinture-covering-fribourg",
    legende: "Préparation en cabine",
    alt: "Audi RS5 noire en cabine de peinture"
  }
];

/* ---- Photos de l'atelier (section À propos) ---------------------------- */
const ATELIER = [
  {
    image: "atelier-carrosserie-reparation-avry-fribourg",
    alt: "Atelier de Carrosserie Pro Dynamique à Corjolens"
  },
  {
    image: "audi-rsq3-atelier-carrosserie-fribourg",
    alt: "Audi RS Q3 rouge dans l'atelier de Carrosserie Pro Dynamique"
  },
  {
    image: "peinture-capot-ailes-cabine-fribourg",
    alt: "Cabine de peinture de l'atelier"
  },
  {
    image: "porsche-718-gt4-rs-atelier-mecanique-fribourg",
    alt: "Porsche dans l'espace mécanique de l'atelier"
  }
];

/* ---- Avis clients -------------------------------------------------------
   ⚠️ IMPORTANT — À REMPLACER AVANT LA MISE EN LIGNE ⚠️
   Les textes ci-dessous sont des RÉSUMÉS d'avis réellement publiés sur la
   fiche Google de l'entreprise. Ils ne doivent PAS être présentés comme des
   citations exactes. Deux options :
     A. copier les vrais avis Google (texte + prénom) à la place ;
     B. brancher un flux dynamique (Google Places API / Elfsight / Trustindex)
        et supprimer ce tableau.
   Tant que ce n'est pas fait, laissez PLACEHOLDER_AVIS = true : une mention
   « extraits d'avis Google » s'affiche à la place d'un faux nom.            */
const PLACEHOLDER_AVIS = true;

const AVIS = [
  {
    texte: "Travail impeccable sur l'arrière du véhicule, bas de caisse, ailes et pare-chocs compris. Facture très correcte par rapport aux autres carrossiers.",
    auteur: "Avis Google",
    note: 5
  },
  {
    texte: "Excellent service, équipe très sympathique et voiture rendue en parfait état, dans un délai très court.",
    auteur: "Avis Google",
    note: 5
  },
  {
    texte: "Un travail très minutieux et un patron à l'écoute. Je recommande sans hésiter cette carrosserie.",
    auteur: "Avis Google",
    note: 5
  },
  {
    texte: "Toutes les prestations de cet établissement sont à la hauteur de ce qui est annoncé.",
    auteur: "Avis Google",
    note: 5
  }
];

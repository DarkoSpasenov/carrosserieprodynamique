<?php
/* =========================================================================
   CARROSSERIE PRO DYNAMIQUE — CONFIGURATION DU FORMULAIRE
   -------------------------------------------------------------------------
   ⚠️ C'EST LE SEUL FICHIER À MODIFIER POUR FAIRE FONCTIONNER LE FORMULAIRE.
   ========================================================================= */

// -------------------------------------------------------------------------
// 1. ADRESSE QUI REÇOIT LES DEMANDES DE DEVIS
//    Remplacer par l'adresse professionnelle du client.
//    Plusieurs destinataires possibles : séparés par une virgule.
// -------------------------------------------------------------------------
define('DESTINATAIRE', 'contact@carrosserieprodynamique.ch');

// -------------------------------------------------------------------------
// 2. ADRESSE D'EXPÉDITION
//    IMPORTANT : elle doit appartenir au domaine du site, sinon les messages
//    partent en indésirables (ne jamais mettre l'adresse du visiteur ici).
// -------------------------------------------------------------------------
define('EXPEDITEUR', 'site@carrosserieprodynamique.ch');
define('EXPEDITEUR_NOM', 'Site Carrosserie Pro Dynamique');

// -------------------------------------------------------------------------
// 3. PAGES DE RETOUR
// -------------------------------------------------------------------------
define('PAGE_SUCCES', '../merci.html');
define('PAGE_FORMULAIRE', '../devis.html');

// -------------------------------------------------------------------------
// 4. RÉGLAGES (à laisser tels quels dans la plupart des cas)
// -------------------------------------------------------------------------
define('MAX_PHOTOS', 6);                    // nombre de photos acceptées
define('MAX_OCTETS_PHOTO', 6 * 1024 * 1024); // 6 Mo par photo
define('MAX_OCTETS_TOTAL', 20 * 1024 * 1024); // 20 Mo au total (limite des messageries)
define('DELAI_MINIMAL', 4);                 // secondes minimum de remplissage (anti-robot)
define('DELAI_ENTRE_ENVOIS', 60);           // secondes entre deux envois depuis la même IP

// Copie du message envoyée au demandeur (true / false)
define('ACCUSE_RECEPTION', true);

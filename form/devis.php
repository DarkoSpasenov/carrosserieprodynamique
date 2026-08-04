<?php
/* =========================================================================
   CARROSSERIE PRO DYNAMIQUE — TRAITEMENT DU FORMULAIRE DE DEVIS
   -------------------------------------------------------------------------
   Ne rien modifier ici : les réglages sont dans config.php.

   Ce script :
     1. refuse tout ce qui n'est pas une requête POST ;
     2. bloque les robots (champ piège + délai de remplissage + limite par IP) ;
     3. valide chaque champ côté serveur (la validation du navigateur
        peut être contournée, elle ne suffit jamais) ;
     4. vérifie que les fichiers envoyés sont bien des images ;
     5. compose un e-mail lisible avec les photos en pièces jointes ;
     6. renvoie vers merci.html en cas de succès, vers devis.html sinon.
   ========================================================================= */

require __DIR__ . '/config.php';

header('X-Content-Type-Options: nosniff');

/* ---- 1. Méthode ------------------------------------------------------- */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ' . PAGE_FORMULAIRE);
    exit;
}

/* ---- Utilitaires ------------------------------------------------------ */
function nettoyer($valeur, $longueur = 200) {
    $valeur = is_string($valeur) ? $valeur : '';
    $valeur = str_replace(array("\r", "\n", "%0a", "%0d"), ' ', $valeur); // anti-injection d'en-têtes
    $valeur = trim(strip_tags($valeur));
    return mb_substr($valeur, 0, $longueur);
}

function nettoyer_texte($valeur, $longueur = 3000) {
    $valeur = is_string($valeur) ? $valeur : '';
    $valeur = trim(strip_tags($valeur));
    return mb_substr($valeur, 0, $longueur);
}

function echouer($code) {
    header('Location: ' . PAGE_FORMULAIRE . '?erreur=' . urlencode($code) . '#formulaire-devis');
    exit;
}

/* ---- 2. Anti-spam ----------------------------------------------------- */

// a) champ piège : invisible pour un humain, souvent rempli par les robots
if (!empty($_POST['site_web'])) {
    header('Location: ' . PAGE_SUCCES); // on fait semblant d'accepter
    exit;
}

// b) formulaire rempli trop vite = robot
$ouvert = isset($_POST['ouvert_a']) ? (int) $_POST['ouvert_a'] : 0;
if ($ouvert > 0 && (time() - $ouvert) < DELAI_MINIMAL) {
    echouer('trop-rapide');
}

// c) limitation du nombre d'envois par adresse IP
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
$verrou = sys_get_temp_dir() . '/cpd-' . md5($ip) . '.txt';
if (file_exists($verrou) && (time() - filemtime($verrou)) < DELAI_ENTRE_ENVOIS) {
    echouer('trop-frequent');
}

/* ---- 3. Champs -------------------------------------------------------- */
$nom          = nettoyer(isset($_POST['nom']) ? $_POST['nom'] : '', 80);
$telephone    = nettoyer(isset($_POST['telephone']) ? $_POST['telephone'] : '', 30);
$email        = nettoyer(isset($_POST['email']) ? $_POST['email'] : '', 120);
$marque       = nettoyer(isset($_POST['marque']) ? $_POST['marque'] : '', 40);
$modele       = nettoyer(isset($_POST['modele']) ? $_POST['modele'] : '', 40);
$annee        = nettoyer(isset($_POST['annee']) ? $_POST['annee'] : '', 4);
$plaque       = nettoyer(isset($_POST['plaque']) ? $_POST['plaque'] : '', 20);
$type         = nettoyer(isset($_POST['type_demande']) ? $_POST['type_demande'] : '', 40);
$description  = nettoyer_texte(isset($_POST['description']) ? $_POST['description'] : '', 3000);
$prefere      = nettoyer(isset($_POST['contact_prefere']) ? $_POST['contact_prefere'] : '', 20);
$consentement = !empty($_POST['confidentialite']);

$types_admis = array('Carrosserie', 'Peinture', 'Covering', 'Mécanique', 'Diagnostic',
                     'Préparation expertise', 'Protection céramique', 'Polish',
                     'Pare-brise', 'Autre');

$erreurs = array();
if (mb_strlen($nom) < 2)                                 $erreurs[] = 'nom';
if (!preg_match('/^[0-9+()\.\s-]{9,20}$/', $telephone))  $erreurs[] = 'telephone';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))          $erreurs[] = 'email';
if (mb_strlen($marque) < 1)                              $erreurs[] = 'marque';
if (mb_strlen($modele) < 1)                              $erreurs[] = 'modele';
if ($annee !== '' && ($annee < 1950 || $annee > 2030))   $erreurs[] = 'annee';
if (!in_array($type, $types_admis, true))                $erreurs[] = 'type';
if (mb_strlen($description) < 15)                        $erreurs[] = 'description';
if (!in_array($prefere, array('Téléphone', 'E-mail'), true)) $erreurs[] = 'contact';
if (!$consentement)                                      $erreurs[] = 'confidentialite';

if ($erreurs) {
    echouer('champs:' . implode(',', $erreurs));
}

/* ---- 4. Photos -------------------------------------------------------- */
$pieces = array();
$total = 0;

if (!empty($_FILES['photos']) && is_array($_FILES['photos']['name'])) {
    $nb = count($_FILES['photos']['name']);
    for ($i = 0; $i < $nb && count($pieces) < MAX_PHOTOS; $i++) {
        if ($_FILES['photos']['error'][$i] !== UPLOAD_ERR_OK) continue;

        $tmp    = $_FILES['photos']['tmp_name'][$i];
        $taille = (int) $_FILES['photos']['size'][$i];

        if ($taille <= 0 || $taille > MAX_OCTETS_PHOTO)  continue;
        if ($total + $taille > MAX_OCTETS_TOTAL)         break;
        if (!is_uploaded_file($tmp))                     continue;

        // vérification réelle du contenu (et non de l'extension annoncée)
        $info = @getimagesize($tmp);
        $types_images = array(IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP);
        if ($info === false || !in_array($info[2], $types_images, true)) continue;

        $extension = image_type_to_extension($info[2], false);
        $nom_fichier = 'photo-' . (count($pieces) + 1) . '.' . $extension;

        $pieces[] = array(
            'nom'      => $nom_fichier,
            'type'     => $info['mime'],
            'contenu'  => file_get_contents($tmp)
        );
        $total += $taille;
    }
}

/* ---- 5. Composition du message ---------------------------------------- */
$horodatage = date('d.m.Y à H:i');

$corps  = "NOUVELLE DEMANDE DE DEVIS\n";
$corps .= "Reçue le " . $horodatage . "\n";
$corps .= str_repeat('=', 52) . "\n\n";
$corps .= "CLIENT\n";
$corps .= "  Nom               : " . $nom . "\n";
$corps .= "  Téléphone         : " . $telephone . "\n";
$corps .= "  E-mail            : " . $email . "\n";
$corps .= "  Contact préféré   : " . $prefere . "\n\n";
$corps .= "VÉHICULE\n";
$corps .= "  Marque            : " . $marque . "\n";
$corps .= "  Modèle            : " . $modele . "\n";
$corps .= "  Année             : " . ($annee !== '' ? $annee : 'non précisée') . "\n";
$corps .= "  Plaque            : " . ($plaque !== '' ? $plaque : 'non précisée') . "\n\n";
$corps .= "DEMANDE\n";
$corps .= "  Type              : " . $type . "\n";
$corps .= "  Photos jointes    : " . count($pieces) . "\n\n";
$corps .= "  Description :\n";
$corps .= "  " . str_replace("\n", "\n  ", $description) . "\n\n";
$corps .= str_repeat('-', 52) . "\n";
$corps .= "Répondre directement à ce message écrit au client.\n";

$sujet = 'Devis ' . $type . ' — ' . $marque . ' ' . $modele . ' — ' . $nom;

/* Encodage MIME du sujet (accents) */
$sujet_encode = '=?UTF-8?B?' . base64_encode($sujet) . '?=';
$expediteur_nom = '=?UTF-8?B?' . base64_encode(EXPEDITEUR_NOM) . '?=';

$frontiere = md5(uniqid((string) mt_rand(), true));

$entetes  = 'From: ' . $expediteur_nom . ' <' . EXPEDITEUR . '>' . "\r\n";
$entetes .= 'Reply-To: ' . $email . "\r\n";
$entetes .= 'MIME-Version: 1.0' . "\r\n";
$entetes .= 'X-Mailer: PHP/' . phpversion() . "\r\n";

if ($pieces) {
    $entetes .= 'Content-Type: multipart/mixed; boundary="' . $frontiere . '"' . "\r\n";

    $message  = "--" . $frontiere . "\r\n";
    $message .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $message .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $message .= chunk_split(base64_encode($corps)) . "\r\n";

    foreach ($pieces as $p) {
        $message .= "--" . $frontiere . "\r\n";
        $message .= 'Content-Type: ' . $p['type'] . '; name="' . $p['nom'] . '"' . "\r\n";
        $message .= "Content-Transfer-Encoding: base64\r\n";
        $message .= 'Content-Disposition: attachment; filename="' . $p['nom'] . '"' . "\r\n\r\n";
        $message .= chunk_split(base64_encode($p['contenu'])) . "\r\n";
    }
    $message .= "--" . $frontiere . "--";
} else {
    $entetes .= 'Content-Type: text/plain; charset=UTF-8' . "\r\n";
    $entetes .= 'Content-Transfer-Encoding: base64' . "\r\n";
    $message = chunk_split(base64_encode($corps));
}

$envoye = @mail(DESTINATAIRE, $sujet_encode, $message, $entetes, '-f' . EXPEDITEUR);

if (!$envoye) {
    // Journal de secours : la demande n'est pas perdue si la messagerie échoue.
    @file_put_contents(__DIR__ . '/demandes-non-envoyees.log',
        "\n\n===== " . $horodatage . " =====\n" . $corps, FILE_APPEND);
    echouer('envoi');
}

/* ---- 6. Accusé de réception au client --------------------------------- */
if (ACCUSE_RECEPTION) {
    $reponse  = "Bonjour " . $nom . ",\n\n";
    $reponse .= "Votre demande a bien été envoyée. Carrosserie Pro Dynamique vous contactera ";
    $reponse .= "rapidement pour examiner votre demande.\n\n";
    $reponse .= "Récapitulatif :\n";
    $reponse .= "  Prestation : " . $type . "\n";
    $reponse .= "  Véhicule   : " . $marque . ' ' . $modele . ($annee !== '' ? ' (' . $annee . ')' : '') . "\n\n";
    $reponse .= "Si votre demande est urgente, appelez directement l'atelier au 078 329 48 49.\n\n";
    $reponse .= "Carrosserie Pro Dynamique\n";
    $reponse .= "La Maison Rouge 18, 1754 Corjolens\n";
    $reponse .= "078 329 48 49\n";

    $entetes_client  = 'From: ' . $expediteur_nom . ' <' . EXPEDITEUR . '>' . "\r\n";
    $entetes_client .= 'MIME-Version: 1.0' . "\r\n";
    $entetes_client .= 'Content-Type: text/plain; charset=UTF-8' . "\r\n";
    $entetes_client .= 'Content-Transfer-Encoding: base64' . "\r\n";

    @mail($email,
          '=?UTF-8?B?' . base64_encode('Votre demande de devis — Carrosserie Pro Dynamique') . '?=',
          chunk_split(base64_encode($reponse)),
          $entetes_client,
          '-f' . EXPEDITEUR);
}

/* ---- 7. Redirection --------------------------------------------------- */
@touch($verrou);
header('Location: ' . PAGE_SUCCES);
exit;

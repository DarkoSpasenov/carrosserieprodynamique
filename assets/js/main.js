/* =========================================================================
   CARROSSERIE PRO DYNAMIQUE — Script principal
   -------------------------------------------------------------------------
   Contenu :
     1. Utilitaires
     2. Classe Diapo (slider réutilisable : flèches, points, tactile, clavier)
     3. En-tête (compactage au défilement + menu mobile)
     4. Hero
     5. Prestations (sélecteur qui change la photo)
     6. Réalisations (filtres par catégorie + slider)
     7. Atelier & avis
     8. Apparition des sections au défilement
     9. Formulaire de devis (validation + photos)
    10. Cookies, année du copyright
   Les CONTENUS se modifient dans assets/js/site-data.js, pas ici.
   ========================================================================= */
(function () {
  "use strict";

  /* ====== 1. UTILITAIRES ================================================ */
  const qs = (sel, ctx) => (ctx || document).querySelector(sel);
  const qsa = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CHEMIN_IMG = "assets/img/";

  /** Construit une balise <img> responsive à partir d'un nom de fichier
   *  (sans le suffixe de taille). Les 3 tailles -480/-720/-1080 doivent exister. */
  function baliseImage(nom, alt, options) {
    const o = options || {};
    return (
      '<img src="' + CHEMIN_IMG + nom + '-720.webp" ' +
      'srcset="' + CHEMIN_IMG + nom + '-480.webp 480w, ' +
                   CHEMIN_IMG + nom + '-720.webp 720w, ' +
                   CHEMIN_IMG + nom + '-1080.webp 1080w" ' +
      'sizes="' + (o.sizes || "(max-width: 900px) 100vw, 50vw") + '" ' +
      'width="' + (o.width || 1080) + '" height="' + (o.height || 1440) + '" ' +
      'alt="' + (alt || "").replace(/"/g, "&quot;") + '" ' +
      'loading="' + (o.eager ? "eager" : "lazy") + '" decoding="async">'
    );
  }

  /* ====== 2. CLASSE DIAPO =============================================== */
  /** Slider minimal : boucle, tactile, clavier, lecture auto optionnelle.
   *  Usage : new Diapo(element, { auto: 6000, points: true, fleches: true }) */
  class Diapo {
    constructor(racine, options) {
      this.racine = racine;
      this.opt = Object.assign(
        { auto: 0, points: true, fleches: true, parVue: 1, boucle: true },
        options || {}
      );
      this.piste = qs(".diapo__piste", racine);
      if (!this.piste) return;
      this.items = qsa(".diapo__item", this.piste);
      this.index = 0;
      this.minuteur = null;
      if (this.items.length === 0) return;

      this.calculerParVue();
      if (this.items.length > this.parVue) {
        if (this.opt.fleches) this.creerFleches();
        if (this.opt.points) this.creerPoints();
        this.activerTactile();
        this.activerClavier();
        this.lancerAuto();
      }
      this.majAria();

      window.addEventListener("resize", () => {
        const avant = this.parVue;
        this.calculerParVue();
        if (avant !== this.parVue) {
          this.index = 0;
          this.creerPoints();
          this.aller(0);
        }
      });
    }

    calculerParVue() {
      const pv = this.opt.parVue;
      this.parVue = typeof pv === "function" ? pv(window.innerWidth) : pv;
      this.items.forEach((el) => { el.style.flexBasis = 100 / this.parVue + "%"; });
      this.maxIndex = Math.max(0, this.items.length - this.parVue);
    }

    creerFleches() {
      const icone = (d) =>
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="' + d + '"/></svg>';
      const prec = document.createElement("button");
      prec.className = "diapo__nav diapo__nav--prec";
      prec.type = "button";
      prec.setAttribute("aria-label", "Photo précédente");
      prec.innerHTML = icone("M15 5 8 12l7 7");
      const suiv = document.createElement("button");
      suiv.className = "diapo__nav diapo__nav--suiv";
      suiv.type = "button";
      suiv.setAttribute("aria-label", "Photo suivante");
      suiv.innerHTML = icone("M9 5l7 7-7 7");
      prec.addEventListener("click", () => { this.precedent(); this.relancerAuto(); });
      suiv.addEventListener("click", () => { this.suivant(); this.relancerAuto(); });
      this.racine.append(prec, suiv);
    }

    creerPoints() {
      if (!this.opt.points) return;
      let zone = qs(".diapo__points", this.racine);
      if (zone) zone.remove();
      zone = document.createElement("div");
      zone.className = "diapo__points";
      zone.setAttribute("role", "tablist");
      zone.setAttribute("aria-label", "Choisir une photo");
      for (let i = 0; i <= this.maxIndex; i++) {
        const p = document.createElement("button");
        p.type = "button";
        p.className = "diapo__point" + (i === this.index ? " est-active" : "");
        p.setAttribute("aria-label", "Photo " + (i + 1));
        p.addEventListener("click", () => { this.aller(i); this.relancerAuto(); });
        zone.appendChild(p);
      }
      this.points = zone;
      this.racine.appendChild(zone);
    }

    activerTactile() {
      let x0 = null, y0 = null, delta = 0, glisse = false;
      this.piste.addEventListener("touchstart", (e) => {
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
        delta = 0; glisse = false;
        this.arreterAuto();
      }, { passive: true });
      this.piste.addEventListener("touchmove", (e) => {
        if (x0 === null) return;
        const dx = e.touches[0].clientX - x0;
        const dy = e.touches[0].clientY - y0;
        if (!glisse && Math.abs(dx) > Math.abs(dy) + 4) glisse = true;
        if (glisse) delta = dx;
      }, { passive: true });
      this.piste.addEventListener("touchend", () => {
        if (glisse && Math.abs(delta) > 45) { delta < 0 ? this.suivant() : this.precedent(); }
        x0 = null; this.lancerAuto();
      });
    }

    activerClavier() {
      this.racine.setAttribute("tabindex", "0");
      this.racine.setAttribute("role", "group");
      this.racine.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); this.precedent(); this.relancerAuto(); }
        if (e.key === "ArrowRight") { e.preventDefault(); this.suivant(); this.relancerAuto(); }
      });
      this.racine.addEventListener("mouseenter", () => this.arreterAuto());
      this.racine.addEventListener("mouseleave", () => this.lancerAuto());
      this.racine.addEventListener("focusin", () => this.arreterAuto());
    }

    aller(i) {
      if (this.opt.boucle) {
        if (i < 0) i = this.maxIndex;
        if (i > this.maxIndex) i = 0;
      } else {
        i = Math.min(Math.max(i, 0), this.maxIndex);
      }
      this.index = i;
      this.piste.style.transform = "translate3d(-" + (i * (100 / this.parVue)) + "%,0,0)";
      if (this.points) {
        qsa(".diapo__point", this.points).forEach((p, n) =>
          p.classList.toggle("est-active", n === i)
        );
      }
      this.majAria();
      this.racine.dispatchEvent(new CustomEvent("diapo:change", { detail: { index: i } }));
    }

    majAria() {
      this.items.forEach((el, n) => {
        const visible = n >= this.index && n < this.index + this.parVue;
        el.setAttribute("aria-hidden", visible ? "false" : "true");
        qsa("a, button", el).forEach((f) => {
          visible ? f.removeAttribute("tabindex") : f.setAttribute("tabindex", "-1");
        });
      });
    }

    suivant() { this.aller(this.index + 1); }
    precedent() { this.aller(this.index - 1); }

    lancerAuto() {
      if (!this.opt.auto || mouvementReduit || this.items.length <= this.parVue) return;
      this.arreterAuto();
      this.minuteur = setInterval(() => this.suivant(), this.opt.auto);
    }
    arreterAuto() { if (this.minuteur) { clearInterval(this.minuteur); this.minuteur = null; } }
    relancerAuto() { this.arreterAuto(); this.lancerAuto(); }

    /** Remplace toutes les diapositives (utilisé par les filtres de la galerie) */
    remplacer(html) {
      this.piste.innerHTML = html;
      this.items = qsa(".diapo__item", this.piste);
      this.index = 0;
      this.calculerParVue();
      this.creerPoints();
      const trop = this.items.length <= this.parVue;
      qsa(".diapo__nav", this.racine).forEach((f) => { f.hidden = trop; });
      this.piste.style.transform = "translate3d(0,0,0)";
      this.majAria();
    }
  }

  /* ====== 3. EN-TÊTE ==================================================== */
  const entete = qs(".entete");
  if (entete) {
    const surveiller = () => entete.classList.toggle("est-compact", window.scrollY > 60);
    surveiller();
    window.addEventListener("scroll", surveiller, { passive: true });
  }

  const burger = qs(".burger");
  const navMobile = qs(".nav-mobile");
  if (burger && navMobile) {
    const basculer = (ouvert) => {
      burger.setAttribute("aria-expanded", String(ouvert));
      navMobile.classList.toggle("est-ouvert", ouvert);
      document.body.style.overflow = ouvert ? "hidden" : "";
    };
    burger.addEventListener("click", () =>
      basculer(burger.getAttribute("aria-expanded") !== "true")
    );
    qsa("a", navMobile).forEach((a) => a.addEventListener("click", () => basculer(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") basculer(false); });
  }

  /* ====== 4. HERO ======================================================= */
  const heroDiapo = qs("[data-diapo='hero']");
  if (heroDiapo && typeof HERO !== "undefined") {
    const piste = qs(".diapo__piste", heroDiapo);
    // la 1re image est déjà dans le HTML (chargement prioritaire) : on ajoute les suivantes
    HERO.slice(1).forEach((v) => {
      const item = document.createElement("div");
      item.className = "diapo__item";
      item.innerHTML = baliseImage(v.image, v.alt, { sizes: "(max-width: 900px) 100vw, 50vw" });
      item.dataset.legende = v.legende || "";
      piste.appendChild(item);
    });
    const legende = qs(".hero__legende", heroDiapo.closest(".hero__media"));
    const d = new Diapo(heroDiapo, { auto: 6500, points: true, fleches: false });
    if (legende) {
      heroDiapo.addEventListener("diapo:change", (e) => {
        const item = qsa(".diapo__item", piste)[e.detail.index];
        if (item && item.dataset.legende) legende.textContent = item.dataset.legende;
      });
    }
  }

  /* ====== 5. PRESTATIONS ================================================ */
  const listePrestations = qs("[data-prestations]");
  const visuelPrestations = qs("[data-prestations-visuel]");
  if (listePrestations && visuelPrestations && typeof PRESTATIONS !== "undefined") {
    // Construction de la liste
    listePrestations.innerHTML = PRESTATIONS.map((p, i) =>
      '<li class="prestation' + (i === 0 ? " est-active" : "") + '">' +
        '<button type="button" class="prestation__btn" aria-pressed="' + (i === 0) + '">' +
          '<span class="prestation__nom">' + p.nom + '</span>' +
          '<span class="prestation__desc">' + p.desc + '</span>' +
        "</button>" +
      "</li>"
    ).join("");

    // Construction des visuels superposés
    visuelPrestations.innerHTML = PRESTATIONS.map((p, i) =>
      baliseImage(p.image, p.alt, { sizes: "(max-width: 900px) 100vw, 46vw", eager: i === 0 })
        .replace("<img ", '<img class="' + (i === 0 ? "est-visible" : "") + '" ')
    ).join("");

    const lis = qsa(".prestation", listePrestations);
    const imgs = qsa("img", visuelPrestations);
    const choisir = (i) => {
      lis.forEach((li, n) => {
        li.classList.toggle("est-active", n === i);
        qs(".prestation__btn", li).setAttribute("aria-pressed", String(n === i));
      });
      imgs.forEach((img, n) => img.classList.toggle("est-visible", n === i));
    };
    lis.forEach((li, i) => {
      const btn = qs(".prestation__btn", li);
      btn.addEventListener("click", () => choisir(i));
      btn.addEventListener("mouseenter", () => { if (window.innerWidth > 900) choisir(i); });
      btn.addEventListener("focus", () => choisir(i));
    });
  }

  /* ====== 6. RÉALISATIONS =============================================== */
  const galerie = qs("[data-galerie]");
  if (galerie && typeof REALISATIONS !== "undefined") {
    const scene = qs(".diapo", galerie);
    const legende = qs(".galerie__legende", galerie);
    const compteur = qs(".galerie__compteur", galerie);
    let liste = REALISATIONS.slice();

    // Chaque photo est affichée en vignette portrait : plusieurs de front
    // sur grand écran, une seule sur téléphone.
    const rendre = (items) =>
      items.map((r) =>
        '<div class="diapo__item"><figure class="vignette">' +
          baliseImage(r.image, r.alt, { sizes: "(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 32vw" }) +
          (r.legende ? "<figcaption>" + r.legende + "</figcaption>" : "") +
        "</figure></div>"
      ).join("");

    qs(".diapo__piste", scene).innerHTML = rendre(liste);
    const diapo = new Diapo(scene, {
      auto: 0,
      points: true,
      fleches: true,
      parVue: (w) => (w > 1100 ? 3 : w > 700 ? 2 : 1)
    });

    const majTextes = () => {
      const total = qsa(".diapo__item", scene).length;
      if (legende) legende.textContent = "";
      if (compteur) compteur.textContent = total
        ? String(Math.min(diapo.index + diapo.parVue, total)).padStart(2, "0") +
          " / " + String(total).padStart(2, "0") + " photos"
        : "Aucune photo dans cette catégorie.";
    };
    scene.addEventListener("diapo:change", majTextes);
    majTextes();

    qsa(".filtre", galerie).forEach((btn) => {
      btn.addEventListener("click", () => {
        qsa(".filtre", galerie).forEach((b) => {
          b.classList.toggle("est-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        const cat = btn.dataset.filtre;
        liste = cat === "tout"
          ? REALISATIONS.slice()
          : REALISATIONS.filter((r) => [].concat(r.categorie).indexOf(cat) !== -1);
        diapo.remplacer(rendre(liste));
        majTextes();
      });
    });
  }

  /* ====== 7. ATELIER & AVIS ============================================= */
  const atelier = qs("[data-diapo='atelier']");
  if (atelier && typeof ATELIER !== "undefined") {
    qs(".diapo__piste", atelier).innerHTML = ATELIER.map((a) =>
      '<div class="diapo__item">' +
        baliseImage(a.image, a.alt, { sizes: "(max-width: 900px) 100vw, 46vw" }) +
      "</div>"
    ).join("");
    new Diapo(atelier, { auto: 7000, points: true, fleches: true });
  }

  const avis = qs("[data-diapo='avis']");
  if (avis && typeof AVIS !== "undefined") {
    const etoile =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
    qs(".diapo__piste", avis).innerHTML = AVIS.map((a) =>
      '<div class="diapo__item"><figure class="avis-carte">' +
        '<div class="note__etoiles" aria-label="' + a.note + ' étoiles sur 5">' +
          etoile.repeat(a.note) +
        "</div>" +
        '<blockquote class="avis-carte__texte">' + a.texte + "</blockquote>" +
        '<figcaption class="avis-carte__auteur">' + a.auteur + "</figcaption>" +
      "</figure></div>"
    ).join("");
    new Diapo(avis, {
      auto: 8000,
      points: true,
      fleches: true,
      parVue: (w) => (w > 1000 ? 2 : 1)
    });
  }

  /* ====== 8. APPARITION AU DÉFILEMENT =================================== */
  const aReveler = qsa(".reveal");
  if (aReveler.length && "IntersectionObserver" in window && !mouvementReduit) {
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("est-visible"); obs.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    aReveler.forEach((el) => obs.observe(el));
  } else {
    aReveler.forEach((el) => el.classList.add("est-visible"));
  }

  /* ====== 9. FORMULAIRE DE DEVIS ======================================== */
  const form = qs("#formulaire-devis");
  if (form) {
    const messages = {
      valueMissing: "Merci de compléter ce champ.",
      typeMismatch: "Le format saisi n'est pas valide.",
      patternMismatch: "Le format saisi n'est pas valide.",
      tooShort: "Merci de donner un peu plus de détails."
    };

    const erreurDe = (champ) => {
      const v = champ.validity;
      if (v.valueMissing) return champ.type === "checkbox"
        ? "Vous devez accepter la politique de confidentialité pour envoyer le formulaire."
        : messages.valueMissing;
      if (v.typeMismatch && champ.type === "email") return "Merci d'indiquer une adresse e-mail valide (exemple : nom@domaine.ch).";
      if (v.patternMismatch && champ.name === "telephone") return "Merci d'indiquer un numéro de téléphone valide (exemple : 079 123 45 67).";
      if (v.tooShort) return "Merci de décrire votre demande en quelques mots de plus.";
      return messages[Object.keys(messages).find((k) => v[k])] || "Merci de vérifier ce champ.";
    };

    const valider = (champ) => {
      const zone = champ.closest(".champ") || champ.closest(".case-zone");
      const bloc = zone ? qs(".champ__erreur", zone) : null;
      const ok = champ.checkValidity();
      champ.setAttribute("aria-invalid", ok ? "false" : "true");
      if (bloc) bloc.textContent = ok ? "" : erreurDe(champ);
      return ok;
    };

    qsa("input, select, textarea", form).forEach((champ) => {
      champ.addEventListener("blur", () => valider(champ));
      champ.addEventListener("input", () => {
        if (champ.getAttribute("aria-invalid") === "true") valider(champ);
      });
    });

    // --- Photos : sélection, glisser-déposer, aperçus, suppression
    const depot = qs("#depot-photos", form);
    const entree = qs("#photos", form);
    const apercus = qs("#apercus-photos", form);
    const MAX_FICHIERS = 6;
    const MAX_OCTETS = 6 * 1024 * 1024; // 6 Mo par photo
    let fichiers = [];

    const rafraichirApercus = () => {
      if (!apercus) return;
      apercus.innerHTML = "";
      fichiers.forEach((f, i) => {
        const el = document.createElement("div");
        el.className = "apercu";
        el.innerHTML =
          '<img src="' + URL.createObjectURL(f) + '" alt="Aperçu de ' + f.name + '">' +
          '<button type="button" aria-label="Retirer ' + f.name + '">&times;</button>';
        qs("button", el).addEventListener("click", () => {
          fichiers.splice(i, 1);
          synchroniser();
        });
        apercus.appendChild(el);
      });
    };

    const synchroniser = () => {
      const dt = new DataTransfer();
      fichiers.forEach((f) => dt.items.add(f));
      entree.files = dt.files;
      rafraichirApercus();
    };

    const ajouter = (nouveaux) => {
      const zoneErreur = qs("#erreur-photos");
      const refuses = [];
      Array.from(nouveaux).forEach((f) => {
        if (fichiers.length >= MAX_FICHIERS) { refuses.push(f.name + " (maximum " + MAX_FICHIERS + " photos)"); return; }
        if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type)) { refuses.push(f.name + " (format non accepté)"); return; }
        if (f.size > MAX_OCTETS) { refuses.push(f.name + " (photo trop lourde, 6 Mo maximum)"); return; }
        fichiers.push(f);
      });
      if (zoneErreur) zoneErreur.textContent = refuses.length ? "Non ajouté : " + refuses.join(", ") : "";
      synchroniser();
    };

    if (depot && entree) {
      depot.addEventListener("click", () => entree.click());
      depot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); entree.click(); }
      });
      entree.addEventListener("change", (e) => {
        const choisis = Array.from(e.target.files);
        fichiers = [];
        ajouter(choisis);
      });
      ["dragenter", "dragover"].forEach((ev) =>
        depot.addEventListener(ev, (e) => { e.preventDefault(); depot.classList.add("est-survole"); })
      );
      ["dragleave", "drop"].forEach((ev) =>
        depot.addEventListener(ev, (e) => { e.preventDefault(); depot.classList.remove("est-survole"); })
      );
      depot.addEventListener("drop", (e) => { if (e.dataTransfer) ajouter(e.dataTransfer.files); });
    }

    // --- Envoi
    form.addEventListener("submit", (e) => {
      const champs = qsa("input, select, textarea", form).filter((c) => c.type !== "hidden");
      let premierEnErreur = null;
      champs.forEach((c) => { if (!valider(c) && !premierEnErreur) premierEnErreur = c; });
      if (premierEnErreur) {
        e.preventDefault();
        premierEnErreur.focus();
        premierEnErreur.scrollIntoView({ block: "center", behavior: mouvementReduit ? "auto" : "smooth" });
        return;
      }
      const bouton = qs("button[type='submit']", form);
      if (bouton) { bouton.disabled = true; bouton.textContent = "Envoi en cours…"; }
    });

    // Anti-spam : horodatage de l'ouverture du formulaire (vérifié côté serveur)
    const jeton = qs("input[name='ouvert_a']", form);
    if (jeton) jeton.value = String(Math.floor(Date.now() / 1000));

    // Pré-sélection depuis un lien : devis.html?demande=carrosserie
    const params = new URLSearchParams(location.search);
    const demande = params.get("demande");
    const select = qs("#type_demande", form);
    if (demande && select) {
      const cible = Array.from(select.options).find(
        (o) => o.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                 === demande.toLowerCase()
      );
      if (cible) select.value = cible.value;
    }

    // Message renvoyé par le serveur : devis.html?erreur=...
    const erreur = params.get("erreur");
    if (erreur) {
      const textes = {
        "trop-rapide": "Le formulaire a été envoyé trop vite pour être traité. Merci de réessayer.",
        "trop-frequent": "Une demande vient déjà d'être envoyée. Merci de patienter une minute avant d'en envoyer une autre.",
        "envoi": "L'envoi n'a pas pu aboutir. Merci de réessayer, ou d'appeler directement le 078 329 48 49."
      };
      const bloc = document.createElement("div");
      bloc.className = "message";
      bloc.setAttribute("role", "alert");
      bloc.textContent = textes[erreur] ||
        "Certains champs n'ont pas pu être validés. Merci de vérifier vos réponses puis de renvoyer le formulaire.";
      form.prepend(bloc);
      bloc.scrollIntoView({ block: "center", behavior: mouvementReduit ? "auto" : "smooth" });
    }
  }

  /* ====== 10. COOKIES & ANNÉE =========================================== */
  qsa("[data-annee]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  const cookies = qs("#bandeau-cookies");
  if (cookies) {
    const CLE = "cpd-cookies";
    let choix = null;
    try { choix = localStorage.getItem(CLE); } catch (err) { choix = "indisponible"; }
    if (!choix) {
      cookies.hidden = false;
      const repondre = (valeur) => {
        try { localStorage.setItem(CLE, valeur); } catch (err) { /* navigation privée */ }
        cookies.hidden = true;
        // POUR ACTIVER UNE MESURE D'AUDIENCE (Google Analytics, Matomo…) :
        // charger le script ici uniquement si valeur === "accepte".
      };
      qs("[data-cookies='accepte']", cookies).addEventListener("click", () => repondre("accepte"));
      qs("[data-cookies='refuse']", cookies).addEventListener("click", () => repondre("refuse"));
    }
  }
  // Lien « Gestion des cookies » du pied de page : réaffiche le bandeau
  qsa("[data-rouvrir-cookies]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      try { localStorage.removeItem("cpd-cookies"); } catch (err) { /* ignore */ }
      location.reload();
    })
  );
})();

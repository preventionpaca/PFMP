# État du projet Eucalyptus PFMP

## Mise à jour du 22 décembre 2026 — DEV769 : prospection par copier-coller (Book, administration)

- La fenêtre « Enrichir un fichier Excel — prospection » propose deux modes : « Fichier Excel » (inchangé) et « Copier-coller ». On colle un tableau copié dans Excel (tabulations, ou points-virgules) : SIRET obligatoire, nom, téléphone, courriel et site facultatifs. La ligne de titres est reconnue quand elle existe (accents et libellés courants) ; sans titres, les colonnes sont devinées au contenu. Une colonne de SIRET seule suffit.
- Les cases remplies sont conservées ; les cases vides sont complétées : nom et adresse par l'annuaire data.gouv, téléphone, courriel, contact et site (quand il est connu) par la base PFMP. Colonne « Source » : « Fourni », « Base PFMP », « Fourni + Base PFMP » ou « À chercher sur internet » (lien de recherche). Doublons regroupés, lignes sans SIRET valable comptées et ignorées, ordre du collage conservé.
- Résultat : un nouveau classeur « Prospection » à télécharger, et un bouton « Copier le résultat » (texte tabulé à recoller dans un tableur). Une colonne « Site internet » est aussi ajoutée à l'onglet produit en mode fichier.
- Aucune écriture serveur ; un seul appel de lecture (base PFMP), comme DEV767.
- Tests : `tests/run-dev767-tests.js` (12, dont 5 nouveaux, données fictives).
- Publié sur le vert @1351 (52/52 routes valides, suite complète : 1 714 tests). Parcours réel sur le vert (Book administration, lecture seule) : collage de 4 lignes (titres, SIRET seul, SIRET + nom + téléphone, ligne sans SIRET, doublon) → « 2 SIRET différents, 1 doublon regroupé, 1 ligne ignorée » ; enrichissement terminé en 6 s, nom et adresse complétés par l'annuaire, téléphone collé conservé (source « Fourni ») ; « Copier le résultat » vérifié dans le presse-papiers (13 colonnes) ; retour au mode fichier correct. Téléchargement du classeur non déclenché sur le vert (vérifié hors ligne : LibreOffice ouvre l'onglet « Prospection »).

## Mise à jour du 19 décembre 2026 — DEV768 : corriger le téléphone et le courriel d'un contact (Book, administration)

- Book des entreprises, administration : le bouton « Corriger le nom » devient « Corriger le contact ». La fenêtre propose le nom, le téléphone et le courriel du responsable ou du tuteur ; on peut corriger une valeur ou en ajouter une quand la convention n'en avait pas (plusieurs valeurs séparées par une virgule).
- Les conventions ne sont jamais réécrites : les coordonnées saisies sont enregistrées dans `EUC_ENTREPRISES_CONTACTS_CORRECTIONS` (colonnes `Telephone_corrige` et `Courriel_corrige`, créées automatiquement au premier enregistrement) et remplacent l'affichage dans le Book, le répertoire des contacts et l'enrichissement de prospection. Une case vidée rend les coordonnées des conventions ; un champ non modifié n'est pas transmis.
- Téléphones normalisés (« 06 12 34 56 78 », +33 converti), courriels en minuscules, saisies non reconnues refusées avec un message.
- Tests : `tests/run-dev768-tests.js` (6, données fictives).
- Publié sur le vert @1350 (52/52 routes valides, suite complète : 1 709 tests). Contrôle à l'écran : la fiche d'une entreprise affiche « Corriger le contact », la fenêtre s'ouvre avec nom, téléphone et courriel préremplis, fermée sans enregistrer. Aucun enregistrement réel effectué : le premier sera celui de l'administrateur.

## Mise à jour du 19 décembre 2026 — DEV767 : enrichir un fichier Excel pour la prospection (Book, administration)

- Book des entreprises, administration : bouton « Enrichir un fichier Excel » (`Prospection_Fichier_DEV767.html`, inclus en fin de page). On dépose un classeur .xlsx ou .xlsm ayant une colonne « SIRET » (feuille « Lignes de commandes » choisie d'office, colonne du nom reconnue — « Libellé tiers de paiement », « Nom / Raison sociale » — ou choisie dans une liste).
- Une copie du classeur est produite avec un onglet « Prospection » ajouté : une ligne par SIRET distinct — nom, SIRET, adresse, code postal, ville et état (annuaire data.gouv, appelé depuis le navigateur), téléphone, courriel, contact et rôle (base PFMP : `EUC_DEV538_bookData`, toutes années, lecture seule ; même SIRET, sinon même SIREN ; responsable le plus récent joignable puis tuteur, règle DEV764 `EUC764_contact`), source, lien « Rechercher » (formule HYPERLINK) quand téléphone ou courriel manque. Pas de recherche internet automatique (aucune source gratuite fiable).
- Classeur réécrit dans le navigateur : seules `[Content_Types].xml`, `xl/workbook.xml`, ses relations et `xl/styles.xml` (police grasse) changent ; feuilles, macros et graphiques recopiés octet pour octet. Fichier d'origine jamais modifié, aucune écriture serveur.
- Bouton désactivé avec indicateur, état rétabli en succès, erreur et délai (150 s pour la base, 20 min en tout). Tests : `tests/run-dev767-tests.js` (7).
- Publié @1349 (52/52 routes). Vert : Book listé (318 entreprises), bouton « Enrichir un fichier Excel » présent, fenêtre ouverte. Parcours complet avec un vrai fichier non exécuté sur le vert (dépôt de fichier impossible dans le cadre Apps Script depuis l'automate) : essayé hors ligne sur le classeur réel (25 SIRET, LibreOffice ouvre l'onglet, macros intactes).
- Outil séparé, hors dépôt : page locale « Vérif SIRET » (`/home/rudy/Verif-SIRET/`) pour l'agent comptable — entreprises fermées colorées dans le fichier, même moteur de lecture.

## Mise à jour du 16 décembre 2026 — DEV766 : remplacer le calendrier d'une seule formation

- Besoin : le TSEC est raccourci (539 h, du 18/01/2027 au 17/09/2027). La publication complète toucherait toutes les classes.
- Calendrier d'une formation en alternance ou continue : bloc « Remplacer le calendrier de cette formation ». On colle les jours de cours par plages (« = 8 h » pour un horaire différent) ; les autres jours ouvrés passent en entreprise. Aperçu obligatoire en lecture seule, puis écriture limitée à cette formation : nouvelles périodes créées dans Planning_Periodes (COURS et ENT.), anciennes désactivées, jamais supprimées ; version du générateur, dates et heures mises à jour. Refus si un dossier ou une affectation utilise une ancienne période, ou si les données ont changé depuis l'aperçu.
- Heures saisissables jusqu'à trois mois après la fin de l'année scolaire, comme les périodes.
- Un calendrier donné en périodes COURS ignore les samedis de rattrapage généraux. Le cadre vide au-dessus du calendrier imprimé est retiré.
- Tests : `tests/run-dev766-tests.js` (6). TSEC 2026-2027 remplacé en réel le 16 décembre 2026 (@1346, autorisation explicite) : 16 périodes créées, 43 désactivées, 1 identique ; relecture : 17 périodes, 76 jours, 539 h.
- Impression : plus de page blanche au verso quand la formation n'a pas de décompte par formateur. Les couleurs et la légende des calendriers par formation et du récapitulatif des périodes sortent même si « Graphiques d'arrière-plan » est décoché. Sans colonne des intervenants, la largeur du calendrier suit le nombre de mois (colonnes D, J, H étroites).

## Mise à jour du 15 décembre 2026 — DEV764 : liste de prospection des entreprises (Book, administration)

- Book des entreprises, administration : bouton « Liste prospection ». Une ligne par entreprise retenue par les filtres actuels (domaine d'activité, diplôme, classe, période, ville, années, entreprise, professeur ; toutes les pages) : entreprise, adresse, code postal, ville, responsable le plus récent, son téléphone et son courriel. Case « Seulement les entreprises avec téléphone ou courriel ». Exports « Exporter Excel (.xlsx) » (filtre automatique sur les colonnes) et « Télécharger le PDF » ; aucun élève dans la liste.
- Lecture seule (`EUC_DEV538_bookData`, contrôle administrateur) ; bouton absent du Book des personnels. Boutons désactivés avec indicateur, état rétabli en succès, erreur et délai (2 min pour la liste, 60 s pour un export).
- Suite (constat en réel) : beaucoup de conventions n'ont pas de responsable saisi, seulement un tuteur (téléphone et courriel) ; la liste reprenait alors une ligne vide. Désormais : contact = responsable le plus récent joignable, à défaut tuteur le plus récent joignable, colonne « Rôle » (Responsable / Tuteur). Téléphones uniformisés (« 04 93 84 42 20 », +33 ramené à 0, Monaco « +377 … ») ; une saisie illisible reste telle quelle.
- Tests : `tests/run-dev764-tests.js` (6).
- Tentative DEV765 (restauration des responsables JotForm dans les lignes du Book, @1345) : la liste du Book est revenue vide sur le vert ; retour contrôlé sur @1344 et commit annulé (ef69ad3). Cause des responsables vides non établie : à confirmer sur une saisie réelle avant toute nouvelle correction.

## Mise à jour du 10 décembre 2026 — DEV763 : rupture et convention de remplacement dans le tableau de suivi

- Constat : après une rupture (dossier interrompu) et la création d'une convention de remplacement encore à compléter, le tableau de suivi affichait toujours « Convention enregistrée » avec l'entreprise du dépôt en ligne d'origine (même numéro que le dossier interrompu), sans mention de rupture ; les ordres de mission pouvaient reprendre cette entreprise.
- Correction (`EUC_SUIVI2_Moteur.js`, recalcul forcé `1.0.0-dev.763`) : un dépôt en ligne dont le dossier de même numéro est interrompu ou annulé ne vaut plus convention. Tant que la convention de remplacement n'a pas d'entreprise : statut « Sans convention », « Rupture : entreprise — interrompue le … » et « Nouvelle convention à compléter » (tableau et export) ; aucune entreprise n'est proposée aux ordres de mission. Une fois la convention de remplacement complétée (QR ou bureau), ou une nouvelle entreprise déclarée en ligne, c'est elle qui est retenue, rupture rappelée dessous.
- Inchangé : dépôt validé sans dossier ou avec dossier actif ; dossier interrompu sans remplacement (« Interrompue »).
- Historique d'un dossier (Administration des conventions, suite DEV763) : chaque entrée a le même format — libellé en français (Rupture, Convention de remplacement créée, Correction de la convention, Annulée avant démarrage, Étape validée, Convention supprimée), date et heure de Paris (les horodatages sont enregistrés en UTC : +1 h en hiver, +2 h en été), auteur, motif, détails (dernier jour effectué, dates de la nouvelle PFMP) ; couleur par type. Le détail avant → après et « Reprendre les valeurs d'avant cette correction » (DEV761) sont inchangés.
- Tests : `tests/run-dev763-tests.js` (7).

## Mise à jour du 10 décembre 2026 — DEV762 : rupture d'un dépôt en ligne déjà validé

- Constat (dossier réel, sans donnée ici) : « Déclarer une rupture » dans « Corriger un dépôt en ligne » répondait « Ce dépôt est déjà traité (VALIDEE) » dès que le dépôt avait son dossier de convention ; après « Enregistrer l'interruption », le formulaire « Corriger la convention » s'affichait vide (vue renvoyée sans les champs) ; le dépôt validé apparaissait en double dans la recherche (« dépôt en ligne » à côté du dossier).
- `EUC_DEV755_dossierPourRupture` : un dépôt VALIDEE retrouve son dossier (même numéro) et l'ouvre, sans rien créer ; les autres dépôts gardent le chemin DEV755. Bouton renommé « Ouvrir le dossier pour enregistrer la rupture » pour un dépôt validé (pas de double confirmation), texte explicatif : le bouton n'enregistre jamais la rupture.
- Interruption, annulation et validation d'étape renvoient la vue complète (V146) ; la page ne vide plus le formulaire si une vue ne porte pas les champs (un enregistrement aurait effacé l'entreprise).
- Recherche et contrôle des noms (`EUC_DEV688_parcourir_`) : un dépôt dont le dossier existe (même numéro) n'est listé qu'une fois.
- Libellés : « Annuler avant démarrage » = stage jamais commencé, sans date ; « Interrompre une PFMP commencée » = la rupture, avec le dernier jour effectué.
- Tests : `tests/run-dev762-tests.js` (7).

## Mise à jour du 10 décembre 2026 — DEV761 : reprendre les valeurs d'avant une correction de convention

- Constat : un changement d'entreprise saisi par « Corriger la convention » écrasait l'entreprise initiale ; l'historique enregistrait les valeurs avant/après (`Historique_admin_JSON`) mais l'écran n'en montrait que le motif. Le bureau ne pouvait donc pas remettre l'entreprise initiale pour ensuite enregistrer la rupture. Aucune limite du nombre de corrections n'existe côté serveur.
- Administration des conventions, bloc « Historique » : chaque correction affiche ses champs « avant » → « après » et un bouton « Reprendre les valeurs d'avant cette correction » qui remplit « Corriger la convention » avec les anciennes valeurs et propose un motif. Rien n'est écrit avant « Enregistrer les corrections » (confirmation, motif, historique inchangés).
- Parcours de changement d'entreprise : reprendre les valeurs d'avant → enregistrer → « Interrompre une PFMP commencée » (date de fin réelle, motif) → la période se libère (DEV743) → nouvelle déclaration de l'élève.
- Correctif serveur (`EUC_ADMIN_WORKFLOW_corrigerV149`) : les dates sont comparées au même format (secondes Grist contre AAAA-MM-JJ du formulaire) ; avant, chaque enregistrement notait une fausse « correction » de date. L'affichage et la reprise convertissent aussi les anciennes valeurs en secondes.
- Tests : `tests/run-dev761-tests.js` (7, page et serveur simulés).

## Mise à jour du 10 décembre 2026 — DEV760 : photo facultative de la convention, message sur l'assiduité

- Décision utilisateur : photo de la convention demandée mais jamais obligatoire ; seule compte la page où figurent les noms du responsable et du tuteur.
- Formulaire « Enregistrer ma PFMP » (dépôt en ligne) : message sur l'assiduité affiché avant « Envoyer ma déclaration » (texte par défaut dans `EUC_DEV760_MESSAGE_DEFAUT_`, remplaçable par la propriété de script `EUC_DEV760_MESSAGE`). Après l'envoi, zone « Photo de ta convention (facultatif) » : photo prise ou choisie, réduite dans le navigateur (1600 px, JPEG ≈ 300 Ko, 600 Ko au plus), aperçu, bouton « Envoyer la photo » (désactivé, spinner, délai 90 s, retour en succès/erreur/délai). Sur ordinateur (Atrium, sans scanner) : QR code vers la page photo sur le téléphone ; la page de l'ordinateur détecte la photo arrivée (toutes les 8 s, 20 min au plus, page visible).
- Page photo : `?page=pfmp&k=photo&token=…` par l'enveloppe enregistrer-pfmp (qui ne transmet que la page « pfmp » et ses paramètres ; aucun changement du dépôt de l'enveloppe), ou `?page=photo-convention&token=…` en direct. Lien signé HMAC (`EUC_DEV598_sig_`), 120 jours, limité au dépôt en ligne (n° PFMP-AAAA-Snnnn) : il permet seulement d'envoyer la photo ; la page n'affiche que prénom, entreprise, période. Même lien dans l'accusé de dépôt de l'élève (pas dans le courriel de l'équipe).
- Stockage (`EUC_DEV760_PhotoConvention.js`) : dossier Drive privé du compte de déploiement « PFMP — photos des conventions (administration uniquement) », créé au premier envoi (identifiant en propriété `EUC_DEV760_DOSSIER_ID`), jamais partagé ; table Grist `EUC_CONVENTION_PHOTOS` (numéro, année, fichier, reçue le, taille, envoyée depuis), créée au premier envoi seulement. Nouvelle photo = remplace la précédente (ancienne à la corbeille Drive). Dépôt classé sans suite : envoi refusé. Conservation prévue jusqu'à la fin de l'année scolaire ; la suppression reste manuelle (aucune suppression automatique).
- Administration des conventions : « Corriger un dépôt en ligne » affiche la photo à côté des noms saisis (clic pour agrandir) ; nouvelle section « Photos des conventions (dépôts en ligne) » : liste de l'année, sans photo d'abord, filtre « Sans photo seulement », recherche, « Ouvrir » vers le dépôt.
- Verrou d'accès (DEV571, mode clé exigée) : `Photo_Convention_DEV760` et `Photo_Convention_Outils_DEV760` ajoutées aux pages publiques de `scripts/generate-acces-liste.js` (constat après la publication @1332 : « Accès refusé » sur la page photo) ; `EUC_DEV760_photoAdmin` et `EUC_DEV760_liste` restent réservées.
- Hors périmètre : conventions passées par le QR code imprimé (photo non demandée dans ce circuit pour l'instant).
- Tests : `tests/run-dev760-tests.js` (12, Grist, Drive et courriel simulés) ; composant vérifié dans le navigateur avec serveur simulé (préparation, envoi unique au double clic, succès, erreur, fichier non photo, délai dépassé).

## Mise à jour du 10 décembre 2026 — DEV759 : ordres de mission envoyés en lot, suivi des fiches rendues

- Page « Ordres de mission » : dès que deux ordres ou plus sont affichés, une barre « Envoyer à tous les professeurs affichés » propose « Prévisionnel à tous » et « Définitif à tous ». Après une confirmation qui liste les professeurs, chaque professeur reçoit son propre courriel (même serveur, même modèle, même copie que l'envoi individuel), l'un après l'autre. Le bouton affiche un spinner et le compteur (« Envoi 2/5… ») ; tous les envois sont bloqués pendant le lot ; chaque professeur reçoit une marque ✓ / ✗ avec le motif ; un échec n'arrête pas les suivants ; bilan final.
- Suivi des retours (`EUC_DEV759_SuiviOrdresMission.js`, table Grist `EUC_ORDRES_MISSION_SUIVI`, créée au premier enregistrement seulement) : une ligne par ordre de mission (année, professeur, classe, période), créée à l'envoi par courriel ou à l'édition du PDF définitif. Volet « Suivi des ordres de mission rendus » : cases « Rapporté le », « Transmis au service de gestion le », « Mis en paiement le » (date du jour proposée, modifiable, décochage confirmé), commentaire, filtres (à rapporter, à transmettre, en attente de paiement, terminés), recherche, impression. L'enregistrement du suivi n'empêche jamais un envoi ou une édition.
- Les ordres de mission ne concernent que les professeurs visiteurs (le suivi téléphonique n'en produit pas).
- Tests : `tests/run-dev759-tests.js` (11, Grist et courriel simulés).

## Mise à jour du 10 décembre 2026 — DEV758 : ordres de mission sans entreprise, copie à l'expéditeur du tableau de suivi

- Constat : dans un ordre de mission (1re mécanique, PFMP n°1), un élève apparaissait sans entreprise ni adresse alors que le tableau de suivi affichait bien son stage. L'ancien détail de classe le retenait (convention reconnue, professeur visiteur affecté) avec une fiche vide ; DEV747 ne complète que les élèves absents de ce détail.
- Correction (`EUC_DEV758_MissionsCompletes.js`) : toute ligne éligible sans entreprise reprend entreprise, adresse, lieu de stage et contacts de la fiche du tableau de suivi (même classe, même période, statut avec convention). Une ligne qui a déjà une entreprise n'est jamais modifiée ; suivi illisible → ancien comportement. Appliqué au générateur d'ordres de mission et à « Mes visites ».
- Envoi du tableau de suivi aux professeurs : l'expéditeur (administrateur connecté, ou professeur principal / direction avec code) est désormais en copie, une seule fois. Le message prédéfini (paramètre `SUIVI_PFMP_EMAIL_MESSAGE`, modifiable) existait déjà ; il est maintenant affiché dans la confirmation avant l'envoi.
- Tests : `tests/run-dev758-tests.js` (6, données fictives).

## Mise à jour du 7 décembre 2026 — DEV757 : plannings — déplacer les blocs à la souris

- « Planning général » (`?page=plannings-pfmp`) : case « ✥ Déplacer les blocs » dans la barre de la grille. En mode déplacement, on attrape un bloc coloré et on le fait glisser sur sa ligne, par semaines entières : aperçu hachuré des semaines d'arrivée, bandeau « +3 semaines : ENT du … au … », vacances couvertes signalées, refus si le bloc sortirait du planning de l'année. Les événements compris dans le bloc (appels, visites…) suivent ; Maj (⇧) enfoncée : le bloc et toute la suite de la ligne. Les semaines d'arrivée remplacent ce qui s'y trouvait, comme « Placer ». Le bloc devient « placé à la main » (jamais déplacé par « Générer depuis les règles »).
- « Annuler le dernier déplacement » (ou Ctrl+Z), Échap pendant le glisser. Hors du mode, la sélection et « Placer » sont inchangés. Les blocs de l'année suivante (suite d'un cycle) ne se déplacent que depuis leur année. Rien n'est écrit dans Grist avant « Enregistrer la version ».
- Tests : `tests/run-dev757-tests.js` (4, données fictives).

## Mise à jour du 7 décembre 2026 — DEV756 : l'élève ne peut plus se déclarer responsable ou tuteur

- Constat (formulaire du QR code) : un élève au nom composé écrit avec un double tiret dans Pronote a saisi son nom avec un espace comme responsable et tuteur, fonction « Stagiaire », avec son propre courriel. Le contrôle DEV692 comparait les noms en tenant compte des tirets et espaces : la saisie est passée.
- Correctif : `EUC_DEV692_pasLEleve_` compare les seules lettres (tirets, espaces, apostrophes, accents ignorés). Nouveau `EUC_DEV756_pasStagiaire_` (QR code et « Déclarer mon entreprise », avant toute écriture) : fonction « stagiaire / élève / étudiant / apprenti / lycéen » refusée, courriel de l'élève (même partie avant « @ ») refusé, portable de l'élève refusé. Message : refaire la saisie avec les coordonnées de la personne de l'entreprise, sinon passer au bureau G205. Un même nom de famille seul reste accepté (parent responsable).
- Simulation des formulaires élève (`simulation-formulaires-eleve`) : avant l'enregistrement simulé, les mêmes contrôles passent par le serveur (`EUC_DEV756_controlerSimulation`, administration, lecture seule) avec un élève fictif au nom composé ; rien n'est enregistré.
- Formulaire du QR code : un refus du serveur (élève inscrit comme responsable ou tuteur, téléphone invalide, entreprise déjà déclarée…) était remplacé par le message générique « passez au bureau G205 » : l'élève ne voyait jamais la raison. Le message exact est désormais affiché (« Enregistrement refusé : … ») ; une erreur technique garde le comportement précédent.
- Personnes connues proposées pour une entreprise (DEV717) : les saisies dont la fonction est « stagiaire / élève… » ne sont plus proposées ; index en cache renouvelé (clé V2). La convention réelle concernée reste à corriger par le bureau.
- Tests : `tests/run-dev756-tests.js` (5, données fictives) ; `run-dev719` complété (l'appel de contrôle est listé, aucun appel d'écriture envoyé).

## Mise à jour du 7 décembre 2026 — DEV755 : déclarer une rupture depuis un dépôt en ligne

- Constat : un élève ayant déclaré son entreprise en ligne n'a qu'un dépôt (n° …-S…) ; la recherche de l'Administration des conventions ouvre « Corriger un dépôt en ligne », sans le bloc « Actions exceptionnelles » (réservé aux dossiers de convention). La rupture n'était possible qu'en passant d'abord par « Soumissions à traiter » → « Créer le dossier de convention » (DEV752).
- Désormais : bouton « Déclarer une rupture » dans le cadre du dépôt. Deux clics (confirmation dans la page), indicateur, délai 5 min. Le serveur (`EUC_DEV755_dossierPourRupture`, administrateur) retrouve le dossier portant le numéro du dépôt ou le crée par le même import, sans courriel à l'élève, puis la page ouvre le dossier sur « Interrompre une PFMP commencée ». Rien n'est interrompu automatiquement : date de fin réelle et motif restent saisis par le bureau ; la convention de remplacement se crée ensuite au même endroit.
- Masqué pour un dépôt classé sans suite ; refus clair si l'élève n'est pas identifié ou si le SIRET n'est pas vérifié.
- Tests : `tests/run-dev755-tests.js` (4, données fictives).

## Mise à jour du 4 décembre 2026 — DEV754 : tableau du suivi pleine largeur

- `Suivi_Enseignants_DEV576.html` : largeur maximale de 1400 px retirée (toutes les colonnes, dont « Professeur visiteur », visibles sur un grand écran), cellules un peu resserrées ; impression en A4 paysage (police 9 px). Le PDF était déjà en A4 paysage, colonnes étirées sur la largeur utile. Tests : `tests/run-dev754-tests.js` (3).

## Mise à jour du 4 décembre 2026 — DEV753 : rupture rappelée dans le suivi

- Tableau de suivi : sous la convention en cours, une convention interrompue de la même période est rappelée (« Rupture : entreprise — interrompue le … », motif visible de l'administration seulement), aussi dans l'export. Modèle recalculé (`EUC_SUIVI2_VERSION_` 1.0.0-dev.753). Tests : `tests/run-dev753-tests.js`.
- Premier usage, autorisé par l'utilisateur : un dépôt réel écrasé (incident DEV743) a été rétabli, transformé en dossier sans courriel (DEV752), interrompu, puis remplacé par une convention de remplacement complétée par le bureau.

## Mise à jour du 4 décembre 2026 — DEV752 : dossier de convention pour un dépôt déjà dans le suivi

- « Soumissions à traiter » : un dépôt au SIRET vérifié (« déjà dans le suivi ») n'avait pas de dossier de convention, donc ne pouvait être ni interrompu ni remplacé. Bouton « Créer le dossier de convention » (même import que « Valider ») avec la case « sans prévenir l’élève », cochée par défaut, et confirmation dans la page (deux clics) : le numéro du dépôt est gardé sur la convention, aucun courriel. Sans la case, comportement habituel.
- Premier usage : un dépôt réel dont l'élève avait changé d'entreprise (rupture enregistrée puis convention de remplacement).
- Tests : `tests/run-dev752-tests.js` (3).

## Mise à jour du 4 décembre 2026 — DEV751 : carte ciblée depuis le suivi, SIRET dans les fiches

- Suivi des PFMP : un clic sur le nom d'une entreprise ouvre la carte avec cette seule entreprise (repérée par son SIRET, sinon par nom et adresse) ; bouton « Afficher toutes les entreprises de la classe » ; le bouton « Carte des lieux de stage » du suivi ouvre toujours toute la classe.
- SIRET dans la fiche de l'entreprise sur la carte (personnels seulement ; jamais sur la carte des familles) ; caches de la carte renouvelés (`EUC_DEV583_VERSION_` 1.0.0-dev.751).
- Book : le book des personnels (administration, professeurs) affichait déjà le SIRET quand il est connu ; le book des élèves le reçoit et l'affiche désormais (liste et fiche ; cache `PUBLIC-BOOK-12`).
- Tests : `tests/run-dev751-tests.js` (5).

## Mise à jour du 3 décembre 2026 — DEV750 : correctifs constatés en réel sur les ordres de mission

- DEV747 sans effet en réel : l'ancien détail liste aussi les élèves du formulaire en ligne, mais « sans convention » ; ils étaient comptés comme déjà présents et jamais complétés. Désormais, seuls les élèves éligibles avec professeur visiteur comptent comme présents (générateur et « Mes visites »). Test reproduisant le cas réel ajouté.
- Regroupement : 1MELEC + 1MELEC2 sur toutes les périodes dépassait 30 s. Choix de la période (libellé) dans la zone de regroupement, et délai d'attente porté à 150 s pour un regroupement.

## Mise à jour du 3 décembre 2026 — DEV748 et DEV749 : ordres de mission regroupés, dates décalées

- DEV748 : case « Regrouper plusieurs classes » dans le générateur d'ordres de mission ; les classes cochées (ex. 1MELEC et 1MELEC2) donnent un seul ordre par professeur et par dates de période (`EUC_DEV748_regrouper_`) : classes listées « 1MELEC / 1MELEC2 », élève suivi de sa classe entre parenthèses, transport toujours enregistré sur la classe et la période de l'élève ; lien « Mes visites » non proposé sur un ordre regroupé (il reste par classe). Sans la case, rien ne change.
- DEV749 : élèves en départ retardé ou fin prolongée (dates de la fiche du suivi) : « Début décalé : … » / « Fin prolongée : … » sous leur nom (page, PDF, récapitulatif), période de mission élargie pour couvrir ces dates ; le regroupement se fait sur les dates officielles.
- Tests : `tests/run-dev748-tests.js` (5), `tests/run-dev749-tests.js` (4).

## Mise à jour du 3 décembre 2026 — DEV747 : ordres de mission complets (conventions du formulaire en ligne)

- Constat : en 1MELEC2, M. Esposito, affecté à 7 élèves, n'en avait que 3 dans son ordre de mission. Le générateur (`EUC_DEV374_missions`) et « Mes visites » (`EUC_DEV652_groupe_`) lisent l'ancien détail de classe, qui ne compte pas les conventions déclarées par le formulaire en ligne (PFMP-2026-S…) ; seuls les élèves saisis par JotForm sortaient. Tous les professeurs étaient concernés.
- Correction (`EUC_DEV747_MissionsDepots.js`) : pour chaque classe et période, les élèves qui ont dans le tableau de suivi (moteur SUIVI2) une convention avec entreprise ou un contrat et un professeur visiteur, mais qui manquent dans l'ancien détail, sont ajoutés au groupe de ce professeur (entreprise, siège, lieu de stage, contacts, transport enregistré). Les lignes de l'ancien détail sont inchangées ; élèves rangés par ordre alphabétique ; une panne du suivi laisse l'ancien comportement.
- Tests : `tests/run-dev747-tests.js` (5).

## Mise à jour du 1er décembre 2026 — DEV746 : signatures validées par classe

- Page « Conventions non signées par le proviseur » : un accordéon par classe (nombre en attente), « Tout cocher » puis décocher les cas à problème, bouton « Valider les signatures (n) » ; seules les lignes cochées sont enregistrées (`EUC_DEV746_signerLot`, administration, verrou, 500 lignes au plus), puis retirées de la liste ; les autres restent. Les cases de la page ne sont plus enregistrées une à une ; la case du tableau de suivi (DEV744) reste immédiate.
- Tests : `tests/run-dev746-tests.js` (5).

## Mise à jour du 1er décembre 2026 — DEV745 : liste des conventions non signées par le proviseur

- Nouvelle page administrateur `?page=conventions-non-signees-pfmp` (`Conventions_Non_Signees_DEV745.html`, même Web App) : conventions enregistrées pas encore signées (élève, classe, période, entreprise, numéro), filtre pendant la frappe, case « Convention signée » (même enregistrement que le tableau de suivi, DEV744) ; états chargement, vide, erreur, délai.
- Avertissements avec lien vers la liste : rubrique « Conventions — signature du proviseur » du bandeau « À faire » de l'accueil de l'administration (et lien permanent dans les outils), et bandeau en tête du générateur d'ordres de mission.
- Ordres de mission : aucune exclusion ajoutée (décision du 1er décembre 2026) ; seules les conventions interrompues ou annulées restent exclues, pour ne pas rééditer les ordres au fil des signatures.
- Route ajoutée au contrôle de publication. Tests : `tests/run-dev745-tests.js` (7).

## Mise à jour du 1er décembre 2026 — DEV744 : convention signée par le proviseur

- Tableau de suivi (`Suivi_Enseignants_DEV576.html`, visible par les professeurs) : toute convention avec entreprise (statut « Convention enregistrée » ou P.dif en entreprise) porte « ⏳ En attente de signature du proviseur » jusqu'à ce que l'administration coche « Convention signée » ; elle porte alors « ✔ Convention signée par le proviseur le … ». La mention figure aussi dans l'export PDF/Excel.
- Case réservée à l'administration (`EUC_DEV744_signer`, contrôle administrateur, verrou), désactivée avec indicateur pendant l'enregistrement, état rétabli en erreur ou après 60 s.
- Stockage (`EUC_DEV744_SignatureProviseur.js`) : propriétés du script, une entrée par classe et période, aucune colonne Grist ajoutée. La signature vaut pour le numéro de convention coché : après rupture et nouvelle convention, l'élève repasse « en attente ». Lue à chaque affichage (hors cache du moteur) ; le compte qui a coché n'est jamais envoyé aux pages.
- Tests : `tests/run-dev744-tests.js` (6), données fictives.

## Mise à jour du 1er décembre 2026 — DEV743 : une seule entreprise par élève et par période

- Incident : un élève a déclaré en ligne une entreprise le 23/11 (PFMP-2026-S0083), puis une autre le 01/12. Le premier dépôt, encore « à valider », a été **remplacé sous le même numéro** (règle DEV664 « mise à jour du dépôt en attente ») : la première entreprise a disparu de l'application (elle reste dans le courriel de dépôt du 23/11 et l'historique Grist). Les deux saisies venaient du formulaire en ligne, pas d'un QR code.
- Désormais (`EUC_DEV743_UneEntrepriseParPeriode.js`) : tout nouveau dépôt est refusé côté serveur, sous le verrou d'écriture et avant toute attribution de numéro, si l'élève a pour la même période une convention active avec entreprise (ni interrompue, ni annulée, ni révoquée, ni supprimée) ou un dépôt en ligne non clos (ni validé, ni classé sans suite, ni refusé, ni essai, ni ignoré). Cela s'applique à la déclaration, à la demande d'aide et à la saisie par QR code. Le message renvoie au bureau G205 (04 92 29 30 65, bfe@lycee-les-eucalyptus.org) pour signaler la rupture ; plus aucun remplacement sous le même numéro.
- Le formulaire signale la période déjà prise dès l'identification et bloque le passage à l'étape suivante.
- Pour débloquer un élève (rupture, changement d'entreprise) : le bureau interrompt la convention ou classe le dépôt sans suite ; l'élève peut ensuite déclarer sa nouvelle entreprise. Une convention interrompue ou annulée ne bloque plus (auparavant, l'ancien contrôle la comptait encore).
- Tests : `tests/run-dev743-tests.js` (8), données fictives.

## Mise à jour du 26 novembre 2026 — DEV742 : établissement fermé administrativement, saisie élève bloquée

- `EUC_DEV742_EtablissementFerme.js` : `EUC_DEV742_ferme_(e)` (état INSEE « Fermé ») et le message unique : « Votre saisie est impossible car l’établissement est fermé administrativement. Veuillez contacter l’entreprise pour savoir s’il ne s’agit pas d’une erreur de numéro SIRET de leur part. Dans tous les cas, passez au bureau des formations et des entreprises (bureau G205). »
- Déclaration en ligne (DEV603) : bouton « Continuer » bloqué dès la vérification du SIRET, dépôt refusé côté serveur. QR code (V116, reprise V117) : SIRET fermé jamais « trouvé » (ni preuve signée, ni cache), même message ; enregistrement refusé côté serveur.
- Bureau : « fermé selon l’INSEE » devient « fermé administrativement (INSEE) » (soumissions à traiter, corrections de dépôt, alertes). Le bureau garde ses issues : « Vérifier le SIRET », « Garder ce SIRET », « Valider sous réserve » (DEV740), interruption de convention.
- Limite : une entreprise déjà présente dans la base Grist est lue depuis sa fiche (champ `Etat`) ; si elle a fermé depuis sans mise à jour de la fiche, le blocage ne se déclenche pas.
- Tests : `tests/run-dev742-tests.js` (7) ; libellé attendu de `run-dev694` mis à jour.

## Mise à jour du 26 novembre 2026 — DEV741 : recherche dans « Soumissions à traiter »

- Champ « Rechercher dans la liste » sous les filtres : filtre pendant la frappe la liste du filtre choisi (élève, classe, entreprise saisie ou officielle, adresse, ville, SIRET/NIS, n° de dépôt, période), sans tenir compte des majuscules ni des accents ; chaque mot tapé doit figurer. Calcul local, aucun appel serveur ni écriture. Compteur « Recherche : X résultat(s) sur Y » et message dédié si rien ne correspond.
- Tests : `tests/run-dev741-tests.js` (6).

## Mise à jour du 26 novembre 2026 — DEV740 : « Valider sous réserve » (entreprise injoignable)

- Besoin réel : dépôt complet dont l'entreprise ne passe pas le contrôle du SIRET (établissement fermé, numéro introuvable) et patron injoignable. Le stage doit apparaître dans le suivi « sous réserve de validation de l'entreprise » et rester dans les entreprises à vérifier.
- Page « Soumissions à traiter » : bouton « Valider sous réserve (entreprise à confirmer) » (`EUC_DEV740_sousReserve`, motif obligatoire) → `Niveau_controle = RESERVE` sur la seule ligne de la table d'attente, motif tracé ; aucune convention créée, aucun courriel. Le dépôt reste « À traiter » (pastille « Dans le suivi sous réserve »).
- Issues : nouveau SIRET valide → « Vérifier le SIRET » (la réserve tombe) ; SIRET déjà vérifié et confirmé par l'entreprise → « Lever la réserve » (`EUC_DEV740_leverReserve`) ; entreprise non confirmée → « Annuler le stage » (classé sans suite, jamais supprimé) : le stage n'est plus compté.
- Suivi (`EUC_SUIVI2`, version 1.0.0-dev.740, recalcul forcé) : dépôt sous réserve compté « avec entreprise », fiche `reserve` ; mention « Sous réserve de validation de l'entreprise » dans le tableau, l'export et le tableau de dépôt. Un dépôt sous réserve annulé n'est jamais compté, même avec un SIRET vérifié.
- Tests : `run-dev740-tests.js` (7) ; DEV733 accepte une version de modèle ultérieure.

## Mise à jour du 26 novembre 2026 — DEV739 : géocodage, siège officiel et lieu de stage séparés

- Constat réel : sur « Géocodage des entreprises », une entreprise dont l'élève travaille ailleurs que le siège (auto-entrepreneur en mission chez un autre garage, siège éloigné) affichait l'adresse du lieu de stage sous le SIRET du siège. Siège et lieu se disputaient une seule ligne (« L'adresse a changé depuis la dernière recherche ») et valider le lieu aurait déplacé le siège.
- Correction : `EUC_DEV513_geoAccessDetails_` garde l'adresse du siège (siège numéroté DEV666 conservé) et porte `lieuStage` (`EUC_DEV705_lieuDistinct_`). `EUC_DEV739_lieuGeo_` ajoute une ligne « lieu de stage » (entreprise + adresse du lieu, sans SIRET — même identité que la carte du book, `EUC_DEV705_position_`) ; une simple précision du siège (même code postal, même voie) n'en crée pas.
- Page : étiquettes « Siège officiel » / « Lieu de stage », rappel « Siège officiel : … (SIRET …) » sous un lieu. Carte du book : les lignes lieu ne deviennent jamais des points d'entreprise (DEV705 les rattache au siège).
- Index géographique renouvelé (`DEV739-GEO-7`). Les anciennes lignes enregistrées sous le SIRET avec l'adresse d'un lieu repassent « à regéocoder » pour le siège. Aucune donnée Grist modifiée par la livraison.
- Tests : `run-dev739-tests.js` (5) ; DEV649 et DEV577 adaptés à la nouvelle règle (garanties conservées).

## Mise à jour du 26 novembre 2026 — DEV738 : statistiques (classes inconnues, organisme OPCO) et enveloppe dashboard

- Constat réel : dans « Données à corriger », presque toutes les conventions apparaissaient en « Classe inconnue dans la liste des classes de l'année ». La liste des classes venait uniquement de `EUC_DEV368_catalog`, qui exige le rôle administrateur et lit des caches de vues : en échec (accès direction, cache vide), aucune classe n'était reconnue et le résultat était mis en cache.
- Correction : `EUC_DEV368_catalogLecture_` (lecture sans contrôle, `EUC_DEV368_catalog` garde son contrôle admin) ; `EUC_DEV698_classes_` complète avec la table Classes (`EUC_DEV579_classesCompletes_`) toute classe absente du catalogue. `EUC_DEV698_VERSION_` → `1.0.0-dev.738` (cache renouvelé).
- Apprentis des statistiques : regroupement « Par organisme (relation OPCO) », comme les effectifs (BTS ELEC Alt, Bachelor → CFAI) ; colonne Organisme « CFAI (gestionnaire CFA RAN) ». `opco` ajouté aux lignes de classe de `EUC_DEV577` (`1.0.0-dev.738`).
- Adresse `dashboard` ajoutée à `EUC_LIENS_table_()`. Le dépôt GitHub `dashboard-eucalyptus` est une enveloppe (cadre) sans bandeau Google qui ne sert que `tableau-de-bord` et `statistiques-direction` (paramètres `dir`, `jeton`, `annee`). Le bouton Statistiques et le retour « Tableau de bord » passent par elle. Certificat https approuvé.

## Mise à jour du 26 novembre 2026 — DEV737 : statistiques de l'établissement pour la direction

- Tableau de bord : les accès rapides deviennent cinq boutons compacts : Suivi des PFMP, Book des entreprises, Suivi des apprentis, Cartographie des apprentis et Statistiques de l'établissement (élèves et apprentis).
- Nouvelle route `?page=statistiques-direction` : même page et mêmes chiffres que `statistiques-pfmp`, titre « Statistiques de l'établissement », retour vers le tableau de bord.
- Accès : un jeton direction signé (`DIR|`, 12 h, `EUC_DEV737_creerJeton_`) est renvoyé par `EUC_DEV736_effectifs` après le code direction et ajouté au lien (`dir`). Un jeton enseignant n'est pas accepté. Sans jeton valide ni administration, la route affiche un renvoi vers le tableau de bord.
- Lecture seule : `EUC_DEV737_statsAnnees` / `statsAnnee` / `statsDistances` appellent les lectures `EUC_DEV698_anneesLecture_`, `EUC_DEV698_anneeLecture_` et `EUC_DEV703_distancesLecture_`. Les fonctions admin gardent `EUC_ADMIN_WORKFLOW_ctxV144_` ; le calcul des distances (appels d'itinéraire) reste réservé à l'administration et son bouton est masqué.
- La page redirige ses appels côté client (objet `google` local à la page en mode direction) ; le mode administration est inchangé. `Statistiques_PFMP_DEV698` est ajoutée aux pages publiques du verrou (chaque fonction citée fait son propre contrôle).
- Adresse prévue : `dashboard.lycee-les-eucalyptus.org` (dépôt GitHub Pages `preventionpaca/dashboard-eucalyptus`, CNAME DNS chez GoDaddy).

## Mise à jour du 25 novembre 2026 — DEV736 : tableau de bord de la direction

- Nouvelle route `?page=tableau-de-bord` (« Tableau de bord — Direction »), sur la même Web App que l'accueil. Elle contient :
  - les effectifs : mêmes chiffres, même cache et même présentation que l'accueil d'administration ;
  - quatre accès rapides : Suivi des PFMP, Book des entreprises, Suivi des apprentis (statistiques) et Cartographie des apprentis. Ils passent par les adresses `pfmp` et `apprentis` de la table des liens.
- Accès aux effectifs : administration PFMP, ou code direction actif (DEV684, créé et révoqué depuis l'administration). Le code peut être retenu sur l'ordinateur (localStorage, bouton « Oublier mon code »). Un code PP de classe ne suffit pas.
- Après vérification, le serveur renvoie un jeton de session enseignant valable 12 h, ajouté aux accès rapides : les pages s'ouvrent même quand la clé des liens enseignants est exigée.
- `EUC_DEV736_effectifs` est ajoutée aux fonctions publiques (`scripts/generate-acces-liste.js`) car elle fait son propre contrôle. `EUC_DEV592_effectifs` (accueil) garde son contrôle admin ; le calcul est partagé (`EUC_DEV592_effectifsCalcul_`).
- Rendu des effectifs extrait dans `Effectifs_Rendu_DEV736.html`, inclus par l'accueil et le tableau de bord ; les tests DEV575, DEV732, DEV733, DEV734 et DEV735 lisent l'accueil et ce fichier.
- Route ajoutée au contrôle de release (`scripts/pfmp-release-config.json`).
- Adresse publique à créer : enregistrement DNS (zone `lycee-les-eucalyptus.org` chez GoDaddy, pas OVH) et dépôt GitHub Pages de redirection, comme `alternance`.
- Tests : `tests/run-dev736-tests.js` (4).

## Mise à jour du 25 novembre 2026 — DEV735 : effectifs, entreprises estimées et affichage sans recalcul

- Tuile Total : apprentis détaillés (en mixité / en classe entière) ; entreprises estimées sur l'ensemble, chaque entreprise comptée une fois.
- Entreprises de chaque tuile, en estimation : identifiées + apprentis sous contrat sans employeur identifié + stagiaires de formation continue (un jeune = une entreprise). Affichage « ≈ T entreprise(s) : N identifiée(s) + M non renseignée(s) + S stagiaire(s) FC ».
- LP et LGT comptent aussi les entreprises de leurs classes entières rattachées (ex. BTS ELEC Alt dans le LGT).
- Vitesse : le dernier résultat reste en cache 6 h, avec le témoin Grist. À l'ouverture de l'accordéon, il s'affiche tout de suite. Si Grist n'a pas changé, il est marqué « à jour » ; sinon, il est marqué comme ancien et recalculé automatiquement en arrière-plan. « Mettre à jour » force le recalcul. En cas d'échec, les chiffres précédents restent affichés.
- Accès : le bloc Effectifs reste réservé à l'accueil d'administration (`EUC_SUIVI2_exigerAdmin_`) ; les professeurs n'y ont pas accès.
- Tests : `tests/run-dev735-tests.js` (4) ; assertions DEV575/DEV728/DEV734 adaptées à la nouvelle forme d'appel (mêmes garanties).

## Mise à jour du 25 novembre 2026 — DEV734 : entreprises non renseignées (organisme de formation à la place de l'employeur)

- Dans l'export Yparéo du CQPM ascensoriste, les 49 colonnes ont été examinées : aucun employeur n'y figure, et les colonnes entreprise donnent l'organisme de formation pour les 12 apprentis. Décision DDFPT : un jeune = une entreprise non renseignée.
- Bloc Effectifs : un organisme de formation (AFPI, CFAI, GRETA, UIMM, Pôle formation, CFA…) n'est plus compté comme entreprise d'accueil. Dans une classe entière, chaque apprenti sous contrat sans employeur identifié compte pour une entreprise « non renseignée » : bulle « non rens. » sur la vignette et « + N non renseignée(s) » sur la tuile de l'organisme.
- Liste des jeunes (DEV635) : « Entreprise non renseignée (Yparéo indique l'organisme de formation …) ».
- Tests : `tests/run-dev734-tests.js` (3).

## Mise à jour du 25 novembre 2026 — DEV733 : établissement de rattachement des classes entières (LP / LGT)

- Nouveau paramètre par classe : « Établissement de rattachement » (LP / LGT / Aucun). Il se règle sur la page « Quotas d'apprentissage » (4e liste « Établ. ») et s'enregistre dans la colonne Grist `Etablissement_rattachement`, créée au premier enregistrement. Règle par défaut : TSEC et 1CAPP → LP ; BTS ELEC Alt et Bachelor → LGT ; sinon la colonne Etab si elle vaut LP ou LGT.
- Tuiles LP et LGT de l'accueil : apprentis des classes entières rattachées, avec le nom des classes entre parenthèses. Modèle du suivi recalculé (version 1.0.0-dev.733).
- Diagnostic CQPM ascensoriste (pas de modification) : dans l'export Yparéo du groupe, toutes les colonnes entreprise (NOM_ENTREPRISE, ENSEIGNE, SIRET) donnent l'organisme de formation pour les 12 apprentis, et les colonnes maître d'apprentissage et adresse entreprise sont vides. L'import lit les bonnes colonnes : c'est la source qui ne contient pas les employeurs.
- Tests : `tests/run-dev733-tests.js` (3) ; profil DEV577 complété du champ `rattachement`.

## Mise à jour du 25 novembre 2026 — DEV732 : effectifs de l'accueil, organisme de la relation OPCO

- Nouveau paramètre par classe : « Organisme relation OPCO » (Grist, table Classes, colonne `Organisme_relation_OPCO`, choix CFA RAN / CFAI / GRETA). Le bouton de pré-remplissage de la page des quotas crée la colonne et remplit les cases vides. Sans colonne renseignée, une règle par défaut s'applique : BTS ELEC Alt, Bachelor, CQPM et BTS CPI / CPRP → CFAI ; 1MELEC G, TMELEC G, TPEEB, TPMMA et autres classes GRETA → GRETA ; 1CAPP, TSEC et BTS MV → CFA RAN. À défaut, on prend le donneur d'ordre, puis le gestionnaire.
- Bloc Effectifs : une classe entière n'est plus comptée que dans l'organisme de la relation OPCO (avant : dans le gestionnaire et dans le donneur d'ordre). Les tuiles CFA RAN, CFAI et GRETA indiquent le nombre de classes dédiées, d'apprentis et d'entreprises.
- Tuiles LP et LGT : scolaires, apprentis en mixité et apprentis des classes entières rattachées à l'établissement (colonne Etab ; formation continue exclue).
- Gestionnaire et donneur d'ordre restent inchangés et toujours affichés dans les bulles de la page Apprentissage.
- Réglage dans l'application : page « Quotas d'apprentissage », colonne « Organismes » : trois listes par classe (Gest., Donneur, OPCO ; « Auto » = règle par défaut, affichée entre parenthèses). Le bouton « Enregistrer les réglages » écrit dans Grist (table Classes) uniquement les cases modifiées et crée la colonne manquante si besoin (`EUC_DEV732_OrganismesClasses.js`).
- Tests : `tests/run-dev732-tests.js` (5). Assertions DEV592/DEV635 mises à jour selon la nouvelle règle ; profil DEV577 complété du champ `opco`.

## Mise à jour du 25 novembre 2026 — DEV731 : géocodage des entreprises, recherche élargie et décompte exact

- Constats : « Réessayer automatiquement » ne relançait rien pour une adresse française « Coordonnées à renseigner » (seules « à géocoder » / « à regéocoder » étaient retenues) ; le décompte « 0 française restante » ignorait les adresses en échec ou à contrôler ; le code postal saisi était imposé (« Chemin des Arboras 06000 » est en 06200) ; abréviations, « 2rue », « BP 139 » faisaient échouer ; un mot générique (« PROMENADE ») suffisait à accepter la Promenade des Arts pour le 455 Promenade des Anglais (KONE) et la RD 6098 pour la RD 6007 ; un point validé pouvait être effacé quand une autre convention écrivait la même adresse autrement.
- `EUC_DEV731_GeocodageElargi.js` : adresse nettoyée (abréviations, BP/CEDEX), essais successifs — « numéro + voie » extrait d'un nom de zone, adresse avec CP, adresse sans CP dans la même commune, puis index des points d'intérêt (aéroport…) dans la même commune ; un résultat élargi reste « À contrôler ». Monaco : adresse nettoyée, voie sans numéro, nom de l'entreprise (une requête par seconde). « Réessayer » reprend toute adresse non validée ; le lot général reprend une fois les échecs antérieurs (marque « recherche élargie »). `EUC_DEV731_memeLieu_` : même CP, même numéro, voie commune → point conservé.
- `EUC_DEV540_geoWords_` : types de voie génériques ignorés, numéros RD/RN comparés.
- Page : décompte de tout ce qui reste (à rechercher, à contrôler, coordonnées à renseigner, dont Monaco) ; résultat en clair après « Réessayer » sur une ligne ; lots de 10 (France, 2 min) et 3 (Monaco, 1 min).
- Essai réel (lecture seule, moteurs publics) sur les adresses signalées : KONE → 455 Promenade des Anglais ; HERTZ → aéroport de Nice ; GRANY → 7 Traverse des Arboras (à contrôler) ; TITAN, Fairmont, SBM → Monaco trouvés ; restent manuels : RD 6007 Villeneuve-Loubet, Carros ZI, Le Gabre (Saint-Martin-du-Var), 538 route de Grenoble, avenue Prince-Héréditaire-Albert (ancien nom), « avenue Albert III ».
- Tests : `run-dev731-tests.js` (9) ; DEV445 charge le nouveau module ; DEV513 / DEV667 alignés (attente bornée, garde-fou des coordonnées déplacé dans DEV731).

## Mise à jour du 25 novembre 2026 — DEV730 : export Excel, responsable et tuteur en colonnes séparées

- `feuilleSuivi` (Suivi_Enseignants_DEV576.html) : les colonnes « Coordonnées entreprise » et « Coordonnées tuteur » deviennent chacune trois colonnes dans Excel (« Responsable — nom / téléphone / courriel », « Tuteur — nom / téléphone / courriel ») ; le PDF garde une cellule par personne. Test ajouté à `run-dev729-tests.js`.

## Mise à jour du 25 novembre 2026 — DEV729 : tableau de suivi, colonnes au choix pour le PDF et export Excel

- `Suivi_Enseignants_DEV576.html` (page de la classe et accès professeur principal) : bouton « Colonnes… » (cases à cocher, au moins une, choix mémorisé dans le navigateur), « Exporter PDF » avec les colonnes choisies (largeurs étirées pour remplir la page), nouveau « Exporter Excel » (.xlsx construit dans le navigateur avec SheetJS 0.18.5, mêmes valeurs que le PDF, en-tête classe / période / date). Aucun appel serveur : aucun ralentissement. Spinner et double clic bloqué sur les deux exports.
- Le tableau envoyé par courriel (DEV720) garde toutes les colonnes. Le second tableau « même entreprise » reste dans le PDF seulement.
- Tests : `tests/run-dev729-tests.js` (5) ; assertions DEV576 / DEV678 / DEV712 alignées sur la nouvelle définition unique des colonnes et la barre de boutons.

## Mise à jour du 25 novembre 2026 — DEV727 / DEV728 : affectation instantanée, accueil (rubriques « À faire », effectifs à la demande, spinners)

- DEV725 (suite) : après la version 1298, le stockage restait à 445 Ko (205 clés) : index géographique des cartes (`DEV517_GEO_INDEX_*`) et reliquat `DEV418_ACCESS_ROWS_*` d'une ancienne version (plus aucun code ne le lit). Tous deux classés caches libérables en premier ; l'index géographique passe aussi par `EUC_DEV725_reserver_`.
- DEV727 (`EUC_DEV727_AffectationInstantanee.js`, `Suivi_Enseignants_DEV576.html`) : le tableau « Affecter les professeurs » / « Accès professeur principal » change dès le clic ; l'enregistrement part en arrière-plan (indicateur « Enregistrement de N affectation(s)… vous pouvez continuer ») ; les clics faits pendant un envoi sont regroupés en un seul appel `EUC_DEV727_affecterLot` (un seul contrôle d'accès, 40 opérations au plus) ; une opération refusée revient seule à son état précédent (jamais une affectation plus récente) ; délai 120 s ; avertissement si l'on quitte la page avec des enregistrements en attente. Mêmes écritures et contrôles que `EUC_DEV448_core_`.
- DEV728 (`EUC_DEV728_AFaireCartographie.js`, `Admin_PFMP.html`) : bandeau « À faire » par rubriques — « Élèves — dépôts en ligne » (inchangé) et « Cartographie » : entreprises reconnues mais pas placées sur la carte (statuts autres que géocodée / validée), par classe, lien « Entreprises et cartographie » ; lecture seule de l'index géographique de l'année. Effectifs en accordéon replié : calcul seulement à l'ouverture ou sur « Mettre à jour » (bouton avec spinner, délai 3 min) ; les alertes du calendrier des apprentis, issues du même calcul, n'apparaissent plus qu'une fois l'accordéon ouvert. Chaque lien de l'accueil affiche un spinner dès le clic (retiré au retour sur la page, après 30 s, ou 3 s pour un nouvel onglet).
- Appels répétés observés : `EUC_SUIVI2_temoinActuel` (page des enseignants, contrôle de fraîcheur toutes les 3 min par onglet visible, au plus une fois par minute) : voulu, pas de doublon ; le calcul des effectifs (90 à 140 s) à chaque ouverture de l'accueil était la principale charge évitable.
- Tests : `run-dev727-tests.js` (7), `run-dev728-tests.js` (5), DEV725 (9) ; assertions DEV576/DEV678/DEV694 mises à jour vers le nouvel appel groupé et le bandeau par rubriques.

## Mise à jour du 24 novembre 2026 — DEV726 : affectation des professeurs, liste triée par nom et recherche

- Liste des professeurs (« Accès professeur principal », mode administration et code PP) triée par nom de famille puis prénom (`EUC_DEV726_ordre_`, serveur DEV448 et V156) ; clé de cache `EUC_DEV448_PROFESSEURS_V2`. Le libellé enregistré dans les affectations (« Civilité Prénom Nom ») ne change pas.
- Page `Suivi_Enseignants_DEV576.html` : libellé « NOM Prénom (civilité) — discipline » et champ « Tapez 3 lettres du nom… » qui filtre la liste (début du nom ou du prénom, sans accents ni majuscules) et sélectionne le premier professeur trouvé ; affectation refusée sans professeur choisi.
- Tests : `tests/run-dev726-tests.js` (4).

## Mise à jour du 24 novembre 2026 — DEV725 : stockage des propriétés du script saturé (lenteurs, affectation en erreur)

- Constat (exécutions Apps Script du 24/11, version 1297) : `EUC_DEV448_affecterAdmin` en échec après 28 et 30 s (« Une erreur est survenue sur le serveur »), `EUC_DEV435_professeursDisponibles` 41 s, `EUC_DEV692_effectifs` 89 et 140 s, génération d'un code professeur principal de plus de 6 min, compteur « Consommation API Grist » à 0 appel.
- Cause : le stockage des propriétés du script (500 Ko, déjà signalé plein au DEV703) est rempli par trois caches régénérables : snapshots persistants des familles (DEV456), index du book public (DEV549), lignes d'accès (DEV398). Toute écriture de propriété échoue : la révision DEV457 levait l'erreur après une écriture Grist réussie (affectation enregistrée mais affichée en erreur), le compteur DEV447 purgeait et échouait à chaque appel Grist, les snapshots de famille n'étaient plus conservés et étaient reconstruits à chaque ouverture du catalogue.
- `EUC_DEV725_StockageProprietes.js` : budget de 430 000 octets pour les caches régénérables (le reste est réservé aux réglages et révisions) ; `EUC_DEV725_ecrire_` (révision DEV457, compteur DEV447) libère les caches (book, puis accès, puis familles) et retente, sans jamais lever ; `EUC_DEV725_reserver_` n'autorise un snapshot de famille ou le book que sous le budget, en libérant seulement un cache de rang inférieur (une famille n'évince jamais une autre), et retire les anciens blocs du groupe. Aucune donnée métier dans ces caches : tout est relu depuis Grist.
- Diagnostic (noms et tailles, jamais de valeur) sur la page « Consommation API Grist ».
- Tests : `tests/run-dev725-tests.js` (8).

## Mise à jour du 23 novembre 2026 — DEV724 : book des entreprises (administration), corriger l'adresse d'une entreprise

- Fiche d'une entreprise → « Profil de l'entreprise » → « Adresse de l'entreprise » : numéro et voie, code postal, ville (préremplis), « Enregistrer l'adresse » (spinner, délai 20 s).
- Cas d'usage : un numéro de voie absent de data.gouv (BYMYCAR, 62 avenue des Baumettes), qui fait mal placer l'entreprise sur la carte.
- Les conventions ne sont pas réécrites et data.gouv n'est pas modifié. La correction est une surcharge sur le profil de l'entreprise (`EUC_ENTREPRISES_PROFILS` : `Adresse_corrigee`, `Adresse_avant_correction`, `Latitude_corrigee`, `Longitude_corrigee`, date, auteur ; colonnes créées au premier usage).
- Position calculée par la Géoplateforme (même choix que le géocodage), gardée seulement si la voie ou le numéro est reconnu. Monaco : position à placer à la main dans « Entreprises et cartographie ».
- Le book (administration et personnels) affiche l'adresse corrigée et sa position (`EUC_DEV724_appliquer_` dans `EUC_DEV547_bookResponse_`). La fiche rappelle l'adresse d'avant.
- Case cochée par défaut (entreprise avec SIRET) : la fiche existante de la base des entreprises est aussi corrigée (DEV723), pour les prochains dépôts et conventions.
- Pas encore repris : le book des familles et les autres cartes (suivi, apprentis), qui lisent la table de géocodage. Pour celles-ci, la position manuelle se fait dans « Entreprises et cartographie ».
- Tests : `tests/run-dev724-tests.js`.

## Mise à jour du 23 novembre 2026 — DEV723 : l'entreprise retenue remplace la saisie de l'élève ; adresse corrigée par le bureau

- « Vérifier le SIRET », le choix d'une entreprise proposée (même vérification) et « Enregistrer l'entreprise de Monaco » remplacent maintenant le nom, l'adresse, le code postal et la ville saisis par l'élève par ceux de l'entreprise retenue. Le responsable, le tuteur et le lieu du stage ne sont jamais touchés, et l'ancienne saisie reste dans l'historique (`Alertes`).
- Dépôts vérifiés avant DEV723 : bouton « Reprendre l'entreprise retenue dans la saisie de l'élève », affiché quand la saisie diffère.
- « Corriger l'adresse de l'entreprise retenue » (ex. numéro de voie absent de l'annuaire, comme le 62 avenue des Baumettes) : le dépôt est corrigé (adresse officielle et saisie). Case cochée par défaut : la fiche existante de la base des entreprises pour le même SIRET vérifié est aussi corrigée (`Numero_voie`, `Adresse_complete`, `Code_postal`, `Commune`, seulement s'ils existent et changent), pour les prochains dépôts et conventions. Aucune fiche créée, aucun courriel.
- Fichiers : `EUC_DEV723_EntrepriseRetenue.js`, `EUC_DEV665_DemandesAide.js`, `Soumissions_A_Traiter_DEV665.html`. Tests : `tests/run-dev723-tests.js`.

## Mise à jour du 23 novembre 2026 — DEV722 : dépôts en ligne classés sans suite, consultables et réouvrables

- Constat (dépôt PFMP-2026-S0015, 1CAR) : un dépôt classé sans suite (`Decision` REJETEE/REFUSEE) n'apparaissait plus nulle part. Il sortait de « Soumissions à traiter » (filtre « Toutes » compris) et du bandeau « À faire », il n'était pas compté dans le suivi, et la fiche de l'administration des conventions renvoyait à tort vers « Soumissions à traiter ».
- « Soumissions à traiter » : nouveau filtre « Classées sans suite » (motif, date, auteur) et bouton « Rouvrir : remettre à traiter » (confirmation, spinner, délai 60 s). Le lien d'un courriel vers un dépôt classé le montre au lieu de « introuvable ».
- `EUC_DEV722_rouvrir` : administration seulement, une seule ligne écrite (`Decision` A_CONTROLER, historique `Alertes` gardé, « Rouvert par le bureau »). Refus pour un dépôt validé ou d'essai, ou si un autre dépôt du même élève et de la même période est déjà en attente (doublon). Aucun courriel.
- Administration des conventions : la fiche d'un dépôt classé l'indique et donne le chemin pour le rouvrir.
- Tests : dev665 (liste, réouverture, refus en cas de doublon, page).

## Mise à jour du 23 novembre 2026 — DEV721 : « À vérifier » des élèves dans une même entreprise

- Défaut corrigé : un élève sans professeur affecté comptait comme un second professeur, d'où « plusieurs professeurs » alors qu'un seul professeur était affecté (ex. 1CAR).
- Désormais : « Téléphone : plusieurs professeurs » seulement s'il y a au moins deux professeurs différents ; les élèves sans professeur sont nommés (« Téléphone non affecté : NOM Prénom (classe si autre classe) », « Visite non affectée : … »). « Non affecté (n) » passe en dernier dans les colonnes des professeurs.
- Même calcul partout : suivi d'une classe (`EUC_DEV714_MemeEntreprise.js`), son export PDF, PDF joint au courriel des professeurs (DEV720) et au courriel de dépôt (DEV663) ; statistiques « élèves accueillis ensemble » (`Statistiques_PFMP_DEV698.html`) ; ancien encadré V156 (verdict `PARTIEL`).
- Tests : dev714, dev712, dev709 (cas un professeur + un élève sans professeur, plusieurs professeurs + élève sans professeur).

## Mise à jour du 23 novembre 2026 — DEV720 : envoi du tableau de suivi aux professeurs, en pièce jointe PDF

- Constat : le courriel « Envoyer le tableau aux professeurs » (professeur principal, DEV678) et l'envoi de l'administration (DEV578 / V157) recopiaient dans le corps du courriel un tableau calculé par l'ancien moteur `EUC_SUIVI_CLASSE_detailV162` : dépôts en ligne ignorés (entreprises vides), « Convention enregistrée » pour des élèves sans convention et pour les apprentis. L'export PDF de la page utilise la vue `EUC_SUIVI2_vueEnseignants_` (données justes).
- Désormais, depuis le suivi des PFMP (`Suivi_Enseignants_DEV576.html`), la page construit le PDF de « Exporter PDF » (`construirePdf`, partagé) et l'envoie avec la demande ; le serveur le joint (`EUC_DEV678_pdf_` : vrai PDF `%PDF`, 10 Mo au plus, nom fixé par le serveur `PFMP_<classe>_<période>_<année>.pdf`) et n'écrit plus le tableau dans le courriel. Le message paramétré « ci-dessous » devient « en pièce jointe » à l'envoi (paramètre Grist inchangé).
- Sans PDF valide : refus, rien n'est envoyé. Les destinataires restent calculés par le serveur (inchangés).
- Anciennes pages de classe (V156) sans PDF : ancien envoi conservé.
- Tests : DEV678 (8, dont pièce jointe, refus sans PDF, envoi administration), DEV576 et DEV712 adaptés à `construirePdf`.

## Mise à jour du 23 novembre 2026 — DEV719 : simulation des formulaires élève (rien n'est enregistré)

- Nouvelle route d'administration `simulation-formulaires-eleve` (lien « Simulation des formulaires élève » dans Administration PFMP › Développement), réservée à `EUC_SUIVI2_exigerAdmin_`. Paramètres : `formulaire=qr|declaration`, `siret` facultatif (sinon SIRET tiré au hasard parmi les conventions de la base ayant au moins deux personnes connues).
- Les vraies pages sont affichées (`PFMP_Acces_QR_V116`, `Declaration_Entreprise_DEV603`) avec un élève fictif ; `Simulation_Formulaires_DEV719.html`, injecté avant les scripts de la page, remplace `google.script.run` : recherches SIRET / annuaire / Monaco transmises (lecture seule) ; personnes connues → `EUC_DEV719_contactsConnus` (administration, sans jeton d'élève) ; identification, captcha, dépôt, demande d'aide et enregistrement simulés dans le navigateur avec un récapitulatif de ce qui aurait été envoyé ; tout autre appel refusé. Si le remplacement est impossible, un voile plein écran bloque la page.
- Double sécurité : les jetons simulés (`SIMULATION-DEV719`) ne sont pas signés, le serveur les refuserait.
- `EUC_DEV717_calculer_(siret, donnees)` : calcul des personnes connues, sans contrôle d'accès, partagé par DEV717 et DEV719.
- Défauts DEV717 révélés par la simulation et corrigés : (1) dans le formulaire du QR code, la recherche SIRET passe par le contrôleur `EUC_QR_CONTROLLER_FIX9`, qui n'appelait jamais la proposition des personnes connues (`window.EUC_QR_proposerContacts717`, appelé après les deux réponses positives ; civilité ajoutée) ; (2) identités mal saisies remises en ordre (`EUC_DEV717_identite_`) : nom complet dans « nom » avec prénom vide, prénom et nom inversés quand le courriel l'indique.
- Le choix de la personne (cases à cocher DEV717) n'appartient à aucun formulaire (`form="euc717-hors-formulaire"`) : il n'est plus envoyé avec la convention.
- Accélération de la proposition des personnes connues (environ 20 s mesurées dans le formulaire du QR code) :
  - index SIRET → personnes de toutes les entreprises (`EUC_DEV717_index_`), calculé en une passe après lecture parallèle des conventions, des dépôts et des références (`EUC_DEV717_lireSources_`, `UrlFetchApp.fetchAll`), gardé 20 minutes dans le cache du script (`EUC_DEV717_indexCache_`, morceaux de 45 000 caractères) ; une demande ne relit plus Grist ;
  - conséquence acceptée : une personne saisie ou validée par le bureau depuis moins de 20 minutes peut ne pas encore être proposée ;
  - préchauffage dès l'identification de l'élève (`EUC_DEV717_prechauffer`, mêmes jetons que la demande) et demande lancée dès le clic sur « Rechercher » / « Vérifier le SIRET », en même temps que la vérification du SIRET (`EUC717.precharger`, une seule demande par SIRET dans la page) ; QR code, reprise QR et « Déclarer mon entreprise » ;
  - la page de simulation met l'index en cache au passage.
- Tests : `tests/run-dev719-tests.js` (9) ; test DEV717 de l'erreur serveur réécrit en test de comportement (panneau retiré), plus réutilisation de la réponse et préchauffage unique.

## Mise à jour du 23 novembre 2026 — DEV718 : statistiques par public (filles, pensionnaires…)

- Nouvelle section « Filles, pensionnaires : stages par public » (`statistiques-pfmp`), avec export Excel. Elle compare plusieurs publics : tous, filles, garçons, pensionnaires, filles pensionnaires, demi-pensionnaires, externes.
- Indicateurs par public :
  - effectif et apprentis ;
  - stagiaires sans convention ;
  - retard au démarrage, prolongation, rattrapage, interruption ;
  - distance médiane domicile → stage, trajets de 30 min et plus ;
  - stage près du domicile (≤ 15 km) ou à Nice.
- Détail du public choisi : régime, département du domicile, classes, collège d'origine (dernier établissement).
- Données : le modèle de l'année (`EUC_DEV698_calcul_`, version `1.0.0-dev.718`) ajoute `eleves` (inscrits, hors essais et sortis) avec sexe, régime, collège et département. Chaque apprenti porte son identifiant d'élève (`e`, carte DEV577 `id`).
- Import Pronote complet : les colonnes SEXE (ou GENRE) et RÉGIME sont lues et enregistrées (colonnes `Sexe` et `Regime` d'`EUC_ELEVES_PFMP`).
  - Elles étaient absentes jusque-là : tant que l'import n'a pas été relancé avec ces colonnes, la page l'indique.
  - Le premier import qui les apporte comptera ces élèves comme modifiés.
- Rappel DEV716 : les classes différentes ne sont comparées que si leurs périodes officielles se recouvrent (BTS MV et Premières MVA séparés, CAP et Terminales réunis s'ils se chevauchent).
- Correctif (718b), après le parcours réel :
  - les apprentis étaient à 0 car le modèle DEV577 était en cache : il passe en version `1.0.0-dev.718`, ce qui le renouvelle ;
  - « Sans convention » ne compte plus que les stagiaires d'une classe dont une période a commencé (`debutPfmp`). Avant, toutes les Secondes étaient comptées, soit 416 élèves (59 %).
- Tests : `tests/run-dev718-tests.js` (4).

## Mise à jour du 23 novembre 2026 — DEV717 : formulaires élève, responsables et tuteurs déjà connus pour le SIRET

- Formulaires concernés : QR code (`PFMP_Acces_QR_V116`), reprise QR (`PFMP_Continuation_QR_V117`) et « Déclarer mon entreprise » (`Declaration_Entreprise_DEV603`).
- Après la vérification du SIRET, le composant commun `Contacts_Connus_DEV717.html` interroge `EUC_DEV717_contactsConnus`. Pour chaque bloc (responsable, tuteur), l'élève coche la personne connue ou « Autre personne » :
  - une personne cochée remplit prénom, nom, fonction, téléphone et courriel, en clair (décision de l'utilisateur) ;
  - le nom est verrouillé ; le téléphone et le courriel restent en lecture seule jusqu'au clic sur « Modifier », car ils peuvent avoir changé ;
  - « Autre personne » libère les champs pour une saisie complète.
- Sources, pour ce seul SIRET : conventions, dépôts vérifiés et références du bureau (`EUC_CONTACTS_REFERENCE`, prioritaires). Les variantes d'un nom sont regroupées avec les règles DEV706. On garde l'orthographe la plus fréquente, et les coordonnées valides les plus récentes. Au plus 8 personnes.
- Accès : jeton de reprise du QR code ou jeton signé de la déclaration, sinon refus. Lecture seule.
- Sans réponse en 30 s ou en cas d'erreur, la liste disparaît et le formulaire reste utilisable comme avant.
- Tests : `tests/run-dev717-tests.js` (6).

## Mise à jour du 23 novembre 2026 — DEV716 : « même période » = périodes officielles (retard et prolongation compris)

- Règle de l'utilisateur : les élèves d'une même entreprise se comparent sur une même période. Un élève qui commence en retard ou qui est prolongé reste dans sa période.
- Avant, les dates individuelles de la convention étaient comparées : un élève prolongé au-delà de sa période pouvait « rencontrer » un élève d'une période suivante.
- Désormais, seules les dates officielles des périodes comptent, aux trois endroits :
  - `EUC_DEV714_memeEntreprise_`, utilisé par le suivi, l'export PDF et le PDF du courriel de dépôt ;
  - les statistiques « Élèves accueillis ensemble » (`pDeb` / `pFin`) ;
  - les statistiques « Classes accueillies en même temps » (`grappes`).
- Tests : `tests/run-dev716-tests.js` (2).

## Mise à jour du 23 novembre 2026 — DEV715 : statistiques, dates des dépôts en ligne ; noms des apprentis

- Cas réel (détails hors Git) : deux élèves d'une même entreprise, l'un par convention, l'autre par dépôt en ligne. Ils n'apparaissaient pas dans « Élèves accueillis ensemble » : le dépôt n'avait pas de dates dans les statistiques, car le parcours DEV688 ne fournit pas de `Date_debut` pour un dépôt. Ses dates ne pouvaient donc chevaucher aucune autre.
- `EUC_DEV698_ligne_` reprend maintenant les dates du dépôt relues par le parcours (`base.debut` / `base.fin`), sinon celles de la période officielle. `finOfficiel` est ajouté. La version passe à `1.0.0-dev.715`, ce qui renouvelle le cache.
- Détail « Apprentis » : liste nominative (apprenti, classe, employeur, commune, organisme, début et fin du contrat).
- Détail « Entreprises avec stagiaire et apprenti » : noms des stagiaires et des apprentis.
- Tests : `tests/run-dev715-tests.js` (2).

## Mise à jour du 23 novembre 2026 — DEV714 : même entreprise, élèves d'autres classes aux mêmes dates (suivi, PDF, courriel de dépôt)

- `EUC_DEV714_memeEntreprise_(vue, classe, période)` est un calcul pur sur la vue du suivi. Pour chaque entreprise de la classe, il donne les élèves de la classe et ceux d'autres classes présents aux mêmes dates (dates de la convention, à défaut de la période ; recouvrement d'au moins un jour).
  - Il ajoute les professeurs affectés (tous élèves confondus) et ce qu'il faut vérifier (plusieurs professeurs, non affecté).
  - Les classes entières d'apprentis et les élèves sans convention sont exclus.
- Un seul code sert partout :
  - la page du suivi (`Suivi_Enseignants_DEV576.html`) reçoit le texte de la fonction (`t.dev714 = EUC_DEV714_source_()`, « </ » neutralisé) ;
  - l'encadré sous le tableau, l'export PDF et le PDF joint au courriel de dépôt (`EUC_DEV663_donnees_` / `pdfDoc_`) l'utilisent ; ce PDF est aussi celui de la page `tableau-classe-pfmp`.
- L'encadré apparaît dans chacune des classes concernées, avec la colonne « Élèves d'autres classes (mêmes dates) ».
- Non modifié : « Envoyer le tableau aux professeurs » (`EUC_V157_envoyerTableau`, ancien envoi).
- Tests : `tests/run-dev714-tests.js` (5). DEV712 et DEV576 sont adaptés au calcul injecté ; le script complet de la page est validé avec le vrai code.

## Mise à jour du 23 novembre 2026 — DEV713 : SIRET corrigé = adresse officielle à jour ; dépôts en ligne dans le Book

- Cas réel (détails hors Git) : deux élèves d'une même classe dans une même entreprise qui a déménagé.
  - Pour l'un, une convention avec la nouvelle adresse.
  - Pour l'autre, un dépôt en ligne dont le SIRET avait été corrigé dans l'administration des conventions, mais l'adresse officielle restait l'ancienne.
  - Le Book ne montrait qu'un élève.
- Cause 1 : `EUC_DEV694_corrigerDepot` n'écrivait que le numéro.
  - Désormais, un SIRET corrigé relit l'annuaire, au besoin par le navigateur et sans rien écrire avant la réponse.
  - Il reprend la raison sociale, l'enseigne, l'adresse, le code postal, la ville et l'état (Niveau_controle VERT ou ORANGE), comme « Vérifier le SIRET » des soumissions.
  - L'historique garde l'entreprise avant et après. La décision reste inchangée.
- Cause 2 : le Book ne lisait que la table des conventions. Un dépôt vérifié mais pas importé (compté dans le suivi depuis DEV666) en était absent.
  - `EUC_DEV713_depotsDetails_` ajoute ces dépôts, lus avec les conventions en direct et avant l'instantané.
  - Les dépôts importés, validés ou classés sont ignorés.
  - Le cache du Book est renouvelé (`PUBLIC-BOOK-11`).
- Données personnelles : le commit DEV711 (19be09b) contenait deux SIRET réels dans cette note et dans `tests/run-dev711-tests.js`. Ils sont remplacés par des valeurs fictives ; l'historique Git n'est pas réécrit.
- Tests : `tests/run-dev713-tests.js` (4) et DEV694 (+1 ; annuaire simulé, données fictives).

## Mise à jour du 23 novembre 2026 — DEV712 : élèves dans une même entreprise dans le suivi utilisé (`Suivi_Enseignants_DEV576.html`) et son PDF

- DEV709 avait placé l'encadré dans l'ancienne vue de classe (`Suivi_PFMP_Classe_Detail_V156.html`). Le suivi réellement utilisé (administration et professeurs) est `Suivi_Enseignants_DEV576.html`.
- Sous le tableau de la classe et de la période, un encadré « Élèves en stage dans une même entreprise » donne l'entreprise et l'adresse, les noms des élèves, le suivi téléphonique, le professeur visiteur et ce qu'il faut vérifier (plusieurs professeurs, non affecté). Il apparaît aussi à l'impression.
- Le même contenu figure dans « Exporter PDF », en second tableau.
- Regroupement par nom d'entreprise (casse, accents et forme juridique ignorés) et code postal du lieu du stage, à défaut de l'entreprise. Seules les conventions enregistrées comptent (stage, ou P.dif. en entreprise) ; rien pour une classe d'apprentis.
- Calcul pur à partir des données déjà chargées.
- Tests : `tests/run-dev712-tests.js` (4).

## Mise à jour du 23 novembre 2026 — DEV711 : « Garder ce SIRET (vérifié par le bureau) » (soumissions à traiter)

- Problème : un dépôt déjà dans le suivi restait « à traiter » quand l'INSEE déclarait l'établissement fermé (`Niveau_controle` ORANGE). « Enregistrer les corrections » ne touche pas au SIRET. La seule sortie était « Valider : créer la convention », qui importe le dépôt et envoie un courriel à l'élève.
- Deux cas réels relevés le 23/11/2026 (détails hors Git) :
  - une entreprise active sans aucun établissement ouvert à l'INSEE : il n'y a pas d'autre SIRET à saisir ;
  - un établissement redevenu actif à une nouvelle adresse : « Vérifier le SIRET » suffit.
- Nouveau bouton « Garder ce SIRET (vérifié par le bureau) », affiché seulement pour un établissement fermé dont le dépôt est déjà dans le suivi.
- Il demande un motif et appelle `EUC_DEV711_accepterFerme`. La ligne de la table d'attente prend `Niveau_controle` VERT et `Decision` A_VALIDER (même état qu'un SIRET actif vérifié), avec une trace dans `Alertes`.
- Aucune convention créée, aucun courriel.
- Tests : `tests/run-dev711-tests.js` (4).

## Mise à jour du 23 novembre 2026 — DEV710 : statistiques, élèves accueillis ensemble avec leurs professeurs

- Section « Accueil par entreprise » de `statistiques-pfmp` : tableau « Élèves accueillis ensemble : noms et professeurs ». Pour chaque entreprise et chaque groupe de stages dont les dates se chevauchent, il donne les dates, le nombre d'élèves, leurs noms avec leur classe, le suivi téléphonique, le professeur visiteur et ce qu'il faut vérifier (plusieurs professeurs, non affecté).
- Un sélecteur montre soit les entreprises qui accueillent plusieurs élèves en même temps, soit toutes les entreprises d'accueil. Le tableau suit les filtres (classe, période…), se trie, s'exporte en Excel et défile verticalement (520 px, en-tête fixe).
- Serveur : `EUC_DEV698_affectations_` lit `EUC_AFFECTATIONS_SUIVI_PFMP` (dernière affectation active par élève et période, en lecture seule). Champs `pt` et `pv` ajoutés aux conventions ; version `1.0.0-dev.710`, ce qui renouvelle le cache.
- Tests : `tests/run-dev710-tests.js` (5).

## Mise à jour du 23 novembre 2026 — DEV709 : élèves dans une même entreprise (suivi d'une classe)

- Sous le tableau de suivi d'une classe et d'une période (`Suivi_PFMP_Classe_Detail_V156.html`, vues administrateur et publique), un encadré liste les entreprises qui accueillent plusieurs élèves : nombre, noms, professeur du suivi téléphonique et professeur visiteur.
- Regroupement par nom d'entreprise (casse, accents et forme juridique ignorés) et code postal ; conventions annulées ou interrompues exclues.
- Alerte « plusieurs professeurs » ou « aucun professeur affecté », pour qu'un seul professeur fasse la visite et un seul l'appel. Calcul dans la page à partir des lignes déjà chargées : aucun appel serveur, aucune écriture. L'encadré se met à jour après une affectation.
- Tests : `tests/run-dev709-tests.js` (5).

## Mise à jour du 22 novembre 2026 — DEV708 : « Tester un SIRET ou un NIS » (page `test-siret-pfmp`)

- Nouvelle page admin (vignette Entreprises) : un champ unique reconnaît un SIRET (14 chiffres, espaces admis), un NIS de
  Monaco (4 chiffres + lettre + 5 chiffres, ou numéro interne EUC-MC) ou le nom d'une entreprise de Monaco, et affiche ce
  que l'élève obtiendrait dans « Déclarer mon entreprise », sans élève, sans captcha et sans aucune écriture.
- Mêmes recherches que le formulaire : `EUC_ENT_rechercherSiret` (notre base), annuaire officiel interrogé depuis le
  navigateur puis `EUC_DEV603_traiterApi`, question DEV707 « où fais-tu ton stage ? » pour un SIRET hors 06/Monaco
  (le choix relance le test sur le SIRET choisi), `EUC_DEV668_verifierNis` (base puis RCI, lettre près),
  `EUC_DEV646_rechercherMonacoParNom` puis `EUC_DEV667_rechercherRci` / `ficheRci`. Détails ajoutés pour le bureau :
  siège ou établissement secondaire, état, APE, source, lien vers l'annuaire officiel.
- SIREN seul (9 chiffres) : message explicite, l'élève doit donner les 14 chiffres.
- Tests : `tests/run-dev708-tests.js` (6 tests : reconnaissance de la saisie, route et lien, lectures seules, bouton
  bloqué avec indicateur rendu en succès / erreur / délai dépassé, annuaire en panne, NIS et nom).
- Publié @1276 (48/48 routes ; un premier essai @1275 a été refusé puis annulé automatiquement : le texte
  « Exception: » du script de la page était lu comme une erreur, corrigé et protégé par un test).
- Parcours réels sur le vert (lecture seule) : SIRET du siège TECHNIDRILL (Chassieu) → fiche + question avec 3
  établissements du 06 (Carros ×2, Castagniers), choix de Carros 00049 → nouvelle fiche « établissement secondaire »
  (environ 20 s, annuaire compris) ; NIS 7112B19343 → TITAN ENGINEERING MONACO (notre base) ; nom « Titan » → base
  puis registre de Monaco (liste RCI).

## Mise à jour du 22 novembre 2026 — DEV707 : établissement d'accueil (SIRET du siège hors Alpes-Maritimes)

- Constat (TECHNIDRILL) : l'élève recopie le SIRET du siège (Chassieu, …00064) alors que le stage a lieu dans un autre établissement de la même entreprise (ZI Carros–Le Broc, 1re avenue, 18e rue, SIRET 351 053 673 00049). Les conventions 2026-2027 PFMP-2026-000872 et 000873 portent le siège : cartes, distances (475 km) et ordres de mission partent de Chassieu. Les dépôts des années précédentes indiquaient bien Carros.
- Décision du DDFPT (22/11/2026) : la convention porte le SIRET de l'établissement d'accueil.
- Formulaires élèves (« Déclarer mon entreprise », QR code, suite du QR, formulaire par code de convention) : `Etablissements_DEV707.html`. Quand le SIRET vérifié est hors des Alpes-Maritimes et de Monaco, l'annuaire officiel (recherche par nom dans le 06) donne les établissements ouverts du même SIREN dans les Alpes-Maritimes ; l'élève choisit « Où fais-tu ton stage ? » (SIRET choisi revérifié comme tout SIRET) ou garde l'établissement saisi. « Déclarer mon entreprise » : « Continuer » bloqué jusqu'à la réponse. Annuaire indisponible ou aucun autre établissement : rien n'est affiché, l'élève n'est jamais bloqué.
- Administration des conventions, « Élèves par entreprise » : mention « ⚠ hors 06 » (SIRET d'un établissement hors Alpes-Maritimes et Monaco, sans lieu de stage distinct), lien vers les établissements de l'entreprise sur l'annuaire officiel, total dans l'état ; recherche « hors 06 ». Correction du SIRET par la carte de correction du dossier (aucune correction automatique).
- Correction réelle (22/11/2026, autorisée explicitement par le DDFPT) : TECHNIDRILL PFMP-2026-000872 et 000873 → SIRET 351 053 673 00049, « ZI Carros Le Broc, 18ème rue, 1ère avenue », 06510 CARROS, par « Corriger la convention » (motif et avant/après dans l'historique du dossier). Book : TECHNIDRILL apparaît à Carros avec les 2 élèves de TRMO.
- Book (`EUC_DEV538_history_`) : la convention lue en direct passe avant l'instantané DEV427 pour le même élève, la même classe et la même année quand la période ou l'entreprise (SIREN ou nom) est la même ; une entreprise corrigée ne reste plus en double (l'instantané gardait Chassieu). Caches du book renouvelés (`PUBLIC-BOOK-10`).
- Autres « hors 06 » vérifiés dans l'annuaire officiel : AGIR-D2C (Draguignan) et TEAM K AUTO (La Seyne-sur-Mer) n'ont qu'un établissement ; PEDINIELLI (Manosque) n'a aucun établissement dans le 06 : vrais stages hors département, rien à corriger. CV3E06 (SIREN 844 097 808) est fermée, tous ses établissements aussi (dont deux anciens à Nice) ; l'entreprise active voisine est CV3E (SIREN 819 928 409, MIN Saint-Augustin, 06300 Nice, SIRET 819 928 409 00054) — autre entreprise, à confirmer par le DDFPT avant correction.
- Tests : `tests/run-dev707-tests.js` (8).

## Mise à jour du 22 novembre 2026 — DEV706 : « Fiabiliser les contacts entreprises » (page `contacts-entreprises-pfmp`)

- Vignette dans l'Accueil d'administration, colonne Entreprises, sous « Répertoire entreprises et contacts ».
- `EUC_DEV706_Contacts.js` : toutes les saisies de responsables et de tuteurs (conventions et dépôts en ligne, toutes années, hors données d'essai) regroupées par entreprise (SIRET, NIS ou nom + commune) puis par personne (même nom à l'orthographe près : accents, civilité, prénom / nom inversés, 1 ou 2 lettres, nom seul). Lieu de stage indiqué, à défaut le siège.
- Alertes avec niveau : orthographes différentes, nom incomplet, nom générique, nom absent ; téléphone invalide (France 10 chiffres, Monaco +377), plusieurs téléphones ; courriel mal formé, domaine suspect avec proposition (gmial.com → gmail.com), plusieurs courriels ; même téléphone ou courriel pour deux personnes ; coordonnées incomplètes.
- Tri par entreprise, lieu de stage, nom du responsable, nom du tuteur ou risque ; filtres risque, rôle, année, recherche ; export Excel de la liste fiable (coordonnées de référence, sinon les plus fréquentes).
- Correction : « Enregistrer la référence » (nom, téléphone, courriel, motif) dans la table `EUC_CONTACTS_REFERENCE`, créée au premier enregistrement. Les conventions ne sont jamais réécrites (décision du 22/11/2026). « Retirer la validation » désactive la ligne (aucune suppression). Une nouvelle saisie différente après validation est signalée.
- Dépôts en ligne : courriels du responsable et du tuteur désormais repris par `EUC_DEV688_parcourir_`.

## Mise à jour du 22 novembre 2026 — DEV705 : lieu de stage distinct du siège sur les cartes

- Constat : des entreprises ont leur siège loin du lieu de stage (TECHNIDRILL à Chassieu, élève près de Nice) ; les cartes n'affichaient que le siège.
- Cartes concernées : « Entreprises et cartographie » (`cartographie-pfmp`, y compris ouverte depuis le suivi d'une classe, familles et toutes années), Book des entreprises administration et professeurs (carte complète et « Voir sur la carte » d'une entreprise), Book élèves et familles (idem). Non concernées : carte des apprentis (les contrats n'ont pas de lieu de stage), page Géocodage (outil des sièges).
- Affichage : siège = épingle bleue (inchangée) ; lieu de stage distinct = pastille orange reliée à son siège par un trait pointillé orange, info-bulle « Lieu de stage — entreprise », bulle avec adresse, nombre d'élèves, siège et distance, itinéraire vers le lieu ; la bulle du siège liste ses lieux distincts ; légende en bas à droite (grisée s'il n'y a aucun lieu pour les filtres) ; statut « N lieux de stage distincts du siège (pastilles orange) · M pas encore localisés ».
- Source : `Lieu_stage_adresse` / `Lieu_stage_code_postal` / `Lieu_stage_commune` des conventions et des dépôts en ligne (`EUC_DEV688_parcourir_`, index sans nom d'élève mis en cache par témoin Grist) ; carte du suivi : fiche du modèle EUC_SUIVI2 (`lieu`). Recopie du siège ignorée (DEV662), numéro ajouté à la voie du siège = siège (DEV666), lieu à moins de 50 m du siège non affiché.
- Géocodage : même table et même moteur que le siège (`EUC_DEV583_geocoder_` : BAN pour la France, Nominatim pour Monaco — désormais aussi en automatique, 2 adresses au plus par ouverture). La ligne d'un lieu porte le nom de l'entreprise et l'adresse du lieu, sans SIRET, pour ne jamais déplacer le siège. Géocodage déclenché seulement pour les personnels ; un résultat peu précis reste « à valider » et n'est pas affiché. `EUC_DEV537_champsMonaco_` partagé avec la page Géocodage.
- Rattachement d'un lieu à une entreprise du book : SIRET si les deux en ont un, sinon nom ; book et ancienne carte : lieux des années du filtre (pas de filtrage par classe ou période, contrairement à la carte du suivi qui suit exactement la classe et la période).
- Caches renouvelés : carte du suivi (`EUC_DEV583_VERSION_` 1.0.0-dev.705), ancienne carte (`EUC_DEV705_CARTE_`).
- Tests : `tests/run-dev705-tests.js` (7).
- Rappel : TECHNIDRILL et CV3E06 n'ont toujours aucun lieu saisi ; il apparaîtra sur les cartes dès sa saisie par « Éditer la fiche » du suivi.

## Mise à jour du 21 novembre 2026 — DEV704 : statistiques — pôles de formation, apprentis comptés, classes accueillies en même temps

- Vérification réelle : 2BTS MV = 12 scolaires avec convention + 8 apprentis = 20 « élèves en entreprise » du suivi. Pas d'erreur de dénomination ; le détail « Élèves » n'affichait que les stagiaires. Il donne désormais stagiaires, apprentis et total par niveau et par classe.
- « Entreprises d'accueil par filière » ne comptait que les entreprises ayant un stagiaire (les employeurs d'apprentis n'apparaissaient que dans les entreprises mixtes : BTS ELEC Alt 4, TPEEB 4, CAPP 1, Bachelor 1). Colonnes : élèves en stage, apprentis, dont employeur non renseigné, entreprises de stage, employeurs d'apprentis, total distinct. Même tableau dans « Filières et diplômes ».
- Pôles de formation (ligne de total puis filières, du CAP au Bachelor) : Automobile (bac pro MVL, BTS MV), Carrosserie (bac pro carrossier peintre, CAP peintre, CAP carrossier), Électricité (bac pro MELEC, TP TPEEB, BTS ELEC Alt), Modélisation (bac pro MP3D, BTS CPI), Productique (TRPM, microtechniques, BTS CPRP), Numérique (bac pro CIEL), Autres, Bachelor en dernier.
- Niveaux courts : « Première bac », « Terminale bac », « BTS 2e année »…
- « Classes accueillies dans une même entreprise (sur l'année) » + nouvelle vignette « Classes accueillies en même temps, par période » (dates de stage qui se chevauchent, apprentis en contrat pendant ces dates, détail entreprise / période / dates). Le choix « En même temps » des stagiaires + apprentis suit la même règle de chevauchement.
- Communes : « 41 entreprises · 58 élèves » au lieu de « 41 / 58 », avec explication.
- Distance : TECHNIDRILL (Chassieu) et CV3E06 n'ont aucun lieu de stage saisi dans l'application (suivi : adresse du siège seule) ; à renseigner par « Éditer la fiche », puis « Calculer les distances manquantes ».

## Mise à jour du 21 novembre 2026 — DEV703 : distance domicile → lieu de stage en voiture (Statistiques)

- Nouvelle section « Distance domicile → lieu de stage (en voiture) » de la page `statistiques-pfmp` : distance et durée médianes, moyenne, trajets de 30 et 45 min et plus, tranches de distance, tableau par classe, liste triable des trajets, liste des trajets sans distance (adresse à compléter). Suit les filtres de la page.
- `EUC_DEV703_Distances.js` : origine = adresse exacte de l'élève (Adresse_1 à 4, code postal, ville de l'import Pronote), à défaut responsable en charge puis responsable légal ; destination = lieu de stage, à défaut adresse de l'entreprise (convention, dépôt en ligne `Adresse_officielle`, fiche). Une commune seule n'est jamais utilisée.
- Itinéraire Google en voiture (`Maps.newDirectionFinder`, comme « Mes visites »). Calcul par lots de 50 s via le bouton « Calculer les distances manquantes » (spinner, délai de 2 min, reprise) ; arrêt propre si le quota quotidien Google est atteint.
- Aucune adresse enregistrée ni envoyée à la page : fichier Drive « Eucalyptus PFMP - distances domicile-stage <année>.txt » du compte de déploiement (les propriétés du script, 500 Ko, sont pleines) = empreinte SHA-256 tronquée du couple d'adresses, km, minutes. Une adresse corrigée change l'empreinte (recalcul, ancienne entrée retirée). Aucune écriture Grist.
- Tableaux triables : nombres affichés à la française, tri numérique des valeurs à virgule.
- Parcours réel (@1267, 21/11/2026, 2026-2027) : 300 distances calculées sur 302 conventions en 3 lots (≈ 4 min) ; 2 conventions sans adresse exacte. Médiane 7,8 km / 15 min, moyenne 17,9 km, 47 trajets ≥ 30 min. Valeurs aberrantes à vérifier (siège au lieu du lieu de stage ou adresse mal reconnue) : 769 km (Nice), 475 km ×2 (Chassieu), 191 km (Septèmes-les-Vallons). Premier essai @1266 en échec propre (quota des propriétés du script plein) → stockage Drive.

## Mise à jour du 21 novembre 2026 — DEV702 : apprentis en mixité de bac pro au LP rattachés au CFA RAN

- Décision du DDFPT (21/11/2026) : les apprentis en mixité d'une classe de bac pro du LP dépendent tous du CFA RAN.
- `EUC_DEV579_profil_` : après les colonnes Grist (table Classes : Modalité, Organisme gestionnaire, Organisme donneur d'ordre), les réglages enregistrés et la table de vérité, une classe de bac pro du LP (`EUC_DEV579_bacProLp_` : 2…, 1…, T…, hors BTS, CAP, TSMV, titres pro, CQPM, bachelor, LGT, GRETA) non réglée en classe entière reçoit MIXITE / CFA RAN.
- 1TSMV / 2TSMV = 1BTS MV / 2BTS MV : libellé unifié dans l'Administration des conventions et les statistiques (`EUC_DEV688_classe_`), même profil (mixité, CFA RAN). Les fiches elles-mêmes ne sont pas modifiées.
- Les caches des apprentis (`EUC_DEV577_VERSION_`) et des statistiques (`EUC_DEV698_VERSION_`) sont renouvelés.

## Mise à jour du 21 novembre 2026 — DEV700 : statistiques vérifiées sur les données réelles

- Organisme de formation inscrit comme employeur d'apprentis (AFPI PROVENCE pour 12 CQPM, CFA, CFAI, GRETA, UIMM) : n'est plus compté comme une entreprise (`EUC_DEV698_organisme_`) ; signalé dans le détail des apprentis.
- Apprenti rattaché à l'entreprise d'un stagiaire par SIRET, sinon SIREN (autre établissement, ex. ENEDIS), sinon nom.
- Classe et diplôme des dépôts en ligne repris de la classe de l'élève (`classeId` dans `EUC_DEV688_parcourir_`) : plus de « Autre — 2e année ».
- « Stagiaires et apprentis » et « Classes accueillies ensemble » : au choix sur l'année scolaire ou en même temps (même période de stage, apprenti en contrat pendant au moins un jour de la période).
- Lieux de stage : vue synthétique avec Nice par secteur (centre, nord, ouest, est).
- Déroulement : clic sur chaque chiffre (débuts décalés, prolongations, rattrapages, interruptions, annulations) : élève, classe, période, entreprise, dates, retard, prolongation, n°, motif.
- Section « Données à corriger » : conventions dont la classe ou le diplôme n'est pas reconnu.
- Apprentis : par établissement (LP, LGT), modalité (mixité, classe entière, formation continue) et organisme (CFA RAN, CFAI, GRETA, donneur d'ordre).
- Listes de prospection : colonnes adaptées à chaque liste (plus de colonne « Élèves en stage » à 0 pour les entreprises d'apprentis sans stagiaire).
- DEV701 : deux périodes de même nom (« PFMP n°1 » de Première et de Terminale) restent deux choix distincts dans les filtres (clé nom + date de début officielle, dates affichées), dans l'Administration des conventions et les statistiques.
- DEV701 : élève ou classe d'essai (« TEST PFMP », `Donnee_test`, `Mode_donnee` RECETTE) exclus des statistiques ; classe d'apprentis sans organisme réglé affichée « Organisme à régler pour la classe ».

## Mise à jour du 21 novembre 2026 — DEV699 : période officielle et dates décalées, « Ne pas prévenir l'élève », statistiques détaillées

- `EUC_DEV688_parcourir_` rattache chaque convention et chaque dépôt à la période officielle de sa classe (`EUC_DEV688_periodeOfficielle_` : référence, sinon dates — chevauchement ou départ à moins de 21 jours —, sinon numéro seul, sinon libellé). Le libellé saisi (« PFMP n°1 », « 1 », dates individuelles) ne fait plus disparaître un élève quand on filtre une période. Champs ajoutés : `periodeId`, `periodeDebut`, `periodeFin`, `periodeBrute`, `debut`, `fin`, `decale`.
- Administration des conventions (contrôle des noms, élèves par entreprise) : périodes triées par date, mention « ⚠ dates décalées : jj/mm → jj/mm » (et dans les exports).
- Soumissions à traiter : bouton « Ne pas prévenir l'élève » (`EUC_DEV669_nePasPrevenir`) : ajoute seulement la trace « Élève non prévenu (choix du bureau) », l'alerte et le bandeau disparaissent ; décision, SIRET et suivi inchangés, aucun courriel. « Classer sans suite » reste réservé aux doublons et abandons (décision REJETEE).
- Statistiques : détail de chaque chiffre clé au survol ou au clic (fenêtre défilante) : élèves par niveau et par classe, conventions par filière et niveau, entreprises par filière, communes, apprentis par classe, entreprises stagiaires + apprentis ; tableaux triables ; communes détaillées par code postal (secteurs de Nice 06000 à 06300) ; « Classes accueillies ensemble » avec les noms de classes ; totaux ; filière inconnue affichée « Classe X (diplôme non renseigné) » au lieu de « Autre » ; apprenti sans entreprise jamais compté comme une entreprise sans nom.

## Mise à jour du 20 novembre 2026 — DEV698 : vignette « Statistiques » (page `statistiques-pfmp`)

- Accueil d'administration, partie « Transversal » : vignette « Statistiques ». Page en lecture seule, route `statistiques-pfmp` ajoutée au contrôle de publication.
- `EUC_DEV698_annee({annee})` : une ligne par convention de l'année (y compris interrompues et annulées, et dépôts en ligne), sans nom d'élève ; entreprise identifiée comme dans « Élèves par entreprise » (`EUC_DEV689_ident_`) ; décalage du début et prolongation de la fin par rapport aux dates officielles (convention ou période), type de séquence (initiale, rattrapage, remplacement après rupture), cause de l'interruption déduite du motif (entreprise, élève, santé, autre). Apprentis en contrat de l'année avec leur entreprise. Cache par témoin Grist.
- Page : filtres période, niveau (CAP, bac pro, BTS), filière, classe ; comparaison avec d'autres années ; chiffres clés, entreprises par nombre d'élèves, stagiaires + apprentis, mélange des diplômes, communes, filières, débuts décalés, prolongations, interruptions et suite (nouvelle entreprise, avec prolongation), évolution, listes exportables en Excel (fidèles, nouvelles, à relancer, 3 élèves ou plus, stagiaires et apprentis, apprentis sans stagiaire).
- Limites : les apprentis ne sont connus que pour l'année en cours ; la distance domicile → stage n'est pas encore calculée (lot suivant, à l'adresse exacte).

## Mise à jour du 20 novembre 2026 — DEV697 : colonne « SIRET / NIS » dans « Élèves par entreprise »

- `EUC_DEV689_lieuxStage` renvoie `identifiant` (« SIRET … » ou « NIS … ») : SIRET de la convention, sinon de la fiche entreprise liée ; à défaut NIS de la convention, de la fiche entreprise ou du dépôt en ligne (`NIS_normalise`).
- Une entreprise de Monaco sans SIRET est regroupée par son NIS (clé `M…`) au lieu du nom + commune.
- Page, recherche et exports PDF / Excel : colonne « SIRET / NIS ». Lecture seule, aucune écriture.
- Même NIS à la lettre près = même entreprise (règle DEV668 : TITAN 7112B19343 / 7112Y19343 regroupés).
- Carte de correction d'un dépôt en ligne : champ « SIRET de l'entreprise (ou NIS à Monaco) » (SIRET contrôlé, NIS au format 4 chiffres + lettre + 5 chiffres), motif et historique, sans changer la décision ni prévenir l'élève.

## Mise à jour du 20 novembre 2026 — DEV696 : dépôts en ligne dans la recherche de l'Administration des conventions

- « Rechercher une convention » propose aussi les dépôts en ligne de l'année (n° …-S…, mention « dépôt en ligne ») ; « Ouvrir le dossier » ouvre la carte de correction du dépôt. Chargés après l'affichage (`EUC_DEV694_listeDepots`, même lecture et même dédoublonnage que le contrôle des noms), rechargés au changement d'année ; en cas d'erreur, les conventions restent disponibles.
- Constat : la convention imprimée (`EUC_CONVENTION_donneesImpressionParIdV525`) lit uniquement le dossier de l'administration, jamais la table des dépôts.
- Tests : `tests/run-dev694-tests.js` (+1).

## Mise à jour du 20 novembre 2026 — DEV695 : « Responsable de l’entreprise » et « Tuteur de stage » dans les formulaires élèves

- Des élèves confondaient le responsable et le tuteur de l'entreprise avec leur responsable ou tuteur légal. Les quatre formulaires élèves (QR code, suite du QR, « Déclarer mon entreprise », formulaire ouvert par le code de convention `PFMP.html`) affichent « Responsable de l’entreprise » et « Tuteur de stage », chacun avec une phrase d'aide (« Ce n’est pas ton responsable légal (parent…) » / « Ce n’est pas ton tuteur légal ni un parent »). Case « même personne » et récapitulatif envoyé renommés de même.
- Tests : `tests/run-dev695-tests.js` (2) ; `run-tests.js` et `run-dev649-lieu-stage-recap-tests.js` adaptés aux nouveaux libellés.

## Mise à jour du 20 novembre 2026 — DEV694 : dépôts en ligne corrigeables, « Éditer la fiche » du suivi, bandeau « À faire »

- Constat (lecture seule sur le vert) : 74 dépôts « Déclarer mon entreprise » (n° PFMP-2026-S…) ; un seul importé dans l'Administration des conventions. Les autres restent dans la table d'attente `EUC_MIGRATION_JOTFORM_PFMP` : ceux au SIRET vérifié (ou NIS reconnu) comptent déjà « Convention enregistrée » dans le suivi (règle DEV666, vérifiée sur le tableau 1MELEC), mais l'Administration ne les ouvrait pas. Aucun import n'est donc nécessaire.
- Constat technique : la page « Soumissions reçues » (ancien import JotForm) et le bouton « Valider » de « Soumissions à traiter » appellent l'ancien moteur d'import (`EUC_DEV466_importSelection` → `EUC_DEV298_*`, `EUC_DEV307_*`, `EUC_DEV322_*`…) absent de l'historique Git actuel : erreur avant toute écriture. Non corrigé dans ce lot (JotForm terminé ; « Valider » n'apparaît que pour un établissement fermé à confirmer) — suite à décider.
- `EUC_DEV694_Depots.js` : `EUC_DEV694_vueDepot` (par id ou n°) et `EUC_DEV694_corrigerDepot` : responsable et tuteur (prénom, nom, fonction, téléphone, courriel), motif obligatoire, contrôles des formulaires élèves (lettres, élève refusé comme tuteur, téléphone France / Monaco / international mis en forme, courriel), champ jamais vidé, colonnes `Responsable_*` / `Tuteur_*` créées au besoin, anciennes colonnes et `Raw_JSON` tenus à jour, historique avant / après (`Historique_admin_JSON`). Dépôt classé (rejeté, essai) refusé.
- Administration des conventions : carte « Corriger un dépôt en ligne » (chargement, succès, erreur, délai dépassé ; bouton désactivé avec indicateur) ; ouverte depuis le contrôle des noms, par `?depot=`, `?dossier=` ou un lien `?numero=…-S…`. Statut affiché « Dépôt en ligne » (au lieu de « Soumission validée », qui voulait seulement dire SIRET vérifié).
- Suivi des PFMP (administration seulement) : bouton « Éditer la fiche » par élève, vers la convention (`dossier`) ou le dépôt (`depot`) ; identifiants retirés de la vue des enseignants ; version du moteur 1.0.0-dev.694 (cache recalculé).
- Accueil d'administration : bandeau « À faire » (`EUC_DEV694_aFaire`, même calcul que « Soumissions à traiter ») : demandes d'aide, SIRET à vérifier, NIS de Monaco, établissements fermés, doublons, élèves à prévenir ; recalculé à chaque ouverture, masqué quand il n'y a plus rien à faire ou en cas d'erreur.
- Non vérifié : la convention imprimée d'un dépôt se fonde sur le dossier préparé du générateur, pas sur le dépôt ; une correction de dépôt n'y est pas garantie.
- Tests : `tests/run-dev694-tests.js` (9) ; `run-dev692-tests.js` adapté au nouveau libellé et à l'ouverture du dépôt dans la page.

## Mise à jour du 20 novembre 2026 — DEV693 : téléphones monégasques dans tous les formulaires

- Portables monégasques à 8 chiffres commençant par 4 (+377 4x xx xx xx) ajoutés, en plus des fixes en 9 et des portables en 6 (+377 6 xx xx xx xx).
- Formulaires concernés : QR code et « Déclarer mon entreprise » (`EUC_DEV603_telephone_` et sa copie navigateur `tel()`), ancien formulaire direct (`EUC_PFMP_validerTelephone_` et `phoneResult` : indicatif +33 / +377 / 0033 / 00377 désormais accepté en tête, portables en 4 et 6, mise en forme « +377 … »), validation du bilan de visite et du livret par le tuteur (`EUC_DEV693_telValide_` : France, Monaco ou international ; l'ancienne règle « 9 chiffres au moins » refusait les numéros monégasques à 8 chiffres sans indicatif). Le formulaire « entreprise » (Index) n'impose aucun format : inchangé.
- Tests : `tests/run-dev693-tests.js` (4).

## Mise à jour du 20 novembre 2026 — DEV692 : contrôles étendus aux soumissions, élève refusé comme responsable, exports PDF / Excel

- Signalé : une élève de première (convention en S) inscrite comme responsable et tuteur, absente du contrôle des noms. Cause : les conventions arrivées par JotForm ou « Déclarer mon entreprise » (n° en S, table `EUC_MIGRATION_JOTFORM_PFMP`) sont comptées par le suivi mais n'étaient pas lues par le contrôle (DEV688) ni par le comptage par entreprise (DEV689), qui ne lisaient que les dossiers de l'administration des conventions.
- `EUC_DEV688_parcourir_` lit aussi ces soumissions (non ignorées, de l'année ; validées ou en attente, statut affiché), sans double compte avec un dossier du même élève et du même SIRET ; « Corriger dans les soumissions reçues » ouvre la page des soumissions.
- Formulaires (QR et « Déclarer mon entreprise ») : `EUC_DEV692_pasLEleve_` refuse le responsable ou le tuteur qui porte le prénom et le nom de l'élève (« indique le nom de la personne de l’entreprise, pas le tien ») ; un même nom de famille reste accepté (parent employeur).
- Exports : « Exporter PDF » et « Exporter Excel » dans les deux rubriques, sur la liste filtrée affichée (filtres rappelés en tête) ; jsPDF + AutoTable et SheetJS chargés à la demande ; bouton désactivé avec indicateur pendant l'export.
- Tests : `tests/run-dev692-tests.js` (4).

## Mise à jour du 20 novembre 2026 — DEV691 : saisie verrouillée du responsable et du tuteur (formulaires élèves)

- Constat : des élèves écrivent un numéro de téléphone à la place du nom du responsable ou du tuteur. Le serveur refusait déjà les chiffres dans les noms depuis le 19/10 (DEV602, QR et « Déclarer mon entreprise ») : les conventions erronées sont antérieures ou viennent de l'ancien JotForm (à corriger avec le contrôle DEV688).
- Dès la frappe (`Saisie_Contacts_DEV691.html`, inclus dans le formulaire QR `PFMP_Acces_QR_V116`, sa reprise `PFMP_Continuation_QR_V117` et `Declaration_Entreprise_DEV603`) : nom et prénom n'acceptent que des lettres (accents, espace, apostrophe, trait d'union) ; un chiffre n'est pas écrit et « Ce champ ne contient que des lettres, aucun chiffre. » s'affiche. Téléphone : chiffres et espaces, « + » de l'indicatif en tête ; sinon « Ce champ n’accepte que des chiffres (et le + de l’indicatif international, ex. +377). » ; clavier téléphonique sur mobile.
- Serveur : message « ce champ ne contient que des lettres, aucun chiffre » (DEV602) ; formulaire QR : téléphones du responsable et du tuteur désormais contrôlés et mis en forme comme dans « Déclarer mon entreprise » (France, Monaco, international selon le pays de l'entreprise).
- Obligatoires (déjà exigés par le serveur dans les deux formulaires : civilité, nom, prénom, fonction, téléphone, courriel) : astérisques ajoutés sur tous ces champs.
- Tests : `tests/run-dev691-tests.js` (4) ; `tests/run-dev602-identites-tests.js` : message attendu mis à jour (le refus reste vérifié, cas « @ » ajouté).
- Non vérifié en réel : dépôt d'un formulaire élève (écriture convention).

## Mise à jour du 20 novembre 2026 — DEV689 : élèves par entreprise (lieux de stage)

- Administration des conventions : rubrique « Élèves par entreprise (lieux de stage) » (année sélectionnée) : nombre d'élèves par entreprise, trié du plus grand au plus petit ; filtres niveau, période, classe, minimum d'élèves, recherche (entreprise, commune, SIRET, élève) ; « Voir les élèves » (classe, période, n° de convention). Entreprise reconnue par son SIRET, à défaut par son nom et sa commune ; un lieu de stage distinct du siège est compté à part ; élèves distincts comptés (conventions en plus indiquées). Lecture seule (`EUC_DEV689_lieuxStage`, parcours commun `EUC_DEV688_parcourir_`).
- Contrôle des noms (DEV688) : case « Afficher aussi les conventions sans anomalie » réalignée.
- DEV690 : signalé « filtres vides » : les listes niveau / période / classe / anomalie se remplissent à partir des conventions chargées ; un clic (ou le focus) sur un filtre avant le chargement lance désormais le contrôle ou le comptage, avec message « les filtres se remplissent ensuite ».
- Vérifié en réel (DEV688, lecture seule, @1246) : 208 conventions 2026-2027, 135 avec au moins une alerte (élève inscrit comme responsable ou tuteur, téléphone à la place du nom…).
- Tests : `tests/run-dev688-tests.js` (1 nouveau).

## Mise à jour du 20 novembre 2026 — DEV687 : élèves démissionnaires ; DEV688 : contrôle des noms responsable / tuteur

- DEV687 (`EUC_DEV687_Demission.js`) : dans le suivi des PFMP en mode administration, bouton « Démissionnaire » sous chaque élève (confirmation, motif facultatif) : l'élève est masqué tout de suite (Actif = faux, colonnes `Demission_app`, `Date_demission_app`, `Demission_par`, `Demission_motif` créées si absentes). Bouton « Élèves démissionnaires » de la classe : liste, état (masqué en attente de Pronote / archivé), « Rétablir » tant que non archivé.
- Import Pronote complet (`EUC_IMPORT_PFMP_RichData.gs`) : un démissionnaire encore présent dans l'export reste masqué ; un démissionnaire absent du nouvel export (même année, même source) est archivé : `Statut_scolarite = SORTI`, `Sortie_confirmee`, `Present_dernier_import = faux`. Rien n'est supprimé (`aucuneSuppression`), compteur `demissionnairesArchives`.
- DEV688 (`EUC_DEV688_ControleNoms.js`) : rubrique « Contrôler les noms des responsables et des tuteurs » dans l'administration des conventions (année sélectionnée). Alertes : nom manquant, chiffres (téléphone), courriel, nom trop court, mot générique (papa, maman, moi, xxx…), nom ou prénom de l'élève, même nom de famille que l'élève, nom d'un responsable légal (Pronote), téléphone de l'élève ou d'un responsable légal. Filtres sur place : niveau, période, classe, type d'anomalie, recherche ; option « toutes les conventions ». « Ouvrir pour corriger » ouvre le dossier sur la correction. Lecture seule.
- Tests : `tests/run-dev687-tests.js` (4), `tests/run-dev688-tests.js` (3).
- Non vérifié en réel : marquage d'un vrai élève (écriture élève, à faire par l'administration) ; import Pronote réel.

## Mise à jour du 20 novembre 2026 — DEV686 : élèves sans convention, « Toutes les classes »

- Page « Élèves sans convention » : la liste Classe propose « Toutes les classes » (dès que le niveau et la période comptent plusieurs classes). Affichage : toutes les classes du niveau ayant cette période, un bloc par classe, classes puis élèves par ordre alphabétique ; le choix d'une seule classe reste possible ; l'export PDF suit le même filtre.
- Serveur inchangé : `EUC_DEV371_sansConvention` acceptait déjà une classe et une période vides (toutes les classes du niveau et du type de période) et triait par classe puis par élève.
- Tests : `tests/run-dev686-tests.js` (2).
- En attente (demandés le 19/11, reportés par l'utilisateur) : génération individuelle de convention (symptôme exact à préciser) ; élèves démissionnaires encore dans Pronote (masquage dans le suivi, archivage à l'import suivant).

## Mise à jour du 16 novembre 2026 — DEV684 : codes direction permanents

- Demande : permettre au proviseur et aux adjoints d'affecter eux-mêmes les professeurs en dernier recours, par un code comme les professeurs principaux, mais permanent et révocable (piratage, départ).
- Administration (« Accès professeurs principaux ») : section « Codes direction (permanents) » : nom (et courriel facultatif) → code généré, affiché une seule fois (copie possible) ; liste des codes avec état et bouton « Révoquer » (confirmation, effet immédiat).
- Stockage `EUC_ACCES_PP_PFMP` : Famille = DIRECTION, Classe_id = 0, Periode_id = 0, échéance 31/12/2099, code haché comme les codes PP (`EUC_DEV684_CodeDirection.js`). Non concerné par les campagnes, les révocations de classe ni la liste « Accès de la période ».
- Utilisation : Suivi PFMP (Atrium) → classe et période → « Accès professeur principal » → code. `EUC_DEV448_lookupPp_(code, q)` transforme un code direction en accès à la classe et à la période choisies (famille transmise par la page) ; affectations tracées « DIRECTION:<id>:<nom> » ; envoi du tableau signé « direction de l’établissement ». Un code PP reste limité à sa classe et à sa période.
- Tests : `tests/run-dev684-tests.js` (3), `tests/run-dev448-assignment-tests.js` (1 nouveau).
- Non vérifié en réel : création d'un code direction et déverrouillage (création = écriture en production, à faire par l'administration).

## Mise à jour du 16 novembre 2026 — DEV683 : codes PP valides refusés « Ce code a expiré »

- Constat réel : sur le site des professeurs, le code actif reçu par courriel (1MP3D, PFMP n°1, échéance 18/12/2026) était refusé « Ce code a expiré ».
- Cause : `EUC_DEV448_lookupPp_` (déverrouillage, affectations PP, envoi du tableau DEV678) lisait l'échéance avec `Date.parse()`, alors que Grist renvoie la colonne DateTime `Expiration` en secondes (nombre) → NaN → tout code jugé expiré. Le contrôle de `EUC_DEV441` lisait déjà les secondes (`EUC_DEV463_dateMs_`). Les tests utilisaient une échéance en texte ISO et ne voyaient pas le défaut.
- Correction : `EUC_DEV448_dateMs_` (secondes, millisecondes ou texte), repli sur la fin de période.
- Tests : `tests/run-dev448-assignment-tests.js` (1 nouveau : échéance en secondes acceptée, code réellement expiré refusé).

## Mise à jour du 16 novembre 2026 — DEV682 : campagne de codes PP envoyée deux fois

- Constat réel : un seul clic sur « Confirmer l’envoi » (lot PFMP n°1 de première, 10 classes), mais deux séries de courriels. La liste « Accès de la période » montre pour chaque professeur principal un code « Révoqué » et un code « Actif » : `EUC_DEV444_sendCampaign` a été exécutée deux fois. Seuls les codes du second courriel sont valables.
- Cause : le bouton est bien désactivé dès le clic (pas de second appel par la page) ; l'appel serveur a donc été rejoué hors de la page (navigateur ou `google.script.run` pendant un envoi long) ou lancé depuis un second onglet. La cause exacte ne peut pas être prouvée a posteriori.
- Correction : identifiant d'envoi créé à l'aperçu (`envoiId`) ; le serveur mémorise le résultat 6 h et renvoie « Envoi déjà effectué » sans nouveaux codes ni courriels si le même envoi est rejoué ; une classe dont les codes ont été créés par une campagne il y a moins de 10 minutes est refusée (`EUC_DEV682_recents_`), y compris depuis un autre onglet.
- Tests : `tests/run-dev677-tests.js` (1 nouveau), `tests/run-dev674-tests.js` (assertion du lot mise à jour).

## Mise à jour du 16 novembre 2026 — DEV681 : un compte enseignant n'est jamais administrateur

- Signalement : un professeur connecté arrivait sur la page des professeurs en « mode administration » (affectation directe sans code).
- Cause trouvée dans `EUC_PFMP_contexteAdmin_` (`EUC_PFMP_AdminAuth.gs`) : hors recette, un compte reconnu de `EUC_UTILISATEURS_PFMP` avec un rôle ENSEIGNANT ou LECTURE_SEULE était renvoyé avec `autorise: true`, et `EUC_V156_contexteAdmin_` le traitait comme administrateur (page DEV576, affectations admin, autres écrans utilisant ce contexte).
- Correction : seuls DDFPT, ADMIN_PFMP, BUREAU_ENTREPRISES (et la liste de recette) sont administrateurs ; les autres reçoivent `autorise: false`. `EUC_ADMIN_contexte_` (lecture seule de l'administration) n'est pas modifié.
- Reste à confirmer : le compte du test réel (navigateur Falkon) ; si ce navigateur est connecté à un compte Google administrateur, le mode administration y reste normal.
- Tests : `tests/run-dev681-admin-role-tests.js` (4).

## Mise à jour du 16 novembre 2026 — DEV680 : courriel des codes, accès par Atrium

- Le courriel envoyé aux professeurs principaux indiquait « Rendez-vous sur » le site pfmp, qui n'est qu'un accès de secours (lui aussi sous code) quand Atrium est indisponible. Étape 1 remplacée par « Connectez-vous à Atrium, puis ouvrez l’application « Suivi PFMP » » (`EUC_DEV444_ppMailBody_`). Aucune adresse dans le corps du courriel.
- DEV680c : plus de nom du professeur dans la formule d'appel (« Bonjour M. PRÉNOM NOM, » retiré, essai « Monsieur Nom » abandonné à la demande). Un message saisi ouvre le courriel et porte sa propre formule (« Cher collègue, ») ; sans message : « Bonjour, ». Indication ajoutée sous la case Message.
- Tests : `tests/run-dev676-tests.js` (assertions ajoutées), `tests/run-dev677-tests.js` (début du courriel attendu mis à jour).

## Mise à jour du 16 novembre 2026 — DEV679 : ajout manuel d'un professeur principal refusé par Grist

- Constat réel (page « Accès professeurs principaux », lot PFMP n°1 de première) : « Ajouter » renvoyait « Invalid column "Annee_scolaire" » (400) sur `EUC_CLASSES_PROFESSEURS_PFMP`. Les colonnes `Annee_scolaire` et `Retire_le` ne sont créées que par l'import Pronote professeurs (DEV595), qui n'a pas tourné depuis sur cette table.
- Correction `EUC_DEV675_PpManuel.js` : `EUC_DEV675_champs_` lit les colonnes de la table et n'écrit que celles qui existent (ajout et retrait) ; si la lecture échoue, comportement inchangé. Sans année, un lien actif compte déjà comme professeur principal (moteur DEV595). Aucune colonne n'est créée par l'application.
- Tests : `tests/run-dev675-tests.js` (8, dont 1 nouveau).

## Mise à jour du 16 novembre 2026 — DEV678 : accès professeur principal, envoi du tableau et export PDF

- Demande : avec son code, le professeur principal doit pouvoir envoyer le tableau de suivi aux professeurs qui y figurent (suivi téléphonique, visite) et l'exporter en PDF. Jusqu'ici le bouton « Envoyer le tableau par email » n'existait que côté administration (masqué pour les professeurs).
- Fenêtre « Accès professeur principal » de la page des professeurs (`Suivi_Enseignants_DEV576.html`, site pfmp) : une fois le code accepté, boutons « Exporter PDF » et « Envoyer le tableau aux professeurs ». L'envoi affiche d'abord les destinataires (professeurs du tableau, professeurs principaux, copies institutionnelles paramétrées — mêmes règles que l'envoi administrateur `EUC_V157`) puis demande confirmation.
- Serveur `EUC_DEV678_PpTableau.js` : le code est revérifié et limité à sa classe et à sa période à chaque appel ; tableau relu en direct (affectations juste saisies comprises) ; réponse adressée au professeur principal ; mention « Envoyé par … » ; un envoi au plus toutes les deux minutes par code.
- PDF : « Exporter PDF » existait déjà sur la page (tous professeurs) ; il est repris dans la fenêtre, et les affectations faites par le professeur principal mettent à jour les données de la page, donc le PDF, sans attendre « Actualiser ».
- Tests : `tests/run-dev678-tests.js` (6).

## Mise à jour du 16 novembre 2026 — DEV677 : courriel des codes personnalisé, aperçu et confirmation

- Demande : personnaliser le courriel envoyé à tous les professeurs principaux (petit texte explicatif, signature) et confirmer dans une fenêtre que l'envoi part bien avec ce texte.
- Lot : la zone « Courriel envoyé aux professeurs principaux » remplace les colonnes de signataires par classe : « Message ajouté au courriel » (placé après « Bonjour … », 2000 caractères) et « Signature » (300 caractères ; à défaut, signataires déjà enregistrés pour la classe, sinon « L’équipe PFMP — Lycée Les Eucalyptus »). Texte mémorisé dans ce navigateur seulement.
- « Aperçu et envoi » : `EUC_DEV677_apercu` construit le courriel exact du premier destinataire (code masqué XXXXX) avec le compte réellement expéditeur (`Session.getEffectiveUser`), l'objet et le nombre de destinataires ; la fenêtre « Vérifier le courriel avant l’envoi » propose Annuler / Confirmer. Le lot et le texte envoyés sont ceux de l'aperçu.
- `EUC_DEV444_ppMailBody_` reçoit le message et la signature (`EUC_DEV677_perso_` : texte brut nettoyé, borné).
- Tests : `tests/run-dev677-tests.js` (5) ; assertions de page DEV674/675/676 alignées (colonnes de signataires retirées).

## Mise à jour du 16 novembre 2026 — DEV676 : codes par lot sans signataires obligatoires

- Décision métier (16/11/2026) : le proviseur adjoint et la direction déléguée ne sont plus exigés pour générer les codes des professeurs principaux. Seuls « aucun professeur principal » et « courriel manquant » bloquent le lot.
- Courriel : signature avec les signataires renseignés pour la classe, sinon « L’équipe PFMP — Lycée Les Eucalyptus » (`EUC_DEV676_signature_`) ; réponse au proviseur adjoint seulement si son courriel est connu.
- Page : colonnes de signature masquées par défaut (bouton « Personnaliser la signature (facultatif) »), affichées d'office si une classe du lot en a déjà ; l'enregistrement accepte des lignes incomplètes et ignore les lignes vides.
- Date d'expiration des accès lisible (Grist renvoie des secondes : « 1792187999 » → date).
- Tests : `tests/run-dev676-tests.js` (4).

## Mise à jour du 16 novembre 2026 — DEV675 : professeur principal ajouté dans l'application

- Besoin : classe sans professeur principal (1MELEC2 mal codée au départ dans Pronote) sans refaire l'import.
- Lot de « Accès professeurs principaux » : sous chaque classe, menu « + Ajouter un professeur principal… » alimenté par `EUC_PROFESSEURS_PFMP` (aucun nom retapé ; professeur sans courriel refusé) ; bouton « Retirer » réservé aux liens ajoutés ici. Saisies de signataires non enregistrées conservées au rafraîchissement du lot.
- Donnée : lien `EUC_CLASSES_PROFESSEURS_PFMP` avec `Source_Pronote = MANUEL_PFMP`, année scolaire, actif ; cache `DEV455_PP_<classe>` oublié. Les vues famille déjà construites affichent le changement à leur prochaine reconstruction.
- Pronote prioritaire (décision métier du 16/11/2026) : l'import « Classes » désactive le lien manuel dès qu'il fournit un professeur principal pour la classe (ou le reprend tel quel si c'est le même professeur) ; un import sans professeur principal pour la classe ne l'efface pas.
- Tests : `tests/run-dev675-tests.js` (7, dont l'import simulé).

## Mise à jour du 16 novembre 2026 — DEV674 : codes des professeurs principaux par niveau

- Demande : sur « Accès professeurs principaux », générer en une fois les codes de tous les professeurs principaux d'un même niveau pour une période, au lieu de classe par classe.
- Page : sélecteurs Année, Famille, **Niveau** (Seconde, Première, Terminale ; 1re/2e année BTS ; 1re/2e année CAP), Classe (facultative), Période. Sans classe, la période liste les périodes du niveau (libellé · dates · nombre de classes). « Afficher les accès » liste alors les codes de toutes les classes du niveau.
- Campagne (DEV444 inchangée sur le fond : un code et un courriel individuel par professeur principal, anciens codes révoqués) : avec `periodeCle`, `EUC_DEV444_campaignTargets_` délègue à `EUC_DEV674_cible_` (famille, niveau, classe facultative, clé libellé|début|fin). Classe choisie : lot limité à la classe ; « Tous les niveaux » : toute la famille (ancien comportement). Sans `periodeCle`, l'ancien lot par classe de référence reste disponible.
- Niveau déduit du nom de la classe (même règle que les pages famille) : `EUC_DEV674_niveau_` ; le catalogue admin porte `niveau` et la clé `cle` de chaque période.
- Sûreté : le lot envoyé est celui affiché (mémorisé à la préparation) ; tout changement de filtre efface le lot préparé. Boutons asynchrones : désactivés, indicateur tournant, délai de 5 min 30, état rétabli.
- Signataires : bouton « Recopier la première ligne remplie sur les autres classes » (champs vides seulement, rien n'est enregistré avant « Enregistrer les signataires »).
- Tests : `tests/run-dev674-tests.js` (6). Aucun code réellement généré ni courriel envoyé lors de la vérification.

## Mise à jour du 13 novembre 2026 — DEV673 : SIRET valable refusé chez l'élève (annuaire indisponible lu comme « introuvable »)

- Cas : PFMP-2026-S0023 (GARAGE DE LA COLLE, SIRET 10375242400012, établissement actif créé le 13/04/2026). L'élève a fini en demande d'aide ; le même SIRET a été vérifié sans difficulté au bureau. L'annuaire le trouve aujourd'hui.
- Cause : l'annuaire officiel (Recherche d'entreprises) refuse `UrlFetchApp` (502, cf. `API_RECHERCHE_ENTREPRISES.md`) ; il est lu par le navigateur de l'élève, avec un délai de 8 s, sans contrôle du statut HTTP : une réponse 429 (limite 7 requêtes/s par adresse IP, partagée par tout le réseau du lycée) ou 5xx était lue comme « Aucune entreprise trouvée pour ce SIRET ». Rien n'enregistrait la cause. La demande d'aide ne revérifiait pas le SIRET (seul le NIS de Monaco l'était, DEV668).
- Formulaire en ligne : `annuaire()` contrôle le statut, deux nouveaux essais espacés (Retry-After respecté, 5 s max), délai 15 s ; message « Ce n'est pas ton SIRET : réessaie dans une minute ». À l'envoi d'une demande d'aide France avec 14 chiffres, le SIRET est vérifié à nouveau (base, puis annuaire lu par le navigateur) : reconnu, en activité, nom et adresse connus → ligne VERIFIE/VERT/A_VALIDER, accusé ordinaire, pas de passage au bureau (`EUC_DEV673_SiretAide.js`). Sinon : bureau G205 comme avant, cause de l'échec ajoutée aux alertes. Fermé ou non diffusible : jamais reconnu automatiquement.
- Soumissions à traiter : même contrôle du statut HTTP ; date de dépôt lisible (Grist renvoie des secondes : « déposé le 1794557601 »).
- Tests : 2 nouveaux tests DEV603 ; test DEV668 aligné (accusé ordinaire si NIS ou SIRET reconnu).
- Non vérifié en réel : aucun dépôt réel ; le comportement face à une vraie erreur 429 de l'annuaire est simulé.

## Mise à jour du 13 novembre 2026 — DEV672 : lien « Vérifier l'entreprise et corriger la saisie » dans le courriel de l'équipe

- Le courriel de l'équipe (jamais celui de l'élève) porte un bouton vers la page d'administration ouverte sur ce dépôt (`EUC_DEV672_LienCorrection.js`, adresse d'administration reprise de `EUC_DEV459_ADMIN_URL_`) :
  - formulaire en ligne → « Soumissions à traiter » `?numero=…` : seule cette soumission est affichée (bouton « Voir toutes les soumissions à traiter »), avec SIRET/NIS/base comme avant et un nouveau bloc « Corriger ce que l'élève a saisi » (entreprise, responsable, tuteur, lieu du stage) déplié ; `EUC_DEV672_corrigerSaisie` n'écrit que ces colonnes, seulement les valeurs modifiées, contrôle les courriels et trace la correction dans les alertes ;
  - page du QR code → « Administration des conventions » `?numero=…` : le dossier s'ouvre seul et la page descend au bloc de correction historisé existant ; dossier introuvable → recherche préremplie.
- Pages réservées à l'administration (rôles DDFPT, ADMIN_PFMP, BUREAU_ENTREPRISES) : « Administration des conventions » n'exigeait qu'un compte reconnu (un ENSEIGNANT inscrit dans `EUC_UTILISATEURS_PFMP` passait) ; sa garde `EUC_ADMIN_WORKFLOW_ctxV144_` exige désormais les mêmes rôles que « Soumissions à traiter ».
- Tests : `tests/run-dev672-tests.js` (6).
- Non vérifié en réel : aucune correction réelle enregistrée ; ouverture des deux pages par le lien à contrôler sur le vert.

## Mise à jour du 12 novembre 2026 — DEV671 : courriel de l'équipe envoyé en arrière-plan

- Constat : la fabrication du tableau de la classe prend plusieurs secondes ; elle se faisait pendant le dépôt, avant l'accusé de l'élève, qui attendait d'autant.
- Désormais (formulaire en ligne et page du QR code) : l'élève et sa famille reçoivent leur accusé tout de suite, sans tableau ; le courriel de l'équipe (BFE, administration, professeur principal) est mis en file (`EUC_DEV671_EquipeDifferee.js`, propriétés de script) et part une à deux minutes plus tard, tableau joint, par un déclencheur ponctuel `EUC_DEV671_traiterFile` (un seul déclencheur pour plusieurs dépôts, retiré après passage).
- Secours : déclencheur impossible, verrou indisponible ou données > 8,5 Ko → courriel de l'équipe envoyé immédiatement, comme avant. Panne du courriel : trois essais puis abandon journalisé. Déclencheur perdu : replanifié au dépôt suivant après 15 minutes. Un courriel est retiré de la file avant l'envoi (jamais deux fois).
- Tests : `tests/run-dev671-tests.js` (5) ; tests DEV663 alignés (tableau non construit pendant le dépôt, secours avec tableau, ordre élève puis équipe).
- Non vérifié en réel : aucun dépôt réel effectué ; premier dépôt à surveiller (courriel de l'équipe 1 à 2 minutes après l'accusé de l'élève).

## Mise à jour du 12 novembre 2026 — DEV670 : tableau de la classe joint aux dépôts réparé

- **Constat** : depuis DEV663, aucun tableau n'était joint aux courriels de l'équipe (BFE, professeur principal, administration). L'erreur réelle était « Cannot read properties of null (reading 'setSpacingBefore') » : dans Google Docs, `Paragraph.setText` ne renvoie rien, et la simulation des tests renvoyait le paragraphe.
- **Correction** : le code et la simulation des tests sont alignés sur l'API réelle. Le test échoue sur l'ancien code.
- **Diagnostic** :
  - le courriel de l'équipe indique la cause quand le tableau manque ;
  - nouvelle page d'administration `?page=tableau-classe-pfmp&classe=<nom ou id>&periode=<id, rang ou libellé>`, qui produit le PDF à la demande ou affiche l'erreur avec la pile d'appels.
- **Vérifié sur le vert (@1224)** : la page produit le tableau de 2BTS MV — Stage n°1 et propose « Télécharger le PDF ». Le contenu du PDF n'a pas été ouvert. Le prochain dépôt réel doit arriver avec la pièce jointe.

## Mise à jour du 12 novembre 2026 — DEV669 : courriel « Problème résolu » à l'élève

- **Constat** : depuis DEV666, une demande d'aide résolue dans « Soumissions à traiter » (SIRET vérifié ou NIS enregistré) passe dans le suivi sans courriel. Seule l'ancienne validation par import (`EUC_DEV603_apresValidation_`) prévenait l'élève.
- **`EUC_DEV669_Resolution.js`** : quand le bureau identifie l'entreprise d'une demande d'aide (« élève envoyé au bureau G205 »), l'élève reçoit « Problème résolu : ta convention de stage est enregistrée — n° … ». Le courriel donne l'entreprise, l'adresse, le SIRET ou NIS, la période et le même numéro, et dit qu'il n'y a plus besoin de passer au G205.
  - L'envoi est automatique au moment de la correction.
  - Pour les demandes résolues avant DEV669 : filtre « Élèves à prévenir », bouton par élève et « Prévenir les N élèves », chacun avec une confirmation qui liste les élèves.
  - Il n'y a jamais deux envois : la trace « Élève prévenu par courriel » est gardée dans les alertes de la soumission.
- **Convention imprimée** : l'impression utilise uniquement le modèle **PDF** maître (Paramètres de la convention › « Modèle PDF maître — impression »). Le modèle Word ne sert plus qu'à la réédition Word historique, avec les anciens liens.
- Tests : 1262, dont 4 tests DEV669.
- Parcours réels : aucun courriel envoyé par Claude. L'envoi aux élèves déjà résolus est laissé au bureau, par bouton.

## Mise à jour du 12 novembre 2026 — DEV668 : NIS de Monaco reconnu à la lettre près

- **Décision du bureau** : le NIS sert à prouver que l'entreprise existe. Deux NIS qui ne diffèrent que par la lettre (mêmes 4 + 5 chiffres) désignent la même entreprise. Exemple TITAN : 7112Y19343 au registre RCI, 7112B19343 à l'IMSEE.
- **`EUC_DEV668_NisEquivalent.js`** :
  - la clé de comparaison retient les 9 chiffres ;
  - recherche dans notre base à la lettre près ;
  - sinon, recherche au registre de Monaco : le NIS saisi puis les 25 autres lettres, en appels parallèles (`UrlFetchApp.fetchAll`), avec la fiche relue qui doit porter les mêmes chiffres ;
  - résultat gardé 24 h (1 h s'il est négatif) ;
  - l'IMSEE refuse les appels automatiques (403) et n'est pas interrogée.
- **Page du QR code** : le NIS est reconnu à la lettre près dans la base. Absent de la base mais trouvé au registre, l'entreprise est retrouvée avec les coordonnées du registre, puis créée dans la base à l'enregistrement.
- **Formulaire en ligne** : une demande d'aide Monaco dont le NIS est reconnu devient une entreprise identifiée : SIRET_statut NIS_MONACO, niveau VERT, accusé ordinaire, plus de passage au bureau G205. Un NIS inconnu reste une demande d'aide, comme avant.
- **Soumissions à traiter** :
  - le NIS enregistré par le bureau est contrôlé (base ou registre) et le résultat est affiché, sans bloquer ;
  - une entreprise n'est jamais ajoutée deux fois à la base pour une simple différence de lettre.
- Tests : 1258, dont 5 tests DEV668 et 1 test DEV603 (parcours de la demande d'aide avec un NIS reconnu).

## Mise à jour du 12 novembre 2026 — DEV667 : registre de Monaco (RCI), Monaco au SIRET français, numéro interne, carte

- **Registre de Monaco (RCI, teleservice.gouv.mc/rci)**, dans `EUC_DEV667_RciMonaco.js`.
  - La recherche par nom est publique et sans compte (`recherche/page?value=…&page=1&size=10`, JSON). Elle donne le numéro RCI, le nom, l'état et la forme juridique ; les entreprises actives viennent d'abord.
  - La fiche gratuite (`extrait/<RCI>`, HTML lu en français ou en anglais) donne l'enseigne, l'adresse, le code postal, la ville et le NIS.
  - Résultats gardés en cache : 6 h pour une recherche, 24 h pour une fiche. Aucune donnée d'élève n'est transmise.
  - Le NIS du RCI est « à titre d'information » ; seule l'IMSEE fait foi. Pour TITAN ENGINEERING MONACO, le RCI donne 7112Y19343 et l'IMSEE (monentreprise.gouv.mc) 7112B19343. La base garde 7112B19343 en attendant la décision du bureau.
- **Formulaire en ligne et page du QR code** (synchronisés) :
  - la recherche Monaco par nom propose aussi les entreprises de la base situées à Monaco et immatriculées en France, avec leur SIRET (cas SAM SACOM CONTI) ; un clic repart sur la vérification du SIRET, sans demande d'aide ;
  - absente de la base : recherche au RCI, puis la fiche préremplit nom, adresse et NIS (QR : saisie manuelle Monaco préremplie) ;
  - absente des deux : bureau G205, comme avant.
- **Soumissions à traiter** :
  - « Chercher au registre de Monaco (RCI) » reprend la fiche ;
  - « Pas de NIS : numéro interne » attribue le numéro interne suivant (EUC-MC-0001…), réservé au bureau.
- **Carte** :
  - une coordonnée vide lue comme 0 plaçait l'entreprise au point 0,0, dans le golfe de Guinée (cas Renault Retail Group, Nice-Riquier) ;
  - `EUC_DEV667_coordOk_` n'accepte que la France métropolitaine (Corse comprise) et Monaco, pour le book, sa carte, la carte du suivi et les ordres de mission ;
  - un point enregistré hors zone repasse « à regéocoder » dans la page Géocodage, et un résultat BAN hors zone est refusé.
- **Tests** :
  - 1252 au total, dont 6 tests DEV667 (`run-dev667-tests.js`) ;
  - le test DEV646 des champs publics de la recherche Monaco inclut désormais `siret`.
- **Parcours réels non exécutés** :
  - appel du RCI depuis les serveurs Google : à vérifier en usage, avec un message de repli « registre indisponible → bureau G205 » ;
  - dépôt d'un élève ;
  - regéocodage.

## Mise à jour du 12 novembre 2026 — DEV666 : n'afficher que les soumissions à traiter ; entreprise déjà connue proposée ; numéro ajouté au siège

- **Seulement ce qui est à traiter** : un dépôt compte dans le suivi (« Convention enregistrée ») dès que son SIRET est vérifié ou son NIS validé. C'est la même règle que `EUC_SUIVI2_modele_`, reprise dans `EUC_DEV666_dansSuivi_`. Ces dépôts ne sont plus listés par défaut ; on les retrouve sous le filtre « Déjà dans le suivi (rien à faire) ». Restent à traiter : les demandes d'aide, un SIRET non vérifié, un NIS manquant, un établissement fermé, un doublon (y compris le doublon d'un dépôt déjà enregistré).
- **Entreprise déjà connue** : pour une entreprise à identifier, la base des entreprises (France avec SIRET, Monaco avec NIS) et les dépôts déjà vérifiés sont cherchés par nom. Un clic reprend le SIRET (vérifié aussitôt) ou le NIS. Exemple : SACOME Conti ↔ SAM SACOM CONTI au SIRET français. Une recherche manuelle « Chercher dans la base des entreprises » s'ajoute.
- **Monaco** : un NIS enregistré par le bureau ajoute aussi l'entreprise à la base. La soumission passe alors dans le suivi : plus rien à valider. « Valider : créer la convention » reste proposé seulement pour une soumission à traiter déjà identifiée (par exemple un établissement fermé).
- **Adresse** : quand le lieu de stage est la même voie que le siège avec un numéro que le siège n'a pas (cas SARATHO, « 62 Avenue des Baume Hes » pour « AVENUE DES BAUMETTES »), le suivi affiche l'adresse du siège numérotée (« 62 AVENUE DES BAUMETTES, 06270 VILLENEUVE-LOUBET ») sans alerte « Lieu du stage ». Mes visites, les ordres de mission et la carte font de même. Le calcul a lieu à l'affichage, donc il s'applique aussi aux dépôts déjà enregistrés ; aucune donnée n'est réécrite. Version du modèle du suivi : dev.666.
- Tests : 1246, avec 3 nouveaux tests DEV666 dans `run-dev665-soumissions-tests.js` et 1 dans `run-dev649-lieu-stage-recap-tests.js`. Le test de version du suivi accepte toute version ≥ dev.662.
- Parcours métier réels : non exécutés (écritures d'élève ou de convention interdites sans autorisation).

## Mise à jour du 11 novembre 2026 — DEV665 : « Soumissions à traiter (bureau G205) »

- Décision de l'utilisateur (11/11) : un panneau pour traiter toutes les soumissions du formulaire en ligne (France ou Monaco, vérifiées ou demandes d'aide), corriger à la main le SIRET ou le NIS, valider, écarter les doublons ; liens « Soumissions reçues » et « Entreprises de Monaco » déplacés dans le bloc Entreprises (paramétrage).
- Page `soumissions-a-traiter-pfmp` (`EUC_DEV665_DemandesAide.js`, `Soumissions_A_Traiter_DEV665.html`), lien dans le bloc Entreprises de l'administration.
- France : SIRET corrigé → vérifié (base Grist ou annuaire officiel relu côté navigateur) → coordonnées officielles dans la ligne d'attente, statut VERIFIE.
- Monaco : NIS contrôlé (4 chiffres, 1 lettre, 5 chiffres, ou EUC-MC-0001), nom, adresse ; recherche par nom dans la base Monaco ; colonnes NIS de la table d'attente créées au besoin.
- Valider : `EUC_DEV466_importSelection` sur la seule ligne (même import que « 3. Valider la sélection »), étendu aux lignes NIS prêtes (`EUC_DEV665_nisPret_`, `EUC_DEV665_champsMonaco_` : Entreprise_nis, jamais de faux SIRET ; conflit si une autre entreprise est déjà enregistrée). Numéro du dépôt conservé et élève prévenu (`EUC_DEV603_apresValidation_`, existant). Entreprise de Monaco ajoutée à la base (`EUC_DEV646_creerMonaco`) si son NIS n'y est pas.
- Sans suite : Decision REJETEE + motif dans Alertes ; aucune suppression.
- « Entreprises de Monaco » reconnaît aussi un code postal 980xx écrit dans l'adresse (MES « 98000 MOACO »).
- Correction d'un constat de DEV664 : `EUC_DEV330_markMonaco` existe dans le socle complet du paquet (commit de récupération `18addabe`), pas dans les sources suivies.

## Mise à jour du 11 novembre 2026 — DEV664 : plus de doublon de demande d'aide

- Constat (Joan DUVAL, S0017 puis S0018) : la demande d'aide (« Mon SIRET ne fonctionne pas », Monaco, étranger) créait une nouvelle ligne et un nouveau numéro à chaque envoi, sans aucun contrôle ; seule la déclaration complète évitait les doublons.
- Désormais, mêmes règles pour les deux parcours (`EUC_DEV603_conventionPeriode_`, `EUC_DEV603_enAttente_`) : convention déjà enregistrée pour la période → refus avec son numéro et renvoi au G205 ; dépôt encore en attente pour la période → mis à jour sous le même numéro, l'élève voit « Tu avais déjà envoyé… mise à jour, inutile de la renvoyer ».
- Les doublons déjà présents (S0017/S0018) restent dans « Soumissions reçues » : rien n'est supprimé.

## Mise à jour du 11 novembre 2026 — DEV663 : copie des dépôts pour l'équipe avec le tableau de la classe

- Décision de l'utilisateur (11/11) : à chaque dépôt, deux envois séparés : l'élève et ses parents d'un côté (accusé seul), l'équipe de l'autre (BFE, administration cochée « Dépôts et numéros de convention », professeur principal), avec le tableau à jour de la classe et de la période en PDF.
- Page du QR code (`EUC_NOTIF_envoisSeparesV663_`) : auparavant un seul courriel élève + parents + équipe en copie ; désormais famille (à l'élève, parents en copie, réponse à l'équipe) puis équipe (« [Dépôt] » ou « [À traiter au bureau G205] »). `Destinataires_courriel` enregistre `{famille, equipe}`.
- Formulaire en ligne : l'envoi de l'élève reste inchangé (élève seul, comme avant) ; la copie de l'équipe est rédigée pour elle (« Copie pour l'équipe… », « À FAIRE PAR L'ÉLÈVE : passer au bureau G205 ») et porte le tableau.
- Tableau (`EUC_DEV663_TableauDepot.js`) : construit depuis la vue du suivi (modèle recalculé si Grist a changé, dépôt compris) ; élève, statut, édition, entreprise, adresse et lieu de stage, tuteur, suivi ; élève du dépôt surligné. Si le tableau échoue, la copie part sans pièce jointe avec une mention, le dépôt n'échoue jamais. Le tableau n'est jamais envoyé à la famille.
- Coût : un recalcul du modèle du suivi par dépôt (le suivi ouvert ensuite profite du cache).
- DEV663b (retour utilisateur, modèle = export PDF du suivi) : A4 paysage par document Google temporaire (mis à la corbeille après export, comme `EUC_DEV368_pdf`), colonnes de l'export (élève, convention/statut, entreprise, adresse, coordonnées entreprise, coordonnées tuteur, professeur principal, suivi téléphonique, professeur visiteur), une ligne par élève, plusieurs pages si besoin. L'élève du dépôt figure toujours, avec l'entreprise déclarée, même quand la demande n'est pas encore validée (« Demande reçue — à valider au bureau G205 »).

## Mise à jour du 11 novembre 2026 — DEV662 : lieu de stage recopié du siège masqué à l'affichage

- DEV659 ne vidait le lieu recopié du siège qu'aux nouveaux dépôts : les dossiers déjà enregistrés (ex. S0014, 33 rue Barberis) gardaient l'alerte « Lieu du stage » dans le suivi.
- `EUC_DEV649_lieuTexte_` (ordres de mission, Mes visites, carte, récapitulatif QR, familles) et `EUC_SUIVI2_lieu_` (suivi, dossiers et table d'attente) comparent le lieu au siège : identique → non affiché ; précision de numéro ou vrai autre lieu → affiché. Aucune donnée Grist modifiée.
- Version du modèle du suivi : dev.662.

## Mise à jour du 11 novembre 2026 — DEV660 : conventions déjà éditées

- Source : `Drive_pdf_date`, posé sur chaque convention à chaque PDF généré (archivage Drive automatique, DEV525). Aucun compteur : seule la date de la dernière édition est affichée.
- Suivi des PFMP par classe : sous le statut de chaque élève, « 🖨 Convention éditée le … » ou « Convention pas encore éditée » (convention valable sans PDF). Conventions annulées, interrompues ou supprimées ignorées.
- Administration des conventions : case « PDF de la convention » (éditée le … / pas encore éditée), mention dans la recherche ; « Rééditer / imprimer le PDF » demande confirmation si déjà éditée.
- Générateur, relance d'une classe : le PDF de la classe ne contient plus que les conventions pas encore éditées ; lien séparé « Rééditer toute la classe » (confirmation). Chaque élève déjà édité est signalé avec sa date.
- Limite : une convention imprimée sans archivage Drive réussi (ou avant DEV525) apparaît « pas encore éditée ».
- Correctif du 11/11 : version du modèle du suivi portée à dev.660 (le cache par version servait l'ancien calcul sans dates d'édition) ; pastille « 🖨 Éditée le … » / « Non éditée » sur chaque élève scolaire ; compteurs « Conventions éditées » et « Conventions non éditées » (noms au clic) ; lien « ← Administration PFMP » du bandeau lisible (fond blanc, texte vert).
- L'administration des conventions ne liste que les dossiers enregistrés : la liste comparative éditées / non éditées est dans le suivi par classe.
- DEV661 (convention perdue) : dans le suivi, en administration seulement, lien « 📄 PDF Drive » (avec le rang « convention 3/24 du PDF de la classe », nouvelle colonne `Drive_pdf_rang` posée à l'archivage, schéma V660) et « 🖨 Réimprimer sa convention » (page d'impression de la seule convention, même numéro et même QR, confirmation si déjà éditée). Générateur : bouton « 📁 Dossier Drive des conventions » (`EUC_PDF_dossierDriveV660`). Modèle du suivi dev.661.

## Mise à jour du 11 novembre 2026 — DEV659 : lieu de stage recopié du siège

- Constat (courriels [Dépôt] S0014, S0016) : aucun bug de saisie, le bloc « lieu du stage » est facultatif et vide ; des élèves y recopiaient le siège et le courriel annonçait toujours « lieu différent du siège ».
- Comparaison lieu / siège côté serveur (`EUC_DEV659_comparerLieu_`, QR et formulaire en ligne, y compris la demande d'aide) : même voie et même ville → lieu ignoré, visites au siège ; même voie avec un numéro absent du siège → gardé comme « Adresse précise du stage », sans alerte ; autre voie, ville ou numéro → alerte inchangée. Majuscules, accents, type de voie, code postal et ville recopiés ignorés, faute de frappe légère tolérée.
- Libellé des deux formulaires : « Tu travailles ailleurs qu’au siège (chantier, autre atelier…) ? Sinon, ne remplis rien. » Les déclarations déjà reçues ne sont pas modifiées.

## Mise à jour du 10 novembre 2026 — DEV658 : impression de la page « Import des apprentis Yparéo »

- Bouton « Imprimer / PDF » (`window.print()` depuis la page : le Ctrl+P du navigateur n'imprime qu'une partie de l'iframe Apps Script). Style `@media print` dans `Import_Ypareo_DEV566.html` : boutons, choix de fichiers, lien de retour et bandeau LIVE/DRY_RUN masqués ; année scolaire en haut ; couples groupe Yparéo + classe jamais coupés ; en-tête du tableau répété à chaque page ; colonnes de largeur fixe pour que la colonne « Contrôle » reste visible. Aucune logique d'import modifiée. Rendu validé par l'utilisateur.

## Mise à jour du 10 novembre 2026 — DEV657 : texte définitif du rappel de l'accusé de dépôt

- Rappel validé par l'utilisateur (QR et formulaire en ligne) : signatures de l'élève et, s'il est mineur, de ses représentants légaux, de l'**enseignant référent** (en gras dans le courriel HTML), du tuteur et du représentant de l'entreprise, puis dépôt au secrétariat de Madame la Proviseure adjointe ; convention valable seulement après la signature du Proviseur.

## Mise à jour du 10 novembre 2026 — DEV655 : parcours différencié, deux conventions distinctes

- Décision métier (utilisateur, 10/11/2026) : deux conventions dès le départ. La dernière PFMP de Terminale garde ses dates officielles (la prolongation jusqu'à la fin du PDIF est supprimée) ; un élève « PDIF en entreprise » reçoit une seconde convention sur la période PDIF, avec son propre QR code, éventuellement dans une autre entreprise (réorientation).
- Changement d'avis en cours d'année : la convention PDIF se génère plus tard (période PDIF choisie directement dans le générateur, en classe ou pour un élève, avec dates individuelles ou début retardé) ou s'annule avant démarrage dans « Administration des conventions » (pas de rupture). Le générateur n'annule jamais rien seul : il signale l'élève revenu au lycée qui a déjà une convention PDIF.
- Choix de fin de Terminale : source unique `EUC_PARCOURS_DIFFERENCIE_PFMP.Mode_fin_terminale` (lue par le suivi). Le générateur pré-remplit les choix depuis cette table et y enregistre ceux qu'il utilise ; une convention individuelle sur la période PDIF vaut choix « entreprise ».
- Page « Fin de Terminale » (`parcours-differencie-pfmp`) : elle était inutilisable (liste de classes vide, fonctions serveur DEV285B absentes du dépôt). Rétablie par `EUC_DEV655_FinTerminale.js` (classes de Terminale depuis les promotions d'élèves, chargement et enregistrement des choix sans écriture inutile).
- Conventions déjà éditées avec l'ancienne prolongation : non modifiées automatiquement.
- Limite connue : le lot PDF reste limité à 40 conventions (classe + conventions PDIF du même lot).
- Tests : 5 DEV655 ; suite complète 1226 tests réussis.

## Mise à jour du 10 novembre 2026 — DEV656 : accusé de dépôt de la convention (QR et formulaire en ligne)

- Même accusé pour la page du QR code et le formulaire en ligne : « Déclaration reçue. », numéro d'enregistrement, récapitulatif complet, puis rappel des signatures (élève et, s'il est mineur, représentants légaux ; enseignant référent ; tuteur ; représentant de l'entreprise ; dépôt au bureau G205 ; convention valable seulement après la signature du Proviseur). L'annonce « le bureau va la vérifier ; un courriel confirmera la validation » est supprimée.
- Page du QR code : le récapitulatif n'utilise plus le paramètre « Corps du courriel » (NOTIF_CORPS) comme introduction ; l'objet et la signature paramétrés restent utilisés.
- Tests : 13 DEV649 (dont le nouveau test DEV656), suite complète 1221 tests réussis.

## Mise à jour du 10 novembre 2026 — DEV654 : téléphone des contacts (formulaire en ligne), lien « Mes visites » dans Ordres de mission

- Formulaire « Enregistrer ma PFMP » : le téléphone du responsable / tuteur d'une entreprise française n'acceptait qu'un numéro français ; les élèves inventaient un numéro pour un contact monégasque. Désormais accepté aussi : +377 (fixe 9XXXXXXX, mobile 6XXXXXXXX), 8 chiffres commençant par 9 (Monaco), international +XX (hors +33 mal formé). Même règle côté page (`tel`) et serveur (`EUC_DEV603_telephone_`). La page du QR code ne bloquait pas.
- Page Ordres de mission : badge « Mes visites ↗ » par groupe (lien personnel du professeur).

## Mise à jour du 10 novembre 2026 — DEV652 : « Mes visites », lieu de visite ajusté par le professeur visiteur (lot 1)

- Constat : le PP affecte, le professeur visiteur visite ; l'ordre de mission (page 1, signée par le Proviseur) est prévisionnel ; le lieu réel (chantier Mélec, pige d'un auto-entrepreneur dans un autre garage) n'est connu qu'à l'appel du tuteur, parfois deux jours avant.
- `EUC_DEV652_MesVisites.js` + `Mes_Visites_DEV652.html`, route `mes-visites-pfmp` : lien personnel signé (HMAC, secret DEV598 ; année, famille, classe, période, professeur). Le professeur voit ses élèves de la période ; « Je vais le voir ailleurs » écrit `Lieu_stage_*` de la convention active + `Lieu_stage_modifie_par` / `_le` + `Historique_admin_JSON` (LIEU_VISITE_PROFESSEUR / LIEU_VISITE_RETOUR_SIEGE). Effet immédiat (décision : pas de validation préalable, visible dans le suivi « modifié par … »).
- « Télécharger ma page 2 » : récapitulatif des visites (même mise en page `EUC_DEV438_appendVisitRecap_`) avec les adresses à jour ; la page 1 n'est pas régénérée.
- Lien ajouté sur la page 2 des ordres de mission générés et dans le courriel d'envoi (sans modifier les modèles de courriel enregistrés).
- Lot 2 (DEV653, `EUC_DEV653_Tournee.js`) : « J'y suis allé » par élève → table `EUC_VISITES_PFMP` (date, départ D / EK / n° de la visite précédente, heures, transport, km calculés, km déclarés, motif). Km = itinéraire voiture Google (`Maps.newDirectionFinder`, cache 6 h) du départ vers le lieu de visite (lieu de stage sinon siège) ; EK = paramètre ADRESSE de la convention ; D = adresse du domicile gardée sur l'appareil du professeur (localStorage), envoyée pour le calcul seulement, jamais écrite. Km modifiables, écart affiché « calc. N » sur la page 2. Visio, bus, tram, train, à pied : 0 km. Retrait = ligne vidée (pas de suppression).
- Page 2 de « Mes visites » pré-remplie (date, départ, heures, km, transport) + total des km déclarés. La page 2 des ordres de mission générés par l'administration reste vierge.
- Non couvert, à décider : trajet retour (dernière visite → domicile/lycée), absent du formulaire papier.

## Mise à jour du 9 novembre 2026 — DEV651 : API RNE de l'INPI pour les entreprises non diffusibles

- `EUC_DEV651_InpiRne.js` : connexion `registre-national-entreprises.inpi.fr/api/sso/login` (jeton en cache 30 min, renouvelé une fois sur 401/403), lecture `/api/companies/<SIREN>`, choix de l'établissement du SIRET (sinon adresse de l'entreprise), nom = dénomination ou NOM Prénoms de l'entrepreneur.
- Branché dans `EUC_ENT_traiterReponseApiNavigateur` (commun à la page QR et au formulaire en ligne) : SIRET non diffusible → fiche INPI complète (nom, voie, code postal, commune) → entreprise traitée comme vérifiée (`sourceIdentite` INPI_RNE). Sinon (non activé, pas d'identifiants, erreur, fiche incomplète) : saisie par l'élève (DEV649/650).
- Page d'administration `acces-inpi-pfmp` (« Accès INPI », DDFPT/ADMIN_PFMP pour écrire) : identifiants enregistrés dans `INPI_RNE_IDENTIFIANT` / `INPI_RNE_MOT_DE_PASSE` (l'éditeur Apps Script n'affiche que 50 propriétés), essai sur un SIRET sans écriture, activation `INPI_RNE_ACTIF` = OUI par l'utilisateur.
- Compte data.inpi.fr créé par l'utilisateur, accès API « Informations des entreprises » accordé le 9 novembre 2026.
- Fiches `EUC_ENTREPRISES` encore masquées « [NON-DIFFUSIBLE] » (import d'avant DEV648) : ignorées par la recherche SIRET (`EUC_ENT_identiteEntrepriseComplete_` → data.gouv puis INPI) et par le suivi (`EUC_SUIVI2_premier_` saute toute valeur masquée). Section 4 de la page « Accès INPI » : liste et « Corriger depuis l'INPI » (champs masqués ou vides seulement, clic de l'administrateur).

## Mise à jour du 8 novembre 2026 — DEV650 : entreprise non diffusible, vérification sur l'INPI

- Ordre de vérification d'un SIRET : annuaire data.gouv (Recherche d'entreprises, données INSEE) d'abord. S'il répond « non diffusible » (nom et adresse masqués), le registre national des entreprises de l'INPI (data.inpi.fr) publie ces informations, sans compte.
- Ordre complet : 1) base de l'application (`EUC_ENTREPRISES`, fiche complète saisie par le bureau : utilisée telle quelle, verrouillée, même si l'entreprise est non diffusible) ; 2) annuaire data.gouv ; 3) non diffusible → lien INPI, saisie par l'élève, contrôle par le bureau.
- data.inpi.fr est protégé contre les robots (Cloudflare, captcha) : pas d'interrogation automatique. `EUC_DEV649_lienInpi_` (et `EUC_DEV650_lienInpi` dans les deux pages) construit le lien de la recherche avancée par SIRET (actifs et radiés, personnes morales et physiques), identique à celle du bureau ; SIREN seul → `data.inpi.fr/entreprises/<SIREN>`.
- Plus de justificatif (Kbis, avis INSEE) ni de passage obligatoire au G205 pour une entreprise non diffusible : le bureau contrôle sur l'INPI (décision du 8 novembre 2026).
- Lien affiché à l'élève dans les deux entrées (page QR `ndInpiDev650`, formulaire en ligne `ndInpi`), dans le récapitulatif des dépôts (texte et HTML) et dans les alertes de la table d'attente. L'élève saisit toujours le nom et l'adresse ; le bureau les contrôle sur la fiche INPI.
- Courriels de dépôt : inchangés (envoi par le compte propriétaire du script, copie directe à la ligne « Dépôts » de « Destinataires & envois », adresses dédoublonnées).

## Mise à jour du 8 novembre 2026 — DEV648 : import JotForm, lignes bloquées

- Le précontrôle de `EUC_DEV466_importSelection` reste tout ou rien (aucune écriture si une ligne est bloquée), mais le message liste désormais toutes les lignes bloquées (et plus seulement 5) avec un marqueur `[[BLOQUEES:id,…]]` masqué à l'affichage.
- La page Migration JotForm propose alors, après confirmation, de retirer ces lignes de la sélection et de relancer l'import des autres (nouveau précontrôle complet, nouvelle confirmation). Les lignes retirées restent dans le tableau.
- Dates : les lignes du tampon analysées avant DEV644 gardent le texte JotForm français (« nov. 23, 2026 ») dans `Date_debut_brut` / `Date_fin_brut`, illisible pour le précontrôle (tous les élèves bloqués « Dates PFMP absentes ou illisibles »). `EUC_DEV648_datesLisibles_` convertit ces dates au moment de l'import (copie de la ligne, tampon inchangé ; date vide reprise de `Raw_JSON`). Plus besoin de réanalyser le fichier, ce qui aurait écrasé les rapprochements.
- Stockage des propriétés plein (« Vous avez dépassé le quota de stockage des propriétés » au marquage DIRTY de DEV425) : le compteur DEV447 créait une clé par jour sans jamais effacer les anciennes. `EUC_DEV648_purgerUsageAncien_` garde les 14 derniers jours (historique du tableau de bord ramené à 14 jours), lancé au premier appel de chaque jour et avant chaque import JotForm. Si le stockage reste plein, l'import s'arrête sans écriture et affiche les noms et tailles des propriétés les plus lourdes (sans valeurs).
- Erreur Grist 400 à l'écriture : Grist refuse un envoi groupé dont les lignes n'ont pas toutes les mêmes colonnes (créations et compléments hétérogènes dès qu'un lot dépasse quelques élèves). `EUC_DEV648_parColonnes_` envoie un lot par ensemble identique de colonnes. `EUC_ENT_grist` ajoute désormais au message 4xx la méthode, la table (sans paramètres) et le motif renvoyé par Grist (200 caractères).
- Sélection de la page Migration JotForm conservée au rechargement (localStorage, numéros de lignes du tampon seulement).
- « PUBLICATION INCOMPLÈTE — Vue reconstruite introuvable dans le cache publié » : conventions écrites et relues dans Grist, mais cache de vue de classe (DEV416) absent. Devenu un avertissement : le tampon est validé, le bilan liste ces élèves. Une vue présente qui ne montre pas la convention reste bloquante.
- « [NON-DIFFUSIBLE] » : masque de l'annuaire INSEE pour les entreprises non diffusibles, recopié par la vérification SIRET dans Raison_sociale_officielle, Adresse_officielle… puis dans la convention. `EUC_DEV648_sansMasque_` le retire avant de construire les champs entreprise (la saisie JotForm de l'élève sert) et aucun champ masqué n'est écrit. Une convention déjà importée masquée est réparée au réimport (mode REPARE : seuls les champs masqués, remplacés par une vraie valeur).
- Tests : `tests/run-dev648-import-bloquees-tests.js` (9).
- Formulaire « Enregistrer ma PFMP », choix 1 : code et image acceptés, la convention s'ouvre seule (navigation de la page entière), le lien « Continuer vers ma convention » reste en secours.
- Monaco sans NIS : la case « Tu n’as pas le NIS ? » de la page QR ne s'affichait jamais (le sélecteur de pays FIX9 coupe « change » par stopImmediatePropagation) ; écoute désormais sur le document en capture, libellé « NIS (Monaco) ». Même recherche par nom ajoutée au formulaire en ligne (« Mon SIRET ne fonctionne pas… », pays Monaco) ; le numéro trouvé (NIS ou EUC-MC-…) est gardé dans NIS_brut / NIS_normalise de la demande.
- Listes déroulantes de la page QR et du formulaire en ligne : hauteur 48 px, police 16 px, flèche dessinée, même rendu sur tous les navigateurs (pays de l'entreprise notamment). Durée d'enregistrement QR (~20 s) laissée telle quelle à la demande de l'utilisateur.
- Conventions générées (DEV645) : chaque convention active affiche « Ouvrir sa page QR » (par l'enveloppe enregistrer-pfmp) et le code écrit sous le QR (`EUC_DEV645_accesQr_`). Page réservée à l'administration.

## Mise à jour du 8 novembre 2026 — DEV647 : pages des élèves par l'enveloppe enregistrer-pfmp

- Dépôt GitHub Pages `preventionpaca/enregistrer-pfmp-eucalyptus` (hors de ce dépôt) : https://enregistrer-pfmp.lycee-les-eucalyptus.org affiche dans un cadre, sans le bandeau Google Apps Script, les pages élèves de la Web App publique verte. Sans paramètre : formulaire « Enregistrer ma PFMP ». `?page=pfmp&rid=…` (ou `token`, `resume`, `q`, `k`, `aid`, `eid`, `sig`) : page du QR code. Toute autre page ouvre le formulaire (liste fermée). Lien direct proposé après 15 s de chargement.
- Constat : dans un cadre, Google n'affiche pas son bandeau (vérifié sans compte, téléphone et ordinateur) ; aucun décalage du cadre n'est nécessaire.
- `EUC_LIEN_eleve_(requete)` (EUC_DEV640_Liens.js) construit ces adresses depuis `EUC_LIEN_('enregistrer')`. Utilisé pour : QR des conventions imprimées (PdfV95, DonneesV80, Service par jeton), bouton « Continuer vers ma convention » du code de secours, lien de secours de la page QR. Les QR déjà imprimés gardent l'adresse Apps Script et fonctionnent toujours.
- Page QR et page de continuation entreprise : `XFrameOptionsMode.ALLOWALL` pour l'affichage dans l'enveloppe.
- Choix 2 du formulaire : « Ma convention n’a pas de QR code, ou pas de code écrit sous le QR code » (premières conventions imprimées sans code sous le QR).
- En-tête du formulaire : courriel du bureau assemblé à l'affichage (absent du code de la page, contre les robots) ; ligne « Pour toute question, passe au bureau des formations et des entreprises, en G205. »
- Tests : `tests/run-dev647-enveloppe-eleves-tests.js` (4).
- Entreprises de Monaco : l'adresse était écrite dans une colonne `Adresse` absente de `EUC_ENTREPRISES` (donc perdue), le courriel dans `Email`. Désormais `Numero_voie`, `Adresse_complete`, `Courriel` (page DEV646 et création depuis le QR V161F8). Bouton « Modifier les coordonnées » (EUC_DEV646_modifierCoordonnees, admin) pour compléter les fiches existantes.
- 8 novembre : Fairmont Monte Carlo créée à la demande de l'utilisateur (EUC-MC-0001, 12 avenue des Spélugues, 98000 Monaco).

## Mise à jour du 8 novembre 2026 — DEV646 : génération de classe sans doublon, Monaco sans NIS, renvoi vers le formulaire en ligne

- Génération « classe entière » (`EUC_CONVENTION_preparerAccesClasseNom`, seule appelée par le générateur) : un élève qui a déjà une convention active pour la période la garde (même numéro, même QR, rid) ; elle est seulement réimprimée, sauf si la période a été déplacée au planning depuis (`Date_officielle_debut` différente) : une nouvelle convention est alors créée. Seuls les élèves sans convention en reçoivent une. Choix parmi plusieurs générations anciennes : celle remplie par l'entreprise, puis la plus récente (`EUC_DEV646_conventionExistante_`). Le lot PDF imprime les reprises par identifiant ; la réédition Word d'un lot avec reprises est refusée (elle exige le jeton d'origine). `EUC_CONVENTION_preparerAccesClasse` et `EUC_DEV174_preparerAccesClasseNom` ne sont appelées par aucune page et restent inchangées.
- Monaco sans NIS : page admin `entreprises-monaco-pfmp` (« Entreprises de Monaco ») : liste, création avec NIS ou numéro interne `EUC-MC-0001…` (colonne `NIS`, `Source_creation` `ADMIN_DEV646_NUMERO_INTERNE`), attribution d'un numéro interne à une fiche sans numéro. Page QR, pays Monaco : « Tu n'as pas le NIS ? » → recherche par nom (`EUC_DEV646_rechercherMonacoParNom`, publique, nom/enseigne/adresse/NIS seulement) ; entreprise trouvée → la recherche NIS habituelle la verrouille ; absente → bureau G205.
- QR : le message « passer au bureau G205 » d'un échec d'enregistrement renvoie d'abord vers le formulaire en ligne « Déclarer mon entreprise » (lien de la même Web App) ; les autres messages G205 du QR proposent aussi ce formulaire. Le formulaire en ligne ajoute à chaque erreur : « Si tu restes bloqué, passe au bureau G205 ».
- « Élèves sans convention » d'une période = élèves attendus sans convention active, calculés comme le suivi : apprentis du contrat enregistré comptés à part (« N apprentis »), P.dif. limité aux élèves en entreprise (« à définir » à part). Cliquer une période ou « N élèves sans convention » liste aussi ces élèves nommément avec leur motif. Un apprenti compté « sans convention » est un apprenti sans contrat enregistré dans l'application.
- Petit « A » sur chaque ligne d'un élève apprenti (contrat actif couvrant la période ; après une rupture, l'élève redevient attendu). Le détail d'une période liste tous les élèves : conventions, élèves sans convention, apprentis.
- « Entreprises de Monaco » lit la table `EUC_ENTREPRISES` (4 fiches le 8 novembre, toutes sans NIS). Le book compte aussi les entreprises des conventions et des contrats (6, dont MES saisie « MOACO ») : non fusionné, à décider. Ligne JotForm Monaco sans NIS : DEV331 la marque « NIS Monaco à compléter » et non importable ; parcours conseillé : fiche Monaco avec numéro interne, convention individuelle, saisie par le QR avec la recherche par nom.
- Adresse Atrium du formulaire de secours : `https://enregistrer-pfmp.lycee-les-eucalyptus.org/` (clé `enregistrer` de la table des liens). Dépôt `preventionpaca/enregistrer-pfmp-eucalyptus` (créé par l'utilisateur avec le script préparé), CNAME GoDaddy `enregistrer-pfmp` → `preventionpaca.github.io.` ajouté le 8 novembre. Redirige vers la Web App publique verte (`/macros/s/AKfycbwQoK…/exec?page=declaration-entreprise`, sans compte) et non vers la Web App admin `/a/macros/…`, qui exige un compte du lycée. Page élèves : jamais soumise à la clé des liens enseignants.
- Formulaire en ligne renommé « Enregistrer ma PFMP » (titre de page et d'onglet) avec les coordonnées du lycée (7 avenue des Eucalyptus, 06200 Nice ; bfe@lycee-les-eucalyptus.org ; 04 92 29 30 65). Première étape en deux cas : « 1. Ma convention comporte un QR code » (code sous le QR, « Utiliser mon code ») ou « 2. Ma convention ne comporte pas de QR code » (classe, nom, prénom, date de naissance, « Continuer ») ; captcha commun affiché après le choix. Les fonctions serveur sont inchangées.
- Rattrapage (DEV642) : convention distincte, comptée et affichée à part (« · rattrapage ») ; jamais reprise ni remplacée par la génération de classe. Limite connue non corrigée : le formulaire de secours refuse un dépôt si une convention avec entreprise existe déjà pour la même période, donc un élève en rattrapage dont la première convention a une entreprise doit passer par son QR de rattrapage ou le bureau.
- Page « Conventions générées » : chaque période affiche ses dates, « N conventions » et « N élèves sans » ; « Aucune période de stage au planning » pour une classe sans PFMP (ex. GRETA) ; légende « Comment lire ce tableau ». Constat 1CAR : les 21 « hors période » sont des conventions générées les 10 et 11 septembre pour des dates (28/09 → 16/10/2026, 24/05 → 02/07/2027) qui ne sont plus des périodes du planning de la classe.

## Mise à jour du 8 novembre 2026 — DEV645 : liste des conventions générées

- Nouvelle page admin `conventions-generees-pfmp` (« Conventions générées », lecture seule) : conventions de `EUC_ACCES_FORMULAIRES_PFMP` d'une année, par niveau (BAC PRO Seconde, Première, Terminale, CAP, BTS, autres) puis par classe et par période.
- Chargement en deux temps : la structure (effectifs par niveau, classe et période, sans aucun nom) s'affiche d'abord. La liste nominative n'est lue que pour ce qui est demandé : toute l'année, un niveau, une classe, une période d'une classe, ou une période pour tous (sélecteur « Période »).
- Constat sur le vert (8 novembre) : chaque réimpression depuis le générateur crée une nouvelle ligne (ex. un élève de 1CAR : 9 lignes pour la PFMP n°1). La page compte donc une convention par élève, période et séquence (initiale, rattrapage, remplacement) : celle qui est active, puis remplie par l'entreprise, puis la plus récente. Le nombre de générations est affiché ; la case « générations antérieures » montre les autres. Rien n'est supprimé.
- Cause des générations multiples (lue dans le code, non corrigée) : la génération « classe entière » (`EUC_CONVENTION_preparerAccesClasseNom`, `EUC_DEV174_preparerAccesClasseNom`) crée une nouvelle ligne, donc un nouveau QR code, pour chaque élève à chaque lancement, sans chercher la convention active existante. La génération élève par élève (`EUC_CONVENTION_preparerAcces`) réutilise déjà la convention active. Les anciens QR imprimés restent valables : une entreprise peut remplir n'importe laquelle des générations. Correction du générateur à décider avec l'utilisateur.
- Historique affiché pour chaque convention : date et heure de chaque génération, auteur (`Auteur`, identifiant du compte du lycée), classe entière (`Lot_generation`) ou élève seul, génération retenue et génération remplie par l'entreprise.
- Option « Montrer aussi les élèves sans convention générée » : liste les élèves inscrits sans convention active pour une période. Une convention annulée, interrompue ou révoquée ne compte pas comme faite ; une convention supprimée est ignorée.
- Élèves dont la convention a été distribuée sans QR code (avant le système) : le formulaire de secours (`declaration-entreprise`) ne demande aucune convention générée. Il retrouve l'élève par classe, nom, prénom et date de naissance. Générer une convention n'est utile que pour remettre une convention imprimée avec QR code.

## Mise à jour du 7 novembre 2026 — DEV644 : SIRET de l'import JotForm

- Le formulaire JotForm nomme la colonne « N° SIRET (France) » depuis l'ajout de Monaco. `EUC_V160_mapCsv_` ne lisait que « N° SIRET » : chaque import écrivait un SIRET vide. Seul l'adaptateur DEV331 du socle (`EUC_DEV331_patchNewJotForm_`, rapprochement après coup) le recopiait. Sur le vert, il ne l'a pas fait pour l'export du 6 novembre (ligne GALBI, sans doublon, numéro de soumission intact, sans SIRET). La cause exacte de son échec n'est pas vue. Correction : le SIRET est lu directement (`EUC_V160_COLONNES_SIRET_`), sans dépendre de DEV331.
- Dates : l'export JotForm est passé en français (« nov. 23, 2026 », « déc. 18, 2026 »). `EUC_DEV307_dateISO_` du socle s'en remettait à `new Date` : « déc. » illisible, et « nov. 23 » lu au 22 (minuit local en UTC). Le précontrôle d'import bloquait donc tout le lot (« Dates PFMP absentes ou illisibles »). `EUC_V160_dateIso_` écrit désormais `Date_debut_brut` / `Date_fin_brut` en AAAA-MM-JJ dès l'analyse du fichier ; le texte d'origine reste dans `Raw_JSON`.
- Point connu, non modifié : réimporter un CSV recalcule `Decision` des lignes existantes (`A_VALIDER` / `A_CONTROLER`).

## Mise à jour du 6 novembre 2026 — DEV643 : coordonnées du formulaire de secours et contrôle des saisies

- Adresse du livret : `https://livret.lycee-les-eucalyptus.org/` (clé `livretek` de la table, dépôt `preventionpaca/livret-eucalyptus`, renommé depuis `livretek-eucalyptus`). Le nom `livretek.lycee-les-eucalyptus.org` reste bloqué à `authorization_created` sans cause visible, alors que `livret` a obtenu son certificat en quelques minutes sur le même compte, domaine et DNS. `livretek.loucodi.fr` reste actif.
- DNS GoDaddy : CNAME `livretek` retiré le 6 novembre 2026, CNAME `livret` conservé. Le dépôt `livretek-lycee` n'a plus d'usage et se supprime à la main.
- Règle des dépôts GitHub Pages : un dépôt par adresse, nommé `<adresse>-eucalyptus` : `alternance`, `pfmp`, `apprentis`, `book-entreprise`, `livret`, `suiviek`. Les dépôts `*-public`, `alternance-admin` et `book-entreprise` servent les anciennes adresses loucodi.fr et restent actifs.
- Cause confirmée sur le vert : une déclaration du formulaire de secours (table d'attente, décision `A_VALIDER`) était complète, mais affichée sans contacts. Les lignes de `EUC_MIGRATION_JOTFORM_PFMP` portent `Nom_tuteur`, `Telephone_tuteur`, `Email_tuteur`, `Nom_responsable` et le détail dans `Raw_JSON`, mais le moteur lisait `Tuteur_nom`, `Tuteur_telephone`, `Tuteur_courriel` et laissait le responsable vide. Une déclaration comptée comme convention s'affichait donc sans contacts. `EUC_SUIVI2_contactsTampon_` et `EUC_SUIVI2_ficheTampon_` lisent les bonnes colonnes ; `EUC_SUIVI2_completerFiche_` complète un dossier sans contacts à partir d'une saisie de même SIRET.
- Nouvelle page admin `saisies-conventions-pfmp` (« Contrôle des saisies », lecture seule) : bouton « Toutes les saisies par date » (journal de l'année, toutes classes, avec recherche) et, par classe, saisies réelles (QR, secours, JotForm, dossier du bureau) comparées à l'affichage, avec les états complet, saisi mais non affiché, jamais saisi, saisie non comptée, rien de saisi.
- Saisie obligatoire : nom, prénom, fonction, téléphone et courriel du responsable et du tuteur sont exigés par le QR code (navigateur et serveur) et par le formulaire de secours. Les anciennes lignes JotForm et les dossiers du bureau n'ont pas ce contrôle.

## Mise à jour du 5 novembre 2026 — DEV641/DEV642 : SIRET du QR et convention de rattrapage

- DEV641 : `EUC_ENT_rechercherSiret` et `EUC_ENT_traiterReponseApiNavigateur` exigeaient un compte du lycée (`EUC_ENT_controlerAccesUtilisateur_`). Un élève non connecté recevait une erreur, affichée comme le message « passer au bureau G205 ». Sur le vert, ces deux lectures passent désormais par `EUC_ENT_controlerRechercheSiret_` (ouvert, identité publique seulement) ; le bleu et les écritures gardent leur contrôle. Cause établie par lecture du code et simulation : le parcours réel sur téléphone reste à confirmer.
- DEV642 : case « Convention supplémentaire de rattrapage » dans les dates individuelles du générateur. Elle crée une convention distincte (`Type_sequence` `RATTRAPAGE`, `Numero_sequence` suivant, `Convention_origine`) sans toucher à celles déjà éditées ; même dates relancées = pas de doublon. Le contexte du QR retrouve aussi sa période par `Periode` quand la date de début diffère.
- Domaine : `livretek.lycee-les-eucalyptus.org` reste bloqué à `authorization_created` chez GitHub (dépôts `livretek-eucalyptus` puis `livretek-lycee`), DNS identique à `suiviek`, sans CAA ni DNSSEC. Blocage signalé par d'autres utilisateurs de GitHub Pages. En attendant, la table garde `https://livretek.loucodi.fr/` : à rebasculer dès que https répond (une ligne + exception du test DEV640 à retirer).

## Mise à jour du 4 novembre 2026 — DEV640 : domaines lycee-les-eucalyptus.org et table unique des liens

- DNS GoDaddy (`lycee-les-eucalyptus.org`, état du 4 novembre, voir DEV643 pour le livret) : 6 CNAME `alternance`, `pfmp`, `apprentis`, `book-entreprise`, `livretek`, `suiviek` → `preventionpaca.github.io.` ; aucun autre enregistrement modifié (MX Google intacts).
- GitHub Pages : 6 nouveaux dépôts `preventionpaca/<nom>-eucalyptus`, copies exactes des redirections/coquilles loucodi avec le nouveau CNAME. Les dépôts et le DNS loucodi.fr (OVH) restent actifs : QR codes imprimés, courriels envoyés, liens Atrium et favoris continuent de fonctionner.
- Code : plus aucune adresse publique écrite en dur. Table unique `EUC_LIENS_table_()` (`apps-script/EUC_DEV640_Liens.js`) ; pages `.html` → jetons `__LIEN_<CLE>__` / `__HOTE_<CLE>__` remplacés par `EUC_RELEASE_decorateOutput_` ; serveur → `EUC_LIEN_('cle')`. Les coquilles enseignants reconnaissent anciens et nouveaux hôtes (`EUC_LIENS_hotes_`).
- Garde : `tests/run-dev640-liens-tests.js` refuse toute adresse publique en dur hors de la table ; règle ajoutée à `AGENTS.md`, au contrat qualité et au workflow de release.
- `alternance.*` reste une redirection vers l'URL Apps Script (comme `alternance.loucodi.fr`) : l'adresse affichée devient celle de Google. `pfmp.*`, `apprentis.*` et `book-entreprise.*` sont des coquilles qui gardent le domaine affiché.

## Mise à jour du 4 novembre 2026 — DEV639 : adresse des entreprises dans les ordres de mission

- Constat : dans les ordres de mission (ex. TMVA2, PFMP n°1), plusieurs entreprises affichaient « — » au lieu de l'adresse.
- Cause trouvée dans le code : une convention qui ne garde que le lien vers la fiche `EUC_ENTREPRISES` (ou son SIRET) recevait le téléphone, le courriel et le responsable de la fiche (DEV519), mais pas l'adresse.
- Correction : `EUC_DEV638_fillAddress_` reprend l'adresse, le complément, le code postal, la commune et le pays de la fiche entreprise, seulement quand la convention n'a aucune adresse ; l'adresse signée reste prioritaire.
- À confirmer sur le vert : que les lignes sans adresse sont bien celles de ce cas (fiche entreprise renseignée). Une convention sans adresse et dont la fiche entreprise n'en a pas non plus reste « — ». Les détails de classe en cache peuvent garder l'ancienne valeur jusqu'à leur renouvellement.

## Mise à jour du 3 novembre 2026 — DEV638 : cause trouvée, retour à l'impression dans la page

- Cause réelle de « Échec de l'impression » : le navigateur de l'utilisateur, Ungoogled Chromium en Flatpak. Journal : « Failure enumerating local printers via service », puis « client registration failure; service or renderer likely has terminated » ; aucune requête n'arrive à CUPS. Correction côté poste : `chrome://flags/#enable-oop-print-drivers` sur Disabled (confirmé par l'utilisateur), ou Google Chrome.
- La fenêtre d'impression à part (DEV637) est retirée : elle perdait les couleurs des cellules et figeait la page après « Annuler ». Impression de nouveau dans la page ; on garde la remise en état différée (DEV636) et le bouton « Imprimer / PDF — planning général » qui n'oblige pas à quitter l'écran.

## Mise à jour du 2 novembre 2026 — DEV637 : impression dans une fenêtre à part

- DEV636 n'a pas suffi : l'impression directe échouait toujours, alors que la même imprimante imprime Wikipédia avec la boîte de dialogue du système. La cause est donc l'impression depuis le cadre (iframe) de la Web App Apps Script.
- Correction : `imprimerFenetre()` recopie la page prête à imprimer (styles, format de page, réduction calculée, classe `imprGrille`), sans aucun script, dans une fenêtre à part, attend les logos (3 s au plus) puis l'imprime comme une page ordinaire. L'écran est remis en état aussitôt. `ajusterImpression(doc)` s'applique aussi dans cette fenêtre.
- Repli si la fenêtre est bloquée : impression dans la page comme avant, remise en état différée (DEV636).
- Retour utilisateur : la fenêtre s'ouvre bien mais l'impression directe échoue encore ; la cause n'est donc pas le cadre Apps Script. Piste suivante : le format imposé `@page size` (A3/A4) refusé par l'imprimante via la boîte de dialogue du système. La fenêtre d'impression propose « Imprimer » (relancer) et « Imprimer sans format imposé » (marges seules, papier et orientation choisis dans la boîte).
- Non vérifiable ici : l'impression réelle sur l'imprimante du lycée.

## Mise à jour du 1er novembre 2026 — DEV636 : impression directe des plannings

- Constat : depuis les Plannings annuels, « Enregistrer au format PDF » fonctionnait mais l'impression directe sur l'imprimante (« Imprimer avec la boîte de dialogue du système ») échouait (« Échec de l'impression »), pour le planning général comme pour les calendriers et le récapitulatif des périodes.
- Cause retenue : la page remettait l'écran en état (format de page, réduction, onglet) juste après `window.print()`. Chrome remet le document en page après la fermeture de l'aperçu pour la boîte de dialogue du système : le document avait changé et le nombre de pages ne correspondait plus.
- Correction : un seul point d'impression `imprimerPage()` ; la remise en état est différée au retour de l'utilisateur sur la page (clic, touche, molette) ou à l'impression suivante, y compris celle de `afterprint`.
- Le bouton du haut s'appelle « Imprimer / PDF — planning général » : il imprime le planning général depuis n'importe quel écran sans le quitter (classe `imprGrille` en impression), le calendrier d'une formation reste affiché.
- Non vérifiable ici : l'impression réelle sur l'imprimante du lycée (à confirmer par l'utilisateur).

## Mise à jour du 31 octobre 2026 — DEV635 : apprentis par classe entière

- Accueil administration, bloc Effectifs : après le choix d'un organisme, une vignette de
  classe entière (ou de formation continue) se déplie au clic. Elle montre les jeunes avec
  l'entreprise, le tuteur et les dates du contrat en cours ; un futur apprenti est signalé.
- Nouvelle page admin `apprentis-classes-pfmp` (« Apprentis par classe entière », vignette
  Apprentis), avec un filtre par organisme, une impression et le tableau « Entreprises qui
  accueillent plusieurs apprentis » (nombre d'apprentis, tuteurs, classes).
- Une même couleur désigne une même entreprise (SIRET, sinon nom) qui accueille au moins
  deux apprentis, toutes classes entières confondues. L'étiquette indique combien de
  tuteurs différents elle mobilise. Une classe co-gérée n'est comptée qu'une fois.
- Les données viennent du modèle du suivi (`EUC_SUIVI2`, passé en version dev.635 : SIRET
  et tuteur du contrat en cours) via `EUC_DEV592_effectifs`. Il n'y a aucune nouvelle
  lecture Grist.
- Limite : le modèle du suivi ignore les fiches d'apprentissage `Actif = faux`. Un futur
  apprenti dont le dossier n'est que distribué apparaît donc « sans contrat en cours
  enregistré ».

## Mise à jour du 27 octobre 2026 — DEV634 : import Yparéo, mixités et élèves en double

- **Bouton « Importer » absent** : il n'apparaît qu'en mode LIVE. En DRY_RUN, la
  prévisualisation affiche désormais un encadré avec le bouton « Activer l'import réel ».
- **Défaut corrigé — circuit du dossier effacé** : l'import réécrivait les dossiers mis à
  jour sans « distribué / remis / transmis au CFA » (cases décochées, dates vidées). Le
  circuit existant est maintenant relu puis réécrit tel quel. Les dossiers déjà mis à jour
  par un import antérieur ne peuvent pas être restaurés par l'application.
- **Défaut corrigé — dossiers de futurs apprentis invisibles** : un dossier de futur
  apprenti a `Actif = faux` ; l'import l'ignorait et annonçait « aucun dossier déclaré ».
  Il est maintenant pris en compte.
- **Mixités non déclarées** : option « Créer les dossiers de mixité manquants ». Elle
  s'applique à une mixité sous contrat dans Yparéo (SIRET et dates) retrouvée sur une
  seule fiche élève. Le dossier est créé avec le contrat et un circuit daté : distribué au
  début du contrat moins 14 jours, remis et transmis au CFA moins 7 jours. Elle ne touche
  ni la classe de l'élève ni les mixités sans contrat.
- **« Élève existant ambigu »** : le motif nomme les fiches en concurrence (numéro,
  classe, Pronote ou créée par Yparéo). Un lien ouvre « Contrôle des chiffres › Élèves en
  double » (`section=doublons`), analysé d'office.
- **Arbitrage des doublons** : dans un groupe « à arbitrer », « Garder cette fiche »
  rattache à la fiche gardée les conventions, dossiers d'apprentissage, affectations et
  parcours des autres fiches, puis désactive ces fiches (rien n'est supprimé).
  - Refusé quand les INE diffèrent (homonymes).
  - Refusé, sans aucune écriture, si un lien ne peut pas être déplacé.
- **Filtre** « lignes à traiter » dans la prévisualisation.

## Mise à jour du 27 octobre 2026 — DEV633 : banc d'essai avant ouverture

- Nouvelle page admin `banc-essai-pfmp` (vignette Développement, « Banc
  d'essai »).
  1. **Élève scolaire de test** (outil DEV604) : classe TEST PFMP, période,
     élève à l'adresse de l'administrateur ; puis liens vers le formulaire de
     secours et « Soumissions reçues ».
  2. **Deux apprentis de test**, après aperçu et sans doublon :
     - classes `TEST APPRENTIS CE` (modalité Classe entière) et
       `TEST APPRENTIS MIX` (Mixité) ;
     - contrat dans une « ENTREPRISE TEST », tuteur = l'administrateur,
       professeur référent choisi (lui-même par défaut).
     Le livret reprend les périodes et les objectifs d'une vraie formation
     choisie (par défaut Bachelor IP et 1 BAC PRO MVA). La correspondance est
     gardée dans les propriétés du script (`EUC_DEV633_LIGNES_TEST`, lue par
     `EUC_DEV631_lignesClasse_`) : jamais de rattachement dans le planning,
     donc rien de publié dans Planning_Periodes.
  3. Tous les accès : livret et code de chaque apprenti de test, espace
     référent, bilan de visite, livretek / suiviek, échéancier.
  4. Liste de contrôle des parcours (10 étapes), retenue sur le poste.
- Tests : 11/11 DEV631-633.

## Mise à jour du 27 octobre 2026 — DEV632 : accès apprentis et professeurs, code du livret, lecture des fiches

- **Code personnel du livret**, par exemple `L7-3A9C2B7E` : l'identifiant en
  base 36 et 8 caractères de signature. Il est imprimé sous chaque QR de la
  planche (échéancier, « Imprimer les QR des livrets ») et rappelé dans le
  courriel du lien. Sur la page du livret ouverte sans lien, ou sur la page
  d'accès, il redonne le lien personnel (`EUC_DEV599_ouvrirParCode`). Les essais
  faux sont limités : 8 par quart d'heure et par apprenti, 60 pour tout le
  lycée.
- **Espace professeur référent** : « Lire les fiches du livret » sur chaque
  apprenti, en lecture seule et validées comprises, avec les objectifs, les
  réalisations par bloc et les liens (`EUC_DEV600_lireFiche`). L'accès est
  refusé si l'apprenti n'est pas attribué à ce professeur.
- **Page publique `acces-alternance`** (« Accès apprentis et professeurs ») :
  - l'apprenti tape son code et arrive dans son livret ;
  - le professeur tape son adresse et reçoit le lien de son espace ;
  - elle est prévue pour être placée derrière un sous-domaine, comme
    alternance.loucodi.fr pour l'administration.
- **Import Yparéo** : les lignes prêtes s'importent même s'il reste des lignes
  bloquées.
- **Deux pages d'accès séparées** :
  - `acces-apprentis` (code du livret seulement), derrière le sous-domaine
    **livretek.loucodi.fr** ;
  - `acces-professeurs` (demande du lien de l'espace référent seulement),
    derrière **suiviek.loucodi.fr**.
  - Pages de redirection à déposer chez l'hébergeur, sur le modèle
    d'alternance.loucodi.fr : `Documentation/sous_domaines/livretek/index.html`
    et `Documentation/sous_domaines/suiviek/index.html`.
  - **Mis en service le 27/10/2026**, avec l'accord de l'utilisateur, sur le
    même modèle que les autres sous-domaines :
    - dépôts GitHub Pages publics `preventionpaca/livretek-public` et
      `preventionpaca/suiviek-public` (page de redirection, CNAME, README ;
      ni donnée personnelle, ni secret) ;
    - CNAME `livretek` et `suiviek` vers `preventionpaca.github.io.` dans la
      zone DNS OVH de loucodi.fr ;
    - certificats GitHub approuvés, HTTPS imposé (HTTP redirigé en 301). Les
      deux adresses répondent en 200 et mènent à `acces-apprentis` et
      `acces-professeurs`.

## Mise à jour du 25 octobre 2026 — DEV631 : mixité multi-filières, une alternance, des objectifs par diplôme

- Une mixité qui couvre plusieurs filières, comme « 1 BAC PRO Mixité », garde
  une seule ligne et une seule alternance. Ses diplômes sont déduits des
  filières couvertes (`EUC_DEV630_diplomesMixite_`).
- L'éditeur d'objectifs affiche un sélecteur « Diplôme » (MVA, CIEL, MELEC…)
  qui montre les blocs du diplôme choisi. « Autres activités » est commun à
  toutes les filières. Les objectifs de tous les diplômes sont enregistrés sur
  la même ligne.
- Le livret de l'apprenti en mixité retrouve son diplôme par sa classe (1MVA
  vers la ligne 1BP_MVA, donc RNCP40996). Les périodes viennent de la mixité
  qui couvre sa filière. Il ne reçoit que les objectifs de son diplôme et les
  autres activités.
- Tests : 7/7 DEV631.

## Mise à jour du 25 octobre 2026 — DEV610 : documents imprimés pleine page

- **Cause de la bande blanche** (photo d'une impression jet d'encre en A4) : la
  ligne de titre du planning, sur une seule ligne, dépassait la largeur de la
  feuille (1 731 px pour 1 062). Chrome réduisait alors toute la page à environ
  61 %.
- **Correctifs** :
  - le titre et la légende sont réduits à la largeur de la feuille ;
  - le centrage vertical suit le format choisi (700 px en A4, 1 000 px en A3),
    au lieu des 1 000 px fixes de l'A3 ;
  - la réserve en hauteur est ajustée.
- **Mesures sur maquette dans Chromium**, une seule page dans chaque format :
  - A4 : tableau de 1 002 × 678 px sur une feuille de 1 077 × 748 ;
  - A3 : tableau de 1 486 × 983 px sur 1 527 × 1 062.
- **Calendrier d'une formation** : toute la largeur, et les lignes des jours
  grandissent pour remplir la hauteur de la feuille A4 (746 px sur 756). Le
  décompte des profs reste au verso.

## Mise à jour du 25 octobre 2026 — DEV610 : impression sur une imprimante de bureau

- Un choix « Format » (A3 paysage par défaut, ou A4 paysage) est ajouté à côté
  de « Imprimer / PDF » sur le planning annuel. Il est retenu sur le poste. En
  A4, la géométrie d'impression est réduite pour tenir sur la feuille.
  Signalement : l'impression vers une imprimante sans A3 bloquait, alors que
  l'enregistrement en PDF marchait.
- Ajustement de la largeur à l'impression repris depuis la réduction de départ,
  sans cumul : Chrome recalcule l'aperçu à chaque changement d'imprimante.

## Mise à jour du 25 octobre 2026 — DEV630 : référentiel des mixités et des lignes créées à la main

- Le référentiel d'une ligne se cherche d'abord par son code, puis par sa classe
  PFMP (ligne créée à la main). Pour une mixité, il se déduit des filières
  couvertes, à condition qu'elles mènent toutes au même diplôme
  (`EUC_DEV630_referentielPour_`). Il est transmis à la page des plannings par
  `EUC_DEV610_charger`, et le livret s'en sert aussi.
- Formations en alternance : toutes ont leurs blocs, sauf le **CQPM ASC**
  (intitulé à fournir).
- Les mixités `MIX_1BP` et `MIX_TBP`, qui couvrent toutes les filières du bac
  pro, n'ont pas de référentiel unique : il faut une mixité par filière, ou une
  seule filière cochée (par exemple 1 MVA). La raison s'affiche à la place de
  l'éditeur d'objectifs.

## Mise à jour du 25 octobre 2026 — DEV610 / DEV631 : durée en semaines décimales, regroupement de périodes

- **Durée** d'une période : jours ouvrés ÷ 5, au dixième (14 j = 2,8 sem. ;
  4 j = 0,8 sem. ; 2 j = 0,4 sem.). Les « semaines entières » sont abandonnées
  à la demande de l'utilisateur.
- **Tableau de réglage « Regrouper des périodes »** dans le récapitulatif.
  - Par défaut, chaque période calculée reste seule.
  - Une case par période permet de la rattacher à la précédente au même lieu ;
    la numérotation S / P se refait.
  - Le réglage est enregistré avec les objectifs du livret (ligne
    `Type = REGLAGE` de `EUC_LIVRET_OBJECTIFS`), et le livret de l'apprenti
    reprend les périodes regroupées. Pensé pour le CAP peintre (2 j / 3 j),
    valable pour toute formation.
- Tests : 48/48 DEV610, 6/6 DEV631.

## Mise à jour du 25 octobre 2026 — DEV610 : durée des périodes, recto / verso

- **Récapitulatif des périodes** : la colonne « Durée » remplace « Semaines ».
  Elle affiche des semaines entières et des jours, par exemple « 3 sem. »,
  « 2 j » ou « 1 sem. + 2 j ».
  - Une semaine est entière quand tous ses jours ouvrés sont dans la période,
    fériés et pont exclus.
  - La règle vaut pour tout rythme : 2 j / 3 j au CAP peintre, 3 j / 2 j…
- **Colonne P du calendrier** : un même prof le matin et l'après-midi compte
  une seule fois (initiales seules).
- **Impression du calendrier** : le calendrier et sa légende au recto, le
  décompte des heures des profs au verso.

## Mise à jour du 24 octobre 2026 — DEV610 : colonne P du calendrier plus lisible

- Un seul intervenant dans la journée : la colonne P montre ses initiales
  seules (« F », « IM »), dans la taille et la graisse du nombre d'heures.
- Plusieurs intervenants : le détail avec les heures (« COM 2 · AT1 2 »), passé
  de 6 px à 8 px.

## Mise à jour du 24 octobre 2026 — DEV631 : livret par période, objectifs communs ; heures indicatives en entreprise

- Table `EUC_LIVRET_OBJECTIFS`, créée avec l'accord de l'utilisateur du
  24/10/2026. Elle contient les périodes du livret (S1, P1… avec leurs dates)
  et les objectifs communs à la classe, par bloc RNCP ou « Autres activités ».
  Une ligne retirée est désactivée, jamais supprimée. Colonnes ajoutées à
  `EUC_LIVRET_APPRENTIS` : `Periode`, `Ligne`, `Objectifs_decoches`.
- **Saisie des objectifs** : dans le récapitulatif des périodes d'une
  formation, bouton « Objectifs… » par période, une ligne par objectif. On peut
  les recopier vers toutes les périodes S (ou P). Le bouton « Enregistrer les
  périodes et les objectifs du livret » a un spinner et gère délai et erreur.
  Les objectifs s'impriment avec le récapitulatif.
- **Livret de l'apprenti** :
  - quand sa formation a des périodes enregistrées, il choisit la période ; le
    lieu et les dates viennent du planning ;
  - il voit les objectifs de chaque bloc et décrit ce qu'il a fait ; s'y
    ajoutent « Autres activités », « Ce que j'en retiens », jusqu'à 10 liens web
    (https) et les photos ;
  - il enregistre un brouillon puis demande la validation ;
  - le prof ou le tuteur voit les objectifs en validant, et le compte rendu les
    reprend ;
  - sans périodes enregistrées, l'ancienne saisie (lieu et dates libres) reste.
- **Récapitulatif des périodes** : heures en entreprise en total indicatif,
  base de 35 h par semaine soit 7 h par jour ouvré, jours fériés décomptés.
- **Correctif** : à la création d'une colonne numérique, Grist met 0 dans les
  lignes existantes.
  - « Heures par jour par défaut » à 0 vaut désormais « non réglé ». C'était la
    cause des 0 h au lycée depuis @1142.
  - Les saisies à la journée sont marquées par la colonne `Saisie_jour`, pour
    que les anciennes saisies par demi-journée restent lues comme telles.
- Reste à faire : décocher des objectifs pour un jeune, PDF archivé de chaque
  fiche, back-office par classe, livret annuel pour le jury.
- Tests : 5/5 DEV631, 48/48 DEV610. Vérifié sur maquette dans Chromium.

## Mise à jour du 24 octobre 2026 — DEV630 : référentiels des diplômes ; périodes S / P

- Récapitulatif des périodes : **S1, S2… au lycée et P1, P2… en entreprise**,
  comme dans le livret de suivi.
- Fiches RNCP de la carte de formation relevées le 24/10/2026 sur France
  Compétences (20 fiches) dans `apps-script/EUC_DEV630_Referentiels.js`. Chaque
  bloc professionnel porte ses compétences ; l'enseignement général est
  seulement rappelé.
- Chaque ligne de planning est rattachée à sa fiche, selon la session de la
  promotion :
  - 2MVA et 1MVA : nouveau bac pro, RNCP40996 ;
  - TMVA : ancien bac pro, RNCP40009 ;
  - 1BTS MV : nouveau BTS, RNCP41864 ;
  - 2BTS MV : ancien BTS, RNCP38367 ;
  - RMO et RSP : options du bac pro TRPM, RNCP41015.
- **À confirmer** : 1MT et TMT (Microtechniques ?), TPMMA (TP Mécanicien de
  maintenance automobile ?), CQPM ASC (non trouvé), secondes 2REMI et 2MTNE
  (familles de métiers, sans fiche propre).
- Nouvelle page admin `referentiels-pfmp`, « Référentiels des diplômes » :
  recherche, blocs dépliables, lien vers chaque fiche officielle, impression.
  Tests : 3/3 DEV630.

## Mise à jour du 23 octobre 2026 — DEV610 : récapitulatif des périodes d'alternance (livret)

- Le bouton « Récapitulatif des périodes ↗ » du calendrier d'une formation
  ouvre une nouvelle page (`vue=periodes`) qui s'imprime sur une page A4.
- Le tableau liste P1, P2… au lycée en orange et P1, P2… en entreprise en
  vert, dans l'ordre des dates. Pour chaque période : dates du… au…, semaines,
  jours et heures au lycée, avec les totaux.
- Une période est une suite de jours au même endroit, quelle que soit sa durée.
  Les week-ends, les jours fériés et le pont de l'Ascension ne la coupent pas.
  Des vacances passées en entreprise prolongent la période verte. Des vacances
  sans période terminent la période en cours ; une case permet de changer ce
  comportement.
- Au survol, le calendrier indique « P3 au lycée » ou « P2 en entreprise ».
- Fonction pure : `EUC_DEV610_periodesAlternance_`. Tests : 48/48 DEV610.

## Mise à jour du 23 octobre 2026 — DEV610 : heures à la journée et interventions des formateurs

- La saisie par demi-journée est remplacée par une saisie à la journée :
  - **heures du jour** pour les jeunes, 8 h au plus. Une valeur par défaut par
    formation, « Heures par jour par défaut », est stockée dans la colonne
    `Heures_par_jour` de `EUC_PLAN_LIGNES` ;
  - **interventions**, par exemple `COM 2+AT1 2+AT2 4`. Un intervenant sans
    heures prend une part égale du reste. Un écart entre la somme et les heures
    du jour est signalé, sans être bloquant.
- Nouvelles colonnes de `EUC_PLAN_HEURES` : `Heures_jour` et `Interventions`.
  Elles sont créées si elles manquent, avant chaque enregistrement. Les
  anciennes saisies par demi-journée sont lues sans changement et converties
  dès qu'on modifie le jour.
- Le calendrier montre les initiales dans la colonne P, et le détail
  « COM 2 h, AT1 2 h, AT2 4 h » au survol. Le récapitulatif par formateur
  compte les heures réelles de chacun. Les horaires (9 h-11 h…) ne sont pas
  stockés : ils relèveront de l'emploi du temps.
- Case « Afficher les intervenants et leurs heures » sur le calendrier d'une
  formation. Cochée, la colonne P montre « COM 2 · AT1 2 · AT2 4 ». Décochée,
  seul le total de chaque journée apparaît, comme dans la commande du CFA, et le
  récapitulatif par formateur n'est pas imprimé. L'impression suit ce choix, et
  le choix est retenu sur le poste.
- Onglet « Plannings par formation » ajouté dans la barre d'onglets de la page
  des plannings.
- Fonction pure : `EUC_DEV610_interventions_`. Tests : 47/47 DEV610.

## Mise à jour du 23 octobre 2026 — DEV610 : calendrier d'une formation, semaines et recopie

- Saisie des heures regroupée par semaine. Chaque semaine a une ligne d'en-tête
  avec son total, comparé au nouvel objectif « Visé par semaine ». Ce réglage
  est stocké dans la colonne `Heures_semaine` de `EUC_PLAN_LIGNES`, créée
  automatiquement. Couleurs : vert si l'objectif est atteint, orange en dessous,
  rouge au-dessus. Les heures de formation complémentaire sont affichées à part.
- « Recopier cette semaine… » copie les heures et/ou les formateurs, jour par
  jour, vers les semaines cochées (ou « toutes les suivantes »). Seuls les jours
  de formation reçoivent la copie. La recopie est locale : on la vérifie puis
  on enregistre. Fonctions pures : `EUC_DEV610_semainesHeures_` et
  `EUC_DEV610_recopierSemaine_`.
- Journées types ajoutées : 5 + 3, 3 + 4, 4 + 2, 3 + 3, et demi-journées de 1, 2
  ou 3 h.
- Restent à faire : la nature par jour (créer une période depuis la saisie) et
  l'emploi du temps hebdomadaire imprimable (8 h-18 h).
- Tests : 46/46 DEV610. Vérifié dans Chromium sur maquette uniquement.

## Mise à jour du 23 octobre 2026 — DEV620 : EPI, lot 3 (fiche de remise par classe)

- Onglet « Fiche de remise » : feuille d'émargement par vague et par classe (A4
  paysage) — N°, nom, prénom, classe, année, équipements remis avec les tailles,
  date de remise, signature de l'élève ; filtre « seulement les élèves pas encore
  servis » ; « Marquer la classe comme servie » écrit `Remis_le` et le statut
  `REMIS` (`EUC_DEV620_marquerRemis`). Type « Cours » toujours proposé dans les
  périodes des plannings. Tests : 8/8 DEV620 ; PDF vérifié dans Chromium.

## Mise à jour du 23 octobre 2026 — DEV610 : couleurs du calendrier d'une formation

- Règle pour tous les calendriers : la colonne H (et P) n'a jamais la couleur d'un
  événement (visite, conseil, examens, appel) ni des vacances ; elle est orange un
  jour de cours, verte un jour en entreprise (vacances comprises), couleur de la
  formation complémentaire, sinon grise (`couleurH`).
- Vacances en gris (#9A9A9A) au lieu du noir ; week-end en gris plus foncé
  (#6B6B6B) ; années et mois en bleu marine (#1B396A, #2B528F), en haut comme en
  bas ; totaux mensuels inchangés (orange).
- Tests complétés ; suite complète verte ; rendu vérifié dans Chromium (CAP peintre).

## Mise à jour du 23 octobre 2026 — DEV621 : page « Étiquettes et badges » ; administratifs déplacés ; nom de l'essayage suggéré

- Nouvelle page `?page=etiquettes-pfmp` (`EUC_DEV621_Etiquettes.js`,
  `Etiquettes_DEV621.html`), carte « Étiquettes et badges » de l'Administration,
  sans fenêtre d'identification. Onglets : Imprimer (modèle, personnes —
  élèves, professeurs, administratifs, partenaires `EUC_CONTACTS_ENTREPRISES`,
  fichier importé —, filtres, « seulement celles pas encore imprimées avec ce
  modèle », « commencer à l'étiquette n° » pour une planche entamée, aperçu, PDF
  en millimètres puis marquage), Modèles (zones : champ, X, Y, largeur en mm,
  taille en pt, gras, italique, souligné, police, alignement, couleur, rotation ;
  glisser dans l'aperçu ; image de fond réduite dans le navigateur), Formats de
  planche (stock, contrôle de la planche dans la page ; défauts Avery C2495 2 × 5
  et badge 2 × 4), Imports (modèle Excel, lot mémorisé), Administratifs (déplacés
  depuis la page EPI, modèle et import Excel).
- Tables `EUC_ETQ_FORMATS`, `EUC_ETQ_MODELES`, `EUC_ETQ_IMPORTS`,
  `EUC_ETQ_IMPRESSIONS` créées au premier chargement.
- Page EPI : la fenêtre « Qui saisit l'essayage ? » n'a plus qu'un champ, avec
  suggestions des professeurs et des administratifs dès les premières lettres.
- Tests : nouvelle suite `tests/run-dev621-etiquettes-tests.js` (5 tests) ;
  pages pilotées dans Chromium (données simulées) ; suite complète verte.

## Mise à jour du 23 octobre 2026 — DEV620 : administratifs, modèle Excel et import

- Onglet Administratifs : « Télécharger le modèle Excel » (colonnes Nom, Prénom,
  Fonction, Service, Courriel, Téléphone) et « Importer un fichier Excel ou CSV »
  (bibliothèque SheetJS 0.18.5 chargée à la demande depuis cdnjs ; colonnes
  reconnues par leur titre ; même nom et prénom = mise à jour, sinon ajout ;
  colonnes inconnues signalées ; rien n'est écrit avant « Enregistrer les
  administratifs »). Vérifié dans Chromium (modèle, import xlsx) ; suite verte.

## Mise à jour du 23 octobre 2026 — DEV620 : réglages EPI, retirer une pièce ou une tenue

- Retour utilisateur : une pièce ajoutée par erreur ne pouvait pas être enlevée
  et bloquait l'enregistrement (« Pièce n°8 : code et libellé obligatoires »).
- Corrigé : bouton « Retirer » par pièce et par tenue (ligne non enregistrée :
  enlevée ; ligne enregistrée : désactivée, jamais supprimée) ; lignes laissées
  vides ignorées à l'enregistrement ; pièces vides ou retirées absentes des cases
  des tenues. Test complété ; suite complète verte.

## Mise à jour du 23 octobre 2026 — DEV620 : EPI, lot 2 (étiquettes fournisseur)

- Onglet « Étiquettes fournisseur » : vague, classes, filtre « seulement les
  étiquettes pas encore produites » ; aperçu ; téléchargement d'un ZIP d'un JPEG
  par élève, 9,50 × 4,85 cm à 144 dpi (539 × 275 px, densité JFIF 144 dpi), noms
  « Vague2_01.jpg »… dans l'ordre classe puis nom ; partie haute laissée libre
  pour le logo pré-imprimé ; NOM, Prénom, formation, promotion centrés.
- Les étiquettes téléchargées sont marquées produites (colonnes `Etiquette_le`,
  `Etiquette_lot` de `EUC_EPI_ESSAYAGES`) et ne sont plus proposées, sauf filtre
  décoché. Élèves hors Pronote inclus (rangés dans la classe du même nom).
- Réglages : formation et promotion sur l'étiquette par classe (colonnes
  `Libelle_etiquette`, `Promotion` de `EUC_EPI_CLASSES_TENUES`), valeurs proposées
  par défaut (« 1BTS CPRP » → « BTS CPRP », promotion selon le cycle).
- ZIP construit dans la page sans bibliothèque (`EUC_DEV620_zip_`, CRC32),
  vérifié par un lecteur ZIP standard dans les tests ; 7/7 DEV620, suite complète
  verte ; onglet piloté dans Chromium (données simulées).

## Mise à jour du 23 octobre 2026 — DEV620 : module EPI, lot 1 (réglages, vagues, essayage, élèves hors Pronote, administratifs)

- Autorisation utilisateur : création des tables EPI et d'une table des
  administratifs. Nouvelles tables créées au premier chargement :
  `EUC_EPI_PIECES`, `EUC_EPI_TENUES`, `EUC_EPI_CLASSES_TENUES`, `EUC_EPI_VAGUES`,
  `EUC_EPI_ESSAYAGES`, `EUC_ADMINISTRATIFS` ; pièces et tenues par défaut posées une
  fois (combinaison 1–4, blouson / pantalon / sans manches S–XXL, blouse 1–5,
  chaussures 35–48).
- Page `?page=epi-pfmp` (`EUC_DEV620_Epi.js`, `Epi_DEV620.html`), carte
  « EPI et étiquettes » de l'Administration, route ajoutée au contrôle de release.
  Onglets : Essayage (classe, vague, tenue de la classe ou par élève, une taille par
  pièce, professeur avec « appliquer à toute la classe », élèves hors Pronote puis
  rattachement), Vagues, Réglages (pièces, tailles, tenues, tenue de chaque classe),
  Administratifs. Fenêtre « nom et prénom » au démarrage (redemandée au
  rechargement) : « saisi par » et date écrits sur chaque essayage.
- Lecture seule de `EUC_ELEVES_PFMP` (élèves de l'année, actifs, non sortis),
  `Classes` et `EUC_PROFESSEURS_PFMP` ; aucune suppression.
- Tests : nouvelle suite `tests/run-dev620-epi-tests.js` (6 tests, Grist simulé
  strict, écriture interdite dans les tables Pronote) ; page pilotée dans Chromium
  avec des données simulées non nominatives.
- Reste (lots suivants) : étiquettes fournisseur (ZIP de JPEG 144 dpi par vague,
  filtre des étiquettes déjà produites), fiche de remise PDF, éditeur de modèles et
  badges, import Excel mémorisé.

## Mise à jour du 23 octobre 2026 — DEV610 : heures par formateur, toutes formations

- Page « Plannings par formation » : tableau « Heures par formateur — toutes
  formations » (une colonne par formation où des formateurs sont saisis, total de
  formation par formateur, formations complémentaires à part, heures sans
  formateur par formation), d'après les heures enregistrées. Lien « toutes
  formations → » depuis le récapitulatif d'un calendrier. Calcul des jours d'une
  formation mis en commun (`joursLigne`) avec le calendrier.
- Vérifié dans Chromium avec un jeu d'heures simulé ; suite complète verte.

## Mise à jour du 23 octobre 2026 — DEV610 : calendrier d'une formation, vacances visibles, saisie des formateurs

- Petites vacances toujours en noir dans le calendrier d'une formation (modèle
  annexe 32a), même si le jeune est en entreprise (remplace la règle du
  21 octobre) ; l'été reste non noirci. La grille du planning général est inchangée.
- Saisie des formateurs : l'après-midi reprend le formateur du matin, sauf case
  « différent » ; Entrée passe au matin du jour suivant ; plusieurs formateurs sur
  une demi-journée « F+G » (ou F+G+H) avec heures partagées à parts égales dans le
  récapitulatif par formateur (`EUC_DEV610_bilanHeures_`).
- Bureau formation entreprise et téléphone dans l'en-tête du calendrier.
- Formation complémentaire « 5 Star » : déjà gérée (type « Formation
  complémentaire », complément « 5 Star », heures à part du quota et du
  récapitulatif par formateur).
- Tests : 45/45 DEV610, suite complète verte ; vérifié dans Chromium (CAP peintre).

## Mise à jour du 23 octobre 2026 — DEV610 : passer du planning annuel au planning d'une formation

- Planning général : liste « Planning d'une formation » (formations de l'année,
  ordre du tableau) qui ouvre le calendrier choisi dans un nouvel onglet.
- Calendrier d'une formation : lien « ← Planning annuel » (même année, onglet
  Planning général), lien « Plannings par formation » et liste « Autre formation »
  pour passer directement à une autre formation.
- Vérifié dans Chromium (copie locale) ; suite complète verte.

## Mise à jour du 22 octobre 2026 — DEV610 : colonne Établissement / organismes, trait de début de septembre

- Colonne Établissement / organismes : établissement en gras et plus grand,
  organismes à la suite sur fond de la ligne ; à trois organismes (Bachelor, CQPM,
  mixités de BTS), le texte déborde sur les premières semaines au lieu d'être
  coupé ; hauteur de ligne inchangée.
- Trait de début de mois aussi sur la première semaine (septembre), jusqu'en bas.
- Suite complète verte ; PDF A3 vérifié dans Chromium.

## Mise à jour du 22 octobre 2026 — DEV610 : impression, colonne des noms coupée et légende sur deux pages

- Retour utilisateur : un bout de légende sur une page 2, et (aperçu) colonne des
  noms coupée à gauche. Reproduit avec 63 semaines (planning jusqu'en novembre) :
  le tableau dépassait de quelques pixels et, centré, était coupé des deux côtés.
- Corrigé : tableau aligné à gauche (un débordement ne peut plus couper les noms),
  marge de sécurité, et réajustement au passage effectif en mode impression
  (`matchMedia('print')`, largeur réelle de la page). Légende raccourcie sur une
  ligne : « Appel » une seule fois, « Jour férié », « Pont », « VFMP ». Noms des
  lignes plafonnés à 14 px pour rester entiers.
- PDF A3 vérifiés dans Chromium avec 63 semaines ; suite complète verte.

## Mise à jour du 22 octobre 2026 — DEV610 : lisibilité du planning imprimé (propositions A à I)

- Retour d'impression utilisateur (photos) : classes écrites petit, lignes
  difficiles à suivre, vacances noires dominantes, pavés de couleur peu lisibles,
  place perdue en bas quand des blocs sont décochés.
- A : à l'impression, hauteur de ligne et polices ajustées à la place disponible
  (jusqu'à 2 fois ; polices plafonnées pour rester dans les cases).
- B : quadrillage plus marqué, trait au début de chaque mois, bandeau de groupe
  renforcé. C : titre selon les blocs cochés (PFMP – STAGES, MIXITÉ, ALTERNANCE,
  FORMATION CONTINUE), bandeau encadré sur une ligne, année et téléphone du BFE en
  gros. D : une ligne sur deux grisée (par groupe). E : nombre de semaines dans les
  bandes selon la place (« PFMP 1ère · 4 sem. », « (4) »). F : vacances en gris
  moyen dans les lignes (en-tête inchangé). G : nom de la ligne répété à droite.
  H : colonne Établissement / organismes rétrécie. I : palette de couleurs franches
  (impression) ajoutée à l'onglet Couleurs et mise en page.
- Tests simulés : 44/44 DEV610, suite complète verte ; PDF A3 vérifiés dans
  Chromium (tous blocs, puis scolaire seul : lignes 1,7 fois plus hautes).

## Mise à jour du 22 octobre 2026 — DEV610 : plus de trait « placée à la main », fériés sur le numéro de semaine, pont encadré de noir

- Le repère « placée à la main » n'est plus dessiné du tout (écran et
  impression) ; l'information reste dans l'infobulle de la case (origine
  « Grille » ou « Tableau ») et la génération ne déplace toujours pas ces périodes.
- Jours fériés : un seul point rouge, dans la case du numéro de semaine ; survol :
  date complète (jour, quantième, mois, année) et nom du jour férié ; clic : liste
  des jours. Plus de points dans les cases Du / Au.
- Pont de l'Ascension : dates du lundi et du vendredi encadrées de noir.
- Suite complète verte. Non vérifié dans le navigateur de test (indisponible).

## Mise à jour du 22 octobre 2026 — DEV610 : repère « placée à la main » non imprimé

- Retour utilisateur : trait noir sous une période retouchée (1BTS MV Mixité,
  été) à l'écran et au PDF. C'est le repère de saisie « placée à la main » :
  désormais discret à l'écran (gris léger) et jamais imprimé, ni dans la légende
  imprimée. Test ajouté ; suite complète verte. Non vérifié dans le navigateur de
  test (indisponible).

## Mise à jour du 22 octobre 2026 — DEV610 : année et onglet retrouvés, bouton « Actualiser »

- Après un Ctrl+R, la page rouvre la dernière année consultée et le dernier onglet
  (mémoire du navigateur, sans effet si elle est indisponible).
- Bouton « Actualiser » : relit les données de l'année affichée sans recharger la
  page ; garde l'onglet, la version ouverte et la position dans la grille ;
  confirmation si des modifications ne sont pas enregistrées ; spinner, délai de
  90 s, état rétabli en erreur.
- Tests simulés : test de page ajouté, suite complète verte. Navigateur de test
  indisponible (Chromium headless ne démarre plus dans l'environnement) : non
  vérifié à l'écran avant publication.

## Mise à jour du 22 octobre 2026 — DEV610 : pont de l'Ascension, règle fixe

- Un pont saisi sur 3 jours ouvrés ou plus faisait de la semaine une semaine de
  vacances (colonne marquée, infobulle « Vacances »). `EUC_DEV610_marquerVacances_`
  ne classe plus jamais le pont de l'Ascension en semaine de vacances ; décision
  inscrite dans DECISIONS_METIER. Test complété (pont de 3 jours). Suite verte.

## Mise à jour du 22 octobre 2026 — DEV610 : pont de l'Ascension, une seule semaine encadrée, lignes intactes

- Retour utilisateur (2027-2028) : deux semaines encadrées et colonnes hachurées
  sur toutes les lignes. Cause : pont prévisionnel saisi du vendredi 26 au lundi
  29 mai 2028 (débordant sur deux semaines) et hachures « jours de vacances » du
  corps du tableau, qui masquaient même la couleur d'une période (PFMP 1 CAP).
- Corrigé : seul l'en-tête de la semaine du jeudi de l'Ascension est encadré
  (s'il existe un pont dans les vacances de l'année) ; plus aucune hachure dans
  les lignes ni dans la légende. Test ajouté ; suite complète verte.

## Mise à jour du 22 octobre 2026 — DEV610 : pont de l'Ascension encadré, bandes continues sur le pont

- Pont de l'Ascension : dates du lundi et du vendredi de la semaine encadrées de
  rouge dans l'en-tête, infobulle « Pont de l'Ascension (n j.) » ; légende
  « Pont (dates encadrées) ». Les fins et débuts de vacances ne sont pas encadrés.
- Une période qui traverse un pont ou des jours de vacances reste une bande
  continue (jours de vacances neutres dans le calcul des jours couverts) : fin du
  « Stage » coupé en « ge » des BTS.
- Écran : les colonnes Ligne / Établissement restent au premier plan quand on
  fait défiler la grille (les « A » et points ne passent plus dessus).
- Suite complète verte.

## Mise à jour du 22 octobre 2026 — DEV610 : carrés noirs du PDF, repères de comptage, appel en « A »

- Carrés noirs au PDF seulement (semaines partielles du CAP peintre, du Bachelor,
  de la 1 BAC PRO Mixité en semaine 22, triangle d'appel) : dégradés à parties
  transparentes, rendus noirs par certains lecteurs PDF. Remplacés par du blanc
  franc ; hachures des ponts opaques. Test : aucun dégradé transparent dans les
  styles de la grille.
- Repères de comptage : un point à chaque angle bas de semaine, bouts compris
  (4 semaines = 5 points).
- Appel de la première semaine : petit « A » violet dans l'angle haut gauche au
  lieu du triangle qui passait sous le libellé ; légende « A Appel (1re semaine) ».
- Tests simulés : 42/42 DEV610, suite complète verte ; PDF de la copie locale
  contrôlé en zoom.

## Mise à jour du 22 octobre 2026 — DEV610 : planning général, bandes fusionnées et semaines partielles

- Impression : bureau formation entreprise (BFE) et téléphone dans la ligne de
  titre ; légende sous le tableau ; tableau sur toute la largeur de la page A3 et
  centré ; réduction calculée sur une géométrie fixe (lignes de 18 px, colonnes de
  26 px, lignes de légende estimées), identique quel que soit l'écran ; libellés
  des lignes en 13 px. PDF de la copie locale : une page, rien de coupé.
- Grille : une suite de semaines entières du même type forme une bande (cases
  sans séparation, libellé centré, un point sur le bord du bas à chaque
  semaine pour compter) ; une semaine partielle n'est colorée que sur ses jours
  en entreprise (CAP peintre du mercredi au vendredi : 3/5 de la case), sans
  libellé répété ; pendant les vacances, semaines entières en bande. Les cases
  restent séparées pour la sélection.
- Tests simulés : 41/41 DEV610, suite complète verte.

## Mise à jour du 22 octobre 2026 — DEV610 : planning général sur une page, couleurs et pied de page saisis dans l'application

- Impression A3 : titre « PLANNING PFMP – STAGES – MIXITÉ – ALTERNANCE –
  FORMATION CONTINUE » et année / zone / génération / version sur une ligne ;
  légende en colonne à droite sur toute la hauteur ; réduction calculée sur la
  largeur et la hauteur restantes : tout le planning tient sur une page (PDF
  vérifié sur la copie locale : 1 page au lieu de 2).
- Le planning va au-delà du 31 août jusqu'à la fin de la formation la plus
  tardive (dates de formation, périodes des versions, année suivante), trois mois
  au plus ; les périodes de l'année suivante (Bachelor en septembre) s'y
  affichent en clair, non modifiables.
- Bandeau de groupe écrit en entier ; groupe « Formation continue et
  alternance » renommé une fois « Formation en alternance et continue » (nom
  exact seulement) ; case « Alternance (classe entière) ». Clé de cache des
  tables `EUC_DEV610_TABLES11`.
- Onglet « Couleurs et mise en page » : couleur par type de période (palette du
  planning PFMP – stages – mixité, vue hebdomadaire, ou code #RRGGBB), table
  `EUC_PLAN_COULEURS`, prioritaire sur Types_Planning dans la page, les
  calendriers et la colonne Couleur publiée ; pied de page « Bureau formation
  entreprise (BFE) » + téléphone direct (sans courriel), table
  `EUC_PLAN_PARAMETRES`. Aucun numéro n'est connu : à saisir par l'utilisateur.
- Ligne scolaire : n'affiche que son établissement ; une ligne scolaire proposée
  depuis Pronote ne reprend plus les organismes de la classe (cause des
  « LGT · CFA RAN · CFAI » des 2BTS CPI et CPRP).
- Tests simulés : 41/41 DEV610, suite complète verte.

## Mise à jour du 21 octobre 2026 — DEV610 : génération visible, tableau des périodes replié, regroupement des semaines

- « Générer depuis les règles » semblait sans effet : son résultat (changements
  proposés, Appliquer / Annuler) s'affichait sous la grille du Planning général,
  invisible depuis les autres onglets. Il s'affiche désormais en haut de la page
  quel que soit l'onglet ; « Aucun changement » explique ce que la génération
  touche (lignes scolaires, périodes issues d'une règle ou reprises ; jamais les
  périodes de la grille ou du tableau).
- Onglet Périodes : lignes repliées par défaut (nom, nombre de périodes, première
  et dernière date) ; clic sur le nom pour déplier ; « Tout déplier / Tout
  replier ». « Regrouper les semaines accolées (n) » fusionne les périodes du
  même type séparées seulement par un week-end ou un jour férié
  (`EUC_DEV610_regrouper_`), annulable. Copie locale : 1 BAC PRO Mixité passe de
  40 à 11 périodes.
- Nom des lignes sans répétition du groupe (« 1 BAC PRO Mixité »).
- Tests simulés : 40/40 DEV610, suite complète 1079/1079.

## Mise à jour du 21 octobre 2026 — DEV610 : « Grist indisponible ou requête refusée » à l'enregistrement de l'organisation

- Cause : les colonnes `Annee_debut`, `Annee_fin` et `Sections` (@1114) ne sont
  ajoutées à `EUC_PLAN_LIGNES` qu'au contrôle des tables, mis en cache 6 h ; le
  cache posé depuis @1111 l'a empêché, et l'écriture visait des colonnes
  inconnues de Grist (400).
- Corrigé : `EUC_DEV610_colonnesLignes_` crée toute colonne manquante d'après la
  définition complète de la table (`EUC_DEV610_defLignes_`, plus de liste à part),
  au chargement et avant chaque enregistrement de l'organisation ; clé de cache
  portée à `EUC_DEV610_TABLES9`. Le Grist simulé des tests refuse désormais une
  colonne inconnue d'une table du générateur ; test de non-régression qui échoue
  sans la correction. Suite complète verte.

## Mise à jour du 21 octobre 2026 — DEV610 : enregistrement de l'organisation bloqué par TPEEB

- Constat utilisateur : « Enregistrer l'organisation » refusé (« Ligne TPEEB :
  calendrier à choisir dans la liste »). La ligne retirée TPEEB, masquée de
  l'écran depuis @1111, était encore envoyée avec son ancien calendrier.
- Corrigé : la page n'envoie plus les lignes retirées ; le serveur accepte une
  ligne masquée à un ancien calendrier sans le réécrire (une ligne affichée
  reste contrôlée). Test ajouté (38/38 DEV610), suite complète verte.

## Mise à jour du 21 octobre 2026 — DEV610 : années de validité des formations et mixités par filière

- Années de validité : colonnes `Annee_debut` / `Annee_fin` de `EUC_PLAN_LIGNES`
  (« de … à … » dans « Organisation du tableau »). Une ligne n'apparaît que sur
  les années comprises (`EUC_DEV610_ligneDeLAnnee_`) : grille, tableau des
  périodes, plannings par formation, génération, reprise et publication. Sans
  bornes : toutes les années. Une ligne ajoutée à la main ou depuis Pronote
  commence à l'année consultée. Une formation qui ferme reçoit une dernière
  année au lieu d'être désactivée : les années passées la gardent.
- Mixités par filière : colonne `Sections` (filières couvertes). Cochées : la
  mixité couvre ces lignes scolaires ; aucune cochée : section lue dans le code
  (MIX_1BTS_CPI → CPI) ou, pour une mixité créée à la main, « le reste » du
  groupe. Nom proposé : « 1 BAC PRO Mixité », « 1 BAC PRO Mixité MP3D MT »,
  « 1 BAC PRO Mixité (autres filières) » ; suivi automatiquement tant qu'il n'a
  pas été modifié. Alertes : filière couverte deux fois, deux mixités « le
  reste ». Logos et intitulé du diplôme d'une mixité d'après les classes de ses
  filières (`EUC_DEV610_classesDesFilieres_`).
- Tests simulés : 2 tests ajoutés (37/37 DEV610), suite complète 1076/1076.
  Onglet Organisation piloté dans Chromium sur la copie locale (filières,
  nom automatique, nouvelle ligne datée, TSEC hors de l'année masqué de la
  grille).

## Mise à jour du 21 octobre 2026 — DEV610 : grille et tableau des périodes, saisie dans les deux sens

- Vérifié dans Chromium (copie locale, ligne « 1 BAC PRO Mixité ») : une période
  placée dans la grille apparaît aussitôt dans le tableau (semaines accolées
  regroupées) ; une date changée dans le tableau redessine aussitôt la grille.
  Les deux vues modifient la même version, enregistrée par « Enregistrer la
  version ».
- Corrigé : une période prolongée dans le tableau sur une autre période du même
  type de la même ligne créait un chevauchement ; elle est désormais fusionnée
  avec elle (message affiché).

## Mise à jour du 21 octobre 2026 — DEV610 : périodes en entreprise pendant les vacances

- Rappel métier (utilisateur) : les jeunes en mixité ont, en plus des PFMP
  communes aux scolaires, des périodes en entreprise sur les vacances scolaires,
  autour d'elles, en fin d'année et l'été.
- Calendrier d'une formation : un jour de vacances couvert par une période en
  entreprise (ENT., PFMP, stage) s'affiche « en entreprise » (vert de la charte)
  avec l'infobulle « Vacances … · en entreprise » ; sans période, les petites
  vacances restent noires et l'été blanc. La grille et la saisie acceptaient déjà
  des périodes sur les semaines de vacances.
- Tests simulés : test de la charte complété (Noël et été, avec et sans période),
  suite complète verte.

## Mise à jour du 21 octobre 2026 — DEV610 : mixités nommées, sans classe ; lignes inactives masquées

- Mixités renommées par niveau et section (« 1 BAC PRO Mixité », « T BAC PRO
  Mixité », « 1BTS CPI Mixité », « 2BTS CPRP Mixité », « 1BTS MV Mixité »…) :
  `EUC_DEV610_libelleMixite_`. Les anciens noms par défaut (« Mixité »,
  « Mixité CPI »…) sont renommés une fois au chargement ; un nom saisi n'est
  jamais touché. « Appliquer les noms Pronote » suit la même règle. Clé de cache
  des tables portée à `EUC_DEV610_TABLES8` pour lancer ce renommage.
- Mixités sans classe rattachée : les apprentis sont suivis dans leurs classes
  scolaires. Onglet « Lignes et classes » sans sélecteur pour les mixités ;
  publication et reprise ignorent un éventuel rattachement de mixité ; une
  période en entreprise d'une mixité n'est pas publiée (la ligne scolaire la
  publie) et ne déclenche plus d'alerte « sans classe ». Logos des mixités :
  section lue dans le code de la ligne.
- Lignes inactives masquées dans « Lignes et classes » (case « Afficher les
  lignes inactives ») ; lignes retirées du modèle (TPEEB, anciennes mixités
  CPI-CPRP) masquées dans « Organisation du tableau ». Pas de suppression.
- Tests simulés : 35/35 DEV610, suite complète verte ; onglets vérifiés dans
  Chromium sur la copie locale.

## Mise à jour du 21 octobre 2026 — DEV610 : vocabulaire « Classe entière » / « Formation continue »

- Planning général : cases « Classe entière » et « Formation continue » (au lieu
  de « Formation continue et alternance » et « Formations GRETA »). Une ligne est
  en formation continue d'après la modalité de ses classes dans la table Classes,
  sinon d'après le profil par défaut du suivi des apprentis
  (`EUC_DEV579_profilDefaut_` : seul le TPMMA est en formation continue ; TPEEB,
  MELEC G, CQPM en classe entière GRETA). Titre des calendriers : « Formation
  continue » pour le TPMMA seulement. Libellés d'affichage uniquement : les codes
  (CLASSE_ENTIERE, FORMATION_CONTINUE) et le suivi des apprentis ne changent pas.
- Le bandeau de groupe « Formation continue et alternance » est une donnée de
  `EUC_PLAN_LIGNES`, modifiable dans « Organisation du tableau ».
- Tests simulés : 34/34 DEV610, suite complète verte ; cases vérifiées dans
  Chromium sur la copie locale (TPMMA seul en formation continue).

## Mise à jour du 21 octobre 2026 — DEV610 : publication complète, Planning_Periodes remise au propre

- Décision utilisateur : la saisie se fait dans la page Plannings ;
  `Planning_Periodes` est gardée (conventions et affectations y pointent par
  numéro) mais n'est plus saisie à la main.
- `EUC_DEV610_diffPublication_` réécrit : toutes les lignes actives et tous les
  types (sauf formations complémentaires). Chaque ligne existante de l'année est
  rattachée comme à la reprise (Ligne_planning, classes, classe PFMP, libellés),
  appariée par type (mêmes dates, sinon la plus proche) et remise au propre sur
  place : type exact de Types_Planning, Classes_concernees du rattachement,
  Formation, Niveau, Classe_PFMP, Ligne_sheet, Ligne_planning, couleur
  (`EUC_DEV610_champsPropres_`, écarts sur valeurs brutes : un espace compte).
  En trop : désactivées. Non rattachées : laissées telles quelles et listées.
  Ligne sans classe rattachée : périodes en entreprise non publiées, lignes
  existantes laissées. L'aperçu compte les dossiers de convention et
  affectations qui pointent vers chaque ligne modifiée ou désactivée.
- Simulation sur la copie locale du 9 octobre : 48 créations (copies des
  mixités CPI / CPRP séparées), 366 lignes remises au propre (types « Stage
  BTS », « Visite », « PFMP TCAP » normalisés ; classe ajoutée aux 62 lignes du
  CAP peintre et aux 44 du TSEC ; aucune classe de PFMP changée), 1 doublon
  désactivé (examen Bachelor n° 132), stage 1BTS Mixité MV laissé (ligne sans
  classe). Une seconde publication ne trouve plus rien à corriger.
- Tests simulés : test de publication complète réécrit et test de publication
  mis à jour (la VFMP absente de la version est désactivée), 33/33 DEV610, suite
  complète verte. Aucune publication réelle exécutée : elle reste à lancer par
  l'utilisateur depuis l'onglet Publication.

## Mise à jour du 21 octobre 2026 — DEV610 : tableau des périodes par ligne et recopie des dates

- Onglet « Périodes » : toutes les lignes actives du planning apparaissent dans
  l'ordre du tableau, même sans période (« Aucune période »), avec « Ajouter »
  par ligne ; les périodes d'une ligne inactive ou retirée sont listées à part.
  Avant, le tableau ne montrait que les lignes ayant des périodes, triées par
  code, et semblait s'arrêter à la TRSP.
- « Recopier ces dates… » sur une ligne : recopie ses périodes vers les classes
  cochées (par défaut les classes du même groupe et du même calendrier, ex.
  toutes les 1 BAC PRO hors mixité). Périodes en entreprise seulement (PFMP,
  P.dif., stages, ENT.) ou toutes ; les périodes de même genre des cibles sont
  remplacées (nombre affiché avant), les copies sont « placées à la main ».
  « Annuler la recopie » rétablit l'état précédent. Calcul pur
  `EUC_DEV610_recopier_`, rien n'est écrit avant « Enregistrer la version ».
- Tests simulés : 33/33 DEV610, suite complète verte. Page pilotée dans Chromium
  (copie locale) : toutes les lignes affichées, recopie 1MVA → 7 classes de
  1 BAC PRO, annulation, filtre d'une ligne. Non vérifié avec le compte réel.

## Mise à jour du 21 octobre 2026 — DEV610 : bilan de la reprise de Planning_Periodes

- Onglet « Périodes » de la page Plannings : bouton « Contrôler la reprise »
  (lecture seule) et bilan affiché après chaque reprise. Chaque ligne de
  `Planning_Periodes` de l'année y figure avec son résultat : placée (ligne du
  planning et moyen de correspondance : Ligne_planning, classes, classe PFMP,
  ancien libellé Formation / Niveau), non placée (raison), en double, classe de
  test, inactive, type ou dates manquants, ou absente de la version ouverte.
  Les lignes du planning sans aucune période sont signalées. Une période non
  placée se place dans une ligne choisie ; une période absente se remet dans la
  version (une à une ou toutes). Rien n'est écrit dans Grist avant
  « Enregistrer la version ».
- Cas réel constaté sur la copie locale du 9 octobre : les 44 périodes du TSEC
  (ENT., appel, visites, conseils, examen) sont reprises par l'ancien libellé
  « Ducretet / TSEC » ; une version enregistrée sans elles explique un
  calendrier TSEC tout orange.
- Tests simulés : test de reprise complété (bilan par ligne, doublon, inactive,
  test, correspondance par libellés), suite complète 1071/1071. Page pilotée
  dans Chromium sur la copie locale : contrôle, filtre, « Remettre »,
  « Remettre les 44 absentes », placement à la main conservé au contrôle
  suivant, erreur Grist simulée (bouton rétabli). Non vérifié avec le compte
  réel de l'utilisateur.

## Mise à jour du 20 octobre 2026 — DEV610 lot B : heures, formateurs et formation complémentaire (CAP peintre)

- Calendrier d'une formation (`?page=plannings-pfmp&vue=ligne&ligne=…`) :
  heures par demi-journée : journées de 8 h (4 + 4) pour le CAP peintre, de
  7 h (4 + 3) pour toutes les autres formations, mixités comprises (décision
  du 20/10/2026) ; modifiables pour la ligne puis jour par jour, avec un choix
  rapide « 8 h / 7 h / ½ journée de 4 h / aucune heure » (case vide = défaut), total
  de l'année comparé au quota (proposé : CAP 450 h, BAC PRO / BTS 675 h pour
  les classes entières ; modifiable), heures du mois dans le pied du
  calendrier. Clic sur un jour : la ligne correspondante de la saisie.
- Formateurs (activés par défaut pour le CAP peintre, case à cocher pour les
  autres) : initiales du matin et de l'après-midi, affichées dans les cases ;
  récapitulatif imprimable par formateur avec deux totaux séparés (formation
  et 5 Star) et une ligne « Sans formateur » pour les heures non attribuées.
- Type de période « Formation complémentaire » avec complément de libellé
  (« 5 Star » proposé), placé dans la grille ou le tableau des périodes,
  en orange par défaut. Ses jours sont comptés à part, hors quota, et ne sont
  jamais publiés dans `Planning_Periodes` (ce n'est pas une période en
  entreprise).
- Stockage : nouvelle table `EUC_PLAN_HEURES` (une ligne par formation et par
  date, vidée et jamais supprimée quand un jour revient au défaut) ; colonnes
  `Heures_matin`, `Heures_apres_midi`, `Quota_heures`, `Formateurs` ajoutées à
  `EUC_PLAN_LIGNES`. Aucun changement de `Planning_Periodes`.
- Tests simulés : 3 tests DEV610 ajoutés (29/29). Page pilotée dans Chromium
  sans tête avec un serveur simulé : calendrier, totaux, 5 Star à part,
  récapitulatif, spinner puis succès, erreur et délai dépassé (bouton rétabli,
  modifications gardées), grille et ligne scolaire sans erreur.

## Mise à jour du 20 octobre 2026 — 1 BTS MV à 5 semaines (@1096)

- Confirmé par l'utilisateur : 1 BTS MV et 2 BTS MV font 5 semaines. Règle par
  défaut du 1 BTS MV corrigée (commit `f83cab3`), test DEV610 adapté, suite
  1062/1062, version immuable `@1096`, 31/31 routes. Les règles déjà
  enregistrées dans Grist pour une année ne sont pas modifiées.
- Précisions du lot B consignées dans `PLAN_PROCHAIN_LOT.md`.

## Mise à jour du 20 octobre 2026 — correctifs de l'audit de performance 2 et 3

- Repris de l'audit hors ligne du 14 octobre (dossier local `audit_perf/`,
  non versionné). Le correctif 4 avait déjà été livré en DEV570 (@964).
- **Correctif 2, tableau de bord apprentis** (`Apprentissage_PFMP_V190X.html`) :
  un seul `EUC_DEV545_dashboardLive` en vol ; les demandes reçues pendant le
  calcul sont fusionnées en une relance finale ; réponse d'une autre année
  ignorée ; verrou libéré après 90 s ; plus de `EUC_DEV192_getDashboard`
  doublon au chargement. Harnais de l'audit sur le code actuel : rafale
  « chargement + 4 demandes » 5 appels simultanés → 1 en vol + 1 relance.
- **Correctif 3, invalidation du cache famille** (`EUC_DEV456_familyCacheDrop_`) :
  une lecture `getKeys()` puis suppression des seules clés présentes, au lieu
  de 122 `deleteProperty` ; repli sur l'ancienne boucle si `getKeys()` échoue.
  Vérifié : même état final des ScriptProperties (122 → 3 suppressions dans
  le cas testé).
- **Correctif 1 non appliqué** : décomptes de l'accueil du suivi calculés au
  clic ; il dépend de la décision D1 (règle DEV331 ou DEV333/DEV336) et d'un
  fichier du socle `18addab`.
- Tests : ciblés (DEV449, DEV577, DEV456, DEV504, DEV462, DEV463, DEV484,
  DEV513) et suite complète 1062/1062.
- Publié : commit `0c60cc9` en version immuable `@1095` sur les deux Web Apps
  vertes, contrôle HTTP 31/31 routes.
- Non vérifié dans le navigateur : `apprentis.loucodi.fr` affiche « Lien
  d'accès requis » sans la clé Atrium (mode EXIGEE) et le navigateur intégré
  n'est pas connecté au compte du lycée. À contrôler avec le lien Atrium :
  onglet Réseau, un seul `EUC_DEV545_dashboardLive` au chargement et aucun
  `EUC_DEV192_getDashboard`. Aucun parcours métier réel exécuté.

## Mise à jour du 20 octobre 2026 — DEV610 plannings annuels (lot A) publié (@1084)

- Nouvelle page `?page=plannings-pfmp` (Administration › Paramétrage global ›
  Plannings annuels), commit `9aeec9a` sur `codex/dev570-book-familles`. Elle
  remplace, pour les calendriers scolaires, l'outil Google Sheets « Planning
  PFMP et autres dates EK » : matrice semaines × lignes, règles par année
  (durée + ancrage), saisie par sélection de cellules, versions, aperçu puis
  publication dans `Planning_Periodes` avec `Classes_concernees`. Modèle validé
  par l'utilisateur : `Documentation/PROPOSITION_GENERATEUR_PLANNINGS.md`.
- Tests simulés : 18 tests DEV610 (dont reproduction des 52 périodes
  scolaires 2026-2027 à partir des règles, 51 identiques et un écart 1 BTS MV
  à trancher), suite complète 1053/1053. Page pilotée dans Chromium sans tête
  avec un serveur simulé : sélection, placement, scission, régénération sans
  doublon, spinner, erreur, délai dépassé, aperçu prévisionnel.
- Publication verte : premier essai bloqué par le jeton clasp (`invalid_rapt`),
  rien poussé ; second essai réussi, version immuable `@1084` sur les deux Web
  Apps vertes, contrôle HTTP 31/31 routes dont `plannings-pfmp`.
- Correctif `3035038` publié en `@1085` (31/31 routes) : les vacances
  prévisionnelles 2027-2028 et 2028-2029, décochées « Actif » dans Grist,
  étaient ignorées ; les alertes d'une année restaient affichées après un
  changement d'année. Vacances aussi reconnues par leurs dates.
- Premier chargement par l'utilisateur : tables `EUC_PLAN_*` créées dans Grist.
- Correctif `c95e65c` publié en `@1087` (31/31 routes) : les T CAP publiées
  n'étaient pas reprises ; la reprise retrouve maintenant la ligne par la classe
  PFMP quand la classe est inactive ou non rattachée, propose ces classes au
  rattachement, liste les périodes non reprises avec leur raison, et un bouton
  « Reprendre le calendrier publié » relance la reprise dans une version.
- `56ecdaf` (`@1089`) : planning complet (scolaire, mixité, classes entières
  CFA / CFAI, bloc GRETA), lignes repérées par Formation / Niveau et jamais par
  `Ligne_sheet`, rangées Du / Au, semaines fériées en rouge, impression A3.
- Calibrage de `Planning_Periodes` (accord de l'utilisateur du 20 octobre 2026),
  lancé depuis « Lignes et classes » : colonne `Ligne_planning` (référence vers
  `EUC_PLAN_LIGNES`), Formation / Niveau / Ligne_sheet recopiés par formule
  déclenchée, Type en liste déroulante, ligne renseignée sur les périodes
  existantes avec aperçu ; cas douteux listés, jamais écrits.
- Onglet « Organisation du tableau » : l'ordre du planning se règle par
  glisser-déposer (ou ↑ ↓) sur toutes les lignes, mixités placées sous leurs
  classes ; groupe, libellé, calendrier (liste de 4 valeurs, aussi en liste
  dans Grist), Formation / Niveau, classe PFMP et règles éditables ; les
  classes Pronote sans ligne sont proposées à leur place. Aucune suppression.
- Administration : vignette « Plannings » (bloc transversal) avec Planning
  général, Plannings par formation et sous-bloc « Paramétrage plannings »
  (organisation, règles, lignes et classes, jours particuliers, versions).
  Calendrier individuel d'une formation (mois en colonnes, jours en lignes,
  jours au lycée et en entreprise, estimation à 7 h par jour). Bouton
  « Appliquer les noms Pronote » et « Ajouter une classe à la main » (classe
  pas encore dans Pronote : affichée, non publiée tant qu'elle n'existe pas).
- Correctif majeur : Grist refuse (400) une écriture groupée dont les lignes
  ne portent pas les mêmes colonnes ; toutes les écritures du générateur sont
  regroupées par jeu de colonnes (`EUC_DEV610_ecrire_`). C'était la cause de
  l'erreur de chargement et de la mise à jour des lignes jamais appliquée.
- Modèle des lignes v2 : libellé affiché = nom Pronote (ou « Mixité … »),
  établissement support (LP / LGT) et organismes (CFA RAN, CFAI, GRETA,
  Ducretet) par ligne, affichés dans le planning ; mixités CPI et CPRP
  séparées (anciennes périodes communes dupliquées à la reprise, copiées au
  calibrage) ; ligne TPEEB unique retirée ; formations GRETA dans « Formation
  continue et alternance » avec un filtre « Formations GRETA ».
- Calendrier d'une formation : dates de début et de fin par formation et par
  année (`EUC_PLAN_FORMATIONS`), jours hors formation grisés sauf période
  saisie, vacances toujours visibles, événements (visite, appel, conseil…) aux
  couleurs de `Types_Planning`, colonne H par mois et total annuel en bas à
  droite, titre et sous-titre modifiables (« Formation Bachelor IP »,
  « Formation en alternance · LGT · CFAI »), mois étendus jusqu'à la fin de la
  formation, quota Bachelor 455 h. Planning général : jour férié signalé par un
  point rouge dans Du / Au (liste au clic), plus aucune allusion dans les cases.
  Onglet « Années et vacances » : création des années futures, vacances
  officielles ou prévisionnelles saisies dans la page (proposition d'après
  l'année précédente), retrait sans suppression.
- `fa1f8fa` publié en `@1103` (31/31 routes) : calendrier d'une formation sur le
  modèle de l'annexe 32a du CFA (charte des couleurs de la légende, D | J | H et
  H / P, petites vacances en noir, été non noirci, totaux, page A4 paysage).
- Calendrier d'une formation : mois affichés du début à la fin de la formation
  (au-delà de l'été : périodes, vacances et fériés de l'année suivante), en-tête
  « CALENDRIER 2026-2027 — ZONE B » puis intitulé du diplôme
  (`EUC_CLASSES_DIPLOMES_PFMP`, modifiable), logos par organisme
  (`EUC_PLAN_LOGOS`, réduits à 480 × 160 px dans la page) : porteur à gauche
  (GRETA, sinon CFA RAN) puis associés, lycée toujours à droite. Périodes d'une
  version admises jusqu'à trois mois après la fin de l'année.
- Navigation dans le navigateur et parcours métier sur le vert : non exécutés,
  le navigateur intégré n'est pas connecté au compte Google du lycée (page
  « Connexion administration PFMP »). Aucune table Grist créée à ce stade :
  elles le seront au premier chargement de la page par l'administration.
  Aucune publication dans `Planning_Periodes`.

## Mise à jour du 19 octobre 2026 — DEV601 répertoire entreprises plein écran et mis en cache

- Le répertoire transversal des entreprises et contacts occupe désormais toute
  la fenêtre : barre d’outils fixe, tableau défilant sur toute la hauteur et
  en-têtes de colonnes conservés à l’écran.
- Son ouverture réutilise la liste agrégée et révisionnée du Book au lieu de
  recalculer l’intégralité de l’historique Grist. Après le premier chargement,
  fermer puis rouvrir le répertoire dans la même page ne déclenche plus aucun
  appel serveur ; recherche et export restent traités localement.
- Aucun accès à la production Grist, aucune écriture métier et aucun
  déploiement n’ont été effectués pendant ce correctif.

## Mise à jour du 16 octobre 2026 — DEV572 à DEV574 publiés (@975), clé exigée

- **Clé des liens enseignants exigée** (mode EXIGEE activé par Rudy) : sans le
  lien Atrium, suivi, apprentis et pages techniques affichent « Lien d'accès
  requis » ; book et carte des familles, accès PP et QR restent ouverts
  (contrôle sans clé du 16/10). Les liens internes (« Accueil PFMP », retour
  au suivi, book) emportent le jeton (`f5f0cc9`).
- **DEV572 books** : plus de chargement de la liste à l'ouverture ; filtres
  livrés avec la page et toujours complets ; liste complète de l'année
  calculée une fois par révision des données, partagée par tous, filtrée en
  mémoire ; la carte réutilise la même liste.
- **DEV573 sonde** `?page=sonde-performance` (durées seules).
- **Diagnostic de lenteur (mesuré)** : chaque appel au serveur paie environ
  1 s par Mo de code du projet avant toute exécution. Projet vide 0,65–1,3 s ;
  notre code complet 3,1–6,6 s ; notre code ne s'exécute qu'en 0,1 s. Le
  nombre de fichiers ne compte pas, seul le volume.
- **DEV574 allègement** (à chaque construction du paquet) : minification
  sans renommage, puis retrait des fonctions et modèles cités nulle part
  (`scripts/strip-dead-code.js`). Code serveur 2,63 Mo → 1,70 Mo. Bac à sable :
  70 routes et 410 fonctions des pages identiques. Production @975 : sonde
  2,2–3,6 s (médiane ~3,2 s) contre 3,2–4,9 s (~4 s) avant.
- Projets Apps Script de test « TEST PERF PFMP … - a supprimer » créés dans le
  Drive de Rudy pour les mesures (sans accès Grist).
- Défauts relevés, non traités : `Sans_Convention_PFMP_V368.html` appelle des
  fonctions `EUC_DEV420_*` absentes du projet ; points de carte aberrants
  (golfe de Guinée) à corriger dans le géocodage.

## Mise à jour du 15 octobre 2026 — DEV571 correctif carte du book professeurs (@966)

- Régression @965 signalée par Rudy : avec le lien Atrium, la carte du book
  professeurs affichait « Accès réservé aux personnels authentifiés ». Le
  verrou laissait passer les fonctions publiques (`EUC_DEV538_mapData`) sans
  lire le jeton enseignant. Le jeton est désormais lu en premier (test
  ajouté, `17/17`). Commit `e3c893e` publié en `966`, `30/30` routes.
- Constat : la session par `Session.getTemporaryActiveUserKey()` ne suffit pas
  pour un enseignant anonyme ; le jeton signé ajouté aux appels et le
  paramètre `acces` transmis par les enveloppes sont les vrais supports.

## Mise à jour du 15 octobre 2026 — DEV571 verrou d'accès publié (@965)

- Chaque appel `google.script.run` est contrôlé à l'entrée de l'exécution par
  `ZZ_EUC_ACCES_Verrou.js`, chargé en dernier. Les 569 fonctions appelables
  qu'aucune page n'utilise sont réservées aux administrateurs et au
  propriétaire (déclencheurs). La liste des fonctions utilisées par les pages
  (`ZZ_EUC_ACCES_Liste.js`, 410 fonctions dont 26 publiques) est régénérée à
  chaque construction du paquet par `scripts/generate-acces-liste.js`.
- Mode **TRANSITION** actif : les pages enseignants fonctionnent sans clé ;
  leurs appels sans clé sont notés au journal (cache, 6 h).
- Nouvel écran Paramétrage → **Liens d'accès** (`liens-acces-pfmp`, réservé à
  ADMIN_PFMP et DDFPT) : génération de la clé (empreinte SHA-256 seule
  stockée), liens Atrium, bascule **EXIGEE**, journal. En mode EXIGEE, les
  pages enseignants et d'audit exigent la clé ; QR, formulaire, book des
  familles et accès PP restent ouverts. Avec la clé, les enseignants sans
  compte reçoivent la vue professeurs du book.
- Enveloppes `pfmp.loucodi.fr` (`072c0f6`) et `apprentis.loucodi.fr`
  (`3583d36`) : transmettent le paramètre `acces` à chaque page.
- Le constructeur du paquet se place dans le dépôt (publication possible
  depuis n'importe quel dossier, `cbca861`).
- Suite complète `923/923` (lancée par Rudy), commit `cbca861` publié en
  version immuable `965`, `30/30` routes. Contrôle navigateur anonyme : suivi
  enseignants (décomptes) et book des familles inchangés.
- Reste à faire par Rudy : générer la clé, remplacer les liens Atrium, tester
  en fenêtre privée, puis « Exiger la clé ».

## Mise à jour du 15 octobre 2026 — DEV570 publié sur le site en ligne (@964)

- Le book des élèves et familles (`book-entreprise.loucodi.fr`) ne propose plus
  le lien « ← Retour au suivi PFMP » ni son séparateur : ils sont masqués par
  défaut et retirés du DOM côté familles.
- Le lien n'est révélé que lorsque le serveur l'autorise explicitement
  (`retourSuivi`), c'est-à-dire quand un personnel sans compte du domaine
  arrive par la route `book-entreprises-public-pfmp` depuis le suivi et
  retombe sur la vue familles. La vue personnels garde son fil
  « Suivi des PFMP › Book des entreprises ».
- Nouveau test DEV538 « le book des familles ne propose jamais de lien vers le
  suivi enseignants » ; la suite complète passe `907/907`.
- Le commit exact `fb34e1207b27cd246fd0f92304744659e8297e9e` est publié sur les
  deux Web Apps vertes dans la version Apps Script immuable `964`; le contrôle
  automatisé valide `30/30` routes. La tentative précédente (@963) avait été
  annulée automatiquement après un contrôle HTTP sans réponse réseau
  (`HTTP 0`) sur toutes les routes ; le contrôle relancé seul sur @962 était
  à `30/30`, d'où la nouvelle publication.
- Contrôle navigateur : lien absent sur `book-entreprise.loucodi.fr`, fil de
  retour présent dans le book ouvert depuis `pfmp.loucodi.fr`.

## Mise à jour du 14 octobre 2026 — DEV569 publié sur le site en ligne (@962)

- Le diagnostic historique `DEV.141` n'est plus visible sur la page élève. La
  page QR publiée porte désormais clairement `DEV.569`.
- Après tout échec apparent d'enregistrement ou dépassement du délai, le client
  relit l'état du dossier côté serveur. Si l'écriture avait finalement abouti,
  l'écran affiche « Informations déjà enregistrées », restitue le numéro
  existant et ne rejoue aucune écriture.
- Si aucun enregistrement n'est confirmé, les échecs de validation SIRET et de
  sauvegarde n'exposent plus les messages techniques à l'élève. La consigne
  unique est : « L'enregistrement est impossible en ligne. Veuillez passer au
  bureau G205 pour déposer votre convention. »
- La reconnaissance d'un dossier déjà saisi précède désormais les restrictions
  de période et l'exigence d'une nouvelle session de saisie. Un ancien QR déjà
  finalisé peut donc confirmer le succès au lieu d'afficher un faux échec.
- Les tests ciblés QR passent `15/15` et la suite complète `906/906`. Le commit
  exact `b54a636af4d788b7b634e089c50d39befc2d0ca2` est publié sur les deux Web
  Apps vertes existantes dans la version Apps Script immuable `962`; le
  contrôle automatisé valide `30/30` routes.
- Le contrôle navigateur en lecture seule confirme `DEV.569`, l'absence du
  diagnostic visible `DEV.141` et l'absence d'erreur de console. Aucun dossier
  élève ni SIRET réel n'a été utilisé : la relecture après une véritable
  écriture reste à confirmer lors de la prochaine saisie légitime.

## Mise à jour du 14 octobre 2026 — DEV568 publié sur le site en ligne (@961)

- Les boutons de vérification, de recherche SIRET/NIS et d'enregistrement de
  la page QR affichent désormais immédiatement un spinner et un libellé
  d'attente sur téléphone comme sur ordinateur. Ils sont verrouillés contre le
  double clic, puis restaurés en succès, erreur ou dépassement du délai client
  (20 secondes pour la recherche, 30 secondes pour l'enregistrement).
- L'enregistrement est maintenant idempotent côté serveur. Un accès déjà
  enregistré renvoie son numéro existant sans nouvelle écriture ni nouvel
  effet annexe. Un verrou serveur, suivi d'une relecture juste avant
  l'écriture, protège aussi contre deux requêtes simultanées.
- La réponse au téléphone n'attend plus la reconstruction complète du snapshot
  applicatif. La préparation des notifications lit directement le dossier et,
  lorsque l'envoi automatique est désactivé, s'arrête avant les jointures
  lourdes. La reconstruction différée reste couverte par la récupération
  planifiée existante.
- Les tests ciblés passent respectivement `13/13`, `10/10` et `14/14`, et la
  suite complète `904/904`. Le commit exact
  `b4754197b19db14dd100e06dfc42837e0f697b96` est publié sur les deux Web Apps
  vertes existantes dans la version Apps Script immuable `961`; le contrôle
  automatisé valide `30/30` routes.
- Le contrôle navigateur en lecture seule confirme que la route QR verte
  publiée charge `DEV.568` sans erreur de console. Aucun SIRET réel, aucun
  enregistrement de convention et aucun courriel n'ont été rejoués pendant le
  contrôle ; le parcours d'écriture réel reste donc à confirmer sur la
  prochaine saisie légitime.

## Mise à jour du 14 octobre 2026 — DEV567 publié sur le site en ligne (@960)

- Le parcours QR ne dépend plus de la conservation aléatoire d'une réponse
  officielle SIRET dans `CacheService` entre la recherche et le clic sur
  « Enregistrer ». La réponse déjà contrôlée est accompagnée d'une preuve
  serveur signée, liée au SIRET et bornée à une heure, puis revérifiée côté
  serveur avant toute écriture.
- Une preuve modifiée, réutilisée avec un autre SIRET ou expirée est refusée.
  En l'absence de preuve et de cache, l'interface demande maintenant de
  relancer la recherche SIRET au lieu d'affirmer à tort que l'entreprise est
  absente de la base officielle.
- La page QR publiée affiche `DEV.141`. Le contrôle navigateur non destructif
  confirme son chargement avec un identifiant technique inexistant et ne
  relève aucune erreur de console. Aucun enregistrement élève n'a été rejoué.
- Les tests ciblés DEV527 passent `9/9` et la suite complète `900/900`. Le
  commit exact `927ee7c014ddf4640b4a52310acb70234f807107` est publié sur les
  deux Web Apps vertes existantes dans la version Apps Script immuable `960` ;
  le contrôle automatisé valide `30/30` routes.

## Mise à jour du 14 octobre 2026 — DEV565/DEV566 publié sur le site en ligne (@959)

- Une page d'attestations de stage séparée de la génération des conventions
  propose les modèles de 3, 4, 5 ou 6 semaines, à l'unité ou pour une classe.
  La composition reprend les rubriques des quatre modèles Word fournis :
  identité, entreprise, professeur référent, émargement matin/après-midi,
  signature hebdomadaire du tuteur et certification finale de l'entreprise.
  Le serveur ne retient que les élèves scolaires ayant une convention et une
  entreprise ; un apprenti reste exclu même si son identifiant est injecté
  manuellement. Les courriels aux entreprises passent par une prévisualisation,
  un modèle administrable, une confirmation, un contrôle de quota et une clé
  d'idempotence. Aucun courriel réel n'a été envoyé.
- `1MELEC C` et `TMELEC C` sont ajoutées aux listes générales et à la gestion
  des apprentis seulement lorsqu'une vraie ligne active et distincte existe
  dans la table Grist `Classes`. Les anciennes classes `G` ne sont jamais
  renommées ni réutilisées et aucun identifiant n'est inventé.
- `TPMMA`, `TPEEB`, `TSEC` et `CQPM ASC` sont regroupés sous la famille
  `AUTRES_FORMATIONS`, affichée « Autres formations », au lieu de BAC PRO.
- L'import Yparéo accepte CSV, XLS et XLSX, conserve les valeurs textuelles
  comme `06000`, applique une table de correspondance exacte groupe → classe,
  rapproche d'abord l'INE puis l'identité complète, et distingue apprenti avec
  contrat de futur apprenti sans entreprise. Il est livré en `DRY_RUN` : aucune
  écriture Grist n'est possible sans activation technique explicite.
- Les deux nouveaux écrans possèdent un retour explicite vers
  `https://alternance.loucodi.fr/`. Le contrôle navigateur a détecté puis fait
  corriger une construction cliente qui produisait une URL `googleusercontent`
  vide sur la page des attestations. Les retours des attestations et de
  l'import Yparéo sont maintenant visibles, canoniques et couverts par test.
- Les tests ciblés DEV565/DEV566 passent `15/15` et la suite complète
  `896/896`. Le commit exact
  `4be3469cd12d6dd78ea6c7a668083ad99a861217` est publié sur les deux Web Apps
  vertes existantes dans la version Apps Script immuable `959`; le contrôle
  automatisé valide `30/30` routes.
- Le contrôle navigateur confirme les deux nouveaux écrans, les dernières
  routes administratives et publiques, la carte Apprentis complète avec ses
  tuiles Leaflet, ses contrôles et `16` marqueurs, ainsi que l'accordéon
  « Autres formations » contenant actuellement `TSEC`. La source courante ne
  contient toujours aucune ligne distincte `1MELEC C` : elle expose deux lignes
  `1MELEC G`. `TPMMA` et `CQPM ASC` sont présents mais exclus/inactifs ;
  `TPEEB` est absent de la table source. Aucune classe n'a été inventée ou
  renommée.
- Aucun import Yparéo, aucun courriel, aucune génération de PDF et aucune
  écriture Grist n'ont été exécutés pendant cette publication et ces contrôles.

## Mise à jour du 12 octobre 2026 — DEV563 publié sur le site en ligne (@957)

- Le book administrateur centralise la portée des catégories d'actions dans
  `EUC_RELATIONS_ENTREPRISES_CATEGORIES`. L'administration voit toujours tout ;
  l'accès des professeurs et celui des élèves/familles sont réglables
  séparément pour chaque catégorie. Une catégorie non paramétrée reste privée.
- La restriction propre à une action complète ce réglage sans pouvoir
  l'élargir : héritée de la catégorie, administration uniquement, professeurs
  au maximum, ou familles au maximum. Les brouillons restent invisibles hors
  administration.
- Le book administrateur fournit une liste transversale, filtrable et
  modifiable des responsables et tuteurs. Les corrections continuent d'être
  stockées comme surcouches traçables ; aucune convention historique n'est
  réécrite.
- Les futurs imports JotForm et les formulaires de saisie normalisent la casse
  des noms composés à la sortie du champ et côté serveur. Les exceptions
  réelles restent corrigeables manuellement dans la liste centrale ; aucun
  traitement massif destructif de l'historique n'est lancé.
- Les deux nouvelles interfaces sont chargées uniquement à la demande et tous
  leurs boutons asynchrones appliquent le verrou anti-double-clic, le spinner,
  le délai maximal et la restauration d'état existants.
- Le commit exact `4d68ca09d021e6c838f874985fc5a48803dce33a` est publié
  directement sur les deux Web Apps vertes existantes dans la version Apps
  Script immuable `957`. La suite complète passe `877/877` et le contrôle de
  publication valide `28/28` routes. Les URL des Web Apps n'ont pas changé et
  aucune donnée Grist n'a été écrite pendant la publication.
- L'ancien projet Apps Script « Eucalyptus PFMP — Développement BLEU » a été
  supprimé le 12 octobre 2026. Le workflow courant reste Git vers les deux Web
  Apps vertes existantes, sans canal Apps Script intermédiaire.

## Mise à jour du 12 octobre 2026 — DEV562 publié sur le site en ligne (@956)

- Les noms des responsables et tuteurs sont présentés en casse lisible sans
  modifier les valeurs historiques des conventions. Deux noms simplement
  ressemblants ne sont jamais fusionnés automatiquement.
- Une fiche administrateur permet de corriger explicitement le nom affiché
  d'un contact. La correction est enregistrée dans
  `EUC_ENTREPRISES_CONTACTS_CORRECTIONS` et se superpose aux sources ; le nom
  d'origine est conservé pour audit.
- Le profil entreprise reçoit un site internet et un logo. Le fichier du logo
  est stocké dans Drive ; Grist conserve seulement les métadonnées et le droit
  de diffusion dans `EUC_ENTREPRISES_PROFILS`.
- Le journal `EUC_RELATIONS_ENTREPRISES` enregistre les actions du lycée avec
  l'entreprise : catégorie, date, titre, description, lieu, classes ou
  diplômes, liens publics, visibilité et statut. Un dossier Drive dédié peut
  être créé pour les pièces de chaque action ; son identifiant seul est stocké
  dans Grist.
- La fiche familles ne reçoit que les actions `PUBLIE` de visibilité `PUBLIC`.
  Les brouillons, les actions réservées aux personnels, les identifiants Drive
  et les auteurs ne sont jamais transmis au navigateur public.
- Les nouvelles tables sont créées paresseusement à la première écriture
  administrateur. Aucun contenu métier réel n'a été écrit pendant les tests ou
  le contrôle navigateur.
- Le premier candidat `@955` a révélé au contrôle réel plusieurs centaines de
  lectures de révision répétées dans l'agrégation des contacts. Il a été
  remplacé par `@956`, qui ne lit les corrections et leur révision qu'une fois
  par exécution. Le chargement froid du book termine désormais avant son délai
  client, puis la fiche résout correctement ses états photo, profil et journal.
- Le contrôle navigateur publié confirme les noms en casse lisible, les boutons
  « Corriger le nom », le rappel de la saisie d'origine, le site, le logo et le
  formulaire structuré d'action. Le formulaire de correction a été ouvert puis
  fermé sans enregistrement.
- Le commit final `42bac3ccc75a01ea9c4d8a2315f3300ef7f9e46c` est publié
  sur les deux Web Apps existantes en version immuable `956`. Les tests ciblés
  DEV538/DEV562 passent `85/85`, la suite complète `873/873` et le contrôle de
  publication valide `28/28` routes. La version `954` reste le point de retour
  fonctionnel antérieur au lot.

## Mise à jour du 12 octobre 2026 — DEV561 publié sur le site en ligne (@954)

- Les codes postaux français enregistrés comme nombres sont normalisés sur cinq
  chiffres avant affichage, identité d'adresse et géocodage. Le cas réel
  `6600 ANTIBES` apparaît maintenant comme `06600 ANTIBES` dans le book.
- Les bulles de la carte publique affichent la liste distincte de tous les
  diplômes accueillis par l'entreprise. Un filtre de diplôme limite les
  entreprises affichées, mais ne tronque pas ce rappel historique dans la
  bulle et un même diplôme n'y est jamais répété.
- Une entreprise du book sans point enregistré, notamment une entreprise
  accueillant uniquement un apprenti, peut être localisée à la demande depuis
  sa fiche. La recherche est strictement en lecture seule, limitée à l'adresse
  publique déjà présente dans le book, exige un résultat français spécifique
  et met le point non nominatif en cache pendant six heures. Elle ne crée ni ne
  modifie aucune ligne de géocodage dans Grist.
- Le contrôle réel de `RENAULT RETAIL GROUP ANTIBES` confirme l'adresse
  `06600 ANTIBES`, le verrou anti-double-clic avec `Localisation…`, une carte
  interne contenant exactement un marqueur, le diplôme
  `BAC PRO Maintenance des Véhicules légers` et le bouton d'itinéraire. Aucun
  avertissement ni erreur n'est présent dans la console du navigateur.
- Le commit applicatif final
  `1f18a4b648e660d25caaf24b2a0efe7438038e35` est publié sur les deux Web Apps
  vertes existantes en version immuable `954`. La suite complète passe
  `866/866` et le contrôle de publication valide `28/28` routes. Aucune donnée
  Grist n'a été modifiée. La version immuable `953` reste le point de retour
  immédiat.

## Mise à jour du 12 octobre 2026 — DEV558 publié sur le site en ligne (@951)

- Le book des personnels propose un retour vers le suivi PFMP et la navigation
  publique reste dans `pfmp.loucodi.fr`. La fiche de classe conserve également
  le sous-domaine pour ouvrir sa cartographie puis revenir à la liste des
  élèves.
- Les changements de période et les ouvertures de carte affichent désormais
  immédiatement un indicateur de chargement, désactivent la commande contre le
  double clic et restaurent son état en succès, erreur ou dépassement de délai.
  Les pastilles de statut sont centrées. La mention de fin de Terminale est
  limitée au parcours différencié et ne parasite plus les PFMP ordinaires.
- La cartographie d'une classe lance en parallèle le chargement de son catalogue
  et de ses points, sans second chargement après réception du catalogue. Elle
  conserve la classe et la période d'origine ; le contrôle réel de `TMVA1`,
  `PFMP n°1` affiche les `22` entreprises attendues et son retour fonctionne.
- Le bilan Apprentis est regroupé en accordéons `BAC PRO`, `BTS`, `CAP` et
  autres familles disponibles. `BAC PRO` est ouvert par défaut. Lorsqu'une
  classe est choisie, ses fiches apparaissent avant le bilan global et tous les
  accordéons sont repliés ; le sélecteur montre un chargement explicite et est
  temporairement désactivé.
- La cartographie des apprentis charge maintenant réellement la feuille de
  styles Leaflet dans le bac à sable Apps Script. Le contrôle visuel publié
  confirme une carte complète, ses tuiles, ses contrôles et `7` marqueurs, sans
  erreur console. Le premier candidat `@950`, dont les données étaient correctes
  mais dont le rendu Leaflet restait déstructuré, a été immédiatement remplacé
  par `@951` après ce contrôle navigateur.
- Le commit applicatif final
  `4f64f3b57faf645f94dfa6bd5968a26edfbb98ab` est publié sur les deux Web Apps
  vertes existantes en version immuable `951`. L'enveloppe PFMP est publiée par
  le commit `2909696`. La suite complète passe `863/863`, le contrôle automatisé
  valide `28/28` routes et les contrôles navigateur ne relèvent aucune erreur
  console. Aucune donnée Grist n'a été modifiée. La version fonctionnelle `949`
  reste le point de retour sûr antérieur au lot.

## Mise à jour du 12 octobre 2026 — DEV557 publié sur le site en ligne (@949)

- Les contacts du book sont maintenant regroupés lorsque leurs noms complets
  contiennent exactement les mêmes mots, indépendamment de leur ordre :
  `JULIEN Steve` et `Steve Julien` produisent une seule personne. Tous les
  téléphones, courriels et années distincts sont conservés. Aucun rapprochement
  flou n'est réalisé sur un nom seul, une initiale ou une orthographe seulement
  approchante afin d'éviter de fusionner des homonymes.
- Le book ne présente plus plusieurs contrats d'apprentissage pour un même
  élève, une même entreprise et une même année scolaire. Il conserve la plage
  chronologiquement cohérente et la plus complète, sans supprimer ni modifier
  les enregistrements source dans Grist. Dans le cas fourni, le doublon concerne
  `MICOUD Raphaël`, pas `LEBOLD Nathan` ; l'une des deux sources portait une fin
  de contrat antérieure à son début.
- Le contrôle en lecture seule du périmètre Pronote 2026-2027 montre 38 classes
  PFMP retenues, dont `1MELEC` et `TMELEC`, mais aucune classe `MELEC C`. Aucun
  filtre du book ou de l'apprentissage ne l'écarte par son nom : elle n'est pas
  actuellement reliée au périmètre de classes importé. Le choix de sa classe
  Grist cible doit être fait dans l'analyse d'import Pronote avant toute écriture.
- Le commit applicatif `1cfb2da2a90b00651b9247553481865eba9af13b` est publié
  sur les deux Web Apps vertes existantes en version immuable `949`. La suite
  complète passe `858/858` et le contrôle automatisé valide `28/28` routes.
  Le contrôle navigateur réel confirme le regroupement de `JULIEN Steve` avec
  ses deux téléphones et deux courriels, ainsi que l'unique contrat cohérent de
  `MICOUD Raphaël`. La version `948` reste le point de retour immédiat.

## Mise à jour du 12 octobre 2026 — DEV556 publié sur le site en ligne (@948)

- La navigation publique reste désormais dans `pfmp.loucodi.fr` pour le book,
  les synthèses BAC PRO/BTS/CAP, les fiches de classe et leurs retours. Le
  bouton « Book des entreprises » affiche immédiatement un indicateur de
  chargement et refuse le double clic.
- La synthèse de niveau affiche pendant son chargement un libellé contextualisé
  tel que « Chargement de la synthèse du niveau BAC PRO… ».
- La navigation publique Apprentis reste dans `apprentis.loucodi.fr` entre le
  bilan, la carte et le retour au bilan. L'accueil de cette vue publique pointe
  vers `pfmp.loucodi.fr`.
- Le commit applicatif `b295fa0a0b16f39aef03ade2203047e276791320` est publié
  sur les deux Web Apps vertes existantes en version immuable `948`. Les
  enveloppes GitHub Pages sont publiées par les commits `4d944fc86d158a6c5eeafc99f834df097cc69458`
  pour PFMP et `a3c7b632fb11bf05daab8e846c2795ee1e56c41d` pour Apprentis.
  La suite complète passe `855/855` et le contrôle automatisé valide `28/28`
  routes.
- Le contrôle navigateur réel confirme les parcours accueil → book → retour,
  accueil → BAC PRO → classe/période, et bilan Apprentis → carte → retour,
  sans quitter les sous-domaines et sans erreur console. La version immuable
  `947` reste le point de retour immédiat du code Apps Script.
- Le futur import YPAREO est seulement cadré dans ce lot : réutilisation du
  masque apprenti, table de correspondance des formations, qualification
  explicite des jeunes sans entreprise et repère `G` cumulable avec `A`.
  Aucune donnée métier ni table Grist n'a été modifiée par DEV556.

## Mise à jour du 12 octobre 2026 — DEV555 publié sur le site en ligne (@947)

- Toutes les bulles cartographiques d'entreprise proposent désormais
  « Itinéraire depuis ma position » : book élèves/familles, book personnels et
  administration, carte PFMP et carte des apprentis.
- Le lien ouvre Google Maps dans un nouvel onglet vers les coordonnées validées
  de l'entreprise. PFMP ne demande, ne reçoit et ne stocke aucune position de
  départ ; celle-ci reste gérée par l'application cartographique de
  l'utilisateur. Le lien est absent si les coordonnées de destination ne sont
  pas exploitables.
- Le commit applicatif `77f26b40b4fc2e33d54f35f43b8582c7716e21eb` a été
  publié sur les deux Web Apps vertes existantes en version immuable `947`.
  La suite complète passe `852/852` et le contrôle automatisé valide `28/28`
  routes. Le contrôle navigateur du book familles publié confirme l'affichage
  du bouton dans une bulle réelle et une destination Google Maps construite
  depuis les coordonnées de l'entreprise, avec ouverture sécurisée dans un
  nouvel onglet. La version immuable `946` reste le point de retour immédiat.

## Mise à jour du 12 octobre 2026 — DEV554 publié sur le site en ligne (@946)

- La page « Book des entreprises — élèves et familles » conserve son titre et
  ses filtres, mais n'affiche plus le sous-titre sur les trois dernières
  années, le bandeau « Consultation publique » ni le message de succès
  « Données actualisées sur les trois dernières années ».
- Les responsables et tuteurs portent maintenant devant leur nom la ou les
  années scolaires auxquelles leurs coordonnées ont été utilisées. Un même
  contact reste regroupé par téléphone ou courriel normalisé : ses années sont
  fusionnées et triées de la plus récente à la plus ancienne, sans répétition
  de la personne. Entre deux contacts de la même année, la date de saisie la
  plus récente détermine l'ordre.
- Le même rendu daté est appliqué aux fiches familles, personnels et
  administration ainsi qu'aux contacts visibles dans la carte publique. Le
  cache non nominatif du book public change de révision afin de ne jamais
  resservir une ancienne projection sans années.
- Le commit applicatif `69887f21ae32f5ed44da4bdccc7ff876a5d8a8c9` a été
  publié sur les deux Web Apps vertes existantes en version immuable `946`.
  La suite complète passe `851/851` et le contrôle automatisé valide `28/28`
  routes. Le contrôle navigateur de la page publiée confirme la disparition
  des trois textes et l'affichage `2026-2027 — …` devant les contacts d'une
  fiche réelle, sans écriture Grist. La version immuable `945` reste le point
  de retour immédiat.

## Mise à jour du 12 octobre 2026 — DEV553 publié sur le site en ligne (@945)

- Le filtre « Ville » du book n'utilise plus le dernier fragment libre de
  l'adresse. La commune est extraite après le dernier code postal exploitable,
  puis comparée avec une clé indépendante de la casse, des accents, des espaces
  et des tirets. `Monaco`/`MONACO` et
  `CAGNES SUR MER`/`CAGNES-SUR-MER` ne forment plus deux choix distincts ; les
  libellés de voie ou de quartier tels que `QUARTIER LES VIGNASSES` et
  `MOYENNE CORNICHE ...` ne peuvent plus devenir des villes.
- Le contrôle navigateur de la version publiée montre une seule entrée
  `MONACO`, une seule entrée `CAGNES SUR MER`, `GATTIERES`, et aucune entrée
  contenant `QUARTIER`, `VIGNASSES` ou `CORNICHE`.
- L'ouverture d'une fiche de classe réutilise désormais le détail et la
  navigation déjà embarqués dans la page : les deux appels Apps Script
  post-rendu qui relisaient les mêmes informations ont été supprimés. La page
  famille lance en plus un seul préchauffage groupé pour toutes ses périodes,
  avec au plus une lecture des détails et une lecture des affectations. Ce
  préchauffage n'écrit aucune donnée métier dans Grist.
- Cette réduction est réelle mais la lenteur à froid n'est pas déclarée
  résolue. En contrôle réel, une période jusque-là non ouverte dépasse encore
  `15 s`, tandis qu'une réponse HTTP chaude du détail se situe autour de
  `4–5 s`. Le book familles et sa carte restent rapides. Le coût résiduel est
  donc propre à la préparation initiale du détail de classe et à son rendu
  Apps Script, pas au volume général du book.
- Les commits applicatifs `c56aec7b22e1e9853cd339ed4b2403482da581b3`
  et `6c8b52e680372b9acdc807621ef8e15a13726a5c`, complétés par le test de
  version `e3afc71c0d55c7280b9450f229f6146246353013`, ont été publiés sur les
  deux Web Apps vertes existantes en version immuable `945`. La suite complète
  passe `850/850` et le contrôle automatisé valide `28/28` routes. La version
  immuable `944` reste le point de retour immédiat.

## Mise à jour du 11 octobre 2026 — DEV551 publié sur le site en ligne (@943)

- Depuis une fiche entreprise, le bouton de localisation ne recharge plus la
  carte globale : il efface la couche courante et affiche uniquement
  l'entreprise ouverte. L'action est locale au navigateur et ne provoque aucun
  nouvel appel serveur.
- Les cartes générales du book conservent tous les filtres actifs. La carte
  ouverte depuis une classe PFMP utilise le catalogue public de cette classe et
  de sa période, sans traverser le catalogue réservé à l'administration.
- Les fils d'Ariane des vues personnels, élèves/familles et apprentissage public
  n'exposent plus de palier administratif aux visiteurs non administrateurs.
  Si Google masque l'identité d'un personnel sur la Web App publique, le book
  revient à la projection publique anonymisée au lieu d'afficher une erreur.
- La fiche élèves/familles peut afficher la photo de devanture uniquement si le
  droit de diffusion a été confirmé. Aucun identifiant Drive ni champ nominatif
  n'est transmis. Les fiches personnels et administration conservent les
  coordonnées professionnelles déjà disponibles.
- Le démarrage à froid du book public regroupe désormais les lectures de
  propriétés Apps Script : la révision et le cache persistant sont lus par lots
  au lieu d'enchaîner des appels unitaires. La carte des apprentis recalcule
  aussi sa taille après rendu pour éviter les tuiles incomplètes.
- Les tests ciblés DEV538/DEV551 passent `60/60`, les tests géocodage et
  performance `38/38`, et la suite complète passe `845/845`. Le commit exact
  `66b015d1987b0c95bddc3a9eda7dd13497f4ad8f` a été publié sur les deux Web
  Apps vertes existantes en version Apps Script immuable `943`. Le contrôle
  automatisé valide les `28/28` routes ; la version immuable `942` reste le
  point de retour immédiat.
- Le contrôle navigateur de la version publiée confirme un seul marqueur depuis
  une fiche dans les modes familles, personnels et administration. La carte
  globale familles conserve le filtre `BACPRO` (`113` points observés), la
  carte de classe conserve `TMP3D` et `PFMP n°1` (`11` points), et la carte
  publique des apprentis rend ses `7` marqueurs avec des tuiles complètes. Les
  fils d'Ariane publics n'exposent plus l'accueil administratif ; les fiches
  personnels affichent les coordonnées professionnelles, et l'absence de
  photo aboutit à un état final explicite.
- La lenteur n'est pas déclarée résolue : un rechargement chaud du book
  administratif a été mesuré à environ `11,5 s`, mais le premier chargement
  reste observé entre `20 et 30 s`. Les lectures unitaires des propriétés du
  cache public ont bien été supprimées ; le coût résiduel vient surtout de la
  reconstruction nominative complète de l'historique pour les books personnels
  et administration. Le prochain lot performance devra instrumenter les appels
  puis préparer un agrégat révisionné côté serveur, sans modifier le rendu.

## Mise à jour du 11 octobre 2026 — DEV550 publié sur le site en ligne (@942)

- Les trois books sont paginés : dix entreprises au démarrage, choix de
  `10/30/40/50/100/200/Tous`, navigation page précédente/suivante et total
  indépendant de la page. Le tri par dernière saisie est le défaut ; le tri par
  nombre d'élèves accueillis reste disponible.
- Les filtres diplôme, ville et entreprise sont disponibles dans la vue
  élèves/familles. Les vues administration et personnels conservent en plus
  les filtres nominatifs autorisés. Chaque book possède une carte intégrée qui
  reprend le périmètre filtré.
- La carte élèves/familles ne reçoit ni SIRET, ni identité d'élève, ni
  professeur, ni historique nominatif. Les cartes administration/personnels
  affichent l'historique autorisé dans une infobulle défilable.
- Les responsables et tuteurs ayant le même téléphone ou le même courriel sont
  regroupés sous le libellé le plus complet. Leurs coordonnées professionnelles
  sont visibles dans les fiches, y compris dans la vue élèves/familles selon la
  décision métier explicite du 11 octobre 2026.
- Le rattachement manuel d'une appellation est maintenant appliqué à tout
  l'agrégat book/carte. Les lignes snapshot et accès QR du même élève, de la
  même classe et de la même période sont dédoublonnées par identifiant durable.
  Une ligne technique vide ne masque donc plus le nom, la PFMP officielle ou le
  professeur visiteur. Aucune convention ni aucun snapshot Grist n'est réécrit.
- Une appellation source explicitement rattachée reprend également ses archives
  sans SIRET ou dont l'adresse était écrite différemment, à condition que le
  nom source ne désigne qu'une seule cible canonique. Le contrôle en ligne
  confirme une seule fiche `SACOME CONTI`, deux élèves, deux périodes
  `PFMP n°1` et les deux professeurs visiteurs ; `SAM SACOME` n'est plus rendu.
- Le book élèves/familles utilise un index persistant révisionné qui ne contient
  aucune identité d'élève ou de professeur, aucun SIRET et aucun historique
  nominatif. La première construction a été préchauffée après publication ; le
  rechargement à chaud termine sans dépassement de vingt secondes et a été
  observé chargé avant dix secondes. La carte réutilise le même index.
- La page « Quotas et relances apprentissage » possède un fil d'Ariane vers
  l'administration et l'accueil. Un plan de reprise après sinistre est décrit
  dans `Documentation/PLAN_REPRISE_APRES_SINISTRE.md` sans créer de miroir ni de
  nouvelle Web App dans ce lot.
- Les tests ciblés DEV538/DEV550 passent `53/53` et la suite complète passe
  `838/838`. Le commit exact
  `ac557b52e1481ec562edfba8c2cd5ea0d0feb165` a été publié directement sur les
  deux Web Apps vertes existantes en version Apps Script immuable `942`. Les
  `28/28` routes répondent correctement. Les versions immuables `941` et `940`
  restent disponibles comme points de retour antérieurs.

## Mise à jour du 11 octobre 2026 — DEV546 publié sur le site en ligne (@938)

- Un troisième book public, distinct des vues administration et personnels,
  est ajouté pour les élèves et leurs familles. Il est borné aux trois
  dernières années et ne livre au navigateur que l'entreprise, son adresse,
  les décomptes agrégés et les noms des responsables/tuteurs connus.
- La réponse publique exclut explicitement SIRET, identités d'élèves,
  professeurs visiteurs, classes, diplômes, périodes, coordonnées de contact
  et historique nominatif. La fiche publique ne peut donc pas reconstruire un
  parcours individuel.
- Les books administrateur et personnels distinguent désormais les accueils
  scolaires et apprentis. La pastille de total détaille les deux populations,
  et un `A` rouge repère chaque apprenti dans les listes autorisées.
- Un apprenti n'est plus répété artificiellement dans `PFMP n°1`, `PFMP n°2`
  et `P.dif.`. Son accueil est représenté une seule fois par contrat, avec les
  dates réelles de début et de fin ; une rupture antérieure borne la fin
  historique du contrat.
- Les tests ciblés DEV538 passent `45/45` et la suite complète `830/830`.
  Le commit applicatif et de livraison `b0c2b5f` a été publié directement sur
  les deux Web Apps vertes existantes en version Apps Script immuable `938`,
  sans création ni modification d'une troisième Web App. Les `28/28` routes
  configurées répondent correctement.
- Le contrôle navigateur après publication confirme que la page « Quotas et
  relances apprentissage » affiche la colonne `Modalité` et les choix `Mixité`
  / `Classe entière` pour chaque classe active. Les vues du book chargent les
  données : l'administration et les personnels voient les détails autorisés,
  tandis que le book élèves/familles affiche `132` entreprises et les seuls
  décomptes agrégés, sans SIRET, identité d'élève ni professeur visiteur.

## Mise à jour du 11 octobre 2026 — candidat DEV545

- Le bilan apprentissage utilise désormais une définition unique dans le
  tableau principal, le bilan par diplôme/classe et la page des quotas. Un
  contrat complet reste compté comme apprenti actuel ; les futurs apprentis
  sont les dossiers engagés sans contrat complet.
- Les bilans affichent aussi les dossiers remis, contrats valides et la
  ventilation apprentis en classe entière / en mixité. La modalité est un
  réglage explicite par classe, conservé séparément des quotas et de
  l'activation de la classe.
- Une cartographie dédiée aux apprentis est ajoutée en lecture seule. La vue
  publique n'expose que les entreprises, leurs positions et les effectifs ; la
  vue administrative ajoute le jeune, l'année, la classe et tous les
  professeurs visiteurs connus.
- Le book administratif permet de rattacher manuellement deux appellations à
  un même établissement, et de dissocier ce rattachement, sans fusion physique
  ni suppression d'historique.
- Les tests ciblés passent `38/38` et la suite complète `823/823`. Le candidat
  n'est pas promu sur le site en ligne tant que la recette bleue et
  l'autorisation de promotion ne sont pas acquises.

## Mise à jour du 11 octobre 2026 — candidat DEV544

- Les six indicateurs globaux du pilotage apprentissage affichent désormais au
  survol, et par prise de focus au clavier, leur décompte par établissement
  `LP` / `LGT`, puis par classe : effectif, quota calculé, apprentis actuels,
  futurs apprentis, dossiers distribués et dossiers transmis au CFA.
- La même ventilation est utilisée dans la page complète des quotas et dans le
  bilan intégré aux gestions administrative et publique des apprentis. Les
  classes exclues restent absentes de tous les sous-totaux.
- Le calcul est produit à partir des groupes déjà chargés ; il n'ajoute aucun
  appel Grist et ne transmet aucune identité d'élève dans la réponse publique.
- Les tests ciblés DEV538 passent `30/30`.

## Mise à jour du 11 octobre 2026 — DEV543 publié sur le site en ligne (@936)

- Le géocodage Monaco traite désormais la liste demandée comme une file finie :
  chaque adresse est examinée une seule fois par clic, par lots de trois. Une
  adresse sans résultat exploitable passe à contrôler ou à renseigner, sans
  être réinjectée automatiquement dans le lot suivant. Le bouton est restauré
  en fin de file, en erreur et après le délai maximal de vingt secondes.
- Les effectifs du bilan apprentissage utilisent uniquement les élèves encore
  présents dans l'établissement. Sont exclus les élèves inactifs, absents du
  dernier import, porteurs d'un statut de sortie/radiation ou dont la date de
  sortie est déjà atteinte. Une date de sortie future maintient l'élève dans
  l'effectif jusqu'à cette date.
- Les tests ciblés couvrent la terminaison du géocodage Monaco et tous les
  marqueurs de sortie. La suite complète passe `812/812` tests.
- Le commit applicatif exact
  `8ba171b4b760610790ac4d51c93cef055da3642e` a été publié sur les deux Web Apps
  existantes en version Apps Script immuable `936`. Le contrôle de livraison
  valide les `25/25` routes. La version immuable `935` reste le point de retour
  immédiatement antérieur.
- Le contrôle navigateur de la version publiée confirme que le code de file
  finie est présent sur l'écran Monaco, que le bouton est disponible et
  qu'aucune erreur navigateur n'est remontée. Le géocodage réel n'a pas été
  déclenché afin de ne provoquer aucune écriture Grist pendant la recette.
- La page « Quotas et relances apprentissage » termine son chargement sans
  erreur avec le statut « Données actualisées ». Son effectif global est passé
  de `796` à `529` après exclusion des élèves sortis et des classes désactivées.
  Les lignes `1MELEC G` et `TMELEC G` restent visibles comme « Exclue », avec
  leur commande de réactivation, et ne contribuent pas aux calculs.

## Mise à jour du 11 octobre 2026 — DEV542 publié sur le site en ligne (@935)

- La page « Quotas et relances apprentissage » permet désormais d'activer ou
  d'exclure chaque classe pour une année scolaire. Les classes existantes sont
  actives par défaut ; aucun réglage antérieur n'est perdu.
- Une classe exclue reste affichée en gris dans la page de réglage pour pouvoir
  être réactivée. Elle ne contribue plus aux totaux, aux capacités, aux
  dossiers ni aux relances, et disparaît des bilans public et administratif
  ainsi que du sélecteur de classe de la gestion des apprentis.
- Le pourcentage de quota est conservé pendant l'exclusion. La configuration
  d'activation est stockée séparément dans les propriétés Apps Script ; aucune
  donnée élève, contrat ou historique Grist n'est supprimée ou modifiée.
- Les tests ciblés couvrent le comportement historique par défaut, l'exclusion
  complète d'une classe et la persistance distincte des quotas et activations.
- Le commit applicatif exact `6eac220` a été publié sur les deux Web Apps
  existantes en version Apps Script immuable `935`. La suite complète passe
  `810/810` tests et le contrôle de livraison valide les `25/25` routes. La
  version immuable `934`, taguée `pfmp-online-934-stable`, reste le point de
  retour immédiatement antérieur.
- Le contrôle navigateur de la version publiée confirme les quatre lignes
  techniques `1MELEC G` et `TMELEC G` en état « Exclue » pour `2026-2027`.
  Elles ont disparu du bilan et du sélecteur de classe en administration comme
  sur `apprentis.loucodi.fr`. Aucun avertissement ni aucune erreur navigateur
  n'a été relevé. Cette opération a uniquement écrit la configuration Apps
  Script demandée ; aucune donnée métier Grist n'a été modifiée.

## Mise à jour du 10 octobre 2026 — DEV541 publié sur le site en ligne (@934)

- Les pages « Gestion des apprentis » administrative et publique affichent
  désormais, sous les indicateurs globaux, le bilan demandé regroupé par
  diplôme puis par niveau et classe : quota en pourcentage et en places,
  apprentis actuels, futurs apprentis, dossiers distribués et dossiers transmis
  au CFA.
- La vue administrative conserve un lien vers la page complète de réglage des
  quotas et relances. Ce lien est absent du mode public, qui reste strictement
  en lecture seule.
- Le service commun au bilan public ne renvoie que des agrégats. Les noms et
  identifiants d'élèves, les dossiers nominatifs et les relances ne sont jamais
  présents dans sa réponse. Les classes publiques sont construites depuis le
  référentiel déjà utilisé par la page Apprentis, sans exiger le catalogue
  réservé à l'administration.
- Le chargement initial, le changement d'année et le bouton d'actualisation ont
  des états explicites de chargement, succès, absence de données, erreur et
  dépassement de vingt secondes.
- Le commit applicatif exact `5a22df3` a été publié sur les deux Web Apps
  existantes en version Apps Script immuable `934`. La suite complète passe
  `805/805` tests et le contrôle de livraison valide les `25/25` routes. La
  version immuable `933`, taguée `pfmp-online-933-stable`, reste le point de
  retour immédiatement antérieur.
- Le contrôle navigateur de la version publiée confirme l'affichage du bilan
  sur `apprentis.loucodi.fr` et sur la page administrative, sans sélection de
  classe préalable. Le lien de configuration n'apparaît que dans
  l'administration et aucune erreur ni aucun avertissement navigateur n'a été
  relevé. Aucune donnée métier n'a été écrite pendant ce contrôle.

## Mise à jour du 10 octobre 2026 — DEV540 publié sur le site en ligne (@933)

- Le tableau des quotas utilise désormais une typographie plus grande pour les
  nombres, les libellés et les cellules. Les indicateurs précisent que
  « Futurs — début à venir » désigne les contrats complets non commencés,
  tandis que « Transmis au CFA — total » inclut aussi les contrats déjà actifs.
  Le cas TCIEL contrôlé est donc cohérent : le dossier transmis appartient à un
  apprenti dont le contrat a commencé le 15 septembre 2026.
- Le classement géographique donne priorité à un code postal français sur un
  mot de pays contenu dans le nom d'une rue. `15 rue de Belgique, 06000 Nice`
  reste ainsi en France. Les suffixes code postal/ville répétés sont supprimés
  et un résultat BAN sans correspondance avec la voie demandée n'est plus
  accepté, même si son code postal est correct.
- Le géocodage Monaco travaille par lots de trois avec une limite navigateur de
  vingt secondes. La requête retire les communes françaises contradictoires
  placées après `98000` et impose `98000 MONACO`, tout en conservant la cadence
  maximale d'une requête Nominatim par seconde.
- Le book utilise le SIRET comme identité prioritaire, puis l'entreprise et
  l'adresse canonique pour les anciennes lignes. Les répétitions de code postal
  et de commune ne créent plus de cartes séparées. Les filtres diplôme, niveau,
  classe, période et professeur sont assistés ; entreprise et élève disposent
  d'une autocomplétion.
- Le nom de l'entreprise ouvre maintenant une fiche défilable avec responsables,
  tuteurs, élèves accueillis et professeurs visiteurs par année. L'administrateur
  peut joindre une photo de devanture réduite côté navigateur : le fichier est
  conservé dans Drive et Grist ne reçoit que ses métadonnées. Une confirmation
  explicite impose l'absence de personne reconnaissable et de plaque lisible.
  Un fil d'Ariane permet de revenir à l'administration ou au suivi personnels.
- Aucun modèle PDF ni aucune donnée métier existante n'est modifié par ce lot.
  Les géocodages et téléversements réels restent déclenchés uniquement par une
  action explicite de l'administrateur dans l'interface.
- Le commit applicatif exact `be33367` a été publié sur les deux Web Apps
  existantes en version Apps Script immuable `933`. La suite complète compte
  `801/801` tests réussis et le contrôle de livraison valide les `25/25` routes.
  La version immuable `929`, taguée `pfmp-online-929-stable`, reste le point de
  retour vérifié avant ce lot.
- Le contrôle navigateur de la version publiée confirme les libellés et les
  compteurs du tableau des quotas, l'absence de doublon pour Nabil Mesbah et
  Optimus Prime, ainsi que l'ouverture d'une fiche entreprise avec responsables,
  tuteurs, élèves, périodes et professeurs visiteurs. Le book consolide `134`
  entreprises et aucun avertissement ni erreur navigateur n'est présent sur les
  pages quotas, géocodage et book. Le géocodage réel et le téléversement d'une
  photo n'ont pas été déclenchés pendant ce contrôle afin de ne pas écrire de
  coordonnées ou de fichier sans action explicite de l'administrateur.

## Mise à jour du 10 octobre 2026 — DEV539 publié sur le site en ligne (@929)

- Le problème du modèle PDF a été résolu directement par l'utilisateur et sort
  du lot applicatif : aucun modèle de convention n'est modifié par DEV539.
- Une nouvelle page administrative « Quotas et relances » regroupe les classes
  par diplôme et niveau. Elle affiche l'effectif réel, un quota paramétrable en
  pourcentage, le nombre de places calculé, les apprentis actuels, futurs, les
  dossiers distribués, retournés, transmis au CFA et les relances à effectuer
  après quatorze jours. Les quotas sont une configuration légère dans les
  propriétés Apps Script ; les états métier restent dans leurs tables
  existantes.
- Le registre append-only des dossiers imprimés alimente désormais un listing
  visible. La relance J+14 est une alerte de tableau : aucun courriel n'est
  envoyé automatiquement.
- Le book entreprises administratif et personnels propose les filtres année ou
  fenêtre 3/5/10/toutes, famille, diplôme, niveau, classe, période, entreprise,
  élève et professeur visiteur. Il classe les entreprises par élèves accueillis
  et fournit un export CSV compatible Excel ainsi qu'une impression PDF.
- La cartographie des personnels charge d'abord uniquement les points et les
  totaux. Le nom de l'élève et le professeur visiteur sont chargés à la demande
  lors de l'ouverture d'une infobulle, qui reste défilable. Le mode parents
  distinct agrège strictement les trois dernières années et ne transmet aucun
  nom d'élève, de professeur ni SIRET au navigateur.
- Le point de retour antérieur reste la version Apps Script immuable `927`,
  commit `8b582c6`, tag `pfmp-online-927-stable`.
- Le premier contrôle visuel de la version `928` a détecté, avant remise, qu'une
  entreprise pouvait apparaître deux fois lorsque le snapshot ancien ne portait
  pas de SIRET et que la convention enrichie le portait. DEV539 consolide le
  book et la cartographie sur l'identité normalisée entreprise/adresse, conserve
  le SIRET enrichi, déduplique les accueils et ignore les lignes anonymes quand
  l'historique nominatif est disponible. Deux tests de non-régression couvrent
  désormais ce cas. Suite complète : `793/793` tests réussis.
- Le commit exact `2ec8315` a été relu après publication puis déployé sur les
  deux Web Apps existantes en version Apps Script immuable `929`. Les `25/25`
  routes de livraison sont valides. Les contrôles navigateur complémentaires
  ont validé la page quotas, le book administratif et personnels, la carte
  personnels avec élève et professeur visiteur chargés à l'ouverture de
  l'infobulle, ainsi que la carte parents limitée à trois ans sans donnée
  nominative. Le book consolide désormais `138` établissements au lieu des
  `248` cartes artificiellement séparées par la présence ou l'absence du SIRET.
  La version `928` reste immuable mais n'est pas la référence de remise ; `927`
  reste le repli antérieur vérifié.

## Mise à jour du 10 octobre 2026 — DEV537 publié sur le site en ligne (@927)

- Le commit applicatif `8b582c6` est publié sur les deux Web Apps existantes en
  version Apps Script immuable `927`. La livraison directe a exécuté la suite
  complète `780/780`, relu le distant après `clasp push` et validé les `25/25`
  routes. Les versions immuables `925`, `926` et `927` restent disponibles pour
  un retour arrière sans reconstruction du code.
- Le détail compact reconstruit avec un effectif vérifié porte désormais cette
  preuve dans le snapshot. Tant qu'aucune invalidation métier ne survient, son
  ouverture ne relit plus l'effectif courant dans Grist. Les anciens snapshots
  `D16` sont invalidés une seule fois par le marqueur `DEV537-D17`; les parcours
  d'invalidation conservent la réconciliation complète avant de devenir
  autonomes.
- La cartographie sait agréger une période, une année scolaire ou toutes les
  années et affiche le nombre d'élèves distincts accueillis dans le périmètre
  choisi. La réponse publique ne transporte ni nom, ni identifiant d'élève :
  seules des clés opaques servent au décompte côté serveur.
- Monaco dispose d'un second géocodeur Nominatim/OpenStreetMap, limité à huit
  adresses par lot et environ une requête par seconde. Seule l'adresse de
  l'entreprise est envoyée ; un résultat incertain reste à valider.
- Le générateur de conventions propose une recherche locale par quelques
  lettres sur la liste d'élèves déjà chargée, avec navigation au clavier et
  sans appel serveur à chaque frappe.
- Le contrôle navigateur post-publication confirme la recherche locale du
  générateur, les deux commandes de géocodage France/Monaco, le filtre « Toutes
  les années », `228` entreprises cartographiées et le nombre d'élèves
  accueillis dans les infobulles. Une PFMP TCAR a effectué sa migration unique
  de l'ancien détail vers `DEV537-D17`, puis sa seconde ouverture complète a
  pris `6,6 s`, coordonnées d'entreprise comprises. Aucun géocodage réel ni
  aucune génération de convention n'a été déclenché pendant ces contrôles.
- L'authentification Google du poste a été renouvelée le 10 octobre 2026. Le
  workflow courant publie directement le commit testé sur les deux Web Apps
  existantes avec version immuable, contrôle des 25 routes et retour
  automatique à la version immuable précédente si la livraison échoue.
  L'ancien canal bleu reste une archive technique et n'intervient plus dans
  les publications ordinaires.

## Mise à jour du 10 octobre 2026 — référence verte 925 figée

- Le commit applicatif servi par la version verte immuable `925` est désormais
  marqué par le tag Git publié `pfmp-green-925-stable`, qui pointe exactement
  sur `60e88114ac6b2406d10ed319eaf779bea65ebe65`.
- Ce point de retour conserve la preuve de livraison `769/769`, `25/25` routes,
  TMP3D `11/11` contacts couverts et TCAR `19/19`. Les invariants, la barrière
  de livraison et le budget de lecture sont consignés dans
  `Documentation/REFERENCE_STABLE_VERTE_925.md`.
- Le défaut restant est la latence froide d'ouverture d'une PFMP (`20–30 s`).
  L'audit différentiel identifie encore jusqu'à quatre sources séquentielles :
  détail persistant, effectif de classe, affectations et index familial. Le
  prochain lot doit ramener le chemin normal à une lecture distante du détail
  compact et zéro lecture Grist à chaud, sans modifier le rendu métier.
- Une revalidation automatique lancée après le marquage n'est pas exploitable :
  le jeton Google du poste a expiré avec `invalid_rapt`. Les routes publiques
  ont continué à répondre ; les routes administratives nécessitent une
  reconnexion avant de fournir une nouvelle preuve complète.

## Mise à jour du 10 octobre 2026 — DEV536 (garde-fou final au rendu)

- Le contrôle réel après reconstruction D16 a révélé quelques conventions
  historiques dont le détail contient bien le tuteur, son téléphone et son
  courriel, mais aucune propriété « responsable entreprise » distincte.
- Les deux rendus de classe appliquent désormais le même dernier recours au
  moment d'afficher la cellule : responsable explicite, coordonnées générales,
  puis tuteur. Le script de normalisation tardif applique exactement la même
  règle et ne peut plus réintroduire un tiret après le premier rendu.
- Cette correction est uniquement visuelle : elle ne modifie aucune convention,
  aucun élève et aucune coordonnée Grist. Suite complète : `769/769` réussis.
- Le commit applicatif `60e8811` est publié sur les deux Web Apps vertes en
  version immuable `925`; le contrôle automatique valide `25/25` routes.
  Contrôle navigateur après publication : TMP3D `11/11` conventions couvertes
  avec contact (`1` sans convention), TCAR `19/19` avec contact. Le remplacement
  après rupture reste « Convention enregistrée » avec son historique visible.
  La date apprenti est rendue en `12 px`, graisse `800`, blanc sur vert.

## Mise à jour du 10 octobre 2026 — DEV535 (contact entreprise toujours exploitable)

- Le contrôle réel de TMP3D et TCAR après la reprise DEV534 confirme que les
  responsables issus des conventions et du tampon JotForm remontent de nouveau
  dans la colonne « Coordonnées entreprise ».
- Quelques anciennes conventions ne portent toutefois aucun responsable
  distinct, alors que leur tuteur, son téléphone et son courriel sont bien
  enregistrés. La vue conserve désormais l'ordre strict suivant : responsable
  explicite, coordonnées générales de l'entreprise, puis tuteur en dernier
  recours. Cette règle est uniquement une règle d'affichage : aucune convention
  ni coordonnée Grist n'est modifiée ou inventée.
- Le marqueur de détail devient `DEV535-D16` pour écarter tous les détails
  persistants antérieurs. Deux tests vérifient le dernier recours et la priorité
  du responsable explicite.

## Mise à jour du 10 octobre 2026 — DEV534 (détails compacts et reprise du cache vert)

- Le `413 request entity too large` n'était pas causé par les données métier :
  une fiche de classe technique recopiait le dictionnaire des `368` périodes,
  le catalogue des professeurs et toutes les colonnes brutes de chaque ancienne
  convention. La fiche TMP3D observée atteignait `105 571` octets, dont environ
  `68 683` pour les historiques et `24 924` pour les périodes inutiles au rendu.
- Les détails persistés ne conservent désormais que les treize champs réellement
  affichés dans l'historique rupture/remplacement. Le dictionnaire annuel et le
  catalogue des professeurs sont retirés du snapshot ; ces derniers restent
  chargés à la demande. Sur la fiche mesurée, le JSON estimé descend à environ
  `16 301` octets, soit une réduction de `84,6 %`.
- Toutes les écritures des vues de classe sont compactées et les lots Grist sont
  limités à `80 000` octets en plus de la limite en nombre de lignes. Un détail
  volumineux ne peut donc plus entraîner avec ses voisins une requête multi-Mo.
- L'ouverture d'une classe reconstruit au besoin cette seule classe. La liste de
  navigation lit seulement les métadonnées familiales déjà persistées et ne
  déclenche plus la reconstruction synchrone des `34` classes BAC PRO.
- La réparation DEV533 ne lance plus de rafraîchissement familial puisque le
  statut corrigé reste dans la même catégorie « convention couverte ». Une
  reprise verte bornée sait remettre `READY` l'état technique laissé `DIRTY` par
  l'ancien échec `413`, sans nouvelle écriture dans les conventions.
- Le marqueur indépendant des détails devient `DEV534-D15`; le marqueur de la
  synthèse familiale reste `DEV533-C14`. Sept nouveaux tests couvrent la
  compaction, la limite par octets, l'absence de recalcul familial et la reprise
  strictement bornée. Suite complète locale : `767/767` réussis.

## Mise à jour du 10 octobre 2026 — DEV533 (cohérence des coordonnées et remplacements)

- Le diagnostic hors ligne de la sauvegarde verte démontre que `78` lignes du
  tampon JotForm sont à la fois `Importer = true` et encore libellées
  `A_CONTROLER`. DEV528 refusait ces lignes et ne conservait que les `7`
  `VALIDEE`, ce qui expliquait que la majorité des responsables entreprise ne
  remontaient pas. DEV533 accepte désormais une ligne validée **ou** une ligne
  portant la preuve d'import, tout en conservant les contrôles de rapprochement
  exact et le refus des ambiguïtés. Les `4` lignes `A_CONTROLER` non importées
  et les `41` lignes ignorées restent exclues.
- Un seul remplacement après rupture est incohérent dans la sauvegarde : tous
  les champs obligatoires entreprise, responsable et tuteur sont présents,
  mais son statut est resté `A_COMPLETER_ENTREPRISE`. La lecture le considère
  maintenant comme `Convention enregistrée`; une réparation Grist à deux
  étapes, limitée aux remplacements complets et protégée par audit, corrige le
  statut persistant sans modifier les coordonnées saisies.
- La date de début du contrat apprenti reste dans la pastille verte mais passe
  à `12 px`, graisse `800` et opacité complète. Le marqueur canonique devient
  `DEV533-C14` afin de reconstruire les anciens détails mis en cache.
- Tests ciblés DEV511/DEV528/DEV530/DEV533 puis suite complète : `759/759`
  réussis avant publication.

## Mise à jour du 9 octobre 2026 — DEV531/DEV532 (incident de stockage Grist)

- Le code exact de la version verte `919` démontre que les vues matérialisées
  `EUC_SUIVI_PFMP_INDEX` et `EUC_SUIVI_PFMP_DETAIL_SNAPSHOT` conservaient une
  nouvelle copie JSON complète à chaque recalcul, puis désactivaient l'ancienne
  sans la supprimer. Les deux colonnes totalisent 199 580 538 octets UTF-8
  estimés dans le diagnostic fourni.
- Le correctif DEV531 publié en version verte immuable `920` remplace la ligne active par `PATCH`, ne crée une
  ligne qu'en l'absence de cache, ignore un JSON identique et filtre les
  lectures Grist sur les lignes actives. Les trois anciens écrivains DEV190
  sont redirigés dans le paquet de publication vers ce comportement borné.
- Les tables concernées restent des caches utiles aux performances ; aucune
  table métier ni aucun historique fonctionnel n'est modifié. Les anciennes
  versions inactives ne sont consommées par aucun lecteur courant contrôlé.
- La sauvegarde complète avec historique du document Camin actif pèse
  `431 001 600` octets et porte le SHA-256
  `9eb2c4117ed93fda837bbe58766b9f569066916ee362e18720622e3ebe3dbc64`.
  L'analyse hors ligne conserve 68 index et 62 détails actifs, tous valides, et
  identifie exactement 6 007 lignes techniques redondantes représentant
  194 044 589 octets de JSON dans la sauvegarde préalable.
- DEV532 retire l'ancien Doc ID codé dans la garde DEV424 et aligne le
  reconstructeur sur la cible verte protégée par DEV489. Il ajoute un nettoyage
  à deux étapes : audit armé trente minutes, relecture sous verrou, conservation
  de la ligne active la plus récente de chaque clé, puis contrôle post-opération.
- DEV532 a été publié en version verte immuable `921`, puis l'audit et le
  nettoyage confirmés ont supprimé exactement `6 007` anciennes lignes
  techniques. Le contrôle post-opération conserve `130` lignes courantes et ne
  trouve aucun candidat restant. L'exécution a mesuré `193 885 504` octets de
  payload supprimé dans l'état réel au moment de l'opération. Aucune table
  métier n'a été modifiée.
- Le diagnostic détaillé, le plan de nettoyage réversible et les limites de la
  preuve sont consignés dans
  `Documentation/INCIDENT_STOCKAGE_GRIST_2026-10-09.md`.

## Mise à jour du 9 octobre 2026 — DEV530 (coordonnées et contrat visuel du suivi)

- Le repli des anciens imports JotForm n'exige plus systématiquement un SIRET.
  Il rapproche d'abord l'élève, la classe et les dates exactes, puis seulement
  une correspondance unique élève-classe ou élève. Une divergence de nom,
  téléphone ou courriel rend la clé ambiguë et interdit tout choix arbitraire.
- Les anciens alias d'élève, de classe, de responsable et de dates sont
  normalisés. Les champs déjà portés par la convention, les références Grist
  entreprise/contact et les valeurs canoniques restent prioritaires.
- Le chemin ancien de détail de classe applique le même enrichissement que la
  vue canonique. Si aucun téléphone ou courriel nominatif n'existe, les
  coordonnées générales de l'entreprise restent le dernier repli affichable.
- Le marqueur de détail passe à `DEV530-C13` : toutes les fiches de classe
  précédemment mises en cache sont rejetées et reconstruites.
- Lors d'un chargement ciblé, les accès convention sont filtrés par année et
  classe avant les lectures entreprise, contact et JotForm. Le changement de
  classe n'enrichit donc plus les centaines de conventions de l'année.
- « Convention enregistrée » et « APPRENTI » sont verts à texte blanc. Le
  repère `A` et le fond jaune apprenti restent inchangés. Les absences de
  convention et les ruptures restent rouges sur fond rose. Une nouvelle
  convention active après rupture redevient l'état courant vert, sans effacer
  l'historique rouge.
- La pastille technique « ENVIRONNEMENT VERT — VERSION EN LIGNE » est retirée
  du vert. Le bandeau bleu reste seulement dans l'archive de recette.
- Le contrat anti-régression est inscrit dans `DECISIONS_METIER.md` et dans le
  contrat qualité. Treize tests ciblés DEV528/DEV530 couvrent les sources de
  coordonnées, les ambiguïtés, le filtrage avant enrichissement, les couleurs,
  le fond apprenti et les deux rendus. La suite complète passe `744/744`.
- Aucun accès à la production Grist ni aucune écriture métier n'a été exécuté
  par ces tests. La validation nominative réelle reste distincte de la
  validation du code et des routes.
- Le commit applicatif `fc34d47` est publié sur les deux Web Apps vertes en
  version immuable `919`. Les `25/25` routes sont valides ;
  `suivi-conventions` a réussi au second essai autorisé après son démarrage à
  froid. Le rollback n'a donc pas été déclenché.
- Le contrôle navigateur non nominatif confirme l'accueil administratif et ses
  destinations admin/public, l'absence du badge vert et le parcours public
  `Point sur les stages` → `BAC PRO`. Après démarrage, la synthèse BAC PRO a
  quitté « Chargement » en environ douze secondes. Aucune fiche d'élève de
  production, affectation, génération, mission ou écriture Grist n'a été
  ouverte ou déclenchée par ce contrôle.

## Mise à jour du 9 octobre 2026 — DEV529 (placement précis du PDF de convention)

- La page « Paramètres de la convention » expose maintenant les douze zones
  imprimées : onze lignes métier et le QR code. Pour chacune, l'administrateur
  peut régler la page, X, Y, la largeur et la hauteur en points PDF.
- Le repère est documenté dans l'interface : origine au coin inférieur gauche
  de l'A4, X vers la droite, Y vers le haut et `1 mm = 2,835 points`. Pour
  descendre une zone, il faut donc diminuer Y.
- Un aperçu du PDF maître superpose les cadres et un point d'ancrage au coin
  inférieur gauche. Le changement de page et les modifications de coordonnées
  sont visibles avant enregistrement.
- Le QR conserve sa taille renforcée de `92 × 92 pt` et sa position par défaut
  descend de `12 pt` (`Y 716` vers `Y 704`) afin de rester sous le bord
  supérieur du tableau du nouveau modèle.
- La mise en page est conservée dans les propriétés Apps Script, hors Grist :
  aucun schéma métier ni donnée de convention n'est modifié. Les valeurs sont
  validées contre la page A4 avant enregistrement et le moteur garde les
  coordonnées historiques comme repli.
- Le chargement, la sauvegarde et l'aperçu passent par le pont serveur déjà
  éprouvé par les modèles Word/PDF. Le chargement initial possède lui aussi un
  délai borné et ne peut plus rester indéfiniment sur « Chargement ».
- Neuf tests DEV529 couvrent les limites A4, la persistance, le transport dans
  le payload PDF, le QR, l'aperçu, le contrat des boutons asynchrones et la
  syntaxe des scripts intégrés. La suite complète passe `736/736`.
- Le commit applicatif `b91745a` est publié sur les deux Web Apps vertes en
  version immuable `918` ; les `25/25` routes sont valides. Le contrôle visuel
  authentifié confirme le chargement des douze zones, l'aperçu du PDF maître,
  dix repères sur la page 1 et deux repères sur la page 2.

## Mise à jour du 9 octobre 2026 — DEV528 (responsables JotForm et démarrage public)

- Les exports JotForm réels contiennent bien `Nom du responsable`,
  `Téléphone entreprise` et `Adresse e-mail de l'entreprise`. L'ancien mapping
  importait le tuteur mais ne transportait pas ces trois informations dans
  l'accès convention, alors qu'elles restaient disponibles dans le `Raw_JSON`
  du tampon validé.
- Les vues de classe et les ordres de mission complètent désormais en lecture
  seule les champs manquants depuis la ligne JotForm validée correspondant au
  même élève, à la même classe et au même SIRET. Un rapprochement ambigu ou une
  ligne non validée est ignoré ; les valeurs déjà portées par la convention
  restent prioritaires.
- Les prochains imports JotForm écrivent directement le nom et les coordonnées
  du responsable dans les colonnes canoniques de la convention.
- Le premier affichage public relisait un snapshot volumineux avec jusqu'à
  soixante appels successifs à `getProperty`, puis devenait rapide grâce au
  cache. Les blocs persistants sont maintenant obtenus par un seul
  `getProperties`, sans reconstruction métier sur le chemin de consultation.
- Le marqueur de détail passe à `DEV528-C12` afin de rejeter les anciennes
  fiches de classe dépourvues des coordonnées JotForm. Six tests dédiés couvrent
  restauration, refus des lignes non validées, prochains imports, invalidation
  du cache et lecture groupée du premier chargement.

## Mise à jour du 9 octobre 2026 — DEV527 (adresse SIRET complète)

- Le diagnostic comparatif des SIRET `45218779200034` et `49141406600036`
  confirme que l'API officielle fournit une adresse complète dans les deux cas.
  Pour le second, elle fournit `43 B BOULEVARD PIERRE SEMARD`, le complément
  `IMMEUBLE BEL CANTO`, le code postal `06300` et la ville `NICE`.
- La différence provenait du chemin local : une fiche Grist trouvée par SIRET
  était utilisée même si sa rue était vide, empêchant l'appel à l'API. Une
  fiche locale n'est désormais prioritaire que si raison sociale, voie, code
  postal et ville sont tous renseignés.
- La réponse officielle complète est gardée quinze minutes côté serveur pour
  la validation finale du formulaire QR. Aucun enregistrement entreprise Grist
  n'est modifié automatiquement par cette réparation.
- Cinq tests dédiés couvrent fiche complète, fiche locale partielle, réponse
  NGE exacte, validation finale et refus d'une identité sans rue. La suite
  complète passe `721/721`.

## Mise à jour du 9 octobre 2026 — DEV526 (stabilité des parcours opérationnels)

- La colonne « Coordonnées entreprise » restait vide pour les PFMP alors que
  les responsables étaient présents dans Grist. Le code d'enrichissement était
  correct, mais les fiches de classe acceptaient encore le marqueur de cache
  antérieur à cet enrichissement. Le marqueur canonique passe à `DEV526-C11` :
  les anciennes fiches sont rejetées et reconstruites avec le nom, le prénom,
  le téléphone et le courriel du responsable disponibles.
- Les boutons d'affectation téléphonique et visiteur rendent maintenant leur
  état initial après succès, erreur et délai de vingt-cinq secondes. Une
  réponse tardive est ignorée et le message demande de recharger la classe
  avant de relancer ; l'écriture serveur reste un upsert et ne crée pas de
  doublon.
- Depuis une fiche de classe, « Ordres de mission » transmet la cible exacte
  et les dates affichées. La page charge immédiatement ce seul détail sans
  reconstruire le catalogue des trois familles. Son bouton est rétabli après
  succès, erreur ou délai de trente secondes.
- Le générateur de conventions lit Classes, Élèves et Périodes en un seul
  appel réseau parallèle, puis mémorise le résultat dix minutes avec une clé
  liée aux révisions Grist. Il ne dépend plus de trois lectures successives qui
  pouvaient dépasser le délai de vingt secondes.
- Une convention existante de mêmes élève, période et dates est reprise sans
  doublon. Si les dates diffèrent, la génération est refusée et renvoie vers le
  dossier administratif. Toutes les impressions utilisent désormais
  l'identifiant durable `rid`, ce qui permet de rééditer une convention après
  fermeture du navigateur, y compris le remplacement relié à une rupture.
- Après fusion locale, le PDF reste téléchargeable immédiatement puis est
  archivé dans Drive sous `Eucalyptus PFMP/Conventions PDF/année/niveau/classe/
  période`. Le lien et la taille sont conservés dans la convention Grist et
  réaffichés dans l'administration. Un échec d'archivage ne retire jamais le
  PDF déjà produit au navigateur.
- Le remappage SIRET strict conserve désormais explicitement `numeroVoie`, le
  nom donné par le service entreprise et le cache Grist à la rue normalisée.
  Le test reproduit la réponse exacte où raison sociale, code postal et ville
  étaient présents mais où la rue disparaissait avant l'affichage QR.
- Les tests dédiés DEV526 passent `8/8` et la suite complète passe `716/716`.
  Les actions réelles d'affectation, de création de convention, d'ordre de
  mission et d'archivage n'ont pas été déclenchées par les tests.

## Mise à jour du 9 octobre 2026 — DEV524 (chargement du générateur consolidé)

- Le blocage « Chargement… » du générateur de conventions a été reproduit sur
  le vert. La page lançait trois exécutions Apps Script concurrentes ; elles
  relisaient au total trois fois les classes et deux fois les élèves, puis la
  page attendait les trois réponses sans aucun délai maximal.
- Le générateur utilise maintenant un seul point serveur cohérent. Il lit une
  seule fois les classes, une seule fois les élèves et une seule fois les
  périodes, puis construit dans la même exécution les listes d'élèves, de
  promotions et de périodes officielles.
- Un délai de vingt secondes garantit que l'interface quitte toujours l'état
  « Chargement… ». En cas de panne durable, les trois listes affichent leur
  état vide et un message précis demande de recharger, au lieu de laisser la
  page bloquée sans explication.
- Le test DEV488 vérifie le nombre exact de lectures, la réponse consolidée,
  l'absence des trois anciens appels concurrents et le délai maximal. Les tests
  ciblés passent.
- Une première publication du seul lot DEV523 a été interrompue dès le
  signalement utilisateur. Les deux Web Apps actives sont restées sur la
  version immuable `906` ; aucun déploiement n'a été déplacé.
- Une première publication combinée en version `907` a ensuite validé `24/25`
  routes mais la route publique `suivi-conventions-public` a dépassé deux fois
  le délai de soixante secondes. Le rollback automatique a remis les deux Web
  Apps sur `906`. Isolée après le rollback, cette route a répondu en `4,848 s`.
- Son démarrage sans paramètre d'année appelait encore le contexte annuel
  Grist. Il utilise maintenant l'année scolaire courante calculée localement ;
  la consultation d'une année explicitement demandée reste inchangée. La suite
  complète finale passe `708/708`.

## Mise à jour du 9 octobre 2026 — DEV523 (géocodage Grist résilient et régressions opérationnelles)

- La cause du refus Grist `400` pendant le géocodage a été isolée : la table
  `EUC_GEO_ENTREPRISES_PFMP` pouvait avoir été créée avant l'ajout de la
  colonne `Commune`, alors que le moteur tentait ensuite de l'écrire. Le
  contrôle de schéma existait mais n'était jamais appelé par le parcours
  courant.
- L'ouverture de l'outil et toute écriture de coordonnées contrôlent maintenant
  le schéma et ajoutent uniquement les colonnes structurelles absentes. Le
  contrôle réussi est mémorisé six heures sous une nouvelle clé de version.
- Les adresses sont enregistrées par sous-lots de dix. Si Grist refuse un
  sous-lot, chaque adresse est rejouée séparément : les adresses valides restent
  acquises, l'adresse fautive demeure à traiter et l'interface affiche le bilan
  partiel au lieu de perdre les quarante résultats du lot.
- Le géocodage complet reste plafonné à quarante recherches par exécution et
  reprend automatiquement les adresses restantes. Il s'arrête proprement sur
  une adresse refusée et peut être relancé sans retraiter les coordonnées déjà
  enregistrées.
- Le même lot corrige le voile « Chargement des données... » déclenché par des
  cartes non navigables, ajoute « Nom commercial / enseigne » à la correction
  administrative d'une convention et normalise les anciens alias JotForm pour
  restaurer le responsable entreprise dans les listes de classe.
- Les tests ciblés passent (`25/25` géocodage, `11/11` coordonnées entreprise,
  `4/4` régressions opérationnelles) et la suite complète combinée avec
  DEV524 et l'allègement de la route publique passe `708/708`.
  Aucun géocodage réel, aucune convention et aucune donnée nominative n'ont été
  écrits pendant les tests.

## Mise à jour du 9 octobre 2026 — DEV522 (remplacement après rupture retrouvable)

- Une convention enregistrée comme `INTERROMPUE` pouvait disparaître de la
  recherche annuelle de « Administration des conventions » lorsque les champs
  utilisés par l'ancien filtre d'éligibilité étaient absents. Le bureau ne
  pouvait alors plus rouvrir la convention d'origine pour créer son
  remplacement relié.
- Le filtre commun conserve désormais explicitement les conventions
  `INTERROMPUE`, y compris après révocation de leur ancien QR. Elles restent
  consultables dans l'administration, tandis que la création du remplacement
  continue d'exiger l'ouverture de la convention d'origine, de nouvelles dates
  et un motif.
- Le générateur général n'est pas utilisé pour ce parcours : le bouton
  « Créer la nouvelle convention après rupture » maintient le lien historique,
  ne copie aucune entreprise et génère un nouveau QR propre au remplacement.
- Un test dédié reproduit une convention interrompue sans les anciens champs
  d'éligibilité, vérifie sa présence dans la bonne année et son absence d'une
  autre année. Les tests ciblés passent et la suite complète passe `698/698`.
  Aucune donnée Grist ni convention réelle n'a été créée ou modifiée.
- Le commit applicatif `3a38bed91430375aeb2ab9d31b26d9779cbf012f` a été
  publié sur les deux Web Apps vertes existantes dans la version Apps Script
  immuable `906`. Le projet distant a été relu après le push et les `25/25`
  routes vertes sont valides ; aucun rollback n'a été nécessaire. La présence
  du dossier réel interrompu n'a pas été contrôlée nominativement afin de ne
  pas lire les données de production sans autorisation explicite.

## Mise à jour du 9 octobre 2026 — DEV521 (noms des jeunes dans l’administration des conventions)

- La liste « Administration des conventions » affichait « Jeune non
  renseigné » alors que la convention était bien reliée à un élève. La cause
  était le lecteur commun des références Grist : pour la forme sérialisée
  `["L", id]`, il tentait de convertir le marqueur `L` en identifiant et ne
  retrouvait donc jamais la fiche élève.
- Le lecteur accepte désormais les références numériques, les listes Grist,
  les objets portant un identifiant et les alias historiques réellement
  utilisés. La liste, la recherche et le détail d'une convention partagent la
  même résolution ; les instantanés de nom restent un repli lorsque la
  référence n'existe pas.
- La route prioritaire n'utilise plus l'ancien cache HTML nominatif P3.2, dont
  la clé ne distinguait pas les versions publiées. Elle appelle directement le
  chargeur courant et ses lectures groupées afin qu'un ancien onglet ne puisse
  pas réinjecter une liste périmée après publication.
- Quatre tests dédiés couvrent la forme `["L", id]`, l'affichage, la recherche,
  le détail et le repli historique. Les tests ciblés connexes passent et la
  suite complète passe `697/697`. Aucune donnée Grist ni convention n'a été
  modifiée par le correctif ou ses tests.
- Le commit applicatif `b779e5f41e9fe40e876633bc5d90578f46171e4f` a été
  publié sur les deux Web Apps vertes existantes dans la version Apps Script
  immuable `905`. Le projet distant a été relu après le push et les `25/25`
  routes vertes sont valides ; aucun rollback n'a été nécessaire.
- Le contrôle réel en lecture seule sur la Web App verte administrateur a
  chargé `129` dossiers pour `2026-2027`. Une recherche générique a affiché
  `20` propositions avec une identité élève et `0` occurrence de « Jeune non
  renseigné ». Aucun dossier n'a été ouvert et aucune action métier n'a été
  exécutée.

## Mise à jour du 9 octobre 2026 — DEV520 (canaux du centre et responsable entreprise)

- Le centre d'administration inversait les deux Web Apps vertes : les outils
  d'administration, dont « Administration des conventions », étaient envoyés
  vers le déploiement public, tandis que les deux accès de consultation
  utilisaient le déploiement administrateur. Les destinations sont maintenant
  injectées explicitement selon leur rôle avant le rendu ; aucun identifiant de
  déploiement n'est conservé dans le modèle du centre.
- La même correction est appliquée aux navigations administratives secondaires
  du suivi, du dossier d'apprentissage et du changement de classe. Une page
  publique conserve son URL publique et une page d'administration conserve son
  URL administrateur, même si les deux déploiements partagent le même projet
  Apps Script.
- La colonne « Coordonnées entreprise » ne délègue plus son rendu à l'ancien
  formateur qui ignorait les coordonnées générales déjà enrichies. Elle affiche
  le responsable explicite, reconnaît les anciens noms de colonnes, respecte la
  case « tuteur identique au responsable », puis utilise téléphone et courriel
  généraux de l'entreprise en dernier recours.
- Lorsqu'une entreprise possède plusieurs contacts, un contact explicitement
  qualifié de responsable, représentant, signataire ou dirigeant est retenu
  seulement s'il est unique. En cas d'ambiguïté, aucune personne n'est choisie
  arbitrairement. L'enrichissement reste groupé et strictement en lecture seule.
- Le marqueur canonique passe à `DEV520-C10` pour invalider les anciennes vues
  de classe où la colonne restait vide. Les tests ciblés couvrent les liens des
  deux canaux, les alias historiques, le responsable distinct du tuteur, le cas
  « tuteur responsable », le repli entreprise et le refus d'un choix ambigu.

## Mise à jour du 9 octobre 2026 — autorisation permanente de publication verte

- Chaque lot applicatif terminé est désormais publié automatiquement sur les
  deux Web Apps vertes existantes après tests complets, relecture du diff,
  commit et push Git. Aucune nouvelle confirmation de déploiement n'est requise.
- Cette règle ne modifie aucune protection métier : production Grist, import
  réel, écriture élève ou convention, courriel, ordre de mission et activation
  LIVE restent interdits sans autorisation explicite propre à l'action.
- Le contrat est protégé par un test dédié et la suite complète passe `687/687`.
- Le commit exact `c994f107c066ae0c746653b69d2e29f2efbbf1ce` a été publié
  automatiquement sur les deux Web Apps vertes existantes dans la version Apps
  Script immuable `902`. Le projet distant a été relu après le push et les
  `25/25` routes vertes sont valides ; aucun rollback n'a été nécessaire.

## Mise à jour du 9 octobre 2026 — DEV519 (QR et coordonnées entreprise PFMP)

- Le formulaire QR pouvait afficher un SIRET prérempli de quatorze chiffres
  tout en conservant le compteur à `0 / 14`. Le remplissage JavaScript ne
  déclenchait pas le contrôle `input`. Le compteur, l'état du bouton de
  recherche et la validation sont désormais recalculés après chaque
  préremplissage ou résultat officiel.
- Lorsque « tuteur identique au responsable » était coché, les cinq champs
  tuteur masqués restaient marqués `required` par une seconde couche de
  validation. La validation applicative les ignorait, puis la validation HTML
  native bloquait l'enregistrement avec le message générique observé. Leur
  caractère obligatoire et leur astérisque suivent maintenant réellement la
  case. Une autre erreur HTML nomme désormais le champ concerné.
- Dans le suivi de classe, les apprentis recevaient leurs coordonnées depuis la
  fiche apprentissage, mais les PFMP n'utilisaient que les copies présentes sur
  la convention. Lorsqu'elles étaient vides, les coordonnées pourtant
  disponibles dans la fiche entreprise ou le contact lié n'étaient pas
  affichées. Le détail privilégie toujours les valeurs historiques de la
  convention, puis complète en lecture seule depuis la fiche entreprise et le
  contact explicitement lié. Une entreprise sans référence directe peut être
  retrouvée par son SIRET ; un contact non lié n'est repris que s'il est unique
  et actif, afin de ne jamais choisir arbitrairement entre plusieurs personnes.
- L'enrichissement est groupé pour toute la famille : au plus une lecture des
  entreprises et une lecture des contacts, jamais une requête par élève. Aucun
  formulaire QR, aucune convention et aucune donnée Grist n'ont été écrits
  pendant le diagnostic et les tests.
- Les tests ciblés DEV519 passent `6/6`, les contrôles connexes DEV513,
  DEV459 et DEV511 passent `42/42`, et la suite complète passe `687/687`.
  Le correctif est publié sur le vert dans la version immuable `902`.

## Mise à jour du 9 octobre 2026 — DEV518 (spinner des boutons réellement occupés)

- Le spinner transversal confondait l'état fonctionnel `disabled` avec une
  opération asynchrone en cours. Les boutons `Affecter`, normalement
  indisponibles tant qu'aucun élève et aucun professeur ne sont sélectionnés,
  tournaient donc dès le rendu de la fiche sans qu'aucune action ait été
  déclenchée.
- Un bouton désactivé reste désormais immobile. Le spinner transversal ne
  s'affiche que si le bouton vient d'être cliqué puis est désactivé par son
  traitement, ou si la page le marque explicitement avec `aria-busy` ou la
  classe `busy`. Le marqueur temporaire est supprimé dès que le bouton redevient
  disponible.
- La simulation couvre les trois états : indisponible sans animation, traitement
  réel animé et retour à l'état normal. Tests ciblés : `9/9` pour le canal de
  rendu et `13/13` pour le workflow de publication. Suite complète : `679/679`.
  Ce correctif est publié sur le vert dans la version immuable `902`.
- Le contrôle de non-régression nomme maintenant les deux autres écrans signalés :
  le bouton « Ouvrir le dossier » de l'administration des conventions et le
  bouton de vérification de la saisie QR restent immobiles tant qu'aucune action
  n'est en cours. Le point d'entrée commun du paquet applique ce contrat à toutes
  les routes vertes.
- Après ajout de cette couverture explicite, la suite complète passe `687/687`.
- Le contrôle HTTP ciblé des pages vertes « Administration des conventions » et
  « Accès sécurisé PFMP » confirme le contrat corrigé : bouton inactif sans
  spinner, absence d'erreur d'exécution et bandeau vert. Aucune convention,
  donnée Grist, recherche SIRET ou autre action métier n'a été enregistrée.

## Mise à jour du 9 octobre 2026 — DEV517 (géocodage vert durable)

- Le faux résultat « zéro entreprise » de la cartographie provenait du délai
  d'analyse, pas de l'absence d'entreprises. À froid, l'écran relisait
  successivement l'index annuel des suivis, les accès de convention et la table
  des coordonnées ; le premier appel dépassait 20 secondes et sa réponse était
  ignorée par l'interface, tandis qu'un second essai bénéficiait du cache Grist.
- Les candidats sont maintenant réunis dans un index annuel persistant,
  fragmenté sous la limite des propriétés Apps Script. Les filtres famille,
  classe et période sont appliqués en mémoire. L'index est lié aux révisions du
  snapshot canonique et de la table géographique, expire après six heures et
  est réenregistré après chaque lot de géocodage ou validation manuelle.
- Le contrôle dynamique confirme la présence de `112` adresses uniques pour
  2026-2027, dont `107` adresses françaises encore à géocoder. Après amorçage,
  une analyse complète répond en environ `6,8 s`. La cartographie TCAR PFMP n°1
  affiche encore `0` point pour une raison désormais exacte : aucune
  coordonnée validée n'existe encore pour ce filtre. Aucun géocodage réel ni
  aucune écriture Grist n'a été lancé pendant cette recette.
- Les contrôles ciblés de géocodage passent `22/22` et la suite complète
  `679/679`. Le commit exact
  `9982e81bc32cf5348a48d835c39f778d52b79098` a été publié directement sur les
  deux Web Apps vertes existantes en version Apps Script immuable `901`. Le
  contrôle post-publication valide `25/25` routes vertes. Le bleu demeure une
  archive technique et n'a été ni consulté, ni testé, ni publié pour ce lot.

## Mise à jour du 9 octobre 2026 — DEV514 et workflow direct vers le vert

- À la demande explicite de l'utilisateur, le canal bleu est retiré du workflow
  courant et devient une archive technique. Les évolutions partent de Git et
  sont publiées directement sur les deux Web Apps vertes existantes avec
  `scripts/pfmp-release.sh release-stable`. Le script reconstruit le commit
  exact, relit le projet vert, crée une version immuable, contrôle les 25 routes
  et revient automatiquement aux versions précédentes si le contrôle échoue.
- La régression TCAR provenait d'un filtre Grist trop précoce sur des colonnes
  de référence. Des conventions existantes étaient absentes de la vue annuelle
  avant même la normalisation des identifiants, ce qui classait deux élèves
  témoins à tort « Sans convention » pour PFMP n°1.
- DEV514 lit désormais les accès de l'année puis applique en mémoire les
  filtres normalisés de classe et de période. Le géocodage utilise la même
  stratégie et complète toujours le snapshot par les conventions actives,
  même lorsque ce snapshot est seulement incomplet. Le marqueur canonique
  passe à `DEV514-C6` pour forcer le renouvellement de la synthèse erronée.
- Les tests ciblés passent (`13/13`, `18/18`, `15/15`, `16/16`) et, après le
  retrait des anciens tests du workflow bleu, la suite complète locale passe
  `672/672`. La publication et la validation réelle sur
  le vert sont consignées après leur exécution ; aucune écriture métier de
  production n'est utilisée comme test.

## Mise à jour du 9 octobre 2026 — DEV513 (stabilisation des suivis et des parcours QR)

- La cause de l'attente infinie de la synthèse BAC PRO et du chargement très
  lent des infobulles était une reconstruction complète de la famille Grist
  déclenchée dans le parcours utilisateur. Une création de convention
  supprimait en outre le dernier snapshot complet avant cette reconstruction :
  le suivi n'avait alors plus rien à servir et repartait dans le calcul lourd.
- Une invalidation conserve désormais le dernier snapshot complet et ne retire
  que ses données transitoires. Pendant le recalcul, la famille sert cette
  version cohérente avec la mention « recalcul en cours » ; elle ne lance plus
  de reconstruction lourde depuis la page. Les cartes et les contrôles rapides
  utilisent le même résumé canonique embarqué, sans une requête par infobulle.
  Un délai maximal de quinze secondes remplace tout spinner infini par une
  erreur explicite et une action de nouvelle tentative.
- La création unitaire d'une convention, notamment un rattrapage, utilise un
  identifiant de requête stable contre les doublons. Elle rend la convention et
  son QR sans attendre la reconstruction des vues, laquelle est finalisée en
  arrière-plan. En cas de délai dépassé, une nouvelle tentative avec le même
  identifiant est sûre.
- Les historiques du suivi n'affichent plus les enregistrements initiaux comme
  « séquences précédentes » et convertissent proprement les dates ISO ou Unix.
  Seules une rupture, une annulation ou une vraie séquence de remplacement sont
  présentées comme historique. Le parcours différencié reste un décompte de la
  période P.dif. et ne devient pas artificiellement un statut de PFMP n°1 ; ce
  choix futur ne retire toutefois jamais l'élève de l'effectif de PFMP n°1 ou
  n°2.
- Les QR des conventions ont été agrandis à environ 30 mm, rendus en haute
  définition et avec une correction d'erreur supérieure pour mieux résister à
  la photocopie. Leur règle métier ne change pas : utilisables avant la date
  réelle de début, passage obligatoire par le bureau à partir du début, puis
  expiration définitive après la fin.
- Le géocodage peut maintenant établir sa liste à partir des conventions
  actives lorsque les détails de suivi ne sont pas encore matérialisés. Il ne
  doit plus conclure à tort qu'il existe zéro entreprise dans ce cas ; les
  dossiers révoqués, supprimés, interrompus ou annulés restent exclus.
- Les tests ciblés couvrent les régressions observées : absence de calcul lourd
  dans le rendu famille, conservation du dernier snapshot, résumé rapide
  embarqué, délai visible, idempotence de la génération, historique lisible,
  QR agrandi et repli du géocodage.
- La maintenance du snapshot contenait encore l'identifiant d'une ancienne
  base Grist (`b2CyeMEdVEMS`). Le bleu refusait donc lui-même la reconstruction
  avant toute lecture métier. La cible est maintenant déterminée strictement
  par le canal : recette `kB8bvDag8x7D` sur le bleu, production
  `3pnVrygfNn7c` seulement sur le vert. Toute cible incohérente ou inconnue est
  refusée. Un test interdit le retour de l'ancien identifiant.
- La suite complète passe à `672/672`. Le code applicatif exact
  `5206f6802f1fd738f1e919df0bacb3b957d9b748` a été poussé puis relu sur le
  projet bleu. Le contrôle HTTP valide `25/25` routes. Le navigateur a ouvert
  les `25` routes contractuelles, toutes leurs destinations de navigation
  visibles et les quatre destinations supplémentaires détectées (consommation
  API et familles BAC PRO, BTS et CAP), soit `29/29` pages sans erreur, page
  blanche, authentification inattendue ni sortie du canal `/dev`.
- La reconstruction bleue s'est terminée en `12,8 s` au lieu d'échouer sur la
  cible Grist. L'audit de recette retourne toutefois `0` période et `0` résumé
  BAC PRO. L'interface termine donc par un état vide explicite et une action de
  reprise, mais la parité métier TCAR (`effectif`, `conventions`, `apprentis`,
  `sans convention`, `parcours différencié`) ne peut pas être certifiée avec
  cette recette vide.
- Ce lot ne touche ni la production Grist, ni les données élève/convention, ni
  les courriels ou ordres de mission. Le vert reste inchangé en version
  immuable `894`. Aucune promotion ne doit être faite tant que la recette ne
  contient pas un jeu BAC PRO représentatif permettant d'homologuer les
  décomptes observés par l'utilisateur.

## Mise à jour du 8 octobre 2026 — DEV512 (fusion PDF et signalement jaune)

- Le moteur de fusion du dossier d'apprentissage mesure désormais le texte avec
  les métriques exactes de la police incorporée au PDF. Il masque uniquement la
  zone de la balise, sur toute sa hauteur, puis redimensionne les valeurs longues
  dans cet emplacement. Les libellés voisins ne doivent plus perdre leurs
  caractères et les accolades résiduelles sont supprimées.
- Lorsqu'une balise reconnue n'a aucune donnée, sa zone devient une ligne jaune
  à compléter manuellement. Une valeur réellement fusionnée reste sans jaune.
  Le récapitulatif de génération indique le nombre de champs traités, de champs
  absents signalés en jaune et de valeurs compactées.
- Le contrôle visuel local du modèle PDF existant de huit pages a traité
  `195` emplacements, dont `157` valeurs absentes signalées en jaune et `3`
  valeurs compactées. Les huit pages ont été rendues et examinées sans accolade
  résiduelle ni chevauchement visible. Ce contrôle utilise le modèle disponible,
  pas encore le nouveau Word que l'utilisateur est en train de retravailler.
- Le parcours navigateur a aussi révélé deux défauts hors moteur PDF : le lien
  `Accueil PFMP` de `Fin de Terminale` repartait vers un alias Apps Script, et
  la cartographie échappait au repère visuel de canal. Le lien vert vise
  maintenant exactement `https://alternance.loucodi.fr/`; le bleu reste sur son
  `/dev`. La cartographie reçoit le bandeau bleu ou vert, et l'enregistrement du
  parcours différencié protège le double clic avec spinner et délai maximal.
- Une première promotion en version immuable `893` a été rejetée par le contrôle
  navigateur à cause du lien `Accueil PFMP` incorrect. Les deux Web Apps vertes
  ont été remises immédiatement sur `892`, avant la correction et la création
  d'un nouveau candidat.
- Le candidat final exact `54760a0605ab77178ba14fc9ffa61b48dff64666`
  passe `656/656` tests. Le bleu a été publié puis relu avec une empreinte
  identique. Les `25/25` routes, `49` navigations internes visibles et `3`
  destinations supplémentaires ont été contrôlées dans le navigateur. Les
  chargements Google transitoires observés lors de certains passages ont été
  rejoués avec succès sur les pages concernées.
- Après autorisation explicite, ce candidat a été promu à l'identique sur les
  deux Web Apps vertes existantes dans la version Apps Script immuable `894`.
  Les URL sont inchangées. Le contrôle HTTP vert est à `25/25`; le navigateur a
  couvert les `25` routes, `40` navigations internes visibles et les `3`
  destinations supplémentaires. Un incident transitoire sur l'import des
  professeurs a été rejoué isolément avec succès.
- La publication n'a déclenché aucun import Pronote ou JotForm, aucune écriture
  Grist métier, aucune distribution réelle, aucun courriel et aucun ordre de
  mission. Une génération réelle avec le futur PDF exporté du Word retravaillé
  reste nécessaire pour valider visuellement ce nouveau modèle particulier.

## Mise à jour du 8 octobre 2026 — DEV511 (dates individuelles et remplacement après rupture)

- La génération unitaire d'une convention permet désormais de conserver la
  période officielle de rattachement tout en enregistrant des dates réelles
  différentes et un motif obligatoire. L'administration ne saisit aucune
  entreprise dans ce parcours : l'entreprise, son responsable et le tuteur
  restent renseignés par l'élève au moyen du QR de la nouvelle convention.
- Une convention commencée peut être déclarée `INTERROMPUE` avec sa date de fin
  réelle et son motif. Son QR est révoqué immédiatement ; l'enregistrement et
  l'entreprise d'origine restent conservés dans l'historique.
- Depuis cette convention interrompue, l'administration peut créer une seule
  convention de remplacement, reliée à la même période officielle. Elle saisit
  uniquement les nouvelles dates et leur motif. La nouvelle séquence commence
  vide de toute entreprise, responsable ou tuteur et reçoit son propre QR.
- Le suivi conserve une seule ligne élève, montre l'ancienne séquence en rouge
  avec son ancien lieu et montre la nouvelle séquence comme
  `À compléter par l'entreprise`. Tant que le QR n'a pas été complété, elle ne
  compte pas comme convention couvrante et ne peut pas produire d'ordre de
  mission. La séquence interrompue n'est jamais missionnable.
- Un QR est utilisable avant la date réelle de début. À partir de cette date,
  il oriente l'élève vers le bureau PFMP au lieu d'accepter une saisie tardive ;
  après la date de fin, il est définitivement expiré. La validité est revérifiée
  lors de chaque reprise et au moment de l'enregistrement final.
- Les tests DEV511 couvrent `9/9` scénarios simulés, dont la révocation lors de
  la rupture, l'absence de copie des données entreprise, l'unicité du
  remplacement, le cycle de vie du QR, la visibilité dans le suivi et
  l'exclusion des ordres de mission. La suite complète passe à `651/651` ; le
  premier lancement depuis le worktree caché avait été refusé par le confinement
  Snap de Chromium, puis le même arbre exact a été contrôlé avec succès depuis
  un chemin visible par le navigateur.
- Le commit applicatif exact
  `10476433ab2fc27afb0960b188d302e7402bd7f1` a été poussé sur le `HEAD` bleu
  puis relu avec une empreinte identique. Le contrôle HTTP et le parcours réel
  dans le navigateur valident les `25/25` routes, le bandeau bleu, le maintien
  de tous les liens visibles sur `/dev`, ainsi que les trois sous-parcours
  BAC PRO, BTS et CAP. L'interface publique ne présente pas le bouton
  `Ordres de mission`.
- Le formulaire bleu affiche bien les dates individuelles, leur motif et
  l'instruction selon laquelle l'entreprise, le responsable et le tuteur sont
  saisis ultérieurement par le QR. La recette ne fournit toutefois aucun élève
  exploitable pour exécuter une rupture réelle : aucune écriture métier, aucun
  QR réel, aucun ordre de mission, aucun courriel et aucun accès à la production
  Grist n'ont été exécutés. Le parcours métier complet reste donc validé par
  simulation et tests, pas garanti de bout en bout sur une donnée réelle.
- Après autorisation explicite, exactement ce candidat bleu a été copié vers le
  projet stable et promu sur les deux Web Apps vertes existantes dans la version
  Apps Script immuable `892`. Leurs URL sont inchangées ; les `25/25` routes
  vertes sont valides et le retour automatique vers `891` n'a pas été
  nécessaire.

## Mise à jour du 8 octobre 2026 — DEV508 à DEV510 (navigation famille fiable)

- Le contrôle navigateur après DEV507 a montré que `doGet` appelait d'abord
  `EUC_DEV455_routeDetail_`. Ce routeur rendait encore directement la vue
  canonique synchrone et empêchait donc d'atteindre les deux délégations
  asynchrones déjà corrigées plus bas dans la chaîne.
- La route administrative `suivi-conventions-famille` délègue maintenant dès
  ce premier aiguillage à la coque DEV504. Une recette lente ou sans snapshot
  rend d'abord son interface et ses états de chargement, délai et erreur.
- La vue canonique, encore utilisée par le canal public, affiche désormais un
  état vide explicite lorsqu'aucune classe n'est disponible au lieu d'une zone
  blanche.
- Le contrôle navigateur du premier candidat DEV508 a ensuite montré que la
  route famille publique restait synchrone et dépassait le délai. Elle utilise
  désormais la même coque asynchrone, sans `Accueil PFMP`, sans maintenance
  Snapshot et avec des destinations exclusivement publiques.
- Le clic réel `Voir les classes` de l'accueil public a aussi révélé une
  navigation confinée dans l'iframe Apps Script, interprétée par Google comme
  un accès à une ressource Drive. Le bouton navigue maintenant explicitement
  dans la fenêtre haute vers la route Web App publique.
- Les tests de régression couvrent précisément le premier routeur, les routes
  publiques, la sortie d'iframe et l'état vide. Tests ciblés DEV504 : `13/13`;
  vues canoniques : `16/16`; suite complète : `642/642`.
- Le candidat exact
  `ffdac5922034163a77e05f3d7840141b36a00447` a été publié et relu sur le bleu.
  Les `25/25` routes bleues sont valides. Le navigateur a parcouru l'accueil
  public puis la famille BAC PRO : la coque s'affiche immédiatement et la
  recette vide se termine par un état explicite au lieu d'une erreur Apps
  Script. La recette ne fournissant pas de détail de classe, l'absence du
  bouton public reste couverte sur le bleu par le test de rendu `16/16`, et
  n'est pas présentée comme un parcours de bout en bout bleu.
- Après l'autorisation explicite, ce candidat a été promu à l'identique sur les
  deux Web Apps vertes existantes dans la version Apps Script immuable `891`.
  Leurs URL sont inchangées et les `25/25` routes vertes sont valides ; aucun
  retour à la version `890` n'a été nécessaire.
- Le contrôle métier réel du vert a parcouru l'accueil public, BAC PRO, TCAR et
  la PFMP n°1. Le détail public ne contient ni lien, ni bloc
  `Ordres de mission`; le même détail administratif conserve ce lien. Le fil
  administratif `Accueil PFMP` vise exactement
  `https://alternance.loucodi.fr/`. La navigation publique rejoint bien le
  déploiement public configuré, sans page blanche ni erreur Apps Script.
- La publication et ses contrôles n'ont déclenché aucun import, aucune écriture
  Grist, aucun PDF, aucun courriel et aucun ordre de mission réel.

## Mise à jour du 8 octobre 2026 — DEV506 (navigation famille réellement non bloquante)

- La recette navigateur suivant les liens visibles a mis en évidence un défaut
  que le contrôle `25/25` des URL de base ne pouvait pas voir : depuis
  `Suivi des conventions`, le clic `Voir les classes` appelait encore le
  routeur synchrone DEV340. Sur la recette bleue dépourvue de
  `EUC_SUIVI_PFMP_INDEX`, ce routeur produisait une page d'erreur Apps Script
  avant même que la coque asynchrone DEV504 soit rendue.
- Le routeur prioritaire délègue désormais immédiatement à la coque DEV504.
  L'absence de snapshot devient un état vide ou une erreur récupérable dans la
  page ; elle ne peut plus casser la navigation.
- Un test de régression contrôle l'ordre réel du routeur prioritaire. Tests
  ciblés : DEV504 `9/9`, vues publiques `16/16`, missions `12/12`. Suite
  complète : `638/638`.
- Le premier candidat bleu `8677e46` n'a volontairement pas été promu après la
  découverte de cette erreur. Le correctif DEV506 doit être commité, republié
  sur le bleu, puis la navigation famille et le détail public doivent être
  revérifiés avant toute promotion verte.
- La première republication DEV506 a aussi révélé une divergence de
  configuration : les garde-fous du code visaient de nouveau l'ancienne copie
  personnelle `j1j…`, contrairement au contrat permanent. La cible bleue est
  rétablie sur `https://camin.getgrist.com` / `kB8bvDag8x7D`; l'ancienne copie
  est de nouveau refusée par les tests.

## Mise à jour du 8 octobre 2026 — DEV505 (séparation des commandes publiques)

- Le détail public d'une classe ne contient plus le bouton administratif
  `Ordres de mission`. Le lien est retiré du HTML public, avec un filet CSS de
  sécurité ; le même gabarit conserve le bouton et son contexte complet dans
  l'administration.
- La synthèse administrative par famille rend désormais sa coque avant la
  lecture métier, puis charge les données par appel asynchrone avec états de
  chargement, délai prolongé, erreur exploitable et nouvelle tentative. Une
  lecture Grist lente ne doit plus produire une page blanche.
- Tests ciblés : vues publiques `16/16`, missions `12/12`, parcours DEV504
  `8/8`. Suite complète finale : `637/637`. Ces résultats sont des tests
  automatisés ; la publication bleue, les 25 routes et les parcours de
  navigation restent à contrôler avant toute promotion verte.
- La continuation après interruption est cadrée pour le prochain lot mais
  n'est pas encore implémentée dans ce candidat.

## Mise à jour du 8 octobre 2026 — DEV504 (parcours métier et temps de réponse)

- Le contrôle qualité distingue désormais quatre preuves : tests simulés,
  ouverture des routes, navigation et parcours métier de bout en bout. La
  formule « tout est testé » est interdite lorsque seul le contrôle des URL a
  été exécuté.
- Les journaux de la recette précédente ont objectivé les blocages : un import
  JotForm a terminé côté serveur en `262,759 s`, l'ouverture de la famille BAC
  PRO a attendu environ `41,872 s`, et les analyses concurrentes de la migration
  ont duré environ `77 à 102 s`. Le lot PDF a bloqué le navigateur à `18/31`.
- La reconstruction après import repart maintenant du snapshot familial déjà
  matérialisé, ne recalcule que les couples classe/période réellement touchés et
  ne réécrit plus les détails inchangés. Les lectures groupées de conventions
  et d'affectations sont filtrées aux classes ciblées.
- La synthèse par famille essaie d'abord son cache/payload persistant local,
  sans attendre une lecture Grist. Pendant un recalcul, la dernière synthèse
  complète reste visible avec son marqueur de recalcul.
- Le rattachement spécial JotForm dispose d'un bouton explicite
  `Enregistrer le rattachement pour cet import`. Une modification non
  enregistrée bloque le clic final ; l'import affiche sa phase et sa durée.
- La fusion de conventions en lot conserve chaque document PDF en mémoire et
  copie directement ses pages. Elle ne sérialise puis ne recharge plus chaque
  convention, cède régulièrement la main au navigateur et affiche le temps
  écoulé.
- Tests ciblés DEV504 : `7/7`; tests JotForm : `19/19`; suite complète :
  `635/635`. À ce stade, il s'agit de preuves automatisées : la publication
  bleue et les parcours navigateur chronométrés restent à effectuer avant de
  considérer le candidat homologué. Le vert n'est pas modifié.

## Mise à jour du 7 octobre 2026 — DEV503 (dates réelles et rattachement manuel JotForm)

- Le précontrôle de migration JotForm continue de refuser tout rapprochement automatique par simple chevauchement. Une convention dont les dates ne correspondent pas sans ambiguïté à la vraie classe reste bloquée avant toute écriture.
- L’écran d’import propose maintenant, pour les seules lignes cochées, un bouton `Rattachement spécial / début retardé`. L’utilisateur choisit explicitement la période officielle autorisée pour la classe et l’année, conserve les dates réelles et saisit un motif obligatoire.
- Pour `Début retardé`, le début réel doit être postérieur au début officiel et la fin réelle doit rester exactement la fin officielle. Le cas `7 octobre 2026 → 16 octobre 2026` peut donc être rattaché à la PFMP finissant le 16 ; `7 octobre → 17 octobre` reste refusé.
- Le suivi et les ordres de mission utilisent l’identifiant de la période officielle choisie. Les dates réelles et la situation sont conservées dans l’accès de convention ; le libellé garde également une trace lisible du rattachement et du motif.
- Tests ciblés JotForm : `19/19`. Suite complète : `628/628`. Aucun import, aucune convention, aucun courriel et aucun ordre de mission réel n’ont été déclenchés ; la production Grist n’a pas été consultée.
- Publication : le candidat bleu exact `9fc0536b7da66b9dd90e4af789aa2a875a5dd83a` a été relu puis promu par le workflow contrôlé sur la version Apps Script immuable `890` des deux Web Apps vertes existantes. Leurs URL n’ont pas changé ; les contrôles ont obtenu `25/25` routes valides sur le bleu puis `25/25` sur le vert. La version `889` reste disponible comme version antérieure de repli.
- La publication n’a déclenché aucun import JotForm, aucune convention, aucun courriel et aucun ordre de mission. L’ouverture des routes est validée ; le premier rattachement réel `07/10/2026 → 16/10/2026` doit encore être contrôlé fonctionnellement sur une ligne prête avant de confirmer son import.

## Mise à jour du 7 octobre 2026 — DEV502 (cohorte courante et sélection des classes Pronote)

- La recherche du dossier d’apprentissage mélangeait les inscriptions annuelles : un même jeune pouvait apparaître en `1MVA1` dans la cohorte historique 2025-2026 et en `TMVA1` dans la cohorte courante 2026-2027. Les deux lignes Grist sont légitimes et restent conservées ; l’erreur provenait de l’index applicatif qui filtrait seulement `Actif` et `Present_dernier_import` sans filtrer l’année scolaire.
- L’index du dossier d’apprentissage résout maintenant la référence `Annee_scolaire` par la table `Annees_Scolaires` et ne propose que l’année scolaire courante. Aucune inscription historique n’est supprimée ni modifiée.
- La page d’import Pronote possédait déjà la persistance des correspondances et exclusions de classes. Son écran rend désormais le choix explicite : après analyse, chaque classe Pronote dispose d’une case `Inclure dans PFMP`. Une classe décochée est exclue de la prévisualisation et de l’import, et le choix peut être mémorisé pour l’année et la source LP/LGT.
- Tests ciblés du dossier et de la sélection des classes : `28/28`. Suite complète : `624/624`.
- Contrôle navigateur bleu : la recherche `NIGITA` ne renvoie plus que l’inscription courante `TMVA1`; l’ancienne inscription `1MVA1` reste conservée dans l’historique mais n’est plus proposée dans ce dossier.
- Publication : le commit `cce5a6bb396d06450f69c856ad5c7e8bcf4bead7` a été publié et relu sur le bleu, puis promu par le workflow contrôlé sur la version Apps Script immuable `889` des deux Web Apps vertes existantes. Les URL n’ont pas changé; les contrôles ont obtenu `25/25` routes valides sur le bleu puis `25/25` sur le vert.
- Aucun import Pronote, aucune suppression d’inscription historique et aucune écriture dans Grist n’ont été déclenchés pendant cette publication. La production Grist n’a pas été consultée directement pendant le contrôle ciblé.

## Mise à jour du 7 octobre 2026 — DEV501 (table complémentaire absente en recette)

- Le contrôle métier du dossier d’apprentissage bleu a révélé un cas que l’audit des routes ne couvrait pas : la page HTML répondait correctement, mais le choix d’un élève déclenchait une lecture de `EUC_APPRENTISSAGE_PFMP`, table absente de la recette, puis un `404 Table not found`.
- Les élèves restent une donnée obligatoire. En revanche, l’absence en recette des tables complémentaires `EUC_RESPONSABLES_ELEVES_PFMP` ou `EUC_APPRENTISSAGE_PFMP` produit désormais un dossier avec champs vides, sans masquer les autres erreurs Grist.
- Un test reproduit explicitement le `404` observé et exige que le dossier reste chargeable. Le contrôle des routes ne sera plus présenté comme un test complet du parcours métier : il prouve seulement l’ouverture des pages.
- Tests ciblés du dossier : `26/26`. Suite complète : `622/622`.
- Le correctif vise uniquement le canal bleu. Le vert et la production Grist restent inchangés.

## Mise à jour du 7 octobre 2026 — DEV500 (Word éditable, PDF directement fusionné)

- Le modèle maître reste un fichier Word de huit pages. Après modification, l’utilisateur l’exporte en PDF puis charge directement ce PDF dans `Gérer les modèles PDF`; aucun import Google Docs n’est requis.
- La cause de l’échec de fusion a été reproduite : sept balises longues étaient coupées ou entrelacées dans le texte du PDF par Word, notamment dans les trois colonnes du positionnement. Elles sont remplacées par les alias courts `{{EL_PROJET}}`, `{{EL_SHN}}`, `{{PAA}}`, `{{PAE}}`, `{{PAO}}`, `{{PCE}}` et `{{PCO}}`.
- Le DOCX préparé et son export PDF contiennent `137/137` balises distinctes lisibles d’un seul tenant. Les huit pages A4 ont été rendues et contrôlées visuellement.
- Le site bleu accepte plusieurs PDF téléversés directement, conserve un seul modèle par défaut, retire un modèle de la configuration sans supprimer physiquement le fichier, et refuse les anciens modèles Google Docs devenus incompatibles.
- La fusion s’effectue côté navigateur avec les positions réellement extraites du PDF. Elle exige huit pages, la présence des balises cœur et au moins cent balises reconnues avant de produire le document.
- Tests ciblés DEV464/DEV500 : `25/25`. Suite complète : `621/621`. Le canal bleu a été publié, relu après `clasp push`, puis contrôlé avec `25/25` routes valides.
- Le vert et la production Grist restent inchangés.

## Historique DEV499 (solution Google Docs abandonnée)

- Le dossier d’apprentissage utilise désormais le document Word métier de huit pages comme base éditable. Une préparation locale conserve la mise en page, vérifie que chaque balise reste dans une seule séquence Word et remplace les anciennes balises de pagination par les champs natifs `PAGE` et `NUMPAGES`.
- Le fichier prêt à importer dans Google Drive reste hors Git, car il contient les mentions du document métier. Une documentation opératoire et un script reproductible permettent de repartir du DOCX source après chaque évolution.
- Le site bleu accepte plusieurs modèles Google Docs, impose un modèle par défaut et refuse les anciens fonds PDF. Lors d’une génération, il copie temporairement le document maître, remplace les `135` champs autorisés, ajoute la date d’édition, refuse toute balise résiduelle, exporte le résultat en PDF puis place uniquement la copie temporaire à la corbeille. Le modèle maître n’est jamais modifié.
- Les champs élève, responsables, scolarité antérieure, entreprise, contrat et positionnement déjà présents dans le formulaire sont transmis au moteur de fusion. Une donnée absente reste vide ; aucune valeur personnelle n’est inventée.
- Tests ciblés DEV464/DEV499 : `25/25`; suite complète : `621/621`. Le contrôle visuel local des huit pages confirme la conservation de la mise en page et les pieds de page `1/8` à `8/8`.
- Le commit applicatif `6ad78d12e40cbd48c1e44cfb840e118f9b2383a7` a été publié uniquement sur le `HEAD` bleu puis relu avec une empreinte identique. Les `25/25` routes bleues sont valides, dont `dossier-apprentissage-pfmp`.
- L’import automatique du DOCX dans Google Drive n’a pas abouti à cause d’une erreur interne du connecteur. Le fichier local validé est conservé ; son import manuel comme Google Docs et son enregistrement dans la liste des modèles bleus restent nécessaires avant le premier essai de fusion.
- Ce lot vise uniquement le canal bleu. Les Web Apps vertes, la production Grist, les imports réels, les courriels et les écritures élève/convention restent inchangés.

## Mise à jour du 7 octobre 2026 — DEV498 (promotion bleu → vert)

- L’audit différentiel du candidat bleu a localisé les quatre derniers échecs : trois tables optionnelles absentes de la recette provoquaient une erreur Grist `404`, tandis que la page Destinataires effectuait toutes ses initialisations avant le premier affichage et dépassait le délai de contrôle.
- L’administration des conventions affiche désormais son véritable écran avec un état vide explicite lorsque la table de conventions n’existe pas dans la recette. La page Fin de Terminale s’ouvre avant toute migration de schéma. La table de paramètres d’envoi est créée par son initialiseur avant sa première lecture, au lieu d’être lue avant d’exister.
- Les pages Destinataires et Paramètres d’envoi sont devenues des coquilles légères : elles s’affichent immédiatement, puis chargent leurs données côté client avec bouton désactivé, spinner et états succès/erreur. Une décoration commune ajoute également un spinner aux boutons asynchrones qui se déclarent occupés sans en fournir un eux-mêmes, sans doubler les spinners déjà présents.
- Les actions métier restent protégées sur le bleu (`DRY_RUN` / courriels `DISABLED`). Aucun envoi, import, ordre de mission, PDF ou écriture élève/convention n’est utilisé pour la recette. La production Grist `3pnVrygfNn7c` n’est pas consultée.
- Le commit applicatif `aa040c02fc0ba813fe352f3d39e78dcbb2688bf1` a passé `620/620` tests, a été publié sur le `HEAD` bleu puis relu avec une empreinte identique. Les `25/25` routes bleues sont valides. L’audit différentiel retrouve une route pour les `35` destinations internes littérales et un gestionnaire d’échec dans les `32` fichiers qui appellent le serveur.
- Après autorisation explicite, exactement ce candidat bleu a été copié vers le projet stable, relu avec la même empreinte et promu sur les deux Web Apps vertes existantes dans la version Apps Script immuable `888`. Leurs URL sont inchangées et les `25/25` routes vertes sont valides ; le retour automatique vers `887` n’a pas été nécessaire.
- La promotion n’a déclenché aucun courriel, import Pronote, ordre de mission, PDF, écriture élève/convention ni accès direct à la production Grist `3pnVrygfNn7c`.

## Mise à jour du 7 octobre 2026 — DEV497 (données de recette bleue testables)

- Sur autorisation explicite de l’utilisateur, le canal bleu cible de nouveau exclusivement la recette Grist `j1jDArBkzi7P` sur `https://docs.getgrist.com`. La production interdite `3pnVrygfNn7c` n’a pas été consultée et les deux Web Apps vertes n’ont pas été modifiées.
- La page d’import Pronote bleue prépare les références 2026-2027 et les classes `TMVA1`, `TMVA2` et `TRMO`, puis exige la prévisualisation et la confirmation habituelles avant toute écriture. Les garde-fous refusent cette préparation et cet import sur toute autre cible Grist ou sur un projet qui n’est pas le projet bleu identifié.
- L’export Pronote LP fourni a été filtré localement aux trois classes autorisées, sans ajout au dépôt. La prévisualisation a contrôlé `55` lignes, `0` ambiguïté, `0` rejet, `0` classe inconnue et `0` élève sans numéro national. L’import dans la recette bleue a créé `55` élèves : `25` en TMVA1, `25` en TMVA2 et `5` en TRMO. La relecture finale les reconnaît tous comme présents et inchangés.
- Le dossier d’apprentissage bleu charge maintenant un index de `603` élèves et peut donc être testé avec des données réelles de recette. Les données nominatives et le fichier filtré restent hors Git et hors journaux de version.
- Suite complète : `617/617` tests réussis. La relecture Apps Script distante du paquet bleu est cohérente. L’audit navigateur automatique valide `21/25` routes ; `admin-conventions-pfmp`, `destinataires-envois-pfmp`, `parametres-envois-pfmp` et `parcours-differencie-pfmp` restent à corriger ou revalider avant toute promotion verte. Le candidat n’est donc pas homologué.

## Mise à jour du 7 octobre 2026 — DEV496 (fusion PDF et annulation de distribution)

- Le moteur du dossier d’apprentissage ne dépend plus de coordonnées fixes : il localise les balises `{{...}}` dans les huit pages du PDF, mesure leur largeur réelle, masque le texte de fusion puis écrit la valeur correspondante à cet emplacement. Les champs élève demandés, la scolarité antérieure, les professions des responsables et les données d’entreprise sont raccordés ; les balises sans donnée restent visuellement vides au lieu d’être imprimées.
- Un contrôle local du PDF fourni, rendu en images, confirme le traitement des huit pages et de `195` occurrences. Ce contrôle utilise uniquement des valeurs fictives et n’écrit aucune donnée externe. Le PDF fourni contenait déjà des valeurs superposées issues de l’ancien moteur ; le prochain essai métier doit donc repartir du modèle PDF vierge enregistré dans Drive.
- L’historique des distributions est visible par élève. Une distribution faite par erreur peut être annulée logiquement avec un motif : son statut, sa date et son auteur d’annulation sont conservés, sans suppression physique. Sur le canal bleu, confirmation et annulation restent simulées sans écriture Grist.
- L’audit autorisé en lecture seule de la base officielle montre que, pour le dossier signalé, le courriel du jeune est vide et que les colonnes élève `Lieu_naissance`, `Nationalite`, `Dernier_etablissement`, `Derniere_classe` et `Dernier_diplome_prepare` n’existent pas encore dans la table actuelle. La table des responsables contient les dossiers familiaux disponibles, mais ne possède pas encore de colonne `Profession`. L’interface ne peut donc pas afficher ces valeurs sans les inventer. Le parseur d’import complet connaît déjà les colonnes Pronote `LIEU NAISS`, `NATIONALITE`, `EMAIL`, `DERNETAB`, `AP_CLASSE`, `AP_FORMATION`, `R1_L_PROFESSION` et `R2_L_PROFESSION`; leur alimentation exigera un import Pronote réel séparément autorisé.
- Les données d’entreprise déjà retrouvées restent inchangées. Aucun import Pronote, aucune écriture élève ou convention, aucun courriel, aucun ordre de mission et aucune suppression n’a été exécuté dans ce lot.
- Tests ciblés dossier d’apprentissage : `24/24`; suite complète `612/612`; contrôle de syntaxe HTML/JavaScript et `git diff --check` verts.
- Le commit applicatif `2b45f0c3a4c5fbeab3e0828a516638e9d292bd64` a été publié uniquement sur le `HEAD` bleu puis relu à l’identique. Les `25/25` routes bleues sont valides ; le contrôle navigateur confirme le bandeau bleu, le retour vers l’administration bleue, la gestion des modèles et le message d’annulation. La recette ne contient toujours aucun élève. Les deux Web Apps vertes restent inchangées sur la version immuable `887`.

## Mise à jour du 7 octobre 2026 — DEV495 (modèles et registre du dossier d’apprentissage)

- La rubrique de génération du dossier d’apprentissage gère désormais plusieurs modèles PDF conservés dans Google Drive : ajout par nom et lien, liste visible, sélection du modèle utilisé, bouton radio pour l’unique modèle par défaut et retrait non destructif de la liste. Le modèle par défaut est présélectionné et le PDF Drive n’est chargé qu’au moment de générer ; un PDF local temporaire reste disponible comme solution de secours.
- Le fichier de correspondance fourni confirme les colonnes Pronote `LIEU NAISS`, `NATIONALITE`, `EMAIL`, `DERNETAB`, `AP CLASSE`, `AP FORMATION`, ainsi que les téléphones et la profession des responsables. L’import complet sait déjà les normaliser. La lecture accepte en plus les anciens identifiants de colonnes afin de récupérer les valeurs historiques lorsqu’elles existent. Les fiches déjà importées ne sont pas rétroalimentées : si la valeur source n’est pas stockée, le champ reste vide au lieu d’être inventé.
- La date d’édition et l’heure sont inscrites sur chacune des huit pages. Après génération, un bouton séparé « Confirmer la distribution » évite de confondre téléchargement et remise réelle. Sur le vert, cette confirmation crée une ligne idempotente dans `EUC_DOSSIER_APPRENTISSAGE_IMPRESSIONS`, reliée à l’élève sans recopier son nom ni son prénom. Sur le bleu, l’action est simulée sans écriture Grist, conformément aux protections du canal de développement.
- Tests ciblés DEV464/DEV495 : `21/21`; tests du canal bleu `7/7`, régressions critiques `6/6`, workflow de release `14/14` et suite complète `609/609`. Aucun import Pronote réel, aucune donnée élève ou convention, aucun courriel et aucun ordre de mission n’a été déclenché ; la production Grist n’a pas été consultée.
- Le commit applicatif `beb7ddbed8a4590ea58ab15ded3c08133269a0d7` a été relu à l’identique sur le projet bleu, puis promu après autorisation explicite vers les deux Web Apps vertes existantes dans la version Apps Script immuable `887`. Les URL sont inchangées ; les `25/25` routes bleues et les `25/25` routes vertes sont valides.
- La recette bleue ne contient aucun élève. Elle a donc permis de contrôler le chargement, la navigation, les modèles et les protections, mais pas de générer visuellement un dossier renseigné ni d’exécuter le parcours complet avec un élève. Le modèle PDF annoncé n’était pas joint à ce lot. Le premier contrôle métier doit être limité à un élève connu sur le vert ; la confirmation de distribution ne doit être utilisée qu’après remise réelle du document.
- La promotion n’a exécuté aucun import Pronote, aucun courriel, aucun ordre de mission, aucune génération de PDF et aucun accès direct à la production Grist. Elle n’a créé aucun nouveau Web App et conserve la version `886` comme version immuable antérieure.

## Mise à jour du 7 octobre 2026 — DEV494 (dates et statut des apprentis)

- La divergence entre les fiches et les infobulles ne provenait pas des données Grist ni d'un snapshot effacé. La table `EUC_APPRENTISSAGE_PFMP` renvoie ses dates sous forme de secondes Unix ; le chargeur de détail DEV208 les convertissait en texte brut, par exemple `1798761600`, avant de les affecter aux champs HTML `type=date`. Le navigateur refusait cette valeur, affichait des dates vides puis reclassait l'élève actif en « Futur apprenti ». Le calcul agrégé des infobulles ne dépendait pas de ces champs HTML et continuait donc, à juste titre, de compter l'élève comme apprenti.
- Le chargeur commun aux écrans administrateur et public normalise désormais les neuf dates d'apprentissage en `AAAA-MM-JJ` avant leur transport JSON : début, fin, distribution, remise, transmission CFA, contrat officiel et rupture. Les booléens, entreprises, contacts, statuts enregistrés et données Grist ne sont pas modifiés.
- Le test DEV494 reproduit les formats Grist en secondes, millisecondes et ISO, contrôle le pont JSON partagé par les deux écrans et interdit qu'une date numérique brute atteigne un champ `type=date`. Tests ciblés DEV494 `3/3`, DEV449 `5/5`, DEV462 `10/10` et DEV463 `6/6` ; suite complète `603/603`.
- Le commit applicatif `65577e6` a été construit depuis un clone propre, publié uniquement sur le `HEAD` du projet bleu puis relu à l'identique. Les `25/25` routes bleues sont valides. Le contrôle navigateur confirme le chargement des pages Apprentis administrateur et publique, leur bandeau bleu et leur navigation dans le `/dev`; la recette séparée ne contient toutefois aucune classe nominative permettant de contrôler un élève réel.
- Les deux Web Apps vertes restent volontairement inchangées sur la version immuable `886`. Le défaut est donc encore présent sur le vert tant qu'une promotion de ce candidat n'est pas explicitement autorisée. Aucun accès à la production Grist, aucune écriture élève ou convention, aucun import, courriel, PDF ou ordre de mission n'a été exécuté.

## Mise à jour du 7 octobre 2026 — DEV493 (contrat permanent bleu et qualité d’interface)

- Le dépôt impose désormais dans `AGENTS.md` le développement et la publication sur le site bleu avant toute promotion verte. Une promotion exige toujours l’autorisation explicite de l’utilisateur et le candidat bleu exact.
- La définition de fini est détaillée dans `Documentation/CONTRAT_QUALITE_UI.md` : contrôle des 25 routes, parcours navigateur de tous les liens et boutons de navigation internes visibles sur l’ensemble du site, maintien dans le bon canal et vérification des états vide, chargement, succès et erreur.
- Tout accès vert libellé `Accueil PFMP` doit viser exactement `https://alternance.loucodi.fr/`; le bleu doit conserver sa navigation sur son propre `/dev`. Le test DEV470 inventorie maintenant automatiquement tous les fichiers qui affichent ce libellé au lieu d’une liste manuelle susceptible d’oublier une page.
- Tout bouton asynchrone du candidat livré doit être protégé contre le double clic, afficher un spinner avec un libellé d’action et restaurer son état en succès, erreur ou dépassement de délai. Une action réelle interdite est contrôlée par test ou simulation sûre. Les simples liens de navigation ne sont pas concernés.
- Deux tests de workflow empêchent la suppression silencieuse de ces règles. Les tests ciblés DEV470 (`8/8`) et release (`14/14`) ainsi que la suite complète (`600/600`) sont verts. Ce lot ne modifie aucun fichier applicatif et n’entraîne donc aucune publication Apps Script : le bleu et les deux Web Apps vertes restent sur le code applicatif DEV492, les vertes sur la version immuable `886` et leurs URL existantes.

## Mise à jour du 7 octobre 2026 — DEV492 (fiabilité des courriels d’ordre de mission)

- Le contrôle en lecture seule de l’historique d’exécution du Web App vert a isolé la panne : le 7 octobre à 13:51:34, `EUC_DEV440_prepareMissionTransportEmail` s’est terminé normalement en `8,423 s`, mais aucune exécution de `EUC_DEV440_sendMissionTransportEmail` n’a suivi. `MailApp.sendEmail` n’était donc jamais atteint ; l’absence de message chez le professeur et chez BFE ne provenait ni des spams ni du champ CC.
- La double séquence navigateur « préparation serveur → boîte `confirm()` native → nouvel appel serveur » est remplacée par un dialogue intégré à la page. Après confirmation explicite, un seul appel lance la génération du PDF et l’envoi. Le bouton est toujours rendu à l’utilisateur en cas de succès, d’échec ou de dépassement de délai.
- Chaque tentative reçoit un identifiant unique. Le serveur conserve un état `PREPARING`, `GENERATING`, `SENDING`, `SENT` ou `ERROR`, consultable par le navigateur si la réponse directe se perd. Une reprise avec le même identifiant ne renvoie jamais le courriel. Le quota restant est contrôlé avant l’appel à `MailApp` pour couvrir le professeur et la copie conforme.
- Le canal bleu refuse explicitement tout envoi réel d’ordre de mission. Les tests simulent la remise au professeur et à BFE, le quota insuffisant, la reprise idempotente et le refus bleu ; aucun courriel ni PDF réel n’a été produit.
- Le commit `ee73160` a passé `598/598` tests, a été poussé sur la branche de travail puis publié sur le `HEAD` du projet bleu. La relecture distante est cohérente et les `25/25` routes bleues sont valides, dont `ordres-mission-pfmp`.
- Après autorisation explicite, exactement ce candidat bleu a été promu vers les deux Web Apps vertes existantes dans la version Apps Script immuable `886`. Les URL sont inchangées et les `25/25` routes vertes sont valides. Le contrôle navigateur de la page verte « Ordres de mission » charge les `34` classes et conserve le lien d’accueil canonique. Aucun courriel ni PDF réel n’a été produit pendant la publication.

## Mise à jour du 7 octobre 2026 — DEV491 (régressions JotForm et navigation conventions)

- La panne de l'import JotForm provenait du paquet hybride reconstruit : l'adaptateur historique DEV331 appelait `EUC_V160_importCsv__DEV331_ORIG`, tandis que la source actuelle réinjectée par-dessus le socle complet exposait de nouveau seulement `EUC_V160_importCsv`. Le CSV et les données de l'utilisateur n'étaient pas en cause.
- Le point d'origine attendu par DEV331 est restauré. Le constructeur de paquet contrôle désormais tous les symboles `__…ORIG` et bloque la publication si l'un d'eux est appelé sans définition.
- Le générateur de conventions possède maintenant un fil d'Ariane administratif et un bouton explicite `Retour à l'accueil PFMP`. La réécriture du canal bleu conserve la navigation dans le `/dev`; le vert continue de viser le sous-domaine canonique.
- Les contrôles de ce lot n'exécutent aucun import, aucune génération de convention, aucune écriture Grist et aucun courriel.
- Le commit `96dabb1` a été validé sur les 25 routes du canal bleu, puis promu à l'identique sur les deux déploiements verts existants dans la version Apps Script immuable `885`. Les 25 routes vertes ont été recontrôlées après publication ; les URL administrateur et publique sont inchangées.

## Mise à jour du 7 octobre 2026 — DEV490 (recette Grist Camin isolée)

- La copie personnelle historique `j1jDArBkzi7P` est remplacée pour le canal bleu par le document Camin payant `kB8bvDag8x7D`, nommé `Base calendrier et planning — RECETTE BLEUE`, sur `https://camin.getgrist.com`. La copie a été créée avec la structure uniquement et ne contient aucune donnée nominative.
- Un compte de service Grist dédié dispose d'un accès en lecture seule à cette recette. Le contrôle direct confirme `200` sur la recette et `403` sur le document officiel fourni par l'utilisateur ; la clé n'est ni affichée ni versionnée.
- Les garde-fous du projet bleu imposent désormais simultanément l'hôte Camin et l'identifiant de recette. L'ancien hôte `docs.getgrist.com` et l'ancien document personnel ne peuvent donc plus être réinjectés automatiquement.
- Les modes bleus restent `DRY_RUN` / `DISABLED`. Aucun accès à la production Grist, import Pronote, écriture élève ou convention, courriel, ordre de mission ou promotion verte n'a été exécuté.

## Mise à jour du 7 octobre 2026 — DEV489 (cibles Grist séparées bleu / vert)

- Après DEV487 et DEV488, le générateur ne restait plus bloqué mais les listes de production étaient vides. La cause était la garde historique `EUC_ENT_controlerCibleRecette_` : elle imposait la copie Grist de recette à tous les projets, y compris au Web App vert. Les erreurs étaient ensuite absorbées par le lecteur historique, qui retournait silencieusement des tableaux vides.
- La garde identifie désormais explicitement le projet Apps Script : le projet bleu accepte uniquement l'environnement et le document de recette autorisé ; le projet vert officiel accepte uniquement sa cible configurée non vide et différente de la recette ; tout autre projet est refusé. Le contrôle de domaine reste obligatoire sur le vert, même si une ancienne propriété d'environnement subsiste.
- La cible Grist de production n'est pas codée dans Git et aucune clé n'est journalisée. Les cinq tests DEV489 couvrent le bleu, le vert, le refus de la recette sur le vert, le refus des projets inconnus et le contrôle du domaine. Suite complète : `587/587` tests.
- Déploiement : version Apps Script immuable `884` attachée aux deux Web Apps vertes existantes, URL inchangées. La relecture distante est identique au fichier testé. Contrôle navigateur réel en lecture seule : la page de production charge les élèves, les classes et les promotions ; `TMVA1` affiche `25` élèves et ses deux périodes officielles. Aucune convention ni QR code n'a été généré et aucune donnée n'a été écrite.

## Mise à jour du 7 octobre 2026 — DEV488 (chargement fiable du générateur)

- Les élèves et promotions récupèrent maintenant le code de classe depuis la référence Grist `Classe` lorsque les anciennes colonnes textuelles ne sont pas recopiées.
- Le navigateur attend les trois réponses indépendamment et quitte toujours l'état « Chargement… ». Une liste vide est affichée comme telle et un chargement incomplet produit un diagnostic visible au lieu d'un blocage silencieux.
- Déploiement : version immuable `883` sur les deux Web Apps vertes existantes, URL inchangées. Ce lot a révélé la garde de recette indûment appliquée au projet vert, corrigée par DEV489.

## Mise à jour du 7 octobre 2026 — DEV487 (générateur de conventions)

- Cause de l'écran bloqué en production : le constructeur de paquet récupérait encore depuis le socle historique l'audit temporaire `EUC_PFMP_PerfAuditP71`. Ce module redéfinissait la lecture des élèves puis appelait `EUC_CONVENTION_lireElevesAdmin__P71_ORIG`, symbole absent des sources actuellement versionnées ; le navigateur restait donc sur « Chargement… ».
- Le constructeur exclut désormais explicitement cet audit obsolète. Les fonctions directes versionnées de lecture des élèves et des périodes restent seules dans le paquet publié.
- Le correctif ne modifie aucune donnée élève ou convention et ne nécessite aucune lecture de la production Grist pour être vérifié.

## Mise à jour du 7 octobre 2026 — DEV486 (URL canonique du canal bleu)

- La recette navigateur a identifié que `ScriptApp.getService().getUrl()` pouvait fournir l'alias Workspace `script.google.com/a/<domaine>/macros/s/...`. Depuis une page incorporée, cet alias ouvrait l'écran Google « Une autorisation est nécessaire », bien que l'utilisateur soit éditeur du projet bleu.
- L'URL du canal courant est désormais normalisée vers la forme partageable `script.google.com/a/macros/<domaine>/s/...` avant toute construction de lien. Les boutons et liens des pages bleues restent donc dans le même `/dev` sans déclencher ce faux refus d'accès.
- Le contrôle réel a confirmé le bandeau pleine largeur sur l'accueil public bleu et sur la page Apprentis bleue ; cette dernière affiche actuellement son écran maîtrisé « Données temporairement indisponibles », sans écriture ni nouvelle tentative automatique.
- Le paquet reste réservé au projet bleu. Aucun déploiement vert, accès à la production Grist, import, courriel, PDF, ordre de mission ou écriture métier n'a été exécuté.

## Mise à jour du 7 octobre 2026 — DEV485 (canal bleu identifiable et navigation isolée)

- Le canal bleu affiche désormais sur chaque sortie HTML un bandeau bleu fixe sur toute la largeur : `MODE DÉVELOPPEMENT — SITE BLEU — RECETTE SÉPARÉE`. Le bandeau est ajouté après le contenu de la page afin que les anciens modèles qui reconstruisent leur interface au chargement ne l'effacent plus.
- Dans le projet bleu uniquement, les liens historiques vers `alternance.loucodi.fr` et vers les deux déploiements verts sont réécrits vers le `/dev` courant. Le bouton `Accueil PFMP` revient donc à l'accueil administrateur bleu et les parcours internes ne quittent plus silencieusement la recette. Le projet vert conserve ses URL canoniques inchangées.
- Le `/dev`, accessible uniquement aux éditeurs du projet Apps Script bleu, dispose d'un contexte administrateur propre au bac à sable lorsque l'ancienne passerelle de session n'est pas initialisée. Cette exception est impossible sur le projet vert ; les garde-fous bleu conservent les soumissions et imports en `DRY_RUN`, les courriels en `DISABLED` et les mutations administratives en `DRY_RUN`.
- Les outils administratifs calculent maintenant leur URL de base depuis le déploiement courant au lieu d'un ancien identifiant de déploiement vert.
- Aucun accès à la production Grist, aucune écriture métier, aucun import, courriel, PDF ou ordre de mission n'a été exécuté pendant ce correctif.

## Mise à jour du 7 octobre 2026 — DEV484 (régressions ciblées sur le canal BLEU)

- Aucun changement n'a été appliqué aux deux Web Apps vertes, qui restent sur la version immuable `881`. Les correctifs de ce lot sont destinés exclusivement au projet Apps Script bleu avant recette navigateur.
- La page Apprentis lançait jusqu'à trois calculs concurrents de `EUC_DEV251_dashboardDetails` au chargement puis un nouveau calcul à chaque survol. Les infobulles utilisent maintenant un état partagé : une seule lecture est en vol, son résultat est réutilisé instantanément par tous les KPI et une sauvegarde explicite peut seule demander une actualisation.
- Le générateur d'ordres de mission ignorait les affectations visiteur récentes dès qu'il trouvait un snapshot rapide et écartait aussi les lignes dont le statut canonique indiquait « Convention enregistrée/signée » lorsque `conventionId` n'était pas transporté par ce snapshot. La réconciliation ciblée des affectations est désormais appliquée à tous les chemins de lecture et ces statuts canoniques sont éligibles, hors annulation/interruption.
- L'accueil administratif du suivi retrouve ses cartes sobres : les trois commentaires ajoutés sous BAC PRO, BTS et CAP sont supprimés au rendu, la hauteur artificielle est retirée et le lien `Accueil PFMP` reste vert dans tous ses états, y compris après visite. La transformation est limitée à la route administrative.
- La route `suivi-conventions-public` continue d'utiliser son modèle public séparé, lequel ne contient ni bouton ni fil `Accueil PFMP`. Aucun comportement public n'a été transformé par le nettoyage visuel administratif.
- Tests ciblés : `5/5` DEV484, `12/12` DEV472, `12/12` DEV481, `8/8` DEV470 et `5/5` DEV449. Aucun accès Grist, aucune écriture métier, aucun import, courriel, PDF ou ordre de mission n'a été exécuté pendant ces contrôles.

## Mise à jour du 7 octobre 2026 — DEV483 (projet BLEU réellement isolé)

- Le projet Apps Script `Eucalyptus PFMP — Développement BLEU` a été créé séparément du projet stable. Son ID est `1WcYtmndRV7-Y9j3H_nH5MIJLMfkAOepagHS_RRGIHyou2YvgtlhlPAeo` et son déploiement de test `@HEAD` est `AKfycbxZ24Op4PNUx6_SfDhA_3vOYTv4vUVRHTVrtjg1bYQ`. Le projet vert et ses deux Web Apps restent inchangés sur la version immuable `881`.
- Le constructeur de release place le routeur existant derrière un point d'entrée unique qui ajoute un macaron visuel : bleu « DÉVELOPPEMENT » dans le nouveau projet, vert « VERSION EN LIGNE » dans le projet stable après la prochaine promotion contrôlée.
- `prepare` publie maintenant exclusivement dans le projet bleu. `promote` relit l'empreinte distante bleue, copie exactement le même paquet dans le projet stable, crée une version immuable puis rattache seulement les deux déploiements verts existants. Le retour automatique reste obligatoire si la recette verte échoue.
- La fonction `EUC_RELEASE_configurerProjetBleu` initialise les seules propriétés non sensibles, impose la recette `j1jDArBkzi7P` et maintient imports, courriels et mutations en `DRY_RUN`/`DISABLED`. La même garde est appliquée automatiquement avant chaque page bleue. La clé Grist n'est ni copiée ni stockée dans Git : une clé limitée à la recette doit encore être saisie manuellement dans les propriétés du nouveau projet, puis contrôlée avec `EUC_RELEASE_controlerProjetBleu`.
- Le paquet des `370` fichiers du commit a été poussé sur le `HEAD` bleu puis relu avec une empreinte identique. Le contrôle HTTP sans session retourne volontairement `Authorization needed` sur les `25` routes, car `/dev` est réservé aux éditeurs ; cela n'est pas une erreur applicative. Le paquet reste en attente. Après recette réelle des 25 routes, `approve-development COMMIT 25-ROUTES-VALIDEES` exige le SHA exact, reconstruit le paquet et relit l'empreinte distante avant de créer le candidat promouvable.
- Aucun accès à la production Grist, aucune écriture métier, aucun import, courriel, PDF ou ordre de mission n'a été déclenché. Aucune promotion verte n'a été réalisée.

## Mise à jour du 7 octobre 2026 — DEV482 (workflow de release bleu / vert)

- Un workflow de publication contrôlé est installé dans `scripts/pfmp-release.sh`. `prepare` travaille depuis un clone propre du commit, exécute la suite complète, construit le paquet Apps Script complet, pousse uniquement `@HEAD`, relit le distant par empreinte logique et contrôle 25 routes. `promote` exige exactement le candidat validé, crée une version immuable, met à jour uniquement les deux Web Apps stables existantes et revient automatiquement aux versions précédentes si la recette verte échoue.
- La suite complète est désormais verte : `560/560` tests. Les anciennes assertions `dev.8` / `dev.27` ont été réalignées sur les versions réellement présentes sans supprimer de contrôle métier. Les dépendances de test qui n'étaient présentes que dans le répertoire de travail sont maintenant versionnées ; un commit propre est reproductible.
- Le paquet complet contient `368` fichiers Apps Script logiques. La relecture distante est identique ; la comparaison normalise uniquement l'extension `.gs` restituée en `.js` par `clasp pull`, tout en comparant strictement les noms logiques et les octets.
- Le canal bleu `@HEAD` a été mis à jour sans modifier les URL vertes. Le contrôle réel donne `18/25` routes valides. Les sept autres sont arrêtées par la garde de cible Grist : les propriétés Apps Script sont partagées avec le vert et leur cible actuelle ne correspond pas à la recette désormais autorisée `j1jDArBkzi7P`.
- Aucune promotion n'a donc été réalisée. Les deux Web Apps stables restent sur la version immuable `881`; aucune propriété partagée n'a été changée. Changer la cible commune maintenant couperait la version stable. Une décision est nécessaire entre un projet Apps Script de développement réellement isolé (recommandé) et une migration coordonnée de la configuration commune.
- Aucun accès à la production Grist interdite, aucune écriture élève/convention/affectation, aucun import, aucun courriel, PDF ou ordre de mission n'a été déclenché.

## Mise à jour du 6 octobre 2026 — DEV480 (publication effective des réglages de courriel)

- Le contrôle navigateur après DEV479 a révélé que les versions `878` et `879` avaient été créées puis attachées aux Web Apps sans les deux fichiers modifiés : le répertoire de préparation ne respectait pas le `rootDir` `apps-script` de `.clasp.json`. Les numéros de version étaient donc corrects, mais l'interface servie restait l'ancienne.
- La préparation du déploiement a été corrigée, les sources ont été réellement poussées, puis la version Apps Script immuable `880` a été publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante des deux fichiers est strictement identique aux sources testées.
- Contrôle navigateur réel de la version `880` : la rubrique `Gérer les modèles de courriel` expose bien `Texte de {{EXPEDITEUR}}`, `Lien de la procédure` et `Copie conforme systématique`; la liste des variables inclut `{{PROCEDURE}}` et le lien `Accueil PFMP` vise toujours `https://alternance.loucodi.fr/`.
- Les fonctionnalités DEV478 et DEV479 sont donc effectivement disponibles à partir de la version `880`. Aucun courriel, PDF ou ordre de mission réel n'a été généré ou envoyé ; aucune donnée Grist n'a été lue ou écrite et la production Grist interdite n'a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV479 (copie conforme des courriels de mission)

- Tous les envois d’ordres de mission, prévisionnels comme définitifs, utilisent maintenant un véritable champ `CC` avec `bfe@lycee-les-eucalyptus.org` par défaut. La copie reçoit le même message et la même pièce jointe que le professeur destinataire.
- L’adresse est visible et modifiable dans `Ordres de mission → Gérer les modèles de courriel → Copie conforme systématique`. Sa syntaxe est contrôlée avant enregistrement.
- La fenêtre de confirmation annonce le destinataire principal et la copie avant toute génération. Après envoi, le résultat rappelle les deux adresses. La protection contre le double envoi inclut également l’adresse de copie.
- Tests ciblés : `12/12` DEV472 et `18/18` DEV461. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- La version `879` a été attachée aux Web Apps mais n'embarquait pas encore ces fichiers à cause du défaut de préparation décrit dans DEV480. La publication effective est la version `880`.
- Aucun courriel, PDF ou ordre de mission réel n’a été généré ou envoyé ; aucune donnée Grist n’a été lue ou écrite et la production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV478 (procédure cliquable et signature des courriels de mission)

- Les courriels d’ordre de mission disposent maintenant d’une version HTML et d’une version texte de secours. Dans le courriel HTML, le mot « procédure » est cliquable et ouvre la fiche de remboursement fournie sur Google Drive ; l’adresse brute n’apparaît pas dans le corps du message.
- Le rendu couvre le modèle définitif par défaut avec `{{PROCEDURE}}` et les modèles déjà enregistrés qui contiennent le mot « procédure ». Aucun second PDF n’est joint : seule la pièce jointe de l’ordre de mission reste envoyée.
- La rubrique `Gérer les modèles de courriel` expose deux réglages persistants hors Grist : `Texte de {{EXPEDITEUR}}`, fixé par défaut à `Bureau des entreprises`, et `Lien de la procédure`. La prévisualisation affiche réellement le mot cliquable. Le compte technique d’envoi, le nom visible et l’adresse de réponse restent affichés séparément et inchangés.
- Tests ciblés : `12/12` DEV472 et `18/18` DEV461. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- La version `878` a été attachée aux Web Apps mais n'embarquait pas encore ces fichiers à cause du défaut de préparation décrit dans DEV480. La publication effective est la version `880`.
- Aucun courriel, PDF ou ordre de mission réel n’a été généré ou envoyé ; aucune donnée Grist n’a été lue ou écrite et la production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV477 (calage des tableaux et signatures des ordres de mission)

- Le PDF définitif fourni a été contrôlé visuellement sur ses deux pages. Sur la première page, le tableau des élèves conserve sa largeur et son contenu mais son retrait gauche passe de `12 pt` à `40 pt`, soit un déplacement supplémentaire d’environ `1 cm` vers la droite, sans modifier les marges globales ni le modèle Google Docs.
- Sur la seconde page, une colonne invisible de `9 pt` (environ `3 mm`) sépare maintenant le tableau récapitulatif des encarts de signature. Les deux encarts sont des tableaux distincts séparés verticalement de `8 pt`; leurs libellés « Date et signature… » sont centrés horizontalement et verticalement.
- Le calcul de hauteur des encarts conserve la contrainte de quinze élèves sur une seule page A4 paysage. Les colonnes métier, les deux lignes de précisions complémentaires et le contenu des ordres de mission ne sont pas modifiés.
- Tests ciblés : `18/18` DEV461 et `12/12` DEV472. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `877` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante confirme une empreinte strictement identique à la source testée.
- Aucun ordre de mission réel, PDF métier ou courriel n’a été généré ou envoyé ; aucune donnée Grist n’a été lue ou écrite et la production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV476 (modèles de courriel des ordres de mission)

- La tentative accompagnée de l’exception Google Docs n’a envoyé aucun message : `EUC_DEV440_sendMissionTransportEmail` génère d’abord le PDF, puis appelle `MailApp.sendEmail`. L’exception s’est donc produite avant l’instruction d’envoi, ce qui explique l’absence de message dans les éléments envoyés.
- La page `Ordres de mission` comporte maintenant une rubrique repliable `Gérer les modèles de courriel`. Elle distingue les textes prévisionnel et définitif, permet de modifier l’objet et le corps, affiche une prévisualisation, propose une restauration des textes par défaut et persiste les réglages dans les propriétés Apps Script, sans accès Grist.
- Les variables autorisées sont explicitement contrôlées : `{{PROFESSEUR}}`, `{{CLASSE}}`, `{{PERIODE}}`, `{{DEBUT}}`, `{{FIN}}`, `{{TYPE}}` et `{{EXPEDITEUR}}`. Une variable inconnue bloque l’enregistrement au lieu de produire un courriel incomplet.
- L’écran affiche le compte expéditeur effectif du déploiement, le nom visible et l’adresse de réponse. Contrôle réel en lecture seule : expéditeur `rudy.themines@lycee-les-eucalyptus.org`, nom visible `PFMP — Lycée Les Eucalyptus`, réponse vers l’administrateur actif.
- Le succès d’envoi renvoie désormais l’horodatage, le compte expéditeur et l’adresse de réponse ; l’interface rappelle le compte utilisé. `MailApp` reste volontairement conservé : aucun élargissement d’autorisation Gmail et aucun envoi de contrôle n’ont été réalisés.
- Tests ciblés : `18/18` DEV461 et `12/12` DEV472. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `876` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante confirme que le serveur et l’interface publiés sont identiques aux sources testées. Aucun courriel, PDF ou ordre de mission réel n’a été envoyé ou généré ; aucune donnée Grist n’a été lue ou écrite et la production interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV475 (modèle mission terminé par la liste des élèves)

- Le modèle Google Docs `Ordre_de_mission_ok_suivi pfmp` a été contrôlé en lecture seule : un seul onglet, les neuf champs de fusion attendus et `{{LISTE_ELEVES}}` placé en dernière position utile, après le bloc de signature du proviseur. Le modèle n’a pas été modifié.
- Cause de l’exception « Impossible de supprimer le dernier paragraphe d’une partie du document » : après insertion du tableau, le compacteur tentait de retirer le paragraphe vide terminal. Google Docs impose qu’une partie conserve ce dernier paragraphe.
- Le marqueur `{{LISTE_ELEVES}}` est maintenant vidé sans supprimer son paragraphe, puis le tableau est inséré à son emplacement. Le compactage préserve toujours le dernier paragraphe obligatoire ; le moteur accepte donc un modèle dont la liste des élèves termine le contenu utile.
- Les courriels d’ordre de mission sont envoyés par `MailApp` sous l’identité du propriétaire du déploiement (`executeAs: USER_DEPLOYING`), actuellement `rudy.themines@lycee-les-eucalyptus.org`, avec le nom visible « PFMP — Lycée Les Eucalyptus ». L’adresse de réponse est celle de l’administrateur actif. L’objet et le corps restent définis dans `EUC_DEV440_prepareMissionTransportEmail` et ne disposent pas encore d’un écran de paramétrage.
- Tests ciblés : `18/18` DEV461 et `9/9` DEV472. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `875` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante confirme que le générateur publié est identique à la source testée.
- Aucun courriel ni ordre de mission réel n’a été envoyé ou généré pendant le correctif ; aucune donnée Grist n’a été lue ou écrite et la production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV474 (récapitulatif des visites sur une page A4)

- La troisième page provenait du bloc horizontal des signatures, ajouté sous un tableau déjà dimensionné sur toute sa largeur. Le récapitulatif paysage utilise maintenant la bande libre à droite du tableau des élèves : `630 pt` pour les douze colonnes existantes et `145 pt` pour deux encarts empilés « Date et signature du professeur » puis « Date et signature du directeur délégué aux formations ».
- La hauteur des deux encarts suit le nombre de lignes et reste bornée pour conserver jusqu’à `15` élèves sur la même page A4 paysage. Les largeurs des colonnes métier et la première page de l’ordre de mission ne sont pas modifiées.
- « Précisions complémentaires » comporte désormais exactement deux lignes et couvre toute la largeur utile de la page (`775 pt`), au lieu de six lignes limitées à la largeur du tableau. Le bloc de signatures inférieur qui créait la troisième page est supprimé.
- Contrôle visuel hors ligne avec quinze élèves fictifs : une seule page A4 paysage, quinze lignes lisibles, signatures dans la bande droite, deux lignes de précisions sur toute la largeur et aucun chevauchement ni élément coupé.
- Tests ciblés : `15/15` DEV461 et `9/9` DEV472. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `874` publiée sur les deux Web Apps existantes, URL inchangées. Une relecture complète depuis Google confirme que le générateur distant est strictement identique à la source testée.
- Aucun ordre de mission réel, PDF métier ou courriel n’a été généré ; aucune donnée élève, convention, affectation ou autre donnée métier Grist n’a été écrite. La production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV473 (Accueil des missions et autocomplétion professeurs)

- La page des ordres de mission réécrivait encore son lien `Accueil PFMP` vers la route Apps Script interne après le rendu. Le lien est maintenant déclaré directement avec `href="https://alternance.loucodi.fr/"` et `target="_top"`; aucun script ne peut plus le remplacer par `?page=admin-pfmp`.
- L’audit des huit fichiers réellement publiés qui contiennent le libellé `Accueil PFMP` confirme que toutes les vues administratives actives connaissent le sous-domaine canonique. Le test DEV470 inclut désormais explicitement les ordres de mission et interdit le retour de l’ancienne réécriture locale.
- Cause de l’autocomplétion bloquée sur `Chargement des professeurs…` : la fiche appelait encore le point serveur historique `EUC_DEV435_professeursDisponibles`, absent du paquet actif. Le point d’accès est restauré sur le lecteur ciblé DEV448, protégé par le contexte administrateur et servi par le cache professeurs existant. En cas d’échec, le champ affiche désormais l’erreur et permet une nouvelle tentative au lieu de rester indéfiniment en chargement.
- Contrôle navigateur réel TRMO / PFMP n°1 : la saisie `huar` dans Professeur visiteur retourne `M. JEROME HUART`, sa discipline et son adresse institutionnelle. Le lien `Accueil PFMP` de la page des missions rend exactement `https://alternance.loucodi.fr/`. Aucune affectation n’a été déclenchée.
- Tests ciblés : `11/11` DEV448, `20/20` DEV455, `10/10` DEV462, `8/8` DEV470, `9/9` DEV472 et `10/10` DEV461. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `873` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante avant création de version est identique pour les trois fichiers corrigés. La version `872`, créée avant le signalement de l’autocomplétion, n’a jamais été attachée aux Web Apps.
- Aucune affectation, donnée élève, convention ou autre donnée métier Grist n’a été écrite ; aucun PDF, courriel ou ordre de mission n’a été généré. La production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV472 (ordres de mission intégrés à la fiche de classe)

- La fiche de classe administrative comporte désormais un unique bouton `Ordres de mission`, ajouté à côté de l’export PDF sans modifier le tableau des élèves, les compteurs ni les commandes d’affectation. Il transmet au Web App administrateur l’année scolaire, la famille, la classe et la période déjà affichées.
- La page des ordres de mission reçoit ce contexte depuis les paramètres externes Apps Script et sélectionne automatiquement les quatre filtres. Contrôle réel depuis TCAR / PFMP n°1 : `2026-2027`, `BACPRO`, `TCAR`, `PFMP n°1`, puis chargement automatique de deux groupes — M. SYLVAIN DELACHE (`10` visites) et M. GERALD FLORIOT (`9` visites), soit les `19` élèves attendus, dont Barbosa et Ben Khaled.
- Le catalogue de sélection réutilise les vues familiales déjà préparées et leurs caches persistant/mémoire. Il ne télécharge plus l’index nominatif global pour construire la liste des classes : `26` classes BAC Pro sont disponibles lors du contrôle, et une classe sans période reste sélectionnable avec le libellé explicite `Aucune période affichée`.
- La gestion des modèles affiche une ligne par modèle, avec un bouton radio garantissant un seul modèle par défaut et une commande de suppression. Le modèle Eucalyptus standard est protégé ; supprimer un modèle personnalisé retire uniquement sa configuration et ne supprime jamais le document Google Docs. Aucun modèle personnalisé n’était enregistré lors de la recette.
- Tests ciblés : `9/9` DEV472, `10/10` DEV461, `10/10` DEV462, `10/10` DEV448. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `871` publiée sur les deux Web Apps existantes, URL inchangées. Le contrôle navigateur réel confirme le préremplissage, la liste complète des classes et périodes, le chargement des missions et l’affichage du modèle protégé par défaut.
- Aucun PDF, courriel ou ordre de mission n’a été généré ; aucun modèle n’a été supprimé ou changé par défaut ; aucune donnée élève, convention, affectation ou autre donnée métier Grist n’a été écrite. La production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV471 (écran Ordres de mission restauré)

- La route `ordres-mission-pfmp` appelait bien `Ordres_Mission_PFMP_V368`, mais ce modèle HTML n'était pas présent dans la branche déployée. Le moteur, la génération PDF et les données n'étaient pas en cause.
- Le modèle HTML précédemment validé est restauré sans modification du moteur d'ordre de mission ni des autres pages. Un test interdit désormais de livrer la route sans son fichier HTML.
- Tests : `10/10` DEV461. La suite complète conserve exactement les sept échecs historiques déjà documentés et n'introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `864` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante confirme que le modèle est identique à la source ; le contrôle navigateur réel affiche l'écran « Ordres de mission — visites PFMP », ses filtres et le bouton `Afficher` sans erreur.
- Aucun filtre n'a été lancé, aucun ordre de mission n'a été généré ou envoyé et aucune donnée Grist n'a été modifiée.

## Mise à jour du 6 octobre 2026 — DEV470 (Accueil PFMP canonique)

- Tous les boutons et liens visibles « Accueil PFMP » des écrans administratifs pointent désormais vers `https://alternance.loucodi.fr/`, avec navigation dans la fenêtre haute. Ils ne dépendent plus de l'URL Apps Script courante ni du déploiement qui a rendu la page.
- La normalisation couvre les vues actives suivies dans Git : synthèses, familles, détails de classe, apprentis, migration JotForm et géocodage. Les autres liens internes restent sur leurs routes administratives ou publiques respectives.
- Le contrôle après publication a révélé que d'anciens wrappers DEV394 appelaient encore un profiler temporaire qui n'est plus livré. Trois fonctions de compatibilité neutres restaurent ces routes sans écriture de trace, sans appel réseau et sans accès Grist.
- Le centre administrateur accepte aussi l'authentification Google Workspace existante lorsque l'ancienne passerelle multi-domaines DEV270B n'est pas livrée. Le retour par le sous-domaine ne dépend donc plus de ce module historique.
- Le fil d'Ariane du détail de classe expose maintenant de vrais liens `href` en `_top` et son indicateur de chargement navigue lui aussi dans la fenêtre haute ; il ne peut plus enfermer l'accueil dans l'iframe Apps Script.
- Tests ciblés : `7/7` DEV470, `15/15` DEV459, `6/6` DEV463 et `15/15` DEV464. La suite complète conserve exactement les sept échecs historiques déjà documentés et n'introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `863` publiée sur les deux Web Apps existantes, URL inchangées, après comparaison exacte des fichiers relus depuis Google. Contrôle navigateur réel depuis la synthèse puis depuis le détail TCAR / PFMP n°1 : le lien rendu est exactement `https://alternance.loucodi.fr/`, cible `_top`, et le clic aboutit au « Centre d’administration PFMP + Apprentis » sans page blanche.
- Le contrôle navigateur s'est limité à l'affichage en lecture seule de la recette ; aucune donnée Grist n'a été modifiée, aucun import, courriel, ordre de mission ou traitement métier n'a été déclenché et la production Grist interdite n'a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV469 (affectations professeur durables à la relecture)

- Une affectation administrateur n'était pas perdue : le message de succès n'est renvoyé qu'après le `PATCH` ou le `POST` Grist. En revanche, le détail de classe conservé jusqu'à six heures dans `CacheService` pouvait réafficher l'ancien professeur après un changement de classe.
- Le détail compare désormais la révision DEV457 de `EUC_AFFECTATIONS_SUIVI_PFMP` avec celle embarquée dans son cache. Si elle a changé, une seule lecture Grist filtrée sur l'année, la classe et la période réconcilie les suivis téléphoniques et visiteurs puis remplace le cache ; si elle est identique, aucune lecture supplémentaire n'est effectuée.
- Le même mécanisme couvre les affectations administrateur, les affectations par code professeur principal, les réaffectations et les retraits. Une valeur retirée ne peut plus réapparaître depuis un ancien snapshot.
- Tests ciblés : `20/20` DEV455, `10/10` DEV448 et `10/10` DEV462. La suite complète conserve exactement les sept échecs historiques déjà documentés et n'introduit aucun nouvel échec.
- La version Apps Script immuable `859` a été publiée sur les deux Web Apps existantes, URL inchangées, après relecture distante identique de la source corrigée. Contrôle navigateur réel : après ouverture d'une autre classe puis retour dans TMVA1 / PFMP n°1, les `25` lignes sont présentes et les affectations visiteur déjà enregistrées restent affichées sur `24` élèves ; aucune affectation téléphonique n'était enregistrée sur cette période.
- Aucun professeur n'a été affecté ou retiré pendant le correctif, aucune donnée Grist n'a été modifiée et la production Grist interdite n'a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV468 (dates JotForm incluses dans une période officielle)

- Le blocage de `GHARDA Sayane` s'est produit pendant le précontrôle, avant toute écriture : aucune convention partielle et aucune modification élève n'ont été créées. Les dates JotForm `04/10/2026 → 15/10/2026` étaient entièrement incluses dans la PFMP officielle `28/09/2026 → 16/10/2026`, mais l'ancien rapprochement refusait tout début décalé de plus de trois jours.
- Le rapprochement accepte désormais un intervalle JotForm inclus seulement s'il appartient à une unique période officielle de la vraie classe et de la même année scolaire. Les bornes enregistrées restent celles de la période officielle ; un simple chevauchement, une autre classe, une période P.dif. ou plusieurs fenêtres possibles restent bloquants pour contrôle manuel.
- La règle utilise les métadonnées de période déjà chargées par le précontrôle et n'ajoute aucun appel Grist.
- Tests ciblés : `15/15` DEV466/DEV468. La suite complète conserve exactement les sept échecs historiques déjà documentés et n'introduit aucun nouvel échec.
- Le code a été poussé dans la tête du projet Apps Script puis relu avec une empreinte identique à la source testée. Après autorisation explicite, les 50 versions anciennes non déployées `664` à `713` ont été supprimées ; les versions utilisées par les déploiements actifs ont été conservées. La version immuable `858` a ensuite été créée et publiée sur les deux Web Apps existantes, URL inchangées. Aucun déploiement n'a été remplacé par `HEAD`.
- Aucun import n'a été déclenché, aucune donnée Grist n'a été modifiée et la production Grist interdite n'a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV467 (correspondances Pronote et choix de formation du dossier d’apprentissage)

- Le tableau de correspondance fourni a été intégré au dossier d’apprentissage. L’interface propose désormais un choix combiné `diplôme — niveau d’entrée`, puis alimente automatiquement « Formation préparée » avec le diplôme choisi.
- L’année d’entrée est une liste fermée de `2023-2024` à `2037-2038`; l’année scolaire déterminée à partir de la date courante est sélectionnée par défaut (`2026-2027` lors de la recette). Le choix reste une variable du dossier et n’est pas encore imprimé tant que le calage PDF correspondant n’est pas demandé.
- Le catalogue diplôme/niveaux peut être modifié depuis l’écran administrateur. Il est conservé dans les propriétés Apps Script, hors Grist, et sa lecture ou sa modification ne consomme donc aucun appel API Grist.
- Le prochain import Pronote complet conservera les colonnes validées utiles au dossier : lieu de naissance, nationalité, dernier établissement, dernière classe, dernier diplôme préparé, téléphones fixe/portable/professionnel et profession des responsables. `HEBERGE` alimente l’indicateur de responsable en charge. Le correctif antérieur de contrôle des dates de naissance a été conservé lors du réalignement Git/distant.
- Aucun import réel n’a été exécuté : les dossiers déjà présents ne sont pas rétroalimentés automatiquement. Les nouveaux champs seront renseignés au prochain import Pronote explicitement autorisé, si les colonnes existent dans l’export ; les valeurs absentes restent vides et modifiables dans l’interface.
- Tests ciblés DEV464/DEV467 : `15/15`. La suite complète conserve exactement les sept échecs historiques déjà documentés et n’introduit aucun nouvel échec.
- Déploiement : version Apps Script immuable `857` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante des quatre fichiers du lot est identique à la source contrôlée ; le manifeste conserve `USER_DEPLOYING` / `ANYONE_ANONYMOUS`.
- Contrôle navigateur réel en lecture seule : l’index charge `788` élèves, la liste d’années contient les quinze valeurs attendues avec `2026-2027` sélectionnée, et le choix `BAC PRO Maintenance des Véhicules — Première` remplit immédiatement « Formation préparée » avec `BAC PRO Maintenance des Véhicules`.
- Aucune donnée Grist, aucun élève, aucune convention, aucun courriel et aucun ordre de mission n’ont été modifiés. La production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV466 (import JotForm fiable et publication atomique)

- Le bouton final de migration JotForm utilise désormais un import de lot dédié. La sélection est obligatoirement explicite et le précontrôle de toutes les lignes est terminé avant la première écriture : élève rapproché, classe actuelle, période officielle non ambiguë, année scolaire et SIRET vérifié.
- La clé métier est `élève + classe + période + année`. Une convention QR/JotForm déjà complète avec le même SIRET est reconnue sans nouvelle création ; un dossier incomplet est seulement complété ; un autre SIRET provoque un conflit bloquant et aucune convention existante n'est écrasée.
- Les créations et compléments sont envoyés en écritures Grist groupées, puis une seule relecture contrôle les clés et SIRET réellement enregistrés. La reconstruction atomique est limitée aux classes/périodes touchées et le tampon JotForm n'est marqué validé qu'après présence effective de chaque convention dans la liste publiée de sa classe.
- Les caches familial, persistant et canonique vérifient maintenant la révision atomique. Une ancienne vue ne peut donc plus masquer pendant plusieurs heures une convention qui vient d'être importée ; une publication incomplète laisse le tampon à contrôler et le même lot peut être relancé sans créer de doublon.
- Le bilan utilisateur distingue les lignes créées, complétées, déjà existantes, vérifiées dans Grist et vérifiées dans les listes de classes. Aucun balayage de toutes les années, familles ou périodes n'est lancé après l'import.
- Correctif DEV466b après le premier essai réel : le journal Apps Script a localisé le `404` dans la lecture de l'ancienne table facultative `EUC_OFFRES_PERIODES`, absente du document courant. Comme dans le moteur historique, les quatre tables d'aide de rattachement sont désormais optionnelles et DEV312 utilise les métadonnées de classe/JotForm disponibles. L'échec était antérieur au passage en écriture ; aucun dossier n'avait été partiellement modifié. Le nouvel essai a été confirmé fonctionnel par l'utilisateur.
- Tests ciblés : `12/12` DEV466, `8/8` DEV453, `17/17` DEV455, `14/14` DEV456, `5/5` DEV457 et `15/15` DEV459. La suite complète conserve uniquement les sept échecs historiques déjà documentés ; aucun nouvel échec n'est introduit.
- Déploiement : version Apps Script immuable `856` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante des fichiers publiés est identique au paquet testé, le manifeste conserve `USER_DEPLOYING` / `ANYONE_ANONYMOUS` et la page administrateur de migration a été ouverte avec succès après publication.
- Aucun import n'a été déclenché pendant ce lot et aucune donnée élève ou convention n'a été écrite. Aucun courriel, ordre de mission ou géocodage réel n'a été lancé ; la production Grist interdite n'a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV465 (données élève et calage du dossier d’apprentissage)

- Le fichier Pronote réellement importé contient la date de naissance, l’adresse élève, le code postal, la ville, le pays, le courriel, le téléphone, l’INE/numéro national et la formation. Il ne contient pas la nationalité, le lieu de naissance ni le NIR ; ces trois champs restent donc volontairement vides au lieu d’être déduits ou inventés.
- Quand l’adresse élève est absente, le dossier reprend désormais l’adresse, le code postal, la ville et le pays du responsable légal prioritaire, puis du responsable en charge. L’INE n’est jamais réutilisé comme NIR. L’année scolaire est complétée avec l’année courante et le dernier établissement est fixé au `Lycée Les Eucalyptus`.
- La formation n’est plus injectée dans le pied CFA de la page 2 : elle est placée dans `Dernière classe fréquentée` en page 1, avec l’établissement et l’année scolaire. La date et le lieu de naissance ont des zones séparées.
- La page 7 place la date et le lieu de naissance sur leur ligne et décale le téléphone et le courriel afin de ne plus recouvrir leurs libellés. La date d’impression et la pagination ajoutées par l’application sont remontées dans la marge utile sur les huit pages.
- Contrôle visuel hors ligne sur les huit pages du modèle, avec données fictives, puis contrôle du Web App administrateur réellement servi : l’index charge toujours `788` élèves et le dossier ciblé s’ouvre sans écriture métier. Les pointillés du modèle peuvent être retirés à condition de conserver strictement le format A4, l’ordre, le nombre de pages et la position des libellés.
- Tests ciblés DEV464/DEV465 : `11/11`. La suite complète conserve uniquement les sept échecs historiques déjà documentés (routeur ancien, versions dev.8/dev.27 et audit dev.9 absent) ; aucun test du lot n’échoue.
- Déploiement : version Apps Script immuable `854` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante des deux fichiers modifiés est identique à la copie locale et le manifeste conserve `USER_DEPLOYING` / `ANYONE_ANONYMOUS`.
- Aucune donnée Grist, aucun élève, aucune convention, aucun courriel et aucun ordre de mission n’ont été modifiés. La production Grist interdite n’a pas été consultée.

## Mise à jour du 6 octobre 2026 — DEV464 (navigation canonique et dossier d’apprentissage)

- Correctif DEV464c après contrôle réel : la tuile du dossier utilisait encore une URL relative, résolue par Apps Script dans l’iframe technique `googleusercontent.com/userCodeAppPanel`, d’où la page blanche. La tuile et le retour « Administration PFMP » visent désormais explicitement le Web App administrateur existant et utilisent `target="_top"`. Les tests interdisent le retour à une navigation relative ou au déploiement public.
- Cause de la divergence lors d’un changement de classe par la liste déroulante : la navigation rapide appelait encore `EUC_DEV416_finalDetail_`, alors que l’ouverture directe utilisait la vue canonique DEV455/DEV459. La navigation rapide utilise désormais `EUC_DEV455_fastDetail_`, applique le même nettoyage périodique et conserve la séparation stricte administration/public. L’URL interne est synchronisée après le changement afin qu’un rafraîchissement conserve la classe réellement affichée.
- La rapidité des cartes et infobulles n’est pas modifiée : elles continuent à consommer le résumé familial canonique préparé et mémorisé, sans reconstruction Grist au survol. Les mutations prises en charge invalident les caches ciblés ; aucune durée supplémentaire n’a été ajoutée à ce chemin.
- Nouvelle entrée administrateur `Dossier de demande d’apprentissage`. L’autocomplétion charge une seule fois un index minimal nom/prénom/classe, puis le dossier sélectionné rassemble les coordonnées élève, deux responsables légaux au maximum, les identifiants disponibles et le dernier épisode d’apprentissage.
- Le numéro national/INE et le NIR restent deux champs distincts : aucune valeur n’est copiée de l’un vers l’autre. Les données absentes restent vides et peuvent être complétées dans l’interface avant génération.
- Le PDF fusionné fourni sert de modèle local de huit pages, dans l’ordre annexe 11, annexe 12d puis positionnement. Le navigateur superpose les valeurs sans téléverser le modèle, ajoute la date d’impression sur chaque page et ne crée aucun historique d’impression, conformément à la demande finale.
- Contrôle visuel hors ligne avec des valeurs fictives : les zones principales des pages 1 à 4 et 7 sont calées sur le PDF fourni, et le pied de page daté reste dans la marge sur les huit pages.
- Tests ciblés : `15/15` DEV459, `6/6` DEV463 et `9/9` DEV464. La suite complète exécutée depuis l’état publié conserve six échecs historiques (routeur ancien, versions dev.8/dev.27 et audit dev.9 manquant) ; aucun nouveau test du lot n’échoue.
- Déploiement : version Apps Script immuable `853` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante est identique pour les fichiers de navigation corrigés et le manifeste conserve `USER_DEPLOYING` / `ANYONE_ANONYMOUS`. Le parcours réel centre administrateur → dossier → retour administrateur a été contrôlé ; l’index unique charge `788` élèves sans appel Grist à chaque frappe.
- Aucune donnée Grist, aucun élève, aucune convention, aucun courriel et aucun ordre de mission n’ont été modifiés pendant ce lot. La production Grist interdite n’a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV463 (routage administrateur, codes PP et fiche apprenti)

- Cause de la disparition des affectations : le centre administrateur injectait encore l’URL du Web App public dans ses liens dynamiques. L’écran ressemblait à l’administration, mais le détail était réellement rendu par le déploiement public, donc sans commandes de mutation. Le centre et tous les outils administratifs utilisent maintenant explicitement le Web App administrateur ; les navigations famille/période sortent de l’iframe avec `target="_top"`.
- Cause des codes PP neufs annoncés comme expirés : une date Grist numérique en secondes Unix était interprétée par JavaScript comme un nombre de millisecondes et retombait en 1970. Le lecteur accepte désormais secondes, millisecondes, chaîne numérique et ISO, avec repli sur la date de fin de PFMP. La règle métier reste inchangée : expiration le dernier jour de la période.
- La fiche apprenti affiche de nouveau le nom du responsable entreprise, son téléphone et son courriel, séparément du nom, du téléphone et du courriel du tuteur. La case « Tuteur identique au responsable » recopie les trois champs et les maintient synchronisés pendant la saisie.
- Les colonnes de la fiche sont rééquilibrées : largeur garantie pour les dates de début/fin et espace réservé à l’icône calendrier ; le bloc entreprise cède de la place aux deux blocs de contacts. Le responsable est transporté du chargeur Grist jusqu’au JSON puis à la sauvegarde ciblée.
- Le géocodage conserve l’architecture incrémentale DEV445 : comparaison SIRET/adresse en mémoire, BAN uniquement pour les adresses françaises nouvelles ou modifiées, puis écritures Grist groupées. La correction de routage rend également son retour Administration cohérent. Aucun géocodage réel n’a été lancé pendant ce lot.
- Tests ciblés : `6/6` DEV463, `10/10` DEV462, `16/16` DEV445, `10/10` DEV448 et `5/5` DEV449. La suite complète conserve exactement les sept échecs historiques déjà documentés ; aucun nouveau test n’échoue.
- Déploiement : version Apps Script immuable `848` publiée sur les deux Web Apps existantes, URL inchangées. La relecture distante est identique pour tous les fichiers du lot. Contrôle navigateur réel : le détail TCAR administrateur affiche les deux barres d’affectation ; la fiche Apprentis TMVA1 affiche les dates sans recouvrement ainsi que les deux contacts complets et la case de recopie. Le chargement TMVA1 mesuré après publication est de `9,137 s` : nette amélioration par rapport aux `35 s` signalées, mais l’objectif de `3 à 5 s` reste à traiter séparément.
- Aucune écriture élève/convention/affectation, aucun courriel, aucun ordre de mission et aucun géocodage réel n’ont été déclenchés ; la production Grist interdite n’a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV462 (navigation, apprentis et rendu canonique)

- Le fil d’Ariane est désormais déterministe : en administration, `Accueil PFMP` cible explicitement le Web App administrateur et ouvre le centre d’administration ; en consultation publique, ce cran n’est pas rendu et `Suivi des conventions` reste sur le déploiement public. Le choix ne dépend plus de `ScriptApp.getService().getUrl()`, ambigu avec deux déploiements du même projet.
- La synthèse famille retrouve ses groupes repliables calculés depuis les classes : Terminale/Première/Seconde en Bac Pro, première/deuxième année en BTS et première/terminale en CAP. Les clics de navigation affichent immédiatement un indicateur de chargement dans le contrôle activé.
- Le détail administrateur conserve toutes les commandes attendues : professeur principal, changement de classe, carte, PDF, accès PP, envoi du tableau, affectation téléphonique et affectation visiteur. La vue publique reste strictement en lecture seule.
- La remontée du circuit apprenti utilise maintenant les colonnes Grist exactes pour `Dossier distribué`, `Dossier remis`, `Transmis au CFA` et leurs dates. La sauvegarde transmet aussi la classe sélectionnée et invalide seulement les caches de cette classe, de ses périodes et de sa famille, sans lecture Grist supplémentaire.
- L’incohérence d’un apprenti signalé provenait d’un épisode actif dont la date de fin était antérieure à la date de début : l’écran Apprentis faisait confiance au statut actif tandis que la vue de classe appliquait le recouvrement de dates. Un épisode actif dans cet état est désormais classé comme ouvert jusqu’à correction de la donnée, avec un marqueur interne `dateIncoherente`; une rupture explicite reste prioritaire.
- Contrôle navigateur réel après publication : le clic `Accueil PFMP` affiche le centre d’administration ; TMVA1 / PFMP n°1 affiche `25` élèves, `7` apprentis, `16` conventions et `2` sans convention, avec l’apprenti signalé correctement classé et les deux barres d’affectation présentes. En public, TCAR / PFMP n°1 affiche `19/19`, soit `16 conventions + 3 apprentis`, sans lien Accueil administrateur.
- Le géocodage DEV445 reste incrémental : une lecture groupée du périmètre, une lecture de l’index géographique, déduplication et comparaison en mémoire, appels BAN uniquement pour les adresses françaises nouvelles ou modifiées, puis au maximum une écriture groupée de mises à jour et une de créations. Aucune campagne de géocodage réelle n’a été lancée pendant ce correctif.
- Tests ciblés : `15/15` DEV459, `10/10` DEV462, `16/16` DEV445, `10/10` DEV448 et `5/5` DEV449. La suite complète conserve exactement les sept échecs historiques déjà documentés ; aucun nouveau test n’échoue.
- Déploiement : version Apps Script immuable `846` publiée sur les deux Web Apps existantes, URL inchangées. Relecture distante identique pour les fichiers modifiés. Aucune écriture élève/convention/affectation, aucun courriel, aucun ordre de mission et aucun géocodage réel n’ont été déclenchés ; la production Grist interdite n’a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV459 à DEV461 (vue canonique transversale et ordre de mission)

- La cause finale de la divergence était double : le choix administration/public dépendait de l’URL renvoyée par `ScriptApp.getService()`, ambiguë dans un projet à deux déploiements, et un ancien snapshot familial pouvait conserver l’effectif tout en perdant les statuts convention/apprenti. Les routes sont maintenant explicites et les statuts sont reconstruits en une lecture groupée par famille à partir des conventions, apprentissages et affectations.
- Une donnée `quick` canonique alimente désormais à la fois les cartes, les infobulles et la liste détaillée. L’effectif courant complète les anciens détails sans appel par classe ; les valeurs P.dif. sont effacées de toute période ordinaire et restent limitées à la période P.dif.
- Audit matriciel réel : années `2025-2026` et `2026-2027`, familles BAC Pro/CAP/BTS, administration et public. L’année active couvre `34` classes, `62` périodes et `124` rendus administration/public ; aucune divergence de total, convention, apprentissage, P.dif. ou contenu admin/public. L’année `2025-2026` ne contient plus de classe exposée dans ces vues.
- Contrôle navigateur authentifié TCAR / PFMP n°1 : `19` élèves, `16` conventions, `3` apprentis, `0` sans convention ; Barbosa et Ben Khaled sont présents. L’administration affiche un seul fil commençant par `Accueil PFMP`, le professeur principal, le changement de classe, la carte, le PDF, l’accès PP, l’envoi du tableau et les deux affectations. Le public conserve le tableau complet mais aucune commande de mutation ; tous ses liens restent sur les routes publiques.
- Performances après amorçage : listes famille actives entre `3,33 s` et `5,82 s`, détail public TCAR `4,02 s`, détail administrateur chaud `4,75 s`. La première reconstruction familiale CAP/BTS après changement de format a pris respectivement `34,67 s` et `25,75 s`, puis n’est plus rejouée tant que le cache n’est pas invalidé.
- Géocodage : le fonctionnement incrémental DEV445 reste inchangé et testé (`16/16`) : index annuel unique, déduplication SIRET/adresse, seulement les nouvelles adresses, écritures regroupées et conservation des codes postaux comme texte.
- Ordres de mission : le tableau de première page est décalé vers la gauche et resserré pour rester dans la zone imprimable ; la seconde page reste en paysage avec récapitulatif, contacts, transport, kilomètres, justificatifs, précisions et signatures. Les variantes prévisionnelle/définitive, le véhicule personnel par défaut et le texte de courriel existant sont conservés. Aucun PDF ni courriel réel n’a été généré pendant cette recette.
- Tests ciblés finaux : `15/15` DEV459, `7/7` DEV461, `17/17` DEV455, `14/14` DEV456, `10/10` DEV448 et `16/16` DEV445. La suite complète finale conserve exactement les sept échecs historiques documentés, sans nouvel échec dans ce lot.
- Déploiement : version Apps Script immuable `844` sur les deux Web Apps existantes, URL inchangées. Relecture distante identique pour les quatre fichiers critiques ; manifeste conservé avec `USER_DEPLOYING` et `ANYONE_ANONYMOUS`. Aucune écriture élève/convention/affectation, aucun courriel et aucun ordre de mission n’ont été déclenchés ; la production Grist interdite n’a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV457/DEV458 (stabilisation finale des vues et déduplication Grist)

- Les deux vues de classe ont été contrôlées dans des sessions navigateur neuves. En administration, le fil commence bien par `Accueil PFMP`, le professeur principal et le changement de classe sont présents, et les commandes d’affectation « suivi téléphonique » et « professeur visiteur » sont visibles. En public, le clic sur une vignette ouvre le détail complet en lecture seule, sans commandes d’affectation.
- Contrôle TCAR / PFMP n°1 : `19` élèves, dont `3` apprentis, `16` conventions et `0` sans convention ; Barbosa et Ben Khaled sont présents. Le détail public conserve la carte, l’export PDF et l’accès professeur principal.
- Le calcul P.dif. exclut maintenant les apprentis même lorsque le snapshot familial compact ne contient pas la liste `quick.apprentis`. Pour TCAR, le résultat contrôlé est `2` parcours différenciés au lycée, `1` poursuite PFMP2 en entreprise et `13` scolaires restant à définir, soit `16` élèves scolaires ; les trois apprentis ne sont plus mélangés à cette période.
- DEV457 mémorise pendant deux minutes les lectures Grist strictement identiques (`tables`, `records`, `columns`) dans un mémo d’exécution et dans `CacheService`. Toute écriture incrémente immédiatement la révision de la table concernée : une ancienne réponse n’est donc jamais réutilisée après une mutation.
- Mesure sur le compteur DEV447 : point de départ `12 206` appels, puis deux chargements de la liste publique et deux chargements du détail TCAR en `3,70–4,62 s` ; point d’arrivée inchangé à `12 206`, soit **zéro appel Grist supplémentaire** pour ces quatre consultations répétées. Le premier recalcul exceptionnel du nouveau cache familial a pris `28,40 s`, puis la liste chaude est revenue à `4,01–4,42 s`.
- Tests ciblés : `14/14` DEV456 et `5/5` DEV457 réussis avant publication. La suite complète conserve exactement les sept échecs historiques déjà documentés, sans nouvel échec. Déploiement : version Apps Script immuable `840`, publiée sur les deux Web Apps existantes sans changement d’URL. Aucun élève, aucune convention, aucune affectation et aucun courriel n’ont été modifiés pendant la recette ; la production Grist interdite n’a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV456 (rendu exact restauré et navigation publique réparée)

- Les vues publique et administrative utilisent à nouveau le tableau complet `Suivi_PFMP_Classe_Detail_V156` : professeur principal, changement de classe, fil d’Ariane, carte, export PDF et accès PP sont présents ; l’administration conserve en plus l’envoi du tableau et les affectations téléphoniques/visiteurs.
- La cause du blocage public au clic était une confusion entre l’iframe technique Google et le wrapper public : la navigation était envoyée à un parent qui ne l’écoutait pas. Les périodes sont maintenant de vrais liens HTML et la navigation locale n’utilise le wrapper que lorsqu’il a effectivement répondu.
- Contrôle navigateur réel TCAR / PFMP n°1 : le clic public aboutit, les `19` élèves sont présents, dont Barbosa et Ben Khaled, avec `3` apprentis, `16` conventions et `0` sans convention. La consultation publique masque uniquement les commandes de mutation.
- La navigation de classe administrative réutilise désormais le cache familial vérifié au lieu de relancer l’ancienne construction de navigation. Mesures après publication : famille publique `3,28–3,85 s`, détail public `4,68–4,73 s`, détail administrateur `5,28–6,01 s`.
- La cohérence des effectifs est obtenue en recroisant les snapshots avec l’effectif courant ; les mutations ciblées invalident les caches concernés et la reconstruction planifiée republie le cache persistant, sans rétablir de lecture globale au clic.
- Tests ciblés : `16/16` DEV455 et `11/11` DEV456 réussis. La suite complète conserve les sept échecs historiques déjà documentés, sans nouvel échec. Déploiement : version Apps Script immuable `836`, publiée sur les deux Web Apps existantes sans changement d’URL ; relecture distante et empreintes DEV455/DEV456 identiques à la copie locale. Aucune écriture métier, aucun courriel et aucun ordre de mission n’ont été déclenchés pendant ce correctif.

## Mise à jour du 5 octobre 2026 — DEV455 (vues de classe rapides et P.dif. strictement périodique)

- Cause différentielle de la nouvelle latence : la route de détail `DEV190I` relisait toute la table historique des snapshots à chaque ouverture de classe, en public comme en administration. DEV455 utilise désormais le cache final vérifié, puis uniquement une lecture filtrée année/classe/période ; si aucun détail n'existe, seule la classe demandée est reconstruite.
- L'effectif affiché est systématiquement recroisé avec `EUC_ELEVES_PFMP` pour la classe courante. Un élève présent au dernier import est ajouté même s'il manque dans un ancien snapshot ; une ancienne ligne absente de l'effectif courant est retirée. Le cache de cet effectif est invalidé par l'import ciblé.
- La valeur `PARCOURS_DIFF_LYCEE` reste disponible pour la période de fin d'année et la prolongation métier de PFMP n°2, mais ne produit plus aucun statut ni badge « parcours différencié » dans PFMP n°1 ou PFMP n°2.
- Validation réelle TCAR / PFMP n°1, publique et administrative : `19` lignes, `3` apprentis, `16` conventions, `0` sans convention, les deux élèves signalés présents et `0` ligne marquée parcours différencié. La vue administrative conserve le changement de classe, l'export PDF, l'accès PP et les commandes d'affectation.
- Le professeur principal est désormais résolu par une lecture filtrée sur la seule classe, puis conservé trente minutes en cache. TCAR remonte bien son professeur principal dans l'en-tête et dans les `19` lignes, sans rétablir les lectures globales des tables de professeurs à chaque affichage.
- Mesures publiques après déploiement : `14,0 s` pour la reconstruction ciblée initiale après changement de version, puis `4,8 s` avec le détail vérifié en cache. Le blocage de plus de 30 secondes et la lecture globale ont disparu ; le prochain audit devra encore réduire le coût du tout premier chargement froid.
- Tests ciblés : `14/14` DEV455, `10/10` DEV454 et `8/8` DEV453 réussis. Suite complète exécutée : les sept échecs historiques déjà documentés restent inchangés, aucune nouvelle régression.
- Déploiement : version Apps Script immuable `819`, publiée sur les deux Web Apps existantes sans changement d'URL. Aucune donnée Grist n'a été écrite et la production interdite n'a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV454 (effectifs de classe cohérents)

- Audit différentiel du CSV `Base calendrier et planning-EUC_ELEVES_PFMP.csv` : `804` lignes, dont `788` élèves actifs, présents dans le dernier import et au statut `PRESENT`, répartis dans `38` classes.
- Cause racine de TCAR à `17` au lieu de `19` : le détail persistant conservait une ancienne liste et, lors de sa reconstruction, le choix futur `PARCOURS_DIFF_LYCEE` retirait à tort les deux élèves signalés des PFMP ordinaires. Ils existaient bien dans la table courante mais étaient filtrés après lecture.
- DEV454 compare désormais le détail au compteur de la vignette, reconstruit une vue incohérente depuis les élèves courants, puis rejoue en lots conventions, apprentissage et affectations. Une sélection future de parcours différencié ne retire plus l'élève de PFMP n°1 ou PFMP n°2 ; la vue P.dif. conserve son traitement propre.
- Le détail réparé conserve sa révision et son cache final. Une prochaine importation invalide toujours explicitement ce cache ciblé via DEV453 ; l'ancienne révision familiale ne provoque plus une reconstruction répétée à chaque clic.
- Validation réelle TCAR / PFMP n°1 sur la route publique effectivement utilisée : `19` élèves, `16` conventions, `3` apprentis, `0` sans convention ; les deux élèves signalés sont présents.
- Rapprochement global : les `34` classes disposant d'une période affichable ont exactement le même effectif dans les trois vues publiques que dans le CSV, après équivalence des libellés BTS. Les `87` élèves non affichés au niveau famille correspondent aux quatre classes de deuxième année BTS sans période officielle (`2TSCIEL`, `2TSCPI`, `2TSCPRP`, `2TSELT`).
- Temps mesurés après correction sur la route publique TCAR : `16,3 s` au premier contrôle après déploiement, puis `13,4 s` et `13,1 s` avec le détail en cache. Le blocage de plusieurs minutes est supprimé, mais cette latence globale Apps Script reste au-dessus de l'objectif de `3–5 s` et doit encore être optimisée séparément.
- Tests DEV454 : `10/10` réussis ; tests ciblés DEV445 (`16`), DEV448 (`10`) et DEV453 (`8`) réussis. La suite complète ne présente que les sept échecs de référence déjà documentés dans l'ancien socle.
- Déploiement : version Apps Script immuable `814`, publiée sur les deux Web Apps existantes sans changement d'URL. Aucune donnée Grist n'a été modifiée ; seule la recette autorisée `j1jDArBkzi7P` a été lue, et la production interdite n'a pas été consultée.

## Mise à jour du 5 octobre 2026 — DEV453 (import visible et navigation publique)

- Le contrôle différentiel confirme que les quatre élèves du dernier import JotForm sont bien écrits dans Grist et apparaissent dans leurs classes : trois en TMVA1 et un en TRSP. Le message « 2 créée(s), 2 déjà existante(s), 2 contrôlée(s) » mélangeait création, idempotence et vérification ; il ne signifiait pas que deux élèves supplémentaires avaient été créés.
- Cause de l’affichage retardé : après la reconstruction ciblée, les caches `DEV423_DETAIL_*` (court) et `D423_*` (détail final, six heures) n’étaient pas purgés. DEV453 les invalide désormais uniquement pour l’année, la classe et la période importées, sans lecture Grist supplémentaire.
- La resynchronisation de synthèse post-import ne recalcule plus systématiquement BAC Pro, BTS et CAP : seule la famille réellement touchée est reconstruite.
- Le bilan d’import affiche maintenant les nombres sélectionnés, créés, déjà existants, vérifiés et rejetés, ainsi que les premières erreurs éventuelles.
- Les routes publiques famille et détail remplacent systématiquement l’URL et les noms de routes du déploiement administrateur par ceux du déploiement public. En administration, le fil historique sans « Accueil PFMP » est masqué et tous les retours restent sur le déploiement administrateur ; en consultation publique, le fil administratif reste masqué.
- Tests ciblés DEV453 : `8/8` réussis. Suite complète : aucune nouvelle régression ; les sept échecs de référence déjà documentés restent inchangés.
- Déploiement : version Apps Script immuable `805`, publiée sur les deux Web Apps existantes sans changement d’URL. Contrôle navigateur réel : un seul fil d’Ariane public sans « Accueil », un seul fil administrateur avec « Accueil PFMP », retours sur le bon déploiement, accueil public non vide.
- Contrôle des données rendues après déploiement : `BEN BELKIR Kossay` apparaît en TRSP ; `GHARDA Sayane`, `GUZJA Younès` et `VIAL Quentin` apparaissent en TMVA1. Leur présence dans les listes est corrigée ; leur statut affiché reste « Sans convention » tant qu’aucune convention/entreprise n’est reliée dans les données métier.

## Mise à jour du 5 octobre 2026 — DEV450 à DEV452 (validation réelle et réduction des appels)

- Autorisation explicite donnée pour intervenir sur le document Grist actif `b2CyeMEdVEMSsLZgmQcP6D`, mettre à jour les deux Web Apps existantes et exécuter des essais limités de sauvegarde et d'affectation. La production interdite `3pnVrygfNn7c` n'a pas été consultée.
- Les deux déploiements existants, public et administrateur, ont été mis à jour sans changer leurs identifiants jusqu'à la version immuable `802` (`DEV452 - apprentis un chargement consolide`). `DOMAIN` et le déployeur existant sont conservés; aucun nouveau Web App n'a été créé.
- Le déclencheur de reconstruction automatique des snapshots reste supprimé. Les exécutions anciennes bloquées ont été interrompues et aucun nouveau déclencheur n'a été installé.
- Validation réelle DEV449 : sauvegarde explicite de l'apprenti KIROF, sans modification de valeur, réussie en `4,821 s` côté Apps Script.
- DEV451 : l'affectation administrateur reçoit le périmètre des élèves déjà affichés et n'effectue plus de lecture/reconstruction de snapshot. L'accès PP mémorise le même périmètre lors du déverrouillage. Les tests couvrent dix élèves avec trois appels au premier passage et deux appels lors d'une réaffectation.
- Validation réelle de l'affectation : premier passage de compatibilité réussi en `6,178 s`; après suppression de la relecture snapshot, retour fonctionnel affiché en `2,924 s` côté serveur (`7,579 s` navigateur, latence Web App comprise).
- DEV452 : la page Apprentis ne lance plus en parallèle `EUC_DEV192_getDashboard`, `EUC_DEV251_dashboardDetails` et `EUC_DEV348_dashboard`. Un seul chargement consolidé du tableau de bord est conservé; la sélection d'une classe ne relit plus ce tableau de bord.
- Mesure réelle TMP3D après DEV452 : `12` élèves chargés en `5,586 s` affichés par l'application (`5,946 s` bout en bout), contre `19,943 s` avant correction. Le journal d'exécution confirme une seule exécution `EUC_DEV348_dashboard` au démarrage puis une seule `EUC_DEV235_loadStudentsJson` lors du choix de TMP3D.
- Mesures publiques complémentaires avec URL anti-cache : liste BAC PRO affichée en `5,743 s`; détail TMP3D / PFMP n°1 affiché en `5,655 s`. Les deux parcours sont revenus très loin des 12 à 20 secondes observées pendant la saturation, mais restent légèrement au-dessus de l'objectif strict de cinq secondes à froid.
- Contrôle du distant après `clasp push` : les empreintes SHA-256 des modules DEV448, de la page Apprentis active et de la page détail de classe sont identiques entre la copie relue et le projet Apps Script.
- Tests ciblés : `10` DEV448, `5` DEV449 et `23` DEV447 réussis. Aucun courriel ni ordre de mission n'a été envoyé ou généré pendant les validations.

## Mise à jour du 5 octobre 2026 — DEV448/DEV449 (urgence saturation Grist)

- Diagnostic différentiel sur les exécutions réelles Apps Script : une affectation `EUC_SUIVI_AFFECTER_V156` a duré `814,797 s`; le déclencheur `EUC_DEV424_refreshScheduled` lancé à 08:42 a duré `1 383,047 s`; l'interface Apprentis a ensuite lancé simultanément de nombreuses exécutions `EUC_DEV225_saveApprenti`, dont plusieurs ont duré de 12 à 16 minutes. Cette concurrence explique le `429 Too many backlogged requests` et la consommation anormale.
- Mesure d'urgence : déclencheur automatique de snapshots supprimé (réinstallation possible par la fonction dédiée), deux reconstructions en cours et quatre sauvegardes Apprentis bloquées interrompues. Aucun déclencheur Apps Script ne reste actif.
- `DEV448` remplace l'affectation élève par élève par une écriture groupée : 4 à 6 appels Grist pour dix élèves, sans reconstruction générale synchrone. Le même point rapide est utilisé par l'administration et l'accès PP.
- `DEV449` supprime les sauvegardes automatiques sur chaque modification/blur de la page Apprentis. Une sauvegarde explicite lit seulement l'épisode ciblé et réalise une seule écriture, avec verrou court et dédoublonnage de 60 secondes; elle conserve notamment le code postal sous forme de texte.
- `DEV447` ajoute un coupe-circuit local : 2 minutes après un backlog, 15 minutes après un quota quotidien, sans nouvel appel Grist pendant l'ouverture du circuit; un `429` suspend aussi le déclencheur snapshot.
- Tests ciblés initiaux : 5 DEV449, 9 DEV448 et 23 DEV447 réussis. Suite complète : aucune nouvelle régression; sept échecs de référence préexistants et déjà documentés subsistent.
- Sources Apps Script distantes relues après `clasp push` : contrôles SHA-256 identiques pour les six fichiers critiques. Version immuable `799` créée. La divergence de cible a ensuite été levée pour cette intervention par l'autorisation explicite de travailler sur le document actif `b2CyeMEdVEMSsLZgmQcP6D`; voir DEV450 à DEV452 ci-dessus.

## Mise à jour du 5 octobre 2026 — DEV447

- Version Apps Script immuable active : `798` sur les déploiements public et administrateur existants ; URL, `DOMAIN` et déployeur conservés.
- Nouvelle entrée `Paramétrage → Consommation API Grist`, réservée à l’administration.
- Le compteur est conservé dans les propriétés Apps Script, jamais dans Grist : total quotidien PFMP, succès, erreurs, erreurs `429`, durée moyenne, répartition fonctionnelle et historique glissant de 31 jours.
- Périmètre explicite : uniquement les appels effectués par PFMP depuis DEV447. Il ne reconstitue pas les appels antérieurs et ne compte pas les autres applications utilisant le même document Grist.
- Le plafond affiché est le quota configuré de `40 000` appels. L’heure de renouvellement reste indiquée « non vérifiée » tant que Grist ne la documente pas.
- Contrôle réel après déploiement : le chargement de TMP3D dans la gestion des apprentis a produit `26` appels comptés, dont `6` classés Apprentis, `4` Snapshots et `2` Imports/élèves ; aucune erreur ni `429` pendant ce contrôle.
- Afficher ou actualiser le tableau de consommation ne déclenche aucun appel Grist.
- Tests DEV447 : 23 réussis, couvrant le comptage, la passerelle Entreprises, l’absence de donnée métier enregistrée et le contrôle d’accès administrateur. La passerelle PFMP a en plus été vérifiée sur le déploiement réel par le chargement de TMP3D.
- Grist autorisé inchangé : recette `j1jDArBkzi7P` uniquement ; production `3pnVrygfNn7c` non consultée.

## Mise à jour du 5 octobre 2026 — DEV446

- Version Apps Script immuable active : `795` sur les déploiements public et administrateur existants.
- Résilience Apprentis : l'épuisement du quota Grist (`429`) n'interrompt plus le rendu avec une page blanche et une erreur technique. La route affiche désormais un écran maîtrisé, sans nouvelle tentative automatique, avec actions « Réessayer » et retour administration.
- Contrôle réel après déploiement : `apprentis.loucodi.fr` et la route administrateur Apprentis chargent de nouveau leurs classes ; le quota journalier Grist s'était renouvelé au moment du contrôle.
- Tests DEV446 : 10 réussis, couvrant le `429`, les autres indisponibilités et le chemin nominal.
- Correctif performance : lecture du dernier snapshot enrichi pendant sa reconstruction, suppression des reconstructions synchrones sur les pages famille/détail et résumé global compact sans aller-retour normal au clic.
- Correctif géocodage : candidats construits depuis les snapshots annuels, déduplication SIRET/adresse, géocodage limité aux nouvelles adresses ou adresses modifiées et écritures Grist regroupées.
- Audit et chronométrages : voir `Documentation/AUDIT_PERFORMANCE_DEV445.md`.
- Tests DEV445 : 16 réussis. La suite globale conserve sept échecs de référence déjà présents dans le socle Git ancien ; aucun test n'a été affaibli.
- Point DNS : le sous-domaine opérationnel contrôlé est `apprentis.loucodi.fr` (pluriel). L'ancien libellé singulier `apprenti.loucodi.fr` désigne une entrée distincte.
- Grist autorisé inchangé : recette `j1jDArBkzi7P` uniquement ; production `3pnVrygfNn7c` non consultée.

- Version stable et active : `Eucalyptus PFMP — v1.0.0-dev.27`.
- Version locale : dev.27.
- Version Apps Script immuable active : 26 avant la mise à jour documentaire/configuration de cette intervention ; version 25 conservée pour rollback.
- Référence Git : commit `14aa728`, tag annoté `v1.0.0-dev.27`, `main` aligné avec `origin/main` au début de l’intervention.
- Grist autorisé : copie `j1jDArBkzi7P` uniquement. Production `3pnVrygfNn7c` interdite.
- Web App : `https://script.google.com/a/macros/lycee-les-eucalyptus.org/s/AKfycby6ykCxTxhUjq8FeKoBzgEMj6xzdrjXnBFgOt-1pAw1GfkaAigWMH7jj0EIg_BWpEkmxg/exec`.
- Routes : `pfmp`, `suivi-pfmp`, `import-pronote-pfmp`, `gestion-pfmp`, `entreprises` ; routeur EDT historique conservé.
- Modes exigés : soumissions `DRY_RUN`, courriels `DISABLED`, import Pronote `DRY_RUN`, mutations administratives `DRY_RUN`, Turnstile désactivé, accès `DOMAIN`.
- Actif : formulaire PFMP, recherche entreprise, suivi paginé et multiannuel, import Pronote en prévisualisation, gestion administrative consultable.
- Préparé mais désactivé : import réel, mutations de convention, annulation, affectations, courriels et ordres de mission.
- Tables PFMP principales : `EUC_OFFRES_FORMATION`, `EUC_OFFRES_PERIODES`, `EUC_ELEVES_PFMP`, `EUC_SOUMISSIONS_PFMP`, `EUC_SYNTHESE_SUIVI_PFMP`, `EUC_UTILISATEURS_PFMP`, `EUC_IMPORTS_PRONOTE_PFMP`, `EUC_HISTORIQUE_SOUMISSIONS_PFMP`, `EUC_PERSONNELS_PFMP`, `EUC_AFFECTATIONS_PFMP`.
- Tests : `node tests/run-tests.js` ; dernier résultat avant cette intervention : 318 réussis.
- Blocage connu : la recette visuelle authentifiée finale doit être réalisée avec une session institutionnelle.
- Reprise exacte : contrôler la prochaine reconstruction planifiée du résumé compact, puis traiter la page Destinataires/envois et poursuivre les mesures de performance différentielles.

## DEV598 — Bilan de visite en ligne validé par le tuteur (19/10/2026)

- Pages : `?page=bilan-visite-apprenti&t=…` (professeur, lien signé par contrat, envoyé dans le courriel de référent et ouvert depuis l'échéancier) et `?page=validation-bilan-visite&s=…` (tuteur, lien signé par bilan, valable 7 jours, QR code ou courriel).
- Le tuteur saisit lui-même son identité (proposée depuis le contrat, modifiable pour un remplaçant), un téléphone ou un courriel, et signe au doigt. Toute modification ultérieure du bilan annule la validation (empreinte du contenu).
- Accusé au courriel du signataire avec copie visible à l'administration (`EUC_DEV598_COPIE_VALIDATIONS`, réglable dans l'échéancier) ; message détaillé à l'administration seule s'il n'y a pas de courriel ou en cas de vigilance (signataire différent du contrat, adresse académique, contact d'un professeur, même contact pour une autre entreprise).
- Tables Grist créées à la première ouverture : `EUC_BILANS_VISITE_APPRENTIS`, `EUC_ACTIVITES_BILAN_VISITE` (repères et activités par motif de classe ; amorcée avec CAP Peintre automobile, motif `CAPP`).
- Un bilan vaut contact d'entrée dans l'échéancier (sur place → visite, visio, téléphone → appel).
- Vérifié sur le vert : routes, refus d'un lien falsifié sans connexion. Non exécuté réellement : création d'un bilan, validation par un tuteur, envoi de courriels (actions réelles laissées à l'administration).

## DEV599 — Livret numérique de l'apprenti (19/10/2026)

- Pages : `?page=livret-apprenti&l=…` (lien personnel signé de l'apprenti, envoyé depuis l'échéancier ou imprimé en QR) et `?page=validation-livret&v=…` (lien signé par fiche, 14 jours).
- Une fiche par séquence (au lycée / en entreprise, du … au …), activités par bloc (table `EUC_ACTIVITES_BILAN_VISITE`), remarques, jusqu'à 4 photos réduites (dossier Drive « Eucalyptus PFMP - Livret des apprentis (photos) »). Seul l'apprenti écrit.
- Validation : séquence lycée → professeur référent (lien par courriel, commentaire facultatif) ; séquence entreprise → tuteur (QR sur le téléphone de l'apprenti ou lien par courriel ; identité, contact, signature ; vigilance identique au bilan de visite). Une fiche validée est figée.
- Diffusion automatique en copie cachée : apprenti, tuteur du contrat et signataire, professeur référent, responsables légaux si mineur, destinataires de la table des envois cochés « Livret des apprentis » (périmètre établissement / filières / organisme). Table des envois : colonnes `LIVRET_APPRENTIS`, `Organisme`, ajout de destinataires libres (coordonnateurs).
- Table Grist créée à la première ouverture : `EUC_LIVRET_APPRENTIS`.
- Non exécuté réellement : création de fiche, validation, diffusion, envoi des liens (actions réelles laissées à l'administration).

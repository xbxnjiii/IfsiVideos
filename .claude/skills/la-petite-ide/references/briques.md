# Briques réutilisables (`src/brand/`)

Généré par `python3 scripts/brand/catalog.py` : à relancer après avoir ajouté ou retiré une brique.
Les props exactes sont dans le fichier source (lire le commentaire au-dessus de l'export).

## `Lesson3.tsx`
Gabarit « fiche » v3 : numéro qui s'écrase puis file dans le coin, titre en 2 lignes, illustration vivante sur un socle, termes techniques qui « claquent » au centre puis se rangent dans la fiche, mascotte qui surgit de sa pastille. Caméra qui accuse chaque terme.

- `L3`
- `scaleY` — haut de l'échelle des normes, juste sous le socle
- `Term3`
- `Lesson3`
- `StatePill` — Pastille d'état (icône + quelques mots du script) qui change avec un petit « pop ».
- `NormRibbon` — Repère « adulte » : petit bandeau centré à cheval sur le bas du socle, discret mais lisible.
- `Seuil` — Seuil chiffré dans la définition d'un terme (ex. « > 38 °C »).

## `MascotActor.tsx`
La mascotte « actrice » : elle se déplace sur TOUT l'écran, change d'expression au mot près. Deux façons de l'afficher, sans jamais montrer une coupe disgracieuse : - les bustes (expressions, gestes, situations, accessoires) dans une CARTE-RÉACTION : tuile arrondie dont les bords coïncident avec les bords coupés du dessin d'origine ; la tête dépasse en haut ; - les poses en pied (debout, course, marche, assise…) libres, posées sur leurs pieds, avec ombre au sol. Physique (à réutiliser pour toutes les vidéos, voir docs/lpi/charte-video.md « Tempo et physique ») : - `pop`  : rétrécit sur place (6 frames, petite anticipation +8 %) puis ressort ailleurs AU MOT (ressort amorti, dépassement ~12 %) — pour rejoindre un terme qui claque ; - `hop`  : accroupie 3 frames, saut en arc (hauteur ∝ distance) centré sur le mot, étirement en l'air, écrasement amorti à l'atterrissage ; - `run`  : course (pose « course », toujours vers la droite : on ne retourne jamais l'image) ; - `cut`  : changement d'expression sur place + écrasement / étirement ; - repos  : respiration (±1,5 %) et flottement lent, jamais immobile ; - `fx`   : métaphores physiques du mot (souffle court, frisson, colère, lenteur, joie).

- `Mood`
- `Via`
- `Fx`
- `Beat` — Une étape du jeu de la mascotte (frames absolues de la composition).
- `MascotKey` — Toutes les images de la mascotte (clés du manifeste).
- `ReactionCard` — Carte-réaction : tuile arrondie + buste dont la tête dépasse.
- `planBeats` — Pré-calcule départ / atterrissage de chaque étape.
- `FreeBust` — Buste LIBRE (sans cadre) : détouré, liseré blanc « sticker », bas coupé adouci par un fondu.
- `MascotActor`
- `beatMoves` — Liste des instants où la mascotte bouge (pour les bruitages).

## `MascotCardsTest.tsx`
Planche de contrôle : toutes les expressions en cartes-réactions (vérifier qu'aucune coupe ne se voit).

- `MascotCardsTest`

## `NormScale.tsx`
Échelle des normes (adulte) : zones nommées (hypo / normo / hyper…), bornes chiffrées sous chaque zone, curseur qui suit la valeur animée de l'illustration ; la zone où se trouve le curseur s'allume. L'axe n'est pas linéaire : chaque zone a sa largeur (lisibilité), le curseur est placé dans sa zone.

- `ZoneTone`
- `Zone`
- `NormScale`

## `Sfx.tsx`

- `SfxName`
- `SfxEnabled` — Permet de couper tous les bruitages d'une vidéo (ex. version « voix seule »).
- `Sfx` — Joue un bruitage à une frame donnée (relative à la scène).

## `anal.tsx`
Briques « cancer de l'anus » (vidéo n° 59). Mise en situation réaliste (vraies couleurs) : le rouleau de papier toilette sur le mur carrelé, la feuille tirée et la petite tache de sang. Explications aux couleurs de la marque : le papillomavirus (HPV), les cellules de la paroi qu'il abîme, pictos (sang sur le papier, démangeaisons, écoulement, défenses affaiblies, partenaires, intestin enflammé, toucher rectal, anuscopie, prélèvement, sphincter gardé, vaccin).

- `ToiletPaperWall` — Le rouleau de papier toilette en très gros plan (repère 1080 × 1920, vraies couleurs) : mur carrelé, dérouleur chromé, le rouleau, la feuille tirée (`pull` 0 → 1) et la tache de sang qui apparaît dessus (`blood` 0 → 1).
- `Hpv` — Le papillomavirus (HPV) aux couleurs de la marque : capside ronde à boutons ; `s` taille, `o` opacité.
- `WallCell` — Une cellule de la paroi (vue simple, couleurs de la marque) : `sick` 0 → 1 la rend irrégulière et rose.
- `HpvIcon` — Le papillomavirus (picto).
- `BloodPaperIcon` — Du sang sur le papier toilette.
- `ItchIcon` — Des démangeaisons : des traits de grattage.
- `DischargeIcon` — Un écoulement : des gouttes.
- `ShieldLowIcon` — Des défenses immunitaires affaiblies : un bouclier fêlé.
- `PartnersIcon` — De nombreux partenaires : plusieurs silhouettes.
- `GutInflamIcon` — Une maladie inflammatoire de l'intestin : l'intestin et des éclairs.
- `GloveFingerIcon` — Le toucher rectal : un doigt ganté.
- `AnoscopeIcon` — L'anuscopie : un petit tube éclairé.
- `ForcepsIcon` — Une biopsie : une petite pince qui prend un fragment.
- `SphincterKeepIcon` — On garde le sphincter : un anneau de muscle et une coche.
- `HpvVaccineIcon` — Le vaccin contre le papillomavirus.
- `GirlBoyIcon` — Une fille et un garçon (pictos).

## `ankle.tsx`
« Entorse de la cheville » : bas de jambe + pied de profil (côté extérieur, orteils vers la droite), en vraies couleurs (mise en situation réaliste, demandé) : peau couleur chair, malléole, chaussette, basket blanche ; le pied se tord (`roll`), bouge (`flex`), la cheville gonfle (`swell`) et bleuit (`bruise`) ; vue radio (`xray`) avec l'os fêlé (`crack`) ; poche de glace dans un linge (`ice`), bande de contention en huit (`wrap`), doigt qui appuie sur l'os (`press`), sol de terre + racine (`ground`). Jambe surélevée sur des coussins (`LegRest`), pictos 4 pas et radio.

- `ANKLE` — Repère 1000 × 1000 : pivot de la cheville, malléole externe (l'os qu'on palpe), sol.
- `AnkleSide` — Bas de jambe + pied de profil (repère 1000 × 1000, le pied pose sur `ANKLE.ground`).
- `RootG` — Racine qui traverse le sentier (repère de `AnkleSide`, sous le pied, ou n'importe où avec `x`, `y`).
- `LegRest` — Jambe allongée sur un canapé, vue de côté (repère 1000 × 700) : `e` 0 → 1 le pied monte sur deux coussins, plus haut que la hanche (traits pointillés des deux niveaux).
- `StepsIcon` — Pictogramme « 4 pas » : quatre empreintes de pied en quinconce.
- `XrayIcon` — Pictogramme « radio » : cliché de cheville (os clairs sur fond bleu nuit).

## `arrest.tsx`
Briques « arrêt cardiaque » réutilisables : moniteur ECG (rythme normal, fibrillation ventriculaire, tracé plat, choc), défibrillateur (DAE) et électrodes, mains du sauveteur qui massent + jauge de profondeur, bascule de la tête en arrière (vue de profil : main sur le front, deux doigts sous le menton).

- `Rhythm`
- `EcgMonitor` — Moniteur ECG : `rhythm(t)` donne le rythme à chaque instant ; la tête d'écriture balaie de gauche à droite.
- `Aed` — Défibrillateur automatisé externe : boîtier rose, cœur + éclair, petit écran qui parle (`msg`), bouton de choc.
- `Pad` — Électrode collée sur le torse (dans l'espace du `Patient`, viewBox 400 × 560).
- `CprHands` — Mains croisées du sauveteur, bras tendus depuis le côté droit (il est agenouillé à côté ; espace du `Patient`) : `press` 0 → 1 enfonce.
- `DepthGauge` — Jauge de profondeur « 5 – 6 cm » : le curseur descend avec `press`.
- `HeadTilt` — Bascule de la tête en arrière, vue de profil : patient allongé sur le dos (tête à gauche, visage vers le haut).

## `bandage.tsx`
« Comment bien mettre un pansement » : grand doigt vu de dessus (rendu soigné : peau opaque en dégradé, ongle, plis, ombre douce), petite coupure, goutte, eau / mousse, compresse qui tamponne ; pansement adhésif vu de dessus (bande microperforée, carré blanc = compresse, deux languettes de protection qui se décollent l'une après l'autre, enroulé autour du doigt) ; doigt de l'autre main qui lisse et appuie ; anneau-cible pointillé. Couleurs de la marque uniquement.

- `FINGER` — Repère 1000 × 400 du grand doigt : axe du doigt, bords, coupure (sur la 2e phalange).
- `fingerPt` — Point du repère du doigt → écran, pour un `BigFinger` de largeur `width` posé en (`left`, `top`).
- `BigFinger` — Grand index vu de dessus, pointé vers la droite (repère 1000 × 400, la main sort du cadre à gauche).
- `BandageG` — Pansement adhésif vu de dessus, à dessiner DANS un `BigFinger` (même repère) : grand axe vertical, centre (`x`, `y`), `rot` degrés.
- `Presser` — Doigt de l'autre main qui arrive d'en haut (dessiné dans le repère d'un `BigFinger`) : bout en (`x`, `y`), `press` 0 → 1 il appuie (il s'écrase un peu, anneau sur la peau).
- `TargetRing` — Anneau-cible pointillé qui tourne et respire (dans un repère SVG) ; `tone` rose (plaie) ou bleu (compresse).
- `WashFx` — Mousse de savon + gouttes d'eau qui tombent sur la coupure (repère d'un `BigFinger`), `on` 0 → 1.
- `DabPad` — Compresse tenue entre deux doigts qui tamponne la coupure (repère d'un `BigFinger`) : `dab` 0 → 1 (descend / remonte).

## `bee.tsx`
« Piqûre d'abeille » : abeille et guêpe vues de dessus (ailes qui battent), main posée à plat vue de dessus (rendu soigné : peau opaque en dégradé, ombre douce, ongles, plis), nappe de pique-nique, dard planté dans la peau avec sa poche de venin qui pulse (pincée : le venin se répand), carte qui gratte, bouts de doigts qui pincent, glaçon dans un linge, papule (gonflement rose). Couleurs de la marque uniquement (l'abeille est rayée rose et bleu nuit).

- `BeeG` — Abeille vue de dessus, tête vers +x (longueur ≈ 150 à `s` = 1) : ailes qui battent si `fly` > 0, abdomen rayé, dard.
- `HAND` — Repère 1000 × 1000 de la main posée à plat : point de la piqûre (dos de la main).
- `HandTopG` — Main droite posée à plat (`real` : vraie couleur de peau), vue de dessus (dos de la main, doigts vers le haut, repère 1000 × 1000, le poignet sort en bas).
- `StingerG` — Dard planté dans la peau, vu de dessus (repère de la peau, point d'entrée en `x`, `y`, taille `s`) : tige barbelée en biais, poche de venin au bout qui pulse.
- `VenomSpread` — Venin qui se répand dans la peau autour de (x, y) : petits points roses qui s'éloignent (`spread` 0 → 1).
- `WhealG` — Papule : gonflement rose surélevé autour de (x, y) (`k` 0 → 1).
- `CardG` — Carte (type carte bancaire) vue de dessus, bord gauche en (`x`, `y` = milieu du bord), largeur `w`.
- `PinchTipsG` — Deux bouts de doigts (pouce + index) qui descendent pincer en (`x`, `y`) ; `gap` écart entre les deux (0 = serrés).
- `IceCloth` — Glaçon enveloppé dans un linge (repère 300 × 220), petits flocons de froid.
- `REAL_COLORS`
- `PicnicBg` — Pique-nique du dimanche vu de dessus, en couleurs réalistes : herbe, nappe vichy rouge et blanc (plis), panier en osier brun, pomme rouge, sandwich-baguette, verres de jus d'orange, assiettes avec fraises, ombres de feuillage.
- `SwellFaceIcon` — Visage qui gonfle (lèvres et paupières).
- `BreathAlertIcon` — Respirer difficilement : poumons + « ! ».
- `MouthStingIcon` — Piqûre dans la bouche : bouche ouverte + petite abeille.

## `biliary.tsx`
Briques « cancer des voies biliaires » (vidéo n° 60). Pictos aux couleurs de la marque : un canal biliaire, la vésicule, les calculs, des selles claires, des griffures (la peau qui gratte).

- `DuctIcon` — Les canaux biliaires : un arbre de petits canaux qui se rejoignent.
- `GallbladderIcon` — La vésicule biliaire (poire verte).
- `GallstoneIcon` — Des calculs biliaires dans la vésicule.
- `PaleStoolIcon` — Des selles claires (décolorées).
- `ScratchMarks` — Des griffures sur la peau (vraies couleurs : peau chair, traits rouges), centrées en (x, y) ; `k` 0 → 1.

## `bladder.tsx`
Briques « cancer de la vessie » (vidéo n° 53). Mise en situation réaliste (demandé) : les toilettes vues d'en haut, comme on les voit debout (carrelage, réservoir, abattant relevé, cuvette en céramique), l'eau qui se teinte de rouge (du sang dans les urines). Explications aux couleurs de la marque : pictos des signes (sang dans les urines, qui disparaît puis revient, envies fréquentes, brûlures), des examens (analyse d'urine, cystoscopie), des risques (produits chimiques au travail) et des traitements (résection par l'urètre, lavages de la vessie, ablation de la vessie).

- `LOO` — Vraies couleurs des toilettes (mise en situation réaliste).
- `LOO_WATER` — Centre de l'eau de la cuvette (repère 1080 × 1920).
- `ToiletTop` — Les toilettes vues d'en haut (repère 1080 × 1920, plein cadre, vraies couleurs) : mur carrelé et réservoir en haut, abattant relevé, cuvette en céramique, eau au fond ; `tint` 0 → 1 : l'eau se teinte de rouge depuis le centre (du sang…
- `BloodUrineIcon` — Du sang dans les urines : un flacon d'urine teinté de rose, une goutte.
- `ComeBackIcon` — Il peut disparaître… puis revenir : la goutte qui s'efface et revient (flèche en boucle).
- `UrgeIcon` — Envie d'uriner souvent, envie pressante : la cuvette et un réveil.
- `BurningIcon` — Des brûlures en urinant : une goutte et une flamme.
- `ChemicalIcon` — Produits chimiques au travail : un bidon (peinture, teintures, caoutchouc) et des gouttes.
- `UrineTestIcon` — L'analyse d'urine : un pot et une bandelette.
- `ScopeIcon` — La cystoscopie / la résection par l'urètre : une fine caméra souple, sa lumière.
- `InstillIcon` — Les lavages de la vessie avec un médicament : une sonde, des gouttes qui remplissent la vessie.
- `BladderOutIcon` — Retirer toute la vessie : la vessie et un bistouri.
- `MaleIcon` — Surtout les hommes : symbole masculin.

## `body.tsx`
Corps (trait bleu nuit, aplats de la palette) : poignet paume vers le haut avec artère radiale, doigts de l'examinateur qui prennent le pouls, pouce barré. Réutilisés d'une vidéo à l'autre.

- `RADIAL` — point du pouls radial dans le repère du poignet
- `Wrist` — Avant-bras + main paume vers le haut ; `artery` 0 → 1 dessine l'artère, `pulse` fait battre le point.
- `PressFingers` — Deux doigts de l'examinateur (index + majeur) qui descendent appuyer sur le pouls.
- `CrossedThumb` — Pouce de l'examinateur, barré : « il a son propre pouls ».

## `bold.tsx`
Kit « look 2026 » : gros titres plein cadre, aplats de couleur, objets qui entrent et sortent avec un VRAI flou de mouvement. Règle du flou (@remotion/motion-blur, `CameraMotionBlur`) : il rejoue ses enfants à des images légèrement passées (`Freeze`) ; seul ce qui appelle `useCurrentFrame()` À L'INTÉRIEUR du calque bouge d'un échantillon à l'autre. Une position calculée dans le composant parent est la même pour tous les échantillons : aucun flou. D'où `Live` (rendu en fonction de l'image) et `Fly` (pose en fonction de l'image), toujours évalués dans le calque `Blur`.

- `ease`
- `fadeIn`
- `popAt` — Ressort (~12 % de dépassement), comme les pops du pilote.
- `Blur` — Calque de flou de mouvement (désactivé quand rien ne bouge : `on={false}` rend la même chose, sans coût).
- `Live` — Rendu en fonction de l'image (à mettre dans `Blur` : chaque échantillon a sa propre image).
- `Pose`
- `Posed` — Objet centré sur (x, y) dont la pose vient d'une fonction de l'image (évaluée dans le calque flou).
- `flyPose` — Pose d'un objet qui entre en trombe à `at` (depuis `from`, avec un léger dépassement), reste posé, puis ressort en accélérant à `out` (vers `to`).
- `moving` — Le flou ne sert que pendant l'entrée et la sortie : on le coupe le reste du temps (rendu bien plus rapide).
- `Fly` — Objet qui entre / sort en trombe avec un vrai flou de mouvement.
- `FlatBg` — Fond en aplat (couleur de la famille) avec deux grands disques clairs qui respirent lentement.
- `Big` — Grand titre plein cadre (une idée par plan) ; fondu de sortie à `to`.
- `Note` — Pastille d'explication centrée (gros texte), qui sort en fondu à `to`.
- `BigNumber` — Carte de famille plein cadre : un chiffre géant qui claque, le nom de la famille dessous.
- `ToneBg` — Aplat d'une scène posé sur le blanc cassé (un ton transparent ne laisse jamais voir du noir).
- `Flash` — Flash plein écran (choc) qui retombe.
- `PointTag` — Étiquette reliée à un point par un trait pointillé (`dark` : trait clair, sur un aplat foncé).
- `Tick` — Coche rose qui se dessine (0 → 1).
- `RowCard` — Carte pleine largeur qui glisse à `at` : pastille (numéro ou picto), dessin optionnel (`children`), titre, sous-titre (à `subAt`), coche à `check`.
- `TopPill` — Pastille du haut de l'écran (y 54) : à gauche le chapitre en cours (pastille ronde + nom), à droite la série.

## `brain.tsx`
Briques « cerveau / AVC » réutilisables : cerveau de profil (artères où le sang circule, neurones qui scintillent, zone privée de sang où les neurones s'éteignent, caillot, hémorragie) et gros plan d'artère (globules qui circulent, caillot qui bouche, rupture de la paroi, thrombolyse qui dissout, thrombectomie qui retire).

- `BRAIN_ZONE` — zone irriguée par la branche du milieu (privée de sang si caillot)
- `BRAIN_CLOT`
- `BRAIN_BLEED`
- `BrainProps`
- `Brain`
- `ArteryZoomProps`
- `ArteryZoom`

## `breast.tsx`
Briques « cancer du sein » (vidéo n° 50). Mise en situation réaliste (demandé) : la salle de bain le matin (carrelage, fenêtre dépolie, étagère, plante, buée, lavabo au premier plan) et la maman, vue de face comme dans le miroir, enroulée dans sa serviette, qui lève le bras et palpe le haut de son sein, côté aisselle (là où naissent la plupart des cancers). Explications aux couleurs de la marque : pictos des signes (boule, peau qui se creuse / peau d'orange, mamelon qui rentre, boule sous le bras), de la palpation, de la mammographie, de l'échographie, des risques et des traitements ; rangée « une femme sur huit ».

- `BATH` — Vraies couleurs de la salle de bain et de la maman (mise en situation réaliste).
- `Bathroom` — La salle de bain le matin, plein cadre 1080 × 1920 (vraies couleurs) : carrelage, fenêtre dépolie et rayon de soleil, étagère (verre à dents, savon, plante), porte-serviette, buée qui monte.
- `MUM` — Points de la maman (repère 600 × 1000) : le haut du sein côté aisselle (là où elle palpe), le visage.
- `MumTowel` — La maman, vue de face comme dans le miroir (repère 600 × 1000, vraies couleurs), enroulée dans sa serviette.
- `LumpIcon` — Une boule dans le sein.
- `OrangeSkinIcon` — La peau qui se creuse ou prend l'aspect d'une peau d'orange (pores marqués).
- `NippleIcon` — Le mamelon qui rentre (ou qui coule).
- `ArmpitIcon` — Une boule sous le bras (aisselle) : buste de face, bras levé, point rose.
- `PalpationIcon` — La palpation : trois doigts qui tournent en petits cercles sur le sein.
- `MammoIcon` — La mammographie : l'appareil (colonne, deux plaques qui serrent doucement le sein).
- `EchoIcon` — L'échographie : la sonde et ses ondes.
- `WomenFamilyIcon` — Une proche touchée : deux femmes, l'une entourée.
- `WineSmokeIcon` — Un verre de vin + une cigarette : l'alcool et le tabac.
- `ScaleSofaIcon` — Le surpoids et le manque d'activité : un pèse-personne et un canapé.
- `ChemoIcon` — La chimiothérapie : une poche de perfusion qui goutte.
- `OneInEight` — « Une femme sur huit » : 8 silhouettes sur deux rangées de 4 qui arrivent une à une (`n` 0 → 8), la dernière devient rose quand `hit` 0 → 1.

## `breath.tsx`
Briques « respiration » réutilisables : rythme respiratoire qui change sans à-coup (phase intégrée), poumons qui respirent, particules d'air, thorax qui se soulève, tracé respiratoire qui défile.

- `BreathSegments` — Segments [frame de début, période d'un cycle en frames] → phase intégrée (nombre de cycles depuis 0).
- `breathPhase`
- `breathAt` — État de la respiration à une frame : souffle 0 → 1 (× amplitude), inspiration ou expiration, progression q.
- `cyclesSince` — Cycles complets entre `from` et la frame courante.
- `Air` — Particules d'air qui entrent (inspiration) ou sortent (expiration) par la trachée.
- `BreathingLungs` — Poumons qui respirent selon `segments` (+ air dans la trachée).
- `Chest` — Buste de patient vu de face : la cage thoracique se soulève et s'élargit à l'inspiration.
- `BreathTrace` — Tracé respiratoire qui défile : une ondulation par cycle, amplitude modulable (ample / superficielle).

## `burn.tsx`
« Comment soigner une petite brûlure ? » : casserole vue de dessus (bord en inox, fond, vapeur), eau du robinet qui coule sur le doigt (dans le repère d'un `BigFinger`), glaçon, beurre, tube de dentifrice, carte « 15 » de la règle des trois quinze, compresse posée sur la brûlure, épingle. Même rendu soigné que bandage.tsx. Couleurs de la marque.

- `HotPanG` — Casserole vue de dessus, dans le repère d'un `BigFinger` (centre (`x`, `y`), rayon `r`) : bord en inox épais, fond plus sombre, eau qui frémit et vapeur ; `hot` 0 → 1 le bord rougit légèrement, ondes de chaleur.
- `CooktopG` — Plaque de cuisson vitrocéramique vue de dessus, dans le repère d'un `BigFinger` : verre bleu nuit avec reflet, rebord, deux foyers (celui du dessous de la casserole, en (`x`, `y`), rougeoie si `on`), un foyer éteint, bandeau tactile.
- `WaterStreamG` — Eau du robinet qui coule sur la brûlure (repère d'un `BigFinger`) : bec de robinet en haut, filet, éclaboussures.
- `GauzeOnG` — Compresse (ou pansement gras) posée à plat sur la brûlure (repère d'un `BigFinger`) ; `greasy` : tulle gras.
- `PinG` — Épingle qui s'approche de la cloque (repère d'un `BigFinger`), `t` 0 → 1.
- `IceCube` — Glaçon (repère 200 × 200) : cube translucide bleu clair, reflets, petite goutte.
- `ButterPat` — Plaquette de beurre (repère 220 × 160) dans son papier.
- `ToothpasteTube` — Tube de dentifrice (repère 260 × 120) avec un petit ruban de pâte.
- `FifteenCard` — Carte « 15 » de la règle des trois quinze : gros 15 + unité, petite légende ; elle « claque » à `pop`.

## `burnstage.tsx`
Série « les degrés de brûlure » (1er, 2e superficiel / profond, 3e) : aspect de la brûlure vue de dessus sur une vraie peau (`BurnPatch`, couleurs réalistes : mise en situation, règle du propriétaire), bande de profondeur sur la coupe de peau (`DepthBand`), et trois mises en situation réalistes plein écran : la plage (`BeachTop`), les pâtes qu'on égoutte (`PastaPour`), le barbecue qu'on rallume à l'alcool (`Barbecue`).

- `BURN_COLORS`
- `BurnPatch` — Brûlure vue de dessus, dans le repère 1000 × 1000 d'une peau en gros plan (`SkinG real`), centrée en (500, 500).
- `DepthBand` — Bande de profondeur sur la coupe de peau (`SkinAt`, repère 900 × 500) : la zone touchée de `y0` à `y1` (repère de la coupe), en rose hachuré (`tone` pink) ou bleu nuit (`destroyed`, tissu détruit).
- `BeachTop` — La plage vue de dessus (plein écran 1080 × 1920) : sable, serviette rayée, ombre du parasol, quelqu'un allongé sur le ventre.
- `PastaPour` — On égoutte les pâtes, vu de côté (plein écran 1080 × 1920) : mur carrelé, plan de travail, évier en inox, passoire, casserole tenue par un avant-bras qui la penche (`tilt` 0 → 1), filet d'eau bouillante + vapeur ; `splash` 0 → 1 : des…
- `Barbecue` — Le barbecue au jardin, vu de côté (plein écran 1080 × 1920) : pelouse, haie, barbecue boule, braises ; une main verse une bouteille d'alcool (`pour` 0 → 1) ; `fire` 0 → 1 : une boule de feu jaillit vers le bras ; `back` 0 → 1 : le bras…
- `SkinClose` — Peau (couleur réelle) en très gros plan centrée en (cx, cy) sur W pixels, avec une brûlure `BurnPatch` en `children`.
- `skinClosePt` — Point du repère de `SkinClose` → écran.
- `CUT_Y` — Repère de la coupe : y des couches (voir `SKIN` de wound.tsx).
- `CutView` — Coupe de peau (couches étiquetées) avec la zone touchée par la brûlure : bande hachurée de `y0` à `y1` (`CUT_Y`), rose (touchée) ou bleu nuit (`destroyed`).
- `TapWater` — De l'eau qui coule sur la brûlure (plein écran 1080 × 1920, par-dessus `SkinClose`) : bec de robinet en inox en haut à droite et filet d'eau, ou pommeau de douche (`shower`) et pluie de gouttes ; éclaboussures et reflets frais au point…
- `CreamIcon` — Tube de crème hydratante.
- `GlassIcon` — Verre d'eau.
- `SunIcon` — Soleil (à éviter : on le barre dans la scène).
- `RingIcon` — Bague + bracelet.
- `BlisterIcon` — Cloque + épingle (on ne la perce pas : barrée dans la scène).
- `GauzeIcon` — Compresse stérile.
- `PalmIcon` — Moitié de la paume de la main (la taille repère).
- `ShirtIcon` — T-shirt (vêtements).
- `BlanketIcon` — Couverture de survie (on couvre la personne).
- `NoMark` — Grande croix rose qui barre un picto (centrée sur son parent), qui claque à `at`.

## `cardio.tsx`
Briques « cœur » réutilisables : calendrier des battements (rythme qui change sans à-coup), impulsion du dernier battement, tracé ECG qui défile (chaque battement = un QRS).

- `beatSchedule` — Battements à partir de segments [frame de début, période en frames | liste de périodes (irrégulier)].
- `lastBeat` — Dernier battement passé : son index et une impulsion 0 → 1 (pour faire « battre » un cœur).
- `EcgTrace` — Tracé ECG : la ligne défile vers la gauche, chaque battement dessine un complexe QRS.
- `BeatingHeart` — Cœur qui bat au rythme des battements, avec une secousse quand il « s'emballe » (`shake` 0 → 1).
- `HeartSfx` — Battements sonores (très bas) à partir de la frame `from`.
- `PulseWave` — Onde de pouls qui défile (montée raide, descente douce) ; `amp` = force, `period` = vitesse.

## `chest.tsx`
Le thorax « couche par couche » (demandé : une image simple par étape, comme si on enlevait un calque à chaque fois). Tout est dessiné dans le repère du `Patient` (400 × 560) : chaque couche se pose exactement sur lui, à la même taille. 1. le patient (habillé : c'est le `Patient` lui-même) 2. `RibsLayer`      la cage thoracique (côtes, sternum, clavicules), les poumons devinés derrière 3. `LungsOutLayer`  les poumons vus de l'extérieur (lobes, plèvre brillante, trachée, cœur, diaphragme) 4. `LungsInLayer`   à l'intérieur : la trachée, les bronches, les bronchioles et les grappes d'alvéoles 5. `AlveoliZoom` (lungs.tsx)  au bout d'une bronchiole : les alvéoles 6. `AlveolusExchange`         une alvéole et son vaisseau : l'O₂ passe dans le sang, le CO₂ ressort `ChestPeel` empile 2 → 4 sur le patient : `peel` 0 → 3, chaque unité enlève une couche (la ligne de la « radio » descend et découvre la couche du dessous). `ChestStep` montre une étape seule, cadrée sur le thorax (planches). BPCO : `copd` sur chaque couche (poumons distendus, plus sombres, bulles à la surface ; bronches enflammées + mucus).

- `CHEST_BOX` — Cadrage du thorax (planches, gros plans).
- `RibsLayer`
- `LungsOutLayer`
- `LungsInLayer`
- `AlveolusExchange` — Une alvéole (grand sac d'air) collée à un vaisseau sanguin (viewBox 400 × 400) : l'O₂ (bleu) passe de l'air au sang et s'accroche aux globules rouges, le CO₂ (bleu nuit) fait le chemin inverse.
- `ChestPeel` — Les couches du thorax posées sur le `Patient` (même `size`, même position) : `peel` 0 → 3 enlève une couche par unité (0 : rien, le patient habillé ; 1 : la cage thoracique ; 2 : les poumons ; 3 : l'intérieur).
- `ChestStep` — Une étape seule (planches, gros plans) : 1 patient, 2 côtes, 3 poumons, 4 intérieur ; cadrée sur le thorax.

## `colorectal.tsx`
Briques « cancer colorectal » (vidéo n° 52). Mise en situation réaliste (demandé) : la cuisine le matin (carrelage, fenêtre, placards, calendrier mural dont l'année change), le plan de travail en bois avec son tiroir qui s'ouvre et garde les lettres, l'enveloppe du dépistage. Explications aux couleurs de la marque : pictos (kit de dépistage, viande rouge et charcuterie, transit qui change, mal au ventre), polype.

- `KITCHEN` — Vraies couleurs de la cuisine (mise en situation réaliste).
- `KIT` — Repères de la cuisine (pixels, cadre 1080 × 1920).
- `Envelope` — Enveloppe (repère 260 × 170, vraies couleurs) : `open` 0 → 1 soulève le rabat.
- `Kitchen` — La cuisine, plein cadre 1080 × 1920 (vraies couleurs) : mur, crédence carrelée, fenêtre, placards hauts, calendrier mural (`year`, `flip` 0 → 1 : la page s'envole), puis `children` (le père, derrière le plan de travail), et devant : le…
- `KitIcon` — Le kit de dépistage à faire chez soi : le tube et sa tige, l'enveloppe retour.
- `MeatIcon` — La viande rouge et la charcuterie : un steak, un saucisson.
- `TransitIcon` — Le transit qui change : deux flèches qui partent dans des sens opposés.
- `BellyIcon` — Mal au ventre : le ventre et des éclairs de douleur.
- `Polyp` — Polype (repère du dessin où il est posé) : petite boule rose sur un pied, qui pousse avec `grow` 0 → 1.
- `Glow` — Halo autour d'un objet qu'on veut montrer (repère libre).

## `copd.tsx`
Briques « BPCO » réutilisables : gros plan d'une bronche (paroi qui s'enflamme, mucus, passage qui rétrécit, alvéoles au bout qui se détruisent = emphysème, air qui entre puis reste piégé, bronchodilatateur qui la rouvre), spiromètre (on souffle dans un tube : courbe du volume soufflé, repère à 1 seconde, seuil de 70 %) et inhalateur. L'arbre bronchique vu à travers le thorax est dans le `Patient` (`bronchi`, `narrow`, `trapped`, `cannula`).

- `Bronchus` — Gros plan d'une bronche, vue en long (viewBox 900 × 460, largeur `width`), alvéoles au bout à droite.
- `exhaled` — Volume soufflé (fraction de tout l'air soufflé) au temps s (secondes), sain ou BPCO (0 → 1).
- `Spirometer` — Spiromètre (viewBox 560 × 400, largeur `width`) : boîtier, écran avec la courbe du volume soufflé en 6 secondes.
- `Inhaler` — Inhalateur (aérosol doseur, viewBox 220 × 260, largeur `width`) : `press` 0 → 1 enfonce la cartouche, `puff` 0 → 1 fait sortir la bouffée de médicament par l'embout (à droite).

## `devices.tsx`
Petits appareils réutilisables : téléphone qui compose un numéro (le 15), horloge murale (heure du début des signes), écran d'imagerie (scanner / IRM) qui balaie une image.

- `Phone` — Téléphone : `digits` s'affiche au fur et à mesure, `press` enfonce le bouton d'appel, `ring` fait vibrer.
- `WallClock` — Horloge murale à l'heure `h`:`m` (les aiguilles tournent si `spin` > 0).
- `ScanMonitor` — Écran d'imagerie : cadre, étiquette (« IRM »), image (`children`) balayée par une ligne lumineuse.

## `diabetes.tsx`
Diabète : vaisseau rempli de sucres (`BloodBand`), cellule à porte cadenassée qui a faim ou qui mange (`GCell`), clé « INSULINE » qui tourne, coince ou manque (`InsulinKey`), pancréas qui fabrique des clés… ou plus du tout (`Pancreas`), stylo à insuline (`InsulinPen`), sites d'injection sur le ventre (`InjectionSites`), globule rouge « sucré » (hémoglobine glyquée, `GlycatedCell`), assiette équilibrée (`Plate`), reins (`KidneysIcon`), carte « ▶ vidéo glycémie » (`VideoLink`). Couleurs de la marque uniquement.

- `BloodBand` — Vaisseau horizontal (largeur × hauteur) : plasma rose, globules, morceaux de sucre qui défilent (`sugar` 0 → 1 = de quelques-uns à plein) ; `piles` : sucres qui attendent, entassés contre la paroi du bas (x = centre du tas).
- `GCell` — Cellule (240 × 240) avec une porte en haut : `door` 0 → 1 (fermée → ouverte), `lock` (cadenas), `energy` 0 → 1 (jauge intérieure : rose et clignotante quand elle est vide), `hungry` (visage triste), `fed` 0 → 1 (un sucre entre, elle…
- `InsulinKey` — Clé (220 × 90) : `turn` 0 → 1 (elle tourne dans la serrure), `jam` 0 → 1 (elle coince : tremble, croix), `ghost` : seulement le contour en pointillés (la clé qui manque), `label` : « INSULINE » sur l'anneau.
- `Pancreas` — Pancréas (300 × 150) avec ses îlots : `make` 0 → 1 = des petites clés en sortent ; `dead` 0 → 1 = il s'éteint (type 1 : plus de clés, îlots barrés).
- `InsulinPen` — Stylo à insuline (440 × 110) : capuchon retiré, aiguille, molette de dose ; `press` 0 → 1 = on appuie.
- `InjectionSites` — Ventre vu de face (360 × 300) avec les sites d'injection : `done` = nombre de sites déjà utilisés (petits points), `active` = le site du jour (rose, entouré).
- `GlycatedCell` — Globule rouge (180 × 140) qui se couvre de sucres (`coat` 0 → 1) : l'hémoglobine « glyquée ».
- `Plate` — Assiette équilibrée (vue de dessus, 220 × 220) : légumes ½, féculents ¼, protéines ¼.
- `KidneysIcon` — Deux reins (icône 100 × 100).
- `BrainIcon` — Cerveau (icône 100 × 100).
- `VideoLink` — Carte « ▶ vidéo » (renvoi vers une autre vidéo de la marque), qui pop à `at`.
- `DIABETE_PARTS`
- `Defender` — Une « défense » du corps (globule blanc, 100 × 100) : ronde, noyau en lobes, sourcils froncés ; `angry` 0 → 1.
- `MomToBe` — Future maman de profil (320 × 560, tournée vers la droite) : robe bleu clair, chignon, main sur le ventre.
- `WeeksBar` — Frise de la grossesse (largeur × 150) : semaines 0 → 40 SA, fenêtre 24 – 28 SA en rose ; `fill` 0 → 1 = le curseur avance ; `win` 0 → 1 = la fenêtre s'allume.
- `SweetDrink` — Verre de boisson sucrée (200 × 260) : liquide bleu clair, paille, sucres qui fondent (`melt` 0 → 1), `level` 1 → 0 = on le boit.

## `embolism.tsx`
Briques « embolie pulmonaire » réutilisables : corps entier (le `Patient` + des jambes), veine profonde de la jambe, caillot qui remonte (veine → cœur droit → artère pulmonaire) et se coince dans le poumon (zone privée de sang), mollet gonflé, bas de compression ; position demi-assise ; scanner des poumons.

- `BODY` — Espace du corps entier : 400 × 940 (le `Patient` occupe 400 × 560 en haut, les jambes dessous).
- `CLOT_T` — repères du trajet : mollet, cœur (ventricule droit), coincé
- `clotAt` — position du caillot (espace du corps) à la part t du trajet
- `FullBodyProps`
- `FullBody` — Corps entier vu de face : jambes (short, mollets, chaussures) sous le `Patient`, puis veine, artères pulmonaires et caillot.
- `SemiSitting` — Position demi-assise (vue de côté, viewBox 420 × 260) : le dossier du lit se relève à 45° (`raise` 0 → 1) ; patient allongé puis demi-assis, « 45° » affiché quand c'est fait.
- `ChestScan` — Scanner des poumons (à mettre dans un `ScanMonitor`) : poumons, artères pulmonaires, caillot qui bouche une branche.

## `episode.tsx`
Kit « une vidéo par constante » : mise en page, titres, pastilles, chronomètre, fiche récap, carte logo, progression, composition complète (transitions, voix, mascotte, bruitages) et places de la mascotte. Une nouvelle vidéo n'écrit que ses scènes + son jeu de mascotte.

- `Pill` — Pastille « mot = explication » (TA = PA, mmHg…).
- `Lead` — Petit texte capitales qui annonce une liste (« parfois : »).
- `CamKey` — Clé de caméra : à la frame `at`, elle glisse en `dur` frames (14 par défaut) vers le point (x, y) du contenu, au zoom `s` (1 = plan large).
- `camAt` — État de la caméra à une frame : zoom, point visé (jamais de vide au bord) et `view(x, y)` = position à l'écran d'un point du contenu.
- `camClamp` — Cadrage (zoom s ≥ 1, point visé x, y) ramené dans le contenu : jamais de vide au bord.
- `CamFollow` — Caméra pilotée frame par frame (ex. elle suit un caillot qui remonte) : (frame) → {s, x, y}.
- `ZoomCam` — Fenêtre (w × h) dont le contenu est filmé par la caméra `keys` (clés, ou fonction qui suit un objet) ; à poser dans un `Stage`, les pastilles par-dessus restent fixes.
- `StagePill` — Pastille posée dans le socle (bas gauche par défaut), visible de `from` à `to`.
- `LAY`
- `SLAM_Y` — centre vertical du socle : là où les termes « claquent »
- `termSlot` — i-ème place (pleine largeur) d'un terme rangé sous le socle
- `Head` — Sur-titre + titre (mot à mot, `*mot*` = mot clé).
- `Unit`
- `Tag` — Étiquette courte (« poignet », « index »…).
- `BigNum` — Gros chiffre qui s'écrase (normes : « 60 », « 100 »…).
- `CauseChip` — Pastille d'une cause (icône + libellé) qui « claque » sur son mot.
- `Stopwatch` — Chronomètre d'une minute : l'anneau se remplit, le compteur roule au centre.
- `RecapRow` — Une ligne de la fiche récap : elle s'allume sur son mot, se coche quand la suivante arrive.
- `RecapLine`
- `RecapScene` — Scène récap complète : titre, lignes (≤ 6) au mot près, confettis (+ tampon facultatif) sur `done`.
- `EndCard` — Carte de fin : logo principal qui rebondit + éclats.
- `EpisodeTransition` — `sfx` absent = transition silencieuse.
- `SAFE_SCALE` — Marge de sécurité (demandé : « une fois postée, des textes passent sous les boutons de l'appli ») : toute l'image est réduite à 86 % et centrée, sur le fond `bg` ; les titres, la mascotte et les chiffres restent hors des zones de l'appli.
- `Episode`
- `SPOT`
- `runAcross` — Sortie à gauche puis traversée en courant pendant le rideau `runWipe` qui ouvre la scène `start`.

## `firstaid.tsx`
Trousse de secours de la maison : la trousse (couvercle qui s'ouvre, cases qui se remplissent, vide avec un papillon de nuit et de la poussière), les objets à mettre dedans (`KitItem`), la cuisine de l'accroche (planche, tomate) et la carte des numéros d'urgence. Couleurs de la marque uniquement.

- `KitKind`
- `KitItem` — Un objet de la trousse, centré dans un carré de `size` px.
- `EmergencyCard` — Carte des numéros d'urgence.
- `KIT_SLOTS` — Les cases de la trousse (5 × 3), dans le repère de `FirstAidKit` (900 × 640).
- `FirstAidKit` — Trousse de secours (repère 900 × 640) : boîte rose à croix blanche ; `open` 0 → 1 le couvercle se lève (on voit l'intérieur) ; `items` posés dans les cases ; `empty` : vide (poussière, papillon de nuit qui s'envole) ; `shake`.
- `Padlock` — Cadenas (hors de portée), repère 200 × 200.
- `CUT_TIP` — Point de l'entaille sur l'index une fois la main reculée (`jerk` 0,5), repère 1000 × 1000 de `CuttingCloseUp`.
- `CuttingCloseUp` — Gros plan « comme si c'était tes mains » (repère 1000 × 1000, vue de haut en perspective) : plan de travail, planche en bois, tomate qui se coupe en tranches (`slices` 0 → 3 : la lame descend, la tranche tombe à plat), main gauche en…

## `forest.tsx`
Balade en forêt, vue de côté, plein écran (repère 1080 × 1920) : ciel clair, rangée d'arbres lointains, grands arbres au premier plan (troncs en vrai bois brun, feuillage vert : exceptions à la palette demandées par le propriétaire pour « une forêt réaliste », comme la planche de l'écharde), buissons, herbe, sentier, un arbre dont le feuillage couvre le point `branch` (la tique tombe de ses feuilles). `drift` fait glisser le décor (parallaxe).

- `ForestBg` — Forêt plein écran.

## `glyco.tsx`
Briques « glycémie » réutilisables : normes adulte (zones), doigt + autopiqueur + goutte, lecteur de glycémie (bandelette, valeur en g/l), sucres qui pleuvent, morceaux de sucre qui circulent dans l'artère, cellule qui « brûle » le glucose (carburant).

- `GLY_ZONES` — Normes adulte à jeun (liste fournie) : hypoglycémie < 0,70 · normoglycémie 0,70 – 1,10 · hyperglycémie > 1,10 g/l.
- `Finger` — Doigt stylisé (vu de profil) : une goutte de sang perle au bout.
- `Glucometer` — Lecteur de glycémie : bandelette à gauche, écran avec la valeur en g/l.
- `SugarRain` — Morceaux de sucre qui pleuvent (hyperglycémie).
- `Lancet` — Autopiqueur vu de face, pointe vers le haut : `press` 0 → 1 le pousse contre le doigt (déclic).
- `SugarCube` — Morceau de sucre (carré blanc, reflet).
- `SugarFlow` — Morceaux de sucre qui circulent dans la lumière de l'artère (`Artery`, 300 px de haut).
- `Cell` — Cellule (membrane bleue, noyau rose) : `energy` 0 → 1 fait briller un éclair (le glucose = carburant).

## `hands.tsx`
Hygiène des mains : microbes (petits, ronds, amusants mais sérieux), essaims qui apparaissent / s'en vont, étincelles de mains propres, loupe, environnement du patient (lit, table, pompe), gouttes de liquides biologiques, robinet + savon, suivi des 5 indications (2 « avant » en bleu, 3 « après » en rose). Couleurs de la marque uniquement.

- `rnd` — Pseudo-aléatoire stable (graine → 0..1).
- `Microbe` — Un microbe : corps rond, cils, deux yeux.
- `Swarm` — Essaim de microbes dans un rectangle (w × h) : `appear` 0 → 1 les fait arriver un par un, `gone` 0 → 1 les fait disparaître (rétrécissent, s'effacent).
- `Sparkles` — Étincelles « propre » (étoiles à 4 branches) qui éclatent à `at` autour de (x, y).
- `Loupe` — Loupe : verre rond (le contenu `children` est vu à travers, déjà grossi par l'appelant) + manche.
- `Drop` — Goutte (liquide biologique) : `tone` rose = sang, bleu clair = urines, blanc cassé = salive.
- `Bed` — Lit d'hôpital vu de côté (420 × 240) ; `rail` : barrière mise en avant.
- `BedTable` — Table de chevet (160 × 200) avec un verre.
- `IvPump` — Pompe à perfusion sur son pied (160 × 300).
- `Faucet` — Robinet + savon (300 × 220) : l'eau coule si `flow` > 0, mousse si `soap` > 0.
- `StepTracker` — Suivi des 5 indications : 1 – 2 « avant » (bleu), 3 – 5 « après » (rose) ; `current` grossit, les précédentes sont cochées.

## `heartfail.tsx`
Insuffisance cardiaque : pèse-personne (écran qui roule), lit où le patient est calé par 0 → 3 oreillers (orthopnée), chevilles qui gonflent + signe du godet (le doigt laisse un creux), salière, pile du cœur fatigué, personnage assis jambes pendantes (OAP). Couleurs de la marque uniquement.

- `BathScale` — Pèse-personne vu de face (360 × 300) ; `value` en kg (une décimale), `delta` : affiche « + » devant, `alert` : écran rose.
- `PropUp` — Lit vu de côté, patient calé par `pillows` (0 → 3, continu) : plus il y a d'oreillers, plus il est assis.
- `Ankles` — Deux bas de jambes vus de face (440 × 360) : `swell` gonfle les chevilles ; `press` : un pouce appuie sur la cheville gauche ; `dent` : le creux qu'il laisse (signe du godet), qui se remplit lentement.
- `SaltShaker` — Salière « SEL » (140 × 220) ; `shake` 0 → 1 : grains qui tombent.
- `Battery` — Pile « énergie du cœur » (110 × 60) : `level` 0 → 1 ; rose quand elle est presque vide.
- `SitLegsDown` — Personnage assis au bord du lit, jambes pendantes (220 × 260) : position de l'OAP.
- `Foam` — Mousse rosée qui sort de la bouche (bulles), à poser sur la bouche du `Patient` (repère 400 × 560).

## `icons.tsx`
Petites icônes « ligne » (100 × 100, trait bleu nuit) pour les pastilles de causes / situations.

- `RunIcon` — effort : silhouette qui court
- `FeverIcon` — fièvre : thermomètre
- `StressIcon` — stress : éclair
- `PainIcon` — douleur : étincelle « aïe »
- `MedalIcon` — sportif : médaille
- `MoonIcon` — sommeil : lune
- `PillIcon` — médicament : gélule
- `AnxietyIcon` — anxiété : visage inquiet
- `EyeIcon` — œil (observer discrètement)
- `SweatIcon` — sueurs : gouttes
- `FlushIcon` — visage rouge (joues roses)
- `PaleIcon` — visage pâle (peau froide)
- `ShiverIcon` — frissons / grelotte : flocon
- `HeadacheIcon` — maux de tête : tête + éclairs aux tempes
- `EarIcon` — bourdonnements d'oreilles : oreille + ondes
- `DizzyIcon` — vertiges / tête qui tourne : spirale
- `FaintIcon` — malaise : visage, yeux fermés, gouttes
- `ThirstIcon` — soif : verre d'eau
- `UrineIcon` — urines abondantes : goutte + flèches
- `TiredIcon` — fatigue : pile presque vide
- `TremorIcon` — tremblements : main + traits qui vibrent
- `HungerIcon` — faim : assiette + couverts
- `HypertensionIcon` — hypertension : manomètre aiguille dans le rouge
- `CigaretteIcon` — tabac : cigarette qui fume
- `DiabetesIcon` — diabète : goutte + morceau de sucre
- `CholesterolIcon` — cholestérol : artère avec une plaque qui la rétrécit
- `ArrhythmiaIcon` — troubles du rythme : tracé irrégulier
- `CyanosisIcon` — cyanose : lèvres bleutées
- `BedIcon` — alité : lit
- `PlaneIcon` — en avion
- `CastIcon` — plâtré : jambe dans un plâtre
- `ScalpelIcon` — opération : bistouri
- `RibbonIcon` — cancer : ruban
- `LegIcon` — mollet gonflé
- `DustIcon` — travail : usine qui rejette des poussières
- `SmogIcon` — pollution : nuage gris de fumées au-dessus de la ville
- `CoughIcon` — toux : bouche ouverte et traits de toux
- `SputumIcon` — crachats (expectorations)
- `SunriseIcon` — le matin : soleil qui se lève
- `SyringeIcon` — vaccin : seringue

## `injury.tsx`
Série courte « Les plaies » (30 – 40 s par vidéo, une situation vécue en accroche) : objets et corps du quotidien. Vélo qui chute (`Bike`, `Stone`), genou de face qui se râpe (`Knee`), jauges qui se remplissent (`Meter`), tendon / nerf / vaisseau posés dans la coupe de peau de wound.tsx (`DeepBits`, repère SKIN 900 × 500), règle de profondeur (`DepthRuler`), pastille de jours (`DayChip`). Couleurs de la marque uniquement.

- `Bike` — Repère 520 × 330 : vélo de profil (avance vers la droite) ; `spin` en degrés fait tourner les rayons.
- `Stone` — Caillou (repère 140 × 90).
- `Knee` — Repère 400 × 560 : jambe de face (short en haut), rotule au centre.
- `Meter` — Jauge horizontale (largeur 900) : étiquette à gauche, barre qui se remplit (`value` 0 → 1), mot à droite.
- `DeepBits` — Calque sur `SkinBlock` (même repère 900 × 500) : vaisseau (dans le derme profond), nerf (hypoderme), tendon (muscle).
- `DepthRuler` — Règle verticale graduée (hauteur h) avec une flèche qui descend jusqu'à `k` (0 → 1).
- `DayChip` — Pastille ronde « J + n » (calendrier) qui saute à chaque changement.
- `WoundTop` — Repère 700 × 420 : un carré de peau vu de dessus, avec une plaie franche (`clean` : fente droite, bords nets) ou contuse (`ragged` : bords déchiquetés).
- `NailBoard` — Repère 520 × 220 : planche de bois avec un clou qui dépasse, pointe en l'air (pointe à x 260, y 30).
- `Mosquito` — Moustique (repère 200 × 160), ailes qui battent.
- `VaxBook` — Carnet de vaccination (repère 260 × 200) avec une ligne cochée à `check` (0 → 1).
- `Stetho` — Stéthoscope (consulter un médecin), repère 220 × 220.
- `Cat` — Tête de chat (repère 320 × 300) : `open` 0 → 1 la gueule s'ouvre (crocs), `angry` : yeux plissés, oreilles en arrière.
- `Dog` — Tête de chien (repère 320 × 300), oreilles tombantes, langue.
- `BittenHand` — Dos de la main (repère 300 × 400, doigts en haut).
- `WeeksBar` — Frise 0 → `max` semaines (largeur 960) : zone colorée [`zone`], curseur à `pos` semaines (rond + étiquette), cadenas sur le curseur quand `lock` > 0 (la cicatrisation bloque).
- `AirMattress` — Matelas à air (repère 360 × 160) : les boudins se gonflent l'un après l'autre (pression alternée).
- `TurnArrows` — Deux flèches qui tournent (changer de position), repère 200 × 200.
- `FootTop` — Pied droit vu de dessus (`view` 'top') ou de dessous (`view` 'sole'), repère 260 × 400, orteils en haut.
- `Boy` — Garçon (vue de profil, vers la droite) dans le repère du vélo `Bike` (520 × 330, sol à y 326).
- `walkerArm` — Bras du côté visible du `Walker` en marche (épaule, coude, main), repère 300 × 600.
- `walkerLegs`
- `Walker` — Adulte de profil (vers la droite), repère 300 × 600 (pieds au sol à y ≈ 590).

## `kidney.tsx`
Briques « cancer du rein » (vidéo n° 56). Mise en situation réaliste (vraies couleurs) : l'écran d'échographie (image en éventail, grains gris, le rein avec sa capsule claire, la masse qui apparaît sur le pôle supérieur, la mesure). Pictos aux couleurs de la marque : dialyse, vivre avec un seul rein, froid / chaleur (destruction des petites tumeurs).

- `EchoScreen` — L'échographe (repère 1080 × 1920, vraies couleurs) : mur de la salle, écran noir avec l'image en éventail, le rein en coupe, `mass` 0 → 1 la boule qui apparaît sur le pôle supérieur, `measure` 0 → 1 la mesure (pointillés + « 3,2 cm »),…
- `DialysisIcon` — La dialyse : le rein et la machine (tuyaux).
- `OneKidneyIcon` — On vit très bien avec un seul rein : un rein + une coche.
- `ColdHeatIcon` — Détruire une petite tumeur par le froid ou la chaleur : un flocon et une flamme.
- `FlankLumpIcon` — Une boule qu'on sent dans le ventre (le flanc) : silhouette et main.

## `kids.tsx`
Constantes de l'enfant : bébé assis de face (`Baby` : respiration avec le ventre, signes de lutte, nez bouché, tremblements, hypotonie, bonnet, stéthoscope, capteur au pied, fièvre), plante du pied avec les zones de la piqûre au talon (`BabyFoot`), couche et balance (`Diaper`, `KitchenScale`), brassards de trois tailles (`Cuff`), courbes « le cœur accélère d'abord, la tension baisse en dernier » (`CompChart`), thermomètre électronique (`ThermoStick`), biberon (`Bottle`), courbe de pouls du saturomètre (`Pleth`), moniteur (`KidMonitor`), cartes des 3 âges (`AgeTable`). Couleurs de la marque uniquement.

- `BabyProps` — Peau (blanc cassé + voile rose), comme le `Patient`. */ const Skin: React.FC<{children: (fill: string, o: number) => React.ReactNode}> = ({children}) => ( <> {children(LPI.paper, 1)} {children(LPI.pink, 0.3)} </> ); /* ───────────── le…
- `Baby` — Bébé assis de face (400 × 440) : grosse tête, mèche, grenouillère bleu clair, ventre qui se soulève.
- `BabyFoot` — Plante du pied d'un nouveau-né (260 × 420, orteils en haut, talon en bas) : `zones` 0 → 1 = les deux côtés du talon s'allument (là où on pique), le milieu est barré ; `prick` 0 → 1 = la lancette pique sur le côté ; `drop` 0 → 1 = une…
- `Diaper` — Couche de face (240 × 180) : `wet` 0 → 1 = la tache d'urine (bleu clair) s'étend.
- `KitchenScale` — Balance de cuisine (360 × 200) avec écran (grammes) ; `children` = ce qui est posé sur le plateau.
- `Cuff` — Brassard à tension (largeur variable) : poche bleu clair, tuyau, étiquette.
- `CompChart` — Courbes dans le temps (600 × 320) : FC (rose) qui monte dès le début, PA (bleu) qui tient puis chute à la fin.
- `ThermoStick` — Thermomètre électronique flexible (320 × 90) : écran (valeur), embout souple.
- `Bottle` — Biberon (90 × 200).
- `Pleth` — Courbe de pouls du saturomètre (largeur × 120) : régulière, ou brouillée (`noise` 0 → 1 : il bouge, il pleure).
- `KidMonitor` — Moniteur (420 × 300) : FR et FC du bébé, chiffres roses qui clignotent (`alarm`) puis bleus (`ok`).
- `AGES` — Moniteur (420 × 300) : FR et FC du bébé, chiffres roses qui clignotent (`alarm`) puis bleus (`ok`). */ export const KidMonitor: React.FC<{fr: number; fc: number; showFc?: number; alarm?: number; ok?: number; width?: number}> = ({fr, fc,…
- `AgePortrait` — Le portrait de chaque âge : bébé, enfant (`Kid`), ado (`Patient`).
- `AgeTable` — Trois cartes côte à côte (bébé · enfant · ado) : le portrait en haut, l'âge, puis la valeur qui claque au mot (`values[i]`, `at[i]`) ; `unit` sous la rangée ; `same` = une seule valeur pour les trois (elle s'étend sur toute la largeur :…

## `kit.tsx`
La Petite IDE — kit « réseaux sociaux » : stickers, tampons, puces cochées, rubans, progression par étapes. Briques réutilisables pour les vidéos « liste » (ex. 14 besoins). Toujours dans la palette ; un seul ressort de référence (POP) pour tout le kit.

- `POP` — Ressort « pop » de la charte : dépassement ≈ 12 %.
- `usePop`
- `Sticker` — Sticker : contenu posé avec un liseré blanc épais et une ombre, qui « claque » en tournant.
- `Stamp` — Tampon : texte en capitales dans un cadre, qui s'écrase (gros → taille finale) avec un petit flash.
- `CheckChip` — Puce cochée : la coche se dessine, le libellé glisse.
- `Strike` — Trait rose qui barre un élément (dessiné de gauche à droite).
- `Tape` — Ruban « scène de crime » qui traverse l'écran en diagonale.
- `GroupProgress` — Progression par étapes : un segment par élément, groupes séparés, élément courant allongé.
- `TypingBubble` — Bulle de commentaire : « … » qui s'agite puis le texte s'écrit.

## `labart.tsx`
Petites illustrations de la série courte du tube jaune (n° 79 et suivantes) : fer (molécule Fe, garde-manger, camion de transferrine), foie (cellules qui lâchent leurs enzymes, canal de la bile bouché par un calcul, os), cholestérol (artère en coupe avec plaque), enzymes (cellule qui éclate). Palette de la marque ; le sang et les cellules restent en rose.

- `FeBall` — Bille de fer « Fe ».
- `Pantry` — Garde-manger (les réserves de fer) : étagères remplies de billes Fe ; `fill` 0 → 1.
- `IronTruck` — Camion de transferrine qui roule ; `load` 0 → 1 = billes Fe dans la benne.
- `LiverCells` — Cellules du foie en nid d'abeille ; `hurt` 0 → 1 : elles se fissurent et lâchent leurs enzymes (points) dans le sang.
- `BileDuct` — Canal de la bile (vert) ; `block` 0 → 1 : un calcul le bouche, la bile s'arrête et s'accumule.
- `BoneIcon` — Os long (icône).
- `Artery` — Artère en coupe ; `plaque` 0 → 1 : le cholestérol se dépose et rétrécit le passage ; `clean` 0 → 1 : la plaque fond.
- `BurstCell` — Cellule ronde qui éclate (`burst` 0 → 1) et lâche des enzymes (points bleu clair).

## `labshort.tsx`
Gabarit des vidéos courtes « une analyse de labo » (série courte du tube jaune, n° 79 et suivantes, directives Instagram) : une accroche (titre + tube + illustration + pastilles dès l'image 0), des scènes « notion » toutes construites pareil (titre, explication courte, illustration, carte NORMES, ce qui fait monter / descendre, note) et une fin (lignes cochées + carte « prochaine vidéo »). Chaque élément apparaît au mot (`at`), comme dans les vidéos faites à la main.

- `IconDot` — Rond d'icône + légende.
- `WordPill` — Grande pastille de mot (le nom de l'analyse), sans cercle trop petit pour un mot long.
- `LabSeries`
- `SwayTube` — Tube de la série qui se balance doucement.
- `LabHook` — Tube de la série qui se balance doucement. */ export const SwayTube: React.FC<{cap: string; size?: number; gel?: boolean}> = ({cap, size = 110, gel = true}) => ( <Live render={(f) => <div style={{transform: `rotate(${Math.sin(f / 9) *…
- `LabItem` — remplace le tube de gauche (ex. un flacon d'hémoculture) */ lead?: React.ReactNode; }> = ({series, title, art, chips, notes = [], punches = [], shakes = [], extra, tone = LPI.sky, titleSize = 100, lead}) => ( <AbsoluteFill> <ShortBg…
- `LabNotion` — Une notion : titre (`titleAt`), pastille d'explication, illustration au centre (`art`), carte NORMES, rangée de pastilles (`chips`), note en bas.
- `LabFin` — Une notion : titre (`titleAt`), pastille d'explication, illustration au centre (`art`), carte NORMES, rangée de pastilles (`chips`), note en bas.
- `NextTitle` — Le texte « prochaine vidéo » avec un mot en rose.

## `learn.tsx`
Briques pédagogiques La Petite IDE : numéro de partie, carte « terme technique », signes.

- `SignKind`
- `Sign`

## `liver.tsx`
Briques « cancer du foie » (vidéo n° 57). Mise en situation réaliste (vraies couleurs) : le soir, la fenêtre de nuit, la bouteille et le verre de vin rouge qui se remplit. Explications aux couleurs de la marque : pictos (virus des hépatites, foie gras, ventre qui gonfle, douleur sous les côtes à droite, le foie qui repousse, la greffe, la chaleur, couper l'arrivée de sang, vaccin, dépistage), nodules de la cirrhose.

- `WINE` — Vraies couleurs du vin et du verre.
- `WineGlassG` — Verre à pied (repère libre, pied posé en (0, 0), hauteur ≈ 260 × `s`) : `fill` 0 → 1 le vin dans le verre.
- `WineBottleG` — Bouteille de vin rouge (repère libre, posée en (0, 0), hauteur ≈ 420 × `s`) ; `tilt` en degrés (on se sert).
- `NightWindow` — La fenêtre de la cuisine la nuit (même place que dans `Kitchen` : x 40, y 300, 300 × 380) : ciel de nuit, lune.
- `Cirrhosis` — Les nodules de la cirrhose posés sur un foie (repère libre) : petites bosses claires cernées, cicatrices ; `k` 0 → 1 (nombre de nodules qui apparaissent), placés dans le polygone `poly`.
- `LiverShape` — Un foie (repère 100 × 100), centré en (x, 50).
- `VirusIcon` — Les virus des hépatites B et C.
- `FattyLiverIcon` — Le gras qui s'accumule dans le foie : le foie avec des gouttes de graisse.
- `SwollenBellyIcon` — Un ventre qui gonfle (ascite).
- `RibPainIcon` — Une douleur à droite, sous les côtes (là où est le foie).
- `RegrowIcon` — Le foie qui repousse : un foie et une flèche qui tourne.
- `TransplantIcon` — La greffe : un nouveau foie dans une glacière de transport.
- `HeatIcon` — Détruire la tumeur par la chaleur : une aiguille et une flamme.
- `BloodCutIcon` — Couper l'arrivée de sang à la tumeur : un vaisseau bouché devant une tumeur.
- `VaccineIcon` — Le vaccin contre l'hépatite B.
- `ScreenCIcon` — Le dépistage de l'hépatite C : une goutte de sang et une coche.
- `LessAlcoholIcon` — Moins d'alcool : un verre et un signe moins.
- `BiopsyIcon` — La biopsie : une fine aiguille qui entre dans le foie.

## `lungcancer.tsx`
Briques « cancer du poumon » (vidéo n° 51). Mise en situation réaliste (demandé) : le balcon le soir (ciel du crépuscule, immeubles aux fenêtres allumées, rambarde en métal, plante, cendrier) et le père, vu de face, qui fume, tousse dans son mouchoir et découvre un peu de sang. Explications aux couleurs de la marque : pictos (perte de poids, radon, travail / amiante, immunothérapie, thérapie ciblée, tabagisme passif, cigarette barrée), fibroscope.

- `DUSK` — Vraies couleurs du balcon le soir et du père (mise en situation réaliste).
- `Balcony` — Le balcon au crépuscule, plein cadre 1080 × 1920 (vraies couleurs) : ciel, immeubles et fenêtres allumées, `children` (le père) puis, au premier plan, la rambarde (main courante à `rail`), une plante et le cendrier.
- `DAD` — Points du père (repère 600 × 1000) : la bouche, le mouchoir tenu devant la poitrine.
- `DadBalcony` — Le père, vu de face (repère 600 × 1000, vraies couleurs), cheveux gris, barbe de quelques jours, pull.
- `WeightLossIcon` — La perte de poids : une balance, la flèche qui descend.
- `RadonIcon` — Le radon : une maison, le gaz qui monte du sol.
- `HelmetIcon` — Au travail : un casque de chantier (amiante, produits respirés).
- `ImmunoIcon` — L'immunothérapie : un bouclier (les défenses) face à une cellule tumorale.
- `TargetIcon` — Les traitements ciblés : une cible et sa flèche.
- `PassiveSmokeIcon` — Le tabagisme passif : quelqu'un fume, la fumée va vers l'autre.
- `NoSmokeIcon` — Arrêter de fumer : la cigarette barrée.

## `lungs.tsx`
Planche anatomique « La Petite IDE » n° 1 : LES POUMONS (dessin maison, palette de la marque, contours bleu nuit). Réutilisable dans toutes les vidéos (BPCO, asthme, pneumonie, embolie…). Les planches suivantes (cerveau, cœur…) suivront le même principe : un dessin `…Art` (groupe SVG dans un repère fixe), un svg autonome avec étiquettes, des gros plans dans une loupe `ZoomBubble`, et un calque calé sur le `Patient` pour les voir « à travers » le corps. - `LungsArt` (repère 600 × 640) / `Lungs` (svg autonome, étiquettes `labels`) : trachée et ses anneaux, bronches → bronchioles (arbre qui se dessine `tree`), alvéoles au bout, lobes et scissures, plèvre, diaphragme, côtes, air qui circule ; BPCO `copd` (paroi rose épaissie, passage étroit, mucus, poumons distendus et plus sombres, diaphragme aplati) + emphysème `emph` (bulles) + air piégé `trapped`. - `AlveoliZoom` : grappes d'alvéoles + vaisseaux, O₂ qui passe dans le sang ; emphysème (les parois cassent : grands sacs), air emprisonné. - `AirwayCross` : bronche en coupe (anneaux de cartilage, muscle, muqueuse) : ouverte → enflammée, muscle contracté, passage en étoile, mucus qui coule. - `ZoomBubble` : loupe ronde reliée au point qu'elle grossit (comme les planches de cours). - `ChestXRay` : radio du thorax calée sur le `Patient` (même repère 400 × 560, même taille) : film bleu nuit, côtes, colonne, clavicules, poumons sombres ; ligne de balayage `scan`, puis les poumons en couleur se découvrent `reveal`.

- `LUNG_R` — Poumon droit du patient (à gauche de l'image) : 3 lobes.
- `LUNG_L` — Poumon gauche du patient (à droite de l'image) : 2 lobes + encoche du cœur.
- `FISSURES`
- `Seg`
- `MAIN` — Bronches principales puis lobaires et segmentaires (dessinées à la main).
- `TREE`
- `segPath`
- `BULLAE` — Bulles d'emphysème (poumons vus de face).
- `PLUGS` — Bouchons de mucus (sur les bronches lobaires).
- `Tube` — Tube de bronche : contour bleu nuit, paroi claire (rose si elle s'enflamme), passage d'air (bleu clair).
- `LungsArtProps`
- `LungsArt` — Les poumons dessinés « La Petite IDE » (groupe SVG, repère 600 × 640).
- `LungLabel` — Les poumons dessinés « La Petite IDE » (groupe SVG, repère 600 × 640). */ export const LungsArt: React.FC<LungsArtProps> = ({ tree = 1, alveoli = 1, copd = 0, emph, trapped = 0, air = null, airOut = false, pleura = 0, diaphragm = 0,…
- `Lungs` — Poumons autonomes (svg).
- `AlveoliZoom` — Grappes d'alvéoles au bout d'une bronchiole (viewBox 400 × 400).
- `AirwayCross` — Bronche en coupe, vue de trois quarts (viewBox 320 × 400).
- `ZoomBubble` — Loupe ronde (HTML) reliée par deux traits au point grossi (comme les planches de cours).
- `LUNGS_IN_PATIENT` — Place les poumons dessinés (repère 600 × 640) dans le thorax du `Patient` (repère 400 × 560).
- `ChestXRay` — Radio du thorax, à poser exactement par-dessus le `Patient` (même `size`, même position).

## `motion3.tsx`
La Petite IDE — motion design « v3 » (moderne, rythmé) : briques réutilisables

- `shakeAt` — secousse d'impact : amortie en ~10 frames, direction pseudo-aléatoire stable
- `Camera`
- `LiveBackground`
- `Burst` — secousse d'impact : amortie en ~10 frames, direction pseudo-aléatoire stable */ export const shakeAt = (frame: number, shakes: number[], amp = 9) => { let x = 0; let y = 0; for (const at of shakes) { const t = frame - at; if (t < 0 || t…
- `Odometer` — Chiffres qui roulent vers la nouvelle valeur (format français : virgule).
- `ChapterSlam` — Chiffres qui roulent vers la nouvelle valeur (format français : virgule). */ export const Odometer: React.FC<{value: number; decimals?: number; places?: number; size?: number; color?: string}> = ({ value, decimals = 0, places = 2, size…
- `SLOT` — Chiffres qui roulent vers la nouvelle valeur (format français : virgule). */ export const Odometer: React.FC<{value: number; decimals?: number; places?: number; size?: number; color?: string}> = ({ value, decimals = 0, places = 2, size…
- `TermSlam`
- `wave`
- `Confetti` — centre horizontal du « claquement » */ slamX?: number; }> = ({at, index, term, meaning, sign, active = false, slamY = 840, top = SLOT.y, slot, slamX = 540}) => { const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t =…
- `Stage` — centre horizontal du « claquement » */ slamX?: number; }> = ({at, index, term, meaning, sign, active = false, slamY = 840, top = SLOT.y, slot, slamX = 540}) => { const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t =…

## `motion4.tsx`
La Petite IDE — transitions « v4 » (vidéo pilote) : on ne répète jamais deux fois la même transition d'affilée. Toutes durent TL.transition frames (14 = 0,47 s). runWipe   : la mascotte traverse l'écran en courant et « tire » la scène suivante derrière elle whip      : panoramique éclair (flou de bougé directionnel) vers le haut ou vers la gauche zoomInto  : on plonge dans un élément (picto) puis la scène suivante s'ouvre depuis lui

- `RUN_WIPE` — Bord du rideau (x au niveau des pieds de la mascotte) — partagé avec la course de la mascotte.
- `runWipeEdge`
- `runWipe`
- `whip`
- `zoomInto`

## `night.tsx`
Format « histoire » (mystérieux) : fond bleu nuit qui respire, grille et poussières, cadre de « scanner » (coins lumineux, point qui pulse, étiquette lieu · heure), lueur autour des dessins (le trait bleu nuit disparaîtrait sur le fond), flash de choc. Couleurs de la marque uniquement (le bleu nuit est le plus sombre).

- `NightBg` — Fond nuit : bleu nuit, halo bleu au centre qui respire, grille fine, poussières qui flottent.
- `Glow` — Lueur bleu clair autour d'un dessin au trait bleu nuit (lisible sur le fond nuit).
- `ScanFrame` — Cadre de « scanner » : fond un peu plus clair, grille, coins lumineux, point qui pulse en haut, étiquette en capitales espacées en bas (« 07 H 42 · SALLE DE BAINS »).
- `NightFlash` — Flash de choc (plein écran) qui retombe.
- `Scramble` — Mots qui sortent dans le désordre : chaque lettre tremble et se mélange, puis se remet (ou non) en place.

## `nose.tsx`
« Saignement de nez » : tête de profil (tournée vers la droite) en rendu soigné (peau opaque en dégradé, ombres douces, contours fins), qui se penche en arrière ou en avant ; vue en coupe (fosse nasale → arrière-gorge → œsophage) avec le sang qui file dans la gorge ; filet de sang au bord de la narine ; os du nez / partie molle ; main qui pince le bas du nez ; mouchoir ; bouche ouverte qui respire (petits souffles). Livre ouvert tenu à deux mains. Couleurs de la marque.

- `HEAD` — Repère 1000 × 1000 de la tête : pivot de la tête (le cou), bout de la narine (d'où coule le sang), bouche.
- `headPt` — Point du repère de la tête (avant inclinaison) → repère 1000 × 1000 une fois la tête penchée de `tilt` degrés.
- `HeadSide` — Tête de profil tournée vers la droite (repère 1000 × 1000, épaules en bas).
- `BreathPuffs` — Petits souffles qui sortent de la bouche (respirer par la bouche), dans le repère de la tête une fois penchée.
- `OpenBook` — Livre ouvert vu de côté-dessus (repère 600 × 300), tenu à deux mains ; `spots` taches de sang sur la page de droite.
- `BloodDrop` — Goutte de sang (repère centré, hauteur ≈ 2,4 r).
- `BlowIcon` — Pictogramme « se moucher » : mouchoir + petit souffle.

## `oesophagus.tsx`
Briques « cancer de l'œsophage » (vidéo n° 58). Mise en situation réaliste (vraies couleurs) : le verre d'eau, l'assiette coupée en tout petits morceaux, le bol de soupe. Explications aux couleurs de la marque : pictos (mal à avaler, douleur en avalant, voix enrouée, reflux, fruits et légumes, prothèse, les deux types de cellules), la bouchée qui descend.

- `WaterGlassG` — Verre d'eau (repère libre, posé en (0, 0), hauteur ≈ 200 × `s`, vraies couleurs) : `fill` 0 → 1.
- `CutPlateG` — Assiette vue en plongée (centrée en (0, 0), largeur ≈ 2 × `r`) : la viande coupée en tout petits morceaux, de la purée.
- `SoupBowlG` — Bol de soupe vu un peu de haut (centré en (0, 0), largeur ≈ 2 × `r`, vraies couleurs), avec la cuillère.
- `SwallowIcon` — Du mal à avaler : la bouchée qui coince dans l'œsophage.
- `PainSwallowIcon` — Une douleur en avalant.
- `HoarseIcon` — Une voix enrouée : une bouche et des ondes cassées.
- `RefluxIcon` — Le reflux : l'acide de l'estomac qui remonte dans l'œsophage.
- `FruitVegIcon` — Des fruits et des légumes (une pomme et une carotte).
- `StentIcon` — La prothèse : un petit tube grillagé qui garde l'œsophage ouvert.
- `SquamousIcon` — Le carcinome épidermoïde : des cellules plates, empilées comme des pavés.
- `GlandIcon` — L'adénocarcinome : des cellules de glande, en cercle autour d'un petit canal.

## `oxygen.tsx`
Briques « SpO₂ » réutilisables : normes, saturomètre en gros plan (pince au bout du doigt : écran, courbe de pouls, lumière qui traverse le doigt, vernis, doigt froid, ongle bleuté), vaisseau sanguin vu de près (globules rouges dont l'hémoglobine se charge en O₂ au contact du poumon) et grille de 100 hémoglobines (le pourcentage).

- `SPO_ZONES` — Zones adultes (charte) : hypoxémie < 90 · désaturation 90 – 95 · normale 95 – 100 %.
- `PulseOx` — Saturomètre (oxymètre de pouls) sur le bout du doigt, vu de côté (viewBox 900 × 600, largeur `width`).
- `Vessel` — Vaisseau sanguin vu de près (viewBox 900 × 460, largeur `width`) : globules rouges qui défilent, chacun avec 4 hémoglobines (pastilles) chargées d'O₂ (bleu) selon `sat` 0 → 1.
- `HemoGrid` — 100 hémoglobines (10 × 10) : les `filled` premières sont chargées d'O₂ (point bleu), les autres vides.

## `pain.tsx`
Série « La douleur : échelles d'évaluation » : échelle numérique 0 → 10 (EN), réglette EVA recto (côté patient, curseur) / verso (côté soignant, graduée), échelle verbale simple (EVS, 5 mots), échelle des visages (6 visages, sans sourire ni larmes, comme la FPS-R), bulles de parole, enfant (Kid), respirateur, grilles d'observation (Algoplus, EVENDOL, BPS) et barre de score avec seuil. Couleurs de la marque uniquement.

- `painTone` — Teinte d'une note de douleur 0 → 10 : blanc (aucune), bleu clair (légère), bleu (modérée), rose (intense).
- `TalkIcon` — Bulle qui parle (« il peut répondre »).
- `MuteIcon` — Bulle vide barrée (« il ne peut pas répondre »).
- `PAIN_PARTS` — Les 2 parties de la série (carte `SeriesParts`, carte « À suivre »).
- `Bubble` — Bulle de parole (queue en bas à gauche ou à droite) ; `think` = bulle de pensée (petits ronds).
- `Ruler` — Réglette EVA (880 × 230) : recto « côté patient » (une ligne, de pas de douleur à douleur maximale, curseur à `pos` 0 → 1) ; elle se retourne avec `flip` 0 → 1 : verso « côté soignant », gradué de 0 à 10, le score se lit sous le curseur.
- `EVS_WORDS` — Réglette EVA (880 × 230) : recto « côté patient » (une ligne, de pas de douleur à douleur maximale, curseur à `pos` 0 → 1) ; elle se retourne avec `flip` 0 → 1 : verso « côté soignant », gradué de 0 à 10, le score se lit sous le curseur.
- `PainFace` — Un visage de l'échelle (niveau 0 → 5) : de détendu à très douloureux, sans sourire ni larmes (comme la FPS-R).
- `Kid` — Enfant (300 × 360) : `mood`, `cry` (larmes + « ouin »), `point` 0 → 1 (le bras se lève et montre vers la droite), `curl` (recroquevillé), `shake` (agité), `turn` (se détourne).
- `Ventilator` — Respirateur (240 × 300) : écran avec la courbe de pression qui défile ; `fight` 0 → 1 : la courbe devient irrégulière (le patient « lutte » contre la machine), l'écran s'allume en rose.
- `ScoreBar` — Barre de score 0 → `max` avec le seuil (« dès 5 / 30 ») : elle se remplit jusqu'à `value`, rose au-delà du seuil.
- `Carer` — Soignant (buste dans un rond) : tunique `tone`, coiffure `hair` 0 → 2.
- `PainBars` — Échelle numérique en barres (plein cadre) : 11 barres de plus en plus hautes, de 0 à 10, la case du chiffre dessous.
- `ObsRow` — Ligne d'une grille d'observation, en plein cadre (look 2026) : picto, ce qu'on observe, puis la réponse à `answerAt` — `yesno` : oui / non (Algoplus) ; `points` : 0 → `max` points (EVENDOL).

## `pancreas.tsx`
Briques « cancer du pancréas » (vidéo n° 54). Calques à poser sur le schéma fourni (tumeur de la tête du pancréas, prothèse biliaire) et pictos aux couleurs de la marque (œil jaune, douleur du ventre vers le dos, scanner, alcool, pancréatite, selles claires).

- `TumorBlob` — Tumeur (grappe de cellules rouges, comme celle du schéma fourni), centrée en (x, y), rayon `r`, qui pousse avec `grow` 0 → 1.
- `Stent` — Prothèse biliaire (petit tube grillagé) posée le long d'une ligne brisée, qui apparaît avec `k` 0 → 1.
- `Sparkle` — Des points qui scintillent (insuline), autour de (x, y).
- `JaundiceEyeIcon` — Un œil dont le blanc est jaune (jaunisse).
- `BackPainIcon` — Une douleur au ventre qui part dans le dos : le tronc de profil, une flèche du ventre vers le dos.
- `ScannerIcon` — Le scanner : l'anneau et la table.
- `WineIcon` — L'alcool en excès : un verre de vin et une bouteille.
- `InflamIcon` — La pancréatite : le pancréas enflammé.
- `DarkUrineIcon` — Urines foncées, selles claires : deux flacons (foncé / clair).

## `patient.tsx`
Modèle de corps humain réutilisable : patient vu de face, de la tête aux hanches (bas en fondu). Style plat de la marque (trait bleu nuit, tenue bleue, peau = rose 30 % sur blanc cassé), visage simple qui cligne, et des calques à doser 0 → 1 : cœur qui bat (ou tremble), artères (sang qui s'arrête), cerveau vu à travers le crâne (privé d'oxygène), poumons, lèvres bleutées (cyanose), brassard, rougeur, pâleur, sueurs, maux de tête, vertiges. Les points du corps (PATIENT_PTS) servent à poser repères, traits et loupes.

- `PATIENT_PTS` — Points du corps (unités du viewBox 400 × 560) ; `patientPoint` les convertit en pixels.
- `PatientPoint`
- `patientPoint`
- `PatientProps`
- `TORSO`
- `LUNGS` — poumons (vus de face, espace 400 × 560)
- `Patient`

## `pictos.tsx`

- `ThermoPicto`
- `HeartPicto`
- `LungsPicto`
- `GaugePicto`
- `O2Picto`
- `GlucosePicto` — glycémie : goutte de sang + morceau de sucre
- `JarPicto` — diurèse : bocal gradué (recueil des urines sur 24 h)
- `DropPicto`
- `FlamePicto`
- `SnowPicto`
- `PictoBadge` — Badge rond : pictogramme sur pastille bleu clair.
- `tempColor` — Couleur du liquide, sans mélange de teintes : bleu clair (< 35,5 °C) · bleu · rose (≥ 37,5 °C, fièvre).
- `Thermometer`
- `Heart`
- `Lungs` — Poumons qui se gonflent (breath 0→1) + flèches d'air entrantes / sortantes.
- `Artery` — Artère en coupe : sang qui circule par à-coups, flèches de pression sur la paroi.
- `Oximeter` — Saturomètre sur un doigt (doigt au trait, palette uniquement).
- `Rbc` — Globule rouge (rose) qui porte éventuellement de l'O2 (points bleus).

## `pixel.tsx`
Fenêtre « console 8-bit » (série « Les plaies » en pixel art, kit de l'agent d'analyse Instagram, 28/11/2026). Principe : la scène se dessine pixel par pixel sur une toile de 160 × 160 « pixels logiques », agrandie × 6 SANS lissage (plus proche voisin) → 960 × 960. Elle s'anime à 12 images / s (saccadé voulu), le reste du reel à 30. Le cadre du reel (titre, compteur, mascotte, phrases clés) reste dans le style habituel du compte. Police pixel : Press Start 2P (SIL OFL, public/fonts/OFL-PressStart2P.txt), tailles 8 ou 16 seulement. Palette de la fenêtre (16 couleurs max) : fond et interface tirés des 5 couleurs de la marque, anatomie et code couleur des plaies en vraies couleurs (exception « couleurs de manuel » validée). Elle peut évoluer d'une vidéo à l'autre (choix laissé à Claude par le propriétaire).

- `PX` — Palette de la fenêtre pixel (16 couleurs).
- `dither` — true si le pixel (x, y) est « allumé » pour une densité k (0 → 1).
- `PIXEL_FONT`
- `px12` — Quantifie une image à 12 i/s (vidéo à 30 i/s : un pas toutes les 2,5 images).
- `flowPhase` — Intègre une vitesse (0 → 1 par image à 12 i/s) jusqu'à `f` : phase d'un flux (sang qui circule) sans saut.
- `PixelScreen` — Fenêtre pixel posée dans le reel : cadre bleu nuit arrondi façon console, toile × 6 sans lissage, lignes d'écran.
- `PixelFull` — Écran pixel plein cadre (format « 8bit », sans fenêtre autour) : toile `w` × `h` logiques agrandie × `scale` sans lissage.
- `pxBubble` — Bulle de dialogue rétro en haut de la fenêtre (y 3 → 31) : ligne 1 en blanc, ligne 2 (la question) en rose, 17 caractères max par ligne.
- `typedAt` — Nombre de caractères affichés : machine à écrire à `speed` caractères par image depuis `t0`.
- `pxGaugeTone` — Couleur d'une jauge selon la gravité (0 = normal, 1 = danger) : bleu → bleu clair → rose.
- `pxGauge` — Jauge horizontale avec étiquette au-dessus.
- `pxArrow` — Petite flèche pleine (3 à 6 px) : `dir` vers où elle pointe.
- `pxCross` — Grosse croix rose (3 px d'épaisseur) : geste à proscrire.
- `pxLabel` — Étiquette avec trait de rappel (comme dans un schéma) : point sur la structure (ax, ay), trait pointillé, texte sur fond bleu nuit en (tx, ty).
- `pxTag` — Pastille de mode en haut à gauche (triangle « lecture » ou double triangle « accéléré ») + texte.
- `pxCounter` — Compteur « n/N » en haut à droite (police 16), qui rebondit d'un pixel quand il change.
- `pxTimer` — Chrono rétro « 3 · 2 · 1 » : grand chiffre dans une case, barre qui se vide (`p` 0 → 1 sur la seconde en cours).

## `pixelplaies.tsx`
Scènes pixel plein cadre de la série « Les plaies » (toile 180 × 320 de pixel.tsx, × 6 = 1080 × 1920), dans l'esprit des comptes « 8bit » demandé par le propriétaire : on oublie tout autour et on plonge en très gros plan sur ce qui se passe. Deux plans : - `pxBedScene` : la situation (patient allongé dans sa chambre, réticule sur le sacrum) ; - `pxSacrumSection` : la coupe au sacrum, RETOURNÉE (patient sur le dos : l'os en haut, la peau en bas contre le matelas), dessinée pixel par pixel : os spongieux, muscle en fibres, graisse en lobules, derme, épiderme, vaisseaux où les globules rouges avancent, oxygène qui diffuse, lésion profonde en cône contre l'os, rougeur, cisaillement sous la main qui frotte, sang qui fuit des petits vaisseaux abîmés, décharge (le matelas s'éloigne), matelas à air. Exactitude : l'escarre commence en profondeur à l'interface os / muscle (NPIAP, lésion des tissus profonds) et la peau ne montre qu'ensuite une rougeur. Jamais de photo de plaie : aplats tramés stylisés.

- `PX_REAL` — Couleurs « mise en situation » (vraies couleurs) en plus de la palette de la fenêtre.
- `BED_SACRUM` — Point du sacrum dans le plan large (pour le réticule et la poussée de caméra).
- `pxBedScene` — Plan large serré, aux couleurs habituelles du compte (fond clair) : chambre d'hôpital détaillée (moniteur dont la courbe défile, perfusion, fenêtre et rideau, table de chevet, carrelage), patient allongé sur le dos, de profil.
- `pxHipClose` — Gros plan « dehors » au sacrum (même repère que la coupe : la peau contre le matelas en bas) : blouse relevée, peau du bas du dos, matelas, rougeur au point d'appui ; `xray` (0 → 1) fait deviner l'os en pointillés à travers la peau.
- `pxReveal` — Passage « dehors → dedans » : un cercle de scanner part du point d'appui et grandit ; à l'intérieur, la coupe (thème sombre), à l'extérieur le gros plan clair ; bord tramé et anneau rose.
- `SectionState` — Passage « dehors → dedans » : un cercle de scanner part du point d'appui et grandit ; à l'intérieur, la coupe (thème sombre), à l'extérieur le gros plan clair ; bord tramé et anneau rose.
- `SECTION_DEFAULT`
- `SEC` — Centre de la proéminence osseuse (sacrum) et repères de la coupe.
- `secBone` — Repères pour poser les étiquettes : bas de l'os, surface de la peau, et y d'une profondeur d (0 = os, 1 = peau).
- `secSurface`
- `secY`
- `SEC_D` — Profondeurs des couches et des vaisseaux.
- `pxSacrumSection`
- `SKIN_TONES` — Teintes de peau (vraies couleurs) : claire et foncée, chacune en 3 tons + la marque de la zone abîmée.
- `TOP_SPOT` — Centre de la tache sur la peau vue de dessus.
- `SkinTopState`
- `pxSkinTop` — Peau du bas du dos vue de dessus (patient tourné sur le côté), aux couleurs claires du dehors : drap, bord de la blouse, pli fessier, grain de la peau, rougeur au sacrum ; doigt ganté qui appuie ; tache blanche après l'appui.
- `WoundTopState` — Peau du bas du dos vue de dessus (patient tourné sur le côté), aux couleurs claires du dehors : drap, bord de la blouse, pli fessier, grain de la peau, rougeur au sacrum ; doigt ganté qui appuie ; tache blanche après l'appui. / export…
- `pxWoundTop` — Plaie vue de dessus sur une peau claire déjà dessinée : fond tramé en code couleur, bords, liseré rose.
- `pxSkinPatch` — Peau claire vue de près (fond de scène « dehors ») avec son grain.
- `LegsState` — Peau claire vue de près (fond de scène « dehors ») avec son grain. */ export const pxSkinPatch = (g: Px, tone: keyof typeof SKIN_TONES = 'light') => { const T = SKIN_TONES[tone]; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w;…
- `pxLegs` — Deux jambes de face (vraies couleurs, fond clair) : à gauche l'ulcère veineux, à droite l'ulcère artériel.
- `FOOT_PT` — Point d'appui sous la tête du métatarse (là où se trouve le caillou).
- `pxShoeFoot` — Basket de profil (fond clair) : semelle blanche, tige bleue, lacets roses, la jambe sort de la chaussure ; une fenêtre ronde « en transparence » sur l'avant du pied montre la peau et le caillou sous la tête du métatarse.
- `NAIL_PT` — Pointe du clou dans le plan large.
- `pxBareFootNail` — Pied nu de profil qui descend sur une vieille planche (vrai bois brun) d'où sort un clou rouillé (fond clair).

## `pixelshow.tsx`
Outils communs des vidéos « Les plaies » en pixel plein cadre (n° 105 et suivantes) : temps au mot, étiquettes, bandeau, coupe à part pour le scanner, carte « prochaine vidéo », composition qui boucle (fondus silencieux, pas de bruits d'arcade, fond clair de la marque autour de la carte à 86 %).

- `NOTE_Y` — Hauteur de la phrase clé (pastille de la marque) en bas de l'image.
- `ramp` — 0 → 1 entre a et b (images quantifiées à 12 i/s).
- `during` — vrai de a (compris) à b (exclu)
- `label` — Étiquette à trait de rappel qui s'écrit au mot `t0` et disparaît à `t1`.
- `banner` — Grand bandeau pixel centré (police 16).
- `sectionLayer` — Coupe dessinée à part (pour le cercle du scanner).
- `PixelNext` — Carte « prochaine vidéo » qui monte au mot `t0` et s'efface à `t1`.
- `PixelEpisode` — Composition d'une vidéo pixel : fondus silencieux, pas de barre de progression, fond clair.
- `pixelMascot` — Mascotte type des vidéos pixel : en haut à gauche, jamais pixelisée ; un petit saut à chaque scène (clé `keys[i]`), une réaction au mot (`cuts`), puis elle sort en courant avant la dernière image (boucle).

## `precautions.tsx`
Précautions standard : équipements à « enfiler » sur le `Patient` (masque, lunettes, tablier ; même repère 400 × 560), gouttelettes de toux, objets du soin (seringue + capuchon, bassin, douchette, spray, sac de linge, mouchoir + poubelle, montre, bague), icônes des 6 réflexes et leur suivi. Couleurs de la marque uniquement.

- `MaskShape` — Masque chirurgical (repère du `Patient` 400 × 560) : élastiques vers les oreilles, plis.
- `GogglesShape` — Lunettes de protection (repère du `Patient`).
- `ApronShape` — Tablier à usage unique (repère du `Patient`).
- `Wear` — Ce que porte le personnage (par-dessus un `Patient` de même taille) : chaque calque 0 → 1 (il « tombe » en place).
- `CoughSpray` — Gouttelettes qui sortent de la bouche (repère du `Patient`) ; `blocked` 0 → 1 : le masque les arrête.
- `Syringe` — Seringue + aiguille, horizontale (400 × 100), pointe à droite.
- `NeedleCap` — Capuchon d'aiguille (120 × 40).
- `Bedpan` — Bassin de lit (300 × 160).
- `ShowerHead` — Douchette (tête + flexible) qui arrose vers le bas (220 × 200).
- `SprayBottle` — Flacon pulvérisateur (détergent-désinfectant) (140 × 220).
- `LaundryBag` — Sac à linge sale (180 × 220).
- `Tissue` — Mouchoir en papier (80 × 70).
- `Bin` — Poubelle à pédale (150 × 190) ; `open` 0 → 1 : le couvercle se soulève.
- `WatchShape` — Montre (bracelet + cadran) et bague, pour la main de `Hand` (repère 200 × 260).
- `RingShape`
- `ReflexKind` — Montre (bracelet + cadran) et bague, pour la main de `Hand` (repère 200 × 260). */ export const WatchShape: React.FC = () => ( <> <rect x={46} y={232} width={118} height={26} rx={8} fill={N} /> <circle cx={105} cy={245} r={22}…
- `REFLEXES`
- `ReflexIcon`
- `ReflexTracker` — Suivi des 6 réflexes : le courant grossit, les précédents sont cochés.

## `pressure.tsx`
Briques « pression artérielle » réutilisables : normes adulte (zones), manomètre du tensiomètre, lecture « systolique / diastolique » qui roule (mmHg).

- `PA_ZONES` — Normes adulte (liste fournie) : hypotension < 90/60 · normale ≈ 120/80 · hypertension (HTA) > 140/90 mmHg ; curseur = systolique.
- `Manometer` — Manomètre du tensiomètre (0 → 300 mmHg).
- `BPReadout` — Lecture du tensiomètre : « 120 / 80 mmHg », chiffre expliqué en surbrillance (`hi` = 'sys' | 'dia').

## `prostate.tsx`
Briques « cancer de la prostate » (vidéo n° 49). Mise en situation réaliste (demandé) : la chambre la nuit (mur sombre, fenêtre et lune, lit en bois, couette, table de nuit, réveil à chiffres rouges, lampe de chevet, porte des toilettes qui laisse passer la lumière) et l'homme endormi. Explications aux couleurs de la marque : le bassin de l'homme vu de profil (vessie, prostate, urètre, rectum, os du pubis) avec l'adénome qui serre l'urètre, la tumeur, le doigt du toucher rectal, l'aiguille de la biopsie ; cellules qui se multiplient ; châtaigne (taille réelle) ; pictos.

- `NIGHT` — Vraies couleurs de la chambre la nuit (mise en situation réaliste).
- `ROOM` — Repères de la chambre (pixels, cadre 1080 × 1920).
- `AlarmClock` — Réveil numérique (repère 220 × 110) : `time` « 01:00 », `pop` fait sauter les chiffres quand l'heure change.
- `Bedroom` — La chambre la nuit, plein cadre 1080 × 1920 (vraies couleurs).
- `PELVIS` — Points du bassin (repère 800 × 900) pour poser étiquettes et loupes.
- `pelvisPt` — Convertit un point du bassin en pixels pour un dessin posé en (left, top) sur `W` pixels de large.
- `ANAT` — Vraies couleurs du schéma d'anatomie (exception à la palette, demandée : « qu'on distingue bien l'appareil génital »).
- `Pelvis` — Petit bassin de l'homme en coupe sagittale (face vers la droite), dessiné comme un schéma de cours d'IFSI / de médecine, en vraies couleurs (`ANAT`), cadré sur la prostate : 5e vertèbre lombaire, sacrum et coccyx, rectum (ampoule, canal…
- `Chestnut` — Châtaigne (vraies couleurs, repère 200 × 200) : la taille de la prostate.
- `CellField` — Champ de cellules (repère 900 × 640) : des cellules saines (bleu clair) ; `k` 0 → 1 : les cellules cancéreuses (rose, noyau bleu nuit irrégulier) se multiplient depuis le centre et poussent les autres ; `split` : la cellule du centre se…
- `BonePain` — Os qui fait mal (repère 300 × 200) : os + éclairs de douleur roses qui clignotent (`pain` 0 → 1).
- `FamilyIcon` — Famille (repère 100 × 100, trait bleu nuit) : un père et son fils, le père entouré (antécédent familial).
- `GlobeIcon` — Globe (repère 100 × 100) : les origines (famille venue d'Afrique ou des Antilles).
- `AgeIcon` — Calendrier « 50 + » (repère 100 × 100) : l'âge.
- `RayIcon` — Radiothérapie (repère 100 × 100) : faisceaux qui convergent sur une cible.
- `WatchIcon` — Surveillance active (repère 100 × 100) : un œil sur un calendrier coché (on surveille, sans traiter tout de suite).

## `renal.tsx`
Briques « bilan rénal » (série les tubes, n° 64) : le rein qui filtre le sang (déchets qui partent dans l'urine ou qui restent dans le sang), l'échelle des stades du DFG, les deux jauges créatinine ↑ / DFG ↓, la courbe aiguë / chronique, le muscle et la chaîne de protéine. Couleurs de la marque seulement.

- `KidneyFilter` — Le rein qui filtre (920 × 700) : le sang traverse le rein de gauche à droite avec des globules (blanc cassé, gardés) et des déchets (points bleu nuit).
- `DFG_STAGES` — Les stades du DFG (mL/min/1,73 m²), du meilleur au pire.
- `StageLadder` — L'échelle des 5 stades (largeur 940) : chaque ligne apparaît à son temps `lit[i]` ; `cur` = ligne en surbrillance (index, peut être fractionnaire pour glisser).
- `InverseGauges` — Deux jauges côte à côte : la créatinine monte quand le DFG baisse (`k` 0 → 1).
- `TrendCurve` — Petite courbe (500 × 300) : `mode` « aigue » = la valeur saute d'un coup, « chronique » = elle monte lentement ; `k` 0 → 1 trace.
- `MuscleArm` — Un biceps contracté (icône, repère 200 × 200).
- `ProteinChain` — Chaîne de protéine qui se défait en acides aminés (`split` 0 → 1).
- `Molecule` — Pastille « molécule » ronde avec un texte (NH₃, urée…).
- `DialysisMachine` — La machine de dialyse (icône 260 × 220) : le sang sort du bras, passe dans la machine et revient.

## `sampling.tsx`
Matériel de soins (prise de sang) : aiguille Vacutainer (2 pointes, manchon), corps de pompe (porte-tube), unité à ailettes (épicrânienne), tube sous vide (bouchon coloré, sang qui monte), solution hydroalcoolique, main (nue ou gantée), flacon d'antiseptique, compresse (stérile : sachet), pansement, collecteur à OPCT, sac DASRI, et le bras (veine, garrot, point de ponction, désinfection, compresse qui appuie, aiguille, pansement). Couleurs de la marque uniquement (le sang = rose, les bouchons = bleu, bleu clair, rose, bleu nuit).

- `VacuNeedle` — Aiguille Vacutainer (400 × 100) : à gauche la pointe côté tube sous son manchon, le pas de vis, à droite la pointe côté veine.
- `Holder` — Corps de pompe / porte-tube (300 × 140) : cylindre transparent, collerette à gauche, embout vissé à droite.
- `Butterfly` — Unité à ailettes / épicrânienne (420 × 200) : aiguille, deux ailettes souples (`flap` les fait battre), tubulure.
- `BloodTube` — Tube sous vide (80 × 300) : bouchon coloré, étiquette, sang (rose) jusqu'à `level`, flèches du vide (`vacuum`).
- `ShaBottle` — Flacon de solution hydroalcoolique (160 × 280).
- `Hand` — Main ouverte (200 × 260) ; `gloved` : gant à usage unique (bleu clair).
- `AntisepticBottle` — Flacon d'antiseptique cutané (140 × 260).
- `Gauze` — Compresse (160 × 160) ; `sterile` : dans son sachet.
- `Plaster` — Pansement (240 × 100).
- `SharpsBox` — Collecteur à OPCT (240 × 280) ; `drop` 0 → 1 : une aiguille tombe dans la fente.
- `DasriBag` — Sac DASRI (240 × 280) ; `fill` : déchets qui tombent dedans.
- `ARM_PT` — Repère 900 × 300 : bras tendu (épaule à gauche, main à droite), pli du coude vers x 450.
- `Arm`
- `TourniquetStrap` — Garrot seul (260 × 90) : bande élastique et boucle à clip.

## `schema.tsx`
Schémas de manuel annotés au mot (modèle `Organisation-Corps-Schema`, n° 102) : carte blanche 960 × 1120, légendes (point sur la structure, trait de rappel qui se trace, nom + sous-titre bleu, la dernière pulse en rose), scène type `LevelScene` (pastille de série, compteur n / N, titre, carte), dégradés communs `Defs`, couleurs de manuel `ANAT_C` (exception à la palette validée pour l'anatomie).

- `SchemaSeries`
- `ANAT_C`
- `Ann` — Une légende de manuel : point sur la structure (ax, ay), trait qui se trace, texte (tx, ty) + sous-titre.
- `Label`
- `Labels` — Toutes les légendes ; la dernière apparue pulse (cercle rose) jusqu'à la suivante.
- `SchemaCard` — Carte blanche du schéma (960 × 1120) : dessin + légendes, dans le même repère.
- `LevelScene` — Scène d'un niveau : pastille, compteur, titre, carte du schéma.
- `Defs` — Définitions de dégradés communes (à poser une fois par svg).

## `series.tsx`
Vidéos en série (« partie 1 / 3 ») : carte de la série juste après l'accroche (les parties déjà vues sont cochées, la partie en cours brille, les suivantes attendent avec un cadenas : donne envie de regarder la suite), étiquette de la série sur la ligne du sur-titre, carte « À suivre » de la fin du récap. Couleurs de la marque uniquement.

- `SeriesPart`
- `SeriesParts` — Les parties de la série en colonne (à partir de y), la partie `current` mise en avant.
- `SeriesTag` — Étiquette de la série (« LES PLAIES · 1/3 ») sur la ligne du sur-titre, à droite ; visible de `from` à `to`.
- `NextUp` — Carte « À suivre » (fin de récap) : la prochaine partie, son titre et une phrase qui donne envie.

## `shard.tsx`
« Pourquoi ne jamais retirer un objet planté ? » : l'évier de la cuisine (robinet qui coule, mousse), le verre qui tombe et éclate (éclats qui volent), la main avec l'éclat planté (gouttes de sang roses), les doigts qui viennent le pincer, la coupe de peau (calque posé sur `SkinBlock`, repère 900 × 500) : le vaisseau coupé que l'éclat bouche, et ce qui arrive si on le retire (le sang jaillit). Couleurs de la marque uniquement (le sang = rose, le verre = bleu clair).

- `Sink` — Évier de cuisine (1000 × 640) : carrelage, plan de travail, bac plein d'eau moussante, robinet (`water` : l'eau coule).
- `DrinkGlass` — Verre à boire (120 × 170).
- `ShardBurst` — Éclats qui volent quand le verre éclate (repère du parent, centrés en 0, 0) ; `t` 0 → 1.
- `HandShard` — Main ouverte (paume) avec l'éclat planté (300 × 390) : `shard` (0 → 1 : il s'enfonce), `blood` (gouttes roses), `pain` (traits de douleur), `gauze` (compresses roulées tout autour de l'éclat, 0 → 1).
- `Pinch` — Pouce et index qui viennent pincer (260 × 200) : `close` 0 → 1 (les deux doigts se rapprochent).
- `ShardSection` — Calque de la coupe de peau (repère `SKIN` 900 × 500, à poser sur `SkinBlock` à la même largeur) : un vaisseau dans le derme (le sang circule), coupé par l'éclat qui le BOUCHE ; `out` 0 → 1 : l'éclat ressort (il monte) ; `gush` 0 → 1 :…
- `Splinter` — Petite écharde (180 × 120) : un doigt avec une minuscule écharde en surface.
- `Chair` — Chaise (160 × 200).
- `ErIcon` — Hôpital (urgences) 200 × 180.

## `short.tsx`
Kit des vidéos courtes « directives Instagram » (série des tubes, n° 65 et suivantes) : fond en aplat, pop au ressort, pastilles, pastille de série visible dès l'image 0, compteur n/N qui avance au mot, carte « prochaine vidéo ». Les n° 65 à 72 ont leurs copies locales ; les nouvelles vidéos importent d'ici.

- `ShortBg`
- `PINK_BG`
- `Pop` — Pop au ressort centré sur (x, y), sortie rapide à `to`.
- `Chip` — Pastille de mot.
- `Arrow` — Flèche ↑ / ↓ qui rebondit.
- `SeriesPill` — Pastille de série en haut (dès l'image 0) : bouchon de la couleur du tube + libellé.
- `Counter` — Compteur « n / total » en haut à droite ; `steps` = [image, n] : il passe à n et rebondit sur le mot du numéro.
- `NextCard` — Carte bleu nuit « PROCHAINE VIDÉO » (ou autre sur-titre) + titre + illustration à droite.
- `ZoneGauge` — Jauge horizontale en zones ; `v` dans [min, max], `ticks` = graduations affichées.

## `splinter.tsx`
« Comment retirer une écharde ? » : vieille planche vue de dessus (veines, nœud, fente, fibres qui dépassent), écharde plantée dans le grand doigt (partie qui dépasse + partie vue par transparence sous la peau, poussée plus loin, cassée, retirée dans son axe), pince à écharde qui s'ouvre / se ferme. À dessiner dans le repère d'un `BigFinger`. Même rendu soigné que bandage.tsx. Couleurs de la marque, sauf le bois : brun naturel (demandé).

- `SPLINTER` — L'écharde dans le repère du doigt : point d'entrée, direction (vers l'intérieur : vers la main), longueurs.
- `splinterAt` — Point à `d` unités le long de l'écharde (d > 0 : sous la peau ; d < 0 : la partie qui dépasse).
- `PlankG` — Vieille planche vue de dessus, sous le doigt (repère d'un `BigFinger`) : grandes veines, un nœud, une fente, des fibres soulevées (l'une d'elles accroche le doigt en (`hookX`, ~236)).
- `SplinterG` — Écharde plantée (repère d'un `BigFinger`) : `on` apparition ; `push` 0 → 1 enfoncée plus loin (la partie qui dépasse rentre) ; `broken` 0 → 1 le bout qui dépassait casse et s'envole, le morceau reste sous la peau ; `pull` 0 → 1 elle…
- `TweezersG` — Pince à écharde vue de dessus (repère d'un `BigFinger`) : pointes en (`x`, `y`), corps orienté selon `ang` (degrés, direction pointes → charnière), `close` 0 → 1 les pointes se rejoignent ; `tint` voile d'antiseptique (désinfectée).
- `PullArrowG` — Flèche pointillée qui montre le sens de sortie (dans l'axe de l'écharde, vers l'extérieur).
- `DeepSplinterIcon` — Petite écharde sous la peau, en coupe (icône 160 × 110) : la peau, l'écharde cassée en dessous.

## `stomach.tsx`
Briques « cancer de l'estomac » (vidéo n° 55). Mise en situation réaliste (vraies couleurs) : l'assiette du repas (viande, haricots verts, purée) et le sachet de pansement gastrique. Explications aux couleurs de la marque : la bactérie Helicobacter pylori (spirale à flagelles), pictos des signes (vite rassasié, vomissements, selles noires), du sel et de la bactérie.

- `DinnerPlate` — L'assiette du repas vue en plongée (repère libre, centrée en (0, 0), largeur ≈ 2 × `r`), vraies couleurs.
- `GelSachet` — Le sachet de pansement gastrique (vraies couleurs : blanc et vert), largeur `w`.
- `Bacterium` — La bactérie Helicobacter pylori (couleurs de la marque) : corps en spirale, flagelles qui ondulent ; `angle`.
- `PainBolts` — Éclairs de douleur (repère libre, centrés en (x, y)), qui clignotent ; `k` 0 → 1.
- `FullIcon` — Se sentir vite rassasié : l'estomac déjà plein.
- `VomitIcon` — Des vomissements : un visage et un jet.
- `BlackStoolIcon` — Des selles noires.
- `BacteriumIcon` — La bactérie (picto).
- `SaltIcon` — Une alimentation trop salée : la salière.

## `suppo.tsx`
Vidéo courte « Comment mettre un suppositoire » : le suppositoire (`Suppo` : torpille blanc cassé, pointe arrondie à droite, base plate à gauche, petit visage, mode fusée avec ailerons + flamme), la notice (`Notice`, ligne surlignée), le patient couché sur le côté gauche (`SideLying`, jambe du dessus pliée), l'anneau du sphincter (`Sphincter`), les fesses qui se serrent (`Squeeze`), un commentaire de réseau social (`Comment`). Couleurs de la marque uniquement.

- `Suppo` — Suppositoire (400 × 200, pointe à droite) : `face` (yeux + sourire), `rocket` 0 → 1 (ailerons + flamme qui vacille), `drop` 0 → 1 (goutte d'eau sur la pointe), `mood` (content / inquiet).
- `Notice` — Notice pliée (360 × 460) : lignes de texte, une ligne surlignée en rose (`highlight` 0 → 1) qui dit `line`.
- `SideLying` — Patient couché sur le côté gauche, vu de face (480 × 260) : tête à gauche, la jambe du dessus pliée en avant.
- `Sphincter` — Anneau du sphincter (vu de profil, 220 × 260) : deux arcs roses ; `open` 0 → 1 = il s'écarte quand ça passe.
- `Squeeze` — Deux fesses qui se serrent (300 × 220) : `squeeze` 0 → 1, petits traits de mouvement.
- `Comment` — Commentaire façon réseau social : pastille ronde (initiale), pseudo, texte.

## `theme.ts`
LA PETITE IDE — système visuel des vidéos Toute nouvelle vidéo de la marque part de ce fichier : couleurs, polices, grille.

- `LPI` — Palette officielle — aucune autre couleur (hors mascotte et logos fournis).
- `alpha` — Variante transparente d'une couleur de la palette (ombres, voiles) — pas une nouvelle teinte.
- `FONT`
- `SHADOW` — Ombre douce standard (profondeur légère, jamais d'effet 3D).
- `GRID` — Grille 1080 × 1920.
- `brandFontsReady`

## `thermo.tsx`
Briques « température » réutilisables : normes adulte (zones), thermomètre + lecture en °C, ondes de chaleur (fièvre) et flocons (froid) qui animent le socle.

- `TEMP_ZONES` — Normes adulte (liste fournie) : hypothermie < 35 · apyrétique 36,5 – 37,5 · fébricule 37,5 – 37,9 · hyperthermie ≥ 38 °C.
- `ThermoReadout` — Thermomètre + valeur qui roule (« 39,2 °C »).
- `HeatWaves` — Ondes de chaleur (rose) qui montent sur le socle (`on` 0 → 1).
- `Snowfall` — Flocons qui tombent sur le socle (`on` 0 → 1).
- `TempGauge` — Jauge froid ↔ chaud (3 segments de la palette, sans mélange) + curseur qui suit `value` (34 → 41 °C).

## `tick.tsx`
« Une tique : comment bien la retirer ? » : peau en très gros plan (grain, pores, fins poils, ombre douce), tique vue de dessus (rostre, écusson, 8 pattes articulées qui bougent, gorgée de sang ou non), tire-tique (crochet fendu qui se glisse dessous et tourne), plaque rouge qui s'étend (érythème migrant), petits flacons et pictos. Même rendu soigné que bandage.tsx (peau opaque en dégradé, contours fins, ombres floutées). Couleurs de la marque uniquement.

- `SkinG` — Peau en très gros plan (`real` : vraie couleur de peau, pour une mise en situation ; repère 1000 × 1000, déborde largement pour remplir l'écran) : dégradé, grain en losanges, pores, fins poils.
- `TickG` — Tique vue de dessus, centre (`x`, `y`), longueur ≈ 40 × `s` unités, tête vers `ang` (degrés, 0 = vers le haut) : rostre, écusson brillant, corps, 8 pattes articulées (`walk` : elles bougent).
- `TickHookG` — Tire-tique façon « Tick Twister » (crochet plat en plastique blanc, ≈ 5 cm) vu de dessus, dans le repère de la peau : la fourche fendue en V est en (`x`, `y`) (le fond du V attrape la tique au ras de la peau), le corps part selon `ang`…
- `LabelBottle` — Petit flacon étiqueté (repère 120 × 200) : `label` en capitales, `tone` couleur du bouchon.
- `SkinMedallion` — Médaillon rond (peau vue à travers un hublot) : `children` = un `SkinG` déjà posé dans le repère 1000 × 1000.
- `WalkIcon` — Pictos des bons réflexes de balade (repère 160 × 120) : manches longues, pantalon, inspection à la loupe.

## `timeline.ts`
Timeline générique « voix → scènes → animations » pour les vidéos La Petite IDE. voice.json est produit par scripts/voice/tts_voix.py (voix de la marque) ou scripts/voice/align_voice.py (voix enregistrée) : remplacer la voix recale toute la vidéo.

- `VoiceData`
- `makeTimeline`
- `Timeline`
- `episodeTimeline` — Timeline d'un épisode « une vidéo par constante » : scènes = parties de la voix + carte logo.

## `tubes.tsx`
Briques « l'ordre des tubes » (vidéo n° 61). Les bouchons sont aux VRAIES couleurs des tubes de laboratoire (exception à la palette, nécessaire : on apprend justement ces couleurs) et le sang est rouge (objet réel). Codes couleur les plus courants en France (ils peuvent varier selon les fabricants : la vidéo le dit).

- `CAP` — Vraies couleurs des bouchons.
- `HEMO_CAP` — Flacons d'hémoculture : aérobie bouchon vert, anaérobie bouchon orange (vraies couleurs).
- `BLOOD`
- `BLOOD_DARK`
- `SERUM`
- `TubeKind`
- `ORDER` — L'ordre, case par case (0 = hémocultures).
- `darker`
- `Tube` — Tube sous vide (repère 100 × 400) : bouchon de couleur réelle, verre, étiquette.
- `HemoFlask` — Flacon d'hémoculture (repère 160 × 340) : bouillon jaune clair, capsule, étiquette ; `o2` bulles d'oxygène, `noO2` O₂ barré.
- `SlotArt` — Petit tube ou paire de flacons pour une case de la frise (repère libre, hauteur ≈ 150).
- `OrderRail` — La frise de l'ordre (6 cases numérotées) : chaque case se remplit à `fill[i]` (pop), la case `cur` est surlignée en rose, les cases passées se cochent.
- `NeedleUp` — Aiguille de prélèvement vue de profil, pointe vers le haut (repère 60 × 300), avec gaine de caoutchouc ; `drop` micro-goutte.
- `RedCell` — Globule rouge (disque biconcave) ; `mouth` 0 → 1 bouche ouverte qui croque ; `blocked` cadenas.
- `WhiteCell` — Globule blanc (pour la NFS) ; `kind` : noyau d'un polynucléaire (en lobes), d'un lymphocyte (rond, gros) ou d'un monocyte (en haricot).
- `Platelet`
- `SugarCube` — Morceau de sucre.
- `Ion` — Ion en pastille (« K⁺ », « Ca²⁺ », « Na⁺ »).
- `LabSheet` — Fiche de résultat du labo : une ligne « K⁺ 7,0 mmol/L » qui clignote en rose ; `fake` tampon FAUX barré.
- `Megakaryocyte` — Mégacaryocyte (très grosse cellule de la moelle) : noyau en lobes ; `shed` 0 → 1 : des plaquettes s'en détachent à droite.
- `NormCard` — Carte des normes adultes (repère discret mais visible) : lignes [qui, valeur].
- `LINE_PTS` — Points de la tubulure (repère 1100 × 520), de l'aiguille (début) au corps de pompe (fin).
- `WingedLine` — Prélèvement avec une aiguille à ailettes (repère 1100 × 520) : la peau et la veine à gauche, les ailettes, la longue tubulure et, à droite, le corps de pompe avec un tube couché.

## `ui.tsx`

- `clamp`
- `useSoft` — Spring vif mais amorti (léger micro-rebond seulement si `bounce`).
- `Enter` — Apparition progressive : fondu + léger glissement + scale subtil.
- `Box` — Bloc positionné en absolu (coordonnées de la grille 1080 × 1920).
- `Brush` — Coup de pinceau rose (surlignage de la charte), révélé de gauche à droite.
- `Kicker` — Sur-titre : « CONSTANTE 1/5 ».
- `Title` — Titre : apparition mot à mot.
- `Card` — Carte : surface blanc cassé, bord bleu clair, ombre douce.
- `Chip` — Pastille d'information.
- `Progress` — Progression : une pastille par étape, la courante s'allonge.

## `urine.tsx`
Briques « diurèse » réutilisables : normes adulte (zones), bocal gradué qui se remplit goutte à goutte, horloge « 24 h », cadence des gouttes selon le volume, appareil urinaire (reins → uretères → vessie).

- `DIU_ZONES` — Normes adulte (liste fournie) : anurie < 100 · oligurie < 400 · normodiurèse 600 – 2000 · polyurie > 2500 à 3000 ml/24 h.
- `JAR_MAX`
- `Jar` — Bocal gradué de recueil des urines (24 h) : le niveau suit la diurèse, les gouttes tombent du tuyau.
- `Clock24` — Petite horloge « 24 h » dont l'aiguille fait le tour du cadran.
- `dropTimes` — Instants des gouttes : la cadence suit le volume (beaucoup d'urine = goutte à goutte rapide).
- `UrinarySystem` — Appareil urinaire de face : vaisseau (sang) → reins qui filtrent → uretères (gouttes) → vessie qui se remplit.

## `wound.tsx`
Plaies : coupe de peau en couches (épiderme, derme, hypoderme, muscle, os) où l'on creuse une plaie de forme et de profondeur variables (éraflure, coupure, déchirure, piqûre, morsure, cratère d'escarre, incision suturée), brûlure par degrés (rougeur, phlyctène, peau carbonisée), nerfs et douleur, microbes qui entrent, doigt qui appuie ; escarre écrasée entre l'os et le matelas (`Squeeze`), patient couché et ses points d'appui (`LyingBody`), jambe de profil (varices, ulcère, plaie du pied diabétique, escarre du talon : `LowerLeg`), doigt et coupure de papier (`Finger`), objets qui blessent (`WoundTool`) et petits pictos de gravité. Couleurs de la marque uniquement.

- `SKIN` — Coupe de peau (repère 900 × 500) : surface à y 60, puis épiderme, derme, hypoderme, muscle, os.
- `depthY` — profondeur 0 → 5 (rien, épiderme, derme, hypoderme, muscle, os) → y du fond de la plaie
- `LAYERS`
- `WoundShape`
- `SkinBlockProps`
- `SkinBlock` — Coupe de peau animée.
- `SkinLabels` — Étiquettes des couches (à poser par-dessus le bloc, mêmes x / y / largeur).
- `Squeeze` — Repère 900 × 500 : os (sacrum) en haut qui appuie, tissus écrasés, matelas en bas.
- `LYING_PTS` — Repère 900 × 300 : patient couché sur le dos (de profil), tête à gauche.
- `LyingPoint`
- `LyingBody`
- `LEG_PTS` — Repère 500 × 700 : jambe droite de profil (orteils à droite).
- `LowerLeg`
- `Finger` — Repère 520 × 260 : index tendu vers la droite ; `cut` : coupure de papier ; `heal` : elle se referme.
- `ToolKind` — Repère 520 × 260 : index tendu vers la droite ; `cut` : coupure de papier ; `heal` : elle se referme. */ export const Finger: React.FC<{width?: number; cut: number; heal?: number}> = ({width = 520, cut, heal = 0}) => { const F = 'M0 64…
- `WoundTool` — Objet (repère 200 × 200, centré).
- `DepthGlyph` — Objet (repère 200 × 200, centré).
- `WideGlyph`
- `GermGlyph`
- `ZoneGlyph`
- `SkinBox` — Coupe de peau posée en (x, y), largeur w.
- `skinPt` — point de la coupe (repère 900 × 500) → coordonnées du socle
- `SkinAt`

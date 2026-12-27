# BACKLOG

Backlog initial de **100 micro-tâches**. Chaque fiche contient un périmètre, des dépendances, des tests et des critères mesurables. Les statuts seront mis à jour uniquement après vérification.

## Lecture des statuts

- **validée** : critère vérifié par une preuve documentée.
- **en cours** : travail actif, non terminé.
- **prête** : dépendances satisfaites, tâche prête à démarrer.
- **à tester** : implémentation présente dans le draft, validation encore nécessaire.
- **à planifier** : travail non commencé.
- **bloquée** : dépendance ou décision externe empêche le démarrage.

Calcul général : **100 − 4 validées − 53 bloquées = 43 tâches non validées et non bloquées**. Les 43 comprennent 1 en cours, 11 à tester, 2 prêtes et 29 à planifier.

## P1 — Fondations et conduite

**8 fiches.**

### P1-001 — Audit de l’architecture existante
- IDENTIFIANT : `P1-001`
- NOM : Audit de l’architecture existante
- OBJECTIF : Documenter les modules et vérifier que la Phase 1 est bien présente sur main.
- EXPLICATION : Documenter les modules et vérifier que la Phase 1 est bien présente sur main. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : aucune
- FICHIERS CONCERNÉS : src/, package.json, README.md
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Audit de l’architecture existante.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Documenter les modules et vérifier que la Phase 1 est bien présente sur main.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Documenter les modules et vérifier que la Phase 1 est bien présente sur main. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : moyenne
- STATUT : validée

### P1-002 — Vérifier compilation et build de main
- IDENTIFIANT : `P1-002`
- NOM : Vérifier compilation et build de main
- OBJECTIF : Exécuter TypeScript strict et Vite build sur main et consigner le résultat.
- EXPLICATION : Exécuter TypeScript strict et Vite build sur main et consigner le résultat. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-001
- FICHIERS CONCERNÉS : package.json, tsconfig.json, .github/workflows/ci.yml
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Vérifier compilation et build de main.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Exécuter TypeScript strict et Vite build sur main et consigner le résultat.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Exécuter TypeScript strict et Vite build sur main et consigner le résultat. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : faible
- STATUT : validée

### P1-003 — Tester les checkpoints et le chrono
- IDENTIFIANT : `P1-003`
- NOM : Tester les checkpoints et le chrono
- OBJECTIF : Couvrir les franchissements avant/arrière, les tours valides et les resets par des tests automatisés.
- EXPLICATION : Couvrir les franchissements avant/arrière, les tours valides et les resets par des tests automatisés. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-002
- FICHIERS CONCERNÉS : src/game/race.ts, tests/
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Tester les checkpoints et le chrono.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Couvrir les franchissements avant/arrière, les tours valides et les resets par des tests automatisés.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Couvrir les franchissements avant/arrière, les tours valides et les resets par des tests automatisés. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : élevée
- STATUT : prête

### P1-004 — Tester le modèle de conduite
- IDENTIFIANT : `P1-004`
- NOM : Tester le modèle de conduite
- OBJECTIF : Mesurer accélération, freinage, sous-virage et adhérence sur l’herbe avec des scénarios déterministes.
- EXPLICATION : Mesurer accélération, freinage, sous-virage et adhérence sur l’herbe avec des scénarios déterministes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-002
- FICHIERS CONCERNÉS : src/game/car.ts, src/game/config.ts, tests/
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Tester le modèle de conduite.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Mesurer accélération, freinage, sous-virage et adhérence sur l’herbe avec des scénarios déterministes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Mesurer accélération, freinage, sous-virage et adhérence sur l’herbe avec des scénarios déterministes. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : élevée
- STATUT : prête

### P1-005 — Valider les trois IA sur trois tours
- IDENTIFIANT : `P1-005`
- NOM : Valider les trois IA sur trois tours
- OBJECTIF : Vérifier par simulation que les trois IA terminent sans position invalide.
- EXPLICATION : Vérifier par simulation que les trois IA terminent sans position invalide. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-001
- FICHIERS CONCERNÉS : src/game/ai.ts, src/game/track.ts, tests/
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Valider les trois IA sur trois tours.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Vérifier par simulation que les trois IA terminent sans position invalide.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier par simulation que les trois IA terminent sans position invalide. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : moyenne
- STATUT : validée

### P1-006 — Mesurer les performances cible
- IDENTIFIANT : `P1-006`
- NOM : Mesurer les performances cible
- OBJECTIF : Mesurer frame time, draw calls et FPS sur plusieurs configurations de test.
- EXPLICATION : Mesurer frame time, draw calls et FPS sur plusieurs configurations de test. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-002
- FICHIERS CONCERNÉS : src/main.ts, src/game/config.ts, src/engine/
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Mesurer les performances cible.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Mesurer frame time, draw calls et FPS sur plusieurs configurations de test.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Mesurer frame time, draw calls et FPS sur plusieurs configurations de test. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : élevée
- STATUT : à tester

### P1-007 — Contrôler visuellement HUD et caméras
- IDENTIFIANT : `P1-007`
- NOM : Contrôler visuellement HUD et caméras
- OBJECTIF : Documenter un essai visuel des caméras, du HUD et du redimensionnement.
- EXPLICATION : Documenter un essai visuel des caméras, du HUD et du redimensionnement. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-002
- FICHIERS CONCERNÉS : src/engine/camera.ts, src/ui/hud.ts, src/style.css, index.html
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Contrôler visuellement HUD et caméras.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Documenter un essai visuel des caméras, du HUD et du redimensionnement.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Documenter un essai visuel des caméras, du HUD et du redimensionnement. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P1-008 — Rédiger l’architecture et le suivi projet
- IDENTIFIANT : `P1-008`
- NOM : Rédiger l’architecture et le suivi projet
- OBJECTIF : Créer les sept documents de gestion et le tableau de bord d’audit.
- EXPLICATION : Créer les sept documents de gestion et le tableau de bord d’audit. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-001
- FICHIERS CONCERNÉS : ROADMAP.md, BACKLOG.md, ARCHITECTURE.md, TECHNICAL_DECISIONS.md, TEST_PLAN.md, PROGRESS.md, CHANGELOG.md
- IMPLÉMENTATION : Inspecter le module existant, ajouter un périmètre de test ciblé et intégrer sans modifier la physique ou le rendu non concernés. Appliquer précisément : Rédiger l’architecture et le suivi projet.
- TESTS : Tests unitaires et simulations déterministes ; distinguer les essais visuels. Vérification ciblée : Créer les sept documents de gestion et le tableau de bord d’audit.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Créer les sept documents de gestion et le tableau de bord d’audit. TypeScript strict, tests existants et build restent verts.
- RISQUES : Régression de la conduite ou faux positif de test ; conserver les scénarios Phase 1.
- DIFFICULTÉ : faible
- STATUT : validée

## P2 — Structure du jeu et week-end de Grand Prix

**20 fiches.**

### P2-001 — Auditer et finaliser la PR Phase 2
- IDENTIFIANT : `P2-001`
- NOM : Auditer et finaliser la PR Phase 2
- OBJECTIF : Vérifier le draft, ses tests et ses limites avant toute fusion.
- EXPLICATION : Vérifier le draft, ses tests et ses limites avant toute fusion. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P1-001
- FICHIERS CONCERNÉS : PR #2, src/, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Auditer et finaliser la PR Phase 2.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier le draft, ses tests et ses limites avant toute fusion.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier le draft, ses tests et ses limites avant toute fusion. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : en cours

### P2-002 — Contrôler le menu principal
- IDENTIFIANT : `P2-002`
- NOM : Contrôler le menu principal
- OBJECTIF : Vérifier navigation, lisibilité et transitions des trois onglets.
- EXPLICATION : Vérifier navigation, lisibilité et transitions des trois onglets. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-001
- FICHIERS CONCERNÉS : index.html, src/ui/menu.ts, src/style.css, src/main.ts
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler le menu principal.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier navigation, lisibilité et transitions des trois onglets.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier navigation, lisibilité et transitions des trois onglets. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-003 — Contrôler la sélection des circuits
- IDENTIFIANT : `P2-003`
- NOM : Contrôler la sélection des circuits
- OBJECTIF : Vérifier que les quatre circuits sont sélectionnables et chargés dans une session.
- EXPLICATION : Vérifier que les quatre circuits sont sélectionnables et chargés dans une session. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-002
- FICHIERS CONCERNÉS : src/game/trackDefinitions.ts, src/game/session.ts, src/ui/menu.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler la sélection des circuits.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier que les quatre circuits sont sélectionnables et chargés dans une session.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier que les quatre circuits sont sélectionnables et chargés dans une session. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-004 — Ajouter sélection voitures et pilotes
- IDENTIFIANT : `P2-004`
- NOM : Ajouter sélection voitures et pilotes
- OBJECTIF : Permettre le choix d’une monoplace et d’un pilote avec données persistantes.
- EXPLICATION : Permettre le choix d’une monoplace et d’un pilote avec données persistantes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-003
- FICHIERS CONCERNÉS : src/game/drivers.ts, src/ui/menu.ts, src/game/storage.ts
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Ajouter sélection voitures et pilotes.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Permettre le choix d’une monoplace et d’un pilote avec données persistantes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre le choix d’une monoplace et d’un pilote avec données persistantes. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-005 — Contrôler configuration 5 à 10 tours
- IDENTIFIANT : `P2-005`
- NOM : Contrôler configuration 5 à 10 tours
- OBJECTIF : Vérifier que les tours choisis pilotent joueur, IA et chrono.
- EXPLICATION : Vérifier que les tours choisis pilotent joueur, IA et chrono. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-003
- FICHIERS CONCERNÉS : src/game/settings.ts, src/game/race.ts, src/game/ai.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler configuration 5 à 10 tours.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier que les tours choisis pilotent joueur, IA et chrono.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier que les tours choisis pilotent joueur, IA et chrono. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-006 — Contrôler difficulté et assistances
- IDENTIFIANT : `P2-006`
- NOM : Contrôler difficulté et assistances
- OBJECTIF : Vérifier les multiplicateurs et les effets mesurables OFF/NORMAL/FULL.
- EXPLICATION : Vérifier les multiplicateurs et les effets mesurables OFF/NORMAL/FULL. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-005
- FICHIERS CONCERNÉS : src/game/car.ts, src/game/session.ts, src/game/settings.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler difficulté et assistances.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier les multiplicateurs et les effets mesurables OFF/NORMAL/FULL.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier les multiplicateurs et les effets mesurables OFF/NORMAL/FULL. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à tester

### P2-007 — Créer les essais libres
- IDENTIFIANT : `P2-007`
- NOM : Créer les essais libres
- OBJECTIF : Ajouter un mode d’essais sans qualification ni limitation de tours.
- EXPLICATION : Ajouter un mode d’essais sans qualification ni limitation de tours. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-005
- FICHIERS CONCERNÉS : src/game/weekend/, src/game/session.ts, src/game/race.ts
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Créer les essais libres.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Ajouter un mode d’essais sans qualification ni limitation de tours.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Ajouter un mode d’essais sans qualification ni limitation de tours. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-008 — Chronométrer les essais
- IDENTIFIANT : `P2-008`
- NOM : Chronométrer les essais
- OBJECTIF : Enregistrer tours, meilleurs temps et sorties d’essais.
- EXPLICATION : Enregistrer tours, meilleurs temps et sorties d’essais. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-007
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/weekend/, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Chronométrer les essais.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Enregistrer tours, meilleurs temps et sorties d’essais.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Enregistrer tours, meilleurs temps et sorties d’essais. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à planifier

### P2-009 — Créer Q1
- IDENTIFIANT : `P2-009`
- NOM : Créer Q1
- OBJECTIF : Organiser une séance Q1 avec éliminations et chronométrage précis.
- EXPLICATION : Organiser une séance Q1 avec éliminations et chronométrage précis. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-008
- FICHIERS CONCERNÉS : src/game/weekend/, src/game/race.ts, src/ui/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Créer Q1.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Organiser une séance Q1 avec éliminations et chronométrage précis.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Organiser une séance Q1 avec éliminations et chronométrage précis. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-010 — Créer Q2
- IDENTIFIANT : `P2-010`
- NOM : Créer Q2
- OBJECTIF : Organiser Q2 avec les pilotes qualifiés et une grille provisoire.
- EXPLICATION : Organiser Q2 avec les pilotes qualifiés et une grille provisoire. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-009
- FICHIERS CONCERNÉS : src/game/weekend/, src/game/race.ts, src/ui/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Créer Q2.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Organiser Q2 avec les pilotes qualifiés et une grille provisoire.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Organiser Q2 avec les pilotes qualifiés et une grille provisoire. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-011 — Créer Q3
- IDENTIFIANT : `P2-011`
- NOM : Créer Q3
- OBJECTIF : Organiser Q3 et déterminer le pole position.
- EXPLICATION : Organiser Q3 et déterminer le pole position. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-010
- FICHIERS CONCERNÉS : src/game/weekend/, src/game/race.ts, src/ui/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Créer Q3.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Organiser Q3 et déterminer le pole position.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Organiser Q3 et déterminer le pole position. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-012 — Classer les qualifications
- IDENTIFIANT : `P2-012`
- NOM : Classer les qualifications
- OBJECTIF : Produire un classement fiable des temps et des écarts.
- EXPLICATION : Produire un classement fiable des temps et des écarts. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-009,P2-010,P2-011
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/weekend/, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Classer les qualifications.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Produire un classement fiable des temps et des écarts.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Produire un classement fiable des temps et des écarts. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-013 — Construire la grille de départ
- IDENTIFIANT : `P2-013`
- NOM : Construire la grille de départ
- OBJECTIF : Placer les voitures selon le classement des qualifications.
- EXPLICATION : Placer les voitures selon le classement des qualifications. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-012
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/session.ts, src/game/track.ts
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Construire la grille de départ.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Placer les voitures selon le classement des qualifications.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Placer les voitures selon le classement des qualifications. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P2-014 — Contrôler les cinq feux
- IDENTIFIANT : `P2-014`
- NOM : Contrôler les cinq feux
- OBJECTIF : Vérifier allumage progressif, extinction et libération synchronisée.
- EXPLICATION : Vérifier allumage progressif, extinction et libération synchronisée. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-005
- FICHIERS CONCERNÉS : src/game/race.ts, src/ui/hud.ts, index.html, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler les cinq feux.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier allumage progressif, extinction et libération synchronisée.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier allumage progressif, extinction et libération synchronisée. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-015 — Contrôler classement et résultats
- IDENTIFIANT : `P2-015`
- NOM : Contrôler classement et résultats
- OBJECTIF : Vérifier temps, écuries, meilleurs tours, écarts et position.
- EXPLICATION : Vérifier temps, écuries, meilleurs tours, écarts et position. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-014
- FICHIERS CONCERNÉS : src/game/race.ts, src/ui/hud.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler classement et résultats.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier temps, écuries, meilleurs tours, écarts et position.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier temps, écuries, meilleurs tours, écarts et position. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-016 — Contrôler contre-la-montre et sauvegarde
- IDENTIFIANT : `P2-016`
- NOM : Contrôler contre-la-montre et sauvegarde
- OBJECTIF : Vérifier session solo, meilleur tour par circuit et rechargement.
- EXPLICATION : Vérifier session solo, meilleur tour par circuit et rechargement. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-003,P2-005
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/storage.ts, src/ui/menu.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler contre-la-montre et sauvegarde.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier session solo, meilleur tour par circuit et rechargement.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier session solo, meilleur tour par circuit et rechargement. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-017 — Intégrer la machine à états du week-end
- IDENTIFIANT : `P2-017`
- NOM : Intégrer la machine à états du week-end
- OBJECTIF : Relier essais, Q1/Q2/Q3, grille, départ, course et résultats sans blocage.
- EXPLICATION : Relier essais, Q1/Q2/Q3, grille, départ, course et résultats sans blocage. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-001,P2-004,P2-007,P2-012,P2-013,P2-014,P2-015
- FICHIERS CONCERNÉS : src/game/weekend/, src/game/session.ts, src/main.ts
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Intégrer la machine à états du week-end.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Relier essais, Q1/Q2/Q3, grille, départ, course et résultats sans blocage.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Relier essais, Q1/Q2/Q3, grille, départ, course et résultats sans blocage. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P2-018 — Contrôler paramètres persistants
- IDENTIFIANT : `P2-018`
- NOM : Contrôler paramètres persistants
- OBJECTIF : Vérifier assistances, difficulté, tours et réinitialisation après rechargement.
- EXPLICATION : Vérifier assistances, difficulté, tours et réinitialisation après rechargement. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-006
- FICHIERS CONCERNÉS : src/game/storage.ts, src/ui/menu.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler paramètres persistants.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier assistances, difficulté, tours et réinitialisation après rechargement.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier assistances, difficulté, tours et réinitialisation après rechargement. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-019 — Contrôler Rejouer et Menu principal
- IDENTIFIANT : `P2-019`
- NOM : Contrôler Rejouer et Menu principal
- OBJECTIF : Vérifier réinitialisation complète et retour sans fuite de ressources.
- EXPLICATION : Vérifier réinitialisation complète et retour sans fuite de ressources. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-015
- FICHIERS CONCERNÉS : src/ui/hud.ts, src/game/session.ts, src/main.ts, tests/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Contrôler Rejouer et Menu principal.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Vérifier réinitialisation complète et retour sans fuite de ressources.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier réinitialisation complète et retour sans fuite de ressources. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : moyenne
- STATUT : à tester

### P2-020 — Tester le week-end de bout en bout
- IDENTIFIANT : `P2-020`
- NOM : Tester le week-end de bout en bout
- OBJECTIF : Simuler un week-end complet et vérifier transitions, grille et résultats.
- EXPLICATION : Simuler un week-end complet et vérifier transitions, grille et résultats. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-017
- FICHIERS CONCERNÉS : tests/weekend/, src/game/weekend/
- IMPLÉMENTATION : Étendre la session et la machine à états existante, conserver Course rapide et contre-la-montre, puis documenter les transitions. Appliquer précisément : Tester le week-end de bout en bout.
- TESTS : Tests d’intégration des sessions et simulations de week-end ; essai visuel du menu. Vérification ciblée : Simuler un week-end complet et vérifier transitions, grille et résultats.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Simuler un week-end complet et vérifier transitions, grille et résultats. TypeScript strict, tests existants et build restent verts.
- RISQUES : Conflit avec la PR #2 non fusionnée ou transition d’écran bloquée ; vérifier la branche avant modification.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

## P3 — Simulation automobile avancée

**20 fiches.**

### P3-PNEU-001 — Modéliser pneus et composés
- IDENTIFIANT : `P3-PNEU-001`
- NOM : Modéliser pneus et composés
- OBJECTIF : Définir composé, température, pression, usure et adhérence dans des données typées.
- EXPLICATION : Définir composé, température, pression, usure et adhérence dans des données typées. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/tires.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser pneus et composés.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Définir composé, température, pression, usure et adhérence dans des données typées.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir composé, température, pression, usure et adhérence dans des données typées. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-PNEU-002 — Modéliser température et pression
- IDENTIFIANT : `P3-PNEU-002`
- NOM : Modéliser température et pression
- OBJECTIF : Calculer température et pression avec refroidissement et style de conduite.
- EXPLICATION : Calculer température et pression avec refroidissement et style de conduite. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-001
- FICHIERS CONCERNÉS : src/game/vehicle/, src/game/car.ts, src/game/config.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser température et pression.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Calculer température et pression avec refroidissement et style de conduite.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Calculer température et pression avec refroidissement et style de conduite. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-PNEU-003 — Modéliser usure et dégradation
- IDENTIFIANT : `P3-PNEU-003`
- NOM : Modéliser usure et dégradation
- OBJECTIF : Faire évoluer l’usure sur plusieurs tours selon les sollicitations.
- EXPLICATION : Faire évoluer l’usure sur plusieurs tours selon les sollicitations. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-002
- FICHIERS CONCERNÉS : src/game/vehicle/, src/game/car.ts, src/game/config.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser usure et dégradation.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Faire évoluer l’usure sur plusieurs tours selon les sollicitations.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Faire évoluer l’usure sur plusieurs tours selon les sollicitations. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-PNEU-004 — Connecter pneus à la physique
- IDENTIFIANT : `P3-PNEU-004`
- NOM : Connecter pneus à la physique
- OBJECTIF : Modifier adhérence et sous-virage selon l’état des pneus sans casser le mode OFF.
- EXPLICATION : Modifier adhérence et sous-virage selon l’état des pneus sans casser le mode OFF. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-003
- FICHIERS CONCERNÉS : src/game/tires.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Connecter pneus à la physique.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Modifier adhérence et sous-virage selon l’état des pneus sans casser le mode OFF.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Modifier adhérence et sous-virage selon l’état des pneus sans casser le mode OFF. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-PNEU-005 — Afficher et sauvegarder les pneus
- IDENTIFIANT : `P3-PNEU-005`
- NOM : Afficher et sauvegarder les pneus
- OBJECTIF : Afficher l’état des pneus et données persistées avec validation.
- EXPLICATION : Afficher l’état des pneus et données persistées avec validation. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-004
- FICHIERS CONCERNÉS : src/ui/hud.ts, src/game/storage.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Afficher et sauvegarder les pneus.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Afficher l’état des pneus et données persistées avec validation.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Afficher l’état des pneus et données persistées avec validation. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : moyenne
- STATUT : à planifier

### P3-PNEU-006 — Tester système pneus complet
- IDENTIFIANT : `P3-PNEU-006`
- NOM : Tester système pneus complet
- OBJECTIF : Vérifier montée en température, usure, adhérence et performances.
- EXPLICATION : Vérifier montée en température, usure, adhérence et performances. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-005
- FICHIERS CONCERNÉS : tests/, src/game/tires.ts
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Tester système pneus complet.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Vérifier montée en température, usure, adhérence et performances.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier montée en température, usure, adhérence et performances. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-FUEL-001 — Modéliser réservoir, consommation et poids
- IDENTIFIANT : `P3-FUEL-001`
- NOM : Modéliser réservoir, consommation et poids
- OBJECTIF : Calculer masse et consommation avec influence mesurable sur la performance.
- EXPLICATION : Calculer masse et consommation avec influence mesurable sur la performance. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/fuel.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser réservoir, consommation et poids.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Calculer masse et consommation avec influence mesurable sur la performance.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Calculer masse et consommation avec influence mesurable sur la performance. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-FUEL-002 — Modéliser récupération et déploiement d’énergie
- IDENTIFIANT : `P3-FUEL-002`
- NOM : Modéliser récupération et déploiement d’énergie
- OBJECTIF : Intégrer récupération et déploiement avec limites d’énergie.
- EXPLICATION : Intégrer récupération et déploiement avec limites d’énergie. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-FUEL-001
- FICHIERS CONCERNÉS : src/game/energy.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser récupération et déploiement d’énergie.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Intégrer récupération et déploiement avec limites d’énergie.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Intégrer récupération et déploiement avec limites d’énergie. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-FUEL-003 — Gérer la puissance et l’énergie
- IDENTIFIANT : `P3-FUEL-003`
- NOM : Gérer la puissance et l’énergie
- OBJECTIF : Adapter la courbe de puissance à l’énergie disponible et au poids.
- EXPLICATION : Adapter la courbe de puissance à l’énergie disponible et au poids. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-FUEL-002
- FICHIERS CONCERNÉS : src/game/energy.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Gérer la puissance et l’énergie.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Adapter la courbe de puissance à l’énergie disponible et au poids.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Adapter la courbe de puissance à l’énergie disponible et au poids. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-FUEL-004 — Persister et tester l’énergie
- IDENTIFIANT : `P3-FUEL-004`
- NOM : Persister et tester l’énergie
- OBJECTIF : Sauvegarder l’état énergie et vérifier consommation, récupération et non-régression.
- EXPLICATION : Sauvegarder l’état énergie et vérifier consommation, récupération et non-régression. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-FUEL-003
- FICHIERS CONCERNÉS : src/game/storage.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Persister et tester l’énergie.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Sauvegarder l’état énergie et vérifier consommation, récupération et non-régression.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Sauvegarder l’état énergie et vérifier consommation, récupération et non-régression. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : moyenne
- STATUT : à planifier

### P3-DMG-001 — Détecter impacts et ailerons
- IDENTIFIANT : `P3-DMG-001`
- NOM : Détecter impacts et ailerons
- OBJECTIF : Détecter les impacts et modéliser les dégâts des ailerons avant et arrière.
- EXPLICATION : Détecter les impacts et modéliser les dégâts des ailerons avant et arrière. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/damage.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Détecter impacts et ailerons.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Détecter les impacts et modéliser les dégâts des ailerons avant et arrière.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Détecter les impacts et modéliser les dégâts des ailerons avant et arrière. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-DMG-002 — Modéliser suspensions, roues et crevaisons
- IDENTIFIANT : `P3-DMG-002`
- NOM : Modéliser suspensions, roues et crevaisons
- OBJECTIF : Associer impacts aux suspensions, roues et crevaisons avec effets physiques.
- EXPLICATION : Associer impacts aux suspensions, roues et crevaisons avec effets physiques. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-DMG-001
- FICHIERS CONCERNÉS : src/game/damage.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser suspensions, roues et crevaisons.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Associer impacts aux suspensions, roues et crevaisons avec effets physiques.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Associer impacts aux suspensions, roues et crevaisons avec effets physiques. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-DMG-003 — Modéliser moteur et conséquences physiques
- IDENTIFIANT : `P3-DMG-003`
- NOM : Modéliser moteur et conséquences physiques
- OBJECTIF : Introduire dégâts moteur et conséquences mesurables sur puissance et maniabilité.
- EXPLICATION : Introduire dégâts moteur et conséquences mesurables sur puissance et maniabilité. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-DMG-002
- FICHIERS CONCERNÉS : src/game/damage.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser moteur et conséquences physiques.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Introduire dégâts moteur et conséquences mesurables sur puissance et maniabilité.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Introduire dégâts moteur et conséquences mesurables sur puissance et maniabilité. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-DMG-004 — Implémenter réparations et tests
- IDENTIFIANT : `P3-DMG-004`
- NOM : Implémenter réparations et tests
- OBJECTIF : Permettre les réparations aux stands et vérifier leurs coûts et effets.
- EXPLICATION : Permettre les réparations aux stands et vérifier leurs coûts et effets. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-DMG-003
- FICHIERS CONCERNÉS : src/game/damage.ts, src/game/strategy.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Implémenter réparations et tests.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Permettre les réparations aux stands et vérifier leurs coûts et effets.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre les réparations aux stands et vérifier leurs coûts et effets. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-SETUP-001 — Régler ailerons, suspension et hauteur de caisse
- IDENTIFIANT : `P3-SETUP-001`
- NOM : Régler ailerons, suspension et hauteur de caisse
- OBJECTIF : Relier ces réglages à l’appui, à la stabilité et à la vitesse de passage en virage.
- EXPLICATION : Relier ces réglages à l’appui, à la stabilité et à la vitesse de passage en virage. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/setup.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Régler ailerons, suspension et hauteur de caisse.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Relier ces réglages à l’appui, à la stabilité et à la vitesse de passage en virage.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Relier ces réglages à l’appui, à la stabilité et à la vitesse de passage en virage. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-SETUP-002 — Régler différentiel, freinage et géométrie
- IDENTIFIANT : `P3-SETUP-002`
- NOM : Régler différentiel, freinage et géométrie
- OBJECTIF : Modéliser différentiel, répartition de freinage, géométrie des roues et pression des pneus.
- EXPLICATION : Modéliser différentiel, répartition de freinage, géométrie des roues et pression des pneus. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-SETUP-001
- FICHIERS CONCERNÉS : src/game/setup.ts, src/game/tires.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Régler différentiel, freinage et géométrie.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Modéliser différentiel, répartition de freinage, géométrie des roues et pression des pneus.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Modéliser différentiel, répartition de freinage, géométrie des roues et pression des pneus. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-SETUP-003 — Créer préréglages par circuit et les tester
- IDENTIFIANT : `P3-SETUP-003`
- NOM : Créer préréglages par circuit et les tester
- OBJECTIF : Fournir des préréglages adaptés à chaque circuit avec effets mesurables.
- EXPLICATION : Fournir des préréglages adaptés à chaque circuit avec effets mesurables. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-SETUP-002
- FICHIERS CONCERNÉS : src/game/setup.ts, src/game/trackDefinitions.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Créer préréglages par circuit et les tester.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Fournir des préréglages adaptés à chaque circuit avec effets mesurables.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Fournir des préréglages adaptés à chaque circuit avec effets mesurables. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : élevée
- STATUT : à planifier

### P3-STRAT-001 — Modéliser stands et temps perdu
- IDENTIFIANT : `P3-STRAT-001`
- NOM : Modéliser stands et temps perdu
- OBJECTIF : Calculer temps d’arrêt, traversée de la voie des stands et perte de position.
- EXPLICATION : Calculer temps d’arrêt, traversée de la voie des stands et perte de position. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/strategy.ts, src/game/race.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Modéliser stands et temps perdu.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Calculer temps d’arrêt, traversée de la voie des stands et perte de position.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Calculer temps d’arrêt, traversée de la voie des stands et perte de position. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-STRAT-002 — Gérer changements de pneus et réparations
- IDENTIFIANT : `P3-STRAT-002`
- NOM : Gérer changements de pneus et réparations
- OBJECTIF : Connecter stands, pneus, réparations et temps perdu.
- EXPLICATION : Connecter stands, pneus, réparations et temps perdu. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-STRAT-001,P3-DMG-004,P3-PNEU-005
- FICHIERS CONCERNÉS : src/game/strategy.ts, src/game/tires.ts, src/game/damage.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Gérer changements de pneus et réparations.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Connecter stands, pneus, réparations et temps perdu.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Connecter stands, pneus, réparations et temps perdu. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

### P3-STRAT-003 — Choisir et tester les stratégies
- IDENTIFIANT : `P3-STRAT-003`
- NOM : Choisir et tester les stratégies
- OBJECTIF : Permettre plusieurs stratégies viables et vérifier leurs effets sur course simulée.
- EXPLICATION : Permettre plusieurs stratégies viables et vérifier leurs effets sur course simulée. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-STRAT-002,P3-FUEL-004
- FICHIERS CONCERNÉS : src/game/strategy.ts, tests/
- IMPLÉMENTATION : Définir d’abord les données et contrats, connecter le système à la physique derrière une interface testable et mesurer chaque effet. Appliquer précisément : Choisir et tester les stratégies.
- TESTS : Tests de physique déterministes, mesures avant/après et tests de non-régression. Vérification ciblée : Permettre plusieurs stratégies viables et vérifier leurs effets sur course simulée.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre plusieurs stratégies viables et vérifier leurs effets sur course simulée. TypeScript strict, tests existants et build restent verts.
- RISQUES : Effet physique non mesurable ou instabilité ; introduire les modèles un par un avec mesures.
- DIFFICULTÉ : très élevée
- STATUT : à planifier

## P4 — Intelligence artificielle avancée

**14 fiches.**

### P4-001 — Définir les personnalités de pilotes
- IDENTIFIANT : `P4-001`
- NOM : Définir les personnalités de pilotes
- OBJECTIF : Modéliser agressivité, régularité, défense, dépassement, gestion des pneus et risques.
- EXPLICATION : Modéliser agressivité, régularité, défense, dépassement, gestion des pneus et risques. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020,P3-PNEU-006
- FICHIERS CONCERNÉS : src/game/ai/personality.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Définir les personnalités de pilotes.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Modéliser agressivité, régularité, défense, dépassement, gestion des pneus et risques.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Modéliser agressivité, régularité, défense, dépassement, gestion des pneus et risques. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P4-002 — Calculer trajectoires et trajectoire de course
- IDENTIFIANT : `P4-002`
- NOM : Calculer trajectoires et trajectoire de course
- OBJECTIF : Générer des trajectoires cohérentes adaptées à chaque circuit.
- EXPLICATION : Générer des trajectoires cohérentes adaptées à chaque circuit. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-001
- FICHIERS CONCERNÉS : src/game/ai/trajectory.ts, src/game/track.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Calculer trajectoires et trajectoire de course.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Générer des trajectoires cohérentes adaptées à chaque circuit.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Générer des trajectoires cohérentes adaptées à chaque circuit. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-003 — Optimiser freinage et accélération
- IDENTIFIANT : `P4-003`
- NOM : Optimiser freinage et accélération
- OBJECTIF : Calculer points de freinage et commandes d’accélération à partir de la trajectoire.
- EXPLICATION : Calculer points de freinage et commandes d’accélération à partir de la trajectoire. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-002
- FICHIERS CONCERNÉS : src/game/ai/driving.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Optimiser freinage et accélération.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Calculer points de freinage et commandes d’accélération à partir de la trajectoire.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Calculer points de freinage et commandes d’accélération à partir de la trajectoire. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-004 — Programmer les dépassements
- IDENTIFIANT : `P4-004`
- NOM : Programmer les dépassements
- OBJECTIF : Permettre des dépassements lisibles et sûrs selon position et trafic.
- EXPLICATION : Permettre des dépassements lisibles et sûrs selon position et trafic. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-003
- FICHIERS CONCERNÉS : src/game/ai/overtaking.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Programmer les dépassements.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Permettre des dépassements lisibles et sûrs selon position et trafic.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre des dépassements lisibles et sûrs selon position et trafic. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-005 — Programmer la défense de position
- IDENTIFIANT : `P4-005`
- NOM : Programmer la défense de position
- OBJECTIF : Permettre défense cohérente sans collision ni comportement aberrant.
- EXPLICATION : Permettre défense cohérente sans collision ni comportement aberrant. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-003
- FICHIERS CONCERNÉS : src/game/ai/defense.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Programmer la défense de position.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Permettre défense cohérente sans collision ni comportement aberrant.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre défense cohérente sans collision ni comportement aberrant. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P4-006 — Gérer évitement et trafic
- IDENTIFIANT : `P4-006`
- NOM : Gérer évitement et trafic
- OBJECTIF : Éviter les collisions et coordonner les interactions entre pilotes.
- EXPLICATION : Éviter les collisions et coordonner les interactions entre pilotes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-004,P4-005
- FICHIERS CONCERNÉS : src/game/ai/traffic.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Gérer évitement et trafic.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Éviter les collisions et coordonner les interactions entre pilotes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Éviter les collisions et coordonner les interactions entre pilotes. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-007 — Gérer pneus, risques et carburant
- IDENTIFIANT : `P4-007`
- NOM : Gérer pneus, risques et carburant
- OBJECTIF : Adapter rythme et risques à l’usure, au carburant et à la position.
- EXPLICATION : Adapter rythme et risques à l’usure, au carburant et à la position. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-PNEU-006,P3-FUEL-004
- FICHIERS CONCERNÉS : src/game/ai/strategy.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Gérer pneus, risques et carburant.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Adapter rythme et risques à l’usure, au carburant et à la position.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Adapter rythme et risques à l’usure, au carburant et à la position. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-008 — Réagir stands, météo et dégâts
- IDENTIFIANT : `P4-008`
- NOM : Réagir stands, météo et dégâts
- OBJECTIF : Adapter la stratégie aux stands, à la météo et aux dégâts selon les systèmes disponibles.
- EXPLICATION : Adapter la stratégie aux stands, à la météo et aux dégâts selon les systèmes disponibles. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-STRAT-003,P6-001,P3-DMG-004
- FICHIERS CONCERNÉS : src/game/ai/strategy.ts, src/game/immersion/weather.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Réagir stands, météo et dégâts.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Adapter la stratégie aux stands, à la météo et aux dégâts selon les systèmes disponibles.
- CRITÈRES D’ACCEPTATION : Critère mesurable —  Adapter stratégie aux stands, à la météo et aux dégâts selon les systèmes disponibles. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-009 — Gérer coéquipiers et consignes d’équipe
- IDENTIFIANT : `P4-009`
- NOM : Gérer coéquipiers et consignes d’équipe
- OBJECTIF : Permettre consignes d’équipe et coopération entre coéquipiers.
- EXPLICATION : Permettre consignes d’équipe et coopération entre coéquipiers. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-001,P2-020
- FICHIERS CONCERNÉS : src/game/ai/team.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Gérer coéquipiers et consignes d’équipe.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Permettre consignes d’équipe et coopération entre coéquipiers.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre consignes d’équipe et coopération entre coéquipiers. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P4-010 — Modéliser rivalités et intelligence collective
- IDENTIFIANT : `P4-010`
- NOM : Modéliser rivalités et intelligence collective
- OBJECTIF : Créer rivalités et gestion collective du trafic cohérentes.
- EXPLICATION : Créer rivalités et gestion collective du trafic cohérentes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-006,P4-009
- FICHIERS CONCERNÉS : src/game/ai/rivalry.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Modéliser rivalités et intelligence collective.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Créer rivalités et gestion collective du trafic cohérentes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Créer rivalités et gestion collective du trafic cohérentes. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P4-011 — Adapter la conduite en fin de course
- IDENTIFIANT : `P4-011`
- NOM : Adapter la conduite en fin de course
- OBJECTIF : Adapter risque, stratégie et rythme à la position et à la fin de course.
- EXPLICATION : Adapter risque, stratégie et rythme à la position et à la fin de course. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-007,P4-008
- FICHIERS CONCERNÉS : src/game/ai/adaptation.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Adapter la conduite en fin de course.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Adapter risque, stratégie et rythme à la position et à la fin de course.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Adapter risque, stratégie et rythme à la position et à la fin de course. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-012 — Choisir les arrêts aux stands
- IDENTIFIANT : `P4-012`
- NOM : Choisir les arrêts aux stands
- OBJECTIF : Permettre à l’IA de choisir ses arrêts selon pneus, carburant et position.
- EXPLICATION : Permettre à l’IA de choisir ses arrêts selon pneus, carburant et position. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-007,P3-STRAT-003
- FICHIERS CONCERNÉS : src/game/ai/strategy.ts, tests/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Choisir les arrêts aux stands.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Permettre à l’IA de choisir ses arrêts selon pneus, carburant et position.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre à l’IA de choisir ses arrêts selon pneus, carburant et position. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-013 — Tester les scénarios d’IA
- IDENTIFIANT : `P4-013`
- NOM : Tester les scénarios d’IA
- OBJECTIF : Exécuter dépassements, défense, trafic et stratégies dans des simulations reproductibles.
- EXPLICATION : Exécuter dépassements, défense, trafic et stratégies dans des simulations reproductibles. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-006,P4-012
- FICHIERS CONCERNÉS : tests/ai/, src/game/ai/
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Tester les scénarios d’IA.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Exécuter dépassements, défense, trafic et stratégies dans des simulations reproductibles.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Exécuter dépassements, défense, trafic et stratégies dans des simulations reproductibles. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P4-014 — Mesurer performances de l’IA
- IDENTIFIANT : `P4-014`
- NOM : Mesurer performances de l’IA
- OBJECTIF : Vérifier coût CPU, absence de blocage et stabilité sur courses complètes.
- EXPLICATION : Vérifier coût CPU, absence de blocage et stabilité sur courses complètes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P4-013
- FICHIERS CONCERNÉS : src/game/ai/, src/main.ts, src/game/config.ts
- IMPLÉMENTATION : Séparer le cerveau du pilote de la suivi de spline, utiliser des scénarios déterministes et conserver une IA de secours stable. Appliquer précisément : Mesurer performances de l’IA.
- TESTS : Scénarios d’IA reproductibles, tests de trafic et simulations de course. Vérification ciblée : Vérifier coût CPU, absence de blocage et stabilité sur courses complètes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier coût CPU, absence de blocage et stabilité sur courses complètes. TypeScript strict, tests existants et build restent verts.
- RISQUES : IA bloquée ou comportements aberrants ; conserver la suivi de spline comme solution de repli.
- DIFFICULTÉ : élevée
- STATUT : bloquée

## P5 — Carrière et championnat

**16 fiches.**

### P5-001 — Créer l’identité du pilote
- IDENTIFIANT : `P5-001`
- NOM : Créer l’identité du pilote
- OBJECTIF : Définir identité, numéro et nationalité du pilote de carrière.
- EXPLICATION : Définir identité, numéro et nationalité du pilote de carrière. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020
- FICHIERS CONCERNÉS : src/game/career/pilot.ts, src/game/storage.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Créer l’identité du pilote.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Définir identité, numéro et nationalité du pilote de carrière.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir identité, numéro et nationalité du pilote de carrière. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-002 — Créer apparence et statistiques
- IDENTIFIANT : `P5-002`
- NOM : Créer apparence et statistiques
- OBJECTIF : Définir apparence et statistiques influençant le pilotage ou la carrière.
- EXPLICATION : Définir apparence et statistiques influençant le pilotage ou la carrière. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-001
- FICHIERS CONCERNÉS : src/game/career/pilot.ts, src/ui/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Créer apparence et statistiques.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Définir apparence et statistiques influençant le pilotage ou la carrière.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir apparence et statistiques influençant le pilotage ou la carrière. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-003 — Créer les écuries
- IDENTIFIANT : `P5-003`
- NOM : Créer les écuries
- OBJECTIF : Définir identité et performance des écuries.
- EXPLICATION : Définir identité et performance des écuries. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-001
- FICHIERS CONCERNÉS : src/game/career/team.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Créer les écuries.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Définir identité et performance des écuries.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir identité et performance des écuries. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-004 — Modéliser budget, personnel et objectifs
- IDENTIFIANT : `P5-004`
- NOM : Modéliser budget, personnel et objectifs
- OBJECTIF : Ajouter budget, personnel et objectifs aux écuries.
- EXPLICATION : Ajouter budget, personnel et objectifs aux écuries. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-003
- FICHIERS CONCERNÉS : src/game/career/team.ts, src/game/career/economy.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Modéliser budget, personnel et objectifs.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Ajouter budget, personnel et objectifs aux écuries.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Ajouter budget, personnel et objectifs aux écuries. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-005 — Démarrer la carrière et les contrats
- IDENTIFIANT : `P5-005`
- NOM : Démarrer la carrière et les contrats
- OBJECTIF : Permettre début de carrière, contrats initiaux et état de carrière persistant.
- EXPLICATION : Permettre début de carrière, contrats initiaux et état de carrière persistant. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-002,P5-004
- FICHIERS CONCERNÉS : src/game/career/career.ts, src/game/storage.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Démarrer la carrière et les contrats.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Permettre début de carrière, contrats initiaux et état de carrière persistant.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre début de carrière, contrats initiaux et état de carrière persistant. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-006 — Implémenter négociations et transferts
- IDENTIFIANT : `P5-006`
- NOM : Implémenter négociations et transferts
- OBJECTIF : Permettre négociations, transfers et changement d’écurie.
- EXPLICATION : Permettre négociations, transfers et changement d’écurie. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-005
- FICHIERS CONCERNÉS : src/game/career/contracts.ts, tests/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Implémenter négociations et transferts.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Permettre négociations, transfers et changement d’écurie.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre négociations, transfers et changement d’écurie. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-007 — Gérer réputation, progression et rivalités
- IDENTIFIANT : `P5-007`
- NOM : Gérer réputation, progression et rivalités
- OBJECTIF : Faire évoluer réputation, progression et rivalités.
- EXPLICATION : Faire évoluer réputation, progression et rivalités. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-006
- FICHIERS CONCERNÉS : src/game/career/progression.ts, tests/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Gérer réputation, progression et rivalités.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Faire évoluer réputation, progression et rivalités.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Faire évoluer réputation, progression et rivalités. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-008 — Créer le calendrier
- IDENTIFIANT : `P5-008`
- NOM : Créer le calendrier
- OBJECTIF : Définir un calendrier de Grands Prix utilisant les circuits disponibles.
- EXPLICATION : Définir un calendrier de Grands Prix utilisant les circuits disponibles. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-003
- FICHIERS CONCERNÉS : src/game/career/calendar.ts, src/game/trackDefinitions.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Créer le calendrier.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Définir un calendrier de Grands Prix utilisant les circuits disponibles.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir un calendrier de Grands Prix utilisant les circuits disponibles. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-009 — Définir le système de points
- IDENTIFIANT : `P5-009`
- NOM : Définir le système de points
- OBJECTIF : Implémenter un système de points configurable et testé.
- EXPLICATION : Implémenter un système de points configurable et testé. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-008
- FICHIERS CONCERNÉS : src/game/career/championship.ts, tests/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Définir le système de points.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Implémenter un système de points configurable et testé.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Implémenter un système de points configurable et testé. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-010 — Calculer le classement pilotes
- IDENTIFIANT : `P5-010`
- NOM : Calculer le classement pilotes
- OBJECTIF : Produire classement pilotes à jour après chaque épreuve.
- EXPLICATION : Produire classement pilotes à jour après chaque épreuve. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-009
- FICHIERS CONCERNÉS : src/game/career/championship.ts, src/ui/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Calculer le classement pilotes.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Produire classement pilotes à jour après chaque épreuve.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Produire classement pilotes à jour après chaque épreuve. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P5-011 — Calculer constructeurs et historique
- IDENTIFIANT : `P5-011`
- NOM : Calculer constructeurs et historique
- OBJECTIF : Produire classement constructeurs et historique des résultats.
- EXPLICATION : Produire classement constructeurs et historique des résultats. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-010
- FICHIERS CONCERNÉS : src/game/career/championship.ts, tests/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Calculer constructeurs et historique.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Produire classement constructeurs et historique des résultats.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Produire classement constructeurs et historique des résultats. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-012 — Gérer saisons et palmarès
- IDENTIFIANT : `P5-012`
- NOM : Gérer saisons et palmarès
- OBJECTIF : Enchaîner saisons successives et conserver palmarès.
- EXPLICATION : Enchaîner saisons successives et conserver palmarès. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-011
- FICHIERS CONCERNÉS : src/game/career/season.ts, src/game/storage.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Gérer saisons et palmarès.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Enchaîner saisons successives et conserver palmarès.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Enchaîner saisons successives et conserver palmarès. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-013 — Gérer budget de recherche
- IDENTIFIANT : `P5-013`
- NOM : Gérer budget de recherche
- OBJECTIF : Allouer budget de développement et programmes de recherche.
- EXPLICATION : Allouer budget de développement et programmes de recherche. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-004,P5-012
- FICHIERS CONCERNÉS : src/game/career/research.ts, src/game/career/economy.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Gérer budget de recherche.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Allouer budget de développement et programmes de recherche.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Allouer budget de développement et programmes de recherche. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P5-014 — Développer aéro et moteur
- IDENTIFIANT : `P5-014`
- NOM : Développer aéro et moteur
- OBJECTIF : Améliorer aérodynamique et moteur avec coût et temps de recherche.
- EXPLICATION : Améliorer aérodynamique et moteur avec coût et temps de recherche. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-013
- FICHIERS CONCERNÉS : src/game/career/research.ts, src/game/vehicle.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Développer aéro et moteur.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Améliorer aérodynamique et moteur avec coût et temps de recherche.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Améliorer aérodynamique et moteur avec coût et temps de recherche. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P5-015 — Développer fiabilité et suspension
- IDENTIFIANT : `P5-015`
- NOM : Développer fiabilité et suspension
- OBJECTIF : Améliorer fiabilité et suspension avec effets mesurables.
- EXPLICATION : Améliorer fiabilité et suspension avec effets mesurables. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-014,P3-SETUP-002
- FICHIERS CONCERNÉS : src/game/career/research.ts, src/game/damage.ts
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Développer fiabilité et suspension.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Améliorer fiabilité et suspension avec effets mesurables.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Améliorer fiabilité et suspension avec effets mesurables. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P5-016 — Tester performance globale de carrière
- IDENTIFIANT : `P5-016`
- NOM : Tester performance globale de carrière
- OBJECTIF : Vérifier progression globale, sauvegarde et simulations de saison.
- EXPLICATION : Vérifier progression globale, sauvegarde et simulations de saison. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-014,P5-015
- FICHIERS CONCERNÉS : tests/career/, src/game/career/
- IMPLÉMENTATION : Modéliser des états de carrière sérialisables, versionner les sauvegardes et tester les transitions de saison. Appliquer précisément : Tester performance globale de carrière.
- TESTS : Tests de carrière, migrations de sauvegarde et simulations de saison. Vérification ciblée : Vérifier progression globale, sauvegarde et simulations de saison.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Vérifier progression globale, sauvegarde et simulations de saison. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sauvegarde incompatible ou progressions incohérentes ; versionner et migrer les données.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

## P6 — Immersion et événements

**12 fiches.**

### P6-001 — Créer le modèle météo dynamique
- IDENTIFIANT : `P6-001`
- NOM : Créer le modèle météo dynamique
- OBJECTIF : Définir évolution météo et paramètres exploitables par piste et IA.
- EXPLICATION : Définir évolution météo et paramètres exploitables par piste et IA. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-020,P3-PNEU-006
- FICHIERS CONCERNÉS : src/game/immersion/weather.ts, src/game/config.ts, tests/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Créer le modèle météo dynamique.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Définir évolution météo et paramètres exploitables par piste et IA.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir évolution météo et paramètres exploitables par piste et IA. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P6-002 — Ajouter pluie et piste humide
- IDENTIFIANT : `P6-002`
- NOM : Ajouter pluie et piste humide
- OBJECTIF : Afficher pluie et modifier visuellement l’état de la piste.
- EXPLICATION : Afficher pluie et modifier visuellement l’état de la piste. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P6-001
- FICHIERS CONCERNÉS : src/game/immersion/weather.ts, src/game/track.ts, src/engine/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Ajouter pluie et piste humide.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Afficher pluie et modifier visuellement l’état de la piste.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Afficher pluie et modifier visuellement l’état de la piste. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P6-003 — Faire évoluer l’adhérence
- IDENTIFIANT : `P6-003`
- NOM : Faire évoluer l’adhérence
- OBJECTIF : Relier piste humide et évolution d’adhérence à la physique et aux pneus.
- EXPLICATION : Relier piste humide et évolution d’adhérence à la physique et aux pneus. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P6-002,P3-PNEU-004
- FICHIERS CONCERNÉS : src/game/immersion/weather.ts, src/game/car.ts, tests/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Faire évoluer l’adhérence.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Relier piste humide et évolution d’adhérence à la physique et aux pneus.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Relier piste humide et évolution d’adhérence à la physique et aux pneus. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P6-004 — Implémenter la Safety Car
- IDENTIFIANT : `P6-004`
- NOM : Implémenter la Safety Car
- OBJECTIF : Gérer neutralisation, rassemblement et reprise de course.
- EXPLICATION : Gérer neutralisation, rassemblement et reprise de course. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-017,P4-006
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/immersion/safetyCar.ts, src/game/ai/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Implémenter la Safety Car.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Gérer neutralisation, rassemblement et reprise de course.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Gérer neutralisation, rassemblement et reprise de course. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P6-005 — Implémenter la Virtual Safety Car
- IDENTIFIANT : `P6-005`
- NOM : Implémenter la Virtual Safety Car
- OBJECTIF : Ajouter VSC avec règles et affichage cohérentes.
- EXPLICATION : Ajouter VSC avec règles et affichage cohérentes. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P6-004
- FICHIERS CONCERNÉS : src/game/immersion/safetyCar.ts, src/ui/hud.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Implémenter la Virtual Safety Car.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Ajouter VSC avec règles et affichage cohérentes.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Ajouter VSC avec règles et affichage cohérentes. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P6-006 — Gérer drapeaux et pénalités
- IDENTIFIANT : `P6-006`
- NOM : Gérer drapeaux et pénalités
- OBJECTIF : Implémenter drapeaux et pénalités avec effets sur classement et course.
- EXPLICATION : Implémenter drapeaux et pénalités avec effets sur classement et course. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-017,P6-004
- FICHIERS CONCERNÉS : src/game/race.ts, src/game/immersion/flags.ts, tests/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Gérer drapeaux et pénalités.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Implémenter drapeaux et pénalités avec effets sur classement et course.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Implémenter drapeaux et pénalités avec effets sur classement et course. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P6-007 — Ajouter communications radio fictives
- IDENTIFIANT : `P6-007`
- NOM : Ajouter communications radio fictives
- OBJECTIF : Créer messages radio fictifs contextualisés sans asset externe.
- EXPLICATION : Créer messages radio fictifs contextualisés sans asset externe. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-017
- FICHIERS CONCERNÉS : src/ui/radio.ts, src/game/immersion/audio.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Ajouter communications radio fictives.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Créer messages radio fictifs contextualisés sans asset externe.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Créer messages radio fictifs contextualisés sans asset externe. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P6-008 — Ajouter caméras TV et replays
- IDENTIFIANT : `P6-008`
- NOM : Ajouter caméras TV et replays
- OBJECTIF : Étendre caméras TV et enregistrer/rejouer des séquences.
- EXPLICATION : Étendre caméras TV et enregistrer/rejouer des séquences. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-002,P6-004
- FICHIERS CONCERNÉS : src/engine/camera.ts, src/game/immersion/replay.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Ajouter caméras TV et replays.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Étendre caméras TV et enregistrer/rejouer des séquences.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Étendre caméras TV et enregistrer/rejouer des séquences. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P6-009 — Animer les mécaniciens
- IDENTIFIANT : `P6-009`
- NOM : Animer les mécaniciens
- OBJECTIF : Créer animations procédurales des mécaniciens pendant les stands.
- EXPLICATION : Créer animations procédurales des mécaniciens pendant les stands. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P3-STRAT-002
- FICHIERS CONCERNÉS : src/game/immersion/mechanics.ts, src/game/strategy.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Animer les mécaniciens.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Créer animations procédurales des mécaniciens pendant les stands.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Créer animations procédurales des mécaniciens pendant les stands. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P6-010 — Créer les podiums
- IDENTIFIANT : `P6-010`
- NOM : Créer les podiums
- OBJECTIF : Afficher podium avec pilote, écurie et résultats.
- EXPLICATION : Afficher podium avec pilote, écurie et résultats. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P2-015,P5-010
- FICHIERS CONCERNÉS : src/ui/podium.ts, src/game/career/championship.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Créer les podiums.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Afficher podium avec pilote, écurie et résultats.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Afficher podium avec pilote, écurie et résultats. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P6-011 — Créer l’ambiance sonore
- IDENTIFIANT : `P6-011`
- NOM : Créer l’ambiance sonore
- OBJECTIF : Ajouter ambiance sonore procédurale et mixage configurable.
- EXPLICATION : Ajouter ambiance sonore procédurale et mixage configurable. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P6-007
- FICHIERS CONCERNÉS : src/game/immersion/audio.ts, src/game/config.ts
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Créer l’ambiance sonore.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Ajouter ambiance sonore procédurale et mixage configurable.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Ajouter ambiance sonore procédurale et mixage configurable. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : moyenne
- STATUT : bloquée

### P6-012 — Intégrer effets visuels et performances
- IDENTIFIANT : `P6-012`
- NOM : Intégrer effets visuels et performances
- OBJECTIF : Intégrer effets visuels et vérifier budget de performance.
- EXPLICATION : Intégrer effets visuels et vérifier budget de performance. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P6-002,P6-008,P6-011
- FICHIERS CONCERNÉS : src/game/immersion/, src/main.ts, src/game/config.ts, tests/
- IMPLÉMENTATION : Isoler les effets immersifs derrière des interfaces et des budgets de performance, avec des tests visuels séparés. Appliquer précisément : Intégrer effets visuels et performances.
- TESTS : Tests logiques, mesures de performance et validation visuelle manuelle. Vérification ciblée : Intégrer effets visuels et vérifier budget de performance.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Intégrer effets visuels et vérifier budget de performance. TypeScript strict, tests existants et build restent verts.
- RISQUES : Coût graphique ou événements bloquants ; profiler et prévoir des désactivations.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

## P7 — Multijoueur et communauté

**10 fiches.**

### P7-001 — Définir l’architecture réseau
- IDENTIFIANT : `P7-001`
- NOM : Définir l’architecture réseau
- OBJECTIF : Définir serveur autoritaire, protocoles et frontières de sécurité avant code réseau.
- EXPLICATION : Définir serveur autoritaire, protocoles et frontières de sécurité avant code réseau. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P5-016,P6-012
- FICHIERS CONCERNÉS : docs/network.md, src/network/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Définir l’architecture réseau.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Définir serveur autoritaire, protocoles et frontières de sécurité avant code réseau.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Définir serveur autoritaire, protocoles et frontières de sécurité avant code réseau. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-002 — Créer comptes et authentification
- IDENTIFIANT : `P7-002`
- NOM : Créer comptes et authentification
- OBJECTIF : Implémenter comptes joueurs et authentification sécurisée.
- EXPLICATION : Implémenter comptes joueurs et authentification sécurisée. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-001
- FICHIERS CONCERNÉS : server/auth/, tests/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer comptes et authentification.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Implémenter comptes joueurs et authentification sécurisée.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Implémenter comptes joueurs et authentification sécurisée. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-003 — Créer les courses privées
- IDENTIFIANT : `P7-003`
- NOM : Créer les courses privées
- OBJECTIF : Permettre création et participation de courses privées.
- EXPLICATION : Permettre création et participation de courses privées. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-002
- FICHIERS CONCERNÉS : src/network/rooms.ts, server/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer les courses privées.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Permettre création et participation de courses privées.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre création et participation de courses privées. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-004 — Synchroniser l’état de course
- IDENTIFIANT : `P7-004`
- NOM : Synchroniser l’état de course
- OBJECTIF : Synchroniser position, tours et événements avec gestion de latence.
- EXPLICATION : Synchroniser position, tours et événements avec gestion de latence. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-003
- FICHIERS CONCERNÉS : src/network/sync.ts, tests/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Synchroniser l’état de course.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Synchroniser position, tours et événements avec gestion de latence.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Synchroniser position, tours et événements avec gestion de latence. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-005 — Gérer les connexions
- IDENTIFIANT : `P7-005`
- NOM : Gérer les connexions
- OBJECTIF : Gérer connexions, déconnexions, reconnexions et timeouts.
- EXPLICATION : Gérer connexions, déconnexions, reconnexions et timeouts. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-004
- FICHIERS CONCERNÉS : src/network/connections.ts, tests/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Gérer les connexions.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Gérer connexions, déconnexions, reconnexions et timeouts.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Gérer connexions, déconnexions, reconnexions et timeouts. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-006 — Créer les courses publiques
- IDENTIFIANT : `P7-006`
- NOM : Créer les courses publiques
- OBJECTIF : Ajouter lobby et courses publiques avec modération de base.
- EXPLICATION : Ajouter lobby et courses publiques avec modération de base. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-005
- FICHIERS CONCERNÉS : src/network/lobby.ts, server/
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer les courses publiques.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Ajouter lobby et courses publiques avec modération de base.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Ajouter lobby et courses publiques avec modération de base. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P7-007 — Créer les classements en ligne
- IDENTIFIANT : `P7-007`
- NOM : Créer les classements en ligne
- OBJECTIF : Stocker et afficher classements en ligne sécurisés.
- EXPLICATION : Stocker et afficher classements en ligne sécurisés. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-006
- FICHIERS CONCERNÉS : src/network/leaderboard.ts, src/game/storage.ts
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer les classements en ligne.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Stocker et afficher classements en ligne sécurisés.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Stocker et afficher classements en ligne sécurisés. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P7-008 — Créer championnats en ligne
- IDENTIFIANT : `P7-008`
- NOM : Créer championnats en ligne
- OBJECTIF : Organiser championnats en ligne liés au système de points de carrière.
- EXPLICATION : Organiser championnats en ligne liés au système de points de carrière. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-007,P5-009
- FICHIERS CONCERNÉS : src/network/championship.ts, src/game/career/championship.ts
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer championnats en ligne.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Organiser championnats en ligne liés au système de points de carrière.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Organiser championnats en ligne liés au système de points de carrière. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

### P7-009 — Créer le mode spectateur
- IDENTIFIANT : `P7-009`
- NOM : Créer le mode spectateur
- OBJECTIF : Permettre observation de courses en direct avec caméra spectateur.
- EXPLICATION : Permettre observation de courses en direct avec caméra spectateur. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-004
- FICHIERS CONCERNÉS : src/network/spectator.ts, src/engine/camera.ts
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Créer le mode spectateur.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Permettre observation de courses en direct avec caméra spectateur.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Permettre observation de courses en direct avec caméra spectateur. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : élevée
- STATUT : bloquée

### P7-010 — Partager les chronos et tester la sécurité
- IDENTIFIANT : `P7-010`
- NOM : Partager les chronos et tester la sécurité
- OBJECTIF : Partager chronos et vérifier sécurité, charge et non-régression réseau.
- EXPLICATION : Partager chronos et vérifier sécurité, charge et non-régression réseau. Cette fiche isole un périmètre afin de limiter les régressions.
- DÉPENDANCES : P7-007,P7-009
- FICHIERS CONCERNÉS : src/network/sharing.ts, tests/, docs/network.md
- IMPLÉMENTATION : Isoler le réseau derrière un adaptateur, définir l’architecture et la sécurité avant toute implémentation serveur. Appliquer précisément : Partager les chronos et tester la sécurité.
- TESTS : Tests réseau, sécurité, charge et non-régression ; aucune preuve visuelle présumée. Vérification ciblée : Partager chronos et vérifier sécurité, charge et non-régression réseau.
- CRITÈRES D’ACCEPTATION : Critère mesurable — Partager chronos et vérifier sécurité, charge et non-régression réseau. TypeScript strict, tests existants et build restent verts.
- RISQUES : Sécurité, latence et désynchronisation ; ne pas exposer de serveur avant validation.
- DIFFICULTÉ : très élevée
- STATUT : bloquée

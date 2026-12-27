# Préparation des prochaines phases

Ce document est une proposition d’architecture et de validation. Aucune de ces fonctionnalités n’est implémentée dans cette tâche.

## Ordre recommandé

1. Consolider l’intégration Phase 2 et les corrections IA dans une branche dédiée, sans fusion automatique.
2. Week-end de Grand Prix.
3. Séparation de la physique véhicule puis pneus, carburant/ERS et réglages.
4. Dégâts et réparations.
5. Stratégie de stands.
6. IA avancée.
7. Carrière et championnat.
8. Météo, drapeaux et Safety Car.

Les dépendances peuvent être adaptées après playtests, mais il ne faut pas commencer par le career ou la météo sur une base de course non stabilisée.

## 1. Week-end de Grand Prix complet

**Fonctionnalités :** essais libres, qualifications Q1/Q2/Q3, grille de départ, course et résultats.

**Dépendances :** `session.ts`, machine à états de session, `RaceClock`, checkpoints validés, résultats et IA avec nombre de tours configurable.

**Fichiers concernés :**
- nouveaux `src/game/weekend.ts`, `src/game/qualifying.ts`, `src/game/grid.ts` ;
- `src/game/session.ts`, `src/game/race.ts`, `src/game/storage.ts` ;
- `src/ui/menu.ts`, `src/ui/hud.ts`.

**Risques :** transitions d’états incomplètes, tours de qualification invalides, grille mal ordonnée, double validation de course, fuite de ressources Three.js entre les sessions.

**Tests nécessaires :** Q1/Q2/Q3 et éliminations, tours invalides, ordre de grille, cinq feux et départ, résultats, rejouage, libération des ressources de session, quatre circuits en 5 et 10 tours.

## 2. Pneus, carburant et ERS

**Fonctionnalités :** composés, température, usure, pression, consommation, masse, récupération et déploiement d’énergie.

**Dépendances :** physique véhicule séparée du visuel, pas de simulation fixe, télémétrie HUD et persistance versionnée.

**Fichiers concernés :**
- nouveaux `src/game/tires.ts`, `src/game/fuel.ts`, `src/game/ers.ts` ;
- `src/game/car.ts`, `src/game/config.ts`, `src/ui/hud.ts`, `src/game/storage.ts`.

**Risques :** instabilité du grip, consommation dépendante du framerate, déploiement ERS illimité, informations HUD surchargeant la piste, compatibilité des sauvegardes.

**Tests nécessaires :** montée en température, usure sur plusieurs tours, influence de la masse, limites de récupération/déploiement, combinaison grip/pneus/carburant, différents `deltaTime`, HUD et sauvegarde.

## 3. Dégâts et réparations

**Fonctionnalités :** ailerons, suspensions, roues, crevaisons, moteur et réparations au stand.

**Dépendances :** formes de collision, intégration à pas fixe, système de setup et logique de stand.

**Fichiers concernés :**
- nouveaux `src/game/damage.ts`, `src/game/collision.ts`, `src/game/repairs.ts` ;
- `src/game/car.ts`, `src/game/race.ts`, `src/ui/hud.ts`.

**Risques :** tunneling à haute vitesse, réparations exploitables, comportement IA avec voiture endommagée, coût de la détection de collisions.

**Tests nécessaires :** chaque type de dommage, absence de dommage sans impact, crevaison, perte de performance, réparation complète/partielle, temps de stand, impacts à grande vitesse et quatre circuits.

## 4. Réglages approfondis des voitures

**Fonctionnalités :** ailerons, hauteur de caisse, suspension, différentiel, répartition du freinage, géométrie et pressions.

**Dépendances :** physique injectable, modèles pneus/aérodynamique et validation des presets.

**Fichiers concernés :**
- nouveau `src/game/setup.ts` et `src/game/setupPhysics.ts` ;
- `src/game/car.ts`, `src/game/config.ts`, `src/ui/menu.ts`, `src/game/storage.ts`.

**Risques :** regretlements sans effet mesurable, compromis aerodynamique irréalistes, compatibilité des anciens réglages, interactions avec les assistances.

**Tests nécessaires :** effet mesurable de chaque réglage, compromis downforce/drag, différentiel et freinage, presets valides/invalides, persistance et non-régression des assistances.

## 5. Stratégie d’arrêt aux stands

**Fonctionnalités :** entrée/sortie des stands, changement de pneus, ravitaillement, réparation et choix de stratégie.

**Dépendances :** pneus, carburant, dégâts, géométrie d’une voie des stands et état de course partagé avec l’IA.

**Fichiers concernés :**
- nouveaux `src/game/pitLane.ts`, `src/game/pitStrategy.ts` ;
- `src/game/race.ts`, `src/game/ai.ts` ou le futur `AIDriver`, `src/ui/hud.ts`.

**Risques :** exploitation des checkpoints dans la voie des stands, temps de service incorrect, décisions bloquées de l’IA, course jamais terminée.

**Tests nécessaires :** entrée/sortie, service complet, pneus/carburant/réparation, pénalité de temps, strategies undercut/overcut simulées, IA et fin de course.

## 6. IA avancée

**Fonctionnalités :** trajectoires, points de freinage, dépassement, défense, personnalité, gestion des pneus et stratégie.

**Dépendances :** réservations de trafic de la PR #4, modèles de circuits, physique véhicule et futur état pneus/météo.

**Fichiers concernés :**
- nouveaux `src/game/aiDriver.ts`, `src/game/aiTrajectory.ts`, `src/game/aiStrategy.ts` ;
- `src/game/ai.ts`, `src/game/race.ts`, `src/game/aiTraffic.ts` si la PR #4 est intégrée.

**Risques :** deadlocks, collisions, rubber-banding, personnalités incohérentes, coût CPU des trajectoires.

**Tests nécessaires :** dépassements simultanés, défense sans contact, trafic dense, personnalités distinctes, stratégie pneus/météo, quatre circuits en 5 et 10 tours et absence de DNF injustifié.

## 7. Carrière et championnat multi-saisons

**Fonctionnalités :** pilote, écurie, contrats, transfers, points pilotes/constructeurs, développement et saisons.

**Dépendances :** week-end de Grand Prix, résultats fiables, IA et sauvegarde versionnée.

**Fichiers concernés :**
- nouveaux `src/game/career.ts`, `src/game/championship.ts`, `src/game/driver.ts`, `src/game/team.ts` ;
- `src/game/storage.ts`, `src/ui/menu.ts`, `src/ui/hud.ts`.

**Risques :** migrations de sauvegarde, équilibrage financier, aléatoire non déterministe, historique de saison corrompu.

**Tests nécessaires :** points, contrats, transfers, développement, passage à la saison suivante, historique, sauvegarde/chargement et données corrompues.

## 8. Météo, drapeaux et Safety Car

**Fonctionnalités :** pluie, piste humide, évolution du grip, drapeaux, pénalités, Safety Car/VSC et redémarrage.

**Dépendances :** modèle de surface et pneus, `RaceClock`, état de course, IA et circuits.

**Fichiers concernés :**
- nouveaux `src/game/weather.ts`, `src/game/raceControl.ts` ;
- `src/game/track.ts`, `src/game/ai.ts` ou `AIDriver`, `src/ui/hud.ts`.

**Risques :** transitions de grip instables, Safety Car contournant les checkpoints, visibilité et performances, aléatoire injuste.

**Tests nécessaires :** sec/mouillé, transition de pluie, drapeaux et pénalités, regroupement/redémarrage Safety Car, IA sans blocage, quatre circuits et mesure de performance.

## Validation transverse obligatoire

Pour chaque système : tests unitaires, tests d’intégration course, typecheck, build, tests des quatre circuits lorsque applicable, revue du diff et CI. Les tests visuels et les mesures 60 FPS doivent être distingués des tests automatisés et ne seront revendiqués qu’après exécution dans un navigateur configuré.

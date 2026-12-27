# ARCHITECTURE

## Principes conservés

- Vite, TypeScript strict, Three.js, HTML/CSS.
- Physique personnalisée au départ ; Rapier seulement si un besoin mesurable de collisions ou de dynamique le justifie.
- Assets procéduraux, sans contenu commercial sans licence.
- Sessions de jeu isolées et ressources Three.js libérées entre les courses.

## Organisation cible

```text
src/
  engine/       rendu, entrées, maths, caméras, cycle de vie et performance
  game/
    core/       settings, session, timing, standings et machine à états
    track/      definitions, spline, géométrie, checkpoints
    vehicle/    physique, pneus, énergie, dégâts et réglages
    ai/         personnalité, trajectoire, stratégie et trafic
    weekend/    essais, Q1/Q2/Q3, grille, départ et résultats
    career/     pilotes, écuries, contrats, championnats et recherche
    immersion/  météo, Safety Car, drapeaux, radio, replays et audio
  ui/           menus, HUD, résultats et accessibilité
  network/      adaptateur réseau isolé pour la Phase 7
tests/
  unit/         logique pure et modèles de données
  integration/  sessions, courses, week-end et sauvegardes
  simulation/   IA, physique et courses complètes
  performance/  frame time, draw calls et budgets
```

## Machines à états

Le week-end suivra un état explicite : `MENU → PRACTICE → Q1 → Q2 → Q3 → GRID → START_LIGHTS → RACE → RESULTS`. Le contre-la-montre reste un flux séparé. Chaque transition aura des tests de non-blocage.

## Contrats techniques

- `VehicleDynamics` pour la physique du véhicule.
- `TireModel`, `EnergyModel`, `DamageModel` et `SetupModel` pour la Phase 3.
- `DriverBrain`, `TrajectoryPlanner`, `StrategyController` et `TrafficManager` pour l’IA.
- `RaceTransport` pour isoler le réseau de la Phase 7.
- Sauvegardes versionnées avec validation et migrations.

## Performance

Objectif de 60 FPS sur PC moyen, mesuré avec frame time, draw calls, triangles et coût CPU des IA. Les effets immersifs seront isolés et profilés avant activation.

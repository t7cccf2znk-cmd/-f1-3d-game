# Architecture technique

## État actuel

La branche de fiabilisation est basée sur `main` (`52277a3`). Elle ne contient ni les fonctions de la PR #2 ni les corrections IA de la PR #4. Ces branches restent des drafts indépendants et ne doivent pas être fusionnés implicitement.

Stack : Vite, TypeScript strict, Three.js, HTML/CSS. Les seules dépendances runtime sont Three.js. `tsx` et les types Node servent aux tests.

| Domaine | Fichiers | Responsabilité actuelle | Limite principale |
|---|---|---|---|
| Composition et boucle | `src/main.ts` | Renderer, scène, session, entrées, HUD et visibility | Fichier trop chargé pour les menus et sessions multiples |
| Temps | `src/engine/frameTimer.ts`, `src/game/raceClock.ts` | Temps réel des frames, pas fixe de simulation et reliquat d’affichage | Pas de budget de steps en cas de très long stall |
| Course | `src/game/race.ts` | Tours, checkpoints, chrono, classement et réinitialisation | Module de 300 lignes ; checkpoint et état de course à extraire |
| Circuit | `src/game/track.ts` | Spline, échantillons, courbure, projection et meshes | Modèle géométrique et rendu mélangés ; projection O(1600) |
| Voiture | `src/game/car.ts` | Visual low-poly et physique du joueur | Visuel et physique à séparer pour pneus, dégâts et setup |
| IA | `src/game/ai.ts` | Suivi de spline et vitesse cible | Pas de architecture de pilote virtuel ou de stratégie |
| Caméra | `src/engine/camera.ts` | Poursuite et vue TV | Dépend de game/config et appelle `Track.nearest` à chaque frame en vue TV |
| Interface | `src/ui/hud.ts`, `src/style.css` | HUD et écran de fin | DOM direct, tests navigateur nécessaires |
| Tests | `tests/` | Unitaires, intégration course/temps/physique et smoke Vite | Pas de test visuel ou de navigation DOM complète |

La Phase 2 fournit `trackDefinitions.ts`, `session.ts`, `settings.ts`, `storage.ts` et `ui/menu.ts`, qui sont de bonnes bases pour les futurs modes. Elles doivent être portées manuellement dans une branche d’intégration dédiée, en conservant leurs options et leurs tests.

## Dépendances et règles cibles

1. `main.ts` doit rester un point de composition, pas un gestionnaire de tous les états du jeu.
2. `engine/` ne doit pas dépendre de modules de jeu concrets. Injecter les configurations et interfaces nécessaires à la caméra et aux entrées.
3. Séparer le modèle de circuit (`TrackModel`) de sa génération graphique (`TrackMesh`).
4. Séparer `PlayerCar` en modèle physique et `CarVisual` ; les pneus, dégâts et réglages auront leur propre état injecté dans la physique.
5. Extraire les checkpoints de `RaceManager` dans un `CheckpointTracker` pur et testable.
6. Séparer le véhicule IA de son cerveau (`AIDriver`) : trajectoire, trafic, personnalité et stratégie.
7. Injecter une cible d'événements dans `Input` pour permettre les tests sans `window`.
8. Conserver les dépendances runtime minimales. Ne pas ajouter Playwright au projet tant que l’environnement CI ne peut pas installer ses bibliothèques système.

## Risques et dette technique

- **Performance :** `Track.nearest` parcourt 1600 échantillons. Prévoir un index spatial ou une recherche locale avec indice précédent, notamment pour la caméra TV, les IA et la physique.
- **Stabilité du loop :** `RaceClock.advance` peut exécuter beaucoup de steps après un long stall. Ajouter un budget de steps et une politique explicite de rattrapage, sans confondre temps réel et temps simulé.
- **Complexité de course :** extraire les checkpoints avant d’ajouter qualifications, stands, drapeaux ou Safety Car.
- **Tests :** les menus, la sauvegarde Phase 2 et le rendu visuel ne sont pas couverts par un navigateur dans le sandbox. Le smoke Vite n’exécute pas WebGL.
- **Intégration :** PR #2 et PR #4 divergent sur `AICar`, `RaceManager`, le HUD et les tests. Une branche d’intégration manuelle est indispensable.
- **Physique :** il n’y a pas de collision voiture-voiture dans la Phase 1. Ne pas prétendre qu’elle existe ; l’introduire comme système séparé avec tests de tunneling.
- **Équilibrage :** la règle de retour sur piste après un raccourci peut imposer `R`. Elle doit être playtestée avant d’être durcie davantage.

## Validation actuelle

Les commandes de référence sont `npm run typecheck`, `npm test` et `npm run build`. Les résultats et les limites sont consignés dans `TEST_PLAN.md`. Les propositions des phases suivantes sont dans `NEXT_PHASES.md`.

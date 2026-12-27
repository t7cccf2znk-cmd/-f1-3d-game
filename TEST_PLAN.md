# Plan et résultats de validation

## Commandes de référence

```bash
npm run typecheck
npm test
npm run build
```

La CI GitHub exécute ces trois commandes après `npm ci`.

## Résultats exécutés pendant la mission

| Périmètre | Vérification | Résultat réel |
|---|---|---|
| Phase 1, branche de fiabilisation | Typecheck, tests et build | Réussis ; 27 tests au moment de la tâche 4 |
| Checkpoints | Tests unitaires et simulation temporaire des quatre tracés Phase 2 | 11 tests de checkpoints ; tours normaux acceptés et tours hors piste rejetés sur les quatre circuits |
| Temps | Tests de fréquence, pause, onglet et tours | Équivalence 60/10 FPS, variations et plusieurs tours validées |
| Physique | Tests d'accélération, freinage, stabilité, grand delta et herbe | 24 tests principaux au moment de la tâche 3 ; herbe corrigée de 0,32 à 55,96 km/h après 5 s |
| Phase 2, copie temporaire | Typecheck, tests et build avec la correction d'herbe | 23/23 tests, dont assistances, sessions, stockage et courses |
| Démarrage | Serveur Vite réel sur `127.0.0.1` avec port dynamique | Page servie en HTTP 200 et point d'entrée HTML présent |
| Course | Fin de course et réinitialisation du rejouage | Participants et chrono réinitialisés correctement |
| CI | Exécutions GitHub des branches push | Succès pour les commits de checkpoints, temps, physique et tests d’intégration de la mission |

Les nombres de tests évoluent avec les commits ; le nombre courant doit être relu avec `npm test` avant chaque livraison.

## Validation navigateur non réalisée

Une installation temporaire de Playwright 1.51.1 et de Chromium a été tentée. Le téléchargement a réussi, mais le lancement a échoué car l'hôte ne possède pas les dépendances système du navigateur. Playwright demande notamment :

- `libglib2.0-0`, `libnss3`, `libnspr4`, `libdbus-1-3` ;
- `libatk1.0-0`, `libatk-bridge2.0-0`, `libatspi2.0-0` ;
- les bibliothèques X11, GBM, Pango, Cairo et audio listées par Playwright.

Commande de remède proposée sur une machine CI configurée :

```bash
npx playwright install-deps
npx playwright install chromium
npx playwright test
```

Ou installer les paquets apt correspondants avec les droits administrateur. Aucun test visuel, aucune erreur console navigateur et aucune mesure 60 FPS ne sont revendiqués.

## Couverture non disponible sur la base Phase 1

- Menus, sessions multiples et stockage : absents de cette base ; leur copie Phase 2 a ses propres tests, mais pas de navigation DOM complète.
- Collisions voiture-voiture : absentes de la Phase 1 et non ajoutées dans cette mission.
- Pneus, carburant, dégâts, carrière et météo : fonctions futures, non implémentées.

## Critères pour les prochaines validations

1. Exécuter les tests unitaires et d'intégration après chaque sous-tâche.
2. Vérifier typecheck, build, diff et CI.
3. Tester les quatre circuits pour toute modification de trajectoire, checkpoint, physique ou IA.
4. Ajouter des tests navigateur uniquement lorsque les dépendances système sont disponibles.
5. Distinguer toujours simulation automatisée, smoke HTTP et validation visuelle réelle.

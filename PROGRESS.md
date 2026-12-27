# PROGRESS

## Tableau de bord général

- Tâches prévues : **100**
- Tâches validées : **4**
- Tâches en cours : **1**
- Tâches à tester : **11**
- Tâches prêtes : **2**
- Tâches à planifier : **29**
- Tâches bloquées : **53**
- Non validées : **96** (`100 − 4`)
- Non validées et non bloquées : **43** (`96 − 53`)
- Non bloquées au sens large, validées incluses : **47** (`100 − 53`)

Les **43** tâches non validées et non bloquées se décomposent en **1 en cours + 11 à tester + 2 prêtes + 29 à planifier**. Les 53 tâches bloquées ne sont pas incluses dans ce chiffre.

## Audit du dépôt

### Présent sur `main`

- Phase 1 fusionnée via PR #1 (`52277a3`).
- Scène Three.js, circuit unique, voiture, physique simplifiée, caméras, chrono, checkpoints, HUD, trois IA et résultats simples.
- TypeScript strict et build Vite vérifiés.
- Aucun script `npm test` sur `main`.

### État précis de la PR #2

- PR #2 : `OPEN`, `isDraft: true`, `mergedAt: null`.
- Branche : `vibe/f1-phase-2-07575c`, base `main`.
- Dernier commit vérifié : `0c2a0d4`.
- CI verte sur push et pull request ; 23 tests automatisés réussis localement.
- Elle contient quatre circuits, menus, courses 5–10 tours, feux, assistances, difficultés, contre-la-montre et stockage.
- **Recommandation : terminer sa revue et la fusionner avec validation explicite avant de nouveaux développements**, afin d’éviter les conflits et les tests dupliqués. Aucune fusion n’a été effectuée.

### Présent dans la PR #3 draft

- Documentation d’audit uniquement, sur `vibe/project-audit-07575c`.
- CI verte ; aucune fonctionnalité de jeu ajoutée.

### Absent ou incomplet

- Sélection voitures/pilotes, essais libres, Q1/Q2/Q3 et grille issue des qualifications.
- Pneus, carburant/énergie, dégâts, réglages techniques et stratégie de stands.
- IA avancée, carrière, championnat, immersion complète et multijoueur.
- Tests automatisés sur `main`, mesures 60 FPS et validation visuelle réelle.

## Distinction des validations

### Tests automatisés réussis

- `main` : typage et build.
- PR #2 : typage, build, 23 tests et CI.
- PR #3 : typage, build, CI et validation structurelle des 100 fiches.
- Simulations Phase 1 et courses Phase 2 automatisées.

### Vérifications dans le navigateur

- Vite a servi la page HTML via `curl` en loopback.
- Aucun rendu navigateur complet n’a été validé.
- Le test headless a été bloqué par `libglib-2.0.so.0` absent.

### Validation réellement en jeu

- Uniquement des simulations automatisées et des tests d’intégration.
- Aucune validation visuelle ou conduite humaine complète n’est revendiquée.
- Les fonctionnalités restent à tester manuellement dans le navigateur avant d’être considérées comme validées en jeu.

## Problèmes techniques à suivre

- Couplage encore fort entre configuration globale et modules de course.
- Détection de tours à tester sur sorties de piste, retours en arrière et faible FPS.
- IA encore majoritairement cinématique ; pas de collisions physiques.
- Sauvegarde des meilleurs tours seulement ; historique et migrations à prévoir.
- Test headless bloqué par `libglib-2.0.so.0` ; performances non mesurées.

## Prochaine action

Attendre l’accord sur `ROADMAP.md`. La prochaine action est **P2-001 — Auditer et finaliser la PR #2**. Après sa fusion validée, la première micro-tâche de développement sera **P1-003 — Tester les checkpoints et le chrono**, en réutilisant l’infrastructure de tests de la PR #2.

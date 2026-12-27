# PROGRESS

## Tableau de bord général

- Tâches prévues : **100**
- Tâches validées : **4**
- Tâches en cours : **1**
- Tâches bloquées : **53**
- Tâches non terminées et non bloquées : **43**

## Audit du dépôt

### Présent sur `main`

- Phase 1 fusionnée via PR #1 (`52277a3`).
- Scène Three.js, circuit unique, voiture, physique simplifiée, caméras, chrono, checkpoints, HUD, trois IA et résultats simples.
- TypeScript strict et build Vite vérifiés.

### Présent dans la PR #2 draft

- Quatre circuits, menus, courses 5–10 tours, feux de départ, assistances, difficultés, contre-la-montre et stockage local.
- 23 tests automatisés et CI verte, mais PR non fusionnée.

### Absent ou incomplet

- Sélection voitures/pilotes, essais libres, Q1/Q2/Q3 et grille issue des qualifications.
- Pneus, carburant/énergie, dégâts, réglages techniques et stratégie de stands.
- IA avancée, carrière, championnat, immersion complète et multijoueur.
- Tests automatisés sur `main`, mesures 60 FPS et validation visuelle réelle.

## Problèmes techniques à suivre

- Couplage encore fort entre configuration globale et modules de course.
- Détection de tours à tester sur sorties de piste, retours en arrière et faible FPS.
- IA encore majoritairement cinématique ; pas de collisions physiques.
- Sauvegarde des meilleurs tours seulement ; historique et migrations à prévoir.
- Test headless bloqué par `libglib-2.0.so.0` ; performances non mesurées.

## Prochaine action

Attendre l’accord sur `ROADMAP.md`. La première tâche de développement recommandée est **P1-003 — Tester les checkpoints et le chrono**, après finalisation de la revue de la PR #2.

# ROADMAP

Roadmap en sept phases. L’ordre optimal commence par finaliser la revue de la PR #2, puis consolider `main` avant de construire le week-end et la physique avancée. La colonne « Reste non bloqué » inclut les tâches en cours, à tester, prêtes et à planifier.

## Tableau de bord

| Phase | Tâches | Validées | En cours | Bloquées | Reste non bloqué | Dépendances | Condition de validation |
|---|---:|---:|---:|---:|---:|---|---|
| P1 | 8 | 4 | 0 | 0 | 4 | Aucune ; base du projet. | Tests conduite/chrono/IA, build et mesure de performance validés. |
| P2 | 20 | 0 | 1 | 1 | 19 | P1 validée ; PR #2 draft à finaliser avant le week-end complet. | Week-end complet simulé, menus validés visuellement et PR fusionnée après revue. |
| P3 | 20 | 0 | 0 | 0 | 20 | P2-020 et les interfaces véhicule stables. | Chaque réglage a un effet physique mesuré et des tests de non-régression. |
| P4 | 14 | 0 | 0 | 14 | 0 | P2 et P3 ; certaines réactions météo dépendent de P6-001. | Scénarios d’IA reproductibles, aucune voiture bloquée et performances acceptables. |
| P5 | 16 | 0 | 0 | 16 | 0 | P2, P4 et les modèles de voiture/carrière. | Saisons, contrats, points et sauvegardes testés de bout en bout. |
| P6 | 12 | 0 | 0 | 12 | 0 | P2, P3 et P4 ; P6-001 est avancé pour débloquer P4-008. | Événements testés logiquement, visuellement et en performance. |
| P7 | 10 | 0 | 0 | 10 | 0 | P5, P6 et validation explicite de l’architecture réseau. | Architecture réseau validée, tests sécurité/charge et synchronisation validés. |

## Lecture exacte des compteurs

- Total : **100 tâches**.
- Statuts : **4 validées**, **1 en cours**, **11 à tester**, **2 prêtes**, **29 à planifier**, **53 bloquées**.
- Non validées : `100 − 4 = 96`.
- Non validées et non bloquées : `96 − 53 = 43`.
- Non bloquées au sens large, validées incluses : `100 − 53 = 47`.
- Les **43** tâches restantes non bloquées se décomposent en **1 en cours + 11 à tester + 2 prêtes + 29 à planifier**.
- Dans le tableau, « Reste non bloqué » = tâches de la phase − validées − bloquées. Il ne signifie pas « toutes les tâches non validées ».

## Ordre optimal des 100 tâches

Les quatre tâches P1 déjà validées ne sont pas replanifiées. Les tâches Phase 2 marquées « à tester » seront validées sans être réimplémentées.

1. **P2-001 — Audit et finalisation de la PR #2** : revue, tests manuels et décision de fusion avec validation explicite.
2. **Consolidation de `main`** : `P1-003`, `P1-004`, `P1-006`, `P1-007`, puis contrôle des tâches P2 déjà implémentées : `P2-002`, `P2-003`, `P2-005`, `P2-006`, `P2-014`, `P2-015`, `P2-016`, `P2-018`, `P2-019`.
3. **Week-end complet** : `P2-004`, `P2-007`, `P2-008`, `P2-009`, `P2-010`, `P2-011`, `P2-012`, `P2-013`, `P2-017`, `P2-020`.
4. **Physique avancée** : `P3-PNEU-001` à `006`, `P3-FUEL-001` à `004`, `P3-DMG-001` à `004`, `P3-SETUP-001` à `003`, `P3-STRAT-001` à `003`.
5. **Modèle météo de base** : `P6-001`, avancé pour débloquer la réaction météo de `P4-008`.
6. **IA avancée** : `P4-001` à `P4-014`.
7. **Carrière** : `P5-001` à `P5-016`.
8. **Immersion restante** : `P6-002` à `P6-012`.
9. **Multijoueur** : `P7-001` à `P7-010`, uniquement après validation de l’architecture réseau.

## Première action recommandée

**P2-001 — Auditer et finaliser la PR #2** est la prochaine action : elle évite de créer des branches concurrentes et de dupliquer les tests. La PR #2 doit être relue, validée manuellement dans le navigateur et fusionnée avec ton accord explicite.

Après cette étape, la première micro-tâche de développement sera **P1-003 — Tester les checkpoints et le chrono**, en réutilisant l’infrastructure de tests de la PR #2 plutôt qu’en la dupliquant. Aucune de ces actions ne sera commencée sans ton accord.

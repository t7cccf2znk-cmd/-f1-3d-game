# ROADMAP

Roadmap en sept phases. L’ordre optimal commence par stabiliser `main`, finaliser la PR #2, puis construir le week-end avant la physique avancée. La colonne « Reste non bloqué » inclut les tâches en cours et celles à tester.

## Tableau de bord

| Phase | Tâches | Terminées | En cours | Bloquées | Reste non bloqué | Dépendances | Condition de validation |
|---|---:|---:|---:|---:|---:|---|---|
| P1 | 8 | 4 | 0 | 0 | 4 | Aucune ; base de tout le projet. | Tests conduite/chrono/IA, build et mesure de performance validés. |
| P2 | 20 | 0 | 1 | 1 | 19 | P1 validée ; PR #2 draft à finaliser avant le week-end complet. | Week-end complet simulé, menus validés visuellement et PR fusionnée après revue. |
| P3 | 20 | 0 | 0 | 0 | 20 | P2-020 et les interfaces véhicule stables. | Chaque réglage a un effet physique mesuré et des tests de non-régression. |
| P4 | 14 | 0 | 0 | 14 | 0 | P2 et P3 ; certaines réactions météo dépendent de P6-001. | Scénarios d’IA reproductibles, aucune voiture bloquée et performances acceptables. |
| P5 | 16 | 0 | 0 | 16 | 0 | P2, P4 et les modèles de voiture/carrière. | Saisons, contrats, points et sauvegardes testés de bout en bout. |
| P6 | 12 | 0 | 0 | 12 | 0 | P2, P3 et P4 ; ordre à affiner pour la météo. | Événements testés logiquement, visuellement et en performance. |
| P7 | 10 | 0 | 0 | 10 | 0 | P5, P6 et validation explicite de l’architecture réseau. | Architecture réseau validée, tests sécurité/charge et synchronisation validés. |

## Ordre recommandé

1. Finaliser l’audit et la PR #2, sans modifier `main` directement.
2. Renforcer les tests de non-régression de la Phase 1.
3. Construire la machine à états du week-end et les qualifications.
4. Introduire pneus, énergie, dégâts, réglages et stratégie un par un.
5. Développer l’IA avancée, puis la carrière.
6. Ajouter immersion et événements avec mesure de performance.
7. Étudier le multijoueur uniquement après validation d’une architecture réseau spécifique.

## Première micro-tâche recommandée

**P1-003 — Tester les checkpoints et le chrono** est la première tâche de développement prête : ses dépendances sont satisfaites et `main` ne possède pas encore de script de tests automatisés. Elle sera commencée uniquement après accord explicite sur cette roadmap.

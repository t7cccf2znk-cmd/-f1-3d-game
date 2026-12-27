# TEST_PLAN

## Résultats vérifiés lors de l’audit

- `main` : `npm run typecheck` et `npm run build` réussis ; aucun script `npm test` présent.
- Branche Phase 2 draft : `npm run typecheck`, `npm test` (**23/23**) et `npm run build` réussis.
- PR #1 : fusionnée dans `main`.
- PR #2 : draft, CI verte sur push et pull request, non fusionnée.
- Simulation Phase 1 : trois tours et trois IA terminés sans sortie de piste.

## Plans à exécuter

| Domaine | Tests unitaires | Intégration/simulation | Visuel/performance |
|---|---|---|---|
| Physique | Accélération, freinage, adhérence | Courses complètes | Essais de conduite |
| Circuits | Spline, checkpoints | IA sur 5/10 tours | Revue visuelle des tracés |
| Courses | Tours, classements | Week-end complet | Résultats et transitions |
| Pneus/énergie/dégâts | Modèles et effets | Stratégies et stands | HUD et comportement |
| IA | Personnalités | Dépassements/trafic | Scénarios observables |
| Sauvegardes | Corruption/migration | Rechargement navigateur | Persistance réelle |
| Carrière | Points/contrats | Saisons successives | Palmarès |
| Performance | Budgets unitaires | Courses longues | FPS et frame time sur PC |
| Réseau | Protocoles/sécurité | Charge et reconnexion | Tests répartis |

## Limites connues

- Test navigateur headless tenté mais bloqué par `libglib-2.0.so.0` absent.
- 60 FPS non mesuré sur PC moyen.
- Les résultats automatisés ne remplacent pas les essais visuels et de conduite humaine.

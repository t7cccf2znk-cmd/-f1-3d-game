# TECHNICAL_DECISIONS

## Décisions actées

1. **Conserver Vite, TypeScript strict et Three.js.** Ils sont déjà en place, testés et adaptés au navigateur.
2. **Conserver la physique personnalisée pour l’instant.** Rapier sera réévalué si les collisions ou la dynamique avancée demandent des fonctionnalités non maîtrisées, avec justification mesurable.
3. **Utiliser des sessions isolées.** `createSession`/`disposeSession` évite de reconstruire le projet et libère les ressources entre les courses.
4. **Séparer les tests automatisés des essais visuels.** Aucun test visuel ne sera déclaré sans exécution effective.
5. **Versionner les sauvegardes.** Les données corrompues retomberont sur des valeurs par défaut et les migrations seront testées.
6. **Introduire la physique avancée par contrats petits.** Chaque pneu, énergie, dégât ou réglage aura un effet mesurable et un test.
7. **Isoler l’IA et le réseau.** L’IA avancée conservera un solution de repli stable ; le multijoueur attendra une architecture serveur validée.
8. **Ne pas ajouter d’assets sous licence.** Les véhicules, circuits et effets resteront procéduraux.

## Décisions à réévaluer

- Intégration de Rapier après retour d’expérience sur les collisions.
- Ordre exact entre météo et réactions météo de l’IA (`P4-008` dépend de `P6-001`).
- Nécessité d’un serveur autoritaire pour le multijoueur.

# F1 3D — Phase 2

Jeu de course de Formule 1 3D dans le navigateur, construit avec Vite, TypeScript strict et Three.js.

## Lancer le jeu

Prérequis : Node.js 22 ou supérieur et npm.

```bash
npm install
npm run dev
```

Ouvrez ensuite l’adresse locale affichée par Vite, généralement `http://localhost:5173`.

## Commandes

- **↑ / W** : accélérer
- **↓ / S** : freiner
- **← / →** : braquer
- **R** : replacer la voiture au dernier checkpoint
- **C** : alterner caméra poursuite et caméra TV

Le menu permet de choisir un circuit, 5 à 10 tours, la difficulté IA et les assistances. Le contre-la-montre est solitaire et conserve les meilleurs tours dans le stockage local du navigateur.

## Vérifications

```bash
npm run typecheck
npm test
npm run build
```

La CI GitHub exécute ces mêmes commandes sur chaque push et pull request.

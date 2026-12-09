# Restera-t-il un vélo dans une heure ?

Un site qui prévoit le nombre de vélos disponibles **dans une heure** à la station Vélib' Victor Cousin - Cujas (code 5203), à 73 m de l'entrée de Paris 1, et montre les stations voisines.

Projet étudiant de big data (M1). Site indépendant, sans lien avec Vélib' Métropole.

## Comment ça marche

- **Le réseau de neurones** (8 entrées → 16 neurones ReLU → 1 sortie) a été entraîné avec PyTorch sur des relevés pris toutes les 5 minutes du 7 au 27 novembre 2026. Ses poids sont dans `modele.json` et il tourne directement dans le navigateur. Sur les jours de test, il se trompe en moyenne de 1,54 vélo, contre 1,82 pour la règle « autant de vélos qu'en ce moment ».
- **Les données en direct** : une tâche GitHub Actions (`.github/workflows/publier.yml`) relève toutes les 10 minutes environ l'état des 16 stations sur le flux open data de Vélib' Métropole, garde les relevés des 50 dernières minutes (pour la tendance sur 15 et 30 minutes) et republie le site. Le navigateur ne peut pas lire le flux Vélib' directement, d'où ce relais.
- **La météo actuelle** vient d'Open-Meteo, au Panthéon, le même point que pendant l'entraînement.
- **Les autres stations** affichent les moyennes observées pendant les 20 jours de relevés ; seule la 5203 a une vraie prévision.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site (HTML, CSS et JavaScript, sans dépendance) |
| `modele.json` | Poids du réseau, normalisation, moyennes par station et par quart d'heure |
| `scripts/releve.mjs` | Relevé des stations et préparation du dossier publié |
| `.github/workflows/publier.yml` | Relevé toutes les 10 minutes et publication sur GitHub Pages |

## Entretien

GitHub met en pause les tâches planifiées d'un dépôt public après **60 jours sans activité**. Pour relancer : onglet **Actions** → « Relevé Vélib' et publication » → **Enable workflow**, puis **Run workflow**.

Pour tester en local : `python -m http.server` dans ce dossier, puis ouvrir http://localhost:8000. Sans `live.json`, le site passe en saisie manuelle.

## Sources

- Flux open data GBFS de Vélib' Métropole : https://velib-metropole-opendata.smovengo.cloud/opendata/Velib_Metropole/
- Open-Meteo : https://open-meteo.com/

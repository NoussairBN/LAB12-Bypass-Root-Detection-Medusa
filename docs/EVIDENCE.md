# Index des preuves

| Fichier | Description |
|---|---|
| `assets/screenshots/01-environment-frida-adb.png` | Verification de Frida, Python, pip, ADB, device Android et ABI `x86_64`. |
| `assets/screenshots/02-medusa-clone-install.png` | Clone du depot Medusa et installation des dependances Python. |
| `assets/screenshots/03-medusa-start-devices.png` | Lancement de `medusa.py`, chargement de 124 modules et detection de l'emulateur. |
| `assets/screenshots/04-medusa-device-apps.png` | Selection de `emulator-5554`, affichage des proprietes Android et applications installees. |
| `assets/screenshots/05-medusa-root-module-compile.png` | Recherche `search root`, activation de `universal_root_detection_bypass`, `show mods`, puis `compile`. |
| `assets/screenshots/06-before-root-detected.png` | Etat initial : l'application affiche `Root detected!` et annonce sa fermeture. |
| `assets/screenshots/07-after-bypass-app-accessible.png` | Etat apres bypass : l'application reste accessible et le dialogue de blocage n'apparait plus. |

## Note

Les captures disponibles ne montrent pas une commande finale d'attachement/spawn Medusa sur le package cible. Le README documente donc fidelement les preuves presentes : installation, configuration, choix du module, compilation, et comparaison visuelle avant/apres dans l'application.

Les fichiers originaux fournis au depart sont conserves dans `assets/screenshots/originals/`. Les images au niveau superieur de `assets/screenshots/` sont des copies renommees pour faciliter la lecture du rapport GitHub.

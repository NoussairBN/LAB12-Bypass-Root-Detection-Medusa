# LAB 12 - Bypass de la detection de root Android avec Medusa

## Objectif

Ce depot documente le travail realise pour le lab de securite mobile : contourner une detection de root Android sur une application de test en utilisant Medusa, avec Frida/ADB comme prerequis.

Le but etait de verifier qu'une application qui bloque l'execution sur un appareil roote peut etre instrumentee afin que les controles anti-root retournent un resultat non bloque.

> Usage strictement pedagogique : les manipulations ci-dessous ont ete realisees dans un environnement de lab, sur un emulateur Android et des applications de test.

## Environnement utilise

- Systeme hote : Windows 10 / 11
- Terminal : PowerShell et Command Prompt
- Python : `3.12.10`
- pip : `25.0.1`
- Frida CLI : `17.9.1`
- ADB : `37.0.0-14910828`
- Cible Android : `emulator-5554`
- Architecture Android : `x86_64`
- Outil principal : Medusa Android Toolkit
- Application de test visible dans les captures : `Uncrackable Level 2`

## Structure du depot

```text
.
|-- README.md
|-- docs/
|   |-- COMMANDS.md
|   `-- EVIDENCE.md
|-- scripts/
|   |-- bypass_native.js
|   `-- bypass_root.js
`-- assets/
    `-- screenshots/
        |-- 01-environment-frida-adb.png
        |-- 02-medusa-clone-install.png
        |-- 03-medusa-start-devices.png
        |-- 04-medusa-device-apps.png
        |-- 05-medusa-root-module-compile.png
        |-- 06-before-root-detected.png
        |-- 07-after-bypass-app-accessible.png
        `-- originals/
```

## 1. Verification des prerequis

J'ai commence par verifier que les outils necessaires etaient disponibles sur la machine :

```powershell
frida --version
python --version
pip --version
adb version
adb devices
adb shell getprop ro.product.cpu.abi
```

Les resultats visibles dans la capture montrent :

- Frida installe : `17.9.1`
- Python installe : `3.12.10`
- ADB fonctionnel
- Un emulateur detecte : `emulator-5554    device`
- ABI de l'emulateur : `x86_64`

![Verification de Frida, Python, pip et ADB](assets/screenshots/01-environment-frida-adb.png)

Une premiere tentative de pousser `frida-server` a echoue car le fichier n'etait pas dans le repertoire courant :

```powershell
adb push frida-server /data/local/tmp/
adb: error: cannot stat 'frida-server': No such file or directory
```

Cette erreur a ete corrigee cote workflow en continuant avec Medusa, qui detecte ensuite l'emulateur via Frida/ADB.

## 2. Installation de Medusa

J'ai clone le projet Medusa depuis GitHub :

```powershell
git clone https://github.com/Ch0pin/medusa.git
cd medusa
```

Puis j'ai installe les dependances Python :

```powershell
pip install -r requirements.txt
```

La capture montre le clone du depot, puis l'installation des dependances comme `frida`, `frida-tools`, `androguard`, `apkInspector`, `cmd2` et autres librairies necessaires a Medusa.

![Clone et installation de Medusa](assets/screenshots/02-medusa-clone-install.png)

## 3. Lancement de Medusa

Apres installation, j'ai lance Medusa avec Python :

```powershell
python.exe medusa.py
```

Medusa charge ses modules et affiche :

- `Total modules available 124`
- l'interface interactive Medusa
- la liste des appareils disponibles

L'emulateur USB est visible avec l'index `3` :

```text
3) Device(id="emulator-5554", name="Android Emulator 5554", type='usb')
```

![Demarrage de Medusa et detection des appareils](assets/screenshots/03-medusa-start-devices.png)

## 4. Selection de l'emulateur Android

Dans l'interface Medusa, j'ai selectionne l'appareil `3`, correspondant a `emulator-5554`.

Medusa a ensuite affiche les proprietes du device :

- Fabricant : `Google`
- Nom produit : `sdk_gphone16k_x86_64`
- Version Android : `17`
- SDK : `37`
- Build tags : `dev-keys`

La presence de `dev-keys` est un indicateur souvent utilise par les applications pour detecter un environnement de test, debogage ou root.

Medusa affiche aussi les applications tierces installees, dont :

```text
com.withsecure.example.sieve
owasp.mstg.uncrackable3
com.withsecure.dz
com.example.navigationdrawerdemo
com.android.insecurebankv2
```

![Selection de l'emulateur et enumeration des applications](assets/screenshots/04-medusa-device-apps.png)

## 5. Recherche et activation du module de bypass root

Dans Medusa, j'ai recherche les modules lies a la detection de root :

```text
search root
```

Medusa a retourne plusieurs modules utiles :

```text
root_detection/universal_root_detection_bypass
root_detection/rootbeer_detection_bypass
root_detection/rootbeer_detection_bypass_no_obfuscation
root_detection/jailMonkey_react_native
```

J'ai choisi le module generique :

```text
use root_detection/universal_root_detection_bypass
```

Ensuite, j'ai verifie les modules actifs :

```text
show mods
```

Puis j'ai compile le script :

```text
compile
```

Medusa confirme :

```text
Script is compiled
```

![Recherche, activation et compilation du module root bypass](assets/screenshots/05-medusa-root-module-compile.png)

## 6. Etat initial : root detecte

Avant le bypass, l'application affiche une boite de dialogue bloquante :

```text
Root detected!
This is unacceptable. The app is now going to exit.
```

Cela confirme que l'application detecte l'environnement comme roote ou non conforme et empeche l'utilisation normale.

![Etat initial : root detecte](assets/screenshots/06-before-root-detected.png)

## 7. Etat apres bypass

Apres activation et compilation du module `universal_root_detection_bypass`, l'application ne montre plus la boite de dialogue `Root detected!` dans la capture finale. L'ecran principal reste accessible avec le champ de saisie et le bouton `VERIFY`.

![Etat apres bypass : application accessible](assets/screenshots/07-after-bypass-app-accessible.png)

## 8. Explication technique

Les applications Android peuvent detecter le root avec plusieurs techniques :

- verification de fichiers connus : `/system/bin/su`, `/system/xbin/su`, `busybox`
- execution de commandes comme `su` ou `which su`
- lecture de proprietes systeme comme `ro.build.tags`
- utilisation de librairies comme RootBeer
- appels natifs comme `open`, `access`, `stat` ou `lstat`

Le module Medusa `universal_root_detection_bypass` genere un script Frida qui hooke ces controles et modifie leur resultat. L'objectif est de faire croire a l'application que les indicateurs de root ne sont pas presents.

Exemples de comportements attendus :

- `Build.TAGS` retourne une valeur moins suspecte
- `File.exists("/system/xbin/su")` retourne `false`
- `Runtime.exec("su")` est bloque ou remplace
- les checks RootBeer retournent `false`
- les appels natifs vers des chemins suspects peuvent etre neutralises

## 9. Plan B avec Frida pur

J'ai ajoute dans le dossier `scripts/` deux scripts Frida qui permettent de reproduire manuellement une partie du comportement du module Medusa si l'outil ne fonctionne pas :

- `scripts/bypass_root.js` : hooks Java pour `Build.TAGS`, `File.exists`, `Runtime.exec` et RootBeer
- `scripts/bypass_native.js` : hooks natifs pour `open`, `openat`, `access`, `stat`, `lstat`

Execution possible :

```powershell
frida -U -f <package.name> -l scripts/bypass_root.js --no-pause
```

Avec les hooks natifs :

```powershell
frida -U -f <package.name> -l scripts/bypass_root.js -l scripts/bypass_native.js --no-pause
```

## 10. Conclusion

Le lab a permis de :

1. installer et verifier Frida, ADB et Python ;
2. installer Medusa et ses dependances ;
3. connecter Medusa a l'emulateur Android ;
4. identifier les modules de bypass root disponibles ;
5. activer `root_detection/universal_root_detection_bypass` ;
6. compiler le script Frida genere par Medusa ;
7. comparer l'etat avant et apres bypass avec des captures.

La preuve principale est le passage d'un etat bloque avec `Root detected!` a un etat ou l'application reste accessible apres instrumentation.

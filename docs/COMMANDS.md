# Commandes utilisees

Ce fichier resume les commandes executees ou documentees pendant le lab.

## Verification de l'environnement

```powershell
frida --version
python --version
pip --version
adb version
adb devices
adb shell getprop ro.product.cpu.abi
```

Resultats observes :

```text
frida --version -> 17.9.1
python --version -> Python 3.12.10
pip --version -> pip 25.0.1
adb devices -> emulator-5554 device
adb shell getprop ro.product.cpu.abi -> x86_64
```

## Installation de Medusa

```powershell
git clone https://github.com/Ch0pin/medusa.git
cd medusa
pip install -r requirements.txt
pip install pyreadline3
```

## Lancement de Medusa

```powershell
python.exe medusa.py
```

Selection de l'emulateur :

```text
Enter the index of the device to use: 3
```

## Module de bypass root

```text
search root
use root_detection/universal_root_detection_bypass
show mods
compile
```

Module actif :

```text
0) root_detection/universal_root_detection_bypass
```

Compilation observee :

```text
Script is compiled
```

## Plan B Frida

```powershell
frida -U -f <package.name> -l scripts/bypass_root.js --no-pause
frida -U -f <package.name> -l scripts/bypass_root.js -l scripts/bypass_native.js --no-pause
```


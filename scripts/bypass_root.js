// Frida fallback script for Android root-detection bypass in lab environments.
// Use only on applications/devices you are authorized to test.

function safeLower(value) {
  try {
    return (value || "").toString().toLowerCase();
  } catch (_) {
    return "";
  }
}

const suspiciousPaths = [
  "/system/bin/su",
  "/system/xbin/su",
  "/sbin/su",
  "/system/su",
  "/system/app/Superuser.apk",
  "/system/app/SuperSU.apk",
  "/system/bin/.ext/.su",
  "/system/usr/we-need-root/",
  "/system/xbin/daemonsu",
  "/system/etc/init.d/99SuperSUDaemon",
  "/system/bin/busybox",
  "/system/xbin/busybox",
];

function shouldBlockCommand(command) {
  const value = Array.isArray(command) ? command.join(" ") : String(command);
  const lowered = safeLower(value).trim();
  return (
    lowered === "su" ||
    lowered.startsWith("su ") ||
    lowered.includes(" which su") ||
    lowered.includes(" busybox") ||
    lowered.includes("/system/bin/su") ||
    lowered.includes("/system/xbin/su")
  );
}

Java.perform(function () {
  try {
    const Build = Java.use("android.os.Build");
    Build.TAGS.value = "release-keys";
    console.log("[+] Build.TAGS -> release-keys");
  } catch (error) {
    console.log("[-] Build.TAGS hook skipped:", error);
  }

  try {
    const RootBeer = Java.use("com.scottyab.rootbeer.RootBeer");
    RootBeer.isRooted.implementation = function () {
      console.log("[+] RootBeer.isRooted -> false");
      return false;
    };

    RootBeer.isRootedWithBusyBoxCheck.implementation = function () {
      console.log("[+] RootBeer.isRootedWithBusyBoxCheck -> false");
      return false;
    };
  } catch (_) {
    console.log("[*] RootBeer class not found; continuing");
  }

  try {
    const File = Java.use("java.io.File");
    File.exists.implementation = function () {
      const path = this.getAbsolutePath();
      if (suspiciousPaths.indexOf(path) !== -1) {
        console.log("[+] File.exists bypass:", path);
        return false;
      }
      return this.exists.call(this);
    };
    console.log("[+] java.io.File.exists hook installed");
  } catch (error) {
    console.log("[-] File.exists hook failed:", error);
  }

  try {
    const Runtime = Java.use("java.lang.Runtime");
    const JString = Java.use("java.lang.String");
    const StringArray = Java.use("[Ljava.lang.String;");

    function replacementArray() {
      const replacement = ["sh", "-c", "echo"];
      const array = StringArray.$new(replacement.length);
      for (let i = 0; i < replacement.length; i += 1) {
        array[i] = JString.$new(replacement[i]);
      }
      return array;
    }

    Runtime.exec.overload("java.lang.String").implementation = function (command) {
      if (shouldBlockCommand(command)) {
        console.log("[+] Blocked Runtime.exec:", command);
        return this.exec("echo");
      }
      return this.exec(command);
    };

    Runtime.exec.overload("[Ljava.lang.String;").implementation = function (commandArray) {
      const values = commandArray ? Array.from(commandArray) : [];
      if (shouldBlockCommand(values)) {
        console.log("[+] Blocked Runtime.exec array:", values.join(" "));
        return this.exec(replacementArray());
      }
      return this.exec(commandArray);
    };

    Runtime.exec.overload("java.lang.String", "[Ljava.lang.String;").implementation = function (command, envp) {
      if (shouldBlockCommand(command)) {
        console.log("[+] Blocked Runtime.exec with env:", command);
        return this.exec("echo", envp);
      }
      return this.exec(command, envp);
    };

    Runtime.exec.overload("[Ljava.lang.String;", "[Ljava.lang.String;").implementation = function (commandArray, envp) {
      const values = commandArray ? Array.from(commandArray) : [];
      if (shouldBlockCommand(values)) {
        console.log("[+] Blocked Runtime.exec array with env:", values.join(" "));
        return this.exec(replacementArray(), envp);
      }
      return this.exec(commandArray, envp);
    };

    console.log("[+] Runtime.exec hooks installed");
  } catch (error) {
    console.log("[-] Runtime.exec hooks failed:", error);
  }

  console.log("[+] Java root bypass script loaded");
});


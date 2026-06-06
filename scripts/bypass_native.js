// Optional Frida native hooks for root-detection bypass in lab environments.
// Use with bypass_root.js when Java hooks are not enough.

const suspiciousNativePaths = [
  "/system/bin/su",
  "/system/xbin/su",
  "/sbin/su",
  "/system/su",
  "/system/bin/busybox",
  "/system/xbin/busybox",
  "/proc/mounts",
  "/proc/self/mounts",
];

function readPath(pointerValue) {
  try {
    return pointerValue.readCString();
  } catch (_) {
    return "";
  }
}

function isSuspiciousPath(pointerValue) {
  const path = readPath(pointerValue);
  return suspiciousNativePaths.some(function (entry) {
    return path.indexOf(entry) !== -1;
  });
}

function hookPathFunction(name, pathArgumentIndex) {
  try {
    const address = Module.getExportByName(null, name);
    Interceptor.attach(address, {
      onEnter(args) {
        const pathPointer = args[pathArgumentIndex];
        if (pathPointer && isSuspiciousPath(pathPointer)) {
          this.block = true;
          this.path = readPath(pathPointer);
        }
      },
      onLeave(retval) {
        if (this.block) {
          console.log("[+] Blocked", name, "on", this.path);
          retval.replace(ptr(-1));
        }
      },
    });
    console.log("[+] Hooked", name);
  } catch (_) {
    console.log("[*] Native export not found:", name);
  }
}

hookPathFunction("open", 0);
hookPathFunction("openat", 1);
hookPathFunction("access", 0);
hookPathFunction("stat", 0);
hookPathFunction("lstat", 0);


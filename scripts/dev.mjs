import { spawn } from "node:child_process";
import process from "node:process";

const extraArgs = process.argv.slice(2);
const isWin = process.platform === "win32";

const children = [];
let shuttingDown = false;

function start(name, cmd, args) {
  const child = spawn(cmd, args, {
    stdio: "inherit",
    shell: isWin,
  });
  child.on("exit", (code) => {
    if (!shuttingDown) {
      console.log(`[${name}] بستن شد (کد ${code ?? 0})`);
      shutdown(code ?? 0);
    }
  });
  child.on("error", (err) => {
    console.error(`[${name}] خطا:`, err.message);
    shutdown(1);
  });
  children.push(child);
  return child;
}

function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of children) {
    if (c && c.exitCode === null) {
      try {
        c.kill();
      } catch {
        /* ignore */
      }
    }
  }
  setTimeout(() => process.exit(code), 200);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

// ۱) API — PHP built-in server
start("api", "php", ["-S", "127.0.0.1:8000", "-t", "backend"]);

// ۲) شبیه‌ساز — هر ۵ ثانیه داده تولید می‌کند
start("sim", "php", ["backend/simulator/generate.php", "--loop"]);

// ۳) فرانت — Vite
start("web", "vite", extraArgs);

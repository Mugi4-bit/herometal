import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const viteEntry = join(root, "node_modules", "vite", "bin", "vite.js");

if (!existsSync(viteEntry)) {
  console.error("Vite was not found. Run `npm install` first.");
  process.exit(1);
}

const processes = [
  spawn("node", ["server/index.js"], {
    stdio: "inherit",
    env: { ...process.env, PORT: process.env.PORT || "8787" }
  }),
  spawn(process.execPath, [viteEntry, "--host", "0.0.0.0"], {
    stdio: "inherit"
  })
];

const stop = () => {
  for (const child of processes) {
    if (!child.killed) child.kill("SIGTERM");
  }
};

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

for (const child of processes) {
  child.on("exit", (code) => {
    if (code && code !== 0) {
      stop();
      process.exit(code);
    }
  });
}

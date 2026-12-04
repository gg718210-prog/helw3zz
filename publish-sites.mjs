import { spawnSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [helperPath] = process.argv.slice(2);
if (!helperPath || basename(helperPath) !== "site-workflow.mjs" || process.argv.length !== 3) {
  throw new Error("Usage: node publish-sites.mjs <path to Sites site-workflow.mjs>");
}

const helper = resolve(helperPath);
const project = fileURLToPath(new URL(".", import.meta.url));
const config = readFileSync(resolve(project, ".violet/hosting.json"), "utf8");
const { project_id: projectId } = JSON.parse(config);
if (typeof projectId !== "string" || !projectId) {
  throw new Error("Set project_id in .violet/hosting.json.");
}

const nativeDirectory = resolve(project, ".openai");
const nativeConfig = resolve(nativeDirectory, "hosting.json");
const lockPath = resolve(project, ".git/violet-sites.lock");
const lock = openSync(lockPath, "wx");
let createdDirectory = false;
let createdConfig = false;

try {
  createdDirectory = Boolean(mkdirSync(nativeDirectory, { recursive: true }));
  createdConfig = !existsSync(nativeConfig);
  // The Sites helper requires this path in the Git commit and deployment archive.
  writeFileSync(nativeConfig, config);
  const result = spawnSync(process.execPath, [helper, "--project-id", projectId], {
    cwd: project,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  try {
    if (createdConfig && existsSync(nativeConfig)) unlinkSync(nativeConfig);
    if (createdDirectory && readdirSync(nativeDirectory).length === 0) rmdirSync(nativeDirectory);
  } finally {
    closeSync(lock);
    unlinkSync(lockPath);
  }
}

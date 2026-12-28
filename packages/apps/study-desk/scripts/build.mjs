import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const identityEntry = fileURLToPath(import.meta.resolve("@creator-workspace/capability-identity"));
const identitySource = path.join(path.dirname(identityEntry), "identity.mjs");
const identityHubUrl = process.env.APP_CONFIG_IDENTITY_HUB_URL || "";

if (identityHubUrl && !/^https:\/\//.test(identityHubUrl)) {
  throw new TypeError("APP_CONFIG_IDENTITY_HUB_URL must be an HTTPS URL.");
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, "site"), output, { recursive: true });
await cp(identitySource, path.join(output, "identity.mjs"));
await writeFile(path.join(output, "config.js"), "export default " + JSON.stringify({ identityHubUrl }) + ";\n");

console.log("Built Study Desk into dist/.");

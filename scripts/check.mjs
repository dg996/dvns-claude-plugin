#!/usr/bin/env node
// Controlli del plugin dvns, da lanciare nella radice del repository. Senza argomenti verifica i manifest offline; con
// --live interroga anche tools/list sul server MCP pubblico e controlla che le
// skill citino solo tool e dataset esistenti. Esce con 1 se trova errori, elencandoli tutti.
import { readFile, readdir } from "node:fs/promises";

// La radice è la cartella da cui si lancia lo script: così funziona anche letto
// dal ramo strumenti con git show, senza tenere script nel ramo convalidato.
const root = new URL(`file://${process.cwd()}/`);
const pluginRoot = new URL("plugins/dvns/", root);
const CANONICAL_ENDPOINT = "https://www.dovevannoinostrisoldi.com/api/mcp";
const errors = [];
const fail = (message) => errors.push(message);

const readJson = async (url) => JSON.parse(await readFile(url, "utf8"));

const marketplace = await readJson(new URL(".claude-plugin/marketplace.json", root));
const manifest = await readJson(new URL(".claude-plugin/plugin.json", pluginRoot));
const entry = marketplace.plugins.find((plugin) => plugin.name === manifest.name);
if (!entry) fail(`marketplace: manca il plugin ${manifest.name}`);
else {
  if (entry.source !== "./plugins/dvns") fail(`marketplace: source inattesa ${entry.source}`);
  // I client aggiornano solo quando la versione cambia: le due copie devono coincidere.
  if (entry.version !== manifest.version) {
    fail(`versione disallineata: marketplace ${entry.version}, plugin ${manifest.version}`);
  }
}
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) fail(`versione non semver: ${manifest.version}`);

const mcp = await readJson(new URL(".mcp.json", pluginRoot));
const servers = Object.values(mcp.mcpServers ?? {});
// L'apex senza www risponde 308 e alcuni client non ripetono il POST.
if (servers.length !== 1 || servers[0].type !== "http" || servers[0].url !== CANONICAL_ENDPOINT) {
  fail(`.mcp.json deve contenere solo ${CANONICAL_ENDPOINT} (http)`);
}

const skillsDir = new URL("skills/", pluginRoot);
const skills = await Promise.all(
  (await readdir(skillsDir)).map(async (name) => ({
    name,
    text: await readFile(new URL(`${name}/SKILL.md`, skillsDir), "utf8"),
  })),
);
for (const { name, text } of skills) {
  const match = text.match(/^---\nname: ([a-z0-9-]+)\ndescription: .+/);
  if (!match) fail(`${name}: frontmatter name/description mancante`);
  else if (match[1] !== name) fail(`${name}: name nel frontmatter (${match[1]}) diverso dalla cartella`);
}

async function listTools() {
  const response = await fetch(CANONICAL_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`tools/list HTTP ${response.status}`);
  const body = await response.text();
  const json = body.trimStart().startsWith("{")
    ? body
    : body.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5)).join("");
  const payload = JSON.parse(json);
  if (!payload.result?.tools) throw new Error(`tools/list senza risultato: ${json.slice(0, 200)}`);
  return payload.result.tools;
}

if (process.argv.includes("--live")) {
  const tools = await listTools();
  const toolNames = new Set(tools.map((tool) => tool.name));
  const datasetEnum = tools.find((tool) => tool.name === "query_dataset")?.inputSchema?.properties?.dataset?.enum;
  if (!Array.isArray(datasetEnum)) fail("query_dataset non espone l'enum dei dataset");
  const datasets = new Set(datasetEnum ?? []);
  for (const { name, text } of skills) {
    // Ogni identificativo snake_case tra backtick deve essere un tool o un dataset reale.
    for (const [, id] of text.matchAll(/`([a-z]+_[a-z0-9_]+)`/g)) {
      if (!toolNames.has(id) && !datasets.has(id)) fail(`${name}: ${id} non è un tool né un dataset del server`);
    }
  }
  console.log(`live: ${toolNames.size} tool, ${datasets.size} dataset`);
}

if (errors.length) {
  for (const error of errors) console.error(`ERRORE ${error}`);
  process.exit(1);
}
console.log(`ok: ${skills.length} skill, versione ${manifest.version}`);

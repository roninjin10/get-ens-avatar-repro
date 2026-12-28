import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

function run(t, lookup) {
  const cwd = mkdtempSync(join(tmpdir(), "ens-avatar-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ["package.json", "repo.js"]) {
    copyFileSync(new URL(file, import.meta.url), join(cwd, file));
  }
  const viem = join(cwd, "node_modules/viem");
  mkdirSync(viem, { recursive: true });
  writeFileSync(join(viem, "package.json"), JSON.stringify({
    type: "module",
    exports: { ".": "./client.js", "./chains": "./client.js" },
  }));
  writeFileSync(join(viem, "client.js"), `
    export const mainnet = { id: 1 };
    export const http = () => "http";
    export function createPublicClient({ chain, transport }) {
      if (chain !== mainnet || transport !== "http") throw Error("Unexpected client");
      return { async getEnsAvatar({ name }) {
        if (name !== "vitalik.eth") throw Error("Unexpected name");
        ${lookup}
      } };
    }
  `);
  return spawnSync(process.execPath, ["."], { cwd, encoding: "utf8" });
}

test("node . prints the resolved avatar or null", (t) => {
  for (const value of ["https://example.org/avatar.png", null]) {
    const result = run(t, `return ${JSON.stringify(value)};`);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, `${value}\n`);
  }
});

test("a rejected lookup reports the name and exits unsuccessfully", (t) => {
  const result = run(t, 'throw Error("RPC unavailable\\nDetails");');
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "ENS avatar lookup for vitalik.eth failed. RPC unavailable\n");
});

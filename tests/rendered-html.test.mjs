import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("uses the standard Next.js lifecycle", async () => {
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.deepEqual({ dev: pkg.scripts.dev, build: pkg.scripts.build, start: pkg.scripts.start }, { dev: "next dev", build: "next build", start: "next start" });
});

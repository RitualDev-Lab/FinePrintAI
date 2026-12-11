import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const bin = join(root, "bin", "fineprint.js");

function scoreFile(content) {
  const dir = mkdtempSync(join(tmpdir(), "fineprint-"));
  const file = join(dir, "contract.md");
  writeFileSync(file, content);
  const out = execFileSync("node", [bin, "score", file, "--json"], { encoding: "utf8" });
  return JSON.parse(out);
}

test("bundled sample agreement scores as high risk (grade F/D range)", () => {
  const out = execFileSync(
    "node",
    [bin, "score", join(root, "examples", "sample_vendor_agreement.md"), "--json"],
    { encoding: "utf8" },
  );
  const data = JSON.parse(out);
  assert.ok(data.compositeRiskScore >= 60, `expected risky sample, got ${data.compositeRiskScore}`);
  assert.ok(data.violations.length >= 3);
});

test("clean, balanced contract scores low risk", () => {
  const data = scoreFile(
    "# Services Agreement\n\nGoverned by the laws of Delaware. Either party may terminate with 30 days written notice. Liability capped at fees paid in the prior 12 months. Auto-renews monthly, cancel anytime.\n",
  );
  assert.ok(data.compositeRiskScore < 40, `expected low risk, got ${data.compositeRiskScore}`);
  assert.equal(data.violations.length, 0);
});

test("uncapped indemnification is flagged HIGH", () => {
  const data = scoreFile("Vendor shall indemnify Customer without cap for all claims arising under this Agreement.");
  const hit = data.violations.find((v) => v.category === "Indemnification");
  assert.ok(hit, "expected Indemnification violation");
  assert.equal(hit.severity, "HIGH");
});

test("nominal $0 liability cap is flagged", () => {
  const data = scoreFile("Total aggregate liability shall not exceed $0 under any circumstances.");
  assert.ok(data.violations.some((v) => v.category === "Liability Caps"));
});

test("offshore governing law is flagged", () => {
  const data = scoreFile("This Agreement shall be governed exclusively by the laws of the Cayman Islands.");
  assert.ok(data.violations.some((v) => v.category === "Governing Law & Disputes"));
});

test("missing file fails loudly instead of silently scoring 0", () => {
  assert.throws(() =>
    execFileSync("node", [bin, "score", join(root, "nope-does-not-exist.md"), "--json"], { encoding: "utf8" }),
  );
});

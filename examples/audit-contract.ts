/**
 * TypeScript Example: Air-gapped contract risk audit & redline export with FinePrint AI.
 * Run with Node / tsx after installing `@ritualdev-lab/fineprint`, or invoke `npm run demo`
 * to test the bundled zero-dependency public CLI on `examples/sample_vendor_agreement.md`.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export interface FinePrintRisk {
  category: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  explanation: string;
  recommendedClause: string;
}

export interface FinePrintAuditReport {
  compositeRiskScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  allRisks: FinePrintRisk[];
}

export async function runContractAudit(contractPath: string): Promise<FinePrintAuditReport> {
  const absPath = resolve(contractPath);
  const buffer = readFileSync(absPath);

  const fineprint = await import("@ritualdev-lab/fineprint");
  if (typeof fineprint.parseContractDocument === "function" && typeof fineprint.auditContractDocument === "function") {
    const parsed = fineprint.parseContractDocument(buffer, { filename: absPath });
    return (await fineprint.auditContractDocument(parsed)) as FinePrintAuditReport;
  }

  throw new Error(
    "Install `@ritualdev-lab/fineprint` for programmatic TypeScript AST audits, or run `node bin/fineprint.js review examples/sample_vendor_agreement.md`.",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const target = process.argv[2] ?? "examples/sample_vendor_agreement.md";
  runContractAudit(target)
    .then((report) => {
      console.log(`Risk Score: ${report.compositeRiskScore}/100 (Grade: ${report.grade})`);
      console.log(`Flagged ${report.allRisks.length} high-risk provisions.`);
    })
    .catch((err: Error) => {
      console.error(err.message);
      process.exitCode = 1;
    });
}

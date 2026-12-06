#!/usr/bin/env node

/**
 * FinePrint AI Public CLI Wrapper
 * Runs locally in-memory with zero outbound telemetry. Delegates to `@ritualdev-lab/fineprint`
 * core analyzer when installed, or falls back to baseline public contract risk signatures.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const VERSION = "1.1.0";

const BASELINE_SIGNATURES = [
  {
    category: "Indemnification",
    severity: "HIGH",
    weight: 30,
    pattern: /\bindemnify\b[\s\S]{0,350}\bwithout\s+(?:cap|limit(?:ation)?)\b|\buncapped\s+indemnif/i,
    explanation: "Agreement contains uncapped indemnification language with unbounded liability exposure.",
    recommendedClause: "Cap indemnification obligations cleanly at 12 months of fees paid under the Agreement.",
  },
  {
    category: "Liability Caps",
    severity: "HIGH",
    weight: 28,
    pattern: /\btotal\s+aggregate\s+liability\b[\s\S]{0,120}\bshall\s+not\s+exceed\s+\$(?:0|[1-9]\d{0,2})\b/i,
    explanation: "Asymmetric nominal vendor liability cap ($0-$999) leaves the counterparty under-protected.",
    recommendedClause: "Replace nominal dollar cap with mutual aggregate liability equal to 12-24 months of fees.",
  },
  {
    category: "Termination & Renewal",
    severity: "MEDIUM",
    weight: 20,
    pattern: /\bautomatically\s+renew\b[\s\S]{0,220}(?:\b(?:90|120|180)|\(\s*(?:90|120|180)\s*\))\s*days\b/i,
    explanation: "Evergreen auto-renewal requires an excessively early 90+ day written cancellation notice.",
    recommendedClause: "Require written non-renewal notice no earlier than 30 days before term expiration.",
  },
  {
    category: "Governing Law & Disputes",
    severity: "MEDIUM",
    weight: 16,
    pattern: /\bgoverned\s+(?:exclusively\s+)?by\s+the\s+laws\s+of\s+(?:the\s+)?(?:Cayman Islands|British Virgin Islands|Cyprus)\b/i,
    explanation: "Offshore exclusive governing law and venue significantly increases dispute enforcement costs.",
    recommendedClause: "Set governing law and venue to a mutually neutral jurisdiction (e.g., Delaware, NY, or CA).",
  },
  {
    category: "Non-Compete & Solicitation",
    severity: "MEDIUM",
    weight: 15,
    pattern: /\bworldwide\b[\s\S]{0,100}\bnon-?compete\b|\brestrict(?:ed)?\s+from\s+competing\b/i,
    explanation: "Broad worldwide non-compete clause restricts future commercial activity.",
    recommendedClause: "Limit restriction solely to narrow non-solicitation of direct project personnel.",
  },
];

function computeGrade(score) {
  if (score >= 80) return "F";
  if (score >= 60) return "D";
  if (score >= 40) return "C";
  if (score >= 20) return "B";
  return "A";
}

function runBaselineScan(text) {
  const violations = [];
  let compositeRiskScore = 0;

  for (const sig of BASELINE_SIGNATURES) {
    if (sig.pattern.test(text)) {
      violations.push({
        category: sig.category,
        severity: sig.severity,
        explanation: sig.explanation,
        recommendedClause: sig.recommendedClause,
      });
      compositeRiskScore += sig.weight;
    }
  }

  compositeRiskScore = Math.min(100, compositeRiskScore);
  return {
    engine: "baseline-local-heuristics",
    compositeRiskScore,
    grade: computeGrade(compositeRiskScore),
    violations,
  };
}

async function analyzeAgreement(filePath) {
  const absPath = resolve(filePath);
  const rawBuffer = readFileSync(absPath);

  try {
    const core = await import("@ritualdev-lab/fineprint");
    if (typeof core?.parseContractDocument === "function" && typeof core?.auditContractDocument === "function") {
      const contract = core.parseContractDocument(rawBuffer, { filename: absPath });
      const audit = await core.auditContractDocument(contract);
      return {
        engine: "@ritualdev-lab/fineprint",
        compositeRiskScore: audit.compositeRiskScore ?? 0,
        grade: audit.grade ?? "C",
        violations: audit.allRisks ?? [],
      };
    }
  } catch {
    // Package not installed locally; run offline baseline heuristics
  }

  return runBaselineScan(rawBuffer.toString("utf8"));
}

function formatRedlineMarkdown(report, targetFile) {
  const lines = [
    `# FinePrint AI Contract Audit (${targetFile})`,
    "",
    `- **Engine**: \`${report.engine}\``,
    `- **Overall Grade**: **${report.grade}**`,
    `- **Composite Risk Score**: **${report.compositeRiskScore} / 100**`,
    `- **Flagged Provisions**: ${report.violations.length}`,
    "",
  ];
  report.violations.forEach((v, idx) => {
    lines.push(`## ${idx + 1}. ${v.category} (${v.severity})`);
    lines.push(`- **Issue**: ${v.explanation}`);
    lines.push(`- **Recommended Redline**: ${v.recommendedClause}`);
    lines.push("");
  });
  return lines.join("\n");
}

function printHelp() {
  console.log(`FinePrint AI CLI v${VERSION}`);
  console.log("Usage:");
  console.log("  fineprint review <file> [--output <redline.md>]   Audit contract and optionally write redline markdown");
  console.log("  fineprint score <file> [--json]                   Print risk score and A-F grade");
  console.log("  fineprint --version                               Show CLI version");
  console.log("  fineprint --help                                  Show help");
}

const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) {
  console.log(`FinePrint AI CLI v${VERSION}`);
  process.exit(0);
}
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

const cmd = args[0];
const fileArg = args[1];
if (!fileArg || (cmd !== "review" && cmd !== "score")) {
  printHelp();
  process.exit(1);
}

const outputFlagIdx = args.indexOf("--output");
const outputPath = outputFlagIdx >= 0 ? args[outputFlagIdx + 1] : "";
const wantJson = args.includes("--json");

const report = await analyzeAgreement(fileArg);

if (wantJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const markdown = formatRedlineMarkdown(report, fileArg);
  if (outputPath) {
    writeFileSync(resolve(outputPath), markdown, "utf8");
    console.log(`✅ Wrote redline report to ${outputPath} (Grade: ${report.grade}, Score: ${report.compositeRiskScore}/100)`);
  } else {
    console.log(markdown);
  }
}

import fs from "node:fs";
import path from "node:path";

const pkgPath = path.resolve(process.cwd(), "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

if (pkg.private !== true) {
  console.error("Canonical ownership check failed: FinePrintAI/package.json must set \"private\": true.");
  process.exit(1);
}

if (pkg.name === "@ritualdev-lab/fineprint") {
  console.error("Canonical ownership check failed: @ritualdev-lab/fineprint is owned by RitualDev-Lab/FinePrintAI-Core.");
  process.exit(1);
}

const repo = process.env.GITHUB_REPOSITORY;
if (repo && repo !== "RitualDev-Lab/FinePrintAI") {
  console.error(`Unexpected repository context: ${repo}`);
  process.exit(1);
}

console.log(`Canonical ownership check passed: ${pkg.name} is private mirror/CLI wrapper (canonical publisher: FinePrintAI-Core).`);

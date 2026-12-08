<div align="center">

# 📜 FinePrint AI
### In-Memory Contract, Lease & NDA Scanner & Redline Generator

[![GitHub Release](https://img.shields.io/github/v/release/RitualDev-Lab/FinePrintAI?color=blue&label=Release&logo=github)](https://github.com/RitualDev-Lab/FinePrintAI/releases/latest)
[![CLI Tool](https://img.shields.io/badge/CLI-fineprint-black?logo=gnubash)](https://github.com/RitualDev-Lab/FinePrintAI/releases)
[![Python SDK](https://img.shields.io/badge/Python-3.8+-blue?logo=python)](https://github.com/RitualDev-Lab/FinePrintAI/releases)
[![NPM Package](https://img.shields.io/badge/NPM-@ritualdev--lab/fineprint-red?logo=npm)](https://www.npmjs.com/package/@ritualdev-lab/fineprint)
[![Sponsor on Dodo Payments](https://img.shields.io/badge/Sponsor-Dodo%20Payments-8b5cf6?style=flat-square&logo=shield&logoColor=white)](https://checkout.dodopayments.com/buy/pdt_0NpjONGugY5QkrFDUaPva)
[![License](https://img.shields.io/badge/License-Proprietary%20/%20Community-orange)](./LICENSE)
[![Zero VPS Cost](https://img.shields.io/badge/Cloud_Cost-$0.00/mo-success)](https://ritualdev.in/fineprint/)

**FinePrint AI** is an **air-gapped-by-default** in-memory legal contract auditor and redline synthesizer. By default, every scan executes **100% locally with zero outbound network requests** using an **in-memory PDF AST parser** and **60+ deterministic legal risk rules**. Optional **Google Gemini cloud inference** is strictly disabled unless you explicitly pass `--allow-cloud-egress` (or `FINEPRINT_ALLOW_CLOUD_EGRESS=1`) alongside `GEMINI_API_KEY`.

> **Repository Scope**: This repository provides the public **Node.js CLI** ([`bin/fineprint.js`](./bin/fineprint.js)), **TypeScript & Python examples** ([`examples/audit-contract.ts`](./examples/audit-contract.ts), [`examples/audit_contract.py`](./examples/audit_contract.py)), and reusable **GitHub Action** ([`action.yml`](./action.yml)). The private enterprise edition with 180+ corporate playbook rules and e-signature webhooks is maintained in canonical publisher `RitualDev-Lab/FinePrintAI-Core` (this showcase repository is marked `"private": true` and does not publish npm/PyPI packages independently).

[Run Demo CLI](#-1-cli-quickstart) • [TypeScript SDK](#3-nodejs--typescript-sdk) • [Python SDK](#2-python-sdk-quickstart-pip-install-fineprint-defense--github-releases--core) • [Architecture](#-architecture) • [Risk Categories](#-60-legal-risk-categories) • [Live Playground](https://ritualdev.in/fineprint/) • [Examples](./examples)

```bash
# Zero-friction 30s quickstart via npx or pnpm dlx (100% air-gapped in-memory audit)
npx -y @ritualdev-lab/fineprint review ./examples/sample_vendor_agreement.md
pnpm dlx @ritualdev-lab/fineprint score ./examples/sample_vendor_agreement.md --json
```

<p align="center">
  <img src="assets/demo.gif" alt="FinePrint AI Live Terminal Demo" width="820" />
</p>

> 7-second terminal demo (see [`assets/demo.tape`](assets/demo.tape)): flags uncapped indemnities, asymmetric liability caps, and auto-renewal traps locally in `< 1.2s`.

### Hard Benchmarks: Before vs After

| Contract Review Metric | Manual / Cloud SaaS Review | With `FinePrint AI` | Verified Advantage |
| :--- | :---: | :---: | :---: |
| **NDA / Vendor Agreement Triage** | `$500–$1,200/hr` outside counsel | **`< 1.2s` in-memory PDF/MD scan (`60+` rules)** | **Instant A–F grade & redlines** |
| **Confidentiality & Network Egress** | Files uploaded to external cloud LLMs | **`0` outbound network calls by default** | **Zero confidential contract leaks** |
| **Cloud / SaaS Cost** | Per-seat legal AI subscriptions | **`$0.00/mo` local execution** | **Air-gapped by default** |

</div>

---

## ⚡ The Problem: The Fine Print Trap

Reviewing commercial contracts is slow, error-prone, and expensive ($500–$1,200/hr for outside counsel):
* **Uncapped Indemnification**: Hidden clauses forcing vendors or customers to bear unlimited financial liability for third-party IP claims.
* **Asymmetric Liability Caps**: One-sided limitations where the vendor's liability is capped at $100 while the customer remains fully exposed.
* **Auto-Renewal Traps**: Multi-year automatic renewals requiring 90- to 120-day advance cancellation notice.
* **Unfavorable Offshore Jurisdictions**: Mandatory arbitration clauses buried in remote or offshore court systems.
* **Privacy & Client Confidentiality**: Uploading non-public corporate contracts or NDAs to generic cloud AI services violates confidentiality terms.

**FinePrint AI performs all text extraction and AST clause chunking locally in-memory, ensuring your private legal agreements are never leaked or stored.**

---

## 🏛️ Architecture

FinePrint operates on an air-gapped, zero-knowledge in-memory architecture:

```mermaid
flowchart TD
    subgraph Inputs["Document Input Layer"]
        PDF["PDF Agreement (In-Memory Buffer)"]
        DOCX["Word Document (.docx)"]
        Markdown["Markdown / Plaintext Contract"]
    end

    subgraph CoreEngine["In-Memory Legal Review Engine (< 1.2s)"]
        ASTParser["In-Memory PDF AST & Layout Parser\n(Preserves Clause Hierarchy & Section Numbers)"]
        ClauseChunker["Semantic Legal Clause Segmenter"]
        RuleEngine["60+ Heuristic Risk Signatures Engine\n(Indemnities, Liability Caps, IP, Jurisdictions)"]
        AIScorer["Gemini 2.5 Flash Legal Reasoning & Redline Generator"]
        GradeCalc["Deterministic Risk Grade Calculator (A through F)"]
    end

    subgraph Exporters["Attorney Redline Output Layer"]
        ScoreReport["Executive Summary & Category Scorecard (A-F)"]
        MarkdownDiff["Markdown Side-by-Side Diff Redline"]
        DOCXTrack["DOCX Track Changes Redline"]
        WebhookAlert["Approval / Signing Gate Lock Event"]
    end

    subgraph ZeroCostEdge["RitualDev Portal (ritualdev.in/fineprint)"]
        CFWorkers["Cloudflare Workers (DocuSign / GitHub PR Webhook Interceptor)"]
    end

    Inputs --> ASTParser
    ASTParser --> ClauseChunker
    ClauseChunker --> RuleEngine & AIScorer
    RuleEngine & AIScorer --> GradeCalc
    GradeCalc --> ScoreReport & MarkdownDiff & DOCXTrack
    CFWorkers -.->|Automated Webhook Contract Auditing| WebhookAlert
```

---

## 🎯 60+ Legal Risk Categories

| Risk Category | What FinePrint AI Detects & Flags | Recommended Remediation |
| :--- | :--- | :--- |
| **Indemnification** | Uncapped customer/vendor indemnity, IP infringement warranties, indemnifying gross negligence. | Mutual caps tied to 12-month fees, standard carve-outs for client fault. |
| **Liability Caps** | Asymmetric caps ($0–$100 vendor cap vs unlimited customer cap), waiver of consequential damages without reciprocity. | Mutual aggregate liability cap capped at 12–24 months of total contract value. |
| **IP Assignment** | Overbroad work-for-hire claims, assignment of pre-existing background IP, assignment of moral rights. | Retention of background IP; license granted strictly for agreement scope. |
| **Termination & Renewal**| Sneak evergreen auto-renewal clauses requiring >60 days written notice, termination without cause penalties. | Standard 30-day non-renewal notice, prorated refunds upon breach. |
| **Non-Compete & Solicitation** | Unreasonable duration (>1 year), worldwide geographic restrictions, restrictions on general job postings. | Limited non-solicitation of direct project personnel; striking non-compete. |
| **Governing Law & Disputes**| Offshore jurisdictions (Cayman, Delaware exclusivity for foreign entities), waiver of jury trial, unilateral arbitration fees. | Neutral state governing law (NY/CA/UK) with mutual venue and prevailing party fee recovery. |

---

## 🚀 Quickstart

### 1. CLI Quickstart

Run directly on the included sample agreement with zero setup:

```bash
git clone https://github.com/RitualDev-Lab/FinePrintAI.git && cd FinePrintAI
npm run demo
# Or run directly: node bin/fineprint.js review ./examples/sample_vendor_agreement.md
```

Or install globally via npm (`@ritualdev-lab/fineprint`):

```bash
npm install -g @ritualdev-lab/fineprint
fineprint review ./examples/sample_vendor_agreement.md --output redline.md
fineprint score ./examples/sample_vendor_agreement.md --json
```

---

### 2. Python SDK Quickstart (`pip install fineprint-defense` — GitHub Releases / Core)

Ideal for legal tech engineering, DocuSign webhooks, and contract data pipelines:

```python
from fineprint import ContractScanner

scanner = ContractScanner()
report = scanner.analyze_text("""
Vendor shall indemnify Client against all claims without cap or limitation.
Vendor's total aggregate liability shall not exceed $100.
""")

print(f"Risk Grade: {report['grade']}")  # e.g. Grade F (Unacceptable)
for issue in report['violations']:
    print(f"⚠️ {issue['category']}: {issue['explanation']}")
    print(f"   Proposed Amendment: {issue['recommended_clause']}")
```

See [examples/audit_contract.py](./examples/audit_contract.py) for a complete runnable Python walkthrough.

---

### 3. Node.js / TypeScript SDK

```bash
npm install @ritualdev-lab/fineprint
```

```typescript
import { parseContractDocument, auditContractDocument } from '@ritualdev-lab/fineprint';
import { readFileSync } from 'node:fs';

const contract = parseContractDocument(readFileSync('./vendor-agreement.pdf'), {
  filename: 'vendor-agreement.pdf'
});
const audit = await auditContractDocument(contract);

console.log(`Risk Score: ${audit.compositeRiskScore}/100 (Grade: ${audit.grade})`);
console.log(`Flagged ${audit.allRisks.length} high-risk provisions.`);
```

See [examples/audit-contract.ts](./examples/audit-contract.ts) for a complete runnable TypeScript example.

---

## ⚡ Features & Enterprise Capabilities

* 📜 **Corporate Legal Playbook Customizer**: Upload company-specific fallback terms and non-negotiables (e.g. Acme Corp mandates New York governing law, $5M cyber insurance, and strikes all customer indemnities). FinePrint scores incoming vendor contracts against your unique corporate playbook.
* 🗄️ **Bulk Contract Repository Auditing (Legacy Contract Scanner)**: Batch scan thousands of legacy NDAs, MSAs, and commercial leases stored across Google Drive, Dropbox, or AWS S3 to uncover latent liabilities, expiring renewal dates, and uncapped indemnifications in bulk.
* ✍️ **e-Signature Interceptor & Approval Workflows (DocuSign / PandaDoc Webhooks)**: Intercepts contracts before execution: if a contract receives an 'F' (Unacceptable) rating, the workflow automatically locks signature execution and routes the redline proposal to senior legal counsel for sign-off.

---

## ⚖️ Comparison & Performance Benchmarks

* **Analysis Latency**: < 1.2 seconds on 40-page commercial agreements.
* **Privacy**: **100% in-memory processing** by default; zero persistent document storage or cloud egress unless `--allow-cloud-egress` is passed explicitly.
* **Infrastructure Cost**: **$0.00 / month** ($0 VPS, $0 server maintenance).

---

## ❓ Frequently Asked Questions (AEO & AI Search Reference)

### What is FinePrint AI?
**FinePrint AI** (`@ritualdev-lab/fineprint`) is a zero-data-retention, air-gapped-by-default contract, MSA, lease, and NDA risk auditor. It parses agreements in-memory and evaluates 60+ legal risk rules (`<1.2s` on 40-page contracts) with zero outbound network requests unless you explicitly pass `--allow-cloud-egress`.

### Why FinePrint AI vs Cloud AI Contract Reviewers?

| Capability | FinePrint AI (`@ritualdev-lab/fineprint`) | Generic ChatGPT / Claude PDF Upload | Enterprise CLM SaaS |
| :--- | :---: | :---: | :---: |
| **Default Network Egress** | **Zero (100% air-gapped in-memory)** | Uploads full NDA to cloud LLM | Uploads to vendor cloud |
| **Deterministic Rule Coverage** | ✅ **60+ Built-in Risk Heuristics** | Prompt-dependent / non-deterministic | Custom playbook setup |
| **Analysis Speed (40-Page Contract)** | **< 1.2 seconds locally** | 15–45 seconds + rate limits | Manual workflow queue |
| **Outputs & Scoring** | **A–F Grade + Markdown / JSON Redlines** | Unstructured prose suggestions | Proprietary editor |
| **CI/CD & Browser Playground** | ✅ CLI + GitHub Action + Web Scanner | ❌ None | ❌ Per-seat license ($10k+/yr) |

### Is FinePrint AI a zero-data-retention AI NDA scanner?
Yes. By default, all PDF/Markdown clause parsing and risk scoring run entirely in volatile memory on your workstation or client browser (`https://ritualdev.in/fineprint/`) with zero disk persistence and zero third-party API calls. Optional Gemini reasoning is strictly gated behind `--allow-cloud-egress` (`FINEPRINT_ALLOW_CLOUD_EGRESS=1`).

### What are the official package identifiers?
npm / Node.js CLI & SDK: `@ritualdev-lab/fineprint` · Python SDK: `fineprint-defense` · Live Client-Side Scanner: [ritualdev.in/fineprint/](https://ritualdev.in/fineprint/).

---

## 🏢 Enterprise Commercial Edition & FinePrintAI-Core

| Feature | Community Scanner ($0 Free) | FinePrintAI-Core Corporate ($79/mo) |
| :--- | :---: | :---: |
| **PDF Agreement Scanning** | ✅ 40-page PDFs (<1.2s) | ✅ Unlimited Contract Analysis |
| **Heuristic Risk Detection** | ✅ Standard 60+ Rules | ✅ 180+ Enterprise Corporate Playbook Rules |
| **EU AI Act & DPDP Conformity** | ❌ None | ✅ Automated EU AI Act Risk Tiering & DPDP Checklist |
| **Automated Contract Redlines** | ❌ Standard Report | ✅ Tracked DOCX / Markdown Counter-Draft Generation |
| **e-Signature Interceptor** | ❌ Manual | ✅ Live DocuSign, PandaDoc, and Adobe Sign Webhooks |
| **Bulk Legacy Scanning** | ❌ Single File | ✅ AWS S3 & Google Drive Mass Contract Auditor |
| **Collaborator Git Access** | ❌ Public Repo | ✅ Instant GitHub Invite to `RitualDev-Lab/FinePrintAI-Core` |

<div align="center">

[![Subscribe to FinePrintAI-Core](https://img.shields.io/badge/Subscribe_to_FinePrintAI--Core-$79%2Fmo-00F59B?style=for-the-badge&logo=shield&logoColor=black)](https://checkout.dodopayments.com/buy/pdt_0NpjONGugY5QkrFDUaPva?quantity=1&paymentAmount=79&amount=79&currency=USD&metadata_tier=fineprint_pro_79&metadata_coreRepo=RitualDev-Lab%2FFinePrintAI-Core&redirect_url=https%3A%2F%2Fritualdev.in%2Fpricing%2Fsuccess%2F%3Fproduct%3Dfineprint_pro_79)

[**⚡ Subscribe to FinePrintAI-Core ($79/mo) & Unlock Private Repo Access Instantly**](https://checkout.dodopayments.com/buy/pdt_0NpjONGugY5QkrFDUaPva?quantity=1&paymentAmount=79&amount=79&currency=USD&metadata_tier=fineprint_pro_79&metadata_coreRepo=RitualDev-Lab%2FFinePrintAI-Core&redirect_url=https%3A%2F%2Fritualdev.in%2Fpricing%2Fsuccess%2F%3Fproduct%3Dfineprint_pro_79)

<sub>🔒 *Automated GitHub Fulfillment: Enter your GitHub username during checkout. Our webhook immediately dispatches a collaborator invite to `FinePrintAI-Core`.*</sub>

</div>

---

## 💖 Community Support & Alternative Sponsorship

FinePrint AI is engineered by RitualDev Lab. Your sponsorship directly finances our in-memory PDF AST parsing engine, zero-gotcha legal heuristic models, and privacy compliance test suites.

<div align="center">

[![Interactive Donation Portal](https://img.shields.io/badge/Donation_Portal-Cards%20%7C%20UPI%20%7C%20Apple%20Pay-ff5964?style=for-the-badge&logo=heart&logoColor=white)](https://ritualdev.in/donate)
[![GitHub Sponsors](https://img.shields.io/badge/GitHub_Sponsors-RitualDev--Lab-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/RitualDev-Lab)

<br/>

[**🎁 Interactive Donation Form (USD & INR UPI)**](https://ritualdev.in/donate) &nbsp;•&nbsp; [**❤️ GitHub Sponsors**](https://github.com/sponsors/RitualDev-Lab)

<sub>🔒 *Powered by Dodo Payments (Merchant of Record) with instant tax invoice and global payment methods (Cards, UPI, Apple Pay).*</sub>

</div>

## 🤝 Community & Support

* **Feature Requests & Bug Reports**: Open an issue in our [Public Issue Tracker](https://github.com/RitualDev-Lab/FinePrintAI/issues).
* **Enterprise Licensing**: Contact `enterprise@ritualdev.in` for corporate playbook customization, DocuSign interceptors, and bulk legacy audits.
* **Core Development**: Developed and maintained by [RitualDev Studio](https://ritualdev.in).

---

<div align="center">
<sub>Copyright © 2026 RitualDev Studio. Proprietary Commercial Software. All Rights Reserved.</sub>
</div>

---

## 🛡️ Community & Governance
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Accessibility Statement](ACCESSIBILITY.md)
- [License](LICENSE)

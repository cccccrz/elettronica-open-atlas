# Elettronica Atlas · contributor entry / 协作者入口

This is the public, offline-readable Atlas. Read only the files needed for your assigned task. The rules below apply to people and AI-assisted contributors; they do not grant more access, install tools, or authorize publication.

## 1. Start here / 先确定任务

- Read [contribution requirements 中文](CONTRIBUTING.md) / [English](CONTRIBUTING.en.md) and [collaboration workflow](docs/collaboration.md). For new functionality or cross-module changes, use [project specification](docs/project-spec.md), its requirement IDs and [feature map](docs/feature-map.md); for routine content edits only read relevant rows and keep the existing ticket. See the pinned [v0.5 spec-driven workflow](https://github.com/cccccrz/ai-engineering-workflows-open/blob/b418b4849ac1a670bd5cc8a211edfa7ef2a41997/docs/spec-driven-development.md#english-summary) for Lite/Full routing. They govern the actual work, rather than this entry repeating them.
- When selecting new content work, use the [development roadmap](docs/development-roadmap.md) and verified gaps; this priority does not override existing scoped tasks, QA or privacy. Do not force chapter-end programming where it has no teaching benefit.
- Use the existing issue/ticket and its canonical IDs. Route the task to the reusable [domain lane](docs/collaboration.md#固定方向分支与复用2027-01-02); reserve temporary branches for necessary isolation or small fixes, not each new chapter. One integration owner and one open PR per lane; sync the idle lane to `main` by verified fast-forward after merging. Never force-push or overwrite another author's work. Verify current `main` full SHA and candidate branch HEAD, owner, allowed paths and dependencies. Keep a single authoritative explanation and existing deep links. If a scope overlaps, coordinate before editing.
- Choose relevant capabilities using the Atlas [task-to-Skill matrix 中文](CONTRIBUTING.md#41-skill-选用与知识库场景) / [English](CONTRIBUTING.en.md#41-skill-selection-for-atlas-work) and the [pinned shared catalog v0.4](https://github.com/cccccrz/ai-engineering-workflows-open/blob/9edb60d7978668e87b42a48ccfd6c33e7c827520/docs/skills.en.md). Inventory actual tools and versions read-only; use equivalent approved manual steps when unavailable. Do not automatically install or run unfamiliar instructions, or bypass authorization.

## 2. Route to the relevant files / 按任务定位

| Task / 任务 | Start with / 首先查看 |
| --- | --- |
| Taxonomy, canonical IDs, prerequisites | `assets/taxonomy.js`, `assets/catalog.js` |
| Lesson, formula or example | Find canonical ID in `assets/taxonomy.js`, then verify its record in the authoritative existing content module (`assets/focus-content.js`, `assets/legacy-content.js`, `assets/pilot-content.js` as applicable); consult `assets/catalog.js` only for applicable legacy/catalog metadata |
| Teaching demonstration | Existing `assets/demos.js`, `assets/pilot-demo.js`, `assets/ssp-demo.js`, `assets/fixed-demo.js` as applicable |
| Navigation, layout, rendering | `index.html`, `assets/app.js`, `assets/style.css`; keep the current design and bundled math renderer |
| Documentation, coordination, releases | [collaboration workflow](docs/collaboration.md), [PR template](.github/PULL_REQUEST_TEMPLATE.md), current [README release record](README.md#本地阅读) |

Do not load or edit unrelated modules, private materials, secrets, or protected originals. New dependencies, external code and assets require scope, source/license, risk review and approval.

## 3. Verify, then hand off / 验证与交接

- Use the relevant [behavior maps](docs/feature-map.md) and the existing [release metrics](docs/release-metrics.md); choose applicable cases, never treat a pending UX check as an implemented guarantee.
- This repository is a static offline site. Open `index.html` in a browser using the actual affected entry points. Check deep links, calculations, interaction, narrow/mobile and desktop widths as applicable. Independently recalculate changed mathematical examples and run original code examples in a suitable authorized environment.
- For changed JavaScript, an available Node.js runtime can run `node --check assets/app.js` (substitute the actual changed JavaScript path) for each changed file (syntax only; record the actual Node version and result). This is not a full test or browser check. Run the [content-only L0 guard](qa/README.md) with the verified base/candidate and ticket-defined chapter/ID scope when applicable. It is not a full test runner or automatic CI gate; shared/UI/mixed changes require the appropriate full checks. No package lock, tool-version file, or custom CI workflow is provided at this revision. Do not claim CI ran or install tools merely to satisfy the syntax command; use an equivalent check or record the blocker.
- Use the independent G0–G4 requirements in [collaboration](docs/collaboration.md#4-独立-qa-与发布关卡) and record actual evidence in the [PR template](.github/PULL_REQUEST_TEMPLATE.md). Required gates apply even with no Skill. Documentation-only tasks use applicable checks, not unrelated UI tests.
- Record candidate SHA and PR status, owner, next action and review condition. A merged PR is not a verified release; the sole publisher advances the fixed `publish` ref only to an exact independently approved descendant, verifies the live site, and preserves rollback references and independent decisions. For this large public repository, push development only to its designated lane and merge into `main` through independently reviewed PRs, including documentation updates. Do not create a new Pages source branch or long-lived development branch for every batch. Keep the approved fixed lanes and safely reclaim temporary branches after closure. Close out using [branch lifecycle v0.4](https://github.com/cccccrz/ai-engineering-workflows-open/blob/de9805658ef1ea6e9d9662399e2c7d03dd47f3df/docs/branch-lifecycle.en.md); no branch deletion without separate explicit authorization and confirmed dry-run.

Design reference for the concise project routing pattern: [AIRI's public AGENTS.md](https://github.com/moeru-ai/airi/blob/main/AGENTS.md). Project-specific routes and rules above are authored for this Atlas; no external instructions are installed.

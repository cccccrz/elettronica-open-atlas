# 分级 QA｜Lean / Fast / Robust

## Fast guard (内容增量)

本目录是公开 Atlas 的快速前置验证，不是完整 QA 或发布许可。对仅修改 `assets/focus-content.js`、`index.html` 中对应缓存 token 的内容候选，先核实准确的 base 和 candidate SHA，分别获取只读快照；从任务票据列出预期章节和新增 canonical IDs，**不从候选自行生成预期**。Python 3 + Node.js，无新增依赖：

```sh
python qa/verify-fast.py --base /path/to/verified-base --candidate /path/to/candidate \
  --chapter parallel-threads --chapter statistics-simulation \
  --new-id parallel-threads-openmp --new-id parallel-threads-race \
  --new-id parallel-threads-affinity --new-id statistics-simulation-monte-carlo \
  --new-id statistics-simulation-bootstrap --new-id statistics-simulation-cross-validation \
  --new-id statistics-simulation-uncertainty
```

预检包括 JSON 数据、canonical ID 唯一性及归属、已有正文不丢失、已完/待建计数、关联入口、变更路径、未认领章节和图不被改写、脚本语法、缓存 token 更新。共享 app、CSS、目录、混合 UI 或其他变更不能用该路径判定通过：使用对应完整检查。缺失环境或不确定输入不能标 PASS。

The guard compares the entire extracted tree, excluding only `.git`, and accepts changes only to the two content-only paths named above. It is not a general-purpose validator, and does not check mathematical correctness, licensing/privacy, rendering, browser interactions, code execution, or deployment. Review the **entire Git diff** separately, including non-runtime files. Never disable a required assertion merely to obtain a green result. Individual content reviewers must still independently recalculate affected examples, check sources, and exercise the actual reader. Desktop-first visual checks at affected desktop widths, a representative mobile smoke test (readability, essential controls and no horizontal page overflow), integration regressions, and live exact-SHA manifest verification remain mandatory at their existing gates. Expand mobile testing for mobile-specific changes or detected regressions; do not lower mathematical, correctness, privacy or accessibility requirements. Use full QA if scope is ambiguous, shared code changes, data model changes, an old check fails, or a guard cannot run.

## 编程示例导航预检 / Code-example navigation preflight

现有编程示例以章节 ID 和原始标题生成独立链接。同章标题必须为非空字符串且精确唯一；不同章允许同名。没有示例的章节仍不显示空组。已有标题尽量稳定，长期分享使用章节 /code 链接，而不是依赖题名。This guard also runs in the content-only inventory. For mixed UI/content candidates and every changed example list, run the standalone preflight on the exact candidate (it does not replace full browser QA):

```sh
python qa/verify-fast.py --candidate /path/to/candidate --code-titles-only
python qa/test_code_titles.py
```

Title-only validation does not require adding programming examples. Ordinary worked examples and QA-only scripts are not included. Do not change published content or routes merely to satisfy tests; synthetic cases remain in this test file.

## Reproducible pilot / 可复现实测

Use R32’s exact post-release integration baseline `fe4f3bf75e5ae9c38338b818c50843a8f0b2020b` (runtime same as verified R32 release `85127ab7a6c27550e536b26052831a47cb95558a`) and reviewed R33 integration `b2246d8dddd696cd2581ab2ff396aa4194356811` (this is a candidate commit; publication is a separate fact). Download each exact public snapshot independently and verify hashes; do not rely on moving branch names. Run `python qa/test_verify_fast.py --base /path/to/R32 --candidate /path/to/R33` for a known passing transition plus deliberately invalid variants (temporary copies only). The script is specifically tied to this historical pilot, not a way to set arbitrary future expected counts. It does not publish or edit inputs.

Pilot (2027-01-02, Python 3.12.16, Node 24.24.0): both exact snapshot trees matched all 24 Git blobs after refreshing the local README metadata. Five successful L0 runs had median 0.1623 s (0.1323–0.2561 s); all 16 deliberate regression variants were rejected. A separate independent reviewer reran the guard and confirmed the 16 rejections. The existing full Chromium integration ran successfully in 18.097 s on the same runtime fixture. These timings describe different coverage, not an equivalent replacement. The live R33 release is outside this pilot.

Benchmark the fast guard and full integration separately; record five warm runs, median, environment, exact scope, false negatives and actual regression evidence. A smaller/faster test set with different coverage is **not** a like-for-like speedup of full QA. Keep the full integration and release gates; revise routing only when measurements support it. If a real bug escapes, reproduce it on the original version before testing the fix, and add an enduring check when it has a clear behavior-level invariant. Prefer fewer useful checks to duplication.

Design reference: [Ben Holmes, *It's time to fix your agent's verification loop* (original-post mirror)](https://www.xitter.cf/BHolmesDev/article/2138010573598032078). The checks and implementation here are project-specific, not copied from the article.

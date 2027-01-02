# 质量与交付度量 / Delivery and quality metrics

一次绿色构建并不是质量率；PR 数量不是目标。保持现有 [分级 QA 与发布关卡](collaboration.md#4-独立-qa-与发布关卡)，通过少量可解释的指标观察返工和交付摩擦。不要为了改善指标拆碎 PR、放宽测试或跳过审查。实际发布及准确下载以 [README](../README.md) 为准；内部逐批完成记录和测试数据无需放在正式读者界面。

| 指标 | 单位/分母及解释 |
| --- | --- |
| 首次独立内容审查通过率 | 首次独立验收即 PASS 的章数 / 首次独立验收已有明确 PASS 或需修正的章数；BLOCKED/UNKNOWN 分开记录。最终通过不改写第一次结果；集成候选 PR 的首验结果可另记，不混淆单位。 |
| 发布前返工 | 每个已检查章、候选的实际问题类别/数量和修订次数；问题被提前拦住是有效 QA，不算线上缺陷或四个失败批次。 |
| 推进耗时与发布摩擦 | 候选准备好→首次独立结论→最终通过→真实上线，各有可核 UTC 才算间隔；权限/CI/环境阻塞单列，未发布或等待不算回滚。 |
| 发布后重大纠错率（7日） | 在上线后的 7×24 小时内因错误公式/结果、实质教学错误、阅读/导航功能破坏或隐私暴露而发生公开纠正的发布批数 / 已满7日且能核实观察状态的发布批数；同一批只计一次，未满7日/未知单独标注；普通错字和计划更新不计。 |
| 回滚率（7日） | 同一已完成7日观察批次中，因为缺陷恢复已验证版本而回退的批数 / 符合观察条件的发布批数；未上线、部署重试、单纯预发布返修不算。若使用持续修复而非回滚仍可能有缺陷，不能以回滚率替代缺陷率。 |

### 初始公开案例（注意观察窗口）

- R33 的初次发布配置未成功时，旧 R32 保持可读；恢复之后 [R33 工作流](https://github.com/cccccrz/elettronica-open-atlas/actions/runs/53268208713) 成功。此为发布摩擦，不是回滚。随后固定 `publish` 的[同树验证工作流](https://github.com/cccccrz/elettronica-open-atlas/actions/runs/53268665734) 通过，证明相同已验证版本换源后仍可正确发布；不算新内容批次。
- [R34 PR #30](https://github.com/cccccrz/elettronica-open-atlas/pull/30) 两个新章中，频域章首次独立审查捕获四处问题并经修正，卷积章首验通过；整合后独立通过才上线。共两章首验，一个需修正；不能把四处问题当作四次批次失败或声称全部首次通过。实际 [R34 工作流](https://github.com/cccccrz/elettronica-open-atlas/actions/runs/53268986728) 成功。候选 L0 与完整版 Chromium 分别测得约 0.28 s、20.25 s，覆盖不同，不宣称同等覆盖提速。两次发布七日观察窗口尚未满，不能计算成熟回滚率或重大纠错率。

### 一行记录模板（建议先观察五批）

| Batch + published SHA | Candidate ready UTC / unknown | First independent scope/result | Pre-release issues / correction | Final QA UTC / unknown | Live verified UTC / unknown | Promotion friction | 7-day window end | Correction/rollback/unknown | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| （填写） | | | | | | | | | |

观察五个普通批次只是内部基线，不是统计显著结论。只在实际证据允许时计算分母、时间和比例；保持所有回归/权限/安全/发布门禁。内部数据只记录公开版本与通用技术问题，不记录个人学习状态、私人身份或原始聊天。可将有用的漏检转为代码/数据不变量；无价值的重复度量应停止。

English summary: Track first independent review outcome, intercepted rework, verified lead time and separate promotion friction. Use an explicit seven-day observation window for substantive public corrections and rollbacks, exclude incomplete/unknown windows, and keep each measurement unit consistent. Release count and PR count alone do not measure quality.

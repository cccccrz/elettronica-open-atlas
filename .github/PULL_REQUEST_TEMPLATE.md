## 任务与范围

- 关联 Issue / 已确认票据：
- 学科 / 章节 ID / canonical IDs（逐项）：
- 基线 `main` 完整 commit SHA；相关文件 blob SHA / SHA256：
- 作者候选提交 SHA（或补丁哈希）：
- 分支记录 / Branch record：完整名称、owner、base ref / 完整 base SHA、当前完整 HEAD SHA、任务／处置状态、关联 PR/依赖、核验时间与复查或释放条件：
- 当前权威基线是否重新核对？与已发布版本有何差异？
- 学习目标、用户可见改动、负责文件及依赖：
- 明确不改动的范围 / 原有 ID、深链和共享正文保护：
- 范围认领及冲突状态（无重叠或维护者确认的整合顺序）：
- 轻量/完整档、既有 [ATL requirement](https://github.com/cccccrz/elettronica-open-atlas/blob/main/docs/project-spec.md) 或 canonical ID、可观察验收 AC、关键歧义及决定来源（适用）：
- 收敛：预期→实际行为、证据覆盖和不变范围；若需求确实改变，说明修订及独立批准，不把擅增范围列为完成：

## Skill / 能力选择（参阅 [Atlas 场景矩阵](https://github.com/cccccrz/elettronica-open-atlas/blob/main/CONTRIBUTING.md#41-skill-选用与知识库场景) / [English](https://github.com/cccccrz/elettronica-open-atlas/blob/main/CONTRIBUTING.en.md#41-skill-selection-for-atlas-work)）

- 实际能力 / Capability：具体 Skill 名称（或等价人工方法）、来源 URL / 固定版本或完整 SHA（未知填待核验）、当前环境是否实际安装/可用（不是他人的安装清单）：
- 使用理由 / Trigger：输入输出、依赖/权限/风险；外部技能审核、授权状态（不适用标 N/A）：
- 证据 / Evidence：真实执行动作/结果、测试或独立 QA 证据、失败及降级/阻塞原因。缺少工具不降低必要门槛，不虚报已安装、已调用或已通过：

## 内容与来源（适用时逐 ID）

| canonical ID | 定义/条件/原创算例或交互 | 权威参考及材料许可 | 自测证据 |
| --- | --- | --- | --- |
|  |  |  |  |

- [ ] 已确认有权提交原创内容，外部资料来源与使用权明确；没有复制受保护的原文、图、代码或例题。
- [ ] 未提交私人资料、密钥、私人历史、内部映射或未授权第三方内容。
- [ ] 没有重复正文、破坏原有 ID/深链或夸大完成状态。
- [ ] 仅在编程是学习目标或实际执行能解释关键行为时提供原创可运行示例，放在最适合讲解的位置（必要时章末），附必要注释、运行方法、真实输出及解释；无教学价值时标记 N/A，不硬塞代码。
- 编译器/解释器版本、实际运行命令与结果（适用时）：
- 代码显示与窄屏局部滚动检查（无整页溢出、无数学解析）：

## 作者自测

实际命令、计算或真实浏览器路径、尺寸、前后结果与失败修正：

已知问题、未测项、阻塞或适用的回退方法（不得以计划代替结果）：

## 分级验证 / Verification loop

- L0 快速预检：任务类型、预定范围、实际命令、基线/候选 SHA、检查耗时、PASS/FAIL/BLOCKED/N/A（[内容专用检查](https://github.com/cccccrz/elettronica-open-atlas/blob/main/qa/README.md)）；非 content-only 更改不得使用该检查冒充完整验证。
- L1 独立范围验证：固定验收标准、真实用户入口、独立计算与原失败→修复后复测；测试标准修改须单独解释并审核。
- L2 集成与发布：适用 G0–G4、准确部署 SHA、实际匿名回读及回退约束；不同覆盖层的耗时不得当同质量加速比。

## 独立 QA（由未参与实施的审核者填写）

整合候选完整 SHA：
独立核验依据与实际用例：

| 关卡 | PASS / FAIL / BLOCKED / N/A（理由） | 证据、失败及复测 |
| --- | --- | --- |
| G0 规格与范围 |  |  |
| G1 内容与功能正确性 |  |  |
| G2 教学与真实体验 |  |  |
| G3 权限、安全及发布边界 |  |  |
| G4 复测与回归 |  |  |

关键项未通过则保留候选，不合并或正式发布。流程和测试通过不代表用户/维护者已批准，不自动接受贡献。

## 维护者记录（审查后填写）

- [ ] 最新基线、变更范围、权限及独立 QA 均已核查
- [ ] 维护者明确同意合并（记录实际 SHA）
- [ ] 如涉及公开发布，单独记录所批准的发布提交、资产范围和上一已验证提交
- [ ] 通过真实匿名站点及资源/版本回读核实已上线（仅发布任务）
- [ ] 已记录 [分支生命周期](https://github.com/cccccrz/ai-engineering-workflows-open/blob/9edb60d7978668e87b42a48ccfd6c33e7c827520/docs/branch-lifecycle.md) 的收尾处置（非 Git 标 N/A），不会提前清理活跃、受保护、发布/回退、未知或有独有成果/开放 PR/依赖的分支
- 收尾 / Closeout：分支处置状态 / merge 与 release SHA（适用时）/ 回退或归档引用 / 实际清理结果或保留理由、owner、复查日期或释放条件：
- 删除审批 / Deletion approval（适用时）：独立 dry-run 证据、明确授权的分支及准确 HEAD、执行后读回核验；未删除不得标作已删除（合并不自动授权删除）：
- PR 流转状态 / PR queue state（[状态说明](https://github.com/cccccrz/elettronica-open-atlas/blob/main/docs/collaboration.md#pr-等待状态与任务状态分开)）：waiting-on-author / waiting-maintainer / blocked / ready / merged / closed-with-reason（记录实情，不要求创建标签）：
- 当前责任人 / Owner、具体下一步 / Next action、下一次复查时间或触发条件 / Review condition：
- 未合并关闭原因或实际 merge SHA（适用时；合并不表示已发布）：
- 当前任务/发布/分支处置状态及未验证部分：

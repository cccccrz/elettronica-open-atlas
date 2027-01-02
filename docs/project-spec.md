# Atlas 项目规范 / Project specification

这份文档说明公开 Atlas 当前产品契约、技术架构和边界；具体内容规范由 [CONTRIBUTING](../CONTRIBUTING.md) 管理，协作、授权及发布由 [collaboration](collaboration.md) 管理，当前版本、准确 SHA 和离线下载以 [README](../README.md#本地阅读) 为准。这里不维护第二份课程目录或变动的版本数字。规范变更必须明确目标、非目标、依赖、验收用例、是否影响旧 ID/隐私/权限，并由维护者审核，不能由作者自行增加产品范围。

## 1. Product and non-goals / 产品与非目标

- 面向电子工程学习者，包括需要查阅基础数学、信号、计算机与电子工程知识的读者。以教材式原创、公式、步骤、图示和按需互动帮助理解，而不是把知识点数量当质量。
- 公开内容使用中文讲解，首次正式术语附英文；按 canonical ID 组织唯一正文，跨学科入口复用，不重写同一知识。
- 所有运行资源随静态页面交付，可匿名浏览及离线阅读；没有账号、云端数据库、学习进度同步或用户提交 API。贡献走现有 GitHub Issue/PR 流程，不承诺尚未实现的协作社区。
- 不公开私人知识库、用户学习进度、原始受保护教学材料、真实考试资料、凭据或未获授权的第三方代码和图。当前许可状态以 README 为准。
- 开发视图只暴露已脱敏公开规划及待建路径，不是私人管理后台。不得把私有开发记录或任何访问控制寄托在 URL 参数上。

## 2. Source of truth / 架构与数据契约

```text
静态 index.html → 局部 CSS/JS/SVG 与打包的数学渲染
  ├─ taxonomy.js：canonical 规划、关系、旧路由（稳定 ID）
  ├─ catalog.js：旧知识条目索引及基础内容
  ├─ pilot-content.js / legacy-content.js / focus-content.js：现有权威原创正文及图
  ├─ demos.js / pilot-demo.js / ssp-demo.js / fixed-demo.js：已实现的演示
  └─ app.js：合并数据、校验唯一正文、按 hash 路由、搜索和渲染 reader/dev
main（审查基线） → 精确批准提交 → publish（固定发布源） → 实际 GitHub Pages
```

数据源优先级不是按文件修改时间判断。先在 `assets/taxonomy.js` 找 canonical ID 和归属，再查已存在的权威正文模块；`app.js` 会以已完成的内容覆盖旧 catalog 对应条目，同一 canonical ID 不得有两个作者正文。旧 `existingId`、legacy hash 路由和 aliases 必须保留；别名不计新正文。新增正文时只按原有结构填目标章、小节、图示；足够性与正确性独立 QA，待建不能冒充已完成。`?mode=dev` 只改变规划展示，不授予任何私有权限。

## 3. Requirement contracts / 核心验收契约

以下稳定标识用于任务和 PR 的验收追踪，不代替 canonical 知识点 ID。每项的真实操作入口与验证方法见 [Feature map](feature-map.md)。

| Requirement ID | 读者可见目标 | 通过条件 |
| --- | --- | --- |
| ATL-01 | 首页与浏览 | 门户和总览可达；学科/方向/章/节状态及计数来自同一权威数据，而非硬编码版本数字 |
| ATL-02 | 唯一知识与深链接 | canonical ID唯一且归属正确，旧链接及 aliases 有效；刷新、前进/后退不串页；无未授权改写 |
| ATL-03 | 公开与开发展示 | reader 仅显示已验收可读内容；待建直接链接不冒充讲义；dev 展示完整公开规划并区分正文和待建；别名不重复计数 |
| ATL-04 | 教材阅读体验 | 中文标题/首次术语、规范数学 HTML/MathML、例题按需展开、图解及窄屏可读、明确适用条件和算例；符合贡献规范 |
| ATL-05 | 交互与代码 | 已有演示参数、公式与图形计算一致；实践性章节按要求以真实工具运行原始示例，代码显示及局部滚动正常 |
| ATL-06 | 隐私、离线与开放贡献 | 不依赖第三方网络；无私有资料/标识/凭据或未授权素材；贡献入口明确、许可不被扩大 |
| ATL-07 | 发布与回退 | 只发布经审核精确 SHA；固定 publish 普通快进；实际 Actions、匿名页面/哈希和深链接回验，保留历史及回退 |
| ATL-08 | 分支与任务收尾 | 单一任务范围、负责人及独立验收；历史、活跃和未知依赖保留；清理需按分支生命周期执行，不以 PR 数为目标 |

## 4. Decision records and change control / 关键决策与变更

| 既定决策 | 原因与真实边界 |
| --- | --- |
| 静态、离线优先 | 降低访问与维护摩擦，任何联网服务、工具或权限扩展都需另行评估 |
| canonical taxonomy + 单一正文 | 减少重复内容、保留稳定链接；公开规划不表示全部完成 |
| reader/dev 分层 | 公开讲义与贡献路线图清晰区分；不是鉴权机制 |
| L0 快速预检 + 独立范围/完整发布 QA | 经实测降低低风险改动反馈成本，数学/体验/权限/发布真实验证不降级；见 [L0](../qa/README.md) |
| `main` / `publish` 分离 | 2027-01-02 已在 R33 同树及 R34 快进部署试点中验证，避免每批建发布分支；旧 release refs 和精确下载链接保留 |

对已明确的小内容任务用现有简洁票据；涉及新交互、数据模型、跨模块或权限变更，票据须先写清动机、具体场景、异常/边界、验收 ID 与不做什么。只有会改变结果的歧义才提问；确认后再设计、拆分、实现。对照原始需求、实现与测试证据做收敛检查；不把计划中没有授权的内容当作完成。审核通过后更新受影响文档或能力路由，保持交接可追溯。

English summary: This is the current public, static, offline-readable product contract and route to authoritative data and code. The requirement IDs above are acceptance anchors, not lesson IDs. Use scoped tickets for routine content; use explicit specification and decision records for significant functionality. Preserve permissions, public-only data, existing routes and independent verification; `main` is integration, `publish` is the single publisher. See the [English contributor guide](../CONTRIBUTING.en.md), [feature map](feature-map.md), and current [release record](../README.md#本地阅读).

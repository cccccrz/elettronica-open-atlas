# Elettronica · 电子工程知识图谱

**简体中文** | [English](README.en.md)

面向电子工程学习者的公开知识库：以系统化的学科目录、教材式讲解和可交互图解，帮助读者建立知识之间的联系，从基础数学到工程应用逐步理解。

**[进入公开网站 →](https://cccccrz.github.io/elettronica-open-atlas/)**

## 学科地图

| 领域 | 内容方向 |
| --- | --- |
| 工程数学 | 微积分、线性代数、概率统计、复变函数等 |
| 工程物理 | 电磁学、量子力学、固体物理等 |
| 电子与电气工程 | 电路、模拟与数字电子、微电子、电力电子等 |
| 信号与通信工程 | 信号与系统、统计信号处理、通信原理等 |
| 计算机科学 | 程序设计、计算机系统、操作系统等 |
| 自动化与控制 | 控制理论、动态系统、实时系统等 |
| 人工智能与机器学习 | 机器学习、数据分析与相关工程应用 |

## 学习方式

- 左侧树形导航按学科、方向、章节和小节组织，支持跨学科关联和深链接。
- 每章连续阅读；正文包含必要的定义、公式、推导、原创图解和算例，题解可按需展开。
- 交互实验将参数、图形与计算结果联动，便于观察数学关系及工程含义。
- 知识点采用稳定标识与共享正文，避免同一基础概念在不同学科重复维护。

项目仍在持续建设。学科地图展示整体规划，不代表全部讲义已经编写完成。 本阶段内容任务按[开发重点与路线](docs/development-roadmap.md)安排。

## 本地阅读

权威协作基线为 `main`，包含现行已审查内容和项目文档。当前正式网站使用固定发布源 [`publish`](https://github.com/cccccrz/elettronica-open-atlas/tree/publish)，已验证 R48 专项交互更新发布提交 [`beefa252b94213ef6c44276cc90e773a9ec4c6a3`](https://github.com/cccccrz/elettronica-open-atlas/commit/beefa252b94213ef6c44276cc90e773a9ec4c6a3)，包含 449 个可读知识点、104 个完整章节、633 个待建知识点。离线阅读请优先下载[该精确提交的 ZIP](https://github.com/cccccrz/elettronica-open-atlas/archive/beefa252b94213ef6c44276cc90e773a9ec4c6a3.zip)，解压后直接在浏览器打开 `index.html`；数学渲染、图解及交互资源均随站点提供，无需 CDN、账户或在线服务。`main` 的 ZIP 可能比正式站更新；历史 [R33](https://github.com/cccccrz/elettronica-open-atlas/tree/release-focus-r33) 和 [R32](https://github.com/cccccrz/elettronica-open-atlas/tree/release-focus-r32) 快照保留。

## 参与贡献

先查[项目规范与技术架构](docs/project-spec.md)、[行为验证地图](docs/feature-map.md)和[交付质量指标](docs/release-metrics.md)。已明确的小内容修改走轻量票据；新功能、共享架构或关键边界变化先规格化和验收追踪。

欢迎通过 [Issues](https://github.com/cccccrz/elettronica-open-atlas/issues) 提出问题和改进建议。准备贡献前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，其中包含知识归属、原创和来源要求、数学排版、交互体验、隐私保护、独立 QA 与 Pull Request 验收规则。涉及版权的贡献须遵守下列许可说明。

多人及多 AI 协作请先查阅 [协作流程](docs/collaboration.md)，按 [PR 模板](.github/PULL_REQUEST_TEMPLATE.md) 交接；通用工程协作规则采用 [AI Engineering Workflows v0.5](https://github.com/cccccrz/ai-engineering-workflows-open/blob/b418b4849ac1a670bd5cc8a211edfa7ef2a41997/README.md)，并按[共享 Skill 能力目录](https://github.com/cccccrz/ai-engineering-workflows-open/blob/9edb60d7978668e87b42a48ccfd6c33e7c827520/docs/skills.md)和[分支生命周期](https://github.com/cccccrz/ai-engineering-workflows-open/blob/de9805658ef1ea6e9d9662399e2c7d03dd47f3df/docs/branch-lifecycle.md)管理任务；具体工具可替换，独立 QA 和收尾记录不可省略。

## 许可与公开范围

项目尚未声明统一的代码或内容许可证。公开访问不等于授予复制、修改或再分发等额外权限。在明确许可证和贡献授权条款前，不接收第三方受版权保护的素材或代码进入正式库。欢迎先讨论方案和提出问题。

# 行为验证地图 / Feature map

面向贡献者和 QA 的可重放入口。只打开与变更有关的行；不可用的环境写 BLOCKED，不能虚报成功。此地图记录当前可验证契约；并不保证所有历史版本、所有真实设备或未实现功能已经通过。验收层级见 [QA 快速预检](../qa/README.md) 和 [协作规范](collaboration.md#4-独立-qa-与发布关卡)。对精确候选运行真实页面，记录实际 SHA、浏览器版本、视口、预期/实际、截图或可复核输出；重要修复应旧版失败→新版通过。

| Feature / requirement | 用户入口 / Entry | 实际控件或状态 / Check |
| --- | --- | --- |
| 门户 ATL-01 | `index.html` 或线上根 URL | `#portal`, `#portal-topic-count`, `#portal-complete-count`, `#portal-domain-count`; 七个学科卡和节点；共建入口精确链接；计数吻合独立数据账本 |
| 搜索 ATL-01/02 | 首页搜索→`#overview`、目录搜索 | `#portal-query`, `#query`, `#tree-query`, `#results .card`, `#empty`; 中文、英文、公式或相关标题；空查询/无结果、清除；可用键盘 |
| 学科树 ATL-02 | `#domain/electronics`, `#field/stat-signal`, `#chapter/signal-systems-time-convolution` | `#categories`, `#tree-scroll`, `#expand-tree`, `#collapse-tree`, `#nav-toggle`; active/expanded 状态、返回、刷新；移动端打开/关闭不改变目标路由 |
| 章/节/小标题 ATL-02/04 | `#chapter/signal-systems-time-convolution/section/signal-systems-time-convolution-discrete-convolution/subtopic/03.02.01` | `.subsection-written`, `.subsection-current`, `.subtopic-current`；原文、号、focus/滚动目标唯一，题解折叠；返回旧 `#topic/convolution`, `#topic/adc`, `#topic/lti` |
| Reader/dev ATL-03 | 普通链接；`index.html?mode=dev#overview`；选取当前账本确认为 planned 的 canonical ID（例如仍待建时 `#topic/vector-calculus-geometry-coordinates`） | reader 不展示待建内容（待建路由回 overview）；dev 保留规划标记，`#topic-count`, `#plan-count` 与独立 ledger 计数；别名只作为关联入口 |
| 数学与图 ATL-04 | 目标章与小标题 | `#reader math`, `.math-fallback`, `.math-display`, `.figure svg`；数学符号/界限实际重算、无原始控制符泄露及全页横溢、窄屏字体/对比/不裁切、不遮挡；不只看元素存在 |
| 折叠算例/编程 ATL-04/05 | 目标章的 `details.chapter-example`；`#chapter/parallel-threads` | 默认题解收起、实际展开；`.chapter-code-example`、`.chapter-code-source code`、`.chapter-code-output` 完整显示，长行局部滚动，实际编译器/解释器运行真实示例 |
| 实验 ATL-05 | `#learning-start` 相位示例，`#chapter/probability-families` 分布例 | `#hero-phase`、`#hero-phase-value` 实际参数与数值/图变化、边界及复位；分布参数、函数及结果独立复算，故障需明确异常处理 |
| 连续卷积重叠实验 ATL-05 | `#chapter/signal-systems-time-convolution/section/signal-systems-time-convolution-continuous-convolution` | `[data-demo="continuous-convolution"]` 唯一实例；时间滑块 −1…3 s、默认和复位0.5 s；边界0/2输出0、峰值1输出1；阴影、交点、三角形输出及数值同步，键盘/触摸、固定布局、章内深链接和已有实验回归。实际物理手机及屏幕阅读器仍待测试。 |
| 采样混叠实验 ATL-05 | `#chapter/mixed-signal-sampling-quantization/section/mixed-signal-sampling-quantization-anti-alias-front-end` | `[data-demo="aliasing"]` 唯一实例；采样率1 kHz，零初相100/900/1100 Hz预设产生相同11个样点；默认/复位900 Hz、滑块0…1500 Hz及Nyquist边界；独立原波形/基带曲线、数据和折叠频率同步，区分混叠和量化；键盘/触摸、固定布局、其他实验回归。实际物理手机及屏幕阅读器仍待测试。 |
| 卡诺图分组实验 ATL-05 | `#chapter/digital-electronics-boolean/section/digital-electronics-boolean-karnaugh` | `[data-demo="kmap-group"]` 唯一实例；固定三变量真值表、格雷列序00/01/11/10，m5可选无关项；选择单组检查首尾环绕、2的幂矩形、不能选必需0且至少含一必需1，实时显示保留文字；默认/复位环绕四格对应C反，开启X后底行四格对应A；键盘/触摸、固定布局、其他实验回归。只判断单组，不自动生成最简覆盖；实际物理手机及屏幕阅读器仍待测试。 |
| 离线/开放 ATL-06 | 解压确切提交→本地打开 `index.html`; 共建入口 | 离线真实浏览器不产生必要外部资源请求；只读文档/原始公开引用合法，读者无需账户，贡献链接存在 |
| 发布 ATL-07/08 | Git `main`、`publish`、Actions及公开URL | 精确 approved SHA、普通FF、实际成功部署、匿名 index/运行资源哈希、主要新旧深链；历史引用保留。任务结束给出 owner、merge/release、保留或已验证清理理由 |

## Routing the tests / 测试分级与证据

- L0：纯内容增量用 `qa/verify-fast.py`，票据先固定章/新增 ID，准确 base/candidate。否则选择相关真实检查。该脚本不代替下列行为测试。
- L1：独立验收受影响的功能/公式、例题与图，实际 320/390/1440 视口按适用检查；共享组件发生变化扩到依赖功能和异常路径。对照原预期；运行环境不可用保留阻塞。
- L2：集成与发布验证门户, reader/dev 计数、旧及新深链、匿名 exact SHA 与运行资源，以及实际发布源/Actions/回退。不要求每个内容 typo 都重跑不相关交互，不因 L0 PASS 跳过适用门禁。反复缺陷应变成确定性行为检查，而不是仅新增提示词。

### 已知后续 UX 核验（不是已实现或已上线功能）

左导航的自动滚动定位目前不应被假定已修复。下次明确授权导航/UI任务时：打开一级学科后，目标章/节点的选中状态与真实 hash 对应；当目录面板打开，目标行 `getBoundingClientRect()` 应落在 `#tree-scroll` 的可视边界内，不只测试右侧标题或选中 CSS class。桌面先把目标置于不可见区，再测试切换学科；390px 打开目录后验证，Back/Forward 保持预期路由；收起或不在可见模式时不强求滚动；避免普通滚动被抢占。先复现旧版失败并保存证据，再做独立测试。此项不能因文档新增就声称 UI 已修改，也不能在当前内容-only PR 中改共享 UI。

English summary: Use the feature rows as scoped behavior contracts with actual routes, selectors and independent evidence. The sidebar scroll check is a pending regression case for a separately approved UI task, not a feature claim. This map, together with the existing QA guard and release gates, helps designers, human contributors and agents verify the same behavior without replacing their tools or weakening requirements.

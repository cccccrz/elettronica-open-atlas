# 开发重点 / Development roadmap

本路线确定公开知识库的内容建设优先级，而非读者必须遵循的学习顺序。以下八个课程相关方向优先投入；其他学科保留目录，在存在明确先修依赖或高价值补充时安排。优先级不代表已完成、考试范围或发布承诺。

| 优先级 | 课程方向 | 重点建设 / Scope |
| --- | --- | --- |
| 1 | 信号处理 / Signal processing | 信号与系统、概率随机过程、统计信号处理、估计与滤波、频谱分析、采样与量化、DSP 时频分析。 |
| 2 | 大数据 / Big data | 数据处理、统计建模、PCA/降维、机器学习、优化、存储层次、并行计算与性能。 |
| 3 | 电力电子 / Power electronics | 功率器件、整流、DC/DC、逆变与 PWM、闭环控制、损耗效率、磁性器件、热与 EMC。 |
| 4 | 实时系统与自动化 / Real-time systems & automation | Python、OS、CPU 调度、IPC、同步与死锁；实时任务、资源共享与 RTOS、自动化及控制基础。 |
| 5 | 数字信号处理架构 / DSP architectures | 定点与滤波器实现、数据通路、并行/流水线、资源复用、RTL 加速器、SoC 集成及验证。 |
| 6 | 数字电子 / Digital electronics | 数字表示、组合与时序逻辑、时钟域、状态机、SystemVerilog、仿真与 FPGA 实验。 |
| 7 | 模拟电子 / Analog electronics | 偏置、小信号放大、差分级、运算放大器、反馈、频率响应、滤波及噪声。 |
| 8 | 微电子 / Microelectronics | 半导体器件物理、工艺、模拟/数字集成电路、综合、物理设计与 STA、可靠性。 |

## 当前执行重点 / Current execution focus

当前新任务仅聚焦信号与系统、信号处理（统计信号处理与 DSP）和实时系统与自动化（Python、OS）。既已认领的其他方向任务按原范围完成审核与发布，不中断或扩大；之后暂不新开其他方向。八项长期路线保留，待维护者调整当前重点后再恢复。数学按上述当前方向的实际依赖补充。

Current new tasks focus only on signals and systems, signal processing (statistical signal processing and DSP), and real-time systems and automation (Python and operating systems). Finish and review already-started work in other areas, without expanding it; defer new work elsewhere until the maintainer changes the current focus. The eight long-term priorities above remain unchanged.

## 调度和验收 / Scheduling and acceptance

1. 先查各方向的实际规划与已验收知识点；优先解决高优先级未建章节、明显理解缺口及被指出的质量问题，而不是为提高数量重复写已有内容。
2. 工程数学、物理、电路等按需补充，并通过稳定 ID 关联；避免每个课程重新讲同一基础，也不把所有数学前置。
3. 按难度分工、独立 QA 和真实发布；遇到工具或可靠资料不足，记录阻塞并处理其他合适任务，不用未验证输出补数量。适合交互的主题用真实计算联动；编程示例仅在有实际学习价值时添加，验证用脚本可留作 QA 证据。
4. 目录覆盖和正文深度分开统计；以当前已验证发布、内容账本和独立 QA 为准。路线可根据实际学习反馈、依赖和维护者决策调整，保留原有内容与稳定链接。不得将私人学习记录、课程编号、考期、课件或未授权资料写入公开计划。

## English summary

Prioritize the eight course-aligned directions in the table: signal processing, big data, power electronics, real-time systems and automation (Python and OS), DSP architectures, digital electronics, analog electronics, and microelectronics. Keep other planned areas available and add mathematics/physics/circuits only when prerequisites or meaningful gaps demand them. Use the actual accepted content ledger to choose gaps, not raw page counts or duplication. Preserve stable IDs; verify teaching value before adding interactions or programming examples, and keep auxiliary validation scripts as QA evidence when they do not belong in the lesson. Separate development readiness from verified deployment. The roadmap is a project priority list, not a curriculum requirement or a disclosure of personal academic information.

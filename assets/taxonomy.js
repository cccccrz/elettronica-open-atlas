"use strict";
// Domain / field / chapter / lesson. Plain ID = canonical home; "~ID" = related entry.
// Empty chapters are planning slots, not written lessons. The catalog is the only lesson body store.
window.ATLAS_TREE = [
["math","工程数学","Engineering mathematics",[
 ["calculus","微积分与数学分析",[["limits","极限、连续与导数",["derivative"]],["integrals","积分与级数",[]]]],
 ["vector-calculus","多元微积分与向量分析",[["vector-fields","多变量微分、积分与向量场",[]]]],
 ["linear-algebra","线性代数",[["matrix-ops","矩阵与线性方程",["matrix","eigen"]],["linear-spaces","向量空间与正交投影",["projection"]]]],
 ["complex","复数与复变函数",[["complex-plane","复平面、复指数与相位",["complex"]],["complex-functions","解析函数与复积分",[]]]],
 ["equations","微分与差分方程",[["ode","常微分方程",[]],["difference","差分方程",[]]]],
 ["transforms","积分变换与广义函数",[["fourier-analysis","傅里叶分析",["fourier","~convolution"]],["laplace-generalized","拉普拉斯变换与广义函数",[]]]],
 ["probability","概率论与随机过程",[["events","随机事件与概率",["conditional"]],["random-vars","随机变量、分布与矩",["distribution","variance"]],["random-vectors","随机向量与联合分布",["covariance","gaussian"]],["random-process","随机过程",["~autocorrelation","~power-spectrum"]]]],
 ["statistics","数理统计",[["estimation","统计量与参数估计",["sample-mean"]],["stat-inference","统计推断",[]]]],
 ["discrete","离散数学与数论",[["modular","整数与模运算",["modular-inverse"]],["graph-math","集合、逻辑与图",[]]]],
 ["numerical","数值分析",[["numerical-methods","数值计算与误差",[]]]],
 ["optimization","最优化",[["optimization-methods","无约束与约束优化",["~projection"]]]]
]],
["physics","工程物理与材料","Engineering physics & materials",[
 ["mechanics","力学与热学",[["mechanics-thermo","力学、热力学与传热",[]]]],
 ["electromagnetics","电磁学",[["fields-waves","电磁场、波与边界",[]]]],
 ["quantum","量子物理",[["quantum-theory","量子态与算符",[]]]],
 ["solid-state","固体物理与半导体物理",[["bands-transport","能带、载流子与输运",["~diode","~mosfet"]]]],
 ["materials","材料科学",[["materials-structure","材料结构、性能与表征",[]]]]
]],
["electronics","电子与电气工程","Electronics & electrical engineering",[
 ["circuit-theory","电路理论",[["networks","基本电路、交流与储能",["impedance","energy-storage"]]]],
 ["analog-electronics","模拟电子学",[["analog-amplifiers","放大器与运算放大器",["feedback","~mosfet","~diode"]],["analog-filters","模拟滤波器",["~impedance","~lti"]]]],
 ["digital-electronics","数字电子学",[["number-representation","数字表示",["binary","~fixed-point"]],["combinational","布尔代数与组合逻辑",["boolean","combination"]],["sequential","时序逻辑、状态机与时序约束",["fsm","timing"]]]],
 ["microelectronics","微电子与集成电路",[["device-models","半导体器件与电路模型",["diode","mosfet"]],["ic-design","模拟与数字集成电路",["~feedback","~timing"]],["ic-flow","工艺、RTL、验证、综合与物理设计",[]]]],
 ["mixed-signal","混合信号与数据转换",[["data-conversion","ADC、DAC 与采样量化",["adc","~sampling"]]]],
 ["power-electronics","电力电子学",[["power-devices","功率器件与开关",["~diode","~mosfet"]],["converters","整流、DC/DC 与逆变",["buck","~energy-storage"]]]],
 ["machines","电机与电气系统",[["machine-drives","电机、驱动与电气系统",[]]]],
 ["measurement","电子测量与仪器",[["measurements","仪器、测量与误差",["~adc","~variance"]]]]
]],
["signal","信号与通信工程","Signals & communications",[
 ["signal-systems","信号与系统",[["signal-time","时域与系统性质",["lti","convolution"]],["signal-frequency","频域分析",["~fourier"]]]],
 ["dsp","数字信号处理",[["sampling","采样、重建与混叠",["sampling"]],["numeric-dsp","数字信号的数值表示",["fixed-point"]],["digital-filter","数字滤波",["~convolution","~fourier"]]]],
 ["stat-signal","统计信号处理",[["correlations","相关函数与功率谱",["autocorrelation","power-spectrum"]],["stat-estimation","随机信号估计与预测",["~covariance","~gaussian","~projection"]]]],
 ["communication","通信与信息论",[["communication-basics","通信原理与信息度量",["~fourier","~distribution"]]]],
 ["rf-microwave","射频与微波工程",[["rf-networks","射频网络、微波与天线",["~impedance"]]]]
]],
["computing","计算机科学与技术","Computer science & technology",[
 ["programming","程序设计与软件工程",[["program-basics","程序构造与函数",["variables","functions"]],["software-design","软件设计与工程实践",[]]]],
 ["algorithms","数据结构与算法",[["recursion-algorithms","递归、复杂度与缓冲结构",["recursion","ring-buffer"]]]],
 ["os-concurrency","操作系统与并发",[["process-communication","进程与通信",["ipc"]],["synchronization","同步与资源管理",["mutex","semaphore"]]]],
 ["architecture","计算机体系结构与存储",[["pipelines","处理器流水线与性能",["pipeline"]],["memory-hierarchy","存储层次与互连",[]]]],
 ["network-distributed","计算机网络与分布式系统",[["networks-dist","网络与分布式计算",[]]]],
 ["parallel","并行与高性能计算",[["parallel-computing","并行架构与计算性能",["~pipeline"]]]],
 ["security","密码学与信息安全",[["crypto-math","密码学数学基础",["~modular-inverse"]],["security-systems","密码学与系统安全",[]]]]
]],
["control","控制与自动化","Control & automation",[
 ["control-theory","控制理论",[["feedback-systems","动态系统与反馈",["~lti","~feedback"]]]],
 ["embedded","嵌入式系统",[["peripherals","外设、中断与通信",["irq","bus","~adc"]],["emb-data","嵌入式数据与缓冲",["~ring-buffer","~fixed-point"]],["low-power","低功耗系统",["power"]]]],
 ["real-time","实时系统与调度",[["real-time-kernel","实时内核、调度与同步",["~mutex","~semaphore","~irq"]]]],
 ["industrial-automation","工业自动化与PLC",[["plc","PLC 与工业流程",[]]]],
 ["iot","物联网软硬件协同设计",[["iot-systems","物联网架构与端侧协同",["~bus","~power"]]]],
 ["integration","系统集成与调试",[["system-debugging","集成、调试与验证",[]]]]
]],
["data-ai","数据科学与人工智能","Data science & AI",[
 ["data-processing","数据处理与流式计算",[["streaming","数据处理与实时数据流",["~ring-buffer","~sample-mean"]]]],
 ["feature-engineering","特征工程与降维",[["dimension-reduction","特征表示、变换与降维",["~matrix","~eigen","~projection","~covariance"]]]],
 ["machine-learning","机器学习",[["ml-foundations","学习算法与评估",["~sample-mean","~variance"]]]],
 ["edge-ai","边缘AI与模型部署",[["edge-deployment","边端计算与模型部署",["~fixed-point","~pipeline","~power"]]]]
]]
];

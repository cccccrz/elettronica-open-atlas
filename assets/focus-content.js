window.ATLAS_FOCUS = {
  "chapters": [
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-scheduling",
      "chapterTitle": "一般操作系统的 CPU 调度",
      "intro": "调度器决定哪一个就绪任务使用处理器。本章将同一负载画成时间线，再用等待、周转、响应和利用率解释不同调度规则的取舍；不展开实时截止时间判定。",
      "lessons": [
        {
          "id": "os-concurrency-scheduling-metrics",
          "title": "周转、等待、响应时间与 CPU 利用率",
          "english": "Scheduling metrics",
          "number": "02.01",
          "definition": "处理器同一时刻只能执行一个任务（单核模型）。**就绪**（Ready）表示任务可以执行，只是尚未得到 CPU；**运行**（Running）表示正占有 CPU；**阻塞**（Blocked）表示必须等待 I/O 或其他事件，暂不能参与竞争。一次 CPU 执行片段称为 **CPU 突发**（CPU burst）。时间线是分析调度的起点：每一段持续时间必须与横轴长度成比例。",
          "formula": "令 \\(a_i\\) 为到达时刻，\\(s_i\\) 为第一次执行时刻，\\(c_i\\) 为完成时刻。\\[T_i=c_i-a_i\\]\\[R_i=s_i-a_i\\]\\[W_i=T_i-B_i-I_i\\]最后一式要求到达后直到完成，仅有运行、就绪等待、阻塞三类时间；\\(B_i\\) 是累计 CPU 运行时间，\\(I_i\\) 是累计阻塞时间（含 I/O 等待及服务）。\\[U=\\frac{t_{\\mathrm{busy}}}{t_{\\mathrm{obs}}}\\times100\\%\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "三种时间的读法",
              "body": "**周转时间**（Turnaround time）从到达到完成；**响应时间**（Response time）在本章取到首次获得 CPU 的间隔；**等待时间**（Waiting time）只统计处于就绪队列的所有区间。抢占会增加后续就绪等待，但不改变已经确定的首次响应时刻。注意应用层的响应时间可能定义为首次可见输出，本章使用调度计算的约定。"
            },
            {
              "number": "02.01.02",
              "title": "CPU 与 I/O 的并行",
              "body": "图中任务 A 在 \\([0,2)\\) 执行，\\([2,5)\\) 阻塞，\\([5,6)\\) 就绪，\\([6,8)\\) 再次执行。B 在时刻 1 到达，\\([1,2)\\) 就绪，\\([2,6)\\) 执行；C 在时刻 10 到达执行 1 单位。CPU 只在 \\([8,10)\\) 空闲。A 的周转为 8，运行 4、阻塞 3、等待 1，响应为 0。B 的周转为 5，等待和响应均为 1。观测区间 \\([0,11)\\)，利用率为 \\(9/11\\approx81.8\\%\\)。这里 I/O 与其他任务的 CPU 执行重叠，不能简单把各进程的所有时长相加作为系统时间。"
            },
            {
              "number": "02.01.03",
              "title": "用平均值比较同一负载",
              "body": "对 \\(N\\) 个已完成任务，用 \\(\\overline{W}=\\frac{1}{N}\\sum_{i=1}^{N} W_i\\) 计算平均等待；周转与响应同理。吞吐量（Throughput）是在指定观测区间内完成任务的个数除以区间时长。比较调度策略须使用相同负载、观测口径及开销假设。"
            }
          ],
          "examples": [
            {
              "prompt": "任务 D 于时刻 2 到达，就绪至 4，执行 4–7，阻塞 7–9，就绪 9–12，执行 12–14 并结束。求三种时间。",
              "solution": "\\(T_D=14-2=12\\)，\\(R_D=4-2=2\\)。CPU 总时间 \\(B_D=3+2=5\\)，阻塞 \\(I_D=2\\)，故 \\(W_D=12-5-2=5\\)，直接累计就绪段也得 \\(2+3=5\\)。"
            }
          ],
          "example": "任务 D 于时刻 2 到达，就绪至 4，执行 4–7，阻塞 7–9，就绪 9–12，执行 12–14 并结束。求三种时间。",
          "mistake": "不能把所有非执行时间当作等待时间；如果模型另外计入未归属于任何状态的切换开销，就必须明确该时间的归类。利用率也不是各任务各自运行时间占其周转时间的平均。",
          "diagram": "os-sched-states"
        },
        {
          "id": "os-concurrency-scheduling-policies",
          "title": "FCFS、SJF、SRTF 与 RR",
          "english": "CPU scheduling policies",
          "number": "02.02",
          "definition": "**非抢占调度**（Non-preemptive scheduling）允许任务运行到完成或主动阻塞；**抢占调度**（Preemptive scheduling）则允许调度器暂时停止当前任务并将其放回就绪队列。四种经典策略比较的是下一次 CPU 分配的规则，而不是让任务改变总计算量。先以单核、无 I/O、上下文切换开销为零且 CPU burst 已知的简化模型分析。",
          "formula": "\\[\\mathrm{FCFS}:\\ \\text{earliest enqueue}\\]\\[\\mathrm{SJF}:\\ \\min_i B_{i,\\mathrm{next}}\\]\\[\\mathrm{SRTF}:\\ \\min_i B_{i,\\mathrm{remaining}}\\]\\[\\mathrm{RR}:\\ \\Delta t=\\min(q,B_{i,\\mathrm{remaining}})\\]其中 \\(q>0\\) 为时间片；最小值只对就绪任务（SRTF 还包括当前运行任务）比较。发生平局时须声明一致规则。",
          "sections": [
            {
              "number": "02.02.01",
              "title": "先来先服务与最短作业优先",
              "body": "**先来先服务**（First-Come, First-Served, FCFS）按进入就绪队列的顺序非抢占运行，简单但可能产生长任务堵住短任务的护航效应（Convoy effect）。**最短作业优先**（Shortest Job First, SJF）在 CPU 可重新分配时，从当前就绪集合选下一次 CPU burst 最短者；新到达的更短任务不会抢占。在所有任务同时到达、仅有一个已知 CPU burst、无切换开销时，按长度从小到大排序可最小化平均等待：相邻两任务长度 \\(x>y\\)，长任务先运行给两者增加的等待为 \\(x\\)，换序后为 \\(y\\)，其余等待不变。"
            },
            {
              "number": "02.02.02",
              "title": "最短剩余时间的事件驱动规则",
              "body": "**最短剩余时间优先**（Shortest Remaining Time First, SRTF）在调度事件发生时比较各可运行任务的剩余 CPU burst；若新任务比运行中的任务剩余时间更短，可以抢占。事件包括到达、I/O 完成、执行完成、阻塞等；如果就绪集合未变化且没有其他调度条件变化，不必每秒重算。相同剩余时间时可约定保留当前运行任务。长任务在持续有短任务到达时可能出现饥饿（Starvation）。"
            },
            {
              "number": "02.02.03",
              "title": "时间片轮转与公平",
              "body": "**轮转调度**（Round Robin, RR）从就绪队列首部取任务，执行至 CPU burst 结束、阻塞或时间片耗尽。当片耗尽而任务尚未结束，回到队尾；若没有其他就绪任务，则可继续运行同一任务。时间片变小通常有利于交互响应，但切换成本的比例可能上升。时间片足够大，且保持同一入队规则时，行为接近 FCFS。不要把每次时钟中断都当作必然换进程。"
            },
            {
              "number": "02.02.04",
              "title": "同一组任务的四条时间线",
              "body": "图中 A 到达 0、需 CPU 6；B 到达 2、需 CPU 3；C 到达 3、需 CPU 1。RR 时间片为 2，在时刻 2 先把新到达的 B 入队，再把用完片的 A 入队。FCFS 依次运行 A、B、C；SJF 直到 6 才能重新选择 C；SRTF 在 2 与 3 两次抢占；RR 则在 2、4、6 等事件轮转。四种策略总 CPU 工作均为 10，完成顺序与等待分布却不同，平均等待分别为 \\(10/3,8/3,5/3,10/3\\)。图中的每个刻度代表 1 时间单位。"
            }
          ],
          "examples": [
            {
              "prompt": "单核无 I/O、无切换开销。P 在 0 到达需 5，Q 在 1 到达需 2，R 在 4 到达需 1。采用 SRTF，相等时保留当前任务，求时间线和平均等待。",
              "solution": "0–1 执行 P；1 时 Q 的剩余 2 小于 P 的 4，故 Q 执行至 3；3–4 执行 P；4 时 R 的 1 小于 P 的 3，故 R 运行到 5；5–8 执行 P。完成时刻 P/Q/R 为 8、3、5。等待分别 \\(8-0-5=3\\)、\\(3-1-2=0\\)、\\(5-4-1=0\\)，平均等待 \\((3+0+0)/3=1\\)。"
            }
          ],
          "example": "单核无 I/O、无切换开销。P 在 0 到达需 5，Q 在 1 到达需 2，R 在 4 到达需 1。采用 SRTF，相等时保留当前任务，求时间线和平均等待。",
          "mistake": "SJF 非抢占，SRTF 抢占；二者比较的是本模型中的 CPU burst，而非包含 I/O 的整段生命周期。RR 的队列同时事件处理规则可以不同，题目若指定则应遵从。实际系统通常只能估计下一次 burst。",
          "diagram": "os-sched-policy"
        },
        {
          "id": "os-concurrency-scheduling-queues",
          "title": "MLQ、MLFQ 与事件驱动调度",
          "english": "Multilevel queues and event-driven scheduling",
          "number": "02.03",
          "definition": "多队列调度将就绪任务分别排入不同优先级队列；先明确队列间的优先规则，再明确同一队列内的策略。**多级队列调度**（Multilevel Queue, MLQ）在经典模型中通常按预先确定的类别分队；**多级反馈队列**（Multilevel Feedback Queue, MLFQ）则依据运行历史调整任务等级，从而在不知道实际 burst 的情况下适应负载。",
          "formula": "设高等级优先号为较小整数，\\(Q_k\\) 为第 \\(k\\) 个就绪队列。严格优先的一种模型是 \\[k^*=\\min\\{k:Q_k\\ne\\varnothing\\}\\]然后从 \\(Q_{k^*}\\) 中按队内规则选择。MLFQ 的时间片、累计配额、升降级和周期提升规则必须由设计明确给定。",
          "sections": [
            {
              "number": "02.03.01",
              "title": "队列之间与队列内部",
              "body": "MLQ 可为交互任务设置短片 RR，为批处理任务设置较长片 RR 或 FCFS。严格优先队列间，高级别任务到来时可抢占正在运行的低级别任务；持续的高级负载可能使低级任务得不到执行。也可在队列间分配 CPU 份额以限制饥饿，具体策略依系统设计，不能一概而论。"
            },
            {
              "number": "02.03.02",
              "title": "反馈依据实际 CPU 消耗",
              "body": "一种教学 MLFQ：任务初入最高层，队内 RR；高层先运行，使用完该层累计 CPU 配额后降到低层。等待 I/O 不消耗 CPU 配额；短暂主动让出 CPU 也不能抹去已经使用的配额，否则任务可能通过反复提前让出来避免降级。为防长期饥饿，可定期提升任务优先级或使用等待时间提升（Aging）；这些属于明确的设计选择，并非所有实现都相同。"
            },
            {
              "number": "02.03.03",
              "title": "从事件构造一张正确时间线",
              "body": "维护当前时刻、运行任务、就绪队列和未来事件表。下一事件取下一次外部到达/I/O 完成、当前 CPU burst 完成、时间片或配额耗尽、优先级提升中最早者；推进到该时刻，先扣除运行任务的实际 CPU 时间，再处理事件，重新按策略选择，记录每段状态。无就绪任务便记空闲直到下一事件。若多个事件同刻发生，应按题目规定的顺序统一处理。这样既能避免漏画空闲，也能避免把时间片长度误当 CPU burst。"
            },
            {
              "number": "02.03.04",
              "title": "操作系统调度不等于实时保证",
              "body": "一般 OS 首要目标常是效率、吞吐、响应与公平；这里的 MLQ/MLFQ 不自动保证每项任务满足截止时间。需要截止时间保证时，须显式建模周期、期限、最坏执行时间及资源阻塞，另行判断可调度性；见实时系统方向的周期任务调度章节。"
            }
          ],
          "examples": [
            {
              "prompt": "两级 MLFQ：高层时间片和累计配额均为 2，低层时间片为 4；新任务入高层，高层严格抢占低层，不提升优先级。A 时刻 0 到达需 5，B 时刻 3 到达需 1，无 I/O 和切换开销。求执行顺序。",
              "solution": "A 在 0–2 运行高层并消耗配额，剩 3，降到低层；2–3 在低层运行，剩 2。3 时 B 入高层，抢占 A，3–4 完成 B；4–6 再运行 A 并完成。A 周转 6、等待 1；B 周转 1、等待 0。低层 A 已执行的 1 单位不是等待时间。"
            }
          ],
          "example": "两级 MLFQ：高层时间片和累计配额均为 2，低层时间片为 4；新任务入高层，高层严格抢占低层，不提升优先级。A 时刻 0 到达需 5，B 时刻 3 到达需 1，无 I/O 和切换开销。求执行顺序。",
          "mistake": "MLQ 的固定分类与 MLFQ 的动态反馈不可混淆。等待队列、优先级、剩余时间、当前时间片是不同状态；不要用一个变量代替全部。",
          "diagram": "os-sched-queues"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-random-signals",
      "chapterTitle": "随机信号模型与二阶统计",
      "intro": "从一条传感器记录出发，区分随机过程、实现与平均，再理解平稳条件、零延迟功率、相关矩阵以及有限记录估计。",
      "lessons": [
        {
          "id": "stat-signal-random-signals-process-view",
          "title": "随机信号的实现与统计视角",
          "english": "Random process",
          "number": "01.01",
          "definition": "同一传感器在相同条件下重复测量，记录的电压曲线却未必完全相同。**随机过程**（Random process）把每个时刻的随机变量组成一个族，记作 \\(X[n,\\xi]\\)，其中 \\(n\\) 表示采样时刻，\\(\\xi\\) 表示一次随机试验。固定试验得到一条样本函数；固定时刻得到一个随机变量。完整分布需要指定任意有限个时刻的联合分布，不能只看每个时刻的边缘分布。",
          "formula": "\\[\\mu_X[n]=E[X[n]]\\]\\[\\overline{x}_N=\\frac1N\\sum_{n=0}^{N-1}x[n]\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "同一时刻与同一次试验",
              "body": "**集合平均**（Ensemble average）是在同一个 \\(n\\) 对所有可能试验加权求平均。**时间平均**（Time average）是在一条实现内沿 \\(n\\) 做平均。一个传感器只能记录一条或几条实现，所以需要额外的遍历性条件，才能用后者代表前者。"
            },
            {
              "number": "01.01.02",
              "title": "边缘分布不足以描述变化",
              "body": "设 \\(A,B\\) 独立且各自取 \\(\\pm1\\) 的概率均为一半。两拍信号 \\(X=(A,A)\\) 与 \\(Y=(A,B)\\) 的每拍边缘分布完全一样，但前者两拍必然相等，后者只有一半概率相等。联合分布决定统计依赖。"
            }
          ],
          "examples": [
            {
              "prompt": "两条等概率的三拍实现分别为 \\((1,3,5)\\) 与 \\((3,1,1)\\)。求时刻 \\(n=1\\) 的集合均值和第一条记录的时间平均。",
              "solution": "集合均值 \\((3+1)/2=2\\)；第一条记录的时间平均 \\((1+3+5)/3=3\\)。两者求平均的轴不同。"
            }
          ],
          "example": "两条等概率的三拍实现分别为 \\((1,3,5)\\) 与 \\((3,1,1)\\)。求时刻 \\(n=1\\) 的集合均值和第一条记录的时间平均。",
          "mistake": "随机过程不是某一条波形。有限记录的时间平均通常也不等于已知的理论均值。"
        },
        {
          "id": "stat-signal-random-signals-autocovariance",
          "title": "自协方差、自相关与零延迟功率",
          "english": "Autocovariance",
          "number": "01.03",
          "definition": "实值、有限二阶矩的随机信号中，**自协方差**（Autocovariance）只比较偏离均值后的共同波动；自相关比较原始信号乘积。如果已有稳定的直流偏置，二者即使在零延迟处也不同。沿用上一节 WSS 定义，令 \\(k\\) 为两拍之差。",
          "formula": "\\[R_X[k]=E[X[n+k]X[n]]\\]\\[C_X[k]=R_X[k]-\\mu_X^2\\]\\[R_X[0]=E[X[n]^2]=\\sigma_X^2+\\mu_X^2\\]\\[C_X[0]=\\sigma_X^2\\]",
          "sections": [
            {
              "number": "01.03.01",
              "title": "零延迟为什么等于均方",
              "body": "在 \\(k=0\\) 时，两项是同一拍，乘积变成平方。\\(R_X[0]\\) 是平均平方值，若电压以伏特计，其单位为伏特平方；若直接换算到电阻上的物理平均功率，应再除以电阻值。均值不为零时，功率含均值平方与方差两项。"
            },
            {
              "number": "01.03.02",
              "title": "比较相关程度",
              "body": "若 \\(C_X[0]>0\\)，**归一化自相关系数**（Normalized autocorrelation coefficient）可定义为 \\(\\rho[k]=C_X[k]/C_X[0]\\)。它无量纲，\\(\\rho[0]=1\\)，由 Cauchy–Schwarz 不等式得 \\(|\\rho[k]|\\le1\\)。注意也有人把 \\(R_X[k]/R_X[0]\\) 称为归一化自相关；有非零均值时两种定义不同。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(X[n]=3+W[n]\\)，其中 \\(W\\) 是零均值白噪声，方差为 \\(4\\)。求 \\(R_X[0],C_X[0],R_X[2],C_X[2]\\)。",
              "solution": "\\(\\mu_X=3\\)，故 \\(R_X[k]=9+4\\delta[k]\\)，\\(C_X[k]=4\\delta[k]\\)，得到 \\(R_X[0]=13,C_X[0]=4,R_X[2]=9,C_X[2]=0\\)。"
            }
          ],
          "example": "\\(X[n]=3+W[n]\\)，其中 \\(W\\) 是零均值白噪声，方差为 \\(4\\)。求 \\(R_X[0],C_X[0],R_X[2],C_X[2]\\)。",
          "mistake": "\\(R_X[0]\\) 不总等于方差；只有零均值时两者相等。复值过程应把第二因子取共轭。"
        },
        {
          "id": "stat-signal-random-signals-cross-correlation",
          "title": "互相关、联合平稳与相关矩阵",
          "english": "Cross-correlation",
          "number": "01.04",
          "definition": "要比较两个信号在相隔 \\(k\\) 拍时是否共同变化，可使用**互相关**（Cross-correlation）。对实值信号，若各自是 WSS，且相互二阶矩只取决于时差，则称二者**联合广义平稳**（Joint wide-sense stationary）。复值时第二因子需要取共轭。",
          "formula": "\\[R_{XY}[k]=E[X[n+k]Y[n]]\\]\\[R_{YX}[k]=R_{XY}[-k]\\]\\[R_{ij}=E[X[n-i]X[n-j]]\\]\\[R_{ij}=R_X[j-i]\\]",
          "sections": [
            {
              "number": "01.04.01",
              "title": "两拍的距离决定矩阵元素",
              "body": "当 \\(v=[X[n],X[n-1],X[n-2]]^T\\)，其相关矩阵 \\(E[vv^T]\\) 中每个元素仅取决于行列索引差；相同对角线元素相同，这叫 **Toeplitz 矩阵**（Toeplitz matrix）。对于实值 WSS 自相关，矩阵同时对称。非零均值时要区分相关矩阵与协方差矩阵：前者减去 \\(\\mu_X^2\\) 乘全一矩阵才是后者。"
            },
            {
              "number": "01.04.02",
              "title": "输入和延迟副本",
              "body": "若 \\(Y[n]=X[n-d]\\)，则按本章定义有 \\(R_{XY}[k]=R_X[k+d]\\)；当信号自相关在零延迟有最大绝对值时，互相关峰可帮助识别时延，但多周期信号可能有多个峰。仅知道 \\(X,Y\\) 各自 WSS，不能保证任意配对的互相关只与时差有关。"
            }
          ],
          "examples": [
            {
              "prompt": "实值零均值 WSS 过程满足 \\(R_X[0]=5,R_X[1]=2,R_X[2]=0\\)。构造连续三拍的相关矩阵。",
              "solution": "主对角元素由同一拍乘积，均为 \\(5\\)；相邻行列差一拍，均为 \\(2\\)；角上差两拍为 \\(0\\)。故 \\[\\begin{bmatrix}5&2&0\\\\2&5&2\\\\0&2&5\\end{bmatrix}\\]。此例也等于协方差矩阵。"
            }
          ],
          "example": "实值零均值 WSS 过程满足 \\(R_X[0]=5,R_X[1]=2,R_X[2]=0\\)。构造连续三拍的相关矩阵。",
          "mistake": "\\(R_{XY}\\) 通常不关于零延迟偶对称；仅实值自相关必为偶函数。Toeplitz 在这里源于平稳性加等间隔取样。"
        },
        {
          "id": "stat-signal-random-signals-ergodic-estimation",
          "title": "遍历性与有限记录估计",
          "english": "Ergodicity",
          "number": "01.05",
          "definition": "实践中通常无法无限重复测量。**遍历性**（Ergodicity）描述单条充分长的记录能否恢复指定统计量。例如均值遍历指时间平均收敛到集合均值（可按具体模型指定均方或几乎处处收敛）。它不是平稳性的同义词。",
          "formula": "\\[\\hat\\mu=\\frac1N\\sum_{n=0}^{N-1}x[n]\\]\\[\\hat R[k]=\\frac{1}{N-k}\\sum_{n=0}^{N-1-k}x[n+k]x[n]\\]\\[0\\le k<N\\]",
          "sections": [
            {
              "number": "01.05.01",
              "title": "可估计的是哪些样本对",
              "body": "求 \\(k=2\\) 的相关时，只配对实际存在的样本，长度 \\(N\\) 的记录只有 \\(N-2\\) 对。这里选按实际配对数归一化；对于 WSS 且无其他估计步骤时它是无偏的自相关估计。若改成 \\(1/N\\)，估计通常有偏，却能产生非负的相应周期图。高延迟处样本对少，估计易波动。"
            },
            {
              "number": "01.05.02",
              "title": "平稳但不遍历的反例",
              "body": "设随机符号 \\(A\\) 取 \\(\\pm1\\) 各半，并令整条过程 \\(X[n]=A\\)。所有有限维分布对时移不变，过程严格平稳；集合均值为零，单条记录的时间平均却恒为 \\(A\\)，不会趋向零，因此不具有均值遍历性。"
            }
          ],
          "examples": [
            {
              "prompt": "观测 \\(x=[1,2,-1,0]\\)。求均值估计与 \\(k=1\\) 的自相关估计（用实际配对数）。",
              "solution": "\\(\\hat\\mu=(1+2-1+0)/4=0.5\\)。\\(\\hat R[1]=(2\\cdot1+(-1)\\cdot2+0\\cdot(-1))/3=0\\)。仅一段记录的估计为零不能证明真实相关为零。"
            }
          ],
          "example": "观测 \\(x=[1,2,-1,0]\\)。求均值估计与 \\(k=1\\) 的自相关估计（用实际配对数）。",
          "mistake": "若要估自协方差，需要先减去已知或估计均值。均值估计误差会改变偏差性质；有限记录不保证遍历。"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-power-spectrum",
      "chapterTitle": "功率谱与随机信号的频域模型",
      "intro": "在 WSS 条件下，把自相关和平均功率分配联系起来，从两拍混合模型理解频域的白噪声、有色噪声和功率变化。",
      "lessons": [
        {
          "id": "stat-signal-power-spectrum-wiener-khinchin",
          "title": "维纳–辛钦关系",
          "english": "Wiener–Khinchin theorem",
          "number": "02.02",
          "definition": "功率谱把平均信号功率按频率分配。**维纳–辛钦定理**（Wiener–Khinchin theorem）把 WSS 随机信号的自相关与功率谱联系起来。本章采用离散时间、角频率 \\(\\Omega\\in[-\\pi,\\pi]\\)、实值过程。若自相关绝对可和，功率谱可用普通 DTFT 表示；不绝对可和时仍可能存在带谱线的谱测度，不能把冲激当普通函数。",
          "formula": "\\[S_X(\\Omega)=\\sum_{k=-\\infty}^{\\infty}R_X[k]e^{-j\\Omega k}\\]\\[R_X[k]=\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}S_X(\\Omega)e^{j\\Omega k}\\,d\\Omega\\]",
          "sections": [
            {
              "number": "02.02.01",
              "title": "两拍相关如何变成频率",
              "body": "从有限记录的变换 \\(X_N(\\Omega)=\\sum_{n=0}^{N-1}X[n]e^{-j\\Omega n}\\) 出发，展开平方模的期望，按 \\(k=n-m\\) 合并；各延迟有 \\(N-|k|\\) 对样本。\\[\\frac{E[|X_N(\\Omega)|^2]}N=\\sum_{|k|<N}(1-|k|/N)R_X[k]e^{-j\\Omega k}\\] 若自相关绝对可和，令 \\(N\\to\\infty\\) 可得到上述变换。"
            },
            {
              "number": "02.02.02",
              "title": "两拍混合模型",
              "body": "设零均值、方差为 \\(1\\) 的白噪声 \\(W\\)，令 \\(X[n]=W[n]+aW[n-1]\\)，其中 \\(a\\) 为实数。展开乘积，仅相同时刻噪声的期望非零，得到 \\(R_X[0]=1+a^2\\)，\\(R_X[\\pm1]=a\\)，其余为零。于是 \\[S_X(\\Omega)=1+a^2+2a\\cos\\Omega\\]。调节 \\(a\\) 可看到相关增强时谱曲线发生变化，不同符号的相关使功率移向不同频段。"
            }
          ],
          "examples": [
            {
              "prompt": "设 \\(a=1/2\\)。求自相关的非零项、PSD 以及零频和 Nyquist 频率的谱值。",
              "solution": "\\(R_X[0]=5/4,R_X[\\pm1]=1/2\\)，\\(S_X(\\Omega)=5/4+\\cos\\Omega\\)，于是 \\(S_X(0)=9/4\\)，\\(S_X(\\pi)=1/4\\)。"
            }
          ],
          "example": "设 \\(a=1/2\\)。求自相关的非零项、PSD 以及零频和 Nyquist 频率的谱值。",
          "mistake": "这是理论平均功率谱，不是某一次波形的傅里叶幅度；宽平稳足以讨论该二阶关系，不需额外要求遍历。"
        },
        {
          "id": "stat-signal-power-spectrum-psd-properties",
          "title": "谱的非负性、零频与总功率",
          "english": "Power spectral density properties",
          "number": "02.03",
          "definition": "**功率谱密度**（Power spectral density, PSD）的非负性来自平均平方模非负。对实值 WSS 信号，其普通谱为实偶非负函数，离散时间周期为 \\(2\\pi\\)。采用与上一节相同的双边角频率约定，积分后除以 \\(2\\pi\\) 得到总均方值。",
          "formula": "\\[S_X(\\Omega)\\ge0\\]\\[R_X[0]=\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}S_X(\\Omega)\\,d\\Omega\\]\\[S_X(0)=\\sum_k R_X[k]\\]",
          "sections": [
            {
              "number": "02.03.01",
              "title": "零频与零延迟的区别",
              "body": "\\(S_X(0)\\) 是谱在零频的值；在绝对可和条件下，它等于所有延迟的自相关之和。\\(R_X[0]\\) 是时间域零延迟的值，等于整条谱下的归一化面积。两者一个是谱高，一个是面积；不能混用。若含非零均值，会有 DC 谱线而非有限的 \\(S_X(0)\\) 普通函数值。"
            },
            {
              "number": "02.03.02",
              "title": "离散角频率与物理频率",
              "body": "若采样率为 \\(f_s\\) Hz，则 \\(\\Omega=2\\pi f/f_s\\)。用 \\(f\\) 为横轴的双边 PSD 为 \\(S_f(f)=S_X(2\\pi f/f_s)/f_s\\)，单位为信号平方每赫兹。对电压信号即 V²/Hz。积分区间为 \\([-f_s/2,f_s/2]\\) 并得到相同均方值。"
            }
          ],
          "examples": [
            {
              "prompt": "若 \\(S_X(\\Omega)=2+\\cos\\Omega\\)，计算 \\(S_X(0),S_X(\\pi),R_X[0]\\)。若采样率 \\(1000\\) Hz，再求 \\(S_f(0)\\)。",
              "solution": "\\(S_X(0)=3,S_X(\\pi)=1\\)。余弦项在完整一周期内积分为零，所以 \\(R_X[0]=2\\)。\\(S_f(0)=3/1000=0.003\\) 信号平方每赫兹。"
            }
          ],
          "example": "若 \\(S_X(\\Omega)=2+\\cos\\Omega\\)，计算 \\(S_X(0),S_X(\\pi),R_X[0]\\)。若采样率 \\(1000\\) Hz，再求 \\(S_f(0)\\)。",
          "mistake": "连续时间和离散时间的频率变量、归一化及单位要先声明；零频值并不是直流功率的全部。"
        },
        {
          "id": "stat-signal-power-spectrum-white-coloured",
          "title": "白噪声、有色噪声及独立性",
          "english": "White and colored noise",
          "number": "02.04",
          "definition": "零均值的离散**白噪声**（White noise）在所有时刻具有相同的有限方差，任意不同时刻的样本不相关；其谱平坦。**有色噪声**（Colored noise）则在不同频率具有不同功率密度。白色只描述二阶统计，不自动意味着独立或高斯。",
          "formula": "\\[R_W[k]=\\sigma_W^2\\delta[k]\\]\\[S_W(\\Omega)=\\sigma_W^2\\]\\[S_Y(\\Omega)=|H(e^{j\\Omega})|^2S_W(\\Omega)\\]",
          "sections": [
            {
              "number": "02.04.01",
              "title": "从白噪声到有色噪声",
              "body": "对于零均值 WSS 输入及绝对可和冲激响应的确定性 LTI 系统，输出是 WSS，且 PSD 乘以频响平方模。上一节两拍混合相当于 \\(H(e^{j\\Omega})=1+ae^{-j\\Omega}\\)，输出 PSD 为 \\(\\sigma_W^2(1+a^2+2a\\cos\\Omega)\\)。在 \\(a\\ne0\\) 时输出为有色噪声；若 \\(a=0\\)，输出仍为白噪声。完整条件和推导留到第 03 章。"
            },
            {
              "number": "02.04.02",
              "title": "不相关不代表独立",
              "body": "取独立随机符号 \\(B[n]\\)（各取正负一的概率各半），以及独立于所有符号的公共随机幅度 \\(A\\)（等概率取 1 或 2）。令 \\(W[n]=AB[n]\\)。各时刻均值为零，方差为 \\(E[A^2]=2.5\\)，不同拍期望乘积为零；但每拍绝对值都恰为同一 \\(A\\)，因此样本不独立。这是一种非高斯白噪声。联合高斯的情况下，不相关才足以推出独立。"
            }
          ],
          "examples": [
            {
              "prompt": "单位方差白噪声通过两点移动平均 \\(Y[n]=(W[n]+W[n-1])/2\\)。求 PSD 和输出平均功率。",
              "solution": "\\(H=(1+e^{-j\\Omega})/2\\)，\\(|H|^2=(1+\\cos\\Omega)/2\\)，故 \\(S_Y(\\Omega)=(1+\\cos\\Omega)/2\\)。归一化积分为 \\(1/2\\)；也可直接用独立或不相关两拍方差相加得到 \\(\\mathrm{Var}(Y)=1/4+1/4=1/2\\)。"
            }
          ],
          "example": "单位方差白噪声通过两点移动平均 \\(Y[n]=(W[n]+W[n-1])/2\\)。求 PSD 和输出平均功率。",
          "mistake": "白噪声理论上的“白”不要求均匀幅值分布。连续时间理想无限带宽白噪声不是普通有限点方差过程。"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "probability-events",
      "chapterTitle": "样本空间、事件与概率",
      "intro": "从随机试验、样本空间与事件族出发，建立后续概率公理、条件概率与独立性的集合语言。",
      "lessons": [
        {
          "id": "probability-events-sample-space",
          "title": "样本空间与事件",
          "english": "Sample space and events",
          "number": "01.01",
          "definition": "在相同条件下可重复进行、事先已知全部可能结果但无法确知单次具体结果的过程，称为**随机试验**（Random experiment）。试验的每一个不可再分的基本结果称为**样本点**（Sample point），通常记作 \\(\\omega\\)；所有可能样本点构成的集合称为**样本空间**（Sample space），记作 \\(\\Omega\\)。在幂集 \\(2^\\Omega\\) 中选定作为可测对象的子集族称为**事件族**（Event family）\\(\\mathcal{F}\\)，其中每一个成员 \\(A \\in \\mathcal{F}\\) 称为**事件**（Event）。当实际结果 \\(\\omega \\in A\\) 时，称事件 \\(A\\) 发生。",
          "formula": "\\[\\omega \\in \\Omega,\\quad A \\in \\mathcal{F} \\subseteq 2^\\Omega\\]\\[A^c = \\Omega \\setminus A,\\quad A \\setminus B = A \\cap B^c\\]\\[(A \\cup B)^c = A^c \\cap B^c,\\quad (A \\cap B)^c = A^c \\cup B^c\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "模型构造与样本空间粒度",
              "body": "工程建模中构造样本空间 \\(\\Omega\\) 须满足两项要求：完备性与互斥性（单次试验必有且仅有一个样本点发生），以及粒度适中（区分待分析状态，略去无关细节）。例如观测单路数字信号的一次判决，可取 \\(\\Omega = \\{0,1\\}\\)；若关注连续三拍的传输序列，则需取长度为 \\(3\\) 的比特序列集合 \\(\\{0,1\\}^3\\)。"
            },
            {
              "number": "01.01.02",
              "title": "事件族、基本事件与集合运算",
              "body": "一般情形下事件须满足 \\(A \\in \\mathcal{F}\\)，而非任意子集；在有限或可数无限模型中，通常可直接取全幂集 \\(\\mathcal{F} = 2^\\Omega\\)。当单点集 \\(\\{\\omega\\} \\in \\mathcal{F}\\)（即单点可测）时，称 \\(\\{\\omega\\}\\) 为**基本事件**（Elementary event），需注意区分元素 \\(\\omega\\) 与集合 \\(\\{\\omega\\}\\)。两个极端事件分别是**必然事件**（Certain event，即全集 \\(\\Omega\\)，每次试验必发生）与**不可能事件**（Impossible event，即空集 \\(\\emptyset\\)，永不发生）。对于 \\(A, B \\in \\mathcal{F}\\)，集合运算对应事件关系：**包含**（Inclusion）\\(A \\subseteq B\\) 表示 \\(A\\) 发生必导致 \\(B\\) 发生（\\(A = B\\) 当且仅当 \\(A \\subseteq B\\) 且 \\(B \\subseteq A\\)）；**并事件**（Union）\\(A \\cup B\\) 表示至少其一发生；**交事件**（Intersection）\\(A \\cap B\\) 表示同时发生；若 \\(A \\cap B = \\emptyset\\)，称二者**互斥**（Mutually exclusive，亦称不相交 disjoint）；**补事件**（Complement）\\(A^c\\) 表示 \\(A\\) 不发生；**差事件**（Difference）\\(A \\setminus B\\) 表示 \\(A\\) 发生而 \\(B\\) 不发生。上述并、交、补运算满足**德摩根律**（De Morgan's laws）。"
            },
            {
              "number": "01.01.03",
              "title": "样本空间规模与事件可测性",
              "body": "按元素数量，样本空间可分为三类：**有限样本空间**（Finite sample space，如固定位长帧的误码模式）、**可数无限样本空间**（Countably infinite sample space，如假设告警必现时，从第 \\(1\\) 拍起至首次告警的拍数 \\(\\mathbb{N}^+ = \\{1,2,3,\\dots\\}\\)），以及**不可数样本空间**（Uncountably infinite sample space，如连续区间 \\([0, V_{\\max}]\\) 上的节点电压测量值）。前两类统称离散样本空间，通常可令 \\(\\mathcal{F} = 2^\\Omega\\)。而在常见的连续模型中，并非所有子集都是所选事件族中的可测集合；通常在 \\(2^\\Omega\\) 中选取包含 \\(\\Omega\\) 且对补运算与可数并封闭的事件族，即 **σ-代数**（\\(\\sigma\\)-algebra），构成可测空间 \\((\\Omega, \\mathcal{F})\\) 以满足**可测性**（Measurability）要求。概率公理与具体概率赋值规则在后续小节（目录 01.02）中定义。"
            }
          ],
          "examples": [
            {
              "prompt": "某电路板含主路 \\(V_1\\) 与辅路 \\(V_2\\) 两路稳压电源。单次上电自检中，两路均可能上报状态码 P（正常）、W（告警）或 F（故障），模型允许两路状态的全部 \\(9\\) 种有序对组合 \\((s_1, s_2)\\)，其中 \\(s_1, s_2 \\in \\{P, W, F\\}\\)，并取事件族 \\(\\mathcal{F} = 2^\\Omega\\)。定义三个事件：\\(A\\) 表示至少一路出现故障，\\(B\\) 表示主路处于非正常状态，\\(C\\) 表示两路均正常。试写出 \\(\\Omega\\)、\\(A\\)、\\(B\\) 与 \\(C\\)，求 \\(A \\cap B\\)、\\(A \\cup B\\)、\\((A \\cup B)^c\\) 与 \\(A \\setminus B\\)；验证德摩根律 \\((A \\cup B)^c = A^c \\cap B^c\\)；判断 \\(A\\) 与 \\(B\\)、\\(C\\) 与 \\(A\\) 是否互斥，并说明 \\(C\\) 与 \\((A \\cup B)^c\\) 的包含关系。",
              "solution": "有序对共有 \\(3 \\times 3 = 9\\) 种（模型未对两路作任何概率独立假定，所有组合均保留在样本空间内）：\\[\\begin{aligned}\\Omega &= \\{(P,P),(P,W),(P,F),(W,P),(W,W),\\\\ &\\quad (W,F),(F,P),(F,W),(F,F)\\},\\end{aligned}\\] \\[A = \\{(P,F),(W,F),(F,P),(F,W),(F,F)\\},\\] \\[B = \\{(W,P),(W,W),(W,F),(F,P),(F,W),(F,F)\\},\\] \\[C = \\{(P,P)\\}.\\] 复合事件运算结果为：\\[A \\cap B = \\{(W,F),(F,P),(F,W),(F,F)\\},\\] \\[\\begin{aligned}A \\cup B &= \\{(P,F),(W,P),(W,W),(W,F),\\\\ &\\quad (F,P),(F,W),(F,F)\\},\\end{aligned}\\] \\[(A \\cup B)^c = \\{(P,P),(P,W)\\},\\qquad A \\setminus B = A \\cap B^c = \\{(P,F)\\}.\\] 德摩根律验证：因 \\(A^c = \\{(P,P),(P,W),(W,P),(W,W)\\}\\)、\\(B^c = \\{(P,P),(P,W),(P,F)\\}\\)，故 \\[A^c \\cap B^c = \\{(P,P),(P,W)\\} = (A \\cup B)^c,\\] 与上式一致。互斥性与包含关系：\\(A \\cap B \\neq \\emptyset\\)（含 \\(4\\) 个样本点），故 \\(A\\) 与 \\(B\\) 不互斥；\\(A \\cap C = \\emptyset\\)，故 \\(C\\) 与 \\(A\\) 互斥。此外 \\(C \\subseteq (A \\cup B)^c\\)，但 \\((P,W) \\in (A \\cup B)^c \\setminus C\\)，故二者不等（无故障且主路正常时，辅路仍可能处于告警态）。若仅需判定是否全正常，可归并为二点空间 {全正常, 非全正常}；若需区分主、辅路各自的正常、告警与故障三种状态，则保留上述 \\(9\\) 种组合。"
            }
          ],
          "example": "某电路板含主路 \\(V_1\\) 与辅路 \\(V_2\\) 两路稳压电源。单次上电自检中，两路均可能上报状态码 P（正常）、W（告警）或 F（故障），模型允许两路状态的全部 \\(9\\) 种有序对组合 \\((s_1, s_2)\\)，其中 \\(s_1, s_2 \\in \\{P, W, F\\}\\)，并取事件族 \\(\\mathcal{F} = 2^\\Omega\\)。定义三个事件：\\(A\\) 表示至少一路出现故障，\\(B\\) 表示主路处于非正常状态，\\(C\\) 表示两路均正常。试写出 \\(\\Omega\\)、\\(A\\)、\\(B\\) 与 \\(C\\)，求 \\(A \\cap B\\)、\\(A \\cup B\\)、\\((A \\cup B)^c\\) 与 \\(A \\setminus B\\)；验证德摩根律 \\((A \\cup B)^c = A^c \\cap B^c\\)；判断 \\(A\\) 与 \\(B\\)、\\(C\\) 与 \\(A\\) 是否互斥，并说明 \\(C\\) 与 \\((A \\cup B)^c\\) 的包含关系。",
          "mistake": "不要混淆样本点 \\(\\omega\\)（集合元素）与基本事件 \\(\\{\\omega\\}\\)（含单一元素的事件，且须满足 \\(\\{\\omega\\} \\in \\mathcal{F}\\)）；在一般可测空间中也不能默认 \\(\\Omega\\) 的每个子集都自动是事件。此外，集合上的“允许全部组合”仅描述样本空间的范围，不代表不同分量的状态相互独立——独立性须在后续定义概率后另行判定。",
          "diagram": "probability-sample-space-grid"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-sync",
      "chapterTitle": "并发与同步原语",
      "intro": "并发控制首先保证共享状态的正确性，然后协调参与者的执行时序，并防止资源依赖让任务永远无法推进。本章将互斥、许可、条件等待、阶段汇合及资源分配判定串联起来。",
      "lessons": [
        {
          "id": "os-concurrency-sync-conditions",
          "title": "条件变量与 Barrier",
          "english": "Condition variables and barriers",
          "number": "04.03",
          "definition": "共享数据有时需要的不只是互斥，还需要等待某个事实成立，例如队列中有数据。**条件变量**（Condition variable）为线程提供等待和通知机制，必须配合互斥量与受其保护的**谓词**（Predicate）；条件变量本身不记录“已经通知几次”。**屏障**（Barrier）则让参与者在同一阶段结束后汇合，全部到达才允许继续下一阶段。",
          "formula": "令 \\(q\\) 为队列元素数，\\(K\\ge1\\) 为容量，谓词分别是 \\(q>0\\)（可取）及 \\(q<K\\)（可放）。\\[0\\le q\\le K\\]对固定 \\(N\\) 个参与者的可复用屏障，设本代到达数 \\(a_g\\) 与代号 \\(g\\)：\\[a_g=N\\ \\Longrightarrow\\ g\\leftarrow g+1\\]\\[a_{g+1}\\leftarrow0\\]",
          "sections": [
            {
              "number": "04.03.01",
              "title": "条件变量与谓词循环",
              "body": "以有界队列和同一把互斥量为例，消费者持锁检查 \\(q>0\\)，若不满足，在 while 循环中调用 wait：等待操作以同步原语保证的原子方式释放该互斥量并进入等待；返回前重新取得互斥量。返回后再次检查谓词，满足才取元素。生产者持锁修改队列，使谓词可能成立后发出 signal 或 broadcast，再释放锁。POSIX pthread_cond_wait 的互斥量必须由调用线程持有；Python Condition.wait 使用对应关联锁。"
            },
            {
              "number": "04.03.02",
              "title": "为什么通知不代表可以继续",
              "body": "队列初始为空，消费者 A 等待。生产者放入一项并通知 A，但在 A 重新获锁之前，消费者 B 已先取走这项数据。此时 A 被唤醒，不代表 \\(q>0\\)，必须再次等待。不相关通知、多个消费者竞争和虚假唤醒（Spurious wakeup）都会使通知与谓词真假不完全一致。若生产者早于消费者运行，消费者稍后读到持久化队列状态便可直接继续，不需要此前那次通知。通知不会像计数信号量那样积累许可，谓词才是事实来源。"
            },
            {
              "number": "04.03.03",
              "title": "有界队列的双向等待",
              "body": "为队列分别使用 not_empty 和 not_full 两个条件变量，共用一把保护队列的锁。消费者等待非空，取出后通知可能可写的生产者；生产者等待未满，放入后通知可能可读的消费者。等待谓词的读取、状态更新和检查须在同一保护协议下。若用同一条件变量唤醒不同类型等待者，必须明确通知策略；只通知一次可能唤醒错误类型。broadcast 可让所有等待者复查，但增加竞争。"
            },
            {
              "number": "04.03.04",
              "title": "可复用屏障的代数与时间线",
              "body": "假设三线程并行完成一轮计算，A、B、C 在时刻 \\(2,4,6\\) 到达屏障。A 与 B 等待至 6，C 最后到达时触发本轮释放。屏障不是线程终止等待（join）；参加者会继续运行，下一轮还能再汇合。教学实现可在锁内保存代号和到达计数：每个线程保存入口代号，登记到达；最后一个到达者清零计数、推进代号并广播，其他线程在 while 中等待代号改变，避免新一轮到达与上一轮释放混淆。此模型要求固定参与人数、每代每线程恰到一次且无取消或异常；真实 API 的超时、异常与复位策略各自定义。"
            },
            {
              "number": "04.03.05",
              "title": "参与者不变与缺席处理",
              "body": "屏障约定每轮有 \\(N\\) 名参与者；即使某线程该轮没分到计算任务，只要仍属于该组，就必须完成本轮屏障操作。若线程提前退出，固定屏障无法自动知道新的参与人数，其余线程可能一直等待。需要显式协议改变组规模，例如所有线程在安全阶段重建屏障，或使用允许到达并注销参与者的 API；不能仅靠其余线程跳过等待。可复用不等于任意时刻安全重置；Python Barrier 的 reset/abort 等具有破坏/异常行为，应按文档协调。"
            }
          ],
          "examples": [
            {
              "prompt": "容量为1的队列初始空。消费者 A 使用 if 检查后 wait；生产者放1项并通知 A；消费者 B 先获得锁并取走该元素。A 重新获得锁后能否直接取元素？如何修正？",
              "solution": "不能；B 已将队列清空。A 若用 if，返回后不再检查谓词，可能读空。将检查改为 while q==0: wait，并让队列修改与谓词检查均受同一锁保护。生产者通知只表示状态可能发生变化。"
            },
            {
              "prompt": "固定3线程可复用屏障。第1轮 A、B、C 分别在时刻 \\(1,3,5\\) 到达，第2轮分别在 \\(7,8,11\\) 到达；忽略屏障开销，求两轮释放时间和各线程等待时间。若第2轮 C 不参加而屏障大小未改，会怎样？",
              "solution": "第一轮释放于5，等待时间 \\((4,2,0)\\)。第二轮释放于11，等待时间 \\((4,3,0)\\)。若 C 未参加且没有超时、取消或重建协议，第二轮 A、B 的等待无法完成，不能仅因两人到齐就继续。"
            }
          ],
          "example": "容量为1的队列初始空。消费者 A 使用 if 检查后 wait；生产者放1项并通知 A；消费者 B 先获得锁并取走该元素。A 重新获得锁后能否直接取元素？如何修正？",
          "mistake": "条件变量不是信号量、收到通知不代表谓词成立；在等待前自行解锁会使检查和等待之间产生丢失通知窗口。屏障不是 join，参与人数固定时每轮都要求所有参与者到达。",
          "diagram": "os-sync-barrier"
        },
        {
          "id": "os-concurrency-sync-deadlock",
          "title": "死锁条件、避免与 Banker 算法",
          "english": "Deadlock and Banker’s algorithm",
          "number": "04.04",
          "definition": "**死锁**（Deadlock）是一个参与者集合中的每个成员都在等待只有该集合中的其他等待者才能引发的资源释放或事件，因而无法继续。两个线程分别占有锁 A 与锁 B，又互相等待对方的锁就是典型例子。**银行家算法**（Banker’s algorithm）在资源分配时检查最坏剩余需求下是否仍存在安全完成顺序，而不是等死锁出现才恢复。",
          "formula": "对 \\(n\\) 个进程、\\(m\\) 类资源，\\(\\mathbf M_i\\) 是声明的最大需求，\\(\\mathbf A_i\\) 是已分配，\\(\\mathbf N_i\\) 为尚可能需要的资源：\\[\\mathbf N_i=\\mathbf M_i-\\mathbf A_i\\]\\[\\mathbf V=\\mathbf T-\\sum_{i=1}^{n}\\mathbf A_i\\]\\(\\mathbf T\\) 是总资源，\\(\\mathbf V\\) 是当前 Available。以下向量不等式均逐分量比较。",
          "sections": [
            {
              "number": "04.04.01",
              "title": "四个必要条件与解决策略",
              "body": "经典可复用资源模型的死锁需要同时具备四个条件：互斥（Mutual exclusion）、持有并等待（Hold and wait）、不可抢占（No preemption，指资源不能被强行收回，而非 CPU 抢占）、循环等待（Circular wait）。预防策略破坏其中至少一项，例如规定全局锁顺序；避免策略在分配前检查风险；检测与恢复则允许发生死锁并在检测后采取经设计的释放、回滚或终止策略。超时本身不是死锁的严格证据。"
            },
            {
              "number": "04.04.02",
              "title": "资源分配图与安全状态",
              "body": "资源分配图中，进程到资源的边表示请求；资源实例到进程的边表示已分配。若每类资源只有一个实例，在该模型中环意味着死锁；若有多个实例，仅有环不足以断言死锁，因为其他持有者可能归还所需实例。**安全状态**（Safe state）表示存在一个让所有进程依次满足最大剩余需求并完成释放资源的顺序。**非安全状态**（Unsafe state）是不保证最坏需求下可完成，不等于此刻已死锁；进程实际可能不请求全部最大声明。"
            },
            {
              "number": "04.04.03",
              "title": "安全性检查与 Work 向量",
              "body": "先令 \\(\\mathbf W=\\mathbf V\\)，各 Finish 标记为 false。反复选择一个尚未假想完成且 \\(\\mathbf N_i\\le\\mathbf W\\) 的进程，将其标为完成。该进程可从 Work 借得剩余资源，完成后归还全部已有及临时取得的资源；两者相抵，净更新为 \\(\\mathbf W\\leftarrow\\mathbf W+\\mathbf A_i\\)。注意等于也能完成。若全部标记完成，找到安全序列；若仍有未完成者却无可选进程，当前状态不安全。Work 只是模拟的可用向量，实际资源未改变。"
            },
            {
              "number": "04.04.04",
              "title": "逐步验证一个安全序列",
              "body": "资源共有 \\(\\mathbf T=(3,3)\\)。三个进程已分配为 \\(\\mathbf A_0=(1,0)\\)、\\(\\mathbf A_1=(1,1)\\)、\\(\\mathbf A_2=(0,1)\\)；最大需求分别为 \\((3,1),(1,2),(2,2)\\)。所以 Need 为 \\((2,1),(0,1),(2,1)\\)，Available 为 \\((1,1)\\)。此时只有进程1能满足全部剩余需求。取顺序 1→0→2，Work 从 \\((1,1)\\) 变为 \\((2,2)\\)，再到 \\((3,2)\\)，最后 \\((3,3)\\)。全部归还等于原总资源，验证了一个安全序列。"
            },
            {
              "number": "04.04.05",
              "title": "请求审批不是只看 Available",
              "body": "设进程 \\(i\\) 的当前请求为非负整数向量 \\(\\mathbf R_i\\)，先检查 \\(\\mathbf R_i\\le\\mathbf N_i\\)，超出声明最大需求是非法请求；再检查 \\(\\mathbf R_i\\le\\mathbf V\\)，不足则暂缓。都满足时，在副本中假想分配：\\[\\mathbf V\\leftarrow\\mathbf V-\\mathbf R_i\\]\\[\\mathbf A_i\\leftarrow\\mathbf A_i+\\mathbf R_i\\]\\[\\mathbf N_i\\leftarrow\\mathbf N_i-\\mathbf R_i\\]对更新后的副本执行安全性检查，安全才可正式批准，不安全则保持原分配并让请求等待。资源分配和安全检查应作为一致的更新操作，不能被另一批准过程破坏。若输入状态本身不安全，就不能称为银行家算法的有效安全不变量。"
            },
            {
              "number": "04.04.06",
              "title": "模型边界和工程意义",
              "body": "算法适用于数量可计数的可复用资源；进程最大需求预先声明、实际请求不超过声明，进程可在资源满足后完成并释放全部资源，总资源在本次检查期间不随意改变。安全序列是可行完成顺序证明，不意味着必须按其调度，也不保证任意公平性、时延或截止时间。资源类型或最大需求未知的普通锁程序，通常更适合使用锁排序、良好超时恢复及审查等方法。"
            }
          ],
          "examples": [
            {
              "prompt": "使用 04.04.04 的同一初始状态，进程0请求 \\((1,1)\\)。先检查 Need 与 Available，若进行假想分配，求新的 Work 和三个 Need，判断是否批准。",
              "solution": "\\((1,1)\\le(2,1)\\) 且 \\((1,1)\\le(1,1)\\)，通过前两个检查。假想分配后 \\(\\mathbf V=(0,0)\\)，\\(\\mathbf A_0=(2,1)\\)，\\(\\mathbf N_0=(1,0)\\)，另外 Need 仍为 \\((0,1),(2,1)\\)。Work 从 \\((0,0)\\) 开始，无一个 Need 可满足，状态不安全。因此暂缓，不进行实际分配；初始状态仍安全。"
            },
            {
              "prompt": "独立地从 04.04.04 初始状态开始，进程2请求 \\((1,0)\\)。是否批准？若可，写出一个新的 Work 序列。",
              "solution": "请求不超过进程2的 Need \\((2,1)\\) 与 Available \\((1,1)\\)。试分配后 Available 为 \\((0,1)\\)，\\(\\mathbf A_2=(1,1)\\)，\\(\\mathbf N_2=(1,1)\\)。进程1可先完成并归还 \\((1,1)\\)，Work 成为 \\((1,2)\\)；进程2可完成，Work 成为 \\((2,3)\\)；最后进程0归还 \\((1,0)\\)，得到 \\((3,3)\\)。存在序列 1→2→0，批准。"
            }
          ],
          "example": "使用 04.04.04 的同一初始状态，进程0请求 \\((1,1)\\)。先检查 Need 与 Available，若进行假想分配，求新的 Work 和三个 Need，判断是否批准。",
          "mistake": "Need 是最大剩余需求，不是当前 Request。安全性检查中 Work 与真实 Available 不相同，且归还的是 Allocation，不是 Need 或 Max 直接加到 Work。请求不超过 Available 并非批准的充分条件；不安全并不等于已经死锁。",
          "diagram": "os-sync-banker"
        }
      ]
    }
  ],
  "diagrams": {
    "os-sched-states": {
      "caption": "CPU 甘特图和各任务状态：绿=执行、蓝= I/O、黄=就绪（任务行）；CPU 行字母表示任务。横轴时间等比例，灰色为空闲。",
      "body": "<text x=\"5\" y=\"48\" font-size=\"12\">CPU</text><rect x=\"65.00\" y=\"31\" width=\"45.45\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"87.73\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"110.45\" y=\"31\" width=\"90.91\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"155.91\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"201.36\" y=\"31\" width=\"45.45\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"224.09\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"246.82\" y=\"31\" width=\"45.45\" height=\"25\" rx=\"2\" fill=\"#e9edf3\"/><text x=\"269.55\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">空闲</text><rect x=\"292.27\" y=\"31\" width=\"22.73\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"303.64\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">C</text><text x=\"5\" y=\"78\" font-size=\"12\">A</text><rect x=\"65.00\" y=\"61\" width=\"45.45\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"87.73\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">CPU</text><rect x=\"110.45\" y=\"61\" width=\"68.18\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"144.55\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">I/O</text><rect x=\"178.64\" y=\"61\" width=\"22.73\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"190.00\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">就绪</text><rect x=\"201.36\" y=\"61\" width=\"45.45\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"224.09\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">CPU</text><text x=\"5\" y=\"108\" font-size=\"12\">B</text><rect x=\"87.73\" y=\"91\" width=\"22.73\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"99.09\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">就绪</text><rect x=\"110.45\" y=\"91\" width=\"90.91\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"155.91\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">CPU</text><path class=\"axis\" d=\"M65 120H315\"/><path class=\"axis\" d=\"M65.00 120v4\"/><text x=\"65.00\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">0</text><path class=\"axis\" d=\"M87.73 120v4\"/><text x=\"87.73\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">1</text><path class=\"axis\" d=\"M110.45 120v4\"/><text x=\"110.45\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">2</text><path class=\"axis\" d=\"M133.18 120v4\"/><text x=\"133.18\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">3</text><path class=\"axis\" d=\"M155.91 120v4\"/><text x=\"155.91\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">4</text><path class=\"axis\" d=\"M178.64 120v4\"/><text x=\"178.64\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">5</text><path class=\"axis\" d=\"M201.36 120v4\"/><text x=\"201.36\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">6</text><path class=\"axis\" d=\"M224.09 120v4\"/><text x=\"224.09\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">7</text><path class=\"axis\" d=\"M246.82 120v4\"/><text x=\"246.82\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">8</text><path class=\"axis\" d=\"M269.55 120v4\"/><text x=\"269.55\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">9</text><path class=\"axis\" d=\"M292.27 120v4\"/><text x=\"292.27\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">10</text><path class=\"axis\" d=\"M315.00 120v4\"/><text x=\"315.00\" y=\"135\" text-anchor=\"middle\" font-size=\"10\">11</text>"
    },
    "os-sched-policy": {
      "caption": "三任务在四种调度规则下的实际 CPU 时间线。横轴长度等于执行时间，A 绿、B 蓝、C 黄。RR 时间片为 2。",
      "body": "<text x=\"5\" y=\"48\" font-size=\"12\">FCFS</text><rect x=\"65.00\" y=\"31\" width=\"150.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"140.00\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"215.00\" y=\"31\" width=\"75.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"252.50\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"290.00\" y=\"31\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"302.50\" y=\"48\" font-size=\"11\" text-anchor=\"middle\">C</text><text x=\"5\" y=\"78\" font-size=\"12\">SJF</text><rect x=\"65.00\" y=\"61\" width=\"150.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"140.00\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"215.00\" y=\"61\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"227.50\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">C</text><rect x=\"240.00\" y=\"61\" width=\"75.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"277.50\" y=\"78\" font-size=\"11\" text-anchor=\"middle\">B</text><text x=\"5\" y=\"108\" font-size=\"12\">SRTF</text><rect x=\"65.00\" y=\"91\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"90.00\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"115.00\" y=\"91\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"127.50\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"140.00\" y=\"91\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"152.50\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">C</text><rect x=\"165.00\" y=\"91\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"190.00\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"215.00\" y=\"91\" width=\"100.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"265.00\" y=\"108\" font-size=\"11\" text-anchor=\"middle\">A</text><text x=\"5\" y=\"138\" font-size=\"12\">RR</text><rect x=\"65.00\" y=\"121\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"90.00\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"115.00\" y=\"121\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"140.00\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"165.00\" y=\"121\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"190.00\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">A</text><rect x=\"215.00\" y=\"121\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#edc485\"/><text x=\"227.50\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">C</text><rect x=\"240.00\" y=\"121\" width=\"25.00\" height=\"25\" rx=\"2\" fill=\"#7fa9df\"/><text x=\"252.50\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">B</text><rect x=\"265.00\" y=\"121\" width=\"50.00\" height=\"25\" rx=\"2\" fill=\"#80c7ad\"/><text x=\"290.00\" y=\"138\" font-size=\"11\" text-anchor=\"middle\">A</text><path class=\"axis\" d=\"M65 150H315\"/><path class=\"axis\" d=\"M65.00 150v4\"/><text x=\"65.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">0</text><path class=\"axis\" d=\"M90.00 150v4\"/><text x=\"90.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">1</text><path class=\"axis\" d=\"M115.00 150v4\"/><text x=\"115.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">2</text><path class=\"axis\" d=\"M140.00 150v4\"/><text x=\"140.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">3</text><path class=\"axis\" d=\"M165.00 150v4\"/><text x=\"165.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">4</text><path class=\"axis\" d=\"M190.00 150v4\"/><text x=\"190.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">5</text><path class=\"axis\" d=\"M215.00 150v4\"/><text x=\"215.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">6</text><path class=\"axis\" d=\"M240.00 150v4\"/><text x=\"240.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">7</text><path class=\"axis\" d=\"M265.00 150v4\"/><text x=\"265.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">8</text><path class=\"axis\" d=\"M290.00 150v4\"/><text x=\"290.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">9</text><path class=\"axis\" d=\"M315.00 150v4\"/><text x=\"315.00\" y=\"165\" text-anchor=\"middle\" font-size=\"10\">10</text>"
    },
    "os-sched-queues": {
      "caption": "教学 MLFQ 的两级规则：入队至高层；高层用尽 CPU 配额后降级；周期提升是可选防饥饿设计。",
      "body": "<rect class=\"box\" x=\"48\" y=\"12\" width=\"236\" height=\"44\" rx=\"8\"/><text x=\"166\" y=\"30\" text-anchor=\"middle\">高层 · RR</text><text x=\"166\" y=\"47\" text-anchor=\"middle\">新任务优先进入</text><rect class=\"box\" x=\"48\" y=\"112\" width=\"236\" height=\"44\" rx=\"8\"/><text x=\"166\" y=\"129\" text-anchor=\"middle\">低层 · RR / FCFS</text><text x=\"166\" y=\"146\" text-anchor=\"middle\">等待高级队列空闲</text><path class=\"accent\" d=\"M88 56V112M82 106l6 6 6-6\"/><path class=\"plot\" d=\"M242 112V56M236 62l6-6 6 6\"/><text x=\"98\" y=\"83\">配额尽</text><text x=\"166\" y=\"101\">可选提升</text>"
    },
    "probability-sample-space-grid": {
      "caption": "双路电源自检的 3×3 样本空间 Ω（P：正常，W：告警，F：故障）。红框 A：至少一路故障（5 点）；蓝框 B：主路非正常（6 点）；绿虚线 C：两路均正常（1 点）。紫色为 A∩B（4 点），黄色为 A∖B（1 点），浅蓝为 B∖A（2 点），浅灰为 (A∪B)ᶜ（2 点）。C 是最后一分区的真子集。",
      "body": "<title>双路稳压电源上电自检：样本空间与事件划分</title><rect x=\"1\" y=\"1\" width=\"328\" height=\"174\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#dce5ef\"/><text x=\"185\" y=\"15\" text-anchor=\"middle\" style=\"font-size:15px;font-weight:700;fill:#1e293b\" >主路 V₁</text><text x=\"16\" y=\"96\" text-anchor=\"middle\" style=\"font-size:15px;font-weight:700;fill:#334155\" transform=\"rotate(-90 16 96)\">辅路 V₂</text><text x=\"43\" y=\"32\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >Ω</text><text x=\"102\" y=\"32\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >P</text><text x=\"43\" y=\"62\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >P</text><text x=\"186\" y=\"32\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >W</text><text x=\"43\" y=\"105\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >W</text><text x=\"270\" y=\"32\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >F</text><text x=\"43\" y=\"148\" text-anchor=\"middle\" style=\"font-size:17px;font-weight:700;fill:#1e293b\" >F</text><g stroke=\"#94a3b8\" stroke-width=\"1\"><rect x=\"60\" y=\"36\" width=\"84\" height=\"43\" fill=\"#f1f5f9\"/><rect x=\"144\" y=\"36\" width=\"84\" height=\"43\" fill=\"#dbeafe\"/><rect x=\"228\" y=\"36\" width=\"84\" height=\"43\" fill=\"#ddd6fe\"/><rect x=\"60\" y=\"79\" width=\"84\" height=\"43\" fill=\"#f1f5f9\"/><rect x=\"144\" y=\"79\" width=\"84\" height=\"43\" fill=\"#dbeafe\"/><rect x=\"228\" y=\"79\" width=\"84\" height=\"43\" fill=\"#ddd6fe\"/><rect x=\"60\" y=\"122\" width=\"84\" height=\"43\" fill=\"#fef3c7\"/><rect x=\"144\" y=\"122\" width=\"84\" height=\"43\" fill=\"#ddd6fe\"/><rect x=\"228\" y=\"122\" width=\"84\" height=\"43\" fill=\"#ddd6fe\"/></g><rect x=\"60\" y=\"36\" width=\"252\" height=\"129\" fill=\"none\" stroke=\"#334155\" stroke-width=\"1.5\"/><rect x=\"147\" y=\"39\" width=\"162\" height=\"123\" rx=\"3\" fill=\"none\" stroke=\"#1d4ed8\" stroke-width=\"2.8\"/><path d=\"M 232 44 H 303 V 157 H 66 V 128 H 232 Z\" fill=\"none\" stroke=\"#b91c1c\" stroke-width=\"2.8\" stroke-linejoin=\"round\"/><rect x=\"65\" y=\"41\" width=\"74\" height=\"33\" rx=\"3\" fill=\"none\" stroke=\"#15803d\" stroke-width=\"2.6\" stroke-dasharray=\"5 3\"/><text x=\"102\" y=\"63\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#1e293b\" >(P,P)</text><text x=\"186\" y=\"63\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#1e293b\" >(W,P)</text><text x=\"270\" y=\"63\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#4c1d95\" >(F,P)</text><text x=\"102\" y=\"106\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#1e293b\" >(P,W)</text><text x=\"186\" y=\"106\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#1e293b\" >(W,W)</text><text x=\"270\" y=\"106\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#4c1d95\" >(F,W)</text><text x=\"102\" y=\"149\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#1e293b\" >(P,F)</text><text x=\"186\" y=\"149\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#4c1d95\" >(W,F)</text><text x=\"270\" y=\"149\" text-anchor=\"middle\" style=\"font-size:18px;font-weight:700;fill:#4c1d95\" >(F,F)</text>"
    },
    "os-sync-barrier": {
      "caption": "三线程一轮可复用屏障，绿=本轮计算、黄=等待、蓝=下一轮；横轴等比例时间，最后参与者在时刻6到达。",
      "body": "<path class=\"axis\" d=\"M60 142H300\"/><path class=\"axis\" d=\"M60 142v4\"/><text x=\"60\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">0</text><path class=\"axis\" d=\"M90 142v4\"/><text x=\"90\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">1</text><path class=\"axis\" d=\"M120 142v4\"/><text x=\"120\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">2</text><path class=\"axis\" d=\"M150 142v4\"/><text x=\"150\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">3</text><path class=\"axis\" d=\"M180 142v4\"/><text x=\"180\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">4</text><path class=\"axis\" d=\"M210 142v4\"/><text x=\"210\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">5</text><path class=\"axis\" d=\"M240 142v4\"/><text x=\"240\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">6</text><path class=\"axis\" d=\"M270 142v4\"/><text x=\"270\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">7</text><path class=\"axis\" d=\"M300 142v4\"/><text x=\"300\" y=\"157\" text-anchor=\"middle\" font-size=\"10\">8</text><text x=\"15\" y=\"40\" text-anchor=\"middle\" font-size=\"13\">A</text><rect x=\"60\" y=\"25\" width=\"60\" height=\"22\" rx=\"3\" fill=\"#80c7ad\"/><rect x=\"120\" y=\"25\" width=\"120\" height=\"22\" rx=\"3\" fill=\"#edc485\"/><text x=\"180.0\" y=\"40\" text-anchor=\"middle\" font-size=\"11\">等待</text><rect x=\"240\" y=\"25\" width=\"60\" height=\"22\" rx=\"3\" fill=\"#7fa9df\"/><text x=\"270\" y=\"40\" text-anchor=\"middle\" font-size=\"10\">下一轮</text><text x=\"15\" y=\"74\" text-anchor=\"middle\" font-size=\"13\">B</text><rect x=\"60\" y=\"59\" width=\"120\" height=\"22\" rx=\"3\" fill=\"#80c7ad\"/><rect x=\"180\" y=\"59\" width=\"60\" height=\"22\" rx=\"3\" fill=\"#edc485\"/><text x=\"210.0\" y=\"74\" text-anchor=\"middle\" font-size=\"11\">等待</text><rect x=\"240\" y=\"59\" width=\"60\" height=\"22\" rx=\"3\" fill=\"#7fa9df\"/><text x=\"270\" y=\"74\" text-anchor=\"middle\" font-size=\"10\">下一轮</text><text x=\"15\" y=\"108\" text-anchor=\"middle\" font-size=\"13\">C</text><rect x=\"60\" y=\"93\" width=\"180\" height=\"22\" rx=\"3\" fill=\"#80c7ad\"/><rect x=\"240\" y=\"93\" width=\"60\" height=\"22\" rx=\"3\" fill=\"#7fa9df\"/><text x=\"270\" y=\"108\" text-anchor=\"middle\" font-size=\"10\">下一轮</text><path d=\"M240 16V142\" stroke=\"#607d9c\" stroke-dasharray=\"4 3\"/><text x=\"240\" y=\"13\" text-anchor=\"middle\" font-size=\"10\">全部到达</text>"
    },
    "os-sync-banker": {
      "caption": "安全性检查的假想 Work：初始可用资源，加回每个可完成进程已占有的资源；最终归还为总资源。",
      "body": "<defs><marker id=\"sync-banker-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"11\" y=\"14\" width=\"92\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"57.0\" y=\"32.0\" text-anchor=\"middle\" font-size=\"11\">初始 (1,1)</text><rect x=\"121\" y=\"14\" width=\"92\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"167.0\" y=\"32.0\" text-anchor=\"middle\" font-size=\"11\">进程1 + (1,1)</text><rect x=\"234\" y=\"14\" width=\"84\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"276.0\" y=\"32.0\" text-anchor=\"middle\" font-size=\"11\">(2,2)</text><path class=\"axis\" d=\"M103 28L121 28\" marker-end=\"url(#sync-banker-arr)\"/><path class=\"axis\" d=\"M213 28L234 28\" marker-end=\"url(#sync-banker-arr)\"/><path class=\"axis\" d=\"M276 42L276 66\" marker-end=\"url(#sync-banker-arr)\"/><rect x=\"234\" y=\"66\" width=\"84\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"276.0\" y=\"84.0\" text-anchor=\"middle\" font-size=\"11\">进程0 + (1,0)</text><path class=\"axis\" d=\"M234 80L213 80\" marker-end=\"url(#sync-banker-arr)\"/><rect x=\"121\" y=\"66\" width=\"92\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"167.0\" y=\"84.0\" text-anchor=\"middle\" font-size=\"11\">(3,2)</text><path class=\"axis\" d=\"M121 80L103 80\" marker-end=\"url(#sync-banker-arr)\"/><rect x=\"11\" y=\"66\" width=\"92\" height=\"28\" rx=\"5\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"57.0\" y=\"84.0\" text-anchor=\"middle\" font-size=\"11\">进程2 + (0,1)</text><path class=\"axis\" d=\"M57 94L57 118\" marker-end=\"url(#sync-banker-arr)\"/><rect x=\"11\" y=\"118\" width=\"92\" height=\"28\" rx=\"5\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"57.0\" y=\"136.0\" text-anchor=\"middle\" font-size=\"11\">总资源 (3,3)</text><text x=\"165\" y=\"165\" text-anchor=\"middle\" font-size=\"11\">只更新假想 Work，不动实际分配</text>"
    }
  }
};

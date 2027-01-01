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
      ],
      "codingExamples": [
        {
          "title": "编程示例：事件驱动的最短剩余时间调度",
          "language": "python",
          "intro": "用 Python 3 实现本章的 SRTF 规则。单核、每个任务只有一个 CPU burst，无 I/O、无切换开销。使用本章同一组 A、B、C 任务，比较程序时间线与手算结果；运行 python3 srtf_demo.py。",
          "code": "from math import inf\n\n\ndef srtf(tasks):\n    # tasks: 唯一名称 -> (非负整数到达时刻, 正整数 CPU 时间)\n    left = {name: burst for name, (_, burst) in tasks.items()}\n    t, current = 0, None\n    timeline, finish = [], {}\n\n    while left:\n        ready = [n for n in left if tasks[n][0] <= t]\n        arrivals = [tasks[n][0] for n in left if tasks[n][0] > t]\n        next_arrival = min(arrivals, default=inf)\n        if not ready:\n            timeline.append((t, next_arrival, \"idle\"))\n            t, current = next_arrival, None\n            continue\n\n        # 剩余 CPU 时间相同时优先保留当前任务；\n        # 其余平局按到达时刻、名称排序。\n        current = min(ready, key=lambda n: (\n            left[n], n != current, tasks[n][0], n\n        ))\n        # 直接推进到下一到达或当前任务结束，不逐拍扫描。\n        end = min(t + left[current], next_arrival)\n        timeline.append((t, end, current))\n        left[current] -= end - t\n        t = end\n        if left[current] == 0:\n            finish[current] = t\n            del left[current]\n            current = None\n    return timeline, finish\n\n\nif __name__ == \"__main__\":\n    tasks = {\"A\": (0, 6), \"B\": (2, 3), \"C\": (3, 1)}\n    timeline, finish = srtf(tasks)\n    for start, end, name in timeline:\n        print(f\"{start}-{end}: {name}\")\n    for name, (arrival, burst) in tasks.items():\n        turnaround = finish[name] - arrival\n        waiting = turnaround - burst  # 无 I/O、无切换开销\n        print(f\"{name}: T={turnaround}, W={waiting}\")",
          "explanation": [
            "left 保存未完成任务的剩余 CPU 工作量。每次事件发生时找出已到达的未完成任务，并按剩余时间、当前任务优先、到达时刻及名称依次判断。",
            "若当前没有就绪任务，直接记录空闲段，并推进到下一到达时刻；若有就绪任务，则推进到下一到达或当前任务完成中较早的时刻，扣除实际运行时间。",
            "若到达任务没有更短的剩余时间，当前任务可以继续；相邻记录若是同一任务，只表示其间发生了一次事件，而不一定真的发生上下文切换。本代码不逐个单位时间比较。",
            "完成时刻减到达时刻得到周转时间 T；因本模型没有阻塞，周转时间减去 CPU 工作时间得到等待时间 W。A、B、C 分别等待 4、1、0 个单位，平均值为 5/3。"
          ],
          "output": "0-2: A\n2-3: B\n3-4: C\n4-6: B\n6-10: A\nA: T=10, W=4\nB: T=4, W=1\nC: T=1, W=0"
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
      ],
      "codingExamples": [
        {
          "title": "编程示例：用互斥锁与条件变量交接一次数据",
          "language": "c",
          "intro": "下面用两个线程完成一次数据交接，主线程生产数据，消费者只在 ready 成立后读取。适用于支持 POSIX Threads 的 C 环境，可用 gcc -std=c11 -Wall -Wextra -pthread condition_demo.c -o condition_demo 编译，再运行 ./condition_demo。",
          "code": "#define _POSIX_C_SOURCE 200809L\n#include <pthread.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nstatic pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;\nstatic pthread_cond_t cv = PTHREAD_COND_INITIALIZER;\nstatic int ready = 0, value = 0;\n\n/* pthread 函数直接返回错误码，而不是依赖 errno。 */\nstatic void check(int rc) {\n    if (rc != 0) {\n        fprintf(stderr, \"%s\\n\", strerror(rc));\n        exit(EXIT_FAILURE);\n    }\n}\n\nstatic void *consumer(void *unused) {\n    (void)unused;\n    check(pthread_mutex_lock(&lock));\n    while (!ready) {\n        /* 等待时释放锁，返回时重新持有锁。 */\n        check(pthread_cond_wait(&cv, &lock));\n    }\n    printf(\"Consumed: %d\\n\", value);\n    check(pthread_mutex_unlock(&lock));\n    return NULL;\n}\n\nint main(void) {\n    pthread_t thread;\n    check(pthread_create(&thread, NULL, consumer, NULL));\n\n    check(pthread_mutex_lock(&lock));\n    value = 42;  /* 生产数据，再改变受同一锁保护的谓词。 */\n    ready = 1;\n    check(pthread_cond_signal(&cv));\n    check(pthread_mutex_unlock(&lock));\n\n    check(pthread_join(thread, NULL));\n    check(pthread_cond_destroy(&cv));\n    check(pthread_mutex_destroy(&lock));\n    return EXIT_SUCCESS;\n}",
          "explanation": [
            "ready 和 value 均由同一个互斥锁保护，条件变量负责通知，不保存数据，也不保存一次通知。",
            "消费者持锁检查谓词。pthread_cond_wait 将释放锁和进入等待协调为一个操作，返回前重新获取锁；即使发生虚假唤醒，while 也会重新判断 ready。",
            "主线程可能先通知，也可能在消费者等待之后通知。若通知已经发生，消费者获取锁后看到 ready 为 1 就不会等待。因此不依赖 pthread_create 后哪个线程先运行。",
            "先写数据，再设置谓词并通知，最后释放锁；消费者结束后 main 通过 pthread_join 确认其退出，才销毁同步对象。程序只演示一次交接；扩展到循环或多消费者时须另行设计谓词和通知策略。"
          ],
          "output": "Consumed: 42"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-random-lti",
      "chapterTitle": "随机信号经线性系统",
      "intro": "前两章已经描述随机信号的二阶统计与功率谱。本章把这些统计量通过线性系统传递：先理解均值和自相关的输出，再在频域分析功率谱、输入输出互谱及成形和白化滤波。",
      "lessons": [
        {
          "id": "stat-signal-random-lti-wss-lti-mean",
          "title": "广义平稳输入的输出均值、自相关与稳定条件",
          "english": "WSS input and LTI output statistics",
          "number": "03.01",
          "definition": "电路或数字滤波器的每次随机输入波形可能不同，但同一确定性线性时不变系统作用于这些波形的方式相同。对于双边离散时间（DT）广义平稳输入 \\(X[n]\\)，令**零状态输出**（Zero-state output）为与固定冲激响应 \\(h[m]\\) 的卷积。若输入均值和二阶矩有限，且 \\(h\\) 绝对可和，卷积在均方意义下存在，输出也是广义平稳（WSS）。复值信号相关定义采用 \\(R_X[k]=E[X[n+k]X^*[n]]\\)。",
          "formula": "\\[Y[n]=\\sum_m h[m]X[n-m]\\]\\[\\mu_Y=\\mu_X\\sum_m h[m]\\]\\[R_Y[k]=\\sum_m\\sum_\\ell h[m]h^*[\\ell]\\]\\[\\phantom{R_Y[k]=}\\times R_X[k-m+\\ell]\\]",
          "sections": [
            {
              "number": "03.01.01",
              "title": "从单条卷积走向统计均值",
              "body": "每个时间样本的贡献由 \\(h[m]\\) 加权。取集合期望，并利用输入的恒定均值 \\(\\mu_X\\)，得到 \\(E[Y[n]]=\\sum_m h[m]E[X[n-m]]=\\mu_X\\sum_m h[m]\\)。其中 \\(\\sum_m h[m]=H(e^{j0})\\)，即零频（DC）增益。对于有限长滤波器直接交换求和与期望；对无限长模型，绝对可和和输入有限二阶矩保证上述均方运算。"
            },
            {
              "number": "03.01.02",
              "title": "输出自相关为何只剩时差",
              "body": "将卷积代入 \\(E[Y[n+k]Y^*[n]]\\)，展开后每个乘积的输入时差为 \\((n+k-m)-(n-\\ell)=k-m+\\ell\\)，从而得到上方双重求和。令反向共轭响应 \\(\\tilde h[k]=h^*[-k]\\)，可紧凑写成 \\[R_Y= R_X*h*\\tilde h.\\] 如果改用中心化输入，完全相同的公式可对自协方差 \\(C_X\\) 使用。注意原始自相关 \\(R_Y[0]\\) 包含输出均值平方模，因此 **输出方差**（Output variance）为 \\(R_Y[0]-|\\mu_Y|^2\\)。"
            },
            {
              "number": "03.01.03",
              "title": "连续时间与启动瞬态",
              "body": "普通连续时间（CT）WSS 输入的推导以积分代替求和；对确定性普通函数 \\(h(t)\\) 绝对可积，有限二阶矩输入满足 \\(\\mu_Y=\\mu_X\\int h(u)\\,du\\)，且 \\[R_Y(\\tau)=\\iint h(u)h^*(v)\\]\\[\\phantom{R_Y(\\tau)=}\\times R_X(\\tau-u+v)\\,du\\,dv.\\] 以上针对全时间卷积得到的平稳响应。不应把开机时刻之前输入置零所得的暂态响应，直接当作从无穷过去运行的平稳系统。理想连续白噪声需广义过程模型，不能代入普通有限点方差前提。"
            }
          ],
          "examples": [
            {
              "prompt": "实值输入 \\(X[n]=2+W[n]\\)，其中 \\(W\\) 为零均值、方差 4 的离散白噪声。滤波器三拍系数为 \\(h[0]=1/2,h[1]=1/4,h[2]=-1/4\\)。求 \\(\\mu_Y\\)、输出方差、\\(R_Y[0]\\) 和 \\(C_Y[1]\\)。",
              "solution": "\\(\\mu_Y=2(1/2+1/4-1/4)=1\\)。中心化输入不同拍不相关，故 \\[C_Y[0]=4(1/4+1/16+1/16)\\]\\[=3/2.\\] \\(R_Y[0]=C_Y[0]+\\mu_Y^2=5/2\\)。一拍协方差只保留重叠噪声项 \\[C_Y[1]=4(1/8-1/16)\\]\\[=1/4.\\] 这四个值是不同统计量。"
            }
          ],
          "example": "实值输入 \\(X[n]=2+W[n]\\)，其中 \\(W\\) 为零均值、方差 4 的离散白噪声。滤波器三拍系数为 \\(h[0]=1/2,h[1]=1/4,h[2]=-1/4\\)。求 \\(\\mu_Y\\)、输出方差、\\(R_Y[0]\\) 和 \\(C_Y[1]\\)。",
          "mistake": "LTI 并不保证任意输入的输出一定平稳。绝对可和/可积是这里选用的充分稳定条件，不代表在所有特定随机输入模型中都是必要条件；无限输入不等于一个有限启动实验。",
          "diagram": "random-lti-pipeline"
        },
        {
          "id": "stat-signal-random-lti-output-psd",
          "title": "输出功率谱与频率响应的关系",
          "english": "Output power spectral density",
          "number": "03.02",
          "definition": "**输出功率谱密度**（Output power spectral density）表示经过系统后的平均功率在频率上的分配。前节得到 \\(R_Y=R_X*h*\\tilde h\\)。对确定性稳定 LTI 和 WSS 输入，在普通谱密度存在的情况下，对这一关系做傅里叶变换就得到输入 PSD 与频响平方模的乘积。这里讨论单输入、无额外输出噪声的情形。",
          "formula": "\\[S_Y(\\Omega)=|H(e^{j\\Omega})|^2S_X(\\Omega)\\]\\[R_Y[0]=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}S_Y(\\Omega)\\,d\\Omega\\]",
          "sections": [
            {
              "number": "03.02.01",
              "title": "为什么平方模而不是频响本身",
              "body": "对离散时间采用 \\(H(e^{j\\Omega})=\\sum_m h[m]e^{-j\\Omega m}\\)。反向共轭响应的变换恰为 \\(H^*(e^{j\\Omega})\\)，所以自相关中的两个响应相乘为 \\(HH^*=|H|^2\\)。这也保证如果原输入 PSD 非负、系统频响有限，输出 PSD 不会变成负数。只看振幅增益而忘记平方，是经常出现的错误。"
            },
            {
              "number": "03.02.02",
              "title": "总功率与连续时间频率约定",
              "body": "离散角频率谱在一个周期中积分，归一因子为 \\(1/(2\\pi)\\)。普通连续时间情形采用 \\(H(j\\omega)=\\int h(t)e^{-j\\omega t}dt\\)，并有 \\[S_Y(\\omega)=|H(j\\omega)|^2S_X(\\omega)\\]\\[R_Y(0)=\\frac1{2\\pi}\\int_{-\\infty}^{\\infty}S_Y(\\omega)d\\omega.\\] 若改用 Hz（指数 \\(e^{-j2\\pi ft}\\)），密度对 \\(f\\) 积分不再除以 \\(2\\pi\\)。在平稳输入含谱线时，关系可按谱测度的加权形式理解；不存在普通有限密度的 DC 谱值时，不能直接把它代入数值函数。"
            },
            {
              "number": "03.02.03",
              "title": "不等同于单次记录或多输入响应",
              "body": "这里只给理论统计 PSD，并不保证单次记录的周期图精确相等于理论曲线。如果输出在确定性 LTI 响应之外还有另一项随机噪声，需额外考虑其功率谱；如果噪声与输入存在互相关，还需要交叉谱项，不能只套单输入乘积公式。"
            }
          ],
          "examples": [
            {
              "prompt": "输入为零均值 WSS，\\(S_X(\\Omega)=2+\\cos\\Omega\\)。取间隔两拍的平均滤波器 \\(h[0]=h[2]=1/2\\)，其他为零。求输出谱、被消除的频率及平均功率。",
              "solution": "\\(H=(1+e^{-j2\\Omega})/2\\)，故 \\(|H|^2=(1+\\cos 2\\Omega)/2\\)。于是 \\[S_Y(\\Omega)=(2+\\cos\\Omega)\\]\\[\\phantom{S_Y(\\Omega)=}\\times(1+\\cos 2\\Omega)/2.\\] 在一个频率周期内，滤波器在 \\(\\Omega=\\pm\\pi/2\\) 处为零。对完整周期积分，余弦和不同阶余弦乘积的积分均为零，只剩常数项 1，故 \\(R_Y[0]=1\\)。"
            }
          ],
          "example": "输入为零均值 WSS，\\(S_X(\\Omega)=2+\\cos\\Omega\\)。取间隔两拍的平均滤波器 \\(h[0]=h[2]=1/2\\)，其他为零。求输出谱、被消除的频率及平均功率。",
          "mistake": "PSD 关系要求确定性 LTI 和适当的平稳输出模型。频响增益 2 对应功率增益 4；谱在某一频率为零不代表输出全无功率。",
          "diagram": "random-lti-psd"
        },
        {
          "id": "stat-signal-random-lti-cross-spectrum",
          "title": "输入输出互谱与相干函数",
          "english": "Cross-power spectral density and coherence",
          "number": "03.03",
          "definition": "**互功率谱密度**（Cross-power spectral density）是两路联合 WSS 随机信号的互相关变换，揭示二者在频域的线性关系（含相位）。约定 \\(R_{YX}[k]=E[Y[n+k]X^*[n]]\\)，下标的顺序在含复共轭或时延时尤其重要。",
          "formula": "\\[S_{YX}(\\Omega)=H(e^{j\\Omega})S_X(\\Omega)\\]\\[S_{XY}(\\Omega)=S_{YX}^*(\\Omega)\\]\\[\\gamma_{YX}^2(\\Omega)=\\frac{|S_{YX}(\\Omega)|^2}{S_Y(\\Omega)S_X(\\Omega)}\\]",
          "sections": [
            {
              "number": "03.03.01",
              "title": "一个响应与两个响应的区别",
              "body": "只有输出端需要将卷积代入 \\(R_{YX}\\)，所以 \\(R_{YX}[k]=\\sum_m h[m]R_X[k-m]\\)，变换后只出现一个 \\(H\\)，而非 \\(|H|^2\\)。反过来写 \\(R_{XY}\\) 会得到共轭谱；与确定性 LTI 的输出自谱乘平方模不同，互谱保留系统的相位。连续时间普通 WSS 模型同样以 \\(\\tau\\)、积分与 \\(H(j\\omega)\\) 替换离散变量。"
            },
            {
              "number": "03.03.02",
              "title": "相关归一化到频域",
              "body": "**平方相干函数**（Magnitude-squared coherence）在两路普通 PSD 均为正的频率处定义为上式，值在 0 到 1 之间；谱矩阵半正定给出 \\(|S_{YX}|^2\\le S_YS_X\\)。对于理想无附加噪声的非零线性频率分量，\\(S_Y=|H|^2S_X\\)，故相干为 1；分母为零处未定义，不应显示为 0 或 1。"
            },
            {
              "number": "03.03.03",
              "title": "输出噪声与估计频响",
              "body": "若 \\(Y=h*X+V\\)，且噪声 \\(V\\) 与输入在所有延迟的互相关为零，则 \\(S_{YX}=HS_X\\)，同时 \\(S_Y=|H|^2S_X+S_V\\)。因此在 \\(S_X>0\\) 时可用 \\(H=S_{YX}/S_X\\) 恢复系统理论频响。相干值下降会提示额外不相关成分，但相干小不是“必然没有因果关系”的证明。有限数据的谱估计有误差，也要区分理论结论与实际测量。"
            }
          ],
          "examples": [
            {
              "prompt": "输入 \\(X\\) 是零均值白噪声，方差 2；输出 \\(Y[n]=X[n-2]+V[n]\\)，其中零均值白噪声 \\(V\\) 方差 1 且与 \\(X\\) 所有延迟不相关。求 \\(S_{YX}, S_Y\\) 和平方相干。",
              "solution": "延迟两拍频响为 \\(H=e^{-j2\\Omega}\\)，\\(S_X=2\\)，所以 \\(S_{YX}=2e^{-j2\\Omega}\\)。\\(S_Y=2|H|^2+1=3\\)。平方相干 \\(|2e^{-j2\\Omega}|^2/(3\\cdot2)=2/3\\)，频率无关。互谱相位可读出延迟，输出 PSD 却自身不显出该延迟。"
            }
          ],
          "example": "输入 \\(X\\) 是零均值白噪声，方差 2；输出 \\(Y[n]=X[n-2]+V[n]\\)，其中零均值白噪声 \\(V\\) 方差 1 且与 \\(X\\) 所有延迟不相关。求 \\(S_{YX}, S_Y\\) 和平方相干。",
          "mistake": "互谱下标顺序应与互相关定义一致，不能直接从谱高判断时延；平方相干为 1 不独立证明因果关系，分母为零处无定义。",
          "diagram": ""
        },
        {
          "id": "stat-signal-random-lti-spectral-factor",
          "title": "谱因子分解、成形与白化滤波器",
          "english": "Spectral factorization, shaping and whitening",
          "number": "03.04",
          "definition": "对于非负功率谱，如果能表示成稳定滤波器的频响平方模乘以白噪声方差，就可以用白噪声驱动该滤波器构造具有目标二阶统计量的过程。这种分解称为**谱因子分解**（Spectral factorization）。一个功率谱一般只规定幅频，不唯一规定相位或过程的高阶分布。此处从离散有理谱的简单有限滤波器例子入门。",
          "formula": "\\[S_X(\\Omega)=\\sigma_W^2|G(e^{j\\Omega})|^2\\]\\[S_W(\\Omega)=\\sigma_W^2\\]\\[|Q(e^{j\\Omega})|^2S_X(\\Omega)=\\sigma_W^2\\]",
          "sections": [
            {
              "number": "03.04.01",
              "title": "成形与白化互为目标",
              "body": "**成形滤波器**（Shaping filter）令白噪声通过确定性 LTI 得到目标谱。例如若 \\(G(z)\\) 因果稳定，令 \\(X=G*W\\)，便得到目标 PSD。**白化滤波器**（Whitening filter）则把目标谱的起伏消除，得到平坦谱。若能选到因果稳定且逆系统也因果稳定的谱因子，取 \\(Q(z)=1/G(z)\\) 可以把已成形过程恢复为白噪声，至少在二阶统计意义下得到白色输出。这里的最小相位要求离散有理因果系统的稳定因果逆；单有原系统稳定还不够。"
            },
            {
              "number": "03.04.02",
              "title": "教材中常见的对称零点",
              "body": "若 \\(S_X\\) 的有理扩展写成 \\(G(z)G^*(1/z^*)\\) 乘常数，单位圆上与平方模一致，因此零点可成共轭倒数配对。在不存在单位圆零点、满足有理正谱及可实现等条件时，可选择适当的稳定最小相位谱因子及归一尺度。把零点移到单位圆外可保持幅频（适当调整增益），但其逆往往不再因果稳定。不能把任意非负函数都断言存在这种有限阶稳定有理实现。"
            },
            {
              "number": "03.04.03",
              "title": "零点、量纲与连续时间区别",
              "body": "若普通谱在某频率为零，想用有限且稳定的频响在该处产生严格正的白谱是不可能的；实际系统也不应为了白化无限放大低信噪比频带。对连续时间采用 \\(G(j\\omega)\\) 与乘积关系，并根据左半平面稳定性、适当性以及实际带宽判断因果实现。理想连续白噪声是一种广义随机过程；不能把它的平坦无限带宽谱解释为具有有限瞬时方差的普通信号。"
            }
          ],
          "examples": [
            {
              "prompt": "目标离散谱为 \\(S_X(\\Omega)=5+4\\cos\\Omega\\)，驱动白噪声方差为 1。给出两个稳定的成形滤波器，说明哪一个具有因果稳定的白化逆。",
              "solution": "\\(G_1(z)=2+z^{-1}\\) 与 \\(G_2(z)=1+2z^{-1}\\) 都是有限冲激响应，单位圆上平方模均为 \\(5+4\\cos\\Omega\\)。其零点分别为 \\(-1/2\\) 与 \\(-2\\)。第一个逆为 \\[Q(z)=\\frac{1/2}{1+(1/2)z^{-1}}.\\] 因果冲激响应 \\(q[n]=(1/2)(-1/2)^n u[n]\\) 绝对可和，所以可稳定白化。第二个因果逆的极点在 \\(-2\\)，单位圆外，不能作为因果稳定白化器；两者的谱却相同。"
            }
          ],
          "example": "目标离散谱为 \\(S_X(\\Omega)=5+4\\cos\\Omega\\)，驱动白噪声方差为 1。给出两个稳定的成形滤波器，说明哪一个具有因果稳定的白化逆。",
          "mistake": "白化只约束二阶统计，不保证非高斯输出的所有样本独立。谱因子非唯一，时延也改变相位但不会改变 PSD。",
          "diagram": "random-lti-factor"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-ipc",
      "chapterTitle": "进程通信",
      "intro": "进程之间可以通过消息传递或共享内存协作。本章先比较通信模型，再从描述符生命周期理解单向管道，最后比较双向套接字与共享缓冲区的应用方式。",
      "lessons": [
        {
          "id": "os-concurrency-ipc-pipe",
          "title": "管道、文件描述符与 EOF",
          "english": "Pipes, file descriptors and EOF",
          "number": "03.02",
          "definition": "**管道**（Pipe）是内核管理的单向进程间字节流。调用 pipe(fd) 成功后，fd[0] 引用读端，fd[1] 引用写端。**文件描述符**（File descriptor, FD）是进程用于访问打开资源的整数句柄，不是管道缓冲区本身。普通管道适合一个方向的通信，例如父进程生成数据、子进程消费；反向通信需要另一条管道或合适的双向通信接口。",
          "formula": "令 \\(B\\) 为内核缓冲区尚未读出的字节数，\\(W\\) 为仍引用写端的打开描述符数量。对于普通阻塞式管道、请求读取正数字节且不考虑信号等错误：\\[B>0:\\quad \\text{读取若干可用字节}\\]\\[B=0,\\ W>0:\\quad \\text{等待}\\]\\[B=0,\\ W=0:\\quad \\texttt{read}=0\\]最后一种返回值代表文件结束（End-of-file, EOF）。",
          "sections": [
            {
              "number": "03.02.01",
              "title": "创建管道与 fork 继承",
              "body": "相关进程间的普通匿名管道：先调用 pipe 建立一对描述符，检查创建成功，再调用 fork 并检查返回值。子进程继承父进程中的已打开描述符，两边的对应描述符引用同一内核管道。若两个进程各自在 fork 之后独立调用 pipe，得到的是两个不同管道，不能直接互通；提前创建并继承或显式传递描述符才可共享同一个匿名管道。"
            },
            {
              "number": "03.02.02",
              "title": "按方向关闭未使用的端",
              "body": "单向父→子通信，父进程关闭自身的读端 fd[0]，写入 fd[1]；子进程关闭自身的写端 fd[1]，从 fd[0] 读取。双方的 close 只移除各自持有的引用，不能把对方的描述符一并关闭。关闭未用端通常尽早进行，但父进程并不必须等子进程关闭写端才能写入；关键是最终关闭所有无用引用。数据写完后父进程关闭自己的写端，子进程持续读取至 EOF 后关闭读端。"
            },
            {
              "number": "03.02.03",
              "title": "空管道、EOF 与阻塞",
              "body": "只要仍有任意进程保留写端，空管道的普通阻塞 read（读取长度大于0）通常等待新数据。只有缓冲区已排空且所有写端引用关闭，read 才以 0 返回 EOF。若缓冲还有数据，即便全部写端已关，仍需先读完。非阻塞模式下，缓冲为空而仍有写端通常返回 -1 并设置 EAGAIN；无写端且无数据则依然 EOF。反之，若所有读端已关，写入可能引发 SIGPIPE；若进程忽略该信号，write 返回 -1 且 errno 为 EPIPE。"
            },
            {
              "number": "03.02.04",
              "title": "字节流、短读与容量",
              "body": "write 发送的字节序列可能被多次 read 分段取得，也可能多个 write 的数据被一次 read 合并读出。须用固定长度、长度前缀或分隔符定义应用层帧，不能把一次 read 当一个消息。准确处理 read/write 返回值并处理 EINTR、短写等。管道容量有限，阻塞写入可能等待接收方腾出空间；多写者时不超过 PIPE_BUF 的单次写入具有原子连续性保证（正常成功情形且满足接口条件），但这不意味着单次读能收到整个写入。PIPE_BUF 不是管道总容量。"
            },
            {
              "number": "03.02.05",
              "title": "等待多个描述符就绪",
              "body": "若程序需同时读取多个管道，可让 select 或 poll 等 I/O 多路复用（I/O multiplexing）机制报告哪些 FD 当前可执行相应操作。select 就绪意味着对应操作可立即取得结果，包括 EOF，并非一定有正长度数据；仍须检查 read 的返回值。select 使用的描述符集合在返回时会被修改，循环中需重新构建；较多描述符可根据平台选择 poll 等机制。若有竞争读取者，不能仅依赖一次就绪判断保证后续阻塞操作永不等待。"
            }
          ],
          "examples": [
            {
              "prompt": "父 P 在 fork 前创建管道。P 关闭读端，子 C 未关闭自己的写端；P 写入3字节后关闭写端。C 读完3字节后再次调用阻塞 read（长度1），预期是什么？如何修复？",
              "solution": "C 自身仍持有写端，此时缓冲已空但尚有写端引用，read 会等待而非返回 EOF。应在 C 进入读取路径后立即关闭其未使用写端；消除所有写端引用后，再次 read 返回0。P 的 close 不能替 C 关闭。"
            },
            {
              "prompt": "生产者依次写入字节组合 ABCD 和 EFG，消费者成功 read 了 2、4、1 个字节，然后第4次读取返回0。假设只有一个写者、无错误，求三次接收数据；第4次表示什么？",
              "solution": "按单向流顺序，三次得到 AB、CDEF、G；总数据长度 \\(2+4+1=7\\) 字节。第4次返回0表示数据已排空且所有写端已关闭（读取请求长度为正）。原始两次 write 的消息边界无法由这三次 read 的返回长度直接恢复。"
            }
          ],
          "example": "父 P 在 fork 前创建管道。P 关闭读端，子 C 未关闭自己的写端；P 写入3字节后关闭写端。C 读完3字节后再次调用阻塞 read（长度1），预期是什么？如何修复？",
          "mistake": "先 pipe 后 fork 是典型共享匿名管道的方法，不是说所有 IPC 必须先 fork。关闭未使用端是为正确的引用计数和 EOF/SIGPIPE 语义，不是发送必须等待对方关闭写端的同步协议。read 返回0必须结合正长度请求理解；不要错把 EAGAIN 当 EOF。",
          "diagram": "os-ipc-pipe-fds"
        },
        {
          "id": "os-concurrency-ipc-socket-shm",
          "title": "套接字与共享内存的使用场景",
          "english": "Sockets and shared memory",
          "number": "03.03",
          "definition": "**套接字**（Socket）是通信端点；可以在同一主机进程之间通信，也可通过网络协议连接不同主机。**共享内存**（Shared memory）允许多个进程把同一个内存对象映射到各自地址空间。前者侧重传输消息或字节流，后者侧重共同访问存储内容。两者均需要定义数据协议、错误处理和生命周期。",
          "formula": "若一个应用帧由 \\(H\\) 字节固定头部与 \\(L\\) 字节有效数据构成，则总长 \\(F=H+L\\)。\\[\\eta=\\frac{L}{H+L}\\]\\(\\eta\\) 是这里仅考虑该应用帧的有效载荷比例，不含操作系统/网络其他开销；共享缓冲区的同步成本同样不能忽略。",
          "sections": [
            {
              "number": "03.03.01",
              "title": "本地双向连接与网络端点",
              "body": "对于同一主机中的亲缘进程，可先调用 socketpair(AF_UNIX, SOCK_STREAM, 0, sv)，再 fork；两个连接端点 sv[0] 和 sv[1] 都支持读写。父子各保留一个端点并关闭自己继承的另一端。AF_UNIX 可用于本地通信，其他地址族如 AF_INET 可构成网络连接。socketpair 是创建成对连接的便捷接口，不等同于建立任意 TCP 网络连接。常规服务器可使用 bind、listen、accept，客户端 connect；具体操作取决于地址族与套接字类型。"
            },
            {
              "number": "03.03.02",
              "title": "字节流与数据报的边界",
              "body": "SOCK_STREAM（如 TCP、UNIX 流套接字）传输有序字节流，应用须自行确定帧边界。接收方可先累积固定长度的头，再解读长度并累计有效数据，检查最大可接受长度、异常和不完整帧。SOCK_DGRAM 在接收时通常保留数据报边界，但可靠性、排序和丢包行为由地址族及协议决定，不能把 UDP 的特性套用到所有本地数据报。接收缓冲不足可能发生数据报截断。流套接字可通过 shutdown(SHUT_WR) 告知不再发送，同时保留接收方向；对端先取完数据，随后读到该方向的 EOF。"
            },
            {
              "number": "03.03.03",
              "title": "POSIX 共享内存的建立与清理",
              "body": "POSIX 共享内存通常由创建者调用 shm_open 建立命名对象，使用 ftruncate 设置所需长度，再用 mmap 的 MAP_SHARED 将对象映射到地址空间；其他获授权参与者以兼容权限打开并映射同一区域，须协调创建、长度设置和初始状态，不能使用未初始化对象。映射成功后可关闭原 FD 而不影响已有映射。使用完毕 munmap 回收当前映射，shm_unlink 删除对象名称，仍存在的映射通常继续有效，直到对象所有引用消失。只存可跨进程解释的数据，例如长度、数组、偏移，不能假定不同进程的虚拟地址或指针值相同。"
            },
            {
              "number": "03.03.04",
              "title": "数据发布与缓冲区所有权",
              "body": "共享内存仅提供共享区域，不自动提供同步。以单槽传递为例，初始表示空槽的进程间信号量 empty=1，表示满槽的 full=0；生产者先 wait(empty)，写全部数据，post(full)；消费者先 wait(full)，读数据，post(empty)。这样读者只在数据发布后读取，生产者只在数据消费完成后再写。信号量须为进程共享对象（如在共享映射内按 POSIX sem_init 的 pshared 非零参数正确初始化并检查平台支持及返回值，或使用命名进程间信号量）。多生产者、多消费者的单槽方案在 empty/full 许可已保证槽独占时不一定需要额外互斥；多槽索引或额外共享元数据需要另行同步。异常退出还需考虑所有权回收和恢复协议。"
            },
            {
              "number": "03.03.05",
              "title": "工程方案选择与边界",
              "body": "少量控制命令与双向请求响应常适合套接字，单向流可用管道；大块本地数据重复交换可考虑共享内存加消息通知。如果大量数据已在同一共享区域，消费者可能直接读取而不必每次通过消息接口复制完整载荷，但锁竞争、缓存一致性、页映射、序列化和生命周期均有成本。共享内存不保证更快，也不能自然跨主机分享同一个物理映射。选择与测量应基于同一负载、正确性、延迟、吞吐和可靠性条件。"
            }
          ],
          "examples": [
            {
              "prompt": "某流套接字应用使用4字节长度头和12字节载荷。头用明确约定的网络字节序表示数据长度，不含头部。接收方第一次读2字节，第二次读8字节，第三次读6字节，三次共16字节。何时能解析头？何时能得到完整帧？求有效载荷比例。",
              "solution": "第一次只有2字节，不够完整头；第二次累计10字节，可解析4字节头，并保留6字节载荷；第三次累计16字节，得到全部12字节载荷。有效载荷比例 \\(\\eta=12/(4+12)=0.75\\)。若中途 EOF 且帧未完整，应报告截断而非当作完整帧。"
            },
            {
              "prompt": "单槽共享缓冲区，进程共享信号量 empty=1、full=0。生产者取得 empty 后写入一帧并 post(full)，消费者取得 full 开始读；此时生产者又要写下一帧，会发生什么？",
              "solution": "初始生产者把 empty 减为0，写完后 full 变成1。消费者取得 full 后，full 回到0，尚未阅读完成时 empty 仍为0，第二次生产等待。消费者读完并 post(empty)，归还空槽；生产者才可取得该许可并重写。整个顺序避免了读取一半时被覆盖。"
            }
          ],
          "example": "某流套接字应用使用4字节长度头和12字节载荷。头用明确约定的网络字节序表示数据长度，不含头部。接收方第一次读2字节，第二次读8字节，第三次读6字节，三次共16字节。何时能解析头？何时能得到完整帧？求有效载荷比例。",
          "mistake": "流套接字不是按 send 调用次数分消息；数据报边界与可靠性应区分。mmap 共享区域并不等于任意进程可以安全并发写，也不保证共享地址相同。不能用仅适用于线程共享的默认同步设置保护跨进程共享区。",
          "diagram": "os-ipc-socket-shm"
        }
      ],
      "codingExamples": [
        {
          "title": "编程示例：父子进程通过管道传递字节",
          "language": "c",
          "intro": "这个 POSIX C 程序只有一条单向管道。父进程写入一行短消息，子进程每次最多读取 5 字节，按实际读到的长度输出；当数据读完且所有写端引用关闭时退出。最后父进程回收子进程。以下代码在 Linux 的 GCC/C11 环境可直接编译运行。",
          "code": "#define _POSIX_C_SOURCE 200809L\n#include <errno.h>\n#include <stdio.h>\n#include <sys/wait.h>\n#include <unistd.h>\n\n// 循环处理短写；被信号中断时重试。\nstatic int write_all(int fd, const char *p, size_t n) {\n    while (n > 0) {\n        ssize_t k = write(fd, p, n);\n        if (k < 0 && errno == EINTR) continue;\n        if (k <= 0) {\n            if (k == 0) errno = EIO;\n            return -1;\n        }\n        p += k;\n        n -= (size_t)k;\n    }\n    return 0;\n}\n\nint main(void) {\n    int fd[2];\n    // 先创建同一条管道，再 fork，让子进程继承两端。\n    if (pipe(fd) == -1) { perror(\"pipe\"); return 1; }\n    pid_t pid = fork();\n    if (pid == -1) {\n        perror(\"fork\");\n        close(fd[0]); close(fd[1]);\n        return 1;\n    }\n\n    if (pid == 0) { // 子进程：只读取。\n        close(fd[1]); // 否则自己持有写端，排空后也等不到 EOF。\n        char buf[5];\n        for (;;) {\n            ssize_t n = read(fd[0], buf, sizeof buf);\n            if (n == 0) break; // 无剩余数据，且所有写端都已关闭。\n            if (n < 0) {\n                if (errno == EINTR) continue;\n                perror(\"read\"); _exit(1);\n            }\n            // read 返回实际字节数；不要把 buf 当成 C 字符串。\n            if (write_all(STDOUT_FILENO, buf, (size_t)n) == -1) {\n                perror(\"stdout\"); _exit(1);\n            }\n        }\n        close(fd[0]);\n        _exit(0);\n    }\n\n    // 父进程：只写入，不依赖父子之间的执行先后顺序。\n    close(fd[0]);\n    const char msg[] = \"hello, pipe\\n\";\n    int failed = write_all(fd[1], msg, sizeof msg - 1);\n    if (failed == -1) perror(\"write\");\n    close(fd[1]); // 在 waitpid 之前关闭父进程自己的写端。\n\n    int status;\n    pid_t done;\n    do { done = waitpid(pid, &status, 0); }\n    while (done == -1 && errno == EINTR);\n    if (done == -1) { perror(\"waitpid\"); return 1; }\n    return failed == 0 && WIFEXITED(status)\n           && WEXITSTATUS(status) == 0 ? 0 : 1;\n}\n",
          "explanation": [
            "先 pipe 再 fork：创建的两个描述符由子进程继承，父子引用的是同一条内核管道，并非两个独立管道。",
            "关闭未使用的端：父进程保留写端，子进程保留读端。子进程若忘记关闭自己继承的写端，则父进程即使关闭写端，它仍可能在读完后永远等待 EOF。",
            "字节流与短读：一次 write 不对应一次 read；缓冲区只有 5 字节，read 返回正数时按该长度输出，不依赖字符串终止符。当返回 0 时才表示 EOF。write_all 循环处理成功的短写及 EINTR，错误时返回。",
            "先关闭父进程写端再等待子进程：子进程才能在缓冲排空后退出，父进程用 waitpid 回收并检查正常退出状态。父子执行先后由调度器决定；本例只有子进程输出，所以正常终端结果固定。",
            "编译：cc -std=c11 -Wall -Wextra -Wpedantic pipe_demo.c -o pipe_demo，运行：./pipe_demo。程序演示常规阻塞管道的短消息传输；若所有读端关闭，写入还可能触发 SIGPIPE，生产程序需根据错误恢复策略处理此信号。"
          ],
          "output": "hello, pipe\n"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-estimation",
      "chapterTitle": "随机向量估计与最小均方",
      "intro": "随机观测常常只提供一部分关于目标的信息。本章从条件均值建立最小均方原则，再把问题限制为线性组合，用正交条件得到可计算的正规方程，最后讨论联合高斯条件估计和误差性能。",
      "lessons": [
        {
          "id": "stat-signal-estimation-mmse-lmmse",
          "title": "最小均方估计、线性最小均方估计与条件期望",
          "english": "MMSE and LMMSE estimation",
          "number": "04.01",
          "definition": "测量带噪电压或接收信号时，我们根据已观察的随机向量 \\(\\mathbf X\\) 估计未知的随机标量 \\(Y\\)。**均方误差**（Mean squared error, MSE）是误差平方模的期望。假设 \\(Y\\) 具有有限二阶矩，定义的 **最小均方估计**（Minimum mean square error estimation, MMSE）在所有有限均方误差的可测估计函数中选择最优者。若进一步限制估计器为仿射函数，则得到 **线性最小均方估计**（Linear minimum mean square error estimation, LMMSE）；这里的“线性”通常包含常数偏置。",
          "formula": "\\[J(g)=E[|Y-g(\\mathbf X)|^2]\\]\\[\\hat Y_{\\mathrm{MMSE}}=E[Y\\mid\\mathbf X]\\]\\[\\hat Y_{\\mathrm{LMMSE}}=b+\\mathbf w^H\\mathbf X\\]",
          "sections": [
            {
              "number": "04.01.01",
              "title": "条件均值为何最优",
              "body": "固定观察后，记条件均值 \\(m=E[Y\\mid\\mathbf X]\\)。由于 \\(E[Y-m\\mid\\mathbf X]=0\\)，把误差拆成 \\((Y-m)+(m-g(\\mathbf X))\\)，求平方模期望时交叉项为零，得到 \\[J(g)=E[|Y-m|^2]\\]\\[\\phantom{J(g)=}+E[|m-g(\\mathbf X)|^2].\\] 第二项非负，所以在几乎处处意义下令 \\(g(\\mathbf X)=m\\) 时最优。条件均值不一定取目标变量可能值中的某一个。"
            },
            {
              "number": "04.01.02",
              "title": "从任意函数限制到仿射模型",
              "body": "当观测向量也有有限二阶矩时，可写仿射估计 \\(\\hat Y=\\mu_Y+\\mathbf w^H(\\mathbf X-\\boldsymbol\\mu_X)\\)。\\(H\\) 是共轭转置（实值情况为普通转置）。LMMSE 只需要均值、协方差及互协方差来求系数，而 MMSE 一般需要条件分布信息。由于候选函数集缩小，\\(J_{\\mathrm{MMSE}}\\le J_{\\mathrm{LMMSE}}\\)。当条件均值本身已是此类仿射函数时，两个最优值相同。"
            },
            {
              "number": "04.01.03",
              "title": "低相关不意味着没有可估计信息",
              "body": "若某随机目标与观察之间具有非线性关系，协方差甚至可为零，而条件均值仍能完全恢复目标。对于复值观察，允许 \\(\\mathbf X^*\\) 等额外特征会扩展仿射模型类别；本章默认只用 \\(\\mathbf X\\)，不能把适合实值或联合中心化向量伪协方差为零的复高斯（proper complex Gaussian）的等价结论无条件用于所有复值模型。"
            }
          ],
          "examples": [
            {
              "prompt": "随机变量 \\(X\\) 等概率取 \\(-2,-1,1,2\\)，令 \\(Y=X^2\\)。求 MMSE 及最佳实值仿射 LMMSE 的估计与均方误差。",
              "solution": "观察 \\(X\\) 后 \\(Y=X^2\\) 确定，故 \\(\\hat Y_{\\mathrm{MMSE}}=X^2\\)，均方误差为 0。由于分布对称，\\(E[X]=0\\)，\\(E[X^3]=0\\)，故 \\(\\mathrm{Cov}(X,Y)=0\\)，最佳仿射系数为零。均值 \\(E[X^2]=(4+1+1+4)/4=5/2\\)。LMMSE 恒取 \\(5/2\\)，且 \\(Y\\) 等概率为 1 或 4，故误差平方均为 \\(9/4\\)。"
            }
          ],
          "example": "随机变量 \\(X\\) 等概率取 \\(-2,-1,1,2\\)，令 \\(Y=X^2\\)。求 MMSE 及最佳实值仿射 LMMSE 的估计与均方误差。",
          "mistake": "MMSE 估计不是最可能值判决；LMMSE 中的“最小”只相对于指定仿射函数类。零相关不意味着无依赖。",
          "diagram": "estimation-models"
        },
        {
          "id": "stat-signal-estimation-orthogonality",
          "title": "估计误差的正交性原理",
          "english": "Orthogonality principle",
          "number": "04.02",
          "definition": "对于随机变量的有限均方函数空间，可使用复内积 \\(\\langle U,V\\rangle=E[UV^*]\\)。**正交性原理**（Orthogonality principle）要求最优估计的残差与可用于估计的每个方向正交。这相当于在线性代数中将目标向量投影到观测张成的子空间；这里只是普通点积换成随机变量的内积。",
          "formula": "\\[e=Y-\\hat Y\\]\\[E[e]=0,\\qquad E[\\mathbf X e^*]=\\mathbf0\\]\\[E[|e|^2]=E[|Y|^2]-E[|\\hat Y|^2]\\]",
          "sections": [
            {
              "number": "04.02.01",
              "title": "误差为何与可用方向垂直",
              "body": "若估计空间包含某个平方可积方向 \\(U\\)，可考虑把候选移为 \\(\\hat Y+\\alpha U\\)，其中 \\(\\alpha\\) 是复数。其均方误差变化为 \\[|\\alpha|^2 E[|U|^2]\\]\\[\\quad-2\\operatorname{Re}(\\alpha^*E[eU^*]).\\] 若 \\(E[eU^*]\\ne0\\)，选择合适的相位和小幅系数即可降低误差，这与最优矛盾。反过来，若残差与整个候选空间正交，则任何其他候选都只加入一个非负平方项，因此最优。"
            },
            {
              "number": "04.02.02",
              "title": "MMSE 与 LMMSE 的正交范围",
              "body": "MMSE 的残差满足 \\(E[e\\mid\\mathbf X]=0\\)，因此与所有平方可积的观测函数正交。仿射 LMMSE 只保证与常数、各个观测分量的张成空间正交：常数方向给出 \\(E[e]=0\\)，观测方向给出 \\(E[\\mathbf Xe^*]=0\\)。估计本身在这个空间，所以 \\(E[e\\hat Y^*]=0\\)，展开平方模可得到上方的能量分解。它不要求观测或误差服从高斯分布。"
            },
            {
              "number": "04.02.03",
              "title": "正交与独立不是同一件事",
              "body": "正交只说明某个二阶乘积期望为零。在仿射估计含常数时，误差均值为零，正交便也意味着误差与各观测分量不相关。但这通常不代表统计独立；联合高斯的特殊条件下才可用去相关推出独立。有限个观测方向上的正交也不代表误差在其他时刻必然白化。"
            }
          ],
          "examples": [
            {
              "prompt": "令实值随机变量 \\(X\\) 等概率取 \\(-1,0,1\\)，\\(Y=2X+X^2\\)。验证 \\(\\hat Y=2X+2/3\\) 是仿射 LMMSE，计算误差方差，并判断误差和观测是否独立。",
              "solution": "\\(e=X^2-2/3\\)；\\(E[e]=0\\)，\\(E[Xe]=E[X^3]-(2/3)E[X]=0\\)，满足所需正交条件。误差值等概率为 \\(1/3,-2/3,1/3\\)，方差 \\((1/9+4/9+1/9)/3=2/9\\)。误差由 \\(X^2\\) 决定且不为常量，所以与 \\(X\\) 不独立。"
            }
          ],
          "example": "令实值随机变量 \\(X\\) 等概率取 \\(-1,0,1\\)，\\(Y=2X+X^2\\)。验证 \\(\\hat Y=2X+2/3\\) 是仿射 LMMSE，计算误差方差，并判断误差和观测是否独立。",
          "mistake": "误差正交不意味着每次估计误差都为零，也不保证独立或白化。图中的几何垂直表示统计内积为零，而非每次随机样本取值向量普通点积为零。",
          "diagram": "estimation-projection"
        },
        {
          "id": "stat-signal-estimation-normal-equations",
          "title": "正规方程、秩亏与伪逆",
          "english": "Normal equations and pseudoinverse",
          "number": "04.03",
          "definition": "对含常数的仿射 LMMSE，先中心化 \\(\\mathbf X_c=\\mathbf X-\\boldsymbol\\mu_X\\)、\\(Y_c=Y-\\mu_Y\\)。令 \\(\\mathbf C=E[\\mathbf X_c\\mathbf X_c^H]\\) 为观测协方差矩阵，\\(\\mathbf p=E[\\mathbf X_cY_c^*]\\) 为互协方差列向量。将估计 \\(\\hat Y_c=\\mathbf w^H\\mathbf X_c\\) 代入正交条件得到 **正规方程**（Normal equations）。这里 \\(\\mathbf C\\) 是 Hermitian 半正定矩阵，\\(\\mathbf w,\\mathbf p\\) 均为列向量。",
          "formula": "\\[\\mathbf C\\mathbf w=\\mathbf p\\]\\[\\mathbf w=\\mathbf C^{-1}\\mathbf p\\quad(\\mathbf C\\succ0)\\]\\[\\mathbf w_0=\\mathbf C^\\dagger\\mathbf p\\]\\[J_{\\min}=\\sigma_Y^2-\\mathbf p^H\\mathbf C^\\dagger\\mathbf p\\]",
          "sections": [
            {
              "number": "04.03.01",
              "title": "由正交条件推出矩阵方程",
              "body": "\\(e=Y_c-\\mathbf w^H\\mathbf X_c\\)，其共轭为 \\(Y_c^*-\\mathbf X_c^H\\mathbf w\\)。乘 \\(\\mathbf X_c\\) 后求期望：\\(E[\\mathbf X_ce^*]=\\mathbf p-\\mathbf C\\mathbf w=0\\)。若协方差正定则解唯一。将解代回 MSE 展开，交叉项为 \\(-2\\operatorname{Re}(\\mathbf w^H\\mathbf p)\\)，二次项是 \\(\\mathbf w^H\\mathbf C\\mathbf w\\)，由正规方程两者化简成上方最小均方误差。"
            },
            {
              "number": "04.03.02",
              "title": "观测重复时为什么仍然有最优解",
              "body": "如两个测量量线性相关，\\(\\mathbf C\\) 可能奇异。若 \\(\\mathbf v\\) 在 \\(\\mathbf C\\) 的零空间，\\(E[|\\mathbf v^H\\mathbf X_c|^2]=0\\)，故该随机变量几乎处处为零，于是 \\(\\mathbf v^H\\mathbf p=0\\)。因此真实协方差构造的 \\(\\mathbf p\\) 位于 \\(\\mathbf C\\) 的值域，正规方程相容。**Moore–Penrose 伪逆**（Moore–Penrose pseudoinverse）给出最小欧氏范数的系数解；加任意零空间向量仍然得到同一估计随机变量（几乎处处）。"
            },
            {
              "number": "04.03.03",
              "title": "病态矩阵与数值实现",
              "body": "对于正定协方差，实际计算应解线性系统而非显式求逆；若矩阵近奇异，可用分解或奇异值分解（Singular value decomposition, SVD）检查小特征值，报告采用的阈值及有效秩。将 \\(\\mathbf C+\\lambda\\mathbf I\\) 用于求解属于正则化，改变了最小化目标，不能称为精确的未正则化最优解。由有限数据估计的协方差若非半正定或与互协方差不一致，也需要检查估计方案。"
            }
          ],
          "examples": [
            {
              "prompt": "设 \\(U,W\\) 零均值、彼此不相关且方差均为 1。观测 \\(\\mathbf X=(U,2U)^T\\)，目标 \\(Y=3U+W\\)。写出正规方程，求最小范数系数与最小误差。",
              "solution": "\\[\\mathbf C=\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}\\]\\[\\mathbf p=\\begin{bmatrix}3\\\\6\\end{bmatrix}.\\] 矩阵秩为 1，两个方程等价于 \\(w_1+2w_2=3\\)。最小范数系数沿 \\((1,2)^T\\) 方向，故 \\(\\mathbf w_0=(3/5,6/5)^T\\)。任何相容系数均给出 \\(\\hat Y=3U\\)，误差是 \\(W\\)，MSE 为 1。也可用 \\(\\sigma_Y^2=10\\) 与 \\(\\mathbf p^T\\mathbf w_0=9\\) 得到 1。"
            }
          ],
          "example": "设 \\(U,W\\) 零均值、彼此不相关且方差均为 1。观测 \\(\\mathbf X=(U,2U)^T\\)，目标 \\(Y=3U+W\\)。写出正规方程，求最小范数系数与最小误差。",
          "mistake": "奇异协方差时不能机械套普通逆。系数不唯一并不等于最优估计不唯一。伪逆不是逐元素倒数；秩亏与近秩亏的数值处理也需要区分。",
          "diagram": ""
        },
        {
          "id": "stat-signal-estimation-gaussian-estimation",
          "title": "高斯向量条件均值、协方差与线性估计",
          "english": "Gaussian conditional estimation",
          "number": "04.04",
          "definition": "若实值随机向量 \\((Y,\\mathbf X)\\) 联合高斯， 则其条件分布具有可计算的均值和协方差。**条件高斯估计**（Gaussian conditional estimation）在观测协方差正定时，可用已有协方差分块直接求最优仿射估计；因为此时条件均值就是该仿射函数，MMSE 等于 LMMSE。仅知道各分量边缘服从高斯不保证联合高斯。以下公式先限实值联合高斯；对联合中心化向量伪协方差为零的复高斯应使用相应共轭记号。",
          "formula": "\\[E[Y\\mid\\mathbf X=\\mathbf x]=\\mu_Y\\]\\[\\quad+\\mathbf p^T\\mathbf C^{-1}(\\mathbf x-\\boldsymbol\\mu_X)\\]\\[\\mathrm{Var}(Y\\mid\\mathbf X)=\\sigma_Y^2-\\mathbf p^T\\mathbf C^{-1}\\mathbf p\\]",
          "sections": [
            {
              "number": "04.04.01",
              "title": "为何条件均值是仿射函数",
              "body": "用前节正规方程构造 \\(\\hat Y=\\mu_Y+\\mathbf w^T(\\mathbf X-\\boldsymbol\\mu_X)\\)，取 \\(\\mathbf w=\\mathbf C^{-1}\\mathbf p\\)。残差 \\(e=Y-\\hat Y\\) 和观测向量仍联合高斯，因为都是原联合高斯的线性组合；又因正交条件得残差与观测不相关。联合高斯条件使两者独立，故 \\(E[e\\mid\\mathbf X]=E[e]=0\\)。因此 \\(E[Y\\mid\\mathbf X]=\\hat Y\\)，得到条件均值。"
            },
            {
              "number": "04.04.02",
              "title": "条件方差为何不依赖观测值",
              "body": "残差与观测独立，故 \\(\\mathrm{Var}(Y\\mid\\mathbf X)=\\mathrm{Var}(e\\mid\\mathbf X)=\\mathrm{Var}(e)\\)。后一项等于上式的最小误差方差。若目标也是向量 \\(\\mathbf Y\\)，设 \\(\\mathbf C_{YX}=E[(\\mathbf Y-\\boldsymbol\\mu_Y)(\\mathbf X-\\boldsymbol\\mu_X)^T]\\)，则 \\[\\boldsymbol\\mu_{Y|X}=\\boldsymbol\\mu_Y\\]\\[+\\mathbf C_{YX}\\mathbf C_{XX}^{-1}(\\mathbf x-\\boldsymbol\\mu_X)\\]\\[\\mathbf C_{Y|X}=\\mathbf C_{YY}\\]\\[-\\mathbf C_{YX}\\mathbf C_{XX}^{-1}\\mathbf C_{XY}.\\] 此为联合高斯条件协方差的分块形式，对称半正定。"
            },
            {
              "number": "04.04.03",
              "title": "秩亏观测与条件支持",
              "body": "若观测协方差奇异，冗余观测的线性组合在其零空间方向无随机变化。可删除冗余方向，或在实际观测联合支持上用伪逆替代普通逆得到同样的有效条件均值与协方差。对概率为零、且不在观测支持内的假想数值，不能无条件套用公式声称得到了唯一实际条件分布。"
            }
          ],
          "examples": [
            {
              "prompt": "设 \\(Y\\) 服从均值 3、方差 4 的高斯分布；观测 \\(X=Y+N\\)，噪声 \\(N\\) 独立于 \\(Y\\)，为零均值单位方差高斯。观测到 \\(X=5\\) 时求 MMSE 估计和条件方差。",
              "solution": "\\(\\mu_X=3\\)，\\(\\mathrm{Var}(X)=4+1=5\\)，\\(\\mathrm{Cov}(X,Y)=4\\)。由条件均值 \\(3+(4/5)(5-3)=23/5=4.6\\)，条件方差 \\(4-16/5=4/5\\)。联合高斯使误差与观测独立，所以这一条件方差不随此次具体观测值而改变。"
            }
          ],
          "example": "设 \\(Y\\) 服从均值 3、方差 4 的高斯分布；观测 \\(X=Y+N\\)，噪声 \\(N\\) 独立于 \\(Y\\)，为零均值单位方差高斯。观测到 \\(X=5\\) 时求 MMSE 估计和条件方差。",
          "mistake": "高斯边缘不等价于联合高斯；只有联合高斯（复值还需相应条件）等特定结构，才能保证 MMSE 等于指定仿射 LMMSE、残差独立及条件协方差与观测值无关。",
          "diagram": ""
        },
        {
          "id": "stat-signal-estimation-mse-bounds",
          "title": "误差方差、偏差与估计性能比较",
          "english": "Bias-variance decomposition and estimation risk",
          "number": "04.05",
          "definition": "估计器的性能需要指定目标、观测条件与损失函数。定义估计误差 \\(e=Y-\\hat Y\\)；**误差方差**（Error variance）描述误差绕其均值的波动；**偏差**（Bias）在随机目标总体意义下可定义为 \\(E[\\hat Y-Y]=-E[e]\\)。这里统一使用平方模，因此均方误差同时包含误差波动与系统性偏差。",
          "formula": "\\[J=E[|e|^2]=\\mathrm{Var}(e)+|E[e]|^2\\]\\[0\\le J_{\\mathrm{MMSE}}\\le J_{\\mathrm{LMMSE}}\\]\\[J_{\\mathrm{LMMSE}}\\le\\mathrm{Var}(Y)\\]",
          "sections": [
            {
              "number": "04.05.01",
              "title": "常数均值建立可比较基准",
              "body": "在没有利用观测且只允许常数估计时，最佳常数是 \\(\\mu_Y\\)，均方误差等于 \\(\\sigma_Y^2\\)。包含常数项的仿射 LMMSE 不会比它更差，MMSE 又不劣于 LMMSE；这是由候选集的包含关系得到的边界。全期望方差分解给出 \\[\\mathrm{Var}(Y)=E[\\mathrm{Var}(Y\\mid\\mathbf X)]\\]\\[+\\mathrm{Var}(E[Y\\mid\\mathbf X]).\\] MMSE 就是右侧第一项，描述有观察后仍不能解释的平均波动。"
            },
            {
              "number": "04.05.02",
              "title": "同一模型比较不同系数",
              "body": "实值零均值标量情况下，若 \\(\\mathrm{Var}(Y)=4\\)，\\(\\mathrm{Var}(X)=5\\)，\\(E[XY]=2\\)，估计器 \\(\\hat Y=aX\\) 的误差为 \\(J(a)=4-4a+5a^2\\)。配方得 \\(J(a)=5(a-0.4)^2+3.2\\)，最佳系数为 0.4，误差为 3.2；不使用观测时 \\(a=0\\)，MSE 为 4。图中的凸二次曲线展示为何增加或减少系数都会偏离最优点。"
            },
            {
              "number": "04.05.03",
              "title": "固定未知参数与随机目标要分开",
              "body": "对固定未知参数 \\(\\theta\\) 和随机观测数据，偏差通常写成 \\(b(\\theta)=E_\\theta[\\hat\\theta]-\\theta\\)，期望是数据在该固定参数下的重复测量。\\[\\mathrm{MSE}_\\theta=\\mathrm{Var}_\\theta(\\hat\\theta)+b(\\theta)^2\\]（实值参数）。这与把随机 \\(Y\\) 视为总体分布并对该分布平均的贝叶斯 MSE 不同。即使贝叶斯 MMSE 或含常数的 LMMSE 的总体偏差为零，也不意味着对每个固定真实参数值都无偏。"
            }
          ],
          "examples": [
            {
              "prompt": "固定未知参数 \\(\\theta\\) 的测量 \\(Z=\\theta+N\\)，实值噪声零均值、方差 4。比较 \\(\\hat\\theta_1=Z\\) 和 \\(\\hat\\theta_2=Z/2\\) 在 \\(\\theta=2\\) 及 \\(\\theta=6\\) 下的 MSE。",
              "solution": "第一个估计器无偏，方差 4，任意参数 MSE 均为 4。第二个估计器均值 \\(\\theta/2\\)，偏差 \\(-\\theta/2\\)，方差 \\(4/4=1\\)，故 MSE 为 \\(1+\\theta^2/4\\)。在 \\(\\theta=2\\) 时为 2，优于第一个；在 \\(\\theta=6\\) 时为 10，劣于第一个。这表明较小方差不总表示较小 MSE。"
            }
          ],
          "example": "固定未知参数 \\(\\theta\\) 的测量 \\(Z=\\theta+N\\)，实值噪声零均值、方差 4。比较 \\(\\hat\\theta_1=Z\\) 和 \\(\\hat\\theta_2=Z/2\\) 在 \\(\\theta=2\\) 及 \\(\\theta=6\\) 下的 MSE。",
          "mistake": "不同估计器必须使用相同数据、目标和损失比较。总体无偏、逐参数无偏和条件误差均值为零是不同性质；不能只比较方差忽略偏差。",
          "diagram": "estimation-risk"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-os-model",
      "chapterTitle": "操作系统接口与资源管理",
      "intro": "操作系统在受保护的硬件之上调度和分配资源。先理解应用请求内核服务的边界，再理解执行流与资源的区别，最后从状态和创建接口观察进程生命周期；后续章节再展开调度、通信和同步。",
      "lessons": [
        {
          "id": "os-concurrency-os-model-kernel",
          "title": "用户态、内核态与系统调用",
          "english": "User mode, kernel mode and system calls",
          "number": "01.01",
          "definition": "**操作系统**（Operating system）负责管理 CPU、内存、存储和设备等资源，并为应用提供抽象接口及隔离保护。其核心受特权保护的代码称为**内核**（Kernel）。在典型具备硬件保护的通用计算机中，应用在**用户态**（User mode）执行，不能任意操作受保护的资源；内核在**内核态**（Kernel mode）执行，能够使用受保护硬件功能。应用通过**系统调用**（System call）请求内核执行操作。",
          "formula": "一次典型系统调用涉及用户代码进入受控内核入口、检查参数/权限、执行服务、返回结果或错误。若调用不阻塞且没有被调度切换，则可由原线程返回用户代码。这与切换到另一个进程不是同一件事。",
          "sections": [
            {
              "number": "01.01.01",
              "title": "资源抽象和访问保护",
              "body": "CPU 可由操作系统分时给多个执行流；内存映射使应用通常使用独立虚拟地址空间；文件抽象将存储对象统一为可打开、读取、写入的接口；设备通过驱动和接口提供访问。保护机制包括处理器特权级和虚拟内存权限检查等。用户态的管理员进程仍执行用户态代码，只拥有系统所定义的额外授权；管理员身份并不等于 CPU 处于内核态。"
            },
            {
              "number": "01.01.02",
              "title": "系统调用如何跨越边界",
              "body": "以应用读取文件为例：调用 read(fd, buf, count) 的库封装按体系结构 ABI 准备参数并进入内核。内核验证描述符、访问条件与用户内存范围，读取可用数据或等待 I/O；最终向调用线程返回结果。CPU 使用受控入口和特权级切换，而不是允许程序任意调用内核地址。若操作等待，调度器可在此期间运行其他执行流；若无需等待，通常不要求切换到另一进程。"
            },
            {
              "number": "01.01.03",
              "title": "接口类别与典型操作",
              "body": "常见内核服务包括进程管理（创建执行、等待、终止，例如 fork、execve、waitpid）、文件管理（open、read、write、close）、设备访问（read、write、ioctl）、系统信息（getpid、clock_gettime）、通信（pipe、socket）和保护（chmod 等）。这些是功能类别，不代表每个系统有完全相同的调用名或实现。同一调用也可能涉及多个类别，例如 open 同时涉及文件及访问保护。"
            },
            {
              "number": "01.01.04",
              "title": "库函数、异常与中断",
              "body": "系统调用一般由应用同步请求；处理器异常（Exception）可能源于当前指令，例如非法访问；硬件中断（Interrupt）可以由设备异步触发。三者通常经受控入口交由内核处理，但触发原因不同。C 标准库的 strlen、printf、malloc 等是库函数：strlen 可完全在用户态执行，printf 可能先缓冲再通过写入接口调用内核，malloc 也可能使用已有的内存池。不能单凭 C 函数名或一次 API 调用判断进入内核的次数。POSIX read 在常见情况下返回实际字节数，错误返回 -1 并设置 errno；应按具体接口检查，不能将这一规则任意套给全部函数。"
            }
          ],
          "examples": [
            {
              "prompt": "应用通过 strlen 计算字符串长度，然后调用 read 请求从已打开的文件读取8字节。若读取立即成功且未发生调度切换，哪些步骤必然需要内核服务？是否必须切换进程？",
              "solution": "strlen 不需要内核服务即可完成；read 的文件服务由内核提供（典型 POSIX 系统库封装进入内核）。即使 CPU 从用户态切换到内核态再返回，也不必切换到另一个进程。实际 read 返回值仍须检查。"
            },
            {
              "prompt": "某次 I/O 读取请求进入内核后发现设备尚未完成操作，原线程等待；另一线程获得 CPU。请区分这里的两类切换。",
              "solution": "进入内核是特权模式切换；让原线程停止、保存其状态并恢复另一线程状态是上下文切换。设备完成事件后原线程通常变成可运行，仍需等到调度后才能继续。"
            }
          ],
          "example": "应用通过 strlen 计算字符串长度，然后调用 read 请求从已打开的文件读取8字节。若读取立即成功且未发生调度切换，哪些步骤必然需要内核服务？是否必须切换进程？",
          "mistake": "系统调用不等于普通函数调用；用户态不是“程序没有管理员权限”的同义词；模式切换不一定改变正在执行的线程。设备中断也不是由应用主动发起的系统调用。",
          "diagram": "os-model-mode"
        },
        {
          "id": "os-concurrency-os-model-process-thread",
          "title": "进程、线程与上下文切换",
          "english": "Processes, threads and context switching",
          "number": "01.02",
          "definition": "**进程**（Process）是正在执行的程序实例及其受操作系统管理的资源环境。程序文件是静态代码，同一个文件可启动多个独立进程。**线程**（Thread）是进程内的一条执行流，拥有自己的执行位置、栈和寄存器状态；同进程各线程通常共享地址空间及打开的文件。这里讨论典型 POSIX 内核调度线程，其他运行时可能另有用户级线程模型。",
          "formula": "若一个简化单核系统每轮执行任务 \\(q\\) 时间，再发生一次代价为 \\(s\\) 的上下文切换，忽略其他开销并且持续有任务就绪：\\[\\eta=\\frac{q}{q+s}\\]\\[U_{\\mathrm{switch}}=\\frac{s}{q+s}\\]\\(\\eta\\) 为这一定义下有用任务执行时间占比，并不等同含内核执行的所有 CPU 繁忙时间比例。",
          "sections": [
            {
              "number": "01.02.01",
              "title": "进程资源与线程私有执行状态",
              "body": "进程通常包含虚拟地址空间、程序代码、数据、堆、打开的文件描述符及进程级权限等。操作系统为进程保存控制信息（Process control block, PCB）；线程有执行位置、寄存器、栈指针、私有栈及线程级控制信息（Thread control block, TCB）。具体内核的数据结构名与布局不一定如此划分。不同线程的栈通常在同一进程地址空间内，所以“线程私有栈”是用途与约定，不必然对其他线程实施硬件访问隔离。"
            },
            {
              "number": "01.02.02",
              "title": "共享内存与隔离的代价",
              "body": "同一进程的线程可以共享全局变量和堆对象，创建或通信通常比完全隔离的进程更方便；但是共同访问可变状态时需要正确同步。不同进程一般拥有独立虚拟地址空间，但可有显式共享映射；两个进程的某个虚拟地址数值相同，不意味着它们访问同一个物理对象。共享地址与进程间通信的机制见后续 IPC 章节。"
            },
            {
              "number": "01.02.03",
              "title": "保存与恢复执行流",
              "body": "**上下文切换**（Context switch）是处理器停止执行一个可恢复的执行流，并保存其必要状态，再恢复另一执行流的状态，使后者从适当位置继续。常见触发包括时间片到期、阻塞或就绪事件引起的调度。处理器状态可能包括程序计数器、栈指针和寄存器；切换不同进程时还可能切换地址空间上下文。缓存、TLB 等微体系结构影响可能增加实际成本，并非所有切换都清空全部缓存或 TLB。"
            },
            {
              "number": "01.02.04",
              "title": "并发与并行及其开销",
              "body": "**并发**（Concurrency）表示多个任务在重叠时间段内推进，单核也可通过交替执行实现；**并行**（Parallelism）表示多个执行单元同时工作，多核可同时运行不同线程。切换不是任务自身的业务计算，过于频繁可能降低有效执行占比。示例公式只用于每轮恰好一次切换的理想模型；真实代价依具体硬件、调度、缓存和负载而变化，不能用固定数字推断实际系统性能。"
            }
          ],
          "examples": [
            {
              "prompt": "在单核教学模型中，持续就绪的任务每轮执行 \\(q=4\\,\\mathrm{ms}\\)，再花 \\(s=0.1\\,\\mathrm{ms}\\) 做切换。求有效执行时间占比。若把时间片减半、其余假设不变，结果如何？",
              "solution": "原占比 \\(4/(4+0.1)\\approx97.56\\%\\)，切换占比约2.44%。减为2 ms 后占比 \\(2/(2+0.1)\\approx95.24\\%\\)。这个比较只说明假定切换次数增加时比例降低，不能单独决定真实调度策略。"
            },
            {
              "prompt": "进程 P 中的线程 A、B 都访问同一个堆对象；进程 Q 中也有数值相同的虚拟地址。三者是否一定共享该对象？若 A 让出 CPU 给 B，是否一定更换地址空间？",
              "solution": "A 与 B 属于同一进程，可通过有效引用访问同一对象，但需同步修改。Q 的地址空间通常独立，相同数值不表示相同对象，除非明确建立共享映射。A 到 B 是线程上下文切换，通常无需切换到另一个进程的地址空间。"
            }
          ],
          "example": "在单核教学模型中，持续就绪的任务每轮执行 \\(q=4\\,\\mathrm{ms}\\)，再花 \\(s=0.1\\,\\mathrm{ms}\\) 做切换。求有效执行时间占比。若把时间片减半、其余假设不变，结果如何？",
          "mistake": "线程不是程序的另一份完整独立内存；单核并发不等于同时执行；上下文切换不是所有系统调用的必经步骤，也不能认定所有 CPU 忙碌时间都是应用有效工作。",
          "diagram": "os-model-process"
        },
        {
          "id": "os-concurrency-os-model-process-state",
          "title": "进程状态与进程创建",
          "english": "Process states and process creation",
          "number": "01.03",
          "definition": "进程生命周期可用简单状态模型描述。**就绪**（Ready）表示已具备执行条件但等待 CPU；**运行**（Running）表示正占有 CPU；**阻塞**（Blocked）表示等待某个事件而暂不可执行。创建和终止也是生命周期中的状态。多线程操作系统的调度状态常具体归属于线程或任务；以下先用单线程进程理解。",
          "formula": "在简化单核状态模型中，调度：就绪→运行；被抢占：运行→就绪；发起需等待的 I/O：运行→阻塞；事件完成：阻塞→就绪。终止：运行→终止。实际 OS 还可能区分挂起、停止和可等待的终止状态。",
          "sections": [
            {
              "number": "01.03.01",
              "title": "就绪与阻塞的区别",
              "body": "就绪任务缺少的是 CPU，可进入就绪队列；阻塞任务缺少的是完成事件，例如等待 I/O，而不是单纯 CPU 时间。阻塞期间事件完成只使任务具备可运行条件，一般先成为就绪，由调度器选择后再运行。若 CPU 当时空闲或优先级规则允许，接下来的调度可能立即选中它。此状态模型是后续 CPU 调度时间线的基础。"
            },
            {
              "number": "01.03.02",
              "title": "fork：创建子进程并区分路径",
              "body": "POSIX fork 成功时在子进程中返回 0，在父进程中返回新子进程的 PID；失败时仅在调用者返回 -1，不创建子进程。成功后两条执行流都从 fork 返回位置继续，但普通私有内存写入相互隔离。Linux 通常以写时复制（Copy-on-write）避免立即复制所有私有内存页；已经明确建立的共享映射仍可共享。继承的文件描述符可能引用同一个打开文件描述（Open file description），所以文件偏移等状态可能共享。两进程随后由调度器安排，不能从 fork 语句次序推断打印先后。"
            },
            {
              "number": "01.03.03",
              "title": "exec：替换程序而非新建 PID",
              "body": "POSIX exec 系列将调用进程当前程序映像替换为另一个程序；通常从新的入口代码开始运行，进程 PID 保持不变。成功的 execve 不返回旧代码；失败返回 -1 并设置 errno。参数数组与环境数组需要正确终止；标有 close-on-exec 的文件描述符在成功 exec 时关闭，其他符合条件的描述符可保留。多线程进程 fork 后，子进程只有调用 fork 的线程；到 exec 前须遵守 POSIX 对异步信号安全操作的限制。普通教材中的 fork→exec 通常假设单线程父进程。"
            },
            {
              "number": "01.03.04",
              "title": "wait：取得子进程退出状态",
              "body": "父进程可用 wait 或 waitpid 等待子进程状态变化；通常 waitpid(pid, &status, 0) 等待指定子进程终止并回收退出状态。正常退出用 WIFEXITED 判断，再用 WEXITSTATUS 取退出码；若因信号结束，应使用相应状态宏。若子进程终止却仍未被等待回收，在典型 Unix 模型会留下僵尸进程（Zombie process）记录，不再运行用户程序；某些明确的信号处理设置可使系统自动回收，具体依接口。waitpid 的 WNOHANG 允许不阻塞检查，返回0表示当前没有可报告的状态变化。"
            },
            {
              "number": "01.03.05",
              "title": "把三条接口连成一次运行",
              "body": "典型单线程父进程启动工具：先 fork 检查结果；父进程在大于0的返回分支继续工作，或稍后 waitpid 取得子进程退出结果；子进程在返回0的分支调用 execve。若 execve 失败，子进程应报告或按既定协议结束，通常使用 _exit 避免重复执行父进程后续逻辑及重复刷新继承的标准库缓冲。父进程不能通过等待直接获得子进程所有内存数据，进程间数据交换另需 IPC。"
            }
          ],
          "examples": [
            {
              "prompt": "初始只有一个单线程进程 P。它调用 fork 成功，子进程随后成功 execve 加载另一个程序。父进程调用 waitpid 等待该子进程。fork 后一共有几个进程？execve 是否再创建第三个进程？正常退出后父进程如何读退出码？",
              "solution": "fork 后有 P 与一个子进程，共两个。execve 仅替换子进程程序映像，不会再新建第三个 PID。成功 waitpid 后，先使用 WIFEXITED(status) 检查正常退出，再以 WEXITSTATUS(status) 读取当前退出码。"
            },
            {
              "prompt": "单线程任务在 \\(t=0\\) 进入就绪，\\(t=2\\) 被调度运行，\\(t=4\\) 发起必须等待的 I/O，\\(t=7\\) I/O 完成，但 \\(t=9\\) 才再次获 CPU。指出各时段状态。",
              "solution": "\\([0,2)\\) 就绪，\\([2,4)\\) 运行，\\([4,7)\\) 阻塞，\\([7,9)\\) 就绪，9时刻再次运行。I/O 完成不是必然直接运行；阻塞段不属于就绪等待。"
            }
          ],
          "example": "初始只有一个单线程进程 P。它调用 fork 成功，子进程随后成功 execve 加载另一个程序。父进程调用 waitpid 等待该子进程。fork 后一共有几个进程？execve 是否再创建第三个进程？正常退出后父进程如何读退出码？",
          "mistake": "fork 的父进程返回值不是0，失败也不会新增子进程；exec 成功不返回旧代码且通常保留 PID。wait 获取子进程状态而不是把子进程内存复制给父进程。阻塞与就绪等待不同，僵尸不是仍在执行的进程。",
          "diagram": "os-model-states"
        }
      ],
      "codingExamples": [
        {
          "title": "编程示例：进程地址空间与子进程退出码",
          "language": "c",
          "intro": "在普通 POSIX 系统中运行单线程 C 程序，通过 fork 和 waitpid 观察子进程修改普通变量并退出后，父进程仍保留自己的变量。可用 gcc -std=c11 -Wall -Wextra process_demo.c -o process_demo 编译，再运行 ./process_demo。",
          "code": "#define _POSIX_C_SOURCE 200809L\n#include <errno.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <sys/wait.h>\n#include <unistd.h>\n\nint main(void) {\n    int value = 10;\n    pid_t pid = fork();\n    if (pid < 0) {\n        perror(\"fork\");\n        return EXIT_FAILURE;\n    }\n    if (pid == 0) {\n        value += 7;   /* 子进程修改自己的普通变量。 */\n        _exit(value); /* 退出码是 17；不刷新继承的 stdio 缓冲。 */\n    }\n\n    int status;\n    pid_t result;\n    do {\n        result = waitpid(pid, &status, 0);\n    } while (result == -1 && errno == EINTR);\n    if (result == -1) {\n        perror(\"waitpid\");\n        return EXIT_FAILURE;\n    }\n\n    /* 正常退出才可读取 WEXITSTATUS。 */\n    if (!WIFEXITED(status)) {\n        fprintf(stderr, \"Child did not exit normally\\n\");\n        return EXIT_FAILURE;\n    }\n    printf(\"Parent value: %d\\n\", value);\n    printf(\"Child exit status: %d\\n\", WEXITSTATUS(status));\n    return EXIT_SUCCESS;\n}",
          "explanation": [
            "fork 成功后两个执行流从同一调用点返回，但返回值不同。子进程得到 0，父进程得到子进程 PID；失败则返回 -1。",
            "value 是普通局部变量，不是共享内存。子进程把自己的 value 改为 17，不会把父进程的 value 改成 17。无需假定真实系统是否通过写时复制实现进程复制。",
            "子进程用 _exit(17) 结束，父进程用 waitpid 等待指定子进程。如果等待被信号中断且 errno 是 EINTR，则重试。父进程先验证正常退出，再取退出码（这里只演示可以表示的小整数 17）。",
            "两行输出都由父进程在成功等待后打印，因此本例输出顺序固定；这不意味着 fork 后父子进程一般按某种固定顺序执行。退出码只能传递有限状态，不能用作任意进程数据传输。"
          ],
          "output": "Parent value: 10\nChild exit status: 17"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-prediction-wiener",
      "chapterTitle": "线性预测与 Wiener 滤波",
      "intro": "将前章随机向量最小均方估计的方法放到时间序列上：从过去预测当前，利用平稳结构求解尤尔–沃克方程和阶数递推，再把目标推广到另一随机信号的维纳滤波。最后区分有限预测残差、创新与真实时序模型。",
      "lessons": [
        {
          "id": "stat-signal-prediction-wiener-linear-prediction",
          "title": "线性预测模型、预测误差与局部条件",
          "english": "Linear prediction",
          "number": "05.01",
          "definition": "已知一段历史观测，希望估计下一时刻的未知信号。**线性预测**（Linear prediction）用过去有限个样本的加权组合估计当前样本。这里以实值或复值、离散时间、具有有限二阶矩的广义平稳（WSS）过程为对象。先减去恒定均值 \\(\\mu\\)，把预测的中心化序列记作 \\(X[n]\\)；原始信号的估计应再加回 \\(\\mu\\)。本章采用直接预测系数 \\(a_j\\)，而非前章的共轭权重向量。",
          "formula": "\\[\\hat X_p[n]=\\sum_{j=1}^p a_j X[n-j]\\]\\[e_p[n]=X[n]-\\hat X_p[n]\\]\\[P_p=E[|e_p[n]|^2]\\]",
          "sections": [
            {
              "number": "05.01.01",
              "title": "下一拍与滤掉当前噪声的不同",
              "body": "预测时只能利用 \\(n-1,n-2,\\ldots,n-p\\)，不能把当前目标 \\(X[n]\\) 当作输入，否则取它本身就会产生无意义的零误差。对实值或复值序列，平方模是统计量的无负误差度量。前章正交原理要求最优残差与所用的过去样本方向正交：\\[E[e_p[n]X^*[n-i]]=0\\]\\[i=1,\\ldots,p.\\] 在前章写作 \\(\\mathbf w^H\\mathbf X\\) 时，直接系数满足 \\(a_i=w_i^*\\)，两种记号含义一致。"
            },
            {
              "number": "05.01.02",
              "title": "局部最优与整段过程的固定模型",
              "body": "若只提供某个时刻的一组有限随机变量与协方差，可以为该目标求一个局部最优预测器；这不足以断言同样关系适用于所有时刻。对于确实 WSS 的过程，固定阶数每个时刻拥有相同的二阶预测问题，因而同一组最优系数及误差方差适用于所有时刻。若该条件下 \\(P_p=0\\)，每个时刻的残差几乎处处为零；离散时间索引可数，于是关系可在全序列同时几乎处处成立。"
            },
            {
              "number": "05.01.03",
              "title": "有限阶残差的知识边界",
              "body": "一阶或有限阶最优残差只需与那几个用于预测的样本正交。即便过程 WSS，也不能仅凭这组方程宣称残差在所有滞后上不相关。假定真实稳定 AR 模型、或使用无限过去的真正线性创新，才能在相应条件下得到白色残差；本章后文分别说明。"
            }
          ],
          "examples": [
            {
              "prompt": "令 \\(U,V,W\\) 为彼此独立、零均值、单位方差的随机符号。构造四拍随机序列 \\(X[0]=U,X[1]=V,X[2]=U,X[3]=W\\)。分别用前两拍预测 \\(X[2]\\) 及 \\(X[3]\\)，求局部最小均方误差。",
              "solution": "预测 \\(X[2]=U\\) 时，直接选 \\(a_1=0,a_2=1\\)，误差为零。预测 \\(X[3]=W\\) 时，过去两拍为 \\(U,V\\)，两者与目标皆不相关，所以最优系数均为零，误差方差为 1。同一组系数不能预测整段。该有限序列不满足对应全序列 WSS 条件：两拍间隔的 \\(E[X[2]X[0]]=1\\)，而 \\(E[X[3]X[1]]=0\\)。"
            }
          ],
          "example": "令 \\(U,V,W\\) 为彼此独立、零均值、单位方差的随机符号。构造四拍随机序列 \\(X[0]=U,X[1]=V,X[2]=U,X[3]=W\\)。分别用前两拍预测 \\(X[2]\\) 及 \\(X[3]\\)，求局部最小均方误差。",
          "mistake": "预测不是任意使用当前输入的回归。局部零误差并不自动形成全时域递推关系；同时不要把有限阶正交的残差当作白噪声。",
          "diagram": "prediction-taps"
        },
        {
          "id": "stat-signal-prediction-wiener-yule-walker",
          "title": "尤尔–沃克方程与托普利茨矩阵",
          "english": "Yule–Walker equations and Toeplitz matrix",
          "number": "05.02",
          "definition": "对中心化 WSS 过程定义 \\(R[k]=E[X[n+k]X^*[n]]\\)。应用上一节的正交条件得到 **尤尔–沃克方程**（Yule–Walker equations），也就是一组具有特殊相关矩阵结构的正规方程。这里直接系数 \\(a_j\\) 对应 \\(\\hat X_p[n]=\\sum_j a_jX[n-j]\\)，不额外取共轭。定义矩阵 \\(\\mathbf T_p\\) 的第 \\(i\\) 行第 \\(j\\) 列为 \\(R[i-j]\\)，右侧 \\(\\mathbf r_p\\) 的第 \\(i\\) 项为 \\(R[i]\\)。",
          "formula": "\\[\\sum_{j=1}^p a_jR[i-j]=R[i]\\]\\[\\mathbf T_p\\mathbf a=\\mathbf r_p\\]\\[P_p=R[0]-\\sum_{j=1}^p a_jR[-j]\\]",
          "sections": [
            {
              "number": "05.02.01",
              "title": "为什么对角线相同",
              "body": "过去第 \\(j\\) 拍和过去第 \\(i\\) 拍的时间差是 \\((n-j)-(n-i)=i-j\\)。因此 \\(E[X[n-j]X^*[n-i]]=R[i-j]\\)；平稳性使矩阵元素只依赖行列号之差。所有同一条对角线的元素相同，这叫 **托普利茨矩阵**（Toeplitz matrix）。复值时 \\(R[-k]=R[k]^*\\)，故矩阵 Hermitian；实值自相关是偶函数，矩阵同时实对称。例如两阶矩阵为 \\[\\begin{bmatrix}R[0]&R[-1]\\\\R[1]&R[0]\\end{bmatrix}.\\] 注意此处行列方向由直接系数及相关定义决定。"
            },
            {
              "number": "05.02.02",
              "title": "从正交条件得到误差公式",
              "body": "残差与每个过去样本正交，也就与最优预测值正交。于是 \\(E[e_p[n]X^*[n]]=P_p\\)，将残差代入等式左侧即得到 \\(R[0]-\\sum_j a_jR[-j]\\)，这是非负实数。在复值计算中若出现明显负值或虚部，应检查共轭方向、相关估计及数值误差。"
            },
            {
              "number": "05.02.03",
              "title": "预测方程与真实 AR 模型的关系",
              "body": "只从 WSS 和有限阶最优性出发，可得到这组方程，不需要先假设信号为 AR。若观测协方差正定，普通线性求解即可；秩亏时可按前章的伪逆方法处理。只有另加真实稳定因果 AR 模型及白色驱动的创新条件，预测系数才直接等于真实 AR 参数，误差方差才是驱动白噪声方差。"
            }
          ],
          "examples": [
            {
              "prompt": "某实值中心化 WSS 过程满足 \\(R[0]=10,R[1]=4,R[2]=1\\)。求二阶线性预测系数及最小误差。可由一个合法非负谱产生这些相关值，例如 \\(10+8\\cos\\Omega+2\\cos(2\\Omega)\\)。",
              "solution": "\\[\\begin{bmatrix}10&4\\\\4&10\\end{bmatrix}\\begin{bmatrix}a_1\\\\a_2\\end{bmatrix}\\]\\[=\\begin{bmatrix}4\\\\1\\end{bmatrix}.\\] 解两式得 \\(a_1=3/7,a_2=-1/14\\)。代入误差式：\\[P_2=10-4(3/7)+1/14\\]\\[=117/14.\\] 因为尚未给出更高延迟相关或模型假设，不能由此宣布预测误差白化。"
            }
          ],
          "example": "某实值中心化 WSS 过程满足 \\(R[0]=10,R[1]=4,R[2]=1\\)。求二阶线性预测系数及最小误差。可由一个合法非负谱产生这些相关值，例如 \\(10+8\\cos\\Omega+2\\cos(2\\Omega)\\)。",
          "mistake": "托普利茨不是所有协方差矩阵的一般性质；它来自 WSS 的规则等间隔抽样。尤尔–沃克方程既可用于有限预测，也可在额外 AR 模型假设下用于参数估计。",
          "diagram": "prediction-toeplitz"
        },
        {
          "id": "stat-signal-prediction-wiener-levinson-durbin",
          "title": "莱文森–德宾递推与反射系数",
          "english": "Levinson–Durbin recursion",
          "number": "05.03",
          "definition": "对正定 Hermitian 托普利茨相关矩阵，若直接逐阶解新的线性方程会重复大量运算。**莱文森–德宾递推**（Levinson–Durbin recursion）从零阶开始，复用前一阶系数与剩余误差，构造更高阶预测。用 \\(a_j^{(m)}\\) 表示第 \\(m\\) 阶直接预测系数，\\(P_m\\) 为其误差方差。反射系数的正负号与本章使用的直接预测系数一致。",
          "formula": "\\[P_0=R[0]\\]\\[B_m=R[m]-\\sum_{j=1}^{m-1}a_j^{(m-1)}R[m-j]\\]\\[\\kappa_m=B_m/P_{m-1}\\]\\[a_m^{(m)}=\\kappa_m\\]\\[a_j^{(m)}=a_j^{(m-1)}\\]\\[-\\kappa_m(a_{m-j}^{(m-1)})^*\\]\\[P_m=(1-|\\kappa_m|^2)P_{m-1}\\]",
          "sections": [
            {
              "number": "05.03.01",
              "title": "新加入的一拍有多少新信息",
              "body": "把原第 \\(m-1\\) 阶预测器的误差向前后两个方向构造；新增较早样本相对原预测空间的正交剩余是一个反向预测误差。前向残差和这个反向残差的互相关就是反射系数分子 \\(B_m\\)，反向残差方差为 \\(P_{m-1}\\)。将前向残差投影到新的正交方向后，误差方差减少 \\(|\\kappa_m|^2P_{m-1}\\)。这便解释了递推分母、系数修正和误差减少项，而不是把新系数附加到旧系数后原样不动。"
            },
            {
              "number": "05.03.02",
              "title": "复共轭、下标与计算顺序",
              "body": "**反射系数**（Reflection coefficient）\\(\\kappa_m\\) 是阶数 \\(m\\) 时加入新方向的系数。更新旧系数时取逆序共轭 \\((a_{m-j}^{(m-1)})^*\\)，只对 \\(1\\le j<m\\) 生效。特别要用上一阶完整系数的副本同时更新，不能在数组内先改前项再用已改的新值计算后项。实值时共轭可省略。若改用 \\(A(z)=1+\\sum b_jz^{-j}\\) 作为预测误差滤波器，则 \\(b_j=-a_j\\)，反射系数的教材符号可能相反。"
            },
            {
              "number": "05.03.03",
              "title": "稳定的前提与停止规则",
              "body": "含目标样本与 \\(m\\) 个过去样本的增广相关矩阵 \\(\\mathbf T_{m+1}\\) 严格正定时，\\(P_{m-1}>0\\)、\\(|\\kappa_m|<1\\)，误差非增且仍为正；递推复杂度约为 \\(O(p^2)\\)。若仅过去样本矩阵 \\(\\mathbf T_m\\) 正定而增广矩阵半正定，则允许 \\(|\\kappa_m|=1\\)、\\(P_m=0\\)。例如零均值单位方差的随机常量过程 \\(X[n]=U\\)，有 \\(R[k]=1\\)：在 \\(m=1\\) 时，\\(P_0=1\\)、\\(\\kappa_1=1\\)、\\(P_1=0\\)，下一阶必须停止，不能继续除以零；可按秩亏处理。若相关矩阵理论上半正定但估计得到负方差或 \\(|\\kappa_m|>1\\)，应先检查矩阵正定性和估计方式，不盲目截断反射系数后宣布准确求解。"
            }
          ],
          "examples": [
            {
              "prompt": "设实值 WSS 自相关 \\(R[0]=4,R[1]=1,R[2]=1\\)，从零阶用递推求一阶及二阶系数和误差方差。可选合法谱 \\(4+2\\cos\\Omega+2\\cos(2\\Omega)\\)。",
              "solution": "\\(P_0=4\\)。第一阶 \\(\\kappa_1=1/4,a_1^{(1)}=1/4\\)，\\(P_1=4(1-1/16)=15/4\\)。第二阶分子 \\(1-(1/4)\\cdot1=3/4\\)，故 \\(\\kappa_2=(3/4)/(15/4)=1/5\\)。更新 \\(a_1^{(2)}=1/4-(1/5)(1/4)=1/5\\)，\\(a_2^{(2)}=1/5\\)，得 \\(P_2=(15/4)(1-1/25)=18/5\\)。代入两阶矩阵 \\(\\mathbf T_2\\mathbf a\\) 也得到右侧 \\((1,1)^T\\)。"
            }
          ],
          "example": "设实值 WSS 自相关 \\(R[0]=4,R[1]=1,R[2]=1\\)，从零阶用递推求一阶及二阶系数和误差方差。可选合法谱 \\(4+2\\cos\\Omega+2\\cos(2\\Omega)\\)。",
          "mistake": "反射系数不是所有阶数最终的普通预测系数；每升一阶，前面的系数也可能变化。正定性和旧系数复制是递推可靠性的关键。",
          "diagram": ""
        },
        {
          "id": "stat-signal-prediction-wiener-wiener-filter",
          "title": "维纳滤波、频域形式与因果约束",
          "english": "Wiener filtering",
          "number": "05.04",
          "definition": "**维纳滤波**（Wiener filtering）是在给定二阶统计条件下，用线性时不变滤波器从观测随机信号 \\(X[n]\\) 估计目标 \\(D[n]\\)，使误差 \\(e[n]=D[n]-\\hat D[n]\\) 的均方值最小。本节使用联合 WSS 的中心化离散时间信号，若有非零均值先减去均值，结果再加回目标均值。约定 \\(R_{DX}[k]=E[D[n+k]X^*[n]]\\)，互谱按这个定义做 DTFT。",
          "formula": "\\[\\hat D[n]=\\sum_m h[m]X[n-m]\\]\\[\\sum_m h[m]R_X[k-m]=R_{DX}[k]\\]\\[H_{\\mathrm{nc}}(e^{j\\Omega})=\\frac{S_{DX}(\\Omega)}{S_X(\\Omega)}\\]",
          "sections": [
            {
              "number": "05.04.01",
              "title": "维纳–霍普方程的索引范围",
              "body": "对每个允许使用的观测延迟 \\(k\\)，要求 \\(E[e[n]X^*[n-k]]=0\\)。代入估计式便得到上方的 **维纳–霍普方程**（Wiener–Hopf equations）。非因果估计允许 \\(m\\in\\mathbb Z\\)，所以方程对所有整数延迟成立；因果估计只能用当前及过去，即 \\(m\\ge0\\)，只要求 \\(k\\ge0\\) 时成立。若为严格一步预测，则 \\(m,k\\ge1\\)。三种约束问题一般有不同最优误差。"
            },
            {
              "number": "05.04.02",
              "title": "频域直接求解适用于非因果约束",
              "body": "非因果方程对所有延迟成立，DTFT 后有 \\(HS_X=S_{DX}\\)。在普通密度存在且 \\(S_X>0\\) 的频率处，得到上述频域比值；若 \\(S_X=0\\)，该处无用于估计的观测功率，比例不能直接定义，谱矩阵半正定也要求互谱在那里为零。公式描述均方意义下可实现的最优双边线性估计（适当的加权平方可积条件下），不保证其冲激响应绝对可和或因果。因果最优解一般不能简单截去非因果冲激响应的负时延项。"
            },
            {
              "number": "05.04.03",
              "title": "因果解为何需要白化和投影",
              "body": "在可作稳定、因果且可逆的谱分解 \\(S_X=|G|^2\\) 时，一种典型解法是先以 \\(1/G\\) 白化观测使观测方向互相正交，再从这组白噪声样本中保留当前和过去的方向。其频域写作 \\[H_c=\\frac{1}{G}\\left[\\frac{S_{DX}}{G^*}\\right]_+,\\] 其中 \\([\\cdot]_+\\) 指在反变换后只保留非负时延，再作 DTFT。这里频响共轭与频率方向须沿用上文；它来自白化坐标，不是在原频响比值上直接做截断。当谱因子或可逆条件不满足时，应回到允许方向的正规方程或更一般的投影问题求解。"
            }
          ],
          "examples": [
            {
              "prompt": "零均值白噪声 \\(X[n]\\) 方差为 2，要求估计 \\(D[n]=X[n+1]\\)。比较非因果与因果维纳估计的 MSE，说明能否实际实时预测。",
              "solution": "\\(R_{DX}[k]=2\\delta[k+1]\\)，所以 \\(S_{DX}=2e^{j\\Omega}\\)，\\(S_X=2\\)。非因果解 \\(H_{\\mathrm{nc}}=e^{j\\Omega}\\)，即 \\(h[-1]=1\\)，直接读取下一拍，MSE 为零。因果时只能用 \\(m\\ge0\\)；白噪声的下一拍与这些方向都不相关，最佳各系数为零，因此 \\(P_c=E[|D[n]|^2]=2\\)。非因果的零误差不是实时预测能力。 "
            }
          ],
          "example": "零均值白噪声 \\(X[n]\\) 方差为 2，要求估计 \\(D[n]=X[n+1]\\)。比较非因果与因果维纳估计的 MSE，说明能否实际实时预测。",
          "mistake": "频域比值通常是非因果最优解，不自动给实时可实现的因果滤波器；互谱次序和共轭方向、输入输出增益、谱零点都不可忽略。",
          "diagram": "prediction-wiener-time"
        },
        {
          "id": "stat-signal-prediction-wiener-innovation-model",
          "title": "创新过程、沃尔德表示与自回归/滑动平均模型",
          "english": "Innovation process, Wold decomposition and AR/MA models",
          "number": "05.05",
          "definition": "对于零均值离散 WSS 过程，把当前样本正交投影到全部过去样本的闭线性张成空间，其残差称为 **创新**（Innovation）。这些新信息对所有过去线性观测正交。只要二阶过程平稳且预测使用相同的过去空间规则，不同时刻的创新互不相关、方差恒定；这里的“白色”描述二阶统计，不强制高斯或独立。",
          "formula": "\\[\\varepsilon[n]=X[n]-\\hat X_{\\infty}[n]\\]\\[X[n]=X_d[n]+\\sum_{j=0}^{\\infty}\\psi_j\\varepsilon[n-j]\\]\\[\\psi_0=1,\\qquad\\sum_j|\\psi_j|^2<\\infty\\]",
          "sections": [
            {
              "number": "05.05.01",
              "title": "沃尔德表示与确定性部分",
              "body": "**沃尔德分解**（Wold decomposition）指出，二阶平稳中心化过程可分为一个线性确定性部分 \\(X_d\\) 与一个由创新通过因果平方可和响应形成的纯非确定性部分；二者正交。上式是均方意义中的展开，若创新方差非零，归一取 \\(\\psi_0=1\\)。没有确定性部分时可只写无限滑动平均形式。随机相位的单频正弦即使 WSS，也可以从足够的过去线性样本完全预测，创新为零；因此 WSS 不等价于存在非退化的白噪声驱动且无确定性部分。"
            },
            {
              "number": "05.05.02",
              "title": "有限 AR、MA 与 ARMA 的符号和条件",
              "body": "**自回归模型**（Autoregressive model, AR）用有限过去信号加白色驱动描述当前样本，本章写为 \\[X[n]=\\sum_{j=1}^p a_jX[n-j]+W[n]\\]\\[A(z)=1-\\sum_{j=1}^p a_jz^{-j}.\\] 对有限阶 AR，若 \\(1/A(z)\\) 为因果 BIBO 稳定有理滤波器（约去公因子之后极点在单位圆内），白色驱动产生因果 WSS 输出。**滑动平均模型**（Moving-average model, MA）写为 \\(X[n]=\\sum_{j=0}^q b_jW[n-j]\\)，取有限响应、\\(b_0=1\\)，白色驱动下总可形成 WSS 输出，但其逆系统是否因果稳定取决于零点。结合两者得到 ARMA 模型。因果稳定与 MA 可逆不是同一个性质；仅凭 WSS 不能断言模型采用过去驱动而非未来驱动。"
            },
            {
              "number": "05.05.03",
              "title": "有限预测模型不是自动识别真实阶数",
              "body": "若真实模型为稳定因果 AR，且驱动白噪声与全部过去观测正交，则有限阶 AR 系数就是相应最优线性预测系数，残差为创新。对一般 WSS 数据，用有限 \\(p\\) 的尤尔–沃克方程构造的是一个预测器或本阶 AR 近似，不保证真实数据就由该模型生成。对纯非确定性过程的 Wold 表示也可能需要无限长响应，而非某个固定有限 AR 或 MA。"
            }
          ],
          "examples": [
            {
              "prompt": "令真实模型为 \\(X[n]=(1/2)X[n-1]+W[n]\\)，其中 \\(W\\) 为零均值方差 3 的白噪声，从无穷过去经稳定因果递推产生 \\(X\\)。求方差、一拍相关、最佳一步预测及其误差谱。",
              "solution": "因稳定递推的过去样本只含过去驱动，当前白噪声与过去样本正交。\\(R[0]=(1/4)R[0]+3\\)，故 \\(R[0]=4\\)；\\(R[1]=(1/2)R[0]=2\\)。一阶预测系数 \\(a_1=R[1]/R[0]=1/2\\)，误差为 \\(W[n]\\)，其谱恒为 3。原过程谱由 \\(H=1/(1-(1/2)e^{-j\\Omega})\\) 得到 \\[S_X(\\Omega)=\\frac{3}{5/4-\\cos\\Omega}.\\] 对同样的前两阶相关值拟合一阶预测器，如果不另给真实模型，不能断言误差谱也恒为 3。"
            }
          ],
          "example": "令真实模型为 \\(X[n]=(1/2)X[n-1]+W[n]\\)，其中 \\(W\\) 为零均值方差 3 的白噪声，从无穷过去经稳定因果递推产生 \\(X\\)。求方差、一拍相关、最佳一步预测及其误差谱。",
          "mistake": "Wold 是关于线性创新的表示，不表示所有随机过程都有有限 ARMA 模型，更不保证白色创新独立。AR 系数符号先与预测误差多项式统一，讨论 MA 可逆必须指定因果稳定逆。",
          "diagram": ""
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "programming-abstraction",
      "chapterTitle": "程序抽象与语言范式",
      "intro": "程序不仅要能正确执行，还应该在接口、实现与资源生命周期之间保持清晰边界。本章从数据的行为约定出发，理解对象化与函数式表达，并用两个小程序来检验契约、数据变换和明确的资源释放。",
      "lessons": [
        {
          "id": "programming-abstraction-adt",
          "title": "抽象数据类型与接口",
          "english": "Abstract data types and interfaces",
          "number": "02.01",
          "definition": "**抽象数据类型**（Abstract data type, ADT）用可观察的值、合法操作和操作行为来描述一类数据，而不指定内部存储结构。**接口**（Interface）约定使用者如何调用这些操作、传入什么参数以及如何理解结果或错误。实现可以调整，只要仍满足同一个接口契约。",
          "formula": "以栈（Stack）为例，栈内序列为 \\(S=(s_1,\\ldots,s_n)\\)，末端是栈顶。push(x) 后 \\(S\\) 变为 \\((s_1,\\ldots,s_n,x)\\)；在满足非空前提时，pop() 返回栈顶 \\(x\\)，并恢复原栈 \\(S\\)。空栈 pop 的行为须由接口明确，例如抛出 IndexError。",
          "sections": [
            {
              "number": "02.01.01",
              "title": "什么叫表示与行为分离",
              "body": "抽象栈的核心行为是后进先出（Last In, First Out, LIFO）：后压入的元素先被取出。内部可由动态数组、链式结构或其他容器实现，使用者只依赖 push、pop、判空等必要操作。接口还包含操作前置条件、后置条件和有效表示约束；例如不能通过对空栈取顶来获得有效元素。"
            },
            {
              "number": "02.01.02",
              "title": "接口的约定比名字更重要",
              "body": "两个对象即便都提供 pop，也未必实现相同接口：队列可能先进先出。契约应说明返回类型或语义、异常及是否修改状态。若应用仅使用栈的约定，更换实现可以不改变调用逻辑；但具体性能、容量限制和线程安全性可能不同，若这些属于使用条件，也必须写入契约。"
            },
            {
              "number": "02.01.03",
              "title": "用小范围测试检查契约",
              "body": "对于空栈、单项、多个元素与非法操作分别测试；应验证实际返回值、栈内状态和错误行为，而不仅是方法存在。内部表示可演进，测试以对外行为为主。例如向空栈压入 A、B 后，应先返回 B，再返回 A，随后判空为真。Python 的抽象基类（Abstract Base Class, ABC）或类型协议（Protocol）可表达接口；对象也可通过符合约定的方法支持该接口，不要求所有实现继承同一基类。"
            }
          ],
          "examples": [
            {
              "prompt": "某对象有 push 和 pop 两个方法。依次压入 A、B 后，先返回 A，再返回 B。它是否符合约定后进先出的栈接口？若包装另一种内部结构但仍返回 B、A，又如何？",
              "solution": "先返回 A 的对象不符合栈的 LIFO 契约；它更像队列。同一方法名并不足以证明接口一致。内部结构改变而可观察结果仍依次为 B、A，且其余契约不变，则可作为该栈接口的另一实现。"
            }
          ],
          "example": "某对象有 push 和 pop 两个方法。依次压入 A、B 后，先返回 A，再返回 B。它是否符合约定后进先出的栈接口？若包装另一种内部结构但仍返回 B、A，又如何？",
          "mistake": "ADT 不等于某一种容器实现，也不等于一个类声明。接口名相同不表示行为相同；不能只检查方法存在就断言满足契约。",
          "diagram": "program-abstraction-stack"
        },
        {
          "id": "programming-abstraction-oop",
          "title": "封装、继承与多态",
          "english": "Encapsulation, inheritance and polymorphism",
          "number": "02.02",
          "definition": "**封装**（Encapsulation）将对象状态和操作组织在一起，并通过受控接口维护内部约束。**继承**（Inheritance）使派生类继承或扩展已有类的属性与方法。**多态**（Polymorphism）则使同一调用逻辑可以处理满足同一行为约定的不同对象，在运行时根据对象提供的实现执行相应操作。",
          "formula": "使用同一抽象接口的调用函数可写成 \\(F(x)=x.\\mathrm{operation}()\\)。实际方法由对象行为决定；这不意味着所有对象具有相同内部实现或性能。",
          "sections": [
            {
              "number": "02.02.01",
              "title": "用封装维护状态约束",
              "body": "假设传感器对象记录量程。通过构造和设置方法验证范围，可防止用户直接写入非法状态。Python 的前导下划线惯例表示非公开实现细节；在类定义中，以至少两个下划线开头、且末尾至多一个下划线的私有标识符（例如 __value），通常会触发名称改写（Name mangling）；__init__ 两端均有双下划线，不满足这一规则。名称改写，主要防止派生类意外命名冲突，并非硬件权限或绝对隐私保护。封装的关键是约定调用入口并维护约束。"
            },
            {
              "number": "02.02.02",
              "title": "继承从关系和行为出发",
              "body": "继承可复用基类行为，并允许派生类覆盖（Override）方法。采用“是一种”关系时，派生类应仍符合使用者依赖的行为约定，例如不能以同一方法名偷偷改变返回语义。若对象只是持有并使用另一对象（“具有”关系），组合（Composition）往往更自然，也避免把内部依赖写成不恰当的类型关系。"
            },
            {
              "number": "02.02.03",
              "title": "多态不必依赖共同父类",
              "body": "Python 常根据对象实际支持的操作使用它（Duck typing）：只要两个对象均符合约定的 push、pop 等行为，调用代码就能同时处理它们，即使没有共同的显式用户定义基类。多态关注统一调用方式与不同实现，继承关注类之间的结构复用关系。可以通过抽象接口与测试使行为约定清楚，而不是仅从类型名做判断。章末两个栈实现将演示这一点。"
            }
          ],
          "examples": [
            {
              "prompt": "两个不相关类均提供 area()，且都返回几何面积。函数 total_area(objects) 依次调用各对象的 area() 并求和。这体现了哪种性质？如果其中一个 area() 改为返回周长，调用还能否正确？",
              "solution": "在共享面积行为契约时，同一调用适用于不同对象，是多态；两类不需要通过继承产生关系。返回周长即破坏契约，即便方法名仍相同，求和结果也不再代表总面积。"
            }
          ],
          "example": "两个不相关类均提供 area()，且都返回几何面积。函数 total_area(objects) 依次调用各对象的 area() 并求和。这体现了哪种性质？如果其中一个 area() 改为返回周长，调用还能否正确？",
          "mistake": "继承既不自动保证正确多态，也不是多态必要条件。封装和命名约定不能被理解为阻止任何人访问属性的安全机制。",
          "diagram": ""
        },
        {
          "id": "programming-abstraction-functional",
          "title": "不可变数据与高阶函数",
          "english": "Immutable data and higher-order functions",
          "number": "02.03",
          "definition": "**不可变数据**（Immutable data）表示对象创建后其自身的值或组成引用不能原地改变；如 Python 的整数、字符串和元组。**高阶函数**（Higher-order function）接收函数作为参数或返回函数。**纯函数**（Pure function）在相同输入下有相同输出且没有可观察副作用，但高阶函数不一定是纯函数。",
          "formula": "给定序列 \\(X=(x_1,\\ldots,x_n)\\) 与变换函数 \\(f\\)，映射得到 \\[Y=(f(x_1),\\ldots,f(x_n))\\]筛选则保留满足谓词 \\(p(x)\\) 的项并维持迭代顺序；是否有副作用取决于实际数据与函数实现。",
          "sections": [
            {
              "number": "02.03.01",
              "title": "从共享引用理解修改与重新绑定",
              "body": "Python 名称绑定到对象，两个名称可引用同一对象，称为别名（Aliasing）。例如 a=[1]，b=a，b.append(2) 修改双方指向的列表，因此 a 也观察到变化；若随后 b=[3]，只是 b 重新绑定，不改变 a 原来的列表。元组的元素引用不可被重新赋值，但若其元素本身为可变列表，列表内部仍可变；浅拷贝也可能共享内层对象。更完整的引用模型见程序设计基础章节。"
            },
            {
              "number": "02.03.02",
              "title": "变换、筛选与惰性迭代",
              "body": "map(f, xs) 将 f 应用于迭代中的元素，filter(p, xs) 保留谓词为真的元素；在 Python 3 中两者返回迭代器（Iterator），消费时才逐项计算。可以用 tuple 或 list 物化结果，一次迭代器消费完后通常不能直接再从头读取。创建独立结果不等于函数一定纯粹：如果回调记录日志、修改输入对象或读取可变外部状态，仍可能有副作用。"
            },
            {
              "number": "02.03.03",
              "title": "可变默认参数与局部构造",
              "body": "Python 的默认参数表达式在函数定义执行时计算一次，而不是每次调用时重新计算。若 def collect(x, items=[]) 中直接 append，多个省略 items 的调用将共享同一个默认列表。如果需要每次默认一个新列表，可用 items=None，再在函数体内检查并创建；若 None 本身是合法输入，可采用单独的哨兵对象。对调用者主动传入的可变对象，应说明是原地修改还是返回独立结果。"
            }
          ],
          "examples": [
            {
              "prompt": "对序列 \\(X=(1,2,3,4)\\) 先筛选偶数，再把保留的数平方。求结果。若使用 tuple(map(f, filter(p, X)))，当 f 与 p 均为无副作用的算术函数时，X 是否被修改？",
              "solution": "筛选得 \\((2,4)\\)，平方得 \\((4,16)\\)。原 X 是整数元组，算术回调不修改它；tuple 将惰性迭代器消费并物化为新结果。"
            }
          ],
          "example": "对序列 \\(X=(1,2,3,4)\\) 先筛选偶数，再把保留的数平方。求结果。若使用 tuple(map(f, filter(p, X)))，当 f 与 p 均为无副作用的算术函数时，X 是否被修改？",
          "mistake": "不可变容器不保证其中引用的所有对象都不可变；高阶函数不一定纯。默认参数不是每次调用都重新构造，不要用可变默认列表表示每次独立输入。",
          "diagram": ""
        },
        {
          "id": "programming-abstraction-memory",
          "title": "对象生命周期与资源管理",
          "english": "Object lifetimes and resource management",
          "number": "02.04",
          "definition": "**对象生命周期**（Object lifetime）描述对象从创建、可访问到不再可访问的过程。**垃圾回收**（Garbage collection, GC）是一类自动管理不可达对象内存的方法。文件、网络连接、锁等还具有外部资源生命周期；即使语言自动管理对象内存，程序仍应明确谁负责释放外部资源。",
          "formula": "如果资源由当前操作负责创建并独占，则应把释放安排在成功获取后的所有正常和异常退出路径上。Python 中 with 使用**上下文管理器**（Context manager）的进入与退出协议表达这一约定。",
          "sections": [
            {
              "number": "02.04.01",
              "title": "名称消失不等于对象立刻销毁",
              "body": "del x 删除名称 x 的绑定；若另一个名称 y 仍引用该对象，对象仍可能被访问。Python 的语言语义不保证不可达对象立即回收。CPython 当前通常采用引用计数配合循环垃圾检测（实现细节），但循环引用、调试环境或其他实现会改变回收时机；不能把资源关闭建立在对象立即析构的假设上。"
            },
            {
              "number": "02.04.02",
              "title": "外部资源与明确的所有权",
              "body": "调用者传入已打开文件时，通常由调用者继续负责关闭；函数若自己打开某资源，则应在规定边界关闭，除非明确转移所有权。关闭文件释放的系统资源与 Python 对象内存回收是两件不同的事。例如一个已关闭文件对象仍然可能被引用，但底层文件已不可继续按原方式读取或写入。"
            },
            {
              "number": "02.04.03",
              "title": "上下文管理器和异常路径",
              "body": "with EXPRESSION as resource 进入上下文，执行 __enter__ 获取或准备资源，再执行代码块；若进入成功，无论代码块正常结束还是抛出普通异常（以及 return、break 等退出），都会按语言规则调用 __exit__（退出时的异常信息可传入）。某些管理器可以抑制异常；文件上下文通常负责关闭文件。若进入本身失败、程序被强制终止或硬件故障，不应声称清理必然发生。可用 try/finally 表达相同的显式清理意图。"
            }
          ],
          "examples": [
            {
              "prompt": "函数 f 接受调用者已经打开的文件对象，读取一行后返回。函数 g 自己通过 with open(...) 打开文件，读取时发生异常。如果接口没有特别转移所有权，谁负责关闭两者资源？",
              "solution": "f 使用借入的文件对象，调用者仍负责关闭，除非接口明确规定其他做法。g 自己获取文件并由上下文管理器管理；进入成功且发生普通异常时，退出协议仍会关闭文件。垃圾回收不应替代这些所有权约定。"
            }
          ],
          "example": "函数 f 接受调用者已经打开的文件对象，读取一行后返回。函数 g 自己通过 with open(...) 打开文件，读取时发生异常。如果接口没有特别转移所有权，谁负责关闭两者资源？",
          "mistake": "del 名称不保证文件关闭或对象立即回收；CPython 的引用计数不等于所有 Python 实现的语言保证。上下文管理器的资源清理约束依赖正确实现和正常语言退出语义。",
          "diagram": "program-abstraction-resource"
        }
      ],
      "codingExamples": [
        {
          "title": "编程示例：同一栈接口的两个实现",
          "language": "python",
          "intro": "两个独立的类分别以 list 与 deque 为内部容器，但遵守相同的 LIFO 操作约定。调用函数无需知道内部容器类型。",
          "code": "from collections import deque\n\n\nclass ListStack:\n    def __init__(self):\n        self._data = []\n\n    def push(self, x):\n        self._data.append(x)\n\n    def pop(self):\n        return self._data.pop()\n\n\nclass DequeStack:\n    def __init__(self):\n        self._data = deque()\n\n    def push(self, x):\n        self._data.append(x)\n\n    def pop(self):\n        return self._data.pop()\n\n\ndef check_stack(stack):\n    # 调用者只使用栈接口，不关心内部容器。\n    stack.push(\"A\")\n    stack.push(\"B\")\n    return stack.pop(), stack.pop()\n\n\nprint(check_stack(ListStack()))\nprint(check_stack(DequeStack()))\n",
          "explanation": [
            "两个栈在初始化时分别建立自己的容器；下划线名称提示内部细节。",
            "push 与 pop 使用容器实现细节，但 check_stack 只依赖抽象操作，因此同一函数适用于两个对象，体现多态。未定义共同用户基类并不妨碍一致行为。",
            "两者在连续取出时均先得 B 再得 A；两者空栈 pop() 都会抛出 IndexError。演示只实现 push、pop 这两个操作及空栈异常，未实现完整栈接口中的判空等功能；容量、性能或并发保证需另行约定。"
          ],
          "output": "('B', 'A')\n('B', 'A')\n"
        },
        {
          "title": "编程示例：独立默认参数、函数变换与资源退出",
          "language": "python",
          "intro": "用内存中的文本流模拟输入资源，不读取任何真实文件。先检查默认列表独立，再执行筛选、映射和不可变结果构造，并检查上下文退出时是否关闭流。",
          "code": "from io import StringIO\n\n\ndef collect(value, items=None):\n    # 每次省略 items 都创建新列表。\n    if items is None:\n        items = []\n    items.append(value)\n    return items\n\n\ndef even_squares(source):\n    # 读取借来的流，但不替调用者关闭。\n    values = map(int, source.read().split())\n    evens = filter(lambda x: x % 2 == 0, values)\n    return tuple(map(lambda x: x * x, evens))\n\n\nprint(collect(1), collect(2))\nwith StringIO(\"1 2 3 4\") as source:\n    result = even_squares(source)\n    print(result)\n    print(\"Inside closed:\", source.closed)\n\nprint(\"Outside closed:\", source.closed)\n",
          "explanation": [
            "collect 用 None 作默认标记，函数每次省略参数时新建列表；若明确传入列表，本例会修改调用者的列表，属于契约的一部分。",
            "even_squares 中 map、filter 延迟计算，tuple 消费迭代器并物化整数元组，得到 (4,16)。读取 source 本身推进流位置，所以整个 even_squares 并非纯函数；变换和筛选的算术回调没有副作用。",
            "even_squares 接受借来的流，不替调用者关闭。with 创建并管理 StringIO，上下文内可以访问，正常退出后 source 名称仍绑定到已关闭流对象。真实文件也可按需要由上下文管理器管理。"
          ],
          "output": "[1] [2]\n(4, 16)\nInside closed: False\nOutside closed: True\n"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-adaptive-kalman",
      "chapterTitle": "自适应滤波与状态估计",
      "intro": "上一章用已知二阶统计量求维纳解。现在让放大器的增益缓慢漂移，每来一对输入、输出就要重新校准。先看怎样在线学习系数，再把问题转到运动传感器上，追问只量位置为何也能修正速度。全章采用实值列向量，\\(u^T\\) 表示列向量 \\(u\\) 的转置，数值例中未注明单位的量均已无量纲化。",
      "lessons": [
        {
          "id": "stat-signal-adaptive-kalman-lms",
          "title": "LMS/NLMS 自适应滤波、步长及收敛",
          "english": "Least mean squares and normalized LMS",
          "number": "06.01",
          "definition": "校准时把已知激励送入未知电路。用第 \\(n\\) 拍的 \\(M\\) 维输入 \\(u_n\\) 和更新前的权重 \\(w_{n-1}\\) 估计实测输出 \\(d_n\\)。**最小均方算法**（least mean squares，LMS）沿单个样本损失的负梯度调整权重。令 \\(y_n\\) 为预测输出，\\(e_n\\) 为先验误差，固定步长 \\(\\mu>0\\) 控制每次修正的幅度。",
          "formula": "\\[y_n=w_{n-1}^T u_n\\]\\[e_n=d_n-y_n\\]\\[w_n=w_{n-1}+\\mu u_n e_n\\]",
          "sections": [
            {
              "number": "06.01.01",
              "title": "从维纳方程到一次乘加更新",
              "body": "令 \\(R_u=E[u_nu_n^T]\\)、\\(p=E[u_nd_n]\\) 恒定。对于试探权重 \\(w\\)，取损失期望 \\[J(w)=\\tfrac12 E[(d_n-w^Tu_n)^2].\\] 展开二次式得 \\(\\nabla J=R_u w-p\\)。当 \\(R_u\\) 正定时，唯一驻点 \\(w_*\\) 满足维纳方程 \\(R_u w_*=p\\)。把期望换成本拍样本，在旧权重处求导就得到 \\(-u_ne_n\\)。损失前的二分之一消掉了求导的因子二，比较不同书中的步长时要先统一约定。每拍只需内积和向量加权，运算量随 \\(M\\) 线性增加。"
            },
            {
              "number": "06.01.02",
              "title": "平均收敛与均方稳定的差距",
              "body": "设当前样本对独立于过去，且二阶矩固定。记 \\(b_n=E[w_n-w_*]\\)，代入更新并利用维纳方程得到 \\[b_n=(I-\\mu R_u)b_{n-1}.\\] 其中 \\(I\\) 为单位阵。特征值 \\(r_i\\) 对应的方向每步乘 \\(1-\\mu r_i\\)。正定时要让所有方向的平均偏差衰减，需 \\(0<\\mu<2/\\max_i r_i\\)。小特征值方向可能很慢，零特征值方向没有激励。抽头重叠时独立性常只是近似。均方分析还涉及四阶矩，固定步长下观测噪声会在最优点附近不断激起抖动。"
            },
            {
              "number": "06.01.03",
              "title": "用本拍能量限制修正",
              "body": "**归一化最小均方算法**（normalized LMS，NLMS）将步长换为 \\(\\beta/(\\epsilon+q_n)\\)，其中 \\(q_n=u_n^Tu_n\\)，\\(\\beta\\) 无量纲，\\(\\epsilon>0\\) 与输入能量同量纲。把新权重代回同一条数据，后验误差为 \\[e_n^+=d_n-w_n^Tu_n\\]\\[=\\left(1-\\frac{\\beta q_n}{\\epsilon+q_n}\\right)e_n.\\] 当 \\(q_n>0\\) 且 \\(0<\\beta<2\\)，括号的绝对值小于一。若 \\(\\epsilon=0\\) 且输入非零，取 \\(\\beta=1\\) 恰将权重正交投影到本条数据的拟合超平面。实际保留正数可防止弱激励时放大噪声，零输入时权重不变。"
            }
          ],
          "examples": [
            {
              "prompt": "标量校准从 \\(w_0=1\\) 开始，\\(u_1=4\\)、\\(d_1=6\\)。比较 \\(\\mu=1/4\\) 的 LMS 与 \\(\\beta=1\\)、\\(\\epsilon=4\\) 的 NLMS。",
              "solution": "预测为 \\(4\\)，误差为 \\(2\\)。LMS 加上 \\(4\\times2/4=2\\)，新权重为 \\(3\\)，回代误差为 \\(-6\\)。NLMS 加上 \\(8/(4+16)=0.4\\)，新权重为 \\(1.4\\)，回代误差为 \\(0.4\\)。同一拍的过冲来自步长与输入能量的乘积。"
            },
            {
              "prompt": "令独立同分布输入等概率取 \\(0,2\\)，无噪声目标 \\(d_n=3u_n\\)。步长 \\(3/4\\) 能否让非零初始偏差的均方衰减？",
              "solution": "偏差每拍乘 \\(1-3u_n^2/4\\)，等概率为 \\(1,-2\\)。平均乘数 \\(-1/2\\)，平方的平均却为 \\(5/2\\)。独立性使均方偏差每次扩大到原来的 \\(2.5\\) 倍。"
            }
          ],
          "example": "标量校准从 \\(w_0=1\\) 开始，\\(u_1=4\\)、\\(d_1=6\\)。比较 \\(\\mu=1/4\\) 的 LMS 与 \\(\\beta=1\\)、\\(\\epsilon=4\\) 的 NLMS。",
          "mistake": "回代只检验当前样本。若把包含有用信号的参考通道用于消噪，自适应器也可能消掉与参考相关的有用成分。",
          "diagram": ""
        },
        {
          "id": "stat-signal-adaptive-kalman-rls",
          "title": "递归最小二乘 RLS 与遗忘因子",
          "english": "Recursive least squares with exponential forgetting",
          "number": "06.02",
          "definition": "若激励方向高度相关，一个步长很难兼顾所有方向。**递归最小二乘法**（recursive least squares，RLS）保存过去数据的方向信息，每拍更新加权平方损失的极小点。**遗忘因子**（forgetting factor）\\(0<\\lambda\\le1\\) 使每条旧记录的权重每拍乘 \\(\\lambda\\)。给定初值 \\(w_0\\) 和正的正则强度 \\(\\delta\\)，以下把初始约束也一起折扣。",
          "formula": "\\[e_i(w)=d_i-u_i^Tw\\]\\[J_n(w)=\\sum_{i=1}^n\\lambda^{n-i}e_i(w)^2\\]\\[\\quad+\\lambda^n\\delta\\|w-w_0\\|^2\\]\\[w_n=\\arg\\min_w J_n(w)\\]",
          "sections": [
            {
              "number": "06.02.01",
              "title": "保存正规方程的哪些量",
              "body": "以 \\(A_0=\\delta I\\)、\\(b_0=A_0w_0\\) 起步。对损失求导并令其为零，有 \\(A_nw_n=b_n\\)，其中 \\[A_n=\\lambda A_{n-1}+u_nu_n^T,\\]\\[b_n=\\lambda b_{n-1}+u_nd_n.\\] 在新正规方程两边同减 \\(A_nw_{n-1}\\)，再用旧正规方程消去 \\(b_{n-1}\\)，得 \\[A_n(w_n-w_{n-1})=u_ne_n,\\] 这里 \\(e_n=e_n(w_{n-1})\\)。可见只要知道新信息矩阵的逆如何作用在输入上，就能修正权重。"
            },
            {
              "number": "06.02.02",
              "title": "秩一更新怎样得到增益",
              "body": "记 \\(C_n=A_n^{-1}\\)，先算 \\(a=C_{n-1}u_n\\)、\\(s=\\lambda+u_n^Ta\\)。因为 \\(A_na=s u_n\\)，故增益 \\(g_n=a/s\\)。再将下式左乘 \\(A_n\\)，交叉项相消得到单位阵，从而验证逆矩阵递推。\\[w_n=w_{n-1}+g_ne_n\\]\\[C_n=\\frac{C_{n-1}-g_na^T}{\\lambda}.\\] 初值为 \\(C_0=I/\\delta\\)。每拍运算、存储均为 \\(O(M^2)\\)。正定条件下 \\(s\\) 必为正，出现非正值要检查初始化和舍入误差，长序列可改用平方根或正交分解实现。"
            },
            {
              "number": "06.02.03",
              "title": "跟踪变化要付出多少代价",
              "body": "距今 \\(j\\) 拍的样本权重是 \\(\\lambda^j\\)。当 \\(\\lambda<1\\) 时，无限长权重和为 \\(1/(1-\\lambda)\\)，它给出记忆长度的量级，并非硬截断。较小的取值更快忘掉旧工况，也使新噪声影响更大。若连续 \\(k\\) 拍输入全零，权重不动，逆矩阵却放大为原来的 \\(\\lambda^{-k}\\) 倍。没有持续的多方向激励时，要监测病态程度，必要时暂停遗忘。"
            }
          ],
          "examples": [
            {
              "prompt": "把一次突变看成标量校准。设 \\(w_0=0\\)、\\(\\delta=1\\)，两拍输入均为 \\(1\\)，目标依次为 \\(2,5\\)。取 \\(\\lambda=1/2\\) 求两次增益并用批量解复核。",
              "solution": "首拍 \\(g_1=2/3\\)，\\(w_1=4/3\\)，\\(C_1=2/3\\)。次拍 \\(g_2=4/7\\)，故 \\[w_2=4/3+(4/7)(5-4/3)\\]\\[=24/7.\\] 批量正规方程左侧系数为 \\(1/4+1/2+1=7/4\\)，右侧为 \\(1+5=6\\)。若完全保留历史，取 \\(\\lambda=1\\) 得 \\(7/3\\)，更靠近旧值。"
            }
          ],
          "example": "把一次突变看成标量校准。设 \\(w_0=0\\)、\\(\\delta=1\\)，两拍输入均为 \\(1\\)，目标依次为 \\(2,5\\)。取 \\(\\lambda=1/2\\) 求两次增益并用批量解复核。",
          "mistake": "固定强度的岭惩罚与随时间衰减的初始约束不同。前者在信息矩阵递推中还要加 \\((1-\\lambda)\\delta I\\)，非零中心的右端也须同步修正。逆信息矩阵也不能无条件当作权重误差协方差。",
          "diagram": "stat-signal-adaptive-kalman-rls"
        },
        {
          "id": "stat-signal-adaptive-kalman-state-estimation",
          "title": "线性状态空间随机模型与估计应用",
          "english": "Linear stochastic state-space models",
          "number": "06.03",
          "definition": "编码器只报位置，下一秒的位置却还取决于速度。**状态**（state）把预测未来所需的历史信息归纳为一个向量。**线性随机状态空间模型**（linear stochastic state-space model）用一条方程描述状态怎样演化，另一条描述仪器怎样读出它。设第 \\(k\\) 拍状态为 \\(x_k\\)，读数为 \\(z_k\\)，已知控制为 \\(c_{k-1}\\)。矩阵 \\(F,B,H\\) 分别表示状态转移、控制作用与观测映射，\\(q_{k-1}\\) 和 \\(v_k\\) 分别为过程噪声与测量噪声。",
          "formula": "\\[x_k=Fx_{k-1}+Bc_{k-1}+q_{k-1}\\]\\[z_k=Hx_k+v_k\\]\\[Q=E[q_{k-1}q_{k-1}^T]\\]\\[R=E[v_kv_k^T]\\]",
          "sections": [
            {
              "number": "06.03.01",
              "title": "两类噪声在哪一步进入",
              "body": "下文假定初态均值与协方差已知，噪声零均值、各自时间白、两序列在所有时差互不相关，且与初态不相关，控制为确定量。若状态有 \\(m\\) 维、读数有 \\(r\\) 维，\\(H\\) 为 \\(r\\times m\\)，\\(Q\\) 为 \\(m\\) 阶半正定阵，\\(R\\) 为 \\(r\\) 阶正定阵。路面颠簸会改变真实速度，影响后续读数，属于过程扰动。编码器的瞬时读数误差只直接进入本次观测。若二者同源而相关，后文的协方差相加需补交叉项。"
            },
            {
              "number": "06.03.02",
              "title": "从区间加速度推导协方差",
              "body": "以米、秒为单位，记位置为 \\(p\\)、速度为 \\(s\\)，令 \\(x=(p,s)^T\\)。采样间隔 \\(T>0\\) 内无已知控制，随机加速度 \\(a\\) 在该段恒定、段间独立，方差为 \\(\\sigma_a^2\\)。由位移和速度增量得 \\[F=\\begin{bmatrix}1&T\\\\0&1\\end{bmatrix},\\quad H=[1\\;0],\\]\\[G=\\begin{bmatrix}T^2/2\\\\T\\end{bmatrix},\\quad q=Ga,\\]\\[Q=\\sigma_a^2GG^T.\\] 同一次加速度同时改变两个分量，故非零方差时矩阵秩为一，交叉项单位为 \\(\\mathrm{m^2/s}\\)。连续白加速度的积分模型需要另算协方差，不能把谱强度直接当作分段常值加速度的方差。"
            },
            {
              "number": "06.03.03",
              "title": "只量位置怎样辨认速度",
              "body": "**可观测性**（observability）考察已知输入、无噪声时能否从有限读数唯一恢复初态。将首拍和下一拍的观测映射堆叠得到 \\[\\begin{bmatrix}H\\\\HF\\end{bmatrix}=\\begin{bmatrix}1&0\\\\1&T\\end{bmatrix}.\\] 行列式为 \\(T\\)，故两次位置足以确定初速度。但若两个位置各含独立、方差为 \\(R\\) 的误差，差分速度的测量噪声方差为 \\(2R/T^2\\)。缩短间隔可能严重放大差分噪声，满秩本身并不保证估计精确。"
            }
          ],
          "examples": [
            {
              "prompt": "取 \\(T=1\\,\\mathrm{s}\\)，加速度标准差为 \\(2\\,\\mathrm{m/s^2}\\)，位置读数标准差为 \\(2\\,\\mathrm m\\)。求两类协方差。若只把采样间隔减半，位置扰动方差怎样变？",
              "solution": "以下矩阵均按米、秒代入。由 \\(G=(1/2,1)^T\\) 得 \\[Q=\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix},\\quad R=4.\\] 加速度引起的位置方差为 \\(\\sigma_a^2T^4/4\\)，间隔减半后降至 \\(1/16\\,\\mathrm{m^2}\\)。这里假定每段加速度方差保持不变。"
            }
          ],
          "example": "取 \\(T=1\\,\\mathrm{s}\\)，加速度标准差为 \\(2\\,\\mathrm{m/s^2}\\)，位置读数标准差为 \\(2\\,\\mathrm m\\)。求两类协方差。若只把采样间隔减半，位置扰动方差怎样变？",
          "mistake": "长期零点漂移会让多次读数误差相关。可把偏置加入状态，但要重新检查可观测性。例如只有位置与常值偏置之和时，给初始位置加一个常数再从偏置扣掉同一常数，读数完全不变。",
          "diagram": ""
        },
        {
          "id": "stat-signal-adaptive-kalman-kalman",
          "title": "Kalman 预测、更新与增益、噪声协方差",
          "english": "Kalman prediction and measurement update",
          "number": "06.04",
          "definition": "在一条新读数到来之前，**卡尔曼滤波**（Kalman filtering）先用动力学外推，再按观测带来的新信息修正。用 \\(\\hat x\\) 表示估计，\\(P\\) 表示估计误差的协方差。上标 \\(-\\) 指利用到上一拍读数的先验量，\\(+\\) 指纳入本拍后的后验量。以初态均值、协方差作为 \\(\\hat x_0^+,P_0^+\\)，从第 \\(1\\) 拍开始预测。",
          "formula": "\\[\\hat x_k^-=F\\hat x_{k-1}^++Bc_{k-1}\\]\\[P_k^-=FP_{k-1}^+F^T+Q\\]",
          "sections": [
            {
              "number": "06.04.01",
              "title": "预测误差怎样传到传感器",
              "body": "真实状态减预测值得 \\(\\tilde x_k^-=F\\tilde x_{k-1}^++q_{k-1}\\)，其中波浪号表示真值减估计。按上一节的不相关条件，交叉项为零，得到上面的预测协方差。以下省略当前下标。**新息**（innovation）是读数中未由过去线性预测出的部分，记其协方差为 \\(S\\)。\\[\\nu=z-H\\hat x^-=H\\tilde x^-+v,\\]\\[S=HP^-H^T+R.\\] 新息在观测空间中，状态误差在状态空间中，二者的互协方差为 \\(P^-H^T\\)。"
            },
            {
              "number": "06.04.02",
              "title": "由正交条件求修正方向",
              "body": "令 \\(\\hat x^+=\\hat x^-+K\\nu\\)。最优线性修正使后验误差与新息正交，即 \\[0=E[(\\tilde x^--K\\nu)\\nu^T]\\]\\[=P^-H^T-KS.\\] 因此**卡尔曼增益**（Kalman gain）及更新为 \\[K=P^-H^TS^{-1},\\]\\[\\hat x^+=\\hat x^-+K\\nu.\\] 对任意额外增益 \\(D\\)，正交性使误差协方差增加 \\(DSD^T\\)，故此解最优。直接量一个标量状态时，\\(K=P^-/(P^-+R)\\)，先验越不确定越偏向读数。向量增益可以带单位、为负或超过一。"
            },
            {
              "number": "06.04.03",
              "title": "协方差为何与读数大小无关",
              "body": "令 \\(L=I-KH\\)，则 \\(\\tilde x^+=L\\tilde x^--Kv\\)。利用两项不相关，得到**约瑟夫形式**（Joseph form）\\[P^+=LP^-L^T+KRK^T.\\] 对最优增益，展开并代入 \\(KS=P^-H^T\\) 得 \\(P^+=P^--KSK^T\\)。已知模型、固定观测安排下，线性滤波器的误差协方差可预先递推。一次读数特别离谱会改变估计值，却不会自动增大递推的方差。实际应解 \\(SK^T=HP^-\\)，避免显式求逆。正定时可用乔列斯基分解，更新优先采用约瑟夫形式以减少相减造成的精度损失。"
            },
            {
              "number": "06.04.04",
              "title": "何时可以相信误差条",
              "body": "在上述二阶条件下得到仿射最小均方估计。若初态与全部噪声联合高斯，它还给出条件均值和条件协方差。此时正确模型下，归一化新息平方 \\(\\nu^TS^{-1}\\nu\\) 服从自由度为 \\(r\\) 的卡方分布。连续偏大要排查偏置、时间戳、离群点和噪声低估，不能仅凭一个大值判定是哪种噪声。若缺测事件本身不携带状态信息，直接将先验传给下一拍。不可观测的不稳定分量受扰动时，误差可能持续增长。"
            },
            {
              "number": "06.04.05",
              "title": "把递归最小二乘看成参数估计",
              "body": "令状态为参数，\\(F=I\\)，无控制，\\(H_n=u_n^T\\)，\\(R=1\\)，\\(P_0^+=I/\\delta\\)。若 \\(Q=0\\)，预测保持原协方差，更新恰是 \\(\\lambda=1\\) 的 RLS。若人为令 \\(P_n^-=P_{n-1}^+/\\lambda\\)，代入增益分母并上下同乘 \\(\\lambda\\)，便得到前述遗忘递推。等效过程协方差为 \\((1/\\lambda-1)P_{n-1}^+\\)，通常随时间改变。工程上若已知漂移机理，可直接用物理模型指定过程噪声。"
            }
          ],
          "examples": [
            {
              "prompt": "沿用上节一秒采样的模型。上拍位置、速度估计为 \\(10\\,\\mathrm m\\)、\\(2\\,\\mathrm{m/s}\\)，协方差为 \\(\\operatorname{diag}(2,1)\\)。本拍读数为 \\(16\\,\\mathrm m\\)。求速度修正与后验协方差。",
              "solution": "按米、秒计算，预测为 \\((12,2)^T\\)。传播后加上过程协方差得 \\[P^-=\\begin{bmatrix}4&3\\\\3&5\\end{bmatrix}.\\] 新息为 \\(4\\)，方差为 \\(4+4=8\\)，所以 \\(K=(1/2,3/8)^T\\)。位置上调 \\(2\\,\\mathrm m\\)，速度上调 \\(1.5\\,\\mathrm{m/s}\\)，后验为 \\((14,3.5)^T\\)。减去 \\(8KK^T\\) 得 \\[P^+=\\begin{bmatrix}2&3/2\\\\3/2&31/8\\end{bmatrix}.\\] 速度修正来自交叉协方差 \\(3\\)。若本拍漏报，则保留预测值和整个先验协方差。"
            },
            {
              "prompt": "若上述先验不变，仅把位置读数标准差加倍，更新后位置是多少？",
              "solution": "测量方差变成 \\(16\\,\\mathrm{m^2}\\)，位置增益为 \\(4/(4+16)=1/5\\)，更新后位置为 \\(12.8\\,\\mathrm m\\)，方差为 \\(3.2\\,\\mathrm{m^2}\\)。读数影响减弱，剩余不确定度增大。"
            }
          ],
          "example": "沿用上节一秒采样的模型。上拍位置、速度估计为 \\(10\\,\\mathrm m\\)、\\(2\\,\\mathrm{m/s}\\)，协方差为 \\(\\operatorname{diag}(2,1)\\)。本拍读数为 \\(16\\,\\mathrm m\\)。求速度修正与后验协方差。",
          "mistake": "重复处理同一条读数会虚增信息量。若传感器共享噪声，联合更新应保留测量协方差的非对角项。对残差做检查时还要分清更新前的新息与更新后的回代残差。",
          "diagram": "stat-signal-adaptive-kalman-kalman"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "programming-foundations",
      "chapterTitle": "程序设计基础",
      "intro": "名称、函数与类型构成程序中的数据模型，控制流决定计算路径。本章把这些概念连接起来，用一个采样码转换程序展示如何从原始文本获得可计算的数据。",
      "lessons": [
        {
          "id": "programming-foundations-types",
          "title": "强类型、弱类型及类型转换",
          "english": "Type checking and conversion",
          "number": "01.03",
          "definition": "**类型**（Type）约束值的表示以及可对其执行的操作。类型系统（Type system）规定语言如何识别类型、判断操作是否合法、以及何时需要类型转换；它不是单纯给变量取一个标签。",
          "formula": "若采样码采用无符号 8 位整数表示，其合法数学范围为 \\[0\\leq x\\leq 2^8-1=255.\\] 在 Python 中，int 本身并不限定为 8 位，必须在输入边界另行检查。",
          "sections": [
            {
              "number": "01.03.01",
              "title": "检查时机与类型约束",
              "body": "**静态类型**（Static typing）强调在执行前由类型系统检查表达式和变量约束；**动态类型**（Dynamic typing）则主要依据运行时对象判断操作是否合法。Python 名称可先绑定整数、后绑定字符串，而对象各自保有类型。Python 类型注解可供静态分析器检查，但普通解释执行默认不强制所有注解。C 的变量声明具有静态类型，但这不意味着所有错误都能在编译时发现。"
            },
            {
              "number": "01.03.02",
              "title": "隐式转换与操作是否允许",
              "body": "强类型（Strong typing）、弱类型（Weak typing）没有跨语言统一的严格刻度，常用于描述语言在不相容操作和隐式转换方面的限制。不要把它们与静态、动态直接等同。Python 中 2 + 0.5 得到浮点值 2.5，但 2 + \"3\" 会引发 TypeError；两个字符串则可用加法连接。Python 常被称为动态且较强类型的语言，但允许特定隐式数值转换，并非从不转换。"
            },
            {
              "number": "01.03.03",
              "title": "显式转换与输入验证",
              "body": "**类型转换**（Type conversion）按目标类型的规则处理原值，例如 int(\"27\") 得到整数 27，str(27) 得到字符串 \"27\"；int(\"27.5\") 引发 ValueError。int(-3.9) 截去小数部分得到 -3，不是向下取整；浮点二进制表示也可能使某些十进制小数无法精确保存。字符串是否为空与文本所表达的逻辑值不同：bool(\"False\") 为 True，因为这是非空字符串。采集数据时应先解析、再验证范围和单位；不能仅凭解析成功就认为输入符合业务约束。"
            }
          ],
          "example": "不用执行程序，判断 2 + 0.5、\"2\" + \"3\"、int(\"2\") + 3、2 + \"3\"、bool(\"0\") 的行为。",
          "examples": [
            {
              "prompt": "不用执行程序，判断 2 + 0.5、\"2\" + \"3\"、int(\"2\") + 3、2 + \"3\"、bool(\"0\") 的行为。",
              "solution": "依次为浮点数 2.5、字符串 \"23\"、整数 5、TypeError 和 True。最后的字符串非空，虽然里面的字符是 0，也不是数值零。"
            },
            {
              "prompt": "一个 12 位无符号 ADC 接收文本 \"4096\" 与 \"3.5\"。两者执行 int 后是否可以直接存入采样码？",
              "solution": "int(\"4096\") 可解析，但 12 位最大编码为 \\(2^{12}-1=4095\\)，故越界；int(\"3.5\") 本身引发 ValueError。两种失败原因不同。"
            }
          ],
          "mistake": "动态类型不等于任意类型可以混合运算；注解也不自动执行输入校验。"
        },
        {
          "id": "programming-foundations-flow",
          "title": "条件分支、循环与异常",
          "english": "Branches, loops and exceptions",
          "number": "01.04",
          "definition": "**控制流**（Control flow）描述语句执行的先后与选择路径。程序既可顺序执行，也可依据条件选择分支、反复处理数据，或在发生特定错误时转向异常处理路径。",
          "formula": "设有效样本集合为 \\(S=\\{i:0\\leq x_i\\leq 255\\}\\)。若 \\(|S|>0\\)，其平均为 \\[\\overline{x}=\\frac{\\sum_{i\\in S}x_i}{|S|}.\\] 若没有有效样本，平均值未定义，应单独处理。",
          "sections": [
            {
              "number": "01.04.01",
              "title": "互斥分支与短路求值",
              "body": "if / elif / else 按书写顺序测试条件，只进入第一个成立的分支；else 为剩余情况，且可以省略。两个独立 if 则可以同时进入。当条件复杂时，先排除不合法输入。Python 的 and 与 or 采用**短路求值**（Short-circuit evaluation）：前一操作数已决定结果时，后一操作数无需计算。例如先检查 n != 0，再计算 total/n，就可以避免分母为零。and 与 or 返回的是选中的操作数，不一定是布尔类型；在 if 中按其真假值选择。"
            },
            {
              "number": "01.04.02",
              "title": "确定的遍历与条件循环",
              "body": "for 遍历可迭代对象，适合处理已获得的样本序列；range(1, 4) 依次产生 1、2、3，不含停止端点。while 在每轮执行之前重新判断条件，初始条件不成立时可能一次也不执行。用于累积或等待时，要保证控制量更新或外部条件可使它结束。break 退出最近一层循环；continue 跳过本轮剩余语句，进入下一轮。循环时直接修改正被遍历的容器结构可能漏掉元素，通常优先建立新的结果容器。"
            },
            {
              "number": "01.04.03",
              "title": "把数据错误与程序错误分开",
              "body": "**异常**（Exception）在执行失败或主动 raise 时中断正常路径，并向外寻找匹配的处理程序。try / except 将可能失败的特定操作包起来，例如 int(\"bad\") 引发 ValueError，可记录该输入并继续处理下一条；不匹配的异常继续传播。不要使用裸 except 隐藏所有错误。else 可在 try 正常完成、无异常且未提前跳出时执行后续操作；finally 在离开 try 结构时用于清理（例如释放已获取资源），正常返回和异常传播通常都经过它，但不能依赖它应付进程被强制终止等情形。"
            }
          ],
          "example": "令 total = 0，遍历 range(1, 6)。每遇到偶数便 continue；其余 total 加上该数。若 total >= 4 立即 break。最后 total 是多少？",
          "examples": [
            {
              "prompt": "令 total = 0，遍历 range(1, 6)。每遇到偶数便 continue；其余 total 加上该数。若 total >= 4 立即 break。最后 total 是多少？",
              "solution": "实际访问的数为 1、2、3。1 被累加后 total 为 1；2 是偶数，跳过；3 被累加后 total 为 4，立即退出。4、5 不再访问。"
            },
            {
              "prompt": "某批原始文本为 \"20\"、\"bad\"、\"-2\"、\"40\"，只保留可转换且在 0 至 255 范围内的整数。有效数量、平均值与失败原因是什么？",
              "solution": "有效值为 20、40，有效数量为 2，\\(\\overline{x}=(20+40)/2=30\\)。\"bad\" 是格式转换错误；\"-2\" 已能转换为整数，但违反范围约束。"
            }
          ],
          "mistake": "异常处理不是跳回失败语句重试；平均值需要使用有效样本数，不能把错误或越界数据当作零。"
        }
      ],
      "codingExamples": [
        {
          "title": "编程示例：处理采样码与无效输入",
          "language": "python",
          "intro": "使用 Python 3 将一批原始文本转换为 8 位无符号采样码。输入约定为字符串；将格式错误与范围错误分别记录，不让坏样本污染平均值。保存为 samples.py 后执行 python3 samples.py。",
          "code": "def convert_samples(raw_values):\n    accepted, rejected = [], []\n    for raw in raw_values:\n        try:\n            # 先将文本解释为十进制整数。\n            code = int(raw, 10)\n        except ValueError:\n            rejected.append((raw, \"syntax\"))\n            continue\n\n        # 只接受 8 位无符号采样码。\n        if not 0 <= code <= 255:\n            rejected.append((raw, \"range\"))\n            continue\n        accepted.append(code)\n    return accepted, rejected\n\n\ndef average(values):\n    if not values:\n        return None   # 没有样本，不等于平均值为 0。\n    return sum(values) / len(values)\n\n\nif __name__ == \"__main__\":\n    raw_values = [\"0\", \"127\", \"bad\", \"255\", \"256\", \"-1\"]\n    values, errors = convert_samples(raw_values)\n    print(\"Accepted:\", values)\n    print(\"Rejected:\", errors)\n    mean = average(values)\n    print(\"Mean:\", \"N/A\" if mean is None else f\"{mean:.2f}\")",
          "explanation": [
            "convert_samples 通过两个新的列表收集合法数据和错误记录，输入列表本身不修改；每次调用都会建立新的结果。",
            "int(raw, 10) 的 ValueError 表示该字符串不是可识别的十进制整数文本，except 只覆盖这一步；continue 跳到下一条，不执行后续范围判断。像 \"256\" 这样的文本可解析，但需要范围校验。",
            "average 用 if not values 识别空列表。无数据时返回 None，避免除零，也不误以为均值为 0。调用者格式化输出前先检查 None；全批无有效值时显示 N/A。",
            "三条有效值为 0、127、255，平均值约为 127.33；f 字符串中的 .2f 只改变显示精度，不改变函数返回的数值。"
          ],
          "output": "Accepted: [0, 127, 255]\nRejected: [('bad', 'syntax'), ('256', 'range'), ('-1', 'range')]\nMean: 127.33"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-spectral-detection",
      "chapterTitle": "谱估计与统计检测",
      "intro": "接收器记录了一段电压。频谱上的尖峰能否分开？这个峰值得触发报警吗？前两节从有限记录估计功率分布，后两节把误报代价或虚警预算换成判决门限。最后把同一段观测中的噪声相关性用到模板检测中。",
      "lessons": [
        {
          "id": "stat-signal-spectral-detection-periodogram",
          "title": "周期图、Welch 分段平均及偏差方差",
          "english": "Periodogram, Welch’s method and the bias–variance trade-off",
          "number": "07.01",
          "definition": "把一段采样电压分摊到频率轴上，纵轴应标多少伏平方每赫兹？**周期图**（periodogram）用有限段傅里叶变换的模平方估计功率谱密度。设采样率为 \\(f_s\\)，取 \\(L\\) 个样本 \\(x[n]\\)，乘非零实窗 \\(w[n]\\)。下式用未归一化的正向变换，\\(j^2=-1\\)，\\(U\\) 为窗能量。矩形窗取全一，换窗后称为**修正周期图**（modified periodogram）。",
          "formula": "\\[U=\\sum_{n=0}^{L-1}w^2[n]\\]\\[X_w(f)=\\sum_{n=0}^{L-1}w[n]x[n]e^{-j2\\pi fn/f_s}\\]\\[I_2(f)=\\frac{|X_w(f)|^2}{f_s U}\\]",
          "sections": [
            {
              "number": "07.01.01",
              "title": "用谱面积检查每赫兹的标度",
              "body": "双边谱取一个长为 \\(f_s\\) 的频率周期，通常写成 \\([-f_s/2,f_s/2)\\)。做 \\(M\\ge L\\) 点离散傅里叶变换时，令 \\(\\Delta f=f_s/M\\)，\\(f_k=k\\Delta f\\)，达到或超过半个采样率的点减去 \\(f_s\\)。由帕塞瓦尔等式，全部 \\(M\\) 格的面积和为 \\[\\Delta f\\sum_{k=0}^{M-1} I_2(f_k)=\\frac{\\sum_n w^2[n]|x[n]|^2}{U}.\\] 右边是窗平方加权的均方值。用矩形窗时各点等权。若电压用伏表示，谱密度单位是 \\(\\mathrm{V^2/Hz}\\)，面积单位是 \\(\\mathrm{V^2}\\)。本节算例均不自动去均值。减去段均值会改变低频估计，非矩形窗下还须区分普通均值与加权均值。"
            },
            {
              "number": "07.01.02",
              "title": "从数字角频率换到单边频谱",
              "body": "令 \\(\\Omega=2\\pi f/f_s\\)，单位为弧度每样本。沿用前章的数字谱 \\(S_x\\)，其积分测度为 \\(d\\Omega/(2\\pi)\\)。以赫兹计的双边密度为 \\[P_2(f)=S_x(2\\pi f/f_s)/f_s.\\] 若改用 \\(d\\Omega\\) 积分，密度就是 \\(S_x/(2\\pi)\\)。实信号与实窗使正负频率成对，单边谱 \\(I_1\\) 将每对合并，正频格乘二。直流保留原值，偶数 \\(M\\) 时奈奎斯特格 \\(k=M/2\\) 也只计一次。奇数 \\(M\\) 的最后一个正频格仍要乘二。复基带信号一般保留双边谱。"
            },
            {
              "number": "07.01.03",
              "title": "窗怎样把邻频功率带进来",
              "body": "设过程零均值、宽平稳，具有连续双边谱。记窗本身的变换为 \\(W(f)\\)，定义面积为一的谱窗 \\(K(f)=|W(f)|^2/(f_sU)\\)。展开模平方，将样本乘积的期望换成自相关，再代入谱的反变换，得到一周期上的卷积 \\[E I_2(f)=\\int_{-f_s/2}^{f_s/2}P_2(u)K(f-u)\\,du.\\] **偏差**（bias）为该期望减去 \\(P_2(f)\\)。平坦谱保持原值，窄峰会被抹宽，强线的旁瓣能掩盖弱线，这就是**频谱泄漏**（spectral leakage）。图中为比较形状把峰值归一到零分贝，计算功率时仍用面积归一。"
            },
            {
              "number": "07.01.04",
              "title": "分开两条线需要多长的记录",
              "body": "**周期型汉恩窗**（periodic Hann window）取 \\(w[n]=(1-\\cos(2\\pi n/L))/2\\)，其中 \\(0\\le n<L\\)。矩形窗与这种汉恩窗的主瓣两侧首零点间宽度分别为 \\(2f_s/L\\) 和 \\(4f_s/L\\)（常用段长 \\(L\\ge 5\\)）。后者以较宽主瓣换取较低远旁瓣。两线能否分开还取决于强弱比、相位和噪声。补零增加 \\(M\\)，只让采样同一条曲线的网格更密。若用峰高估计孤立整格正弦的功率，还要考虑**等效噪声带宽**（equivalent noise bandwidth）\\[B_e=\\frac{f_s U}{|\\sum_n w[n]|^2}.\\] 窗系数之和非零时它等于单位峰高谱窗的面积。对远离两端、镜像贡献可忽略的整格正弦，可用单边峰高乘 \\(B_e\\) 估算均方值。"
            },
            {
              "number": "07.01.05",
              "title": "分段平均能消除多少起伏",
              "body": "**方差**（variance）衡量重复采样时估计量绕自身期望的波动。以实高斯白噪声、矩形窗、\\(M=L\\) 为例，非直流且非奈奎斯特的傅里叶格上，实虚部是独立等方差高斯量。因此 \\(I_2/P_2\\) 服从均值为一的指数分布，标准差等于均值，单纯延长记录不能使这一相对起伏消失。**韦尔奇法**（Welch’s method）对 \\(N\\ge L\\) 点记录按步长 \\(D\\) 取完整段，\\(1\\le D\\le L\\)。记段号为 \\(r\\)，第 \\(r\\) 段从 \\(rD\\) 开始，算得同一频格的修正周期图 \\(J_r\\)，再在线性功率尺度平均。\\[K_s=1+\\lfloor(N-L)/D\\rfloor\\]\\[\\widehat P=\\frac1{K_s}\\sum_{r=0}^{K_s-1} J_r\\]\\[\\operatorname{Var}(\\widehat P)=\\frac{\\sum_{r,s}\\operatorname{Cov}(J_r,J_s)}{K_s^2}\\] 独立等方差时方差缩为单段的 \\(1/K_s\\)。重叠或过程相关会引入协方差。固定总长度时，缩短段长通常可多取几段，却会拓宽谱窗。即使无限增加同样长的段数，窗造成的偏差仍可保留。"
            }
          ],
          "examples": [
            {
              "prompt": "以 \\(8\\,\\mathrm{Hz}\\) 采集电压 \\((1,0,-1,0,3,0)\\,\\mathrm V\\)。取 \\(L=M=4\\) 的矩形窗、步长二。求单边平均谱及积分，说明为何不能直接用全记录均方值验算。",
              "solution": "两段从下标零、二开始，\\(U=4\\)，\\(\\Delta f=2\\,\\mathrm{Hz}\\)。在 \\(0,2,4\\,\\mathrm{Hz}\\) 三格，首段变换为 \\((0,2,0)\\)，次段为 \\((2,-4,2)\\)。模平方除以 \\(32\\)，仅中格翻倍，分别得 \\((0,1/4,0)\\) 和 \\((1/8,1,1/8)\\)。平均为 \\[\\left(\\frac1{16},\\frac58,\\frac1{16}\\right)\\,\\mathrm{V^2/Hz}.\\] 面积是 \\(2(1/16+5/8+1/16)=1.5\\) 伏平方，等于两段均方值 \\(0.5,2.5\\) 的平均。中间两点参加了两次计算，全记录等权均方值却是 \\(11/6\\) 伏平方。"
            },
            {
              "prompt": "图中取 \\(f_s=64\\,\\mathrm{Hz}\\)、\\(L=32\\)。若 \\(N=128\\)、\\(D=16\\)、\\(M=256\\)，求段数、格距、两种窗的首零点位置及等效噪声带宽。能否据格距断言相距 \\(0.5\\,\\mathrm{Hz}\\) 的双峰可分？",
              "solution": "共 \\(1+96/16=7\\) 段，格距 \\(64/256=0.25\\,\\mathrm{Hz}\\)。矩形窗首零点偏移为 \\(\\pm2\\,\\mathrm{Hz}\\)，带宽 \\(64/32=2\\,\\mathrm{Hz}\\)。周期型汉恩窗的和为 \\(16\\)，平方和为 \\(12\\)，首零点偏移为 \\(\\pm4\\,\\mathrm{Hz}\\)，带宽为 \\(64\\times12/16^2=3\\,\\mathrm{Hz}\\)。两线虽隔两个格距，间隔仍小于任一主瓣的半宽，不能保证分开。可先延长每段的实际观测时间。"
            }
          ],
          "example": "以 \\(8\\,\\mathrm{Hz}\\) 采集电压 \\((1,0,-1,0,3,0)\\,\\mathrm V\\)。取 \\(L=M=4\\) 的矩形窗、步长二。求单边平均谱及积分，说明为何不能直接用全记录均方值验算。",
          "mistake": "窗能量 \\(U\\) 与窗和的平方用途不同。直接平均复变换会让不同段的相位相消。先取分贝再平均则得到几何平均对应的值，通常不同于韦尔奇功率平均。",
          "diagram": "spectral-periodogram"
        },
        {
          "id": "stat-signal-spectral-detection-parametric-spectrum",
          "title": "AR 参数化谱估计及阶数选择",
          "english": "Autoregressive spectral estimation and order selection",
          "number": "07.02",
          "definition": "若短记录中有一段逐渐衰减的振荡，可以先问它会怎样延续。**自回归模型**（autoregressive model，AR）把当前样本写成过去 \\(p\\) 个样本的线性组合加上创新 \\(e[n]\\)。沿用线性预测章的直接系数 \\(a_k\\)。设过程实值、零均值、宽平稳，模型稳定因果，创新为零均值白噪声，方差 \\(\\sigma_e^2>0\\)，且与全部过去样本正交。**参数化谱估计**（parametric spectral estimation）用拟合的系数和创新方差代入下列双边谱。",
          "formula": "\\[x[n]=\\sum_{k=1}^p a_k x[n-k]+e[n]\\]\\[A(z)=1-\\sum_{k=1}^p a_k z^{-k}\\]\\[P_2(f)=\\frac{\\sigma_e^2/f_s}{|A(e^{j2\\pi f/f_s})|^2}\\]",
          "sections": [
            {
              "number": "07.02.01",
              "title": "从白色创新得到全极点谱",
              "body": "递推式给出从创新到观测的传递函数 \\(H(z)=1/A(z)\\)。白色输入的每赫兹双边密度为 \\(\\sigma_e^2/f_s\\)，经过线性时不变系统乘以 \\(|H|^2\\)，便得到上式。分母在某频率附近很小，就会出现窄峰。创新方差设定驱动强度，观测方差还要对输出谱积分。推导只用了二阶条件，白性本身不蕴含独立或高斯性。若驱动有色，分子应保留它随频率变化的谱。"
            },
            {
              "number": "07.02.02",
              "title": "怎样检查单位圆的哪一侧",
              "body": "对因果模型，\\(1/A(z)\\) 的全部极点须严格位于单位圆内，才有稳定的因果冲激响应。可求 \\(z^p A(z)\\) 的根。若软件以滞后变量 \\(b=z^{-1}\\) 写多项式 \\(1-\\sum_k a_k b^k\\)，其根反而应在单位圆外。一阶 \\(a_1=0.8\\) 的极点为 \\(0.8\\)，滞后根为 \\(1.25\\)。若 \\(a_1=1\\)，独立白噪声不断累加，方差随时间增长，不能把零频发散解释为一个平稳窄峰。"
            },
            {
              "number": "07.02.03",
              "title": "从有限样本估计系数和驱动强度",
              "body": "令 \\(\\hat R[k]\\) 为去均值记录的样本自相关。对 \\(0\\le k<N\\) 可取 \\[\\hat R[k]=\\frac1N\\sum_{n=k}^{N-1}x[n]x[n-k],\\] 负延迟按偶对称补齐。沿用尤尔–沃克方程，令 \\(T_{ik}=\\hat R[i-k]\\)，\\(r_i=\\hat R[i]\\)，下标从一到 \\(p\\)。解 \\[T\\hat{\\boldsymbol a}=\\boldsymbol r,\\qquad \\hat\\sigma_e^2=\\hat R[0]-\\hat{\\boldsymbol a}^{\\mathsf T}\\boldsymbol r.\\] 实算时先查矩阵条件、方差正性和极点位置。解出有限阶正规方程只保证相应的正交关系。还应在未用于拟合的时段检查残差的非零延迟相关及谱中是否仍有结构。"
            },
            {
              "number": "07.02.04",
              "title": "多加一个极点值得吗",
              "body": "阶数过低会把邻近的峰合在一起，过高则可能给偶然起伏配上极点。若用同一批 \\(N\\) 个观测作可比的高斯最大似然拟合，记最大对数似然为 \\(\\ell_p\\)，自由参数个数为 \\(q\\)。比较**赤池信息准则**（Akaike information criterion）和**贝叶斯信息准则**（Bayesian information criterion），各自取较小者。\\[\\mathrm{AIC}=-2\\ell_p+2q\\]\\[\\mathrm{BIC}=-2\\ell_p+q\\ln N\\] 已知均值为零且创新方差未知时 \\(q=p+1\\)，若同时估计均值须再加一。各阶采用一致的初始条件处理和有效样本。准则出现分歧时，可比较留出段预测误差、残差白性及换一段数据后峰位是否稳定。"
            }
          ],
          "examples": [
            {
              "prompt": "某传感器以 \\(8\\,\\mathrm{Hz}\\) 采样，估得前三项相关为 \\(1,0,-0.64\\) 伏平方。拟合二阶模型，求图中谱峰的频率和高度。只拟合一阶会怎样？",
              "solution": "二阶相关矩阵为单位阵，故 \\(a_1=0,\\ a_2=-0.64\\)，创新方差为 \\(1-0.64^2=0.5904\\) 伏平方。解 \\(z^2+0.64=0\\) 得极点 \\(\\pm0.8j\\)，均在单位圆内。分母为 \\[|1+0.64e^{-2j\\Omega}|^2\\]\\[=1+0.64^2+1.28\\cos(2\\Omega).\\] 当 \\(\\Omega=\\pm\\pi/2\\) 时最小，峰位为 \\(\\pm2\\,\\mathrm{Hz}\\)，峰高为 \\[0.5904/(8\\times0.36^2)\\approx0.5694\\] 伏平方每赫兹。零频约为 \\(0.02744\\) 伏平方每赫兹。只用一阶会因一拍相关为零而得到平谱 \\(1/8\\)，丢掉两拍之间的反向关系。"
            },
            {
              "prompt": "另有同一组 \\(100\\) 点零均值数据。二阶与三阶稳定高斯模型的最大对数似然分别为 \\(-140\\) 和 \\(-138.5\\)。均值已知，创新方差未知。两种准则如何选阶？",
              "solution": "参数数目分别为 \\(3,4\\)。二阶与三阶的 AIC 为 \\(280+6=286\\) 与 \\(277+8=285\\)，略偏向三阶。BIC 分别为 \\(280+3\\ln100\\approx293.82\\) 和 \\(277+4\\ln100\\approx295.42\\)，偏向二阶。增加一个参数使负二倍对数似然下降三，超过二却小于 \\(\\ln100\\)，故两者分歧。"
            }
          ],
          "example": "某传感器以 \\(8\\,\\mathrm{Hz}\\) 采样，估得前三项相关为 \\(1,0,-0.64\\) 伏平方。拟合二阶模型，求图中谱峰的频率和高度。只拟合一阶会怎样？",
          "mistake": "在任意密的频率网上计算拟合曲线都很容易。窄峰的可信度取决于模型是否适合数据、参数是否稳定。可与不同段长的韦尔奇谱对照，检查峰是否只出现在某一高阶拟合中。",
          "diagram": "spectral-parametric-spectrum"
        },
        {
          "id": "stat-signal-spectral-detection-hypothesis-testing",
          "title": "贝叶斯判决、奈曼–皮尔逊检验与检测性能",
          "english": "Bayes decisions and Neyman–Pearson testing",
          "number": "07.03",
          "definition": "接收器把每次观测归为强、中、弱三档。只要看到中档就报警，能多发现多少信号，又会多报多少次？**二元假设检验**（binary hypothesis testing）在无信号 \\(H_0\\) 与有信号 \\(H_1\\) 之间选择，记判决为 \\(\\delta\\in\\{0,1\\}\\)。下面讨论两个分布完全指定的简单假设。记观测 \\(y\\) 在两种假设下的概率质量或密度为 \\(p_0,p_1\\)。**似然比**（likelihood ratio）衡量这次观测对两者的相对支持。",
          "formula": "\\[\\Lambda(y)=\\frac{p_1(y)}{p_0(y)}\\]\\[P_{\\mathrm{FA}}=\\Pr(\\delta=1\\mid H_0)\\]\\[P_{\\mathrm D}=\\Pr(\\delta=1\\mid H_1)\\]",
          "sections": [
            {
              "number": "07.03.01",
              "title": "同一次报警的两种分母",
              "body": "**虚警率**（false alarm probability）\\(P_{\\mathrm{FA}}\\) 的分母是所有无信号试验，**检测率**（detection probability）\\(P_{\\mathrm D}\\) 的分母是所有有信号试验。漏检率是 \\(1-P_{\\mathrm D}\\)。若问所有报警中有多少确有信号，还需先验概率 \\(\\pi_j=\\Pr(H_j)\\)。有报警可能时，由贝叶斯公式 \\[\\Pr(H_1\\mid\\delta=1)=\\frac{\\pi_1P_{\\mathrm D}}{\\pi_1P_{\\mathrm D}+\\pi_0P_{\\mathrm{FA}}}.\\] 稀有信号即使很容易检出，报警中仍可能有大量虚警。"
            },
            {
              "number": "07.03.02",
              "title": "把四种代价换成一个门限",
              "body": "记 \\(C_{ij}\\) 为真实情况是 \\(H_j\\) 时判为 \\(i\\) 的代价。**贝叶斯判决**（Bayes decision rule）使平均代价最小。在观测 \\(y\\) 处比较两种动作的后验期望代价，略去共同的正分母后只需比较 \\[r_i(y)=\\sum_{j=0}^1 C_{ij}\\pi_jp_j(y).\\] 令 \\(c_F=C_{10}-C_{00}\\)，\\(c_M=C_{01}-C_{11}\\)。将 \\(r_1<r_0\\) 移项得 \\[\\pi_1c_Mp_1>\\pi_0c_Fp_0.\\] 先验及两项增量均为正时，判一的条件是 \\[\\Lambda>\\eta_B=\\frac{\\pi_0 c_F}{\\pi_1 c_M}.\\] 等号两种动作风险相同。两种误判的增量相等且为正时给出最大后验判决，再有等先验才得到单位门限。先验为零或代价增量非正时直接比较 \\(r_i\\)，避免除零或弄反方向。"
            },
            {
              "number": "07.03.03",
              "title": "怎样恰好用完虚警预算",
              "body": "**奈曼–皮尔逊检验**（Neyman–Pearson test，NP）在 \\(P_{\\mathrm{FA}}\\le\\alpha\\) 下使 \\(P_{\\mathrm D}\\) 最大。把判一的区域扩大一点，增加的有信号概率与无信号概率之比就是该处的似然比，故先取高比值处。记 \\(P_j\\) 为 \\(H_j\\) 下的概率，选 \\(\\eta\\) 使 \\[P_0(\\Lambda>\\eta)\\le\\alpha\\]\\[\\alpha\\le P_0(\\Lambda\\ge\\eta).\\] 大于门限必报，小于门限不报。等号处若有正概率质量，按下式给出的概率独立随机报警 \\[\\rho=\\frac{\\alpha-P_0(\\Lambda>\\eta)}{P_0(\\Lambda=\\eta)}.\\] 连续且门限无质量时直接调尾概率。若 \\(p_0=0<p_1\\)，该点可无偿纳入报警区，两者都为零的点无关。若禁止随机化，未必能达到预算等号。"
            },
            {
              "number": "07.03.04",
              "title": "为什么高似然比区域应优先报警",
              "body": "用 \\(\\varphi(y)\\in[0,1]\\) 表示给定观测后的报警概率。记上述恰好用完预算的规则为 \\(\\varphi_*\\)，任选另一可行规则 \\(\\varphi\\)。当 \\(p_1-\\eta p_0>0\\) 时前者取一，负时取零，所以处处有 \\[(\\varphi_*-\\varphi)(p_1-\\eta p_0)\\ge0.\\] 对观测积分（离散情形求和），用 \\(\\Delta\\) 表示前者减后者，得到 \\[\\Delta P_{\\mathrm D}\\ge\\eta\\,\\Delta P_{\\mathrm{FA}}\\ge0.\\] 最后一步用到了门限非负以及另一规则没有超出预算。等号处的随机化既能调节虚警率，也不破坏这个比较。"
            },
            {
              "number": "07.03.05",
              "title": "沿曲线读取可达到的工作点",
              "body": "**受试者工作特征曲线**（receiver operating characteristic curve，ROC）以虚警率为横轴、检测率为纵轴。图中的强、中、弱三档在 \\(H_0\\) 下概率依次是 \\((0.1,0.3,0.6)\\)，在 \\(H_1\\) 下是 \\((0.5,0.4,0.1)\\)。按比值从高到低纳入，每段的斜率正好是该档的似然比。顶点间的线段可由边界随机化实现。若两分布有相同支撑且彼此绝对连续，零虚警只容许零检测。预算为一时总报警即可。若两分布相同，所有检验均满足 \\(P_{\\mathrm D}=P_{\\mathrm{FA}}\\)。"
            }
          ],
          "examples": [
            {
              "prompt": "沿用图中三档。取 \\(\\pi_1=0.2\\)，\\(C_{00}=C_{11}=1\\)，\\(C_{10}=3\\)，\\(C_{01}=6\\)。哪些观测要报警？算平均代价与报警后信号为真的概率。",
              "solution": "三档似然比分别为 \\(5,4/3,1/6\\)。虚警和漏检的增量是二和五，故 \\(\\eta_B=0.8\\times2/(0.2\\times5)=1.6\\)。只报强档，虚警率 \\(0.1\\)，检测率 \\(0.5\\)。每次至少支付一，虚警另付二、概率为 \\(0.8\\times0.1\\)，漏检另付五、概率为 \\(0.2\\times0.5\\)。平均代价为 \\[1+0.16+0.50=1.66.\\] 报警概率为 \\(0.08+0.10=0.18\\)，其中真信号占 \\(0.10/0.18=5/9\\)。"
            },
            {
              "prompt": "同样三档，改为要求虚警率不超过 \\(0.2\\)，允许随机化。能否把所有中档都纳入？若只准按档位作确定判决，最好能达到多少？",
              "solution": "强档全报已用去 \\(0.1\\)，连中档全报会达到 \\(0.4\\)。在似然比为 \\(4/3\\) 的中档，以 \\((0.2-0.1)/0.3=1/3\\) 的概率报警，弱档不报。此时 \\(P_{\\mathrm D}=0.5+0.4/3=19/30\\)，漏检率为 \\(11/30\\)。若每档只能全收或全拒，中、弱任一档单独就超过预算，故只报强档最优，检测率为 \\(0.5\\)。"
            }
          ],
          "example": "沿用图中三档。取 \\(\\pi_1=0.2\\)，\\(C_{00}=C_{11}=1\\)，\\(C_{10}=3\\)，\\(C_{01}=6\\)。哪些观测要报警？算平均代价与报警后信号为真的概率。",
          "mistake": "贝叶斯门限由先验和代价决定，NP 门限由无信号分布和虚警预算决定。对未知信号强度或未知噪声参数构成的复合假设，直接代入估计值通常不再享有上述简单假设的最优性保证。",
          "diagram": "spectral-hypothesis-testing"
        },
        {
          "id": "stat-signal-spectral-detection-matched-filter",
          "title": "匹配滤波器与高斯噪声检测",
          "english": "Matched filtering and Gaussian detection",
          "number": "07.04",
          "definition": "已知脉冲的形状、幅度和到达时刻，如何把多次采样合成一个报警依据？**匹配滤波器**（matched filter）选取线性权重，使指定采样时刻的输出信噪比最大。先看实列向量，\\(H_0\\) 下 \\(\\boldsymbol y=\\boldsymbol n\\)，\\(H_1\\) 下 \\(\\boldsymbol y=\\boldsymbol s+\\boldsymbol n\\)，模板 \\(\\boldsymbol s\\ne0\\)。两种假设的噪声均为零均值高斯向量，协方差同为已知正定矩阵 \\(C\\)。解出权重 \\(\\boldsymbol q\\) 后，投影 \\(T\\) 就包含判决所需的信息。图中将投影除以噪声标准差 \\(d\\)。",
          "formula": "\\[C\\boldsymbol q=\\boldsymbol s,\\quad T=\\boldsymbol q^{\\mathsf T}\\boldsymbol y\\]\\[d^2=\\boldsymbol s^{\\mathsf T}\\boldsymbol q,\\quad d>0\\]\\[\\ln\\Lambda=T-\\frac{d^2}{2}\\]",
          "sections": [
            {
              "number": "07.04.01",
              "title": "白噪声中为什么要倒序",
              "body": "若 \\(C=\\sigma^2 I\\)，则 \\(\\boldsymbol q=\\boldsymbol s/\\sigma^2\\)，计算内积再按噪声方差缩放即可。对长度 \\(L\\) 的实模板，取 \\(h[k]=s[L-1-k]\\)，区间外置零。卷积在 \\(L-1\\) 拍的值为 \\[\\sum_{k=0}^{L-1}h[k]y[L-1-k]\\]\\[=\\sum_{n=0}^{L-1}s[n]y[n]=\\sigma^2 T.\\] 卷积本身反向读入，故预先倒序使对应样本对齐。复模板的相关器需共轭倒序。已知相位的圆对称复高斯噪声检测取加权内积的实部，不能照搬下文实高斯的方差约定。"
            },
            {
              "number": "07.04.02",
              "title": "有色噪声中同时白化数据和模板",
              "body": "若 \\(C=BB^{\\mathsf T}\\) 为乔列斯基分解，解 \\(B\\boldsymbol u=\\boldsymbol y\\) 和 \\(B\\boldsymbol v=\\boldsymbol s\\)。这种**白化**（whitening）使变换后的噪声协方差为单位阵，且 \\[\\boldsymbol v^{\\mathsf T}\\boldsymbol u=T,\\qquad \\|\\boldsymbol v\\|^2=d^2.\\] 只白化数据会错配模板。对白化后的向量使用权重 \\(\\boldsymbol a\\ne0\\)，由柯西–施瓦茨不等式 \\[\\frac{|\\boldsymbol a^{\\mathsf T}\\boldsymbol v|^2}{\\|\\boldsymbol a\\|^2}\\le\\|\\boldsymbol v\\|^2.\\] 取与模板同向的权重即可达到上界。这个最大输出信噪比结论只需二阶条件。实现时用三角方程求解，无需显式求逆。"
            },
            {
              "number": "07.04.03",
              "title": "从投影分布算虚警与检测率",
              "body": "白化后两高斯密度的归一化因子相同，对数似然比是两项平方距离之差 \\[\\tfrac12\\big(\\|\\boldsymbol u\\|^2-\\|\\boldsymbol u-\\boldsymbol v\\|^2\\big).\\] 展开得到 \\(T-d^2/2\\)，所以正的似然比门限 \\(\\eta\\) 对应 \\(T>\\ln\\eta+d^2/2\\)。在两种假设下 \\(T\\) 的方差都是 \\(\\boldsymbol q^{\\mathsf T}C\\boldsymbol q=d^2\\)，均值分别为零与 \\(d^2\\)。令 \\(Z=T/d\\)，以 \\(Z>h\\) 报警。记 \\(\\Phi\\) 为标准正态分布函数，则 \\[P_{\\mathrm{FA}}=1-\\Phi(h)\\]\\[P_{\\mathrm D}=1-\\Phi(h-d).\\] 固定 \\(0<\\alpha<1\\) 时取 \\(h=\\Phi^{-1}(1-\\alpha)\\)。图中同一门限右边的两片面积分别给出虚警率和检测率。"
            },
            {
              "number": "07.04.04",
              "title": "协方差变化或到达时刻未知时",
              "body": "若两假设的正定协方差不同，高斯对数似然比一般保留二次项和行列式项。若共同协方差奇异，先检查模板在零噪声子空间中的投影。投影非零时理想模型可以无误区分，否则在有噪声的支撑子空间内求解。若协方差由训练数据估计，需用独立无信号记录重新校验门限。搜索多个时延再取最大值也会改变虚警率。例如 \\(m\\) 个独立位置各以概率 \\(\\alpha\\) 虚警，至少一处误报的概率为 \\(1-(1-\\alpha)^m\\)。重叠位置通常相关，不能直接使用独立公式。"
            }
          ],
          "examples": [
            {
              "prompt": "白噪声每点方差为二，模板 \\(\\boldsymbol s=(1,2,-1)^{\\mathsf T}\\)，收到 \\(\\boldsymbol y=(2,1,0)^{\\mathsf T}\\)。若先验相等且两种误判的代价增量相等、均为正，应怎样判？",
              "solution": "倒序抽头为 \\((-1,2,1)\\)。在下标二处，输出为 \\((-1)0+2(1)+1(2)=4\\)。除以方差二得 \\(T=2\\)，而 \\(d^2=(1+4+1)/2=3\\)。对数似然比为 \\(2-3/2=0.5\\)，高于 \\(\\ln1=0\\)，故判有信号。若直接用卷积输出比较，门限也要乘二，得到三。"
            },
            {
              "prompt": "设两拍噪声方差均为一，协方差为 \\(0.6\\)。模板为 \\((1.6,0)^{\\mathsf T}\\)，观测为 \\((1.2,-0.4)^{\\mathsf T}\\)。在单次虚警预算 \\(0.05\\) 下如何判？与只看第一拍比较。",
              "solution": "解 \\(q_1+0.6q_2=1.6\\) 与 \\(0.6q_1+q_2=0\\)，得到 \\(\\boldsymbol q=(2.5,-1.5)^{\\mathsf T}\\)。于是 \\(d^2=1.6(2.5)=4\\)，\\(T=3+0.6=3.6\\)，\\(Z=1.8\\)。门限 \\(h\\approx1.64485\\)，故报警。检测率为 \\(\\Phi(2-h)\\approx0.63876\\)。只看第一拍时噪声标准差为一，观测 \\(1.2\\) 低于同一标准化门限，检测率仅 \\(\\Phi(1.6-h)\\approx0.48211\\)。第二拍虽没有信号，却能帮助估计第一拍的噪声。"
            }
          ],
          "example": "白噪声每点方差为二，模板 \\(\\boldsymbol s=(1,2,-1)^{\\mathsf T}\\)，收到 \\(\\boldsymbol y=(2,1,0)^{\\mathsf T}\\)。若先验相等且两种误判的代价增量相等、均为正，应怎样判？",
          "mistake": "最大输出信噪比与最小判决风险是不同目标。共同协方差的高斯平移模型把它们联系起来。噪声非高斯时，线性匹配仍可使上述信噪比最大，但一般不能保证在所有检测器中最优。",
          "diagram": "spectral-matched-filter"
        }
      ],
      "codingExamples": [
        {
          "title": "用两段重叠数据核对单边谱面积",
          "language": "python",
          "intro": "将下列代码保存为 welch.py，用 Python 3.8 或更高版本运行 python welch.py。只用标准库。直接算四点变换，便于逐格对照第一个算例。",
          "code": "from cmath import exp, pi\n\nx = [1, 0, -1, 0, 3, 0]\nfs = 8  # 采样率，赫兹\nw = [1, 1, 1, 1]  # 矩形窗\nL = len(w)\nhop = 2  # 段起点间距\nU = sum(v*v for v in w)\nbins = range(L//2 + 1)\np = [0.0 for k in bins]\nm = 0  # 完整段计数\nend = len(x) - L + 1\nfor a in range(0, end, hop):\n    m += 1\n    for k in bins:\n        z = 0j  # 复数累加\n        for n in range(L):\n            t = -2j*pi*k*n/L\n            y = w[n]*x[a+n]\n            z += y*exp(t)\n        v = abs(z)**2/(fs*U)\n        if 0 < 2*k < L:\n            v *= 2  # 合并负频\n        p[k] += v\n\np = [v/m for v in p]\nfor k in bins:\n    f = k*fs/L  # 格点频率\n    print(f, round(p[k], 4))\narea = sum(p)*fs/L\nprint('面积', round(area, 4))\n",
          "explanation": [
            "前三行的两列为频率（赫兹）和平均单边谱密度（伏平方每赫兹）。这里只处理实数据，变换长度等于段长，不去均值。",
            "中间格的两段功率密度分别是 0.25 和 1。相加后除以段数，得到 0.625。直流和最高格都没有镜像伙伴。",
            "把步长改成四再运行，末尾两点不足一段会被跳过，面积降到 0.5 伏平方。"
          ],
          "output": "0.0 0.0625\n2.0 0.625\n4.0 0.0625\n面积 1.5\n"
        },
        {
          "title": "用第二拍消除可预测的噪声",
          "language": "python",
          "intro": "保存为 detect.py，使用 Python 3.8 或更高版本运行 python detect.py。沿用最后一题的已知相关系数和单位方差，比较相同虚警率下的两种判决。",
          "code": "import statistics as st\nfrom math import sqrt\n\ng = st.NormalDist()\nr = 0.6  # 噪声相关系数\nx, y = 1.2, -0.4\ns = 1.6  # 第一拍信号\na = 0.05  # 虚警预算\nh = g.inv_cdf(1-a)\nb = sqrt(1-r*r)  # 残差标准差\nz = (x-r*y)/b\nd = s/b  # 标准化均值差\nprint('门限', round(h, 5))\n\ndef test(t, gap):\n    pd = g.cdf(gap-h)\n    alarm = t > h  # 单次判决\n    print(alarm, round(pd, 5))\n\ntest(z, d)  # 利用相关\ntest(x, s)  # 仅用首拍\n",
          "explanation": [
            "第二拍只含噪声。用第一拍减去第二拍的 0.6 倍，噪声方差变成 0.64，信号仍为 1.6。再除以 0.8 即得到正文的标准化投影。",
            "每行布尔值是这一次的判决，后面的数是有信号条件下的理论检测率。一次报警本身无法估计检测率。",
            "把相关系数设为零，两行会完全相同。这里只允许相关系数的绝对值小于一，等于一时残差标准差为零。"
          ],
          "output": "门限 1.64485\nTrue 0.63876\nFalse 0.48211\n"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-rtl-fpga",
      "chapterTitle": "RTL 设计与 FPGA 验证",
      "intro": "如果输入中途停了一拍，下一次加法应该用哪两个数？本章用 SystemVerilog 设计一个字节配对器。它只接收有效字节，每收齐两个就给出九位和。先从寄存器画出选择逻辑，再读仿真波形、拆开控制与运算，最后估算速度和 FPGA 资源。章末两份源文件可以直接配套运行。",
      "lessons": [
        {
          "id": "digital-electronics-rtl-fpga-rtl-semantics",
          "title": "可综合 HDL 与寄存器传输级描述",
          "english": "Synthesizable SystemVerilog and register-transfer semantics",
          "number": "06.01",
          "definition": "输入依次为 250、200、13，中间一拍无效。电路怎样记住 250，又跳过 200？**寄存器传输级**（register-transfer level，RTL）描述在约定的时钟边沿保存哪些值，以及两次边沿之间如何计算。SystemVerilog 是一种**硬件描述语言**（hardware description language，HDL），也能编写驱动和检查电路的仿真程序。先沿图中的反馈线走一圈。",
          "formula": "令 \\(q_k\\) 为第 \\(k\\) 个上升沿后的寄存器值，\\(x\\) 为下一沿前稳定的输入。用 \\(d\\) 表示组合逻辑算出的候选值。在复位无效时，保存条件成立则 \\(d=x\\)，否则 \\(d=q_k\\)。若下一沿复位无效，\\[q_{k+1}=d.\\]本例同步复位有效时，复位优先，\\(q_{k+1}=0\\)。这个离散模型假定时序已满足，不描述门延迟。",
          "sections": [
            {
              "number": "06.01.01",
              "title": "从端口读出电路边界",
              "body": "章末的 pair_sum 用 **模块**（module）封装电路，**端口**（port）给出方向和位宽。input wire [7:0] x 是外部驱动的八位无符号输入，output logic [8:0] sum 是过程写入的九位输出变量。测试平台里的 .x(x) 左边是模块端口名，括号里是外部信号名。实例化两次通常表示两份并行硬件，最终实现仍可被综合器优化。"
            },
            {
              "number": "06.01.02",
              "title": "区分连接、取值和存储",
              "body": "wire 声明**线网**（net），其值由驱动源决定，普通 wire 能解析多个驱动。logic 是**四态**（four-state）数据类型，允许 0、1、未知 X 和高阻 Z。模块内部单独用 logic 声明变量，wire logic 则明确声明承载该类型的线网。本例用一个过程写一个变量。未初始化的四态变量通常从 X 开始，无驱动的普通 wire 为 Z。X 可暴露漏复位等问题，不能把它当作芯片上可存储的第三种逻辑电平。"
            },
            {
              "number": "06.01.03",
              "title": "让组合输出在每条路径上都有值",
              "body": "always_comb 表达组合意图，仿真开始会执行一次，并按语言规则推导敏感集。章末先用阻塞赋值 save = 1'b0 和 emit = 1'b0 给出默认值，再根据输入覆盖其中一个。**阻塞赋值**（blocking assignment）在这里立即更新左值，块内后面的语句能读到新值。先算中间量再使用，避免依赖同一块写出的量再次触发自己。简单连线也可以用连续赋值 assign。"
            },
            {
              "number": "06.01.04",
              "title": "同样少写一个分支，硬件为何不同",
              "body": "若组合块只写 if (save) d = x，条件为假时 d 必须保留旧值，可能推断出电平敏感的**锁存器**（latch），工具也可能直接报错。先写 d = q，再条件覆盖，未选中时就有来自寄存器的明确反馈。章末将这个选择写在 always_ff @(posedge clk) 内，未使能时 first 在该沿保持，对应触发器使能或反馈选择器。"
            },
            {
              "number": "06.01.05",
              "title": "两个寄存器在同一沿看见什么",
              "body": "对边沿触发的状态使用**非阻塞赋值**（nonblocking assignment，NBA）。执行 a <= x 和 b <= a 时先求各自右值，左值稍后在当前时间槽的 NBA 区更新，因此 b 收到旧 a。若在同一块按此顺序都改用阻塞赋值，b 将读到新 a。这里的选用规则是设计约定，赋值符号本身不能判定硬件类型。always_ff 限定一个事件控制，所写变量不得由其他过程另写。"
            }
          ],
          "examples": [
            {
              "prompt": "两个八位寄存器初值分别为 \\(a=2\\)、\\(b=9\\)。连续两沿输入 7、4。按上文两条非阻塞赋值，各沿后是什么？若把两行交换呢？",
              "solution": "第一沿采到输入 7 和旧值 2，故 \\((a,b)=(7,2)\\)。第二沿得到 \\((4,7)\\)。交换这两条非阻塞语句不会改变各自采到的值。若按原顺序用阻塞赋值，两沿分别为 \\((7,7)\\)、\\((4,4)\\)，级间的寄存效果丢失。"
            }
          ],
          "example": "两个八位寄存器初值分别为 \\(a=2\\)、\\(b=9\\)。连续两沿输入 7、4。按上文两条非阻塞赋值，各沿后是什么？若把两行交换呢？",
          "mistake": "仿真器按事件执行模型，**综合**（synthesis）把受支持的描述转换为硬件网络。测试时钟里的 #5、文件输出和终止仿真的任务不构成本例的硬件。某些器件支持特定初始化方式，也不能据此把任意 initial 测试流程送去综合。",
          "diagram": "rtl-pair-rtl-semantics"
        },
        {
          "id": "digital-electronics-rtl-fpga-testbench",
          "title": "时钟、复位、断言与自检 testbench",
          "english": "Self-checking SystemVerilog testbench",
          "number": "06.02",
          "definition": "图中的 done 在 35 ns 拉高，终端却在 36 ns 才打印结果。多出来的时间在哪里？**测试平台**（testbench）负责向**被测设计**（design under test，DUT）施加激励，按事先写好的规则核对响应。这里把驱动、采样、核对分开安排，以便每条日志都能对应到唯一的上升沿。",
          "formula": "设时钟周期为 \\(T=10\\,\\mathrm{ns}\\)，从低电平开始。令 \\(k=0,1,\\ldots\\) 表示测试序号，从零计数。驱动、上升沿和核对时刻分别为\\[t_d=kT\\]\\[t_e=t_d+T/2\\]\\[t_c=t_e+1\\,\\mathrm{ns}.\\]首组在零时刻给出，其后在下降沿驱动。多等的 \\(1\\,\\mathrm{ns}\\) 是本零延迟 RTL 仿真的观察余量。",
          "sections": [
            {
              "number": "06.02.01",
              "title": "把复位当作要检验的输入",
              "body": "本例的**同步复位**（synchronous reset）为高有效，只有上升沿采到 rst 为 1 才清零。首沿同时给出有效的 99，应被丢弃。到 75 ns 已暂存 42，80 ns 同时给出复位和 88，检查 85 ns 上升沿后旧和及半对是否都被清除。若复位脉冲完全落在两上升沿之间，可能一次也采不到。"
            },
            {
              "number": "06.02.02",
              "title": "为什么上升沿立刻读会出错",
              "body": "若测试平台与 DUT 都在上升沿活动区写、读同一输入，结果可能取决于进程执行次序，这叫**竞争**（race）。即使激励已稳定，若在该沿的活动区直接读取输出，也会读到本拍 NBA 更新前的旧值。普通模块里的 #0 只推迟到当前时间槽的非活动区，仍早于 NBA。章末在下降沿换数据，在上升沿后 #1 读输出，且早于下次驱动。门级仿真须按实际延迟重新安排。"
            },
            {
              "number": "06.02.03",
              "title": "让错误能自动停止测试",
              "body": "**断言**（assertion）表达必须成立的条件。这里用等价的过程检查，给每一步预先填入期望的 done 和 sum。用 !== 做四态精确不等比较，任何实测的 X 或 Z 与已知期望都不相等，随即执行 $fatal。若用 !=，遇到未知位可能只得到 X，if 不会把 X 当作真。每个空拍也核对旧和，另设超时以捕获时钟停摆。"
            },
            {
              "number": "06.02.04",
              "title": "沿波形追踪一次配对",
              "body": "15 ns 收到 250，have 置位。20 ns 撤掉 valid，虽然数据改成 200，25 ns 仍保持半对。30 ns 把 valid 拉高并送入 13，35 ns 提交和，36 ns 读到 263。45 ns 接受下一对的首项，done 降低，sum 仍为 263。图中的输出跳变画在上升沿处，图上没有另加一个硬件延时。"
            },
            {
              "number": "06.02.05",
              "title": "异步复位和断言的适用边界",
              "body": "**异步复位**（asynchronous reset）可在时钟沿之外起作用。实际设计还要检查复位释放相对时钟的恢复与移除时间，常按时钟域同步释放。若改用普通时钟触发的并发断言，要按当前时间槽预采样区的值重写预期关系，不能照搬沿后读数。不同仿真器对并发断言及四态的支持有差异，本例只用过程检查。"
            }
          ],
          "examples": [
            {
              "prompt": "在 30 ns 送入第二项后，若直接在 35 ns 的上升沿活动区打印 done 和 sum，会看到什么？这能判定加法器有错吗？",
              "solution": "上一拍留下的 done 和 sum 都为 0。该沿的非阻塞更新尚未提交，读取这两个旧值符合调度规则。到 36 ns 再核对，值分别为 1 和 263。若此时仍为零，再回查复位、输入有效位与保存的首项。"
            }
          ],
          "example": "在 30 ns 送入第二项后，若直接在 35 ns 的上升沿活动区打印 done 和 sum，会看到什么？这能判定加法器有错吗？",
          "mistake": "只看最后一次求和会漏掉提前发出的 done，也无法分辨“结果恰好为零”和“未产生结果”。仿真通过只说明所施加的激励满足这些检查，不能推出所有输入序列或物理时序都正确。",
          "diagram": "rtl-pair-testbench"
        },
        {
          "id": "digital-electronics-rtl-fpga-datapath",
          "title": "数据通路和控制路径实现",
          "english": "Datapath and finite-state control",
          "number": "06.03",
          "definition": "若把每两个时钟沿分为一组，空拍就会把配对关系打乱。可以只记“手里是否已有一项”。**数据通路**（datapath）保存首项、执行加法并寄存结果，**控制路径**（control path）根据当前状态和输入决定何时写入。图中两条写使能正是二者之间的接口。",
          "formula": "令 \\(h\\) 为沿前的 have，\\(v\\) 为 valid，\\(r\\) 为 rst。对已知的二值控制量，接受条件为 \\(a=\\neg r\\land v\\)。首项写使能 \\(s\\) 和求和写使能 \\(e\\) 满足\\[s=a\\land\\neg h\\]\\[e=a\\land h.\\]非复位时下一状态 \\(h^+=h\\oplus v\\)，完成标志 \\(d^+=e\\)。复位时两者清零。",
          "sections": [
            {
              "number": "06.03.01",
              "title": "用两个状态规定接收顺序",
              "body": "**有限状态机**（finite-state machine，FSM）以有限个状态概括对未来仍有用的历史。这里 have 为 0 表示等首项，为 1 表示等次项。每个有效沿切换一次，空拍原地等待。复位从任一状态回到等首项。本接口没有 ready，发送方连续两拍保持 valid 为高就会被接收两次，即使 x 没变。"
            },
            {
              "number": "06.03.02",
              "title": "控制信号何时有效",
              "body": "save 和 emit 是组合信号，取决于沿前的 have、rst 和 valid。save 有效时只装载 first，emit 有效时只写 sum。两个条件互斥，因为 \\(h\\land\\neg h=0\\)。done 每沿都接收 emit 的采样值。沿后 have 改变，emit 可以立即重算，因此在波形上看到 emit 已低而 done 为高完全合理。"
            },
            {
              "number": "06.03.03",
              "title": "从最大和反推位宽",
              "body": "八位无符号数的最大值是 \\(2^8-1=255\\)。两项的最大和为 \\(510\\)，八位装不下，九位能表示到 \\(511\\)。章末用 {1'b0, first} 和 {1'b0, x} 各在高位补一个零再相加，使保留进位的意图清楚。若数据是有符号补码，必须重新分析范围、符号扩展和表达式的有符号性。"
            },
            {
              "number": "06.03.04",
              "title": "一条可逐拍核对的性质",
              "body": "从最近一次复位后数起，令 \\(n\\) 为已接受的字节数。每次接受都翻转状态，每两次接受完成一对，故 \\(h=n\\bmod 2\\)，累计完成数为 \\(\\lfloor n/2\\rfloor\\)。这条性质只看输入历史，适合另写参考模型。sum 在无新结果时保持，接收方只在 done 有效时把它算作一笔新结果。"
            }
          ],
          "examples": [
            {
              "prompt": "复位后连续送入 8、4、90、7、6，相应有效位为 1、0、1、1、1。哪些沿后能读取新结果？",
              "solution": "删除无效项 4，得到 8、90、7、6。第 3 沿后输出 \\(8+90=98\\)，第 4 沿后仍为 98 但 done 为低，第 5 沿后输出 \\(7+6=13\\)。共接受四项，最终回到等首项。"
            },
            {
              "prompt": "将加法改为 {1'b0, (first + x)}。当输入为 250 和 13 时，为什么九位输出也可能只有 7？",
              "solution": "拼接内部的加法操作数均为八位，该子表达式的宽度由自身确定，先进位截断，得到 \\(263\\bmod256=7\\)。再向高位补零无法找回已丢失的进位。用章末自检运行此改动会在第 4 次检查失败。"
            }
          ],
          "example": "复位后连续送入 8、4、90、7、6，相应有效位为 1、0、1、1、1。哪些沿后能读取新结果？",
          "mistake": "只在 emit 有效时写 done 为 1，却忘了其他拍写 0，触发器就会继续保持 1。与 sum 不同，done 表示这次是否完成，必须逐拍刷新。",
          "diagram": "rtl-pair-datapath"
        },
        {
          "id": "digital-electronics-rtl-fpga-pipeline-rtl",
          "title": "数据通路流水化、时序与资源复用",
          "english": "Pipeline latency, throughput and resource sharing",
          "number": "06.04",
          "definition": "能否在一个结果完成前启动下一次运算？先换成每拍可并行送入一对数的接口，计算两数相加再乘以 3。**流水线**（pipeline）用寄存器隔开运算级，让不同数据同时处于不同阶段。图中每列是一段时钟周期，字母跟随同一对数据移动，横线标记无效位置。",
          "formula": "以输入寄存器接受到输出寄存器写入为界，间隔 \\(L\\) 个周期称为**延迟**（latency）的拍数。**启动间隔**（initiation interval，\\(I\\)）是相邻两笔输入最少间隔的周期数。周期为 \\(T\\)，满载、无停顿且每笔只出一个结果时，延迟时间 \\(D\\) 和稳态**吞吐量**（throughput）\\(R\\) 为\\[D=LT\\]\\[R=\\frac{1}{IT}.\\]从首笔接受至第 \\(N\\) 笔输出共需 \\(L+(N-1)I\\) 个周期，\\(N\\ge1\\)。",
          "sections": [
            {
              "number": "06.04.01",
              "title": "沿着同一笔数据数边沿",
              "body": "设输入寄存器在沿 0 收到 A，第一段做加法，沿 1 把和存入中间寄存器，同时接收 B。第二段计算三倍，沿 2 输出 A，此时第一段已算完 B。沿 3 输出 B。这里 \\(L=2\\)、\\(I=1\\)。两项均为无符号字节，和需九位，三倍最大为 \\(1530\\)，输出需十一位。"
            },
            {
              "number": "06.04.02",
              "title": "让有效位和数据一起前进",
              "body": "输入寄存器的有效位为 vin_q，中间和输出有效位分别为 vm、vo。在同一个 always_ff 的非复位分支写 vm <= vin_q 与 vo <= vm，数据寄存器按相同边界推进。沿 2 没有新输入，沿 4 就不应报告结果。这样的空位叫**气泡**（bubble）。全局暂停若冻结数据，也要冻结对应有效位和事务标记，并约定暂停时不重复取走输出。"
            },
            {
              "number": "06.04.03",
              "title": "用最长一段估算周期",
              "body": "设各级最大组合延迟（含布线）为 \\(p_i\\)，统一的寄存器时钟到输出、建立时间与时钟裕量合计为 \\(b\\)。在单时钟、单周期路径的简化预算下，\\[T\\ge b+\\max_i p_i.\\]若两段分别耗时 4 ns 和 3 ns，\\(b=1\\,\\mathrm{ns}\\)，未切分需 8 ns，切分后需 5 ns。此时单笔从 8 ns 变为 10 ns，稳态却可每 5 ns 交付一笔。实际仍须检查最短路径的保持时间。"
            },
            {
              "number": "06.04.04",
              "title": "分清运算限制和接口限制",
              "body": "回到章末的单字节接口。连续有效时一对数据也要占两拍，完成间隔至少为两拍。给加法器再加一级寄存器不能把输入速率变成每拍一对。若另一设计每笔要做两次独立乘法，却只配一个每拍接收一次的乘法器，平均每笔至少占两个发射槽。复用可节省乘法器，但要增加选择、暂存与控制。"
            }
          ],
          "examples": [
            {
              "prompt": "图中的双输入流水线改为连续接收 5 对，\\(T=5\\,\\mathrm{ns}\\)。从首笔接受到最后一笔输出要多久？稳态每秒可输出多少对？",
              "solution": "沿 0 至 4 接收，沿 2 至 6 输出。首尾相隔 \\(2+4=6\\) 拍，即 \\(30\\,\\mathrm{ns}\\)。满载稳态每 \\(5\\,\\mathrm{ns}\\) 一对，即每秒 \\(2\\times10^8\\) 对。短批次的总时间包含填充等待，不能直接套稳态速率。"
            }
          ],
          "example": "图中的双输入流水线改为连续接收 5 对，\\(T=5\\,\\mathrm{ns}\\)。从首笔接受到最后一笔输出要多久？稳态每秒可输出多少对？",
          "mistake": "增加寄存器可能增加时钟开销，最长的一段仍会限制频率。给数据多插一级但沿用原来的有效位，还会把结果配给错误的事务。章末配对器与图中的双输入流水线使用不同接口，不能共用延迟数字。",
          "diagram": "rtl-pair-pipeline-rtl"
        },
        {
          "id": "digital-electronics-rtl-fpga-fpga",
          "title": "LUT、触发器、BRAM、DSP 块及综合映射",
          "english": "FPGA technology mapping and implementation reports",
          "number": "06.05",
          "definition": "把 pair_sum 交给**现场可编程门阵列**（field-programmable gate array，FPGA）的工具链，报告中会出现多少个寄存器？先数需要跨拍保留的位，再看**技术映射**（technology mapping）如何把逻辑落实到目标器件提供的资源。图的上半部对应本例，下半部列出扩展设计才可能用到的资源。",
          "formula": "**触发器**（flip-flop，FF）按边沿存一位。按 first、have、sum、done 的顺序，本例 RTL 声明的状态位总数为\\[8+1+9+1=19.\\]对理想的单输出 \\(K\\) 输入**查找表**（look-up table，LUT），每种输入组合选一位，真值表需 \\(2^K\\) 位。两种计数口径不同，都不能直接当作布局后的逻辑单元数。",
          "sections": [
            {
              "number": "06.05.01",
              "title": "从加法器追到进位链",
              "body": "save 和 emit 可由小规模布尔函数实现。加法的每一位需要处理本位输入和低位进位，常见 FPGA 提供专用进位链，配合 LUT 实现快速加法。first 和 sum 的保持可能利用触发器自带使能，也可能需要选择逻辑。综合器还可能删去常量位或复制寄存器，应从网表和分层利用率报告查实际去向。"
            },
            {
              "number": "06.05.02",
              "title": "缓存何时适合块存储器",
              "body": "若把一个首项扩展为多路缓存，**块随机存取存储器**（block RAM，BRAM）可提供片上存储阵列。设深度为 \\(M\\) 个字，字宽为 \\(W\\) 位，每块可用容量为 \\(C\\) 位。只看容量时块数下界为\\[\\left\\lceil MW/C\\right\\rceil.\\]综合推断还取决于读延迟、端口数量、宽深组合和同址读写行为。要求异步读或一拍清空整个数组，可能无法映射到目标同步存储块。"
            },
            {
              "number": "06.05.03",
              "title": "乘法何时值得占用专用块",
              "body": "**数字信号处理块**（digital signal processing block，DSP）常集成乘法器、加法器及可选寄存器。上一节的三倍也可用左移一位再加原数实现，位宽要先扩到十一位。常数乘法可能被化简，小加法也可以留在普通逻辑中。若换成可变系数乘加，再结合符号、位宽、流水级与资源余量比较实现报告。"
            },
            {
              "number": "06.05.04",
              "title": "分三步判断设计能否上板",
              "body": "先用测试平台验证功能，再把 pair_sum 单独设为综合顶层，指定器件并检查锁存器、多驱动、位宽及资源报告。最后设置真实时钟和输入输出约束，完成布局布线，检查未约束路径以及建立、保持裕量。测试平台的 #5 不会给实现工具创建时钟约束。若要接异步按键，还须另做同步和消抖，不能直接把按键当作本章的同步 valid。"
            }
          ],
          "examples": [
            {
              "prompt": "一块假想存储器每块只能配为 \\(512\\times36\\) 或 \\(1024\\times18\\)。单端口缓存要求 \\(1024\\times20\\)，每拍读或写一个完整字，不倍频。最低需几块？",
              "solution": "容量为 \\(20\\,480\\) 位，每块 \\(18\\,432\\) 位，故至少两块。两块都取 \\(1024\\times18\\)，共享地址与使能，一块放低 18 位，另一块放高 2 位，即可达到下界。有效容量占比为 \\(20/36\\approx55.6\\%\\)。"
            },
            {
              "prompt": "同一器件改为 \\(600\\times24\\)，容量计算说一块已足够。能否只用一块直接实现？",
              "solution": "总量 \\(14\\,400\\) 位虽能装下，但 36 位模式深度只有 512，另一模式宽度只有 18。若每个逻辑字都要一次直接访问，一块不能满足，两块按宽度并联即可。"
            }
          ],
          "example": "一块假想存储器每块只能配为 \\(512\\times36\\) 或 \\(1024\\times18\\)。单端口缓存要求 \\(1024\\times20\\)，每拍读或写一个完整字，不倍频。最低需几块？",
          "mistake": "资源百分比低不保证时序满足，测试平台通过也不能证明已经使用 BRAM 或 DSP。本章的 19 位是 RTL 计数，存储块是给定模式下的算例，均未声称是某个器件的实测综合结果。",
          "diagram": "rtl-pair-fpga"
        }
      ],
      "codingExamples": [
        {
          "title": "一、保存首项并在配对时求和",
          "language": "systemverilog",
          "intro": "保存为 pair_sum.sv。所有输入与 clk 同域，rst 高有效，valid 为高且未复位的每个上升沿接收一个字节。done 为高的周期可以读出新和，接收方须能及时取走结果。",
          "code": "`timescale 1ns/1ps\nmodule pair_sum (\n    input  wire        clk, rst, valid,\n    input  wire  [7:0] x,\n    output logic       done,\n    output logic [8:0] sum\n);\n    logic have;            // 1 表示已经收到第一项\n    logic [7:0] first;\n    logic save, emit;\n\n    always_comb begin\n        save = 1'b0;       // 无效拍和复位拍都不接收\n        emit = 1'b0;\n        if (!rst && valid) begin\n            if (have) emit = 1'b1;\n            else      save = 1'b1;\n        end\n    end\n\n    always_ff @(posedge clk) begin\n        if (rst) begin     // 高有效同步复位，丢弃半对\n            have  <= 1'b0;\n            first <= 8'd0;\n            done  <= 1'b0;\n            sum   <= 9'd0;\n        end else begin\n            done <= emit;  // 每拍写入，防止完成标志粘连\n            if (save) begin\n                first <= x;\n                have  <= 1'b1;\n            end else if (emit) begin\n                sum  <= {1'b0, first} + {1'b0, x};\n                have <= 1'b0;\n            end            // 没写的寄存器保持原值\n        end\n    end\nendmodule\n",
          "explanation": [
            "先找跨拍保存的 first、have、sum、done，再读组合块如何产生 save 与 emit。同步复位在时钟沿清除全部四个寄存量。",
            "空拍保持首项和上一笔结果，完成位照常刷新。若接收方会暂停，需要增加握手和缓冲。"
          ]
        },
        {
          "title": "二、运行逐拍自检并导出波形",
          "language": "systemverilog",
          "intro": "另存为 tb_pair_sum.sv，与上一文件放在同一空目录。检查值按接口要求预先列出。测试平台作为仿真顶层，综合时只选前一个模块。",
          "code": "`timescale 1ns/1ps\nmodule tb_pair_sum;\n    logic clk = 1'b0;\n    logic rst, valid;\n    logic [7:0] x;\n    wire done;\n    wire [8:0] sum;\n    integer checks = 0;\n\n    pair_sum dut (\n        .clk(clk), .rst(rst), .valid(valid),\n        .x(x), .done(done), .sum(sum)\n    );\n    always #5 clk = ~clk;  // 周期 10 ns，仅用于仿真\n\n    task automatic step(\n        input logic r, v, input logic [7:0] data,\n        input logic want_done, input logic [8:0] want_sum\n    );\n        // 首组在零时刻给定，其余在下降沿驱动\n        if (checks != 0) @(negedge clk);\n        rst = r;\n        valid = v;\n        x = data;\n        @(posedge clk);\n        #1;               // 等本拍非阻塞更新完成再读\n        checks = checks + 1;\n        $display(\"t=%0d ns done=%b sum=%0d\", $time, done, sum);\n        if (done !== want_done || sum !== want_sum)\n            $fatal(1, \"step %0d expected %b %0d\",\n                   checks, want_done, want_sum);\n    endtask\n\n    initial begin\n        // 复位，有效，输入，预期完成，预期和\n        step(1, 1,  99, 0,   0); // 复位优先\n        step(0, 1, 250, 0,   0);\n        step(0, 0, 200, 0,   0); // 插入空拍\n        step(0, 1,  13, 1, 263);\n        step(0, 1, 255, 0, 263); // 立即开始下一对\n        step(0, 1, 255, 1, 510);\n        step(0, 0,   7, 0, 510);\n        step(0, 1,  42, 0, 510);\n        step(1, 1,  88, 0,   0); // 清掉 42 和旧结果\n        step(0, 1,   0, 0,   0);\n        step(0, 1,   0, 1,   0); // 零和也必须报告完成\n        step(0, 0,   9, 0,   0);\n        $display(\"PASS %0d checks\", checks);\n        $finish;\n    end\n\n    initial #150 $fatal(1, \"timeout\"); // 时钟停摆也会失败\nendmodule\n",
          "explanation": [
            "在 ModelSim Intel FPGA Starter Edition 2020.1 中实测。先执行 vlib work 创建工作库，再执行 vlog -sv pair_sum.sv tb_pair_sum.sv 编译。",
            "运行命令为 vsim -c -onfinish exit work.tb_pair_sum -do \"vcd file pair.vcd; vcd add -r /tb_pair_sum/dut/*; run -all\"，导出的 pair.vcd 可用波形查看器打开。下面保留控制台中全部 $display 行及其前缀。",
            "波形中 35 ns 和 55 ns 的上升沿分别写入 263 和 510。85 ns 清空待配对的 42，105 ns 两个零完成配对。对照晚 1 ns 打印的日志，最后一笔和虽为零，done 仍须拉高。",
            "可在支持相应语法的 Icarus Verilog 环境另试 iverilog -g2012 -s tb_pair_sum -o pair.vvp pair_sum.sv tb_pair_sum.sv，再执行 vvp pair.vvp。此路径未实测，命令只运行自检，不含 ModelSim 的波形导出指令。"
          ],
          "output": "# t=6 ns done=0 sum=0\n# t=16 ns done=0 sum=0\n# t=26 ns done=0 sum=0\n# t=36 ns done=1 sum=263\n# t=46 ns done=0 sum=263\n# t=56 ns done=1 sum=510\n# t=66 ns done=0 sum=510\n# t=76 ns done=0 sum=510\n# t=86 ns done=0 sum=0\n# t=96 ns done=0 sum=0\n# t=106 ns done=1 sum=0\n# t=116 ns done=0 sum=0\n# PASS 12 checks\n"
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
    },
    "random-lti-pipeline": {
      "caption": "固定 LTI 系统对每条随机输入执行同样的零状态卷积。输出的均值与二阶统计量随滤波器改变。",
      "body": "<rect x=\"16\" y=\"54\" width=\"76\" height=\"45\" rx=\"5\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><rect x=\"128\" y=\"54\" width=\"64\" height=\"45\" rx=\"5\" fill=\"#e1f3eb\" stroke=\"#94a3b8\"/><rect x=\"232\" y=\"54\" width=\"72\" height=\"45\" rx=\"5\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><path d=\"M92 76L128 76\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M128 76l-6 -4v8z\" fill=\"#64748b\"/><path d=\"M192 76L232 76\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M232 76l-6 -4v8z\" fill=\"#64748b\"/><text x=\"54\" y=\"73\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">输入</text><text x=\"54\" y=\"89\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">X[n]</text><text x=\"160\" y=\"73\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">LTI</text><text x=\"160\" y=\"89\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">h[n]</text><text x=\"268\" y=\"73\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">输出</text><text x=\"268\" y=\"89\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">Y[n]</text><text x=\"160\" y=\"30\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">确定性系统处理随机输入</text><text x=\"160\" y=\"127\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">均值与相关随滤波器变化</text>"
    },
    "random-lti-psd": {
      "caption": "算例：绿色是输入谱，蓝色是输出谱；蓝线在正负 π/2 处为零，角频率横轴与谱高等比例。",
      "body": "<path d=\"M33 119L307 119\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M33 119L33 19\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M33 119.0L307 119.0\" stroke=\"#dbe3eb\" fill=\"none\"/><text x=\"26\" y=\"123.0\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">0</text><path d=\"M33 85.66666666666667L307 85.66666666666667\" stroke=\"#dbe3eb\" fill=\"none\"/><text x=\"26\" y=\"89.66666666666667\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><path d=\"M33 52.33333333333334L307 52.33333333333334\" stroke=\"#dbe3eb\" fill=\"none\"/><text x=\"26\" y=\"56.33333333333334\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">2</text><path d=\"M33 19.0L307 19.0\" stroke=\"#dbe3eb\" fill=\"none\"/><text x=\"26\" y=\"23.0\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">3</text><text x=\"33.0\" y=\"135\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">−π</text><text x=\"101.5\" y=\"135\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">−π/2</text><text x=\"170.0\" y=\"135\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">0</text><text x=\"238.5\" y=\"135\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">π/2</text><text x=\"307.0\" y=\"135\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">π</text><polyline points=\"33.00,85.67 34.71,85.64 36.42,85.56 38.14,85.44 39.85,85.26 41.56,85.03 43.27,84.75 44.99,84.42 46.70,84.04 48.41,83.61 50.12,83.13 51.84,82.60 53.55,82.03 55.26,81.42 56.97,80.75 58.69,80.05 60.40,79.30 62.11,78.51 63.83,77.68 65.54,76.81 67.25,75.90 68.96,74.96 70.68,73.98 72.39,72.97 74.10,71.93 75.81,70.85 77.53,69.75 79.24,68.62 80.95,67.47 82.66,66.29 84.38,65.09 86.09,63.87 87.80,62.63 89.51,61.38 91.22,60.11 92.94,58.84 94.65,57.55 96.36,56.25 98.08,54.95 99.79,53.64 101.50,52.33 103.21,51.02 104.92,49.72 106.64,48.42 108.35,47.12 110.06,45.83 111.77,44.55 113.49,43.29 115.20,42.03 116.91,40.80 118.62,39.58 120.34,38.38 122.05,37.20 123.76,36.05 125.48,34.92 127.19,33.81 128.90,32.74 130.61,31.70 132.32,30.69 134.04,29.71 135.75,28.76 137.46,27.86 139.18,26.99 140.89,26.16 142.60,25.37 144.31,24.62 146.02,23.91 147.74,23.25 149.45,22.63 151.16,22.06 152.88,21.54 154.59,21.06 156.30,20.63 158.01,20.25 159.73,19.92 161.44,19.64 163.15,19.41 164.86,19.23 166.57,19.10 168.29,19.03 170.00,19.00 171.71,19.03 173.42,19.10 175.14,19.23 176.85,19.41 178.56,19.64 180.28,19.92 181.99,20.25 183.70,20.63 185.41,21.06 187.12,21.54 188.84,22.06 190.55,22.63 192.26,23.25 193.97,23.91 195.69,24.62 197.40,25.37 199.11,26.16 200.82,26.99 202.54,27.86 204.25,28.76 205.96,29.71 207.67,30.69 209.39,31.70 211.10,32.74 212.81,33.81 214.53,34.92 216.24,36.05 217.95,37.20 219.66,38.38 221.38,39.58 223.09,40.80 224.80,42.03 226.51,43.29 228.22,44.55 229.94,45.83 231.65,47.12 233.36,48.42 235.07,49.72 236.79,51.02 238.50,52.33 240.21,53.64 241.93,54.95 243.64,56.25 245.35,57.55 247.06,58.84 248.78,60.11 250.49,61.38 252.20,62.63 253.91,63.87 255.62,65.09 257.34,66.29 259.05,67.47 260.76,68.62 262.47,69.75 264.19,70.85 265.90,71.93 267.61,72.97 269.33,73.98 271.04,74.96 272.75,75.90 274.46,76.81 276.18,77.68 277.89,78.51 279.60,79.30 281.31,80.05 283.02,80.75 284.74,81.42 286.45,82.03 288.16,82.60 289.87,83.13 291.59,83.61 293.30,84.04 295.01,84.42 296.73,84.75 298.44,85.03 300.15,85.26 301.86,85.44 303.57,85.56 305.29,85.64 307.00,85.67\" fill=\"none\" stroke=\"#0f766e\" stroke-width=\"2.2\"/><polyline points=\"33.00,85.67 34.71,85.69 36.42,85.77 38.14,85.90 39.85,86.08 41.56,86.32 43.27,86.61 44.99,86.96 46.70,87.37 48.41,87.85 50.12,88.38 51.84,88.98 53.55,89.65 55.26,90.39 56.97,91.20 58.69,92.07 60.40,93.02 62.11,94.03 63.83,95.11 65.54,96.25 67.25,97.45 68.96,98.71 70.68,100.01 72.39,101.36 74.10,102.74 75.81,104.14 77.53,105.55 79.24,106.97 80.95,108.38 82.66,109.76 84.38,111.10 86.09,112.40 87.80,113.62 89.51,114.75 91.22,115.79 92.94,116.71 94.65,117.50 96.36,118.13 98.08,118.61 99.79,118.90 101.50,119.00 103.21,118.90 104.92,118.57 106.64,118.02 108.35,117.24 110.06,116.22 111.77,114.94 113.49,113.42 115.20,111.65 116.91,109.63 118.62,107.37 120.34,104.87 122.05,102.14 123.76,99.19 125.48,96.04 127.19,92.71 128.90,89.20 130.61,85.54 132.32,81.75 134.04,77.86 135.75,73.88 137.46,69.85 139.18,65.80 140.89,61.74 142.60,57.72 144.31,53.75 146.02,49.87 147.74,46.11 149.45,42.50 151.16,39.05 152.88,35.81 154.59,32.79 156.30,30.02 158.01,27.53 159.73,25.32 161.44,23.42 163.15,21.85 164.86,20.61 166.57,19.72 168.29,19.18 170.00,19.00 171.71,19.18 173.42,19.72 175.14,20.61 176.85,21.85 178.56,23.42 180.28,25.32 181.99,27.53 183.70,30.02 185.41,32.79 187.12,35.81 188.84,39.05 190.55,42.50 192.26,46.11 193.97,49.87 195.69,53.75 197.40,57.72 199.11,61.74 200.82,65.80 202.54,69.85 204.25,73.88 205.96,77.86 207.67,81.75 209.39,85.54 211.10,89.20 212.81,92.71 214.53,96.04 216.24,99.19 217.95,102.14 219.66,104.87 221.38,107.37 223.09,109.63 224.80,111.65 226.51,113.42 228.22,114.94 229.94,116.22 231.65,117.24 233.36,118.02 235.07,118.57 236.79,118.90 238.50,119.00 240.21,118.90 241.93,118.61 243.64,118.13 245.35,117.50 247.06,116.71 248.78,115.79 250.49,114.75 252.20,113.62 253.91,112.40 255.62,111.10 257.34,109.76 259.05,108.38 260.76,106.97 262.47,105.55 264.19,104.14 265.90,102.74 267.61,101.36 269.33,100.01 271.04,98.71 272.75,97.45 274.46,96.25 276.18,95.11 277.89,94.03 279.60,93.02 281.31,92.07 283.02,91.20 284.74,90.39 286.45,89.65 288.16,88.98 289.87,88.38 291.59,87.85 293.30,87.37 295.01,86.96 296.73,86.61 298.44,86.32 300.15,86.08 301.86,85.90 303.57,85.77 305.29,85.69 307.00,85.67\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"2.2\"/><text x=\"160\" y=\"150\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">角频率 Ω</text><text x=\"85\" y=\"163\" text-anchor=\"middle\" font-size=\"10\" fill=\"#0f766e\" font-family=\"math, Cambria Math, serif\">输入谱（绿）</text><text x=\"230\" y=\"163\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">输出谱（蓝）</text>"
    },
    "random-lti-factor": {
      "caption": "成形改变白噪声谱；若谱因子存在稳定因果逆，白化可恢复平坦谱。图中右侧白化器的输出为白噪声。",
      "body": "<rect x=\"8\" y=\"50\" width=\"59\" height=\"48\" rx=\"5\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><rect x=\"94\" y=\"50\" width=\"61\" height=\"48\" rx=\"5\" fill=\"#d7efe5\" stroke=\"#94a3b8\"/><rect x=\"182\" y=\"50\" width=\"56\" height=\"48\" rx=\"5\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><rect x=\"263\" y=\"50\" width=\"51\" height=\"48\" rx=\"5\" fill=\"#d7efe5\" stroke=\"#94a3b8\"/><path d=\"M67 74L94 74\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M94 74l-6 -4v8z\" fill=\"#64748b\"/><path d=\"M155 74L182 74\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M182 74l-6 -4v8z\" fill=\"#64748b\"/><path d=\"M238 74L263 74\" stroke=\"#64748b\" fill=\"none\"/><path d=\"M263 74l-6 -4v8z\" fill=\"#64748b\"/><text x=\"37\" y=\"69\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">白噪声</text><text x=\"37\" y=\"84\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">W[n]</text><text x=\"124\" y=\"68\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">成形</text><text x=\"124\" y=\"84\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">G(z)</text><text x=\"210\" y=\"69\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">有色</text><text x=\"210\" y=\"84\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">X[n]</text><text x=\"288\" y=\"69\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">白化</text><text x=\"288\" y=\"84\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">Q(z)</text><text x=\"160\" y=\"29\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">成形与白化</text><text x=\"160\" y=\"128\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">白化后得到平坦功率谱</text>"
    },
    "os-ipc-pipe-fds": {
      "caption": "先创建同一管道再 fork 后的父写子读路径；双方关闭未使用的描述符。EOF 与写端引用和缓冲剩余数据有关。",
      "body": "<defs><marker id=\"ipc-pipe-arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"10\" y=\"12\" width=\"70\" height=\"42\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"45.0\" y=\"37.0\" text-anchor=\"middle\" font-size=\"13\">父进程</text><rect x=\"250\" y=\"12\" width=\"70\" height=\"42\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"285.0\" y=\"37.0\" text-anchor=\"middle\" font-size=\"13\">子进程</text><text x=\"165\" y=\"13\" text-anchor=\"middle\" font-size=\"13\">内核管道</text><rect x=\"115\" y=\"22\" width=\"100\" height=\"32\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"165.0\" y=\"42.0\" text-anchor=\"middle\" font-size=\"13\">缓冲字节</text><path class=\"axis\" d=\"M80 38L115 38\" marker-end=\"url(#ipc-pipe-arrow)\"/><path class=\"axis\" d=\"M215 38L250 38\" marker-end=\"url(#ipc-pipe-arrow)\"/><text x=\"96\" y=\"65\" text-anchor=\"middle\" font-size=\"12\">fd[1]</text><text x=\"233\" y=\"65\" text-anchor=\"middle\" font-size=\"12\">fd[0]</text><text x=\"45\" y=\"83\" text-anchor=\"middle\" font-size=\"13\">关闭读端</text><text x=\"285\" y=\"83\" text-anchor=\"middle\" font-size=\"13\">关闭写端</text><text x=\"165\" y=\"104\" text-anchor=\"middle\" font-size=\"14\">父进程写完后关闭写端</text><path d=\"M98 112H232\" stroke=\"#90a4b8\" stroke-dasharray=\"4 3\"/><text x=\"165\" y=\"135\" text-anchor=\"middle\" font-size=\"14\">数据排空 + 所有写端关闭</text><text x=\"165\" y=\"158\" text-anchor=\"middle\" font-size=\"15\">read 返回 0（EOF）</text>"
    },
    "os-ipc-socket-shm": {
      "caption": "上：套接字通过通信端点双向交换；下：共享缓冲区通过同步协调数据生产、消费和再次写入。箭头表示逻辑数据流。",
      "body": "<defs><marker id=\"ipc-shm-arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"7\" y=\"14\" width=\"76\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"45.0\" y=\"40.5\" text-anchor=\"middle\" font-size=\"13\">进程 A</text><rect x=\"247\" y=\"14\" width=\"76\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"285.0\" y=\"40.5\" text-anchor=\"middle\" font-size=\"13\">进程 B</text><rect x=\"118\" y=\"14\" width=\"94\" height=\"45\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"165.0\" y=\"40.5\" text-anchor=\"middle\" font-size=\"13\">套接字</text><path class=\"axis\" d=\"M83 27L118 27\" marker-end=\"url(#ipc-shm-arrow)\"/><path class=\"axis\" d=\"M118 45L83 45\" marker-end=\"url(#ipc-shm-arrow)\"/><path class=\"axis\" d=\"M212 27L247 27\" marker-end=\"url(#ipc-shm-arrow)\"/><path class=\"axis\" d=\"M247 45L212 45\" marker-end=\"url(#ipc-shm-arrow)\"/><rect x=\"7\" y=\"105\" width=\"76\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"45.0\" y=\"131.5\" text-anchor=\"middle\" font-size=\"13\">生产者</text><rect x=\"247\" y=\"105\" width=\"76\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"285.0\" y=\"131.5\" text-anchor=\"middle\" font-size=\"13\">消费者</text><rect x=\"112\" y=\"96\" width=\"106\" height=\"62\" rx=\"7\" fill=\"#fff3db\" stroke=\"#8ba6bf\"/><text x=\"165.0\" y=\"131.0\" text-anchor=\"middle\" font-size=\"13\">共享缓冲区</text><path class=\"axis\" d=\"M83 127L112 127\" marker-end=\"url(#ipc-shm-arrow)\"/><path class=\"axis\" d=\"M218 127L247 127\" marker-end=\"url(#ipc-shm-arrow)\"/><text x=\"165\" y=\"84\" text-anchor=\"middle\" font-size=\"13\">许可与数据所有权协调</text>"
    },
    "estimation-models": {
      "caption": "离散观测例：绿色点表示条件均值，蓝线表示最佳仿射常数 2.5；横轴为观察值，纵轴为目标值。",
      "body": "<path d=\"M42 143L307 143\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M160 20L160 143\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M54 143L54 43\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"3 3\"/><circle cx=\"54\" cy=\"43\" r=\"4\" fill=\"#0f766e\"/><text x=\"54\" y=\"156\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">-2</text><path d=\"M107 143L107 118\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"3 3\"/><circle cx=\"107\" cy=\"118\" r=\"4\" fill=\"#0f766e\"/><text x=\"107\" y=\"156\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">-1</text><path d=\"M213 143L213 118\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"3 3\"/><circle cx=\"213\" cy=\"118\" r=\"4\" fill=\"#0f766e\"/><text x=\"213\" y=\"156\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><path d=\"M266 143L266 43\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"3 3\"/><circle cx=\"266\" cy=\"43\" r=\"4\" fill=\"#0f766e\"/><text x=\"266\" y=\"156\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">2</text><text x=\"151\" y=\"122\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><text x=\"151\" y=\"97\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">2</text><text x=\"151\" y=\"72\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">3</text><text x=\"151\" y=\"47\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">4</text><path d=\"M42 80.5L307 80.5\" stroke=\"#2563eb\" stroke-width=\"2\" fill=\"none\"/><text x=\"228\" y=\"74\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">最佳仿射：常数</text><text x=\"166\" y=\"24\" text-anchor=\"middle\" font-size=\"10\" fill=\"#0f766e\" font-family=\"math, Cambria Math, serif\">条件均值（绿点）</text><text x=\"310\" y=\"157\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">X</text><text x=\"170\" y=\"169\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">最佳仿射估计无法恢复非线性关系</text>"
    },
    "estimation-projection": {
      "caption": "随机变量空间中的正交投影示意：估计在候选空间，残差与该空间正交；并非单次样本数据的普通几何投影。",
      "body": "<path d=\"M30 142H300L285 86H15Z\" fill=\"#dbeafe\" stroke=\"#94a3b8\"/><path d=\"M52 126L185 126\" stroke=\"#2563eb\" stroke-width=\"3\" fill=\"none\"/><path d=\"M52 126L185 38\" stroke=\"#0f766e\" stroke-width=\"3\" fill=\"none\"/><path d=\"M185 38L185 126\" stroke=\"#dc7622\" stroke-width=\"2\" fill=\"none\" stroke-dasharray=\"4 3\"/><path d=\"M185 116h-10v10\" fill=\"none\" stroke=\"#dc7622\" stroke-width=\"1.5\"/><circle cx=\"52\" cy=\"126\" r=\"3\" fill=\"#334155\"/><circle cx=\"185\" cy=\"126\" r=\"4\" fill=\"#2563eb\"/><circle cx=\"185\" cy=\"38\" r=\"4\" fill=\"#0f766e\"/><text x=\"220\" y=\"35\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">目标 Y</text><text x=\"231\" y=\"117\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">估计 Ŷ</text><text x=\"216\" y=\"80\" text-anchor=\"middle\" font-size=\"11\" fill=\"#b45309\" font-family=\"math, Cambria Math, serif\">残差 e</text><text x=\"158\" y=\"161\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">仿射估计空间（示意）</text>"
    },
    "estimation-risk": {
      "caption": "标量线性估计的均方误差随系数变化。纵轴显示 3 至约 7.3 的局部范围，最小点为系数 0.4、误差 3.2。",
      "body": "<path d=\"M36 131L306 131\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M36 131L36 20\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M36 131.0L306 131.0\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\"/><text x=\"30\" y=\"135.0\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">3</text><path d=\"M36 105.18604651162791L306 105.18604651162791\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\"/><text x=\"30\" y=\"109.18604651162791\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">4</text><path d=\"M36 79.37209302325581L306 79.37209302325581\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\"/><text x=\"30\" y=\"83.37209302325581\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">5</text><path d=\"M36 53.55813953488372L306 53.55813953488372\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\"/><text x=\"30\" y=\"57.55813953488372\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">6</text><path d=\"M36 27.74418604651163L306 27.74418604651163\" stroke=\"#dbe3eb\" stroke-width=\"1\" fill=\"none\"/><text x=\"30\" y=\"31.74418604651163\" text-anchor=\"end\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">7</text><text x=\"36.0\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">−0.5</text><text x=\"111.0\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">0</text><text x=\"171.0\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">0.4</text><text x=\"261.0\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><text x=\"306.0\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1.3</text><polyline points=\"36.00,21.29 37.69,23.89 39.38,26.45 41.06,28.98 42.75,31.48 44.44,33.95 46.12,36.38 47.81,38.79 49.50,41.15 51.19,43.49 52.88,45.79 54.56,48.06 56.25,50.30 57.94,52.51 59.62,54.68 61.31,56.82 63.00,58.93 64.69,61.00 66.38,63.04 68.06,65.05 69.75,67.03 71.44,68.97 73.12,70.88 74.81,72.76 76.50,74.61 78.19,76.42 79.88,78.20 81.56,79.95 83.25,81.67 84.94,83.35 86.62,85.00 88.31,86.62 90.00,88.20 91.69,89.75 93.38,91.27 95.06,92.76 96.75,94.21 98.44,95.63 100.12,97.02 101.81,98.38 103.50,99.70 105.19,100.99 106.88,102.25 108.56,103.47 110.25,104.67 111.94,105.83 113.62,106.95 115.31,108.05 117.00,109.11 118.69,110.14 120.38,111.14 122.06,112.10 123.75,113.03 125.44,113.93 127.12,114.79 128.81,115.63 130.50,116.43 132.19,117.20 133.88,117.93 135.56,118.63 137.25,119.30 138.94,119.94 140.62,120.54 142.31,121.12 144.00,121.66 145.69,122.16 147.38,122.64 149.06,123.08 150.75,123.48 152.44,123.86 154.12,124.20 155.81,124.51 157.50,124.79 159.19,125.04 160.88,125.25 162.56,125.43 164.25,125.58 165.94,125.69 167.62,125.77 169.31,125.82 171.00,125.84 172.69,125.82 174.38,125.77 176.06,125.69 177.75,125.58 179.44,125.43 181.12,125.25 182.81,125.04 184.50,124.79 186.19,124.51 187.88,124.20 189.56,123.86 191.25,123.48 192.94,123.08 194.62,122.64 196.31,122.16 198.00,121.66 199.69,121.12 201.38,120.54 203.06,119.94 204.75,119.30 206.44,118.63 208.12,117.93 209.81,117.20 211.50,116.43 213.19,115.63 214.88,114.79 216.56,113.93 218.25,113.03 219.94,112.10 221.62,111.14 223.31,110.14 225.00,109.11 226.69,108.05 228.38,106.95 230.06,105.83 231.75,104.67 233.44,103.47 235.12,102.25 236.81,100.99 238.50,99.70 240.19,98.38 241.88,97.02 243.56,95.63 245.25,94.21 246.94,92.76 248.62,91.27 250.31,89.75 252.00,88.20 253.69,86.62 255.37,85.00 257.06,83.35 258.75,81.67 260.44,79.95 262.12,78.20 263.81,76.42 265.50,74.61 267.19,72.76 268.88,70.88 270.56,68.97 272.25,67.03 273.94,65.05 275.62,63.04 277.31,61.00 279.00,58.93 280.69,56.82 282.38,54.68 284.06,52.51 285.75,50.30 287.44,48.06 289.12,45.79 290.81,43.49 292.50,41.15 294.19,38.79 295.88,36.38 297.56,33.95 299.25,31.48 300.94,28.98 302.63,26.45 304.31,23.89 306.00,21.29\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"2.2\"/><circle cx=\"171.0\" cy=\"125.83720930232558\" r=\"4\" fill=\"#0f766e\"/><text x=\"183.0\" y=\"116.83720930232558\" text-anchor=\"start\" font-size=\"10\" fill=\"#0f766e\" font-family=\"math, Cambria Math, serif\">最优点</text><text x=\"5\" y=\"18\" text-anchor=\"start\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">MSE</text><text x=\"170\" y=\"165\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">系数 a</text>"
    },
    "os-model-mode": {
      "caption": "一次不阻塞且不发生任务切换的系统调用示意：原线程经受控入口使用内核服务并返回用户态。",
      "body": "<defs><marker id=\"model-mode-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"4\" y=\"5\" width=\"322\" height=\"65\" rx=\"8\" fill=\"#eef5fb\" stroke=\"#90a4b8\"/><rect x=\"4\" y=\"108\" width=\"322\" height=\"64\" rx=\"8\" fill=\"#e1f1e7\" stroke=\"#90a4b8\"/><text x=\"45\" y=\"21\" text-anchor=\"middle\" font-size=\"14\">用户态</text><rect x=\"18\" y=\"30\" width=\"112\" height=\"29\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"74.0\" y=\"48.5\" text-anchor=\"middle\" font-size=\"13\">应用 / 库</text><rect x=\"198\" y=\"30\" width=\"112\" height=\"29\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"254.0\" y=\"48.5\" text-anchor=\"middle\" font-size=\"13\">同一线程</text><text x=\"164\" y=\"87\" text-anchor=\"middle\" font-size=\"13\">受控入口 / 返回</text><path class=\"axis\" d=\"M64 59L64 118\" marker-end=\"url(#model-mode-arr)\"/><path class=\"axis\" d=\"M266 118L266 59\" marker-end=\"url(#model-mode-arr)\"/><text x=\"45\" y=\"158\" text-anchor=\"middle\" font-size=\"14\">内核态</text><rect x=\"105\" y=\"135\" width=\"125\" height=\"29\" rx=\"7\" fill=\"#fff3db\" stroke=\"#8ba6bf\"/><text x=\"167.5\" y=\"153.5\" text-anchor=\"middle\" font-size=\"13\">检查、处理请求</text><path class=\"axis\" d=\"M75 143L105 143\" marker-end=\"url(#model-mode-arr)\"/><path class=\"axis\" d=\"M230 143L266 143\" marker-end=\"url(#model-mode-arr)\"/>"
    },
    "os-model-process": {
      "caption": "同进程 P 的两个线程共享资源，但各执行流拥有寄存器与栈；进程 Q 通常拥有独立地址空间。",
      "body": "<defs><marker id=\"model-proc-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"4\" y=\"8\" width=\"202\" height=\"164\" rx=\"8\" fill=\"#eef5fb\" stroke=\"#90a4b8\"/><rect x=\"224\" y=\"8\" width=\"102\" height=\"164\" rx=\"8\" fill=\"#fff3db\" stroke=\"#90a4b8\"/><text x=\"105\" y=\"25\" text-anchor=\"middle\" font-size=\"15\">进程 P</text><text x=\"275\" y=\"25\" text-anchor=\"middle\" font-size=\"15\">进程 Q</text><rect x=\"15\" y=\"35\" width=\"180\" height=\"40\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"105.0\" y=\"59.0\" text-anchor=\"middle\" font-size=\"13\">共享代码 / 数据 / 堆</text><rect x=\"15\" y=\"95\" width=\"85\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"57.5\" y=\"116.5\" text-anchor=\"middle\" font-size=\"13\">线程 A</text><rect x=\"110\" y=\"95\" width=\"85\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"152.5\" y=\"116.5\" text-anchor=\"middle\" font-size=\"13\">线程 B</text><text x=\"57\" y=\"147\" text-anchor=\"middle\" font-size=\"12\">寄存器 / 栈</text><text x=\"152\" y=\"147\" text-anchor=\"middle\" font-size=\"12\">寄存器 / 栈</text><path class=\"axis\" d=\"M57 95L57 75\" marker-end=\"url(#model-proc-arr)\"/><path class=\"axis\" d=\"M152 95L152 75\" marker-end=\"url(#model-proc-arr)\"/><rect x=\"231\" y=\"36\" width=\"88\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"275.0\" y=\"60.0\" text-anchor=\"middle\" font-size=\"13\">独立资源</text><rect x=\"234\" y=\"95\" width=\"82\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"275.0\" y=\"116.5\" text-anchor=\"middle\" font-size=\"13\">执行流</text><text x=\"275\" y=\"147\" text-anchor=\"middle\" font-size=\"12\">寄存器 / 栈</text>"
    },
    "os-model-states": {
      "caption": "简化单线程状态机：运行者可能被抢占、等待事件或结束；事件完成先回到就绪。",
      "body": "<defs><marker id=\"model-state-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"10\" y=\"17\" width=\"75\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"47.5\" y=\"38.5\" text-anchor=\"middle\" font-size=\"13\">创建</text><rect x=\"126\" y=\"17\" width=\"75\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"163.5\" y=\"38.5\" text-anchor=\"middle\" font-size=\"13\">就绪</text><rect x=\"245\" y=\"17\" width=\"75\" height=\"35\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"282.5\" y=\"38.5\" text-anchor=\"middle\" font-size=\"13\">运行</text><rect x=\"245\" y=\"130\" width=\"75\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"282.5\" y=\"151.5\" text-anchor=\"middle\" font-size=\"13\">终止</text><rect x=\"126\" y=\"130\" width=\"75\" height=\"35\" rx=\"7\" fill=\"#fff3db\" stroke=\"#8ba6bf\"/><text x=\"163.5\" y=\"151.5\" text-anchor=\"middle\" font-size=\"13\">阻塞</text><path class=\"axis\" d=\"M85 34L126 34\" marker-end=\"url(#model-state-arr)\"/><path class=\"axis\" d=\"M201 29L245 29\" marker-end=\"url(#model-state-arr)\"/><text x=\"223\" y=\"17\" text-anchor=\"middle\" font-size=\"11\">调度</text><path class=\"axis\" d=\"M245 46L201 46\" marker-end=\"url(#model-state-arr)\"/><text x=\"223\" y=\"62\" text-anchor=\"middle\" font-size=\"11\">抢占</text><path class=\"axis\" d=\"M282 52L282 130\" marker-end=\"url(#model-state-arr)\"/><text x=\"302\" y=\"96\" text-anchor=\"middle\" font-size=\"11\">结束</text><path class=\"axis\" d=\"M255 52 Q217 66 206 90 L181 130\" marker-end=\"url(#model-state-arr)\"/><text x=\"212\" y=\"91\" text-anchor=\"middle\" font-size=\"12\">等待事件</text><path class=\"axis\" d=\"M163 130L163 52\" marker-end=\"url(#model-state-arr)\"/><text x=\"111\" y=\"87\" text-anchor=\"middle\" font-size=\"12\">事件完成</text><text x=\"10\" y=\"167\" text-anchor=\"start\" font-size=\"11\">单线程简化状态</text>"
    },
    "prediction-taps": {
      "caption": "示意：蓝色三拍是已知过去，橙色当前是未知目标。一步线性预测不得把当前目标本身放入观测向量。",
      "body": "<path d=\"M26 104L307 104\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><text x=\"165\" y=\"26\" text-anchor=\"middle\" font-size=\"12\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">已知过去的 p 拍 → 预测当前</text><path d=\"M55 104L55 66\" stroke=\"#2563eb\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"55\" cy=\"66\" r=\"5\" fill=\"#2563eb\"/><text x=\"55\" y=\"121\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n−3</text><text x=\"55\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">观测</text><path d=\"M117 104L117 66\" stroke=\"#2563eb\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"117\" cy=\"66\" r=\"5\" fill=\"#2563eb\"/><text x=\"117\" y=\"121\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n−2</text><text x=\"117\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">观测</text><path d=\"M179 104L179 66\" stroke=\"#2563eb\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"179\" cy=\"66\" r=\"5\" fill=\"#2563eb\"/><text x=\"179\" y=\"121\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n−1</text><text x=\"179\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">观测</text><path d=\"M241 104L241 66\" stroke=\"#dc7622\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"241\" cy=\"66\" r=\"5\" fill=\"#dc7622\"/><text x=\"241\" y=\"121\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n</text><text x=\"241\" y=\"145\" text-anchor=\"middle\" font-size=\"10\" fill=\"#dc7622\" font-family=\"math, Cambria Math, serif\">目标</text><path d=\"M55 51L179 51\" stroke=\"#2563eb\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M179 51L241 51\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\" stroke-dasharray=\"4 3\"/><path d=\"M241 51l-7 -4v8z\" fill=\"#64748b\"/>"
    },
    "prediction-toeplitz": {
      "caption": "三阶 WSS 相关矩阵，元素为 R[i−j]。同一条对角线沿用相同滞后；颜色标记延迟绝对值，但复值情况下互为共轭而非必然相等。",
      "body": "<text x=\"165\" y=\"20\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">三阶相关矩阵：同一对角线相同</text><text x=\"56\" y=\"39\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">行 / 列</text><text x=\"61\" y=\"62\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><text x=\"111\" y=\"39\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">1</text><rect x=\"85\" y=\"45\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><text x=\"110\" y=\"63\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[0]</text><text x=\"168\" y=\"39\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">2</text><rect x=\"142\" y=\"45\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#daf1e3\" stroke=\"#94a3b8\"/><text x=\"167\" y=\"63\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[−1]</text><text x=\"225\" y=\"39\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">3</text><rect x=\"199\" y=\"45\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#fde8c9\" stroke=\"#94a3b8\"/><text x=\"224\" y=\"63\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[−2]</text><text x=\"61\" y=\"93\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">2</text><rect x=\"85\" y=\"76\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#daf1e3\" stroke=\"#94a3b8\"/><text x=\"110\" y=\"94\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[1]</text><rect x=\"142\" y=\"76\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><text x=\"167\" y=\"94\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[0]</text><rect x=\"199\" y=\"76\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#daf1e3\" stroke=\"#94a3b8\"/><text x=\"224\" y=\"94\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[−1]</text><text x=\"61\" y=\"124\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">3</text><rect x=\"85\" y=\"107\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#fde8c9\" stroke=\"#94a3b8\"/><text x=\"110\" y=\"125\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[2]</text><rect x=\"142\" y=\"107\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#daf1e3\" stroke=\"#94a3b8\"/><text x=\"167\" y=\"125\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[1]</text><rect x=\"199\" y=\"107\" width=\"50\" height=\"27\" rx=\"4\" fill=\"#dce8f8\" stroke=\"#94a3b8\"/><text x=\"224\" y=\"125\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">R[0]</text><text x=\"165\" y=\"155\" text-anchor=\"middle\" font-size=\"10\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">对角线固定 i−j；相反滞后互为共轭</text>"
    },
    "prediction-wiener-time": {
      "caption": "非因果估计可离线利用未来观测；因果实时估计只能使用当前和过去。未来时刻被交叉标记为不可用。",
      "body": "<path d=\"M29 66L301 66\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M29 121L301 121\" stroke=\"#64748b\" stroke-width=\"1.5\" fill=\"none\"/><text x=\"56\" y=\"150\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n−2</text><circle cx=\"56\" cy=\"66\" r=\"4\" fill=\"#0f766e\"/><circle cx=\"56\" cy=\"121\" r=\"4\" fill=\"#2563eb\"/><text x=\"117\" y=\"150\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n−1</text><circle cx=\"117\" cy=\"66\" r=\"4\" fill=\"#0f766e\"/><circle cx=\"117\" cy=\"121\" r=\"4\" fill=\"#2563eb\"/><text x=\"178\" y=\"150\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n</text><circle cx=\"178\" cy=\"66\" r=\"4\" fill=\"#0f766e\"/><circle cx=\"178\" cy=\"121\" r=\"4\" fill=\"#2563eb\"/><text x=\"239\" y=\"150\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">n+1</text><circle cx=\"239\" cy=\"66\" r=\"4\" fill=\"#0f766e\"/><circle cx=\"239\" cy=\"121\" r=\"4\" fill=\"#dc7622\"/><text x=\"165\" y=\"30\" text-anchor=\"middle\" font-size=\"11\" fill=\"#334155\" font-family=\"math, Cambria Math, serif\">两类估计可使用哪些观测时刻？</text><text x=\"165\" y=\"53\" text-anchor=\"middle\" font-size=\"10\" fill=\"#0f766e\" font-family=\"math, Cambria Math, serif\">非因果：可使用未来（绿）</text><text x=\"165\" y=\"108\" text-anchor=\"middle\" font-size=\"10\" fill=\"#2563eb\" font-family=\"math, Cambria Math, serif\">因果：未来不可用（橙）</text><path d=\"M232 114L246 128\" stroke=\"#dc7622\" stroke-width=\"2\" fill=\"none\"/><path d=\"M246 114L232 128\" stroke=\"#dc7622\" stroke-width=\"2\" fill=\"none\"/>"
    },
    "program-abstraction-stack": {
      "caption": "栈接口定义后进先出；不同内部容器可以实现同样的操作行为。",
      "body": "<defs><marker id=\"adt-stack-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"8\" y=\"15\" width=\"104\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"60.0\" y=\"36.5\" text-anchor=\"middle\" font-size=\"13\">调用者</text><rect x=\"218\" y=\"15\" width=\"104\" height=\"35\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"270.0\" y=\"36.5\" text-anchor=\"middle\" font-size=\"13\">栈接口</text><path class=\"axis\" d=\"M112 32L218 32\" marker-end=\"url(#adt-stack-arr)\"/><text x=\"165\" y=\"24\" text-anchor=\"middle\" font-size=\"12\">push / pop</text><rect x=\"50\" y=\"84\" width=\"108\" height=\"32\" rx=\"7\" fill=\"#f7ddb7\" stroke=\"#8ba6bf\"/><text x=\"104.0\" y=\"104.0\" text-anchor=\"middle\" font-size=\"13\">栈顶 B</text><rect x=\"50\" y=\"116\" width=\"108\" height=\"32\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"104.0\" y=\"136.0\" text-anchor=\"middle\" font-size=\"13\">A</text><path class=\"axis\" d=\"M270 50L270 83\" marker-end=\"url(#adt-stack-arr)\"/><rect x=\"212\" y=\"84\" width=\"108\" height=\"32\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"266.0\" y=\"104.0\" text-anchor=\"middle\" font-size=\"13\">内部容器</text><text x=\"266\" y=\"139\" text-anchor=\"middle\" font-size=\"12\">list / deque</text><path class=\"axis\" d=\"M158 100L212 100\" marker-end=\"url(#adt-stack-arr)\"/><text x=\"101\" y=\"167\" text-anchor=\"middle\" font-size=\"13\">先取 B，再取 A</text>"
    },
    "program-abstraction-resource": {
      "caption": "上下文进入成功后，正常或普通异常退出会调用清理协议；已关闭的资源对象仍可能有名称引用。",
      "body": "<defs><marker id=\"resource-life-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#607d9c\"/></marker></defs><rect x=\"10\" y=\"24\" width=\"90\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"55.0\" y=\"50.5\" text-anchor=\"middle\" font-size=\"13\">创建资源</text><rect x=\"120\" y=\"24\" width=\"90\" height=\"45\" rx=\"7\" fill=\"#dceee4\" stroke=\"#8ba6bf\"/><text x=\"165.0\" y=\"50.5\" text-anchor=\"middle\" font-size=\"13\">使用资源</text><rect x=\"230\" y=\"24\" width=\"90\" height=\"45\" rx=\"7\" fill=\"#fff3db\" stroke=\"#8ba6bf\"/><text x=\"275.0\" y=\"50.5\" text-anchor=\"middle\" font-size=\"13\">退出清理</text><path class=\"axis\" d=\"M100 46L120 46\" marker-end=\"url(#resource-life-arr)\"/><path class=\"axis\" d=\"M210 46L230 46\" marker-end=\"url(#resource-life-arr)\"/><text x=\"165\" y=\"90\" text-anchor=\"middle\" font-size=\"13\">正常返回 / 普通异常</text><path class=\"axis\" d=\"M275 69L275 116\" marker-end=\"url(#resource-life-arr)\"/><rect x=\"188\" y=\"117\" width=\"132\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"254.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"13\">资源已关闭</text><rect x=\"10\" y=\"117\" width=\"152\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#8ba6bf\"/><text x=\"86.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"13\">对象仍可被引用</text><text x=\"165\" y=\"169\" text-anchor=\"middle\" font-size=\"11\">资源状态与对象可达性不是一回事</text>"
    },
    "stat-signal-adaptive-kalman-kalman": {
      "caption": "同一时刻的三个位置。蓝点为预测，橙点为读数，两者相距四米。位置增益为二分之一，绿色更新点恰在中间。纵向分行仅为区分来源。",
      "body": "<g font-size=\"16\" fill=\"#243952\"><text x=\"12\" y=\"18\">位置（米）</text><text x=\"12\" y=\"46\">预测</text><path d=\"M70 41h230\" stroke=\"#cad4dc\"/><circle cx=\"130\" cy=\"41\" r=\"6\" fill=\"#31599c\"/><text x=\"142\" y=\"46\">12</text><text x=\"12\" y=\"82\">更新</text><path d=\"M70 77h230\" stroke=\"#cad4dc\"/><circle cx=\"190\" cy=\"77\" r=\"6\" fill=\"#08725c\"/><text x=\"202\" y=\"82\">14</text><text x=\"12\" y=\"118\">读数</text><path d=\"M70 113h230\" stroke=\"#cad4dc\"/><circle cx=\"250\" cy=\"113\" r=\"6\" fill=\"#ac4d14\"/><text x=\"262\" y=\"118\">16</text><path d=\"M70 137h230\" stroke=\"#405261\"/><path d=\"M70 137v5\" stroke=\"#405261\"/><text text-anchor=\"middle\" x=\"70\" y=\"160\">10</text><path d=\"M130 137v5\" stroke=\"#405261\"/><text text-anchor=\"middle\" x=\"130\" y=\"160\">12</text><path d=\"M190 137v5\" stroke=\"#405261\"/><text text-anchor=\"middle\" x=\"190\" y=\"160\">14</text><path d=\"M250 137v5\" stroke=\"#405261\"/><text text-anchor=\"middle\" x=\"250\" y=\"160\">16</text></g>"
    },
    "stat-signal-adaptive-kalman-rls": {
      "caption": "横轴从本拍向过去计数。每组左侧蓝柱的遗忘因子为 0.8，右侧绿柱为 0.5。四拍之前的样本分别保留约 41% 和 6% 的权重。",
      "body": "<g fill=\"#20354b\" font-size=\"16\"><text x=\"5\" y=\"17\">权重</text><text x=\"85\" y=\"17\" fill=\"#31599c\">蓝 0.8</text><text x=\"173\" y=\"17\" fill=\"#08725c\">绿 0.5</text><text x=\"34\" y=\"130\" text-anchor=\"end\">0</text><path d=\"M40 125h280\" stroke=\"#bccad4\"/><text x=\"34\" y=\"82\" text-anchor=\"end\">0.5</text><path d=\"M40 77h280\" stroke=\"#bccad4\"/><text x=\"34\" y=\"34\" text-anchor=\"end\">1</text><path d=\"M40 29h280\" stroke=\"#bccad4\"/><rect x=\"51\" y=\"29\" width=\"16\" height=\"96\" fill=\"#31599c\"/><rect x=\"69\" y=\"29\" width=\"16\" height=\"96\" fill=\"#08725c\"/><text text-anchor=\"middle\" x=\"68\" y=\"145\">0</text><rect x=\"106\" y=\"48.19999999999999\" width=\"16\" height=\"76.80000000000001\" fill=\"#31599c\"/><rect x=\"124\" y=\"77\" width=\"16\" height=\"48\" fill=\"#08725c\"/><text text-anchor=\"middle\" x=\"123\" y=\"145\">1</text><rect x=\"161\" y=\"63.55999999999999\" width=\"16\" height=\"61.44000000000001\" fill=\"#31599c\"/><rect x=\"179\" y=\"101\" width=\"16\" height=\"24\" fill=\"#08725c\"/><text text-anchor=\"middle\" x=\"178\" y=\"145\">2</text><rect x=\"216\" y=\"75.84799999999998\" width=\"16\" height=\"49.152000000000015\" fill=\"#31599c\"/><rect x=\"234\" y=\"113\" width=\"16\" height=\"12\" fill=\"#08725c\"/><text text-anchor=\"middle\" x=\"233\" y=\"145\">3</text><rect x=\"271\" y=\"85.6784\" width=\"16\" height=\"39.321600000000004\" fill=\"#31599c\"/><rect x=\"289\" y=\"119\" width=\"16\" height=\"6\" fill=\"#08725c\"/><text text-anchor=\"middle\" x=\"288\" y=\"145\">4</text><text x=\"165\" y=\"169\" text-anchor=\"middle\">距今拍数</text></g>"
    },
    "spectral-periodogram": {
      "caption": "频偏（横轴）与相对峰值的窗功率（纵轴）。采样率 64 Hz，窗长 32 点。蓝实线首次归零在 2 Hz，橙虚线在 4 Hz。低于 −50 dB 的部分截在底线。",
      "body": "<title>频偏（横轴）与相对峰值的窗功率（纵轴）。采样率 64 Hz，窗长 32 点。蓝实线首次归零在 2 Hz，橙虚线在 4 Hz。低于 −50 dB 的部分截在底线。</title><text x=\"18\" y=\"19\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">dB</text><text x=\"115\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#1456a5\">矩形窗</text><text x=\"239\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#af440c\">周期型汉恩窗</text><path d=\"M52 36L304 36\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"42\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M52 86L304 86\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"92\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">−25</text><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"142\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">−50</text><path d=\"M52 32L52 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L52 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"52\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M108 136L108 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"108\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">2</text><path d=\"M164 136L164 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"164\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">4</text><path d=\"M220 136L220 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"220\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">6</text><path d=\"M276 136L276 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"276\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">8</text><text x=\"327\" y=\"160\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">Hz</text><path d=\"M52.000 36.000L52.700 36.004L53.400 36.018L54.100 36.040L54.800 36.071L55.500 36.112L56.200 36.161L56.900 36.219L57.600 36.286L58.300 36.363L59.000 36.448L59.700 36.543L60.400 36.647L61.100 36.760L61.800 36.883L62.500 37.016L63.200 37.157L63.900 37.309L64.600 37.470L65.300 37.641L66.000 37.822L66.700 38.014L67.400 38.215L68.100 38.427L68.800 38.650L69.500 38.883L70.200 39.128L70.900 39.383L71.600 39.650L72.300 39.928L73.000 40.219L73.700 40.521L74.400 40.836L75.100 41.163L75.800 41.503L76.500 41.857L77.200 42.224L77.900 42.605L78.600 43.001L79.300 43.412L80.000 43.838L80.700 44.280L81.400 44.738L82.100 45.214L82.800 45.707L83.500 46.219L84.200 46.750L84.900 47.301L85.600 47.874L86.300 48.468L87.000 49.086L87.700 49.728L88.400 50.396L89.100 51.091L89.800 51.815L90.500 52.570L91.200 53.358L91.900 54.181L92.600 55.043L93.300 55.946L94.000 56.893L94.700 57.890L95.400 58.940L96.100 60.048L96.800 61.223L97.500 62.471L98.200 63.802L98.900 65.227L99.600 66.761L100.300 68.421L101.000 70.231L101.700 72.222L102.400 74.434L103.100 76.925L103.800 79.780L104.500 83.131L105.200 87.196L105.900 92.389L106.600 99.634L107.300 111.882L108.000 136.000L108.700 112.315L109.400 100.500L110.100 93.688L110.800 88.929L111.500 85.298L112.200 82.383L112.900 79.963L113.600 77.909L114.300 76.135L115.000 74.583L115.700 73.213L116.400 71.995L117.100 70.905L117.800 69.926L118.500 69.042L119.200 68.244L119.900 67.522L120.600 66.868L121.300 66.275L122.000 65.739L122.700 65.255L123.400 64.819L124.100 64.428L124.800 64.078L125.500 63.768L126.200 63.495L126.900 63.257L127.600 63.053L128.300 62.881L129.000 62.741L129.700 62.630L130.400 62.548L131.100 62.495L131.800 62.469L132.500 62.470L133.200 62.497L133.900 62.551L134.600 62.631L135.300 62.736L136.000 62.867L136.700 63.023L137.400 63.205L138.100 63.413L138.800 63.647L139.500 63.908L140.200 64.195L140.900 64.509L141.600 64.851L142.300 65.222L143.000 65.622L143.700 66.052L144.400 66.514L145.100 67.009L145.800 67.538L146.500 68.102L147.200 68.705L147.900 69.348L148.600 70.033L149.300 70.763L150.000 71.543L150.700 72.375L151.400 73.264L152.100 74.216L152.800 75.238L153.500 76.336L154.200 77.520L154.900 78.802L155.600 80.195L156.300 81.718L157.000 83.394L157.700 85.253L158.400 87.336L159.100 89.701L159.800 92.432L160.500 95.661L161.200 99.608L161.900 104.684L162.600 111.814L163.300 123.950L164.000 136.000L164.700 124.164L165.400 112.243L166.100 105.327L166.800 100.465L167.500 96.733L168.200 93.719L168.900 91.202L169.600 89.052L170.300 87.184L171.000 85.541L171.700 84.080L172.400 82.772L173.100 81.595L173.800 80.529L174.500 79.561L175.200 78.679L175.900 77.874L176.600 77.139L177.300 76.467L178.000 75.852L178.700 75.291L179.400 74.779L180.100 74.312L180.800 73.889L181.500 73.506L182.200 73.161L182.900 72.853L183.600 72.579L184.300 72.339L185.000 72.130L185.700 71.953L186.400 71.805L187.100 71.687L187.800 71.597L188.500 71.535L189.200 71.500L189.900 71.492L190.600 71.511L191.300 71.557L192.000 71.629L192.700 71.727L193.400 71.852L194.100 72.003L194.800 72.181L195.500 72.386L196.200 72.618L196.900 72.879L197.600 73.168L198.300 73.486L199.000 73.834L199.700 74.213L200.400 74.624L201.100 75.069L201.800 75.548L202.500 76.064L203.200 76.618L203.900 77.213L204.600 77.851L205.300 78.535L206.000 79.268L206.700 80.055L207.400 80.899L208.100 81.807L208.800 82.784L209.500 83.839L210.200 84.980L210.900 86.219L211.600 87.571L212.300 89.052L213.000 90.687L213.700 92.505L214.400 94.547L215.100 96.872L215.800 99.564L216.500 102.754L217.200 106.662L217.900 111.700L218.600 118.792L219.300 130.891L220.000 136.000L220.700 131.031L221.400 119.073L222.100 112.121L222.800 107.224L223.500 103.457L224.200 100.408L224.900 97.856L225.600 95.672L226.300 93.770L227.000 92.093L227.700 90.599L228.400 89.259L229.100 88.048L229.800 86.950L230.500 85.950L231.200 85.037L231.900 84.201L232.600 83.434L233.300 82.731L234.000 82.086L234.700 81.494L235.400 80.952L236.100 80.456L236.800 80.003L237.500 79.591L238.200 79.217L238.900 78.880L239.600 78.578L240.300 78.310L241.000 78.073L241.700 77.868L242.400 77.693L243.100 77.547L243.800 77.431L244.500 77.342L245.200 77.281L245.900 77.247L246.600 77.240L247.300 77.259L248.000 77.306L248.700 77.378L249.400 77.478L250.100 77.604L250.800 77.757L251.500 77.938L252.200 78.146L252.900 78.382L253.600 78.647L254.300 78.941L255.000 79.265L255.700 79.621L256.400 80.009L257.100 80.431L257.800 80.887L258.500 81.380L259.200 81.912L259.900 82.485L260.600 83.100L261.300 83.762L262.000 84.474L262.700 85.239L263.400 86.061L264.100 86.948L264.800 87.904L265.500 88.937L266.200 90.058L266.900 91.276L267.600 92.607L268.300 94.068L269.000 95.682L269.700 97.480L270.400 99.503L271.100 101.808L271.800 104.480L272.500 107.651L273.200 111.539L273.900 116.557L274.600 123.631L275.300 135.710L276.000 136.000L276.700 135.813L277.400 123.836L278.100 116.866L278.800 111.951L279.500 108.165L280.200 105.098L280.900 102.529L281.600 100.326L282.300 98.407L283.000 96.712L283.700 95.201L284.400 93.843L285.100 92.615L285.800 91.500L286.500 90.483L287.200 89.552L287.900 88.699L288.600 87.916L289.300 87.197L290.000 86.535L290.700 85.927L291.400 85.369L292.100 84.856L292.800 84.387L293.500 83.959L294.200 83.570L294.900 83.217L295.600 82.899L296.300 82.615L297.000 82.363L297.700 82.142L298.400 81.952L299.100 81.791L299.800 81.659L300.500 81.556L301.200 81.479L301.900 81.431L302.600 81.409L303.300 81.414L304.000 81.446\" fill=\"none\" fill-opacity=\"1\" stroke=\"#1456a5\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M52.000 36.000L52.700 36.002L53.400 36.007L54.100 36.016L54.800 36.028L55.500 36.044L56.200 36.063L56.900 36.086L57.600 36.112L58.300 36.142L59.000 36.175L59.700 36.212L60.400 36.252L61.100 36.296L61.800 36.344L62.500 36.395L63.200 36.449L63.900 36.507L64.600 36.569L65.300 36.634L66.000 36.703L66.700 36.775L67.400 36.851L68.100 36.931L68.800 37.014L69.500 37.101L70.200 37.191L70.900 37.286L71.600 37.383L72.300 37.485L73.000 37.590L73.700 37.699L74.400 37.811L75.100 37.928L75.800 38.048L76.500 38.171L77.200 38.299L77.900 38.430L78.600 38.565L79.300 38.704L80.000 38.847L80.700 38.994L81.400 39.145L82.100 39.299L82.800 39.457L83.500 39.620L84.200 39.786L84.900 39.957L85.600 40.131L86.300 40.309L87.000 40.492L87.700 40.679L88.400 40.869L89.100 41.064L89.800 41.263L90.500 41.467L91.200 41.674L91.900 41.886L92.600 42.103L93.300 42.323L94.000 42.548L94.700 42.778L95.400 43.011L96.100 43.250L96.800 43.493L97.500 43.741L98.200 43.993L98.900 44.250L99.600 44.511L100.300 44.778L101.000 45.049L101.700 45.325L102.400 45.607L103.100 45.893L103.800 46.184L104.500 46.480L105.200 46.782L105.900 47.089L106.600 47.401L107.300 47.718L108.000 48.041L108.700 48.370L109.400 48.704L110.100 49.044L110.800 49.389L111.500 49.741L112.200 50.098L112.900 50.462L113.600 50.831L114.300 51.207L115.000 51.589L115.700 51.978L116.400 52.373L117.100 52.775L117.800 53.184L118.500 53.600L119.200 54.023L119.900 54.453L120.600 54.890L121.300 55.335L122.000 55.788L122.700 56.249L123.400 56.717L124.100 57.194L124.800 57.680L125.500 58.174L126.200 58.676L126.900 59.188L127.600 59.710L128.300 60.241L129.000 60.781L129.700 61.332L130.400 61.894L131.100 62.466L131.800 63.050L132.500 63.644L133.200 64.251L133.900 64.870L134.600 65.502L135.300 66.147L136.000 66.806L136.700 67.480L137.400 68.168L138.100 68.871L138.800 69.591L139.500 70.328L140.200 71.082L140.900 71.855L141.600 72.648L142.300 73.461L143.000 74.296L143.700 75.154L144.400 76.037L145.100 76.945L145.800 77.882L146.500 78.847L147.200 79.845L147.900 80.876L148.600 81.945L149.300 83.053L150.000 84.205L150.700 85.404L151.400 86.655L152.100 87.965L152.800 89.339L153.500 90.785L154.200 92.313L154.900 93.934L155.600 95.662L156.300 97.517L157.000 99.519L157.700 101.701L158.400 104.103L159.100 106.784L159.800 109.828L160.500 113.365L161.200 117.617L161.900 122.995L162.600 130.424L163.300 136.000L164.000 136.000L164.700 136.000L165.400 132.017L166.100 125.384L166.800 120.804L167.500 117.350L168.200 114.611L168.900 112.367L169.600 110.487L170.300 108.887L171.000 107.509L171.700 106.311L172.400 105.264L173.100 104.344L173.800 103.534L174.500 102.820L175.200 102.189L175.900 101.634L176.600 101.146L177.300 100.719L178.000 100.348L178.700 100.028L179.400 99.755L180.100 99.526L180.800 99.338L181.500 99.188L182.200 99.075L182.900 98.997L183.600 98.951L184.300 98.937L185.000 98.954L185.700 99.000L186.400 99.073L187.100 99.175L187.800 99.303L188.500 99.458L189.200 99.639L189.900 99.845L190.600 100.076L191.300 100.332L192.000 100.614L192.700 100.920L193.400 101.251L194.100 101.607L194.800 101.989L195.500 102.397L196.200 102.830L196.900 103.290L197.600 103.778L198.300 104.293L199.000 104.837L199.700 105.411L200.400 106.016L201.100 106.653L201.800 107.324L202.500 108.030L203.200 108.773L203.900 109.556L204.600 110.381L205.300 111.250L206.000 112.168L206.700 113.138L207.400 114.165L208.100 115.254L208.800 116.412L209.500 117.646L210.200 118.965L210.900 120.382L211.600 121.910L212.300 123.566L213.000 125.375L213.700 127.367L214.400 129.582L215.100 132.079L215.800 134.942L216.500 136.000L217.200 136.000L217.900 136.000L218.600 136.000L219.300 136.000L220.000 136.000L220.700 136.000L221.400 136.000L222.100 136.000L222.800 136.000L223.500 136.000L224.200 136.000L224.900 135.376L225.600 133.350L226.300 131.607L227.000 130.087L227.700 128.750L228.400 127.566L229.100 126.511L229.800 125.567L230.500 124.721L231.200 123.961L231.900 123.277L232.600 122.663L233.300 122.111L234.000 121.616L234.700 121.174L235.400 120.781L236.100 120.433L236.800 120.128L237.500 119.863L238.200 119.636L238.900 119.445L239.600 119.288L240.300 119.164L241.000 119.071L241.700 119.009L242.400 118.977L243.100 118.974L243.800 118.998L244.500 119.050L245.200 119.130L245.900 119.235L246.600 119.368L247.300 119.526L248.000 119.710L248.700 119.921L249.400 120.157L250.100 120.420L250.800 120.709L251.500 121.025L252.200 121.367L252.900 121.738L253.600 122.136L254.300 122.564L255.000 123.021L255.700 123.509L256.400 124.029L257.100 124.582L257.800 125.169L258.500 125.792L259.200 126.454L259.900 127.156L260.600 127.900L261.300 128.690L262.000 129.530L262.700 130.422L263.400 131.372L264.100 132.384L264.800 133.466L265.500 134.626L266.200 135.871L266.900 136.000L267.600 136.000L268.300 136.000L269.000 136.000L269.700 136.000L270.400 136.000L271.100 136.000L271.800 136.000L272.500 136.000L273.200 136.000L273.900 136.000L274.600 136.000L275.300 136.000L276.000 136.000L276.700 136.000L277.400 136.000L278.100 136.000L278.800 136.000L279.500 136.000L280.200 136.000L280.900 136.000L281.600 136.000L282.300 136.000L283.000 136.000L283.700 136.000L284.400 136.000L285.100 136.000L285.800 136.000L286.500 136.000L287.200 136.000L287.900 136.000L288.600 136.000L289.300 136.000L290.000 136.000L290.700 135.862L291.400 135.415L292.100 135.013L292.800 134.655L293.500 134.337L294.200 134.057L294.900 133.814L295.600 133.605L296.300 133.430L297.000 133.286L297.700 133.174L298.400 133.091L299.100 133.038L299.800 133.013L300.500 133.016L301.200 133.047L301.900 133.104L302.600 133.189L303.300 133.299L304.000 133.437\" fill=\"none\" fill-opacity=\"1\" stroke=\"#af440c\" stroke-width=\"2.7\" stroke-linejoin=\"round\" stroke-dasharray=\"6 4\"/>"
    },
    "spectral-parametric-spectrum": {
      "caption": "横轴为频率，纵轴为双边谱密度，仅画非负频率。二阶拟合（蓝实线）在 2 Hz 达峰。一阶拟合（橙虚线）把相同功率均匀摊开。",
      "body": "<title>横轴为频率，纵轴为双边谱密度，仅画非负频率。二阶拟合（蓝实线）在 2 Hz 达峰。一阶拟合（橙虚线）把相同功率均匀摊开。</title><text x=\"45\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">V²/Hz</text><text x=\"143\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#1456a5\">二阶</text><text x=\"247\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#af440c\">一阶</text><path d=\"M52 40L304 40\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"46\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.6</text><path d=\"M52 88L304 88\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"94\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.3</text><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"142\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M52 32L52 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L52 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"52\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M108 136L108 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"108\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">1</text><path d=\"M164 136L164 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"164\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">2</text><path d=\"M220 136L220 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"220\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">3</text><path d=\"M276 136L276 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"276\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">4</text><text x=\"327\" y=\"160\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">Hz</text><path d=\"M52.000 131.610L53.000 131.609L54.000 131.606L55.000 131.602L56.000 131.597L57.000 131.589L58.000 131.580L59.000 131.569L60.000 131.557L61.000 131.543L62.000 131.527L63.000 131.509L64.000 131.489L65.000 131.468L66.000 131.445L67.000 131.420L68.000 131.393L69.000 131.364L70.000 131.333L71.000 131.300L72.000 131.264L73.000 131.227L74.000 131.187L75.000 131.145L76.000 131.101L77.000 131.054L78.000 131.005L79.000 130.953L80.000 130.899L81.000 130.841L82.000 130.781L83.000 130.718L84.000 130.651L85.000 130.582L86.000 130.509L87.000 130.432L88.000 130.352L89.000 130.268L90.000 130.180L91.000 130.087L92.000 129.991L93.000 129.889L94.000 129.783L95.000 129.672L96.000 129.556L97.000 129.434L98.000 129.306L99.000 129.172L100.000 129.031L101.000 128.884L102.000 128.729L103.000 128.567L104.000 128.396L105.000 128.217L106.000 128.029L107.000 127.831L108.000 127.623L109.000 127.404L110.000 127.174L111.000 126.931L112.000 126.675L113.000 126.405L114.000 126.120L115.000 125.820L116.000 125.502L117.000 125.166L118.000 124.810L119.000 124.434L120.000 124.035L121.000 123.611L122.000 123.162L123.000 122.685L124.000 122.177L125.000 121.637L126.000 121.061L127.000 120.448L128.000 119.794L129.000 119.094L130.000 118.347L131.000 117.548L132.000 116.691L133.000 115.773L134.000 114.788L135.000 113.731L136.000 112.595L137.000 111.373L138.000 110.059L139.000 108.643L140.000 107.119L141.000 105.478L142.000 103.710L143.000 101.806L144.000 99.756L145.000 97.552L146.000 95.186L147.000 92.650L148.000 89.940L149.000 87.052L150.000 83.990L151.000 80.761L152.000 77.379L153.000 73.868L154.000 70.263L155.000 66.611L156.000 62.972L157.000 59.422L158.000 56.046L159.000 52.943L160.000 50.216L161.000 47.966L162.000 46.283L163.000 45.242L164.000 44.889L165.000 45.242L166.000 46.283L167.000 47.966L168.000 50.216L169.000 52.943L170.000 56.046L171.000 59.422L172.000 62.972L173.000 66.611L174.000 70.263L175.000 73.868L176.000 77.379L177.000 80.761L178.000 83.990L179.000 87.052L180.000 89.940L181.000 92.650L182.000 95.186L183.000 97.552L184.000 99.756L185.000 101.806L186.000 103.710L187.000 105.478L188.000 107.119L189.000 108.643L190.000 110.059L191.000 111.373L192.000 112.595L193.000 113.731L194.000 114.788L195.000 115.773L196.000 116.691L197.000 117.548L198.000 118.347L199.000 119.094L200.000 119.794L201.000 120.448L202.000 121.061L203.000 121.637L204.000 122.177L205.000 122.685L206.000 123.162L207.000 123.611L208.000 124.035L209.000 124.434L210.000 124.810L211.000 125.166L212.000 125.502L213.000 125.820L214.000 126.120L215.000 126.405L216.000 126.675L217.000 126.931L218.000 127.174L219.000 127.404L220.000 127.623L221.000 127.831L222.000 128.029L223.000 128.217L224.000 128.396L225.000 128.567L226.000 128.729L227.000 128.884L228.000 129.031L229.000 129.172L230.000 129.306L231.000 129.434L232.000 129.556L233.000 129.672L234.000 129.783L235.000 129.889L236.000 129.991L237.000 130.087L238.000 130.180L239.000 130.268L240.000 130.352L241.000 130.432L242.000 130.509L243.000 130.582L244.000 130.651L245.000 130.718L246.000 130.781L247.000 130.841L248.000 130.899L249.000 130.953L250.000 131.005L251.000 131.054L252.000 131.101L253.000 131.145L254.000 131.187L255.000 131.227L256.000 131.264L257.000 131.300L258.000 131.333L259.000 131.364L260.000 131.393L261.000 131.420L262.000 131.445L263.000 131.468L264.000 131.489L265.000 131.509L266.000 131.527L267.000 131.543L268.000 131.557L269.000 131.569L270.000 131.580L271.000 131.589L272.000 131.597L273.000 131.602L274.000 131.606L275.000 131.609L276.000 131.610\" fill=\"none\" fill-opacity=\"1\" stroke=\"#1456a5\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M52.000 116.000L276.000 116.000\" fill=\"none\" fill-opacity=\"1\" stroke=\"#af440c\" stroke-width=\"2.7\" stroke-linejoin=\"round\" stroke-dasharray=\"6 4\"/><circle cx=\"164.000\" cy=\"44.889\" r=\"4\" fill=\"#1456a5\" stroke=\"white\" stroke-width=\"1.2\"/>"
    },
    "spectral-hypothesis-testing": {
      "caption": "横轴为虚警率，纵轴为检测率。蓝点从左到右依次为不报、只报强档、再报中档、全部报警。橙点只在三分之一的中档试验中报警。",
      "body": "<title>横轴为虚警率，纵轴为检测率。蓝点从左到右依次为不报、只报强档、再报中档、全部报警。橙点只在三分之一的中档试验中报警。</title><text x=\"47\" y=\"17\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">检测率</text><text x=\"230\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#1456a5\">逐档放宽门限</text><path d=\"M52 36L304 36\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"42\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">1</text><path d=\"M52 86L304 86\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"92\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.5</text><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"142\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M52 32L52 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L52 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"52\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M102.4 136L102.4 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"102.4\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.2</text><path d=\"M152.8 136L152.8 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"152.8\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.4</text><path d=\"M304 136L304 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"304\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">1</text><text x=\"275\" y=\"160\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">虚警率</text><path d=\"M102.4 136L102.4 72.66666666666666\" fill=\"none\" stroke=\"#af440c\" stroke-width=\"1.8\" stroke-dasharray=\"6 4\"/><path d=\"M52.000 136.000L77.200 86.000L152.800 46.000L304.000 36.000\" fill=\"none\" fill-opacity=\"1\" stroke=\"#1456a5\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><circle cx=\"52.000\" cy=\"136.000\" r=\"4\" fill=\"#1456a5\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"77.200\" cy=\"86.000\" r=\"4\" fill=\"#1456a5\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"152.800\" cy=\"46.000\" r=\"4\" fill=\"#1456a5\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"304.000\" cy=\"36.000\" r=\"4\" fill=\"#1456a5\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"102.400\" cy=\"72.667\" r=\"5\" fill=\"#af440c\" stroke=\"white\" stroke-width=\"1.2\"/><text x=\"187\" y=\"84\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#af440c\">随机纳入</text><text x=\"187\" y=\"107\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#af440c\">部分中档</text><path d=\"M110 74L144 79\" fill=\"none\" stroke=\"#af440c\" stroke-width=\"1.5\"/>"
    },
    "spectral-matched-filter": {
      "caption": "横轴为标准化投影，纵轴为概率密度。橙色门限右侧，蓝色小尾部面积为虚警率 0.05，绿色整片面积（含蓝色覆盖处）为检测率约 0.639。曲线只画出有限范围。",
      "body": "<title>横轴为标准化投影，纵轴为概率密度。橙色门限右侧，蓝色小尾部面积为虚警率 0.05，绿色整片面积（含蓝色覆盖处）为检测率约 0.639。曲线只画出有限范围。</title><text x=\"41\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">密度</text><text x=\"123\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#1456a5\">无信号</text><text x=\"256\" y=\"21\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#006653\">有信号</text><path d=\"M52 36L304 36\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"42\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.4</text><path d=\"M52 86L304 86\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"92\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0.2</text><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#cedbe7\" stroke-width=\"1\"/><text x=\"44\" y=\"142\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M52 32L52 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M52 136L304 136\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><path d=\"M83.5 136L83.5 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"83.5\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">-2</text><path d=\"M146.5 136L146.5 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"146.5\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">0</text><path d=\"M209.5 136L209.5 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"209.5\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">2</text><path d=\"M272.5 136L272.5 141\" fill=\"none\" stroke=\"#526d83\" stroke-width=\"1.5\"/><text x=\"272.5\" y=\"160\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#183652\">4</text><text x=\"318\" y=\"160\" text-anchor=\"end\" style=\"font:18px Arial,sans-serif;fill:#183652\"></text><path d=\"M198.313 136.000L198.313 42.360L199.000 41.654L200.000 40.699L201.000 39.830L202.000 39.052L203.000 38.365L204.000 37.773L205.000 37.277L206.000 36.878L207.000 36.578L208.000 36.377L209.000 36.277L210.000 36.277L211.000 36.377L212.000 36.578L213.000 36.878L214.000 37.277L215.000 37.773L216.000 38.365L217.000 39.052L218.000 39.830L219.000 40.699L220.000 41.654L221.000 42.694L222.000 43.816L223.000 45.016L224.000 46.291L225.000 47.636L226.000 49.050L227.000 50.527L228.000 52.063L229.000 53.655L230.000 55.299L231.000 56.989L232.000 58.721L233.000 60.492L234.000 62.296L235.000 64.130L236.000 65.989L237.000 67.868L238.000 69.764L239.000 71.672L240.000 73.588L241.000 75.507L242.000 77.427L243.000 79.343L244.000 81.252L245.000 83.149L246.000 85.032L247.000 86.898L248.000 88.743L249.000 90.564L250.000 92.359L251.000 94.126L252.000 95.861L253.000 97.563L254.000 99.231L255.000 100.861L256.000 102.453L257.000 104.005L258.000 105.516L259.000 106.985L260.000 108.410L261.000 109.793L262.000 111.131L263.000 112.424L264.000 113.673L265.000 114.877L266.000 116.036L267.000 117.151L268.000 118.221L269.000 119.247L270.000 120.230L271.000 121.170L272.000 122.069L273.000 122.926L274.000 123.742L275.000 124.520L276.000 125.258L277.000 125.960L278.000 126.625L279.000 127.255L280.000 127.850L281.000 128.413L282.000 128.944L283.000 129.445L284.000 129.916L285.000 130.359L286.000 130.775L287.000 131.165L288.000 131.530L289.000 131.872L290.000 132.192L291.000 132.491L292.000 132.769L293.000 133.028L294.000 133.269L295.000 133.494L296.000 133.702L297.000 133.895L298.000 134.073L299.000 134.239L300.000 134.391L301.000 134.532L302.000 134.662L303.000 134.782L304.000 134.892L304.000 136.000\" fill=\"#006653\" fill-opacity=\"0.38\" stroke=\"none\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M52.000 136.000L53.000 136.000L54.000 135.999L55.000 135.999L56.000 135.999L57.000 135.999L58.000 135.999L59.000 135.999L60.000 135.999L61.000 135.999L62.000 135.998L63.000 135.998L64.000 135.998L65.000 135.997L66.000 135.997L67.000 135.996L68.000 135.996L69.000 135.995L70.000 135.995L71.000 135.994L72.000 135.993L73.000 135.992L74.000 135.990L75.000 135.989L76.000 135.987L77.000 135.986L78.000 135.984L79.000 135.981L80.000 135.979L81.000 135.976L82.000 135.972L83.000 135.969L84.000 135.964L85.000 135.960L86.000 135.954L87.000 135.948L88.000 135.941L89.000 135.934L90.000 135.925L91.000 135.916L92.000 135.905L93.000 135.893L94.000 135.880L95.000 135.865L96.000 135.849L97.000 135.831L98.000 135.810L99.000 135.788L100.000 135.763L101.000 135.735L102.000 135.705L103.000 135.671L104.000 135.634L105.000 135.594L106.000 135.549L107.000 135.499L108.000 135.445L109.000 135.386L110.000 135.320L111.000 135.249L112.000 135.171L113.000 135.086L114.000 134.993L115.000 134.892L116.000 134.782L117.000 134.662L118.000 134.532L119.000 134.391L120.000 134.239L121.000 134.073L122.000 133.895L123.000 133.702L124.000 133.494L125.000 133.269L126.000 133.028L127.000 132.769L128.000 132.491L129.000 132.192L130.000 131.872L131.000 131.530L132.000 131.165L133.000 130.775L134.000 130.359L135.000 129.916L136.000 129.445L137.000 128.944L138.000 128.413L139.000 127.850L140.000 127.255L141.000 126.625L142.000 125.960L143.000 125.258L144.000 124.520L145.000 123.742L146.000 122.926L147.000 122.069L148.000 121.170L149.000 120.230L150.000 119.247L151.000 118.221L152.000 117.151L153.000 116.036L154.000 114.877L155.000 113.673L156.000 112.424L157.000 111.131L158.000 109.793L159.000 108.410L160.000 106.985L161.000 105.516L162.000 104.005L163.000 102.453L164.000 100.861L165.000 99.231L166.000 97.563L167.000 95.861L168.000 94.126L169.000 92.359L170.000 90.564L171.000 88.743L172.000 86.898L173.000 85.032L174.000 83.149L175.000 81.252L176.000 79.343L177.000 77.427L178.000 75.507L179.000 73.588L180.000 71.672L181.000 69.764L182.000 67.868L183.000 65.989L184.000 64.130L185.000 62.296L186.000 60.492L187.000 58.721L188.000 56.989L189.000 55.299L190.000 53.655L191.000 52.063L192.000 50.527L193.000 49.050L194.000 47.636L195.000 46.291L196.000 45.016L197.000 43.816L198.000 42.694L199.000 41.654L200.000 40.699L201.000 39.830L202.000 39.052L203.000 38.365L204.000 37.773L205.000 37.277L206.000 36.878L207.000 36.578L208.000 36.377L209.000 36.277L210.000 36.277L211.000 36.377L212.000 36.578L213.000 36.878L214.000 37.277L215.000 37.773L216.000 38.365L217.000 39.052L218.000 39.830L219.000 40.699L220.000 41.654L221.000 42.694L222.000 43.816L223.000 45.016L224.000 46.291L225.000 47.636L226.000 49.050L227.000 50.527L228.000 52.063L229.000 53.655L230.000 55.299L231.000 56.989L232.000 58.721L233.000 60.492L234.000 62.296L235.000 64.130L236.000 65.989L237.000 67.868L238.000 69.764L239.000 71.672L240.000 73.588L241.000 75.507L242.000 77.427L243.000 79.343L244.000 81.252L245.000 83.149L246.000 85.032L247.000 86.898L248.000 88.743L249.000 90.564L250.000 92.359L251.000 94.126L252.000 95.861L253.000 97.563L254.000 99.231L255.000 100.861L256.000 102.453L257.000 104.005L258.000 105.516L259.000 106.985L260.000 108.410L261.000 109.793L262.000 111.131L263.000 112.424L264.000 113.673L265.000 114.877L266.000 116.036L267.000 117.151L268.000 118.221L269.000 119.247L270.000 120.230L271.000 121.170L272.000 122.069L273.000 122.926L274.000 123.742L275.000 124.520L276.000 125.258L277.000 125.960L278.000 126.625L279.000 127.255L280.000 127.850L281.000 128.413L282.000 128.944L283.000 129.445L284.000 129.916L285.000 130.359L286.000 130.775L287.000 131.165L288.000 131.530L289.000 131.872L290.000 132.192L291.000 132.491L292.000 132.769L293.000 133.028L294.000 133.269L295.000 133.494L296.000 133.702L297.000 133.895L298.000 134.073L299.000 134.239L300.000 134.391L301.000 134.532L302.000 134.662L303.000 134.782L304.000 134.892\" fill=\"none\" fill-opacity=\"1\" stroke=\"#006653\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M198.313 136.000L198.313 110.216L199.000 111.131L200.000 112.424L201.000 113.673L202.000 114.877L203.000 116.036L204.000 117.151L205.000 118.221L206.000 119.247L207.000 120.230L208.000 121.170L209.000 122.069L210.000 122.926L211.000 123.742L212.000 124.520L213.000 125.258L214.000 125.960L215.000 126.625L216.000 127.255L217.000 127.850L218.000 128.413L219.000 128.944L220.000 129.445L221.000 129.916L222.000 130.359L223.000 130.775L224.000 131.165L225.000 131.530L226.000 131.872L227.000 132.192L228.000 132.491L229.000 132.769L230.000 133.028L231.000 133.269L232.000 133.494L233.000 133.702L234.000 133.895L235.000 134.073L236.000 134.239L237.000 134.391L238.000 134.532L239.000 134.662L240.000 134.782L241.000 134.892L242.000 134.993L243.000 135.086L244.000 135.171L245.000 135.249L246.000 135.320L247.000 135.386L248.000 135.445L249.000 135.499L250.000 135.549L251.000 135.594L252.000 135.634L253.000 135.671L254.000 135.705L255.000 135.735L256.000 135.763L257.000 135.788L258.000 135.810L259.000 135.831L260.000 135.849L261.000 135.865L262.000 135.880L263.000 135.893L264.000 135.905L265.000 135.916L266.000 135.925L267.000 135.934L268.000 135.941L269.000 135.948L270.000 135.954L271.000 135.960L272.000 135.964L273.000 135.969L274.000 135.972L275.000 135.976L276.000 135.979L277.000 135.981L278.000 135.984L279.000 135.986L280.000 135.987L281.000 135.989L282.000 135.990L283.000 135.992L284.000 135.993L285.000 135.994L286.000 135.995L287.000 135.995L288.000 135.996L289.000 135.996L290.000 135.997L291.000 135.997L292.000 135.998L293.000 135.998L294.000 135.998L295.000 135.999L296.000 135.999L297.000 135.999L298.000 135.999L299.000 135.999L300.000 135.999L301.000 135.999L302.000 135.999L303.000 136.000L304.000 136.000L304.000 136.000\" fill=\"#1456a5\" fill-opacity=\"0.95\" stroke=\"none\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M52.000 134.892L53.000 134.782L54.000 134.662L55.000 134.532L56.000 134.391L57.000 134.239L58.000 134.073L59.000 133.895L60.000 133.702L61.000 133.494L62.000 133.269L63.000 133.028L64.000 132.769L65.000 132.491L66.000 132.192L67.000 131.872L68.000 131.530L69.000 131.165L70.000 130.775L71.000 130.359L72.000 129.916L73.000 129.445L74.000 128.944L75.000 128.413L76.000 127.850L77.000 127.255L78.000 126.625L79.000 125.960L80.000 125.258L81.000 124.520L82.000 123.742L83.000 122.926L84.000 122.069L85.000 121.170L86.000 120.230L87.000 119.247L88.000 118.221L89.000 117.151L90.000 116.036L91.000 114.877L92.000 113.673L93.000 112.424L94.000 111.131L95.000 109.793L96.000 108.410L97.000 106.985L98.000 105.516L99.000 104.005L100.000 102.453L101.000 100.861L102.000 99.231L103.000 97.563L104.000 95.861L105.000 94.126L106.000 92.359L107.000 90.564L108.000 88.743L109.000 86.898L110.000 85.032L111.000 83.149L112.000 81.252L113.000 79.343L114.000 77.427L115.000 75.507L116.000 73.588L117.000 71.672L118.000 69.764L119.000 67.868L120.000 65.989L121.000 64.130L122.000 62.296L123.000 60.492L124.000 58.721L125.000 56.989L126.000 55.299L127.000 53.655L128.000 52.063L129.000 50.527L130.000 49.050L131.000 47.636L132.000 46.291L133.000 45.016L134.000 43.816L135.000 42.694L136.000 41.654L137.000 40.699L138.000 39.830L139.000 39.052L140.000 38.365L141.000 37.773L142.000 37.277L143.000 36.878L144.000 36.578L145.000 36.377L146.000 36.277L147.000 36.277L148.000 36.377L149.000 36.578L150.000 36.878L151.000 37.277L152.000 37.773L153.000 38.365L154.000 39.052L155.000 39.830L156.000 40.699L157.000 41.654L158.000 42.694L159.000 43.816L160.000 45.016L161.000 46.291L162.000 47.636L163.000 49.050L164.000 50.527L165.000 52.063L166.000 53.655L167.000 55.299L168.000 56.989L169.000 58.721L170.000 60.492L171.000 62.296L172.000 64.130L173.000 65.989L174.000 67.868L175.000 69.764L176.000 71.672L177.000 73.588L178.000 75.507L179.000 77.427L180.000 79.343L181.000 81.252L182.000 83.149L183.000 85.032L184.000 86.898L185.000 88.743L186.000 90.564L187.000 92.359L188.000 94.126L189.000 95.861L190.000 97.563L191.000 99.231L192.000 100.861L193.000 102.453L194.000 104.005L195.000 105.516L196.000 106.985L197.000 108.410L198.000 109.793L199.000 111.131L200.000 112.424L201.000 113.673L202.000 114.877L203.000 116.036L204.000 117.151L205.000 118.221L206.000 119.247L207.000 120.230L208.000 121.170L209.000 122.069L210.000 122.926L211.000 123.742L212.000 124.520L213.000 125.258L214.000 125.960L215.000 126.625L216.000 127.255L217.000 127.850L218.000 128.413L219.000 128.944L220.000 129.445L221.000 129.916L222.000 130.359L223.000 130.775L224.000 131.165L225.000 131.530L226.000 131.872L227.000 132.192L228.000 132.491L229.000 132.769L230.000 133.028L231.000 133.269L232.000 133.494L233.000 133.702L234.000 133.895L235.000 134.073L236.000 134.239L237.000 134.391L238.000 134.532L239.000 134.662L240.000 134.782L241.000 134.892L242.000 134.993L243.000 135.086L244.000 135.171L245.000 135.249L246.000 135.320L247.000 135.386L248.000 135.445L249.000 135.499L250.000 135.549L251.000 135.594L252.000 135.634L253.000 135.671L254.000 135.705L255.000 135.735L256.000 135.763L257.000 135.788L258.000 135.810L259.000 135.831L260.000 135.849L261.000 135.865L262.000 135.880L263.000 135.893L264.000 135.905L265.000 135.916L266.000 135.925L267.000 135.934L268.000 135.941L269.000 135.948L270.000 135.954L271.000 135.960L272.000 135.964L273.000 135.969L274.000 135.972L275.000 135.976L276.000 135.979L277.000 135.981L278.000 135.984L279.000 135.986L280.000 135.987L281.000 135.989L282.000 135.990L283.000 135.992L284.000 135.993L285.000 135.994L286.000 135.995L287.000 135.995L288.000 135.996L289.000 135.996L290.000 135.997L291.000 135.997L292.000 135.998L293.000 135.998L294.000 135.998L295.000 135.999L296.000 135.999L297.000 135.999L298.000 135.999L299.000 135.999L300.000 135.999L301.000 135.999L302.000 135.999L303.000 136.000L304.000 136.000\" fill=\"none\" fill-opacity=\"1\" stroke=\"#1456a5\" stroke-width=\"2.7\" stroke-linejoin=\"round\"/><path d=\"M198.313 28L198.313 136\" fill=\"none\" stroke=\"#af440c\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"194\" y=\"20\" text-anchor=\"middle\" style=\"font:18px Arial,sans-serif;fill:#af440c\">门限</text>"
    },
    "rtl-pair-rtl-semantics": {
      "caption": "保存首项的等效电路。蓝线传数据，绿色控制选择。同步清零优先于选择。反馈经过寄存器，不构成纯组合环。",
      "body": "<text x=\"101\" y=\"20\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">保存使能</text><path d=\"M101 27V49\" stroke=\"#087261\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(101 51) rotate(90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/><rect x=\"58\" y=\"52\" width=\"86\" height=\"75\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"101\" y=\"81\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">选输入</text><text x=\"101\" y=\"110\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">或旧值</text><text x=\"21\" y=\"75\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">x</text><path d=\"M8 83H56\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(57 83) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><path d=\"M144 89H199\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(200 89) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><text x=\"171\" y=\"78\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">d</text><rect x=\"201\" y=\"52\" width=\"82\" height=\"75\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"242\" y=\"81\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">首项</text><text x=\"242\" y=\"107\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">寄存器</text><path d=\"M283 89H323\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(325 89) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><text x=\"307\" y=\"74\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">q</text><path d=\"M302 89V153H27V112H56\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(57 112) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><text x=\"157\" y=\"171\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">保持时回送旧值</text><text x=\"242\" y=\"20\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">时钟与复位</text><path d=\"M242 27V49\" stroke=\"#087261\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(242 51) rotate(90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/>"
    },
    "rtl-pair-testbench": {
      "caption": "仿真片段，时间单位为 ns。虚线对齐上升沿，阶梯上高下低。复位已撤销。35 ns 写入和，橙点标出 36 ns 的核对时刻。",
      "body": "<text x=\"98\" y=\"17\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">15</text><path d=\"M98 23v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 31v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 39v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 47v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 55v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 63v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 71v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 79v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 87v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 95v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 103v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 111v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 119v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 127v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 135v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 143v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M98 151v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"158\" y=\"17\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">25</text><path d=\"M158 23v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 31v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 39v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 47v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 55v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 63v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 71v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 79v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 87v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 95v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 103v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 111v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 119v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 127v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 135v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 143v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M158 151v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"218\" y=\"17\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">35</text><path d=\"M218 23v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 31v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 39v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 47v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 55v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 63v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 71v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 79v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 87v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 95v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 103v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 111v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 119v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 127v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 135v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 143v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M218 151v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"278\" y=\"17\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">45</text><path d=\"M278 23v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 31v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 39v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 47v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 55v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 63v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 71v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 79v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 87v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 95v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 103v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 111v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 119v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 127v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 135v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 143v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M278 151v4\" stroke=\"#52667e\" stroke-width=\"1\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"30\" y=\"17\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">ns</text><text x=\"31\" y=\"42\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">clk</text><path d=\"M68 45H98V29H128V45H158V29H188V45H218V29H248V45H278V29H308V45\" stroke=\"#24548c\" stroke-width=\"2.6\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"31\" y=\"71\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">valid</text><path d=\"M68 58H128V74H188V58H308\" stroke=\"#087261\" stroke-width=\"2.6\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"31\" y=\"100\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">have</text><path d=\"M68 103H98V87H218V103H278V87H308\" stroke=\"#087261\" stroke-width=\"2.6\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"31\" y=\"129\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">done</text><path d=\"M68 132H218V116H278V132H308\" stroke=\"#94520b\" stroke-width=\"2.6\" fill=\"none\" stroke-linejoin=\"round\"/><text x=\"31\" y=\"162\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">sum</text><rect x=\"68\" y=\"143\" width=\"147\" height=\"26\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"141.5\" y=\"162\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">0</text><rect x=\"220\" y=\"143\" width=\"88\" height=\"26\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"264\" y=\"162\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">263</text><path d=\"M224 110v4\" stroke=\"#94520b\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M224 111h0.1\" stroke=\"#94520b\" stroke-width=\"4\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M221 111a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" stroke=\"#94520b\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/>"
    },
    "rtl-pair-datapath": {
      "caption": "上方是两态控制器，有效时沿箭头切换，空拍保持，复位回到等首项。下方蓝线送数据，绿色写使能控制首项寄存器与结果寄存器。",
      "body": "<rect x=\"9\" y=\"8\" width=\"90\" height=\"36\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"54\" y=\"32\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">等首项</text><rect x=\"231\" y=\"8\" width=\"90\" height=\"36\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"276\" y=\"32\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">等次项</text><path d=\"M99 18H229M231 35H101\" stroke=\"#087261\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(230 18) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/><path transform=\"translate(100 35) rotate(180)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/><text x=\"56\" y=\"72\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">save</text><text x=\"275\" y=\"72\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">emit</text><path d=\"M54 44V54M276 44V54M54 78V94M276 78V94\" stroke=\"#087261\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(54 95) rotate(90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/><path transform=\"translate(276 95) rotate(90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#087261\"/><rect x=\"10\" y=\"96\" width=\"88\" height=\"36\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"54\" y=\"120\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">first</text><rect x=\"137\" y=\"96\" width=\"56\" height=\"36\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"165\" y=\"120\" style=\"font-size:23px;font-weight:600\" text-anchor=\"middle\">+</text><rect x=\"231\" y=\"96\" width=\"90\" height=\"36\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"276\" y=\"120\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">sum</text><path d=\"M98 114H135M193 114H229\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(136 114) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><path transform=\"translate(230 114) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><text x=\"109\" y=\"170\" style=\"font-size:20px;font-weight:600\" text-anchor=\"middle\">x</text><path d=\"M96 163H54V134M122 163H165V134\" stroke=\"#24548c\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(54 133) rotate(-90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><path transform=\"translate(165 133) rotate(-90)\" d=\"M0 0L-8 -4V4Z\" fill=\"#24548c\"/><text x=\"256\" y=\"165\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">done ← emit</text>"
    },
    "rtl-pair-pipeline-rtl": {
      "caption": "每列从上方标出的起始沿持续到下一沿。蓝色做加法，绿色算三倍，横线是气泡。A 在沿 0 接收，在沿 2 写入输出寄存器。",
      "body": "<text x=\"43\" y=\"23\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">起始沿</text><text x=\"43\" y=\"60\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">加法</text><text x=\"43\" y=\"102\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">三倍</text><text x=\"43\" y=\"144\" style=\"font-size:18px;font-weight:500\" text-anchor=\"middle\">沿后值</text><text x=\"109\" y=\"23\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">0</text><rect x=\"88\" y=\"35\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"109\" y=\"59\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">A</text><rect x=\"88\" y=\"77\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"109\" y=\"101\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><rect x=\"88\" y=\"119\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"109\" y=\"143\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><text x=\"157\" y=\"23\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">1</text><rect x=\"136\" y=\"35\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"157\" y=\"59\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">B</text><rect x=\"136\" y=\"77\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"157\" y=\"101\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">A</text><rect x=\"136\" y=\"119\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"157\" y=\"143\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><text x=\"205\" y=\"23\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">2</text><rect x=\"184\" y=\"35\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"205\" y=\"59\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><rect x=\"184\" y=\"77\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"205\" y=\"101\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">B</text><rect x=\"184\" y=\"119\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"205\" y=\"143\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">A</text><text x=\"253\" y=\"23\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">3</text><rect x=\"232\" y=\"35\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"253\" y=\"59\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">C</text><rect x=\"232\" y=\"77\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"253\" y=\"101\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><rect x=\"232\" y=\"119\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"253\" y=\"143\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">B</text><text x=\"301\" y=\"23\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">4</text><rect x=\"280\" y=\"35\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"301\" y=\"59\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text><rect x=\"280\" y=\"77\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"301\" y=\"101\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">C</text><rect x=\"280\" y=\"119\" width=\"42\" height=\"36\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"301\" y=\"143\" style=\"font-size:19px;font-weight:600\" text-anchor=\"middle\">–</text>"
    },
    "rtl-pair-fpga": {
      "caption": "从运算和存储需求判断候选资源。上两行是本设计的推断方向，下两行是假设增加缓存或乘加时的选择。映射须通过器件报告核实。",
      "body": "<rect x=\"5\" y=\"5\" width=\"124\" height=\"34\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"67\" y=\"28\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">选择与加法</text><path d=\"M129 22h33\" stroke=\"#52667e\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(163 22) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#52667e\"/><rect x=\"165\" y=\"5\" width=\"160\" height=\"34\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"245\" y=\"28\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">LUT 与进位链</text><rect x=\"5\" y=\"49\" width=\"124\" height=\"34\" rx=\"6\" fill=\"#e3efff\" stroke=\"#24548c\" stroke-width=\"1.5\"/><text x=\"67\" y=\"72\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">跨拍保存</text><path d=\"M129 66h33\" stroke=\"#52667e\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(163 66) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#52667e\"/><rect x=\"165\" y=\"49\" width=\"160\" height=\"34\" rx=\"6\" fill=\"#d9f4ed\" stroke=\"#087261\" stroke-width=\"1.5\"/><text x=\"245\" y=\"72\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">FF 与使能</text><rect x=\"5\" y=\"93\" width=\"124\" height=\"34\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"67\" y=\"116\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">多字缓存</text><path d=\"M129 110h33\" stroke=\"#52667e\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(163 110) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#52667e\"/><rect x=\"165\" y=\"93\" width=\"160\" height=\"34\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"245\" y=\"116\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">BRAM 或 LUT</text><rect x=\"5\" y=\"137\" width=\"124\" height=\"34\" rx=\"6\" fill=\"#edf1f7\" stroke=\"#52667e\" stroke-width=\"1.5\"/><text x=\"67\" y=\"160\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">可变乘加</text><path d=\"M129 154h33\" stroke=\"#52667e\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\"/><path transform=\"translate(163 154) rotate(0)\" d=\"M0 0L-8 -4V4Z\" fill=\"#52667e\"/><rect x=\"165\" y=\"137\" width=\"160\" height=\"34\" rx=\"6\" fill=\"#ffeed0\" stroke=\"#94520b\" stroke-width=\"1.5\"/><text x=\"245\" y=\"160\" style=\"font-size:18px;font-weight:600\" text-anchor=\"middle\">DSP 或逻辑</text>"
    }
  }
};

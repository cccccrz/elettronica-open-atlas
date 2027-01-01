/* Original public chapter 03 teaching content. */
window.ATLAS_PILOT = {
  "schemaVersion": 1,
  "chapterId": "probability-families",
  "chapterTitle": "典型概率分布",
  "intro": "当类型与参数确定后，概率分布为所有可能的结果规定了概率。先从离散计数和等待开始，再到连续等待与误差。改变参数、观察质量/密度及累积分布，将模型假设与概率计算对应起来。",
  "lessons": [
    {
      "id": "probability-families-bernoulli",
      "title": "Bernoulli 分布",
      "english": "Bernoulli distribution",
      "definition": "用一枚只记录“成功/失败”的传感器描述一次试验：例如一次数据包传输，成功记 1，失败记 0。令成功概率为 p。随机变量 X∈{0,1} 且 P(X=1)=p、P(X=0)=1−p 时，称 X 服从 Bernoulli 分布，记 X∼Bern(p)，其中 0≤p≤1。",
      "formula": "P(X=1)=p；P(X=0)=1−p；E[X]=p；Var(X)=p(1−p)。",
      "example": "一台检测设备每次报出故障的概率为 0.1，X=1 表示本次报警。求报警概率、均值和标准差。",
      "mistake": "不要把 p 当成变量 X 的数值，也不要把一次试验成功概率和多次至少一次成功概率混为一谈。p=0 或 1 时分布仍合法，只是随机量变成常数。",
      "sections": [
        {
          "title": "两根柱与累积分布",
          "body": "概率质量函数（PMF）在 0 与 1 处各有一根柱，高度分别为 1−p 和 p；柱高表示概率，总和为 1。累积分布函数（CDF）F(x)=P(X≤x)：x<0 时为 0，0≤x<1 时为 1−p，x≥1 时为 1。阶跃右连续。把 p 调高，1 处的柱增高而 0 处的柱降低。"
        },
        {
          "title": "为什么均值就是成功率",
          "body": "定义 E[X]=ΣxP(X=x)，所以 E[X]=0·(1−p)+1·p=p。因为 X²=X，E[X²]=p，Var(X)=E[X²]−E[X]²=p−p²。方差在 p=1/2 最大（1/4），说明最难预测的是成败各半。独立同分布的 Bernoulli 变量之和将得到下一节的二项分布。"
        }
      ],
      "examples": [
        {
          "prompt": "一台检测设备每次报出故障的概率为 0.1，X=1 表示本次报警。求报警概率、均值和标准差。",
          "solution": "P(X=1)=0.1，E[X]=0.1。Var(X)=0.1×0.9=0.09，标准差为 √0.09=0.3。这里 X 是报警指示量，不是故障严重程度。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-binomial",
      "title": "二项分布",
      "english": "Binomial distribution",
      "definition": "固定进行 n 次相互独立、具有相同成功概率 p 的 Bernoulli 试验，令 X 为成功总次数。X∼Bin(n,p)，其中 n 为非负整数，0≤p≤1，X 只能取 0,1,…,n。若 p=0 或 n=0，X 恒为 0；p=1 时 X 恒为 n，质量函数端点按相应极限解释。它回答的是“做 n 次，总共成功几次”，而非等待第几次才成功。",
      "formula": "P(X=k)=C(n,k)p^k(1−p)^(n−k)，k=0,…,n；E[X]=np；Var(X)=np(1−p)。C(n,k)=n!/[k!(n−k)!]。",
      "example": "独立发送 5 个数据包，每包成功概率 0.8。求恰有 4 包成功和至少 4 包成功的概率。",
      "mistake": "独立与同一成功概率都是标准二项模型的条件。若 p 随试验变化，或不放回抽样导致相关，不能直接使用二项分布。",
      "sections": [
        {
          "title": "组合数为何出现",
          "body": "指定 k 次成功、其余失败的一种结果顺序，其概率为 p^k(1−p)^(n−k)。在 n 个位置中任选 k 个成功位置，共 C(n,k) 种互斥顺序，所以乘以组合数。总概率由二项式定理得 (p+1−p)^n=1。CDF F(x)=Σ_{k=0}^{min(n,⌊x⌋)}P(X=k)，当 x<0 时为 0。"
        },
        {
          "title": "成功次数如何波动",
          "body": "写 X=X₁+…+Xₙ，其中 Xᵢ∼Bern(p)。期望线性给 np；独立使各协方差为零，从而方差相加得到 np(1−p)。例如 n=100、p=0.1 时中心在 10 附近，不表示每轮必恰有 10 次成功。在 n≥1 的条件下，增加 n 会使成功比例 X/n 的方差 p(1−p)/n 下降。"
        }
      ],
      "examples": [
        {
          "prompt": "独立发送 5 个数据包，每包成功概率 0.8。求恰有 4 包成功和至少 4 包成功的概率。",
          "solution": "P(X=4)=5×0.8⁴×0.2=0.4096；P(X=5)=0.8⁵=0.32768。两事件互斥，因此 P(X≥4)=0.4096+0.32768=0.73728。E[X]=4，Var(X)=0.8。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-poisson",
      "title": "Poisson 分布",
      "english": "Poisson distribution",
      "definition": "在固定时间或空间窗口内记录发生事件的次数，例如理想化的随机到达请求。若 X 为非负整数，参数 λ>0，且 P(X=k)=e^(−λ)λ^k/k!，则称 X∼Pois(λ)。λ 是这个窗口内的平均计数，不是概率。若 λ=0，则取其退化极限 X=0。",
      "formula": "P(X=k)=e^(−λ)λ^k/k!，k=0,1,…；E[X]=Var(X)=λ；F(x)=Σ_{k=0}^{⌊x⌋}P(X=k)（x≥0），x<0 时为 0。",
      "example": "理想化请求到达率为每秒 2 次，满足齐次 Poisson 过程。求 0.5 秒内无请求及至少一个请求的概率。",
      "mistake": "λ 可以大于 1，也不是每秒速率本身。若单位时间速率为 r 并符合齐次 Poisson 过程条件，长度 t 的窗口参数才为 λ=rt。突发聚集或强相关的事件不能仅凭平均速率就假定 Poisson。",
      "sections": [
        {
          "title": "从许多小概率试验逼近",
          "body": "设 n 很大、p=λ/n，固定 k。二项概率可写为 C(n,k)(λ/n)^k(1−λ/n)^(n−k)。C(n,k)/n^k→1/k!，(1−λ/n)^n→e^(−λ)，其余因子趋近 1，因此趋于 Poisson 质量函数。归一化来自 e^λ=Σλ^k/k!。这是 n→∞、np→λ 条件下的极限，不是任意二项都等于 Poisson。"
        },
        {
          "title": "均值与方差的推导",
          "body": "E[X]=Σ_{k≥1}k e^(−λ)λ^k/k!=λ e^(−λ)Σ_{j≥0}λ^j/j!=λ。同理 E[X(X−1)]=λ²，由 X²=X(X−1)+X 得 Var(X)=λ²+λ−λ²=λ。λ 增大时峰值右移、标准差 √λ 增大。"
        }
      ],
      "examples": [
        {
          "prompt": "理想化请求到达率为每秒 2 次，满足齐次 Poisson 过程。求 0.5 秒内无请求及至少一个请求的概率。",
          "solution": "λ=2×0.5=1。P(X=0)=e^(−1)≈0.3679，所以 P(X≥1)=1−e^(−1)≈0.6321。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-geometric",
      "title": "几何分布",
      "english": "Geometric distribution",
      "definition": "反复进行独立 Bernoulli 试验，每次成功概率 p 不变且 0<p≤1。令 X 表示直到第一次成功所需的试验次数（包括成功的那次），则 X∼Geom(p)，取值从 1 开始。它描述离散等待时间。",
      "formula": "P(X=k)=(1−p)^(k−1)p（k=1,2,…）；P(X>m)=(1−p)^m（m=0,1,…）；E[X]=1/p；Var(X)=(1−p)/p²。",
      "example": "重传系统每次独立成功概率 p=0.25。求第 3 次才成功、4 次内成功的概率及平均尝试次数。",
      "mistake": "有些教材把成功前失败次数 Y=X−1 称为几何分布，支持集从 0 开始，质量 P(Y=k)=p(1−p)^k，k=0,1,…，均值为 (1−p)/p，方差与 X 相同；当 p=1 时 X 恒为 1，m=0 的尾概率为 1。务必先确定定义。p=0 时不会成功，不是有限取值的标准几何分布。",
      "sections": [
        {
          "title": "为何尾概率是等比数列",
          "body": "第一次成功恰在 k 次，需要前 k−1 次全部失败，再成功一次。X>m 表示前 m 次均失败，故尾概率 (1−p)^m。对于 x≥1，F(x)=1−(1−p)^⌊x⌋，当 x<1，F(x)=0。"
        },
        {
          "title": "无记忆性与平均等待",
          "body": "在 P(X>m)>0 时，对非负整数 m,n，P(X>m+n|X>m)=(1−p)^n=P(X>n)。已连续失败 m 次，并不会改变之后还需等待的分布。利用非负整数随机量的尾和公式 E[X]=Σ_{m≥0}P(X>m)，几何级数给 1/p。对等比级数求导可得 E[X(X−1)]=2(1−p)/p²，再计算方差。"
        }
      ],
      "examples": [
        {
          "prompt": "重传系统每次独立成功概率 p=0.25。求第 3 次才成功、4 次内成功的概率及平均尝试次数。",
          "solution": "P(X=3)=0.75²×0.25=0.140625；P(X≤4)=1−0.75⁴≈0.6836。E[X]=4。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-uniform",
      "title": "均匀分布",
      "english": "Continuous uniform distribution",
      "definition": "假设某一连续量在区间 [a,b] 上没有偏好，各等长度子区间具有相等概率。定义 X∼U(a,b)，a<b，区间内密度恒为 1/(b−a)，区间外为 0。比如一个周期内均匀到达的相位。",
      "formula": "f(x)=1/(b−a)（a≤x≤b），其他为 0；F(x)=0（x<a），(x−a)/(b−a)（a≤x≤b），1（x>b）；E[X]=(a+b)/2；Var(X)=(b−a)²/12。",
      "example": "理想采样相位在 0 到 10 ms 均匀分布。求等待不超过 3 ms 的概率、均值和方差。",
      "mistake": "连续随机量单点概率 P(X=x)=0，与密度在该点非零不矛盾。密度可以大于 1，只要总面积为 1。均匀分布不是所有随机性的默认模型。",
      "sections": [
        {
          "title": "矩形面积就是概率",
          "body": "概率密度函数（PDF）在区间上形成矩形，总面积 (b−a)·1/(b−a)=1。对 [c,d]，P(c≤X≤d) 等于区间交集 [c,d]∩[a,b] 的长度除以 b−a。CDF 随 x 在线性段上涨，区间以外保持常值。"
        },
        {
          "title": "均值与方差如何产生",
          "body": "关于中点对称，所以均值 m=(a+b)/2，也可用 E[X]=∫ₐᵇx/(b−a)dx 得到。换元 u=x−m，令 L=b−a，则 Var(X)=(1/L)∫₋ᴸ⁄²ᴸ⁄²u²du=L²/12。区间宽度翻倍，标准差翻倍、方差变成四倍。"
        }
      ],
      "examples": [
        {
          "prompt": "理想采样相位在 0 到 10 ms 均匀分布。求等待不超过 3 ms 的概率、均值和方差。",
          "solution": "P(X≤3)=3/10=0.3；E[X]=5 ms；Var(X)=10²/12≈8.333 ms²。若等待是物理系统产生的而非均匀随机到达，应先确认模型条件。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-exponential",
      "title": "指数分布",
      "english": "Exponential distribution",
      "definition": "描述连续的等待时间，例如齐次 Poisson 过程从当前时刻到下一次事件的时间。若等待量 X≥0，速率 λ>0，密度 f(x)=λe^(−λx)（x≥0），则 X∼Exp(λ)。λ 的量纲是 1/时间。",
      "formula": "f(x)=λe^(−λx)（x≥0）；F(x)=1−e^(−λx)（x≥0），负半轴为 0；P(X>t)=e^(−λt)（t≥0）；E[X]=1/λ；Var(X)=1/λ²。",
      "example": "随机请求的到达率为每秒 0.5 次且满足齐次 Poisson 过程。等待超过 3 秒的概率是多少？已等 3 秒后还要等超过 2 秒的概率呢？",
      "mistake": "不要把速率 λ 与均值 1/λ 混淆。指数模型不是所有设备寿命都适用：老化设备的故障率可能随时间升高，不具备无记忆性。",
      "sections": [
        {
          "title": "从零次到达推导等待分布",
          "body": "若 N(t)∼Pois(λt) 是长度 t 窗口内的到达数，则等待 X>t 等价于 N(t)=0。P(X>t)=e^(−λt)，得到 F(t)=1−e^(−λt)，求导得到 PDF。概率是面积或 CDF 差，不是密度值。"
        },
        {
          "title": "无记忆的连续版本",
          "body": "对 s,t≥0，P(X>s+t|X>s)=e^(−λ(s+t))/e^(−λs)=e^(−λt)=P(X>t)。与几何分布一样，已等待多久不改变剩余等待的分布。由尾积分公式 E[X]=∫₀∞P(X>t)dt=1/λ；再次积分 E[X²]=2∫₀∞t e^(−λt)dt=2/λ²，得到 Var(X)=1/λ²。"
        }
      ],
      "examples": [
        {
          "prompt": "随机请求的到达率为每秒 0.5 次且满足齐次 Poisson 过程。等待超过 3 秒的概率是多少？已等 3 秒后还要等超过 2 秒的概率呢？",
          "solution": "P(X>3)=e^(−0.5×3)≈0.2231。由无记忆性，P(X>5|X>3)=P(X>2)=e^(−1)≈0.3679。平均等待 2 秒。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-normal",
      "title": "正态分布",
      "english": "Normal (Gaussian) distribution",
      "definition": "当许多相互独立的小误差相加时，常能用正态分布近似总体误差。严格定义 X∼N(μ,σ²) 为密度 f(x)=exp[−(x−μ)²/(2σ²)]/(σ√(2π))，x∈ℝ，其中 μ∈ℝ、σ>0。均值为 μ、方差为 σ²，钟形曲线关于 μ 对称。",
      "formula": "E[X]=μ；Var(X)=σ²；Z=(X−μ)/σ∼N(0,1)；Φ(z)=P(Z≤z)；P(a≤X≤b)=Φ((b−μ)/σ)−Φ((a−μ)/σ)。",
      "example": "测量误差 X 以 V 为单位，X∼N(0,0.2²)，其均值为 0 V、标准差为 0.2 V。求误差绝对值不超过 0.4 V 的概率。",
      "mistake": "σ 是标准差，σ² 才是方差。正态的 PDF 不代表点概率；CDF 没有初等函数形式，通常用表或数值算法。中央极限定理有条件，例如独立同分布且有限非零方差的随机变量之标准化和趋于标准正态，不能因为一个变量是连续的就假设为正态。",
      "sections": [
        {
          "title": "曲线平移、伸缩与面积",
          "body": "μ 决定中心；σ 增大使曲线变宽变低，总面积仍为 1。标准化 z=(x−μ)/σ 把物理量的距离转成标准差单位，而且保持事件的先后顺序。由高斯积分 ∫ℝ e^(−z²/2)dz=√(2π) 可知密度归一；对称性给均值 μ，标准正态的二阶矩为 1（可用分部积分验证）。"
        },
        {
          "title": "误差落在一个标准差内有多常见",
          "body": "Φ(−z)=1−Φ(z) 源于对称性。对标准正态，P(|Z|≤1)≈0.6827，|Z|≤2 约 0.9545，|Z|≤3 约 0.9973。它们是正态模型的特定概率，而非任意分布的结论。后续随机向量可把钟形曲线推广到多维高斯。"
        }
      ],
      "examples": [
        {
          "prompt": "测量误差 X 以 V 为单位，X∼N(0,0.2²)，其均值为 0 V、标准差为 0.2 V。求误差绝对值不超过 0.4 V 的概率。",
          "solution": "标准化边界为 −0.4/0.2=−2 与 0.4/0.2=2。P(−0.4≤X≤0.4)=Φ(2)−Φ(−2)=2Φ(2)−1≈0.9545。误差超过该范围约 4.55%。"
        }
      ],
      "demo": "probability-distribution-lab"
    },
    {
      "id": "probability-families-moment-generating",
      "title": "矩母函数与特征函数",
      "english": "Moment-generating and characteristic functions",
      "definition": "进阶：一个分布除了用 PMF/PDF/CDF 表示，还可以通过期望形式进行变换。矩母函数（MGF）M_X(t)=E[e^(tX)]（t 为实数，要求该期望有限）；特征函数（CF）φ_X(ω)=E[e^(jωX)]（ω 为实数，j²=−1）。特征函数总存在，因为 |e^(jωX)|=1。",
      "formula": "若 M_X(t) 在 0 的某邻域有限，M_X⁽ʳ⁾(0)=E[Xʳ]。若 E[|X|ʳ]<∞，φ_X⁽ʳ⁾(0)=jʳE[Xʳ]。独立 X,Y 时 φ_{X+Y}=φ_Xφ_Y，MGF 在有限定义域内同理。",
      "example": "有 3 个独立 Bernoulli 试验，成功概率 p=0.2。用 MGF 计算成功次数 X 的均值。",
      "mistake": "MGF 不一定在零点附近存在；例如标准 Cauchy 分布没有满足此条件的 MGF，但特征函数存在。CF 与 PDF 的傅里叶变换符号约定可能相反；不能把它机械写成同一个公式。",
      "sections": [
        {
          "title": "用 Bernoulli 的变换看到“矩”",
          "body": "X∼Bern(p)，M_X(t)=1−p+p e^t，φ_X(ω)=1−p+p e^(jω)。M_X(0)=1；一阶导数在 0 为 p，二阶导数在 0 也为 p，所以 Var(X)=M″_X(0)−[M′_X(0)]²=p−p²。求导交换需要上述邻域条件。"
        },
        {
          "title": "独立求和为何可变成乘积",
          "body": "e^(jω(X+Y))=e^(jωX)e^(jωY)，独立性令乘积的期望等于各期望之积，因此 φ_{X+Y}=φ_X φ_Y。这与卷积在变换域中变成乘积的思想相通。特征函数唯一确定分布，MGF 若在 0 的邻域有限也唯一确定分布；精确反演需更进一步的定理。"
        }
      ],
      "examples": [
        {
          "prompt": "有 3 个独立 Bernoulli 试验，成功概率 p=0.2。用 MGF 计算成功次数 X 的均值。",
          "solution": "每个 M(t)=0.8+0.2e^t，因此 X 的 MGF 为 (0.8+0.2e^t)^3。求导：M′_X(t)=3(0.8+0.2e^t)^2·0.2e^t；令 t=0 得 E[X]=0.6，与二项分布 np 一致。"
        }
      ],
      "demo": null
    },
    {
      "id": "probability-families-tails",
      "title": "尾部概率和常用界",
      "english": "Tail probabilities and probability bounds",
      "definition": "进阶：尾部概率描述随机变量取极端值的风险。例如误差幅度超过容许阈值。知道完整 CDF 时可以直接求概率；当仅知道均值、方差或某个矩时，可用不等式给出保守上界。",
      "formula": "P(X>x)=1−F(x)；P(X≥x)=1−F(x⁻)，F(x⁻)=P(X<x)。Markov：X≥0、a>0 时 P(X≥a)≤E[X]/a（有限期望）；Chebyshev：有限方差、a>0 时 P(|X−μ|≥a)≤σ²/a²。",
      "example": "某测量误差均值为 0、标准差为 2 mV，但不知道分布。求误差绝对值至少 6 mV 的概率上界；若额外知道误差正态，精确概率约是多少？",
      "mistake": "概率界并不是精确概率；上界大于 1 时应取 min(1,上界)。不能直接对有正负取值的变量 X 使用非负 Markov 形式。离散分布在边界可能有概率质量，区分 > 与 ≥。",
      "sections": [
        {
          "title": "从指示变量推导上界",
          "body": "当 X≥0 时，X≥a·1_{X≥a} 恒成立。两边取期望，E[X]≥aP(X≥a)，得到 Markov 不等式。将非负变量换成 (X−μ)²，并把阈值换为 a²，就得到 Chebyshev 不等式。它不要求正态分布。"
        },
        {
          "title": "指数型上界",
          "body": "如果 t>0 且 M_X(t)<∞，对非负变量 e^(tX) 使用 Markov，不难得到 P(X≥a)≤e^(−ta)M_X(t)。选择不同的 t 可缩紧上界，即 Chernoff 型思路。它依赖 MGF 的存在性及适当的 t，而非无条件适用。"
        }
      ],
      "examples": [
        {
          "prompt": "某测量误差均值为 0、标准差为 2 mV，但不知道分布。求误差绝对值至少 6 mV 的概率上界；若额外知道误差正态，精确概率约是多少？",
          "solution": "Chebyshev 给 P(|X|≥6)≤4/36=1/9≈11.11%。如果确知为正态，阈值是 3σ，精确概率 2[1−Φ(3)]≈0.27%。11.11% 是只知方差的普适保证，不是预测的真实发生率。"
        }
      ],
      "demo": null
    }
  ]
};

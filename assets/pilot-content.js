window.ATLAS_PILOT = {
  "schemaVersion": 1,
  "chapterId": "probability-families",
  "chapterTitle": "典型概率分布",
  "intro": "当类型与参数确定后，概率分布为所有可能的结果规定了概率。先从离散计数和等待开始，再到连续等待与误差。改变参数、观察质量/密度及累积分布，将模型假设与概率计算对应起来。",
  "lessons": [
    {
      "id": "probability-families-bernoulli",
      "title": "伯努利分布",
      "english": "Bernoulli distribution",
      "definition": "用一枚只记录“成功/失败”的传感器描述一次试验：例如一次数据包传输，成功记 1，失败记 0。令成功概率为 \\(p\\)。若**随机变量**（Random variable） \\(X\\in\\{0,1\\}\\)，且 \\(P(X=1)=p\\)、\\(P(X=0)=1-p\\)，称 \\(X\\) 服从**伯努利分布**（Bernoulli distribution），记作 \\(X\\sim\\mathrm{Bern}(p)\\)，其中 \\(0\\le p\\le1\\)。",
      "formula": "\\[P(X=1)=p\\]\\[P(X=0)=1-p\\]\\[E[X]=p\\]\\[\\mathrm{Var}(X)=p(1-p)\\]",
      "example": "一台检测设备每次报出故障的概率为 \\(0.1\\)，\\(X=1\\) 表示本次报警。求报警概率、均值和标准差（Standard deviation）。",
      "mistake": "不要把 \\(p\\) 当成变量 \\(X\\) 的数值，也不要把一次试验成功概率和多次至少一次成功概率混为一谈。\\(p=0\\) 或 \\(p=1\\) 时分布仍合法，只是随机量变成常数。",
      "sections": [
        {
          "number": "03.01.01",
          "title": "两根柱与累积分布",
          "body": "**概率质量函数**（Probability Mass Function, PMF）在 0 与 1 处各有一根柱，高度分别为 \\(1-p\\) 和 \\(p\\)；柱高表示概率，总和为 1。**累积分布函数**（Cumulative Distribution Function, CDF）是 \\(F(x)=P(X\\le x)\\)：\\(x<0\\) 时为 0，\\(0\\le x<1\\) 时为 \\(1-p\\)，\\(x\\ge1\\) 时为 1。阶跃右连续。把 \\(p\\) 调高，1 处的柱增高而 0 处的柱降低。"
        },
        {
          "number": "03.01.02",
          "title": "为什么均值就是成功率",
          "body": "**均值**（Mean）定义为 \\(E[X]=\\sum_x xP(X=x)\\)，所以 \\(E[X]=0(1-p)+1p=p\\)。因为 \\(X^2=X\\)，可知 \\(E[X^2]=p\\)。**方差**（Variance）计算为 \\[\\mathrm{Var}(X)=E[X^2]-E[X]^2=p-p^2.\\] 在 \\(p=1/2\\) 时方差最大，等于 \\(1/4\\)，说明最难预测的是成败各半。独立同分布（Independent and identically distributed, IID）的伯努利变量之和将得到下一节的二项分布。"
        }
      ],
      "examples": [
        {
          "prompt": "一台检测设备每次报出故障的概率为 \\(0.1\\)，\\(X=1\\) 表示本次报警。求报警概率、均值和标准差（Standard deviation）。",
          "solution": "\\(P(X=1)=0.1\\)，\\(E[X]=0.1\\)。\\(\\mathrm{Var}(X)=0.1\\times0.9=0.09\\)，标准差为 \\(\\sqrt{0.09}=0.3\\)。这里 \\(X\\) 是报警指示量，不是故障严重程度。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.01"
    },
    {
      "id": "probability-families-binomial",
      "title": "二项分布",
      "english": "Binomial distribution",
      "definition": "固定进行 \\(n\\) 次相互独立、具有相同成功概率 \\(p\\) 的伯努利试验，令 \\(X\\) 为成功总次数。**二项分布**（Binomial distribution）记作 \\(X\\sim\\mathrm{Bin}(n,p)\\)，其中 \\(n\\) 为非负整数，\\(0\\le p\\le1\\)，取值 \\(X\\in\\{0,1,\\ldots,n\\}\\)。若 \\(p=0\\) 或 \\(n=0\\)，\\(X\\) 恒为 0；\\(p=1\\) 时 \\(X\\) 恒为 \\(n\\)。质量函数的端点按相应极限解释。它回答“做 \\(n\\) 次，总共成功几次”，而非等待第几次才成功。",
      "formula": "\\[P(X=k)=\\frac{n!}{k!(n-k)!}p^k(1-p)^{n-k}\\]\\[k=0,\\ldots,n\\]\\[E[X]=np\\]\\[\\mathrm{Var}(X)=np(1-p)\\]",
      "example": "独立发送 5 个数据包，每包成功概率 \\(0.8\\)。求恰有 4 包成功和至少 4 包成功的概率。",
      "mistake": "独立与同一成功概率都是标准二项模型的条件。若 \\(p\\) 随试验变化，或不放回抽样导致相关，不能直接使用二项分布。",
      "sections": [
        {
          "number": "03.02.01",
          "title": "组合数为何出现",
          "body": "指定 \\(k\\) 次成功、其余失败的一种结果顺序，其概率为 \\(p^k(1-p)^{n-k}\\)。在 \\(n\\) 个位置中任选 \\(k\\) 个成功位置，共 \\(\\frac{n!}{k!(n-k)!}\\) 种互斥顺序，所以乘以组合数。总概率由二项式定理（Binomial theorem）得 \\((p+1-p)^n=1\\)。当 \\(x\\ge0\\) 时，\\[F(x)=\\sum_{k=0}^{\\min(n,\\lfloor x\\rfloor)}P(X=k).\\] 当 \\(x<0\\) 时，\\(F(x)=0\\)。"
        },
        {
          "number": "03.02.02",
          "title": "成功次数如何波动",
          "body": "写 \\(X=X_1+\\cdots+X_n\\)，其中 \\(X_i\\sim\\mathrm{Bern}(p)\\)。期望线性给 \\(E[X]=np\\)；独立使各协方差（Covariance）为零，从而方差相加得到 \\(np(1-p)\\)。例如 \\(n=100\\)、\\(p=0.1\\) 时中心在 10 附近，不表示每轮必恰有 10 次成功。在 \\(n\\ge1\\) 的条件下，增加 \\(n\\) 会使成功比例 \\(X/n\\) 的方差 \\(p(1-p)/n\\) 下降（固定 \\(p\\)）。"
        }
      ],
      "examples": [
        {
          "prompt": "独立发送 5 个数据包，每包成功概率 \\(0.8\\)。求恰有 4 包成功和至少 4 包成功的概率。",
          "solution": "\\[\\begin{gathered}P(X=4)=5\\times0.8^4\\times0.2\\\\=0.4096\\end{gathered}\\]\\[P(X=5)=0.8^5=0.32768\\] 两事件互斥，因此 \\(P(X\\ge4)=0.4096+0.32768=0.73728\\)。\\(E[X]=4\\)，\\(\\mathrm{Var}(X)=0.8\\)。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.02"
    },
    {
      "id": "probability-families-poisson",
      "title": "泊松分布",
      "english": "Poisson distribution",
      "definition": "在固定时间或空间窗口内记录发生事件的次数，例如理想化的随机到达请求。若 \\(X\\) 为非负整数，参数 \\(\\lambda>0\\)，且 \\(P(X=k)=e^{-\\lambda}\\lambda^k/k!\\)，则称 \\(X\\) 服从**泊松分布**（Poisson distribution），记 \\(X\\sim\\mathrm{Pois}(\\lambda)\\)。\\(\\lambda\\) 是这个窗口内的平均计数，不是概率。若 \\(\\lambda=0\\)，则取其退化极限 \\(X=0\\)。",
      "formula": "\\[P(X=k)=\\frac{e^{-\\lambda}\\lambda^k}{k!}\\]\\[k=0,1,\\ldots\\]\\[ E[X]=\\mathrm{Var}(X)=\\lambda \\]",
      "example": "理想化请求到达率为每秒 2 次，满足齐次泊松过程。求 \\(0.5\\) 秒内无请求及至少一个请求的概率。",
      "mistake": "\\(\\lambda\\) 可以大于 1，也不是每秒速率本身。若单位时间速率为 \\(r\\) 并符合齐次泊松过程（Homogeneous Poisson process）条件，长度 \\(t\\) 的窗口参数才为 \\(\\lambda=rt\\)。突发聚集或强相关的事件不能仅凭平均速率就假定泊松分布。",
      "sections": [
        {
          "number": "03.03.01",
          "title": "从许多小概率试验逼近",
          "body": "设 \\(n\\) 很大、\\(p=\\lambda/n\\)，固定 \\(k\\)。二项概率可写为 \\[\\begin{gathered}\\frac{n!}{k!(n-k)!}\\left(\\frac{\\lambda}{n}\\right)^k\\\\\\cdot\\left(1-\\frac{\\lambda}{n}\\right)^{n-k}.\\end{gathered}\\] 其中组合数除以 \\(n^k\\) 趋向 \\(1/k!\\)，而 \\((1-\\lambda/n)^n\\to e^{-\\lambda}\\)，其余因子趋近 1，因此趋于泊松质量函数。归一化来自 \\(e^\\lambda=\\sum_{k=0}^\\infty\\lambda^k/k!\\)。这是 \\(n\\to\\infty\\)、\\(np\\to\\lambda\\) 条件下的极限，不是任意二项都等于泊松。CDF 在 \\(x<0\\) 时为 0，在 \\(x\\ge0\\) 时为 \\[F(x)=\\sum_{k=0}^{\\lfloor x\\rfloor}P(X=k).\\]"
        },
        {
          "number": "03.03.02",
          "title": "均值与方差的推导",
          "body": "\\[\\begin{gathered}E[X]=\\sum_{k=1}^\\infty\\frac{k e^{-\\lambda}\\lambda^k}{k!}\\\\=\\lambda e^{-\\lambda}\\sum_{j=0}^\\infty\\frac{\\lambda^j}{j!}\\\\=\\lambda.\\end{gathered}\\] 同理 \\(E[X(X-1)]=\\lambda^2\\)，由 \\(X^2=X(X-1)+X\\) 得 \\(\\mathrm{Var}(X)=\\lambda^2+\\lambda-\\lambda^2=\\lambda\\)。\\(\\lambda\\) 增大时峰值右移、标准差 \\(\\sqrt{\\lambda}\\) 增大。"
        }
      ],
      "examples": [
        {
          "prompt": "理想化请求到达率为每秒 2 次，满足齐次泊松过程。求 \\(0.5\\) 秒内无请求及至少一个请求的概率。",
          "solution": "\\(\\lambda=2\\times0.5=1\\)。\\(P(X=0)=e^{-1}\\approx0.3679\\)，所以 \\(P(X\\ge1)=1-e^{-1}\\approx0.6321\\)。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.03"
    },
    {
      "id": "probability-families-geometric",
      "title": "几何分布",
      "english": "Geometric distribution",
      "definition": "反复进行独立伯努利试验，每次成功概率 \\(p\\) 不变且 \\(0<p\\le1\\)。令 \\(X\\) 表示直到第一次成功所需的试验次数（包括成功的那次），则 \\(X\\sim\\mathrm{Geom}(p)\\)，称为**几何分布**（Geometric distribution），取值从 1 开始。它描述离散等待时间。",
      "formula": "\\[P(X=k)=(1-p)^{k-1}p\\]\\[k=1,2,\\ldots\\]\\[P(X>m)=(1-p)^m\\]\\[m=0,1,\\ldots\\]\\[E[X]=\\frac{1}{p}\\]\\[\\mathrm{Var}(X)=\\frac{1-p}{p^2}\\]",
      "example": "重传系统每次独立成功概率 \\(p=0.25\\)。求第 3 次才成功、4 次内成功的概率及平均尝试次数。",
      "mistake": "有些教材把成功前失败次数 \\(Y=X-1\\) 称为几何分布，支持集从 0 开始，质量 \\(P(Y=k)=p(1-p)^k\\)，\\(k=0,1,\\ldots\\)，均值为 \\((1-p)/p\\)，方差与 \\(X\\) 相同。若 \\(p=1\\)，\\(X\\) 恒等于 1、\\(P(X>0)=1\\)。\\(p=0\\) 时不会成功，不是有限取值的标准几何分布。",
      "sections": [
        {
          "number": "03.04.01",
          "title": "为何尾概率是等比数列",
          "body": "第一次成功恰在第 \\(k\\) 次，需要前 \\(k-1\\) 次全部失败，再成功一次。\\(X>m\\) 表示前 \\(m\\) 次均失败，故尾概率为 \\((1-p)^m\\)。对于 \\(x\\ge1\\)，\\(F(x)=1-(1-p)^{\\lfloor x\\rfloor}\\)；当 \\(x<1\\)，\\(F(x)=0\\)。"
        },
        {
          "number": "03.04.02",
          "title": "无记忆性与平均等待",
          "body": "**无记忆性**（Memorylessness）：在 \\(P(X>m)>0\\) 时，对非负整数 \\(m,n\\)，\\[\\begin{gathered}P(X>m+n\\mid X>m)\\\\=(1-p)^n=P(X>n).\\end{gathered}\\] 已连续失败 \\(m\\) 次，并不会改变之后还需等待的分布。利用非负整数随机量的尾和公式 \\[E[X]=\\sum_{m=0}^\\infty P(X>m)=\\frac{1}{p}.\\] 对等比级数求导可得 \\(E[X(X-1)]=2(1-p)/p^2\\)，再计算方差。"
        }
      ],
      "examples": [
        {
          "prompt": "重传系统每次独立成功概率 \\(p=0.25\\)。求第 3 次才成功、4 次内成功的概率及平均尝试次数。",
          "solution": "\\(P(X=3)=0.75^2\\times0.25=0.140625\\)；\\(P(X\\le4)=1-0.75^4\\approx0.6836\\)。\\(E[X]=4\\)。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.04"
    },
    {
      "id": "probability-families-uniform",
      "title": "均匀分布",
      "english": "Continuous uniform distribution",
      "definition": "假设某连续量在区间 \\([a,b]\\) 上没有偏好，各等长度子区间具有相等概率。定义 \\(X\\sim U(a,b)\\)，\\(a<b\\)，区间内密度恒为 \\(1/(b-a)\\)，区间外为 0，称为**连续均匀分布**（Continuous uniform distribution）。比如一个周期内均匀到达的相位。",
      "formula": "\\[f(x)=\\frac{1}{b-a}\\quad (a\\le x\\le b)\\]\\[E[X]=\\frac{a+b}{2}\\]\\[\\mathrm{Var}(X)=\\frac{(b-a)^2}{12}\\]",
      "example": "理想采样相位在 0 到 10 毫秒之间均匀分布。求等待不超过 3 毫秒的概率、均值和方差。",
      "mistake": "连续随机量单点概率 \\(P(X=x)=0\\)，与密度在该点非零不矛盾。密度可以大于 1，只要总面积为 1。均匀分布不是所有随机性的默认模型。",
      "sections": [
        {
          "number": "03.05.01",
          "title": "矩形面积就是概率",
          "body": "**概率密度函数**（Probability Density Function, PDF）在区间上形成矩形，总面积 \\((b-a)\\times1/(b-a)=1\\)。对区间 \\([c,d]\\)，\\(P(c\\le X\\le d)\\) 等于交集 \\([c,d]\\cap[a,b]\\) 的长度除以 \\(b-a\\)。CDF 在 \\(x<a\\) 时为 0，在 \\(a\\le x\\le b\\) 时为 \\(F(x)=(x-a)/(b-a)\\)，在 \\(x>b\\) 时为 1。"
        },
        {
          "number": "03.05.02",
          "title": "均值与方差如何产生",
          "body": "关于中点对称，所以均值 \\(m=(a+b)/2\\)，也可由下式得到：\\[E[X]=\\int_a^b\\frac{x}{b-a}\\,dx=\\frac{a+b}{2}.\\] 换元 \\(u=x-m\\)，令 \\(L=b-a\\)，则 \\[\\mathrm{Var}(X)=\\frac{1}{L}\\int_{-L/2}^{L/2}u^2\\,du=\\frac{L^2}{12}.\\] 区间宽度翻倍，标准差翻倍、方差变成四倍。"
        }
      ],
      "examples": [
        {
          "prompt": "理想采样相位在 0 到 10 毫秒之间均匀分布。求等待不超过 3 毫秒的概率、均值和方差。",
          "solution": "\\(P(X\\le3)=3/10=0.3\\)；\\(E[X]=5\\,\\mathrm{ms}\\)；\\(\\mathrm{Var}(X)=10^2/12\\approx8.333\\,\\mathrm{ms}^2\\)。若等待是物理系统产生的而非均匀随机到达，应先确认模型条件。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.05"
    },
    {
      "id": "probability-families-exponential",
      "title": "指数分布",
      "english": "Exponential distribution",
      "definition": "描述连续的等待时间，例如齐次泊松过程从当前时刻到下一次事件的时间。若等待量 \\(X\\ge0\\)，速率 \\(\\lambda>0\\)，密度为 \\(f(x)=\\lambda e^{-\\lambda x}\\)（\\(x\\ge0\\)，负半轴为 0），则 \\(X\\sim\\mathrm{Exp}(\\lambda)\\)，称为**指数分布**（Exponential distribution）。\\(\\lambda\\) 的量纲是时间的倒数。",
      "formula": "\\[f(x)=\\lambda e^{-\\lambda x}\\]\\[F(x)=1-e^{-\\lambda x}\\quad(x\\ge0)\\]\\[P(X>t)=e^{-\\lambda t}\\quad(t\\ge0)\\]\\[E[X]=\\frac{1}{\\lambda}\\]\\[\\mathrm{Var}(X)=\\frac{1}{\\lambda^2}\\]",
      "example": "随机请求的到达率为每秒 \\(0.5\\) 次且满足齐次泊松过程。等待超过 3 秒的概率是多少？已等 3 秒后还要等超过 2 秒的概率呢？",
      "mistake": "不要把速率 \\(\\lambda\\) 与均值 \\(1/\\lambda\\) 混淆。指数模型不是所有设备寿命都适用：老化设备的故障率可能随时间升高，不具备无记忆性。",
      "sections": [
        {
          "number": "03.06.01",
          "title": "从零次到达推导等待分布",
          "body": "若 \\(N(t)\\sim\\mathrm{Pois}(\\lambda t)\\) 是长度 \\(t\\) 窗口内的到达数，则等待 \\(X>t\\) 等价于 \\(N(t)=0\\)。\\(P(X>t)=e^{-\\lambda t}\\)，得到 \\(F(t)=1-e^{-\\lambda t}\\)，求导得到概率密度。负半轴 CDF 为 0。概率是面积或 CDF 差，不是密度值。"
        },
        {
          "number": "03.06.02",
          "title": "无记忆的连续版本",
          "body": "对 \\(s,t\\ge0\\)，\\[\\begin{gathered}P(X>s+t\\mid X>s)\\\\=\\frac{e^{-\\lambda(s+t)}}{e^{-\\lambda s}}=P(X>t).\\end{gathered}\\] 与几何分布一样，已等待多久不改变剩余等待的分布。由尾积分公式，\\[E[X]=\\int_0^\\infty P(X>t)\\,dt=\\frac{1}{\\lambda}.\\] 再次积分，\\[E[X^2]=2\\int_0^\\infty t e^{-\\lambda t}\\,dt=\\frac{2}{\\lambda^2},\\] 得到 \\(\\mathrm{Var}(X)=1/\\lambda^2\\)。"
        }
      ],
      "examples": [
        {
          "prompt": "随机请求的到达率为每秒 \\(0.5\\) 次且满足齐次泊松过程。等待超过 3 秒的概率是多少？已等 3 秒后还要等超过 2 秒的概率呢？",
          "solution": "\\(P(X>3)=e^{-0.5\\times3}\\approx0.2231\\)。由无记忆性，\\(P(X>5\\mid X>3)=P(X>2)=e^{-1}\\approx0.3679\\)。平均等待 2 秒。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.06"
    },
    {
      "id": "probability-families-normal",
      "title": "正态分布",
      "english": "Normal (Gaussian) distribution",
      "definition": "当许多相互独立的小误差相加时，常能用**正态分布**（Normal distribution，又称 Gaussian distribution）近似总体误差。严格定义 \\(X\\sim N(\\mu,\\sigma^2)\\) 为下列密度，\\(x\\in\\mathbb{R}\\)、\\(\\mu\\in\\mathbb{R}\\)、\\(\\sigma>0\\)。均值为 \\(\\mu\\)、方差为 \\(\\sigma^2\\)，钟形曲线关于 \\(\\mu\\) 对称。",
      "formula": "\\[f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}\\]\\[E[X]=\\mu\\]\\[\\mathrm{Var}(X)=\\sigma^2\\]\\[Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1)\\]\\[\\Phi(z)=P(Z\\le z)\\]",
      "example": "测量误差 \\(X\\) 以伏特为单位，\\(X\\sim N(0,0.2^2)\\)，其均值为 \\(0\\,\\mathrm{V}\\)、标准差为 \\(0.2\\,\\mathrm{V}\\)。求误差绝对值不超过 \\(0.4\\,\\mathrm{V}\\) 的概率。",
      "mistake": "\\(\\sigma\\) 是标准差，\\(\\sigma^2\\) 才是方差。正态的 PDF 不代表点概率；CDF 没有初等函数形式，通常用表或数值算法。中央极限定理（Central limit theorem）有条件，例如独立同分布且有限非零方差的随机变量之标准化和趋于标准正态；不能因为一个变量是连续的就假设为正态。",
      "sections": [
        {
          "number": "03.07.01",
          "title": "曲线平移、伸缩与面积",
          "body": "\\(\\mu\\) 决定中心；\\(\\sigma\\) 增大使曲线变宽变低，总面积仍为 1。**标准化**（Standardization）\\(z=(x-\\mu)/\\sigma\\) 把物理量的距离转成标准差单位，而且保持事件的先后顺序。由高斯积分 \\[\\int_{-\\infty}^\\infty e^{-z^2/2}\\,dz=\\sqrt{2\\pi}\\] 可知密度归一；对称性给均值 \\(\\mu\\)，标准正态的二阶矩为 1（可用分部积分验证）。区间概率为 \\[\\begin{gathered}P(a\\le X\\le b)\\\\=\\Phi\\left(\\frac{b-\\mu}{\\sigma}\\right)\\\\-\\Phi\\left(\\frac{a-\\mu}{\\sigma}\\right).\\end{gathered}\\]"
        },
        {
          "number": "03.07.02",
          "title": "误差落在一个标准差内有多常见",
          "body": "\\(\\Phi(-z)=1-\\Phi(z)\\) 源于对称性。对标准正态，\\(P(|Z|\\le1)\\approx0.6827\\)，\\(|Z|\\le2\\) 的概率约 \\(0.9545\\)，\\(|Z|\\le3\\) 的概率约 \\(0.9973\\)。它们是正态模型的特定概率，而非任意分布的结论。后续随机向量可把钟形曲线推广到多维高斯。"
        }
      ],
      "examples": [
        {
          "prompt": "测量误差 \\(X\\) 以伏特为单位，\\(X\\sim N(0,0.2^2)\\)，其均值为 \\(0\\,\\mathrm{V}\\)、标准差为 \\(0.2\\,\\mathrm{V}\\)。求误差绝对值不超过 \\(0.4\\,\\mathrm{V}\\) 的概率。",
          "solution": "标准化边界为 \\(-0.4/0.2=-2\\) 与 \\(0.4/0.2=2\\)。\\[\\begin{gathered}P(-0.4\\le X\\le0.4)\\\\=\\Phi(2)-\\Phi(-2)\\\\=2\\Phi(2)-1\\approx0.9545.\\end{gathered}\\] 误差超过该范围约 4.55%。"
        }
      ],
      "demo": "probability-distribution-lab",
      "number": "03.07"
    },
    {
      "id": "probability-families-moment-generating",
      "title": "矩母函数与特征函数",
      "english": "Moment-generating and characteristic functions",
      "definition": "进阶：一个分布除了用质量、密度或累积分布表示，还可以通过期望形式进行变换。**矩母函数**（Moment-generating Function, MGF）为 \\(M_X(t)=E[e^{tX}]\\)，其中 \\(t\\) 为实数，要求该期望有限；**特征函数**（Characteristic Function, CF）为 \\(\\phi_X(\\omega)=E[e^{j\\omega X}]\\)，其中 \\(\\omega\\) 为实数，\\(j^2=-1\\)。特征函数总存在，因为 \\(|e^{j\\omega X}|=1\\)。",
      "formula": "若矩母函数在零点某邻域有限，\\[M_X^{(r)}(0)=E[X^r].\\] 若 \\(E[|X|^r]<\\infty\\)，\\[\\phi_X^{(r)}(0)=j^rE[X^r].\\]",
      "example": "有 3 个独立伯努利试验，成功概率 \\(p=0.2\\)。用矩母函数计算成功次数 \\(X\\) 的均值。",
      "mistake": "矩母函数不一定在零点附近存在；例如标准柯西分布没有满足此条件的矩母函数，但特征函数存在。特征函数与密度的傅里叶变换符号约定可能相反；不能机械写成同一个公式。",
      "sections": [
        {
          "number": "03.08.01",
          "title": "用伯努利的变换看到“矩”",
          "body": "\\(X\\sim\\mathrm{Bern}(p)\\)，\\(M_X(t)=1-p+pe^t\\)，\\(\\phi_X(\\omega)=1-p+pe^{j\\omega}\\)。\\(M_X(0)=1\\)；一阶导数在 0 为 \\(p\\)，二阶导数在 0 也为 \\(p\\)，所以 \\[\\mathrm{Var}(X)=M_X^{(2)}(0)-(M_X^{(1)}(0))^2=p-p^2.\\] 求导交换需要上述邻域条件。"
        },
        {
          "number": "03.08.02",
          "title": "独立求和为何可变成乘积",
          "body": "\\(e^{j\\omega(X+Y)}=e^{j\\omega X}e^{j\\omega Y}\\)，独立性令乘积的期望等于各期望之积，因此 \\(\\phi_{X+Y}(\\omega)=\\phi_X(\\omega)\\phi_Y(\\omega)\\)，矩母函数在有限定义域内同理。这与卷积在变换域中变成乘积的思想相通。特征函数唯一确定分布，矩母函数若在零点的邻域有限也唯一确定分布；精确反演需更进一步的定理。"
        }
      ],
      "examples": [
        {
          "prompt": "有 3 个独立伯努利试验，成功概率 \\(p=0.2\\)。用矩母函数计算成功次数 \\(X\\) 的均值。",
          "solution": "每个试验的 \\(M(t)=0.8+0.2e^t\\)，因此 \\(M_X(t)=(0.8+0.2e^t)^3\\)。求导：\\[M_X^{(1)}(t)=3(0.8+0.2e^t)^2\\times0.2e^t.\\] 令 \\(t=0\\)，得 \\(E[X]=0.6\\)，与二项分布 \\(np\\) 一致。"
        }
      ],
      "demo": null,
      "number": "03.08"
    },
    {
      "id": "probability-families-tails",
      "title": "尾部概率和常用界",
      "english": "Tail probabilities and probability bounds",
      "definition": "进阶：**尾部概率**（Tail probability）描述随机变量取极端值的风险。例如误差幅度超过容许阈值。知道完整 CDF 时可以直接求概率；当仅知道均值、方差或某个矩时，可用不等式给出保守上界。",
      "formula": "\\[P(X>x)=1-F(x)\\]\\[P(X\\ge x)=1-F(x^{-})\\] 其中 \\(F(x^{-})=P(X<x)\\)。若 \\(X\\ge0\\)、\\(a>0\\)，且期望有限，**马尔可夫不等式**（Markov inequality）给出 \\[P(X\\ge a)\\le\\frac{E[X]}{a}.\\] 若方差有限、\\(a>0\\)，**切比雪夫不等式**（Chebyshev inequality）给出 \\[P(|X-\\mu|\\ge a)\\le\\frac{\\sigma^2}{a^2}.\\]",
      "example": "某测量误差均值为 0、标准差为 \\(2\\,\\mathrm{mV}\\)，但不知道分布。求误差绝对值至少 \\(6\\,\\mathrm{mV}\\) 的概率上界；若额外知道误差正态，精确概率约是多少？",
      "mistake": "概率界并不是精确概率；上界大于 1 时，应取原上界与 1 中较小者。不能直接对有正负取值的变量 \\(X\\) 使用非负马尔可夫形式。离散分布在边界可能有概率质量，区分 \\(>\\) 与 \\(\\ge\\)。",
      "sections": [
        {
          "number": "03.09.01",
          "title": "从指示变量推导上界",
          "body": "当 \\(X\\ge0\\) 时，\\(X\\ge a\\cdot1_{\\{X\\ge a\\}}\\) 恒成立。两边取期望，\\(E[X]\\ge aP(X\\ge a)\\)，得到马尔可夫不等式。将非负变量换成 \\((X-\\mu)^2\\)，并把阈值换为 \\(a^2\\)，就得到切比雪夫不等式。它不要求正态分布。"
        },
        {
          "number": "03.09.02",
          "title": "指数型上界",
          "body": "如果 \\(t>0\\) 且 \\(M_X(t)<\\infty\\)，对非负变量 \\(e^{tX}\\) 使用马尔可夫不等式，不难得到 \\[P(X\\ge a)\\le e^{-ta}M_X(t).\\] 选择不同的 \\(t\\) 可缩紧上界，即**切尔诺夫界**（Chernoff bound）的思路。它依赖矩母函数的存在性及适当的 \\(t\\)，而非无条件适用。"
        }
      ],
      "examples": [
        {
          "prompt": "某测量误差均值为 0、标准差为 \\(2\\,\\mathrm{mV}\\)，但不知道分布。求误差绝对值至少 \\(6\\,\\mathrm{mV}\\) 的概率上界；若额外知道误差正态，精确概率约是多少？",
          "solution": "切比雪夫不等式给 \\(P(|X|\\ge6)\\le4/36=1/9\\approx11.11\\%\\)。如果确知为正态，阈值是 \\(3\\sigma\\)，精确概率为 \\(2[1-\\Phi(3)]\\approx0.27\\%\\)。11.11% 是只知方差的普适保证，不是预测的真实发生率。"
        }
      ],
      "demo": null,
      "number": "03.09"
    }
  ],
  "chapterNo": "03"
};

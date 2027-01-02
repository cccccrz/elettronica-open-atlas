window.ATLAS_LEGACY_CONTENT = {
  "chapters": [
    {
      "schemaVersion": 1,
      "chapterId": "calculus-derivatives",
      "chapterTitle": "一元微分与局部近似",
      "intro": "把非线性变化限制在一个很小的邻域，建立可计算的局部模型。",
      "lessons": [
        {
          "id": "derivative",
          "title": "导数与局部线性化",
          "english": "Derivative and local linearization",
          "number": "02.01",
          "definition": "**导数**（Derivative）是函数在一点的瞬时变化率。将横轴改变量 \\(h\\) 缩小，割线斜率逼近切线斜率。它不是两个点之间的平均变化率；极限若不存在，则该点没有通常意义的导数。",
          "formula": "\\[f^{\\prime}(x_0)=\\lim_{h\\to 0}\\frac{f(x_0+h)-f(x_0)}{h}\\]\\[f(x_0+h)=f(x_0)+f^{\\prime}(x_0)h+o(h)\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "从割线到局部斜率",
              "body": "以 \\(f(x)=x^2\\) 计算差商：\\[\\frac{(x+h)^2-x^2}{h}=2x+h\\] 当 \\(h\\ne0\\) 且 \\(h\\to0\\)，得到 \\(f^{\\prime}(x)=2x\\)。不是先令分母为零，而是先约去 \\(h\\)，再取极限。"
            },
            {
              "number": "02.01.02",
              "title": "小信号近似与误差",
              "body": "局部模型只保留常数与一次项。对可微函数，余项满足 \\(o(h)/h\\to0\\)；这比“误差趋于零”更强，但并不自动保证二次误差。若二阶导数在邻域有界，则余项由 \\(\\frac12 Mh^2\\) 控制（\\(M\\) 为二阶导数绝对值上界）。例如传感器非线性曲线在工作点附近可用斜率表示增量增益。"
            }
          ],
          "examples": [
            {
              "prompt": "仍用平方函数：在 \\(x_0=3\\) 附近预测 \\(f(3.02)\\)，求近似误差，并与 \\(f(2.01)\\) 的切线近似比较。",
              "solution": "\\(f^{\\prime}(3)=6\\)，估值 \\(9+6(0.02)=9.12\\)，真值 \\(9.1204\\)，少估 \\(0.0004\\)。在 \\(x_0=2\\) 处 \\(f^{\\prime}(2)=4\\)，对 \\(2.01\\) 估值 \\(4.04\\)，真值 \\(4.0401\\)。两处误差恰为 \\(h^2\\)，这是平方函数的性质。"
            }
          ],
          "example": "\\(f^{\\prime}(3)=6\\)，估值 \\(9+6(0.02)=9.12\\)，真值 \\(9.1204\\)，少估 \\(0.0004\\)。在 \\(x_0=2\\) 处 \\(f^{\\prime}(2)=4\\)，对 \\(2.01\\) 估值 \\(4.04\\)，真值 \\(4.0401\\)。两处误差恰为 \\(h^2\\)，这是平方函数的性质。",
          "mistake": "不可微处不能直接套切线模型；局部近似也不可无条件推到整个定义域。",
          "diagram": "math-derivative"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "linear-algebra-matrix-ops",
      "chapterTitle": "矩阵、线性映射与线性方程",
      "intro": "矩阵表示线性映射；从矩阵乘法的分量计算走向方程求解。",
      "lessons": [
        {
          "id": "matrix",
          "title": "矩阵乘法与线性方程",
          "english": "Matrix multiplication",
          "number": "01.01",
          "definition": "**矩阵乘法**（Matrix multiplication）把一组输入按各行系数组合成输出。矩阵 \\(A\\) 有 \\(m\\) 行、\\(n\\) 列时，将 \\(n\\) 维列向量送入 \\(m\\) 维空间。",
          "formula": "\\[A\\in\\mathbb R^{m\\times n},\\quad x\\in\\mathbb R^n\\]\\[y=Ax,\\quad y_i=\\sum_{j=1}^n A_{ij}x_j\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "行乘列与线性性",
              "body": "第 \\(i\\) 行与列向量的内积得到第 \\(i\\) 个输出。若两次线性处理间维数匹配，则 \\((AB)x=A(Bx)\\)，右边先作用。因为顺序代表不同变换，通常 \\(AB\\ne BA\\)，甚至有时仅一侧有定义。"
            },
            {
              "number": "01.01.02",
              "title": "线性方程与可逆条件",
              "body": "给定 \\(A,b\\)，方程 \\(Ax=b\\) 是寻找线性映射的原像。方阵若满秩，则原像唯一，可写 \\(x=A^{-1}b\\)；实际计算通常用行消元而不是显式求逆。若不满秩，要区分无解与无穷多解。"
            }
          ],
          "examples": [
            {
              "prompt": "两路传感器的线性混合矩阵 \\(A=\\begin{bmatrix}2&1\\\\1&3\\end{bmatrix}\\)，输入 \\(x=(1,2)^{\\mathsf T}\\)。计算输出，再由输出反解输入。",
              "solution": "\\[y=\\begin{bmatrix}2+2\\\\1+6\\end{bmatrix}=\\begin{bmatrix}4\\\\7\\end{bmatrix}\\] \\(\\det A=5\\ne0\\)。由 \\(2x_1+x_2=4,\\ x_1+3x_2=7\\)，消元得 \\(5x_1=5\\)，所以 \\(x_1=1,x_2=2\\)。"
            }
          ],
          "example": "\\[y=\\begin{bmatrix}2+2\\\\1+6\\end{bmatrix}=\\begin{bmatrix}4\\\\7\\end{bmatrix}\\] \\(\\det A=5\\ne0\\)。由 \\(2x_1+x_2=4,\\ x_1+3x_2=7\\)，消元得 \\(5x_1=5\\)，所以 \\(x_1=1,x_2=2\\)。",
          "mistake": "行列维数一致只是能做乘法的条件；方阵也未必可逆，不能把矩阵当标量交换乘积。",
          "diagram": "math-matrix"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "linear-algebra-orthogonality",
      "chapterTitle": "内积、正交与最小二乘",
      "intro": "在向量空间中，用垂直残差刻画最接近的可实现模型。",
      "lessons": [
        {
          "id": "projection",
          "title": "正交投影与最小二乘",
          "english": "Orthogonal projection",
          "number": "03.02",
          "definition": "**正交投影**（Orthogonal projection）是在指定子空间内寻找离原向量最近的向量。原向量可分解为沿子空间的部分与正交残差；这正是欧氏最小二乘拟合的几何含义。以下首先讨论实向量。",
          "formula": "\\[\\hat x=u\\frac{u^{\\mathsf T}x}{u^{\\mathsf T}u},\\quad u\\ne0\\]\\[e=x-\\hat x,\\quad u^{\\mathsf T}e=0\\]",
          "sections": [
            {
              "number": "03.02.01",
              "title": "为什么残差垂直",
              "body": "令 \\(\\hat x=cu\\)，最小化平方距离 \\(\\|x-cu\\|^2\\)。展开得到常数项、一次项和正二次项。对 \\(c\\) 求导为零：\\[-2u^{\\mathsf T}x+2cu^{\\mathsf T}u=0\\] 由 \\(u\\ne0\\) 可唯一求出系数。"
            },
            {
              "number": "03.02.02",
              "title": "多列拟合",
              "body": "若列向量组成矩阵 \\(U\\)，寻找 \\(\\hat x=Uc\\)。残差与每列正交，得到正规方程 \\(U^{\\mathsf T}Uc=U^{\\mathsf T}x\\)。仅当列满秩时 \\(U^{\\mathsf T}U\\) 可逆；否则系数未必唯一，但正交投影向量仍唯一。复向量空间将转置改为共轭转置。"
            }
          ],
          "examples": [
            {
              "prompt": "把 \\(x=(4,2)^{\\mathsf T}\\) 投影到 \\(u=(1,1)^{\\mathsf T}\\) 所张成的直线上，再证明它比取系数 2 的点更近。",
              "solution": "\\(c=(4+2)/(1+1)=3\\)，\\(\\hat x=(3,3)^{\\mathsf T}\\)，\\(e=(1,-1)^{\\mathsf T}\\)，内积为零。此时平方误差为 2；若 \\(c=2\\)，残差为 \\((2,0)^{\\mathsf T}\\)，平方误差为 4。"
            }
          ],
          "example": "\\(c=(4+2)/(1+1)=3\\)，\\(\\hat x=(3,3)^{\\mathsf T}\\)，\\(e=(1,-1)^{\\mathsf T}\\)，内积为零。此时平方误差为 2；若 \\(c=2\\)，残差为 \\((2,0)^{\\mathsf T}\\)，平方误差为 4。",
          "mistake": "方向向量无需单位化，但不能漏分母。使用复数时普通转置不能代替共轭转置。",
          "diagram": "projection"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "linear-algebra-eigenstructure",
      "chapterTitle": "特征值、特征方向与二次型",
      "intro": "找到线性变换的特殊方向，把耦合运算化为按方向缩放。",
      "lessons": [
        {
          "id": "eigen",
          "title": "特征值与特征方向",
          "english": "Eigenvalues and eigenvectors",
          "number": "04.01",
          "definition": "**特征向量**（Eigenvector）是方阵对应的线性变换后只被某个标量缩放的非零向量，对应的缩放系数为特征值。以下讨论实方阵及其实特征向量、实特征值；负特征值表示反向，零特征值表示映射到零向量。",
          "formula": "\\[Av=\\lambda v,\\quad v\\ne0\\]\\[\\det(A-\\lambda I)=0\\]",
          "sections": [
            {
              "number": "04.01.01",
              "title": "求解特征值与方向",
              "body": "因为 \\((A-\\lambda I)v=0\\) 有非零解，系数矩阵必须奇异；因此先解特征方程，再解对应的齐次线性方程。特征方向不规定长度；同一非零特征向量可乘任意非零常数。"
            },
            {
              "number": "04.01.02",
              "title": "对称矩阵的特殊性质",
              "body": "实对称矩阵可由正交矩阵 \\(Q\\) 对角化，\\(A=Q\\Lambda Q^{\\mathsf T}\\)。坐标变换后各方向独立缩放；二次型变成各特征坐标平方的加权和，便于分析协方差矩阵和主方向。一般方阵则不一定有足够多独立特征向量。"
            }
          ],
          "examples": [
            {
              "prompt": "对 \\(A=\\operatorname{diag}(4,1)\\)，计算两个特征方向，说明单位圆经变换后椭圆的半轴，并比较非特征方向 \\(v=(1,1)^{\\mathsf T}\\)。",
              "solution": "\\(A(1,0)^{\\mathsf T}=4(1,0)^{\\mathsf T}\\)，\\(A(0,1)^{\\mathsf T}=(0,1)^{\\mathsf T}\\)，特征值 4 和 1；椭圆沿水平、竖直方向的半轴为 4 和 1。\\(A(1,1)^{\\mathsf T}=(4,1)^{\\mathsf T}\\) 不与原向量共线。"
            }
          ],
          "example": "\\(A(1,0)^{\\mathsf T}=4(1,0)^{\\mathsf T}\\)，\\(A(0,1)^{\\mathsf T}=(0,1)^{\\mathsf T}\\)，特征值 4 和 1；椭圆沿水平、竖直方向的半轴为 4 和 1。\\(A(1,1)^{\\mathsf T}=(4,1)^{\\mathsf T}\\) 不与原向量共线。",
          "mistake": "零向量不允许作为特征向量；重根不自动保证足够多的独立方向。",
          "diagram": "math-eigen"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "complex-complex-plane",
      "chapterTitle": "复数、相位与复平面几何",
      "intro": "在复平面中用几何方式理解复数运算和相位。",
      "lessons": [
        {
          "id": "complex",
          "title": "复数与相位",
          "english": "Complex numbers and phase",
          "number": "01.01",
          "definition": "**复数**（Complex number）由实部和虚部组成，工程中用 \\(j^2=-1\\)。把它当平面向量，长度是模，正实轴到向量的有向角是辐角。用这种表示法，旋转、幅度缩放与正弦波可关联起来。",
          "formula": "\\[z=a+jb,\\quad |z|=\\sqrt{a^2+b^2}\\]\\[z=|z|e^{j\\theta},\\quad e^{j\\theta}=\\cos\\theta+j\\sin\\theta\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "象限与辐角",
              "body": "当 \\(z\\ne0\\)，角 \\(\\theta=\\operatorname{atan2}(b,a)\\) 需考虑象限，主值可取 \\((-\\pi,\\pi]\\)；其他等价角差整数个 \\(2\\pi\\)。复共轭 \\(z^*=a-jb\\) 是关于实轴的镜像，且 \\(zz^*=|z|^2\\)。"
            },
            {
              "number": "01.01.02",
              "title": "乘积代表旋转与缩放",
              "body": "在极坐标下，两个非零复数相乘时模相乘、角相加；相除时模相除、角相减。乘 \\(j=e^{j\\pi/2}\\) 使向量逆时针旋转 90 度而不改变长度。这个几何事实用于交流相量和频率响应。"
            }
          ],
          "examples": [
            {
              "prompt": "计算 \\(z=3+4j\\) 的模、共轭、主辐角，再求 \\(jz\\) 并解释几何意义。",
              "solution": "\\(|z|=5\\)，\\(z^*=3-4j\\)，\\(\\theta=\\arctan(4/3)\\approx53.13^{\\circ}\\)。\\(jz=-4+3j\\)，长度仍为 5，主辐角约 \\(143.13^{\\circ}\\)，即逆时针旋转 90 度。"
            }
          ],
          "example": "\\(|z|=5\\)，\\(z^*=3-4j\\)，\\(\\theta=\\arctan(4/3)\\approx53.13^{\\circ}\\)。\\(jz=-4+3j\\)，长度仍为 5，主辐角约 \\(143.13^{\\circ}\\)，即逆时针旋转 90 度。",
          "mistake": "不能对所有象限都直接使用反正切比值；零没有定义良好的唯一辐角。",
          "diagram": "complex"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "transforms-fourier-transform",
      "chapterTitle": "非周期函数与傅里叶变换",
      "intro": "把时域信号重新描述为不同频率成分的组合。",
      "lessons": [
        {
          "id": "fourier",
          "title": "傅里叶变换与频谱",
          "english": "Fourier transform",
          "number": "02.01",
          "definition": "**傅里叶变换**（Fourier transform）把时间函数映射到频域复函数。频谱的幅值指出频率成分的强弱，相位描述这些复成分相对于时间原点的关系。工程中必须同时确定频率变量和变换约定。",
          "formula": "\\[X(f)=\\int_{-\\infty}^{\\infty}x(t)e^{-j2\\pi ft}\\,dt\\]\\[x(t-t_0)\\longleftrightarrow e^{-j2\\pi ft_0}X(f)\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "频率轴与存在条件",
              "body": "这里 \\(f\\) 的单位是 Hz，若改用角频率 \\(\\omega=2\\pi f\\)，则指数改为 \\(e^{-j\\omega t}\\)。绝对可积是经典积分变换存在的充分条件；不满足该条件的周期信号等常需广义变换，不应机械套普通积分。"
            },
            {
              "number": "02.01.02",
              "title": "时移为什么改变相位",
              "body": "把 \\(u=t-t_0\\) 代入原积分，指数分解为 \\(e^{-j2\\pi fu}e^{-j2\\pi ft_0}\\)，后一因子不依赖积分变量，可提出积分号。\\(\\lvert e^{-j2\\pi ft_0}\\rvert=1\\)，所以模谱不变而相位加上线性项。"
            },
            {
              "number": "02.01.03",
              "title": "矩形脉冲的谱",
              "body": "幅度 1、中心在 0、宽 \\(T\\) 的矩形脉冲满足 \\(X(f)=T\\,\\mathrm{sinc}(fT)\\)，此处 \\(\\mathrm{sinc}(u)=\\sin(\\pi u)/(\\pi u)\\)，在零处按连续延拓取 1。频域零点在 \\(f=k/T\\)（非零整数 \\(k\\)）；相邻同侧零点间隔 \\(1/T\\)，跨原点的首对零点间隔 \\(2/T\\)。脉冲越窄频谱主瓣越宽。"
            }
          ],
          "examples": [
            {
              "prompt": "将宽度 2 秒、幅度 1 的矩形脉冲延迟 1 秒，求零频值、首个正频率零点、延迟前后模谱关系。",
              "solution": "零频值等于时域面积 2；首个正频率零点 \\(1/T=0.5\\,\\mathrm{Hz}\\)。延迟后的频谱 \\(e^{-j2\\pi f}X(f)\\)，所以模谱和零点均不变；若原频谱不为零，相位增加 \\(-2\\pi f\\)（模 \\(2\\pi\\)）。"
            }
          ],
          "example": "零频值等于时域面积 2；首个正频率零点 \\(1/T=0.5\\,\\mathrm{Hz}\\)。延迟后的频谱 \\(e^{-j2\\pi f}X(f)\\)，所以模谱和零点均不变；若原频谱不为零，相位增加 \\(-2\\pi f\\)（模 \\(2\\pi\\)）。",
          "mistake": "Hz 与 rad/s 必须区分；频谱有零点处的相位不具有唯一意义。",
          "diagram": "spectrum"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "probability-events",
      "chapterTitle": "样本空间、事件与概率",
      "intro": "在已知事件发生的条件下重新计算概率，再区分独立性。",
      "lessons": [
        {
          "id": "conditional",
          "title": "条件概率与独立",
          "english": "Conditional probability",
          "number": "01.03",
          "definition": "**条件概率**（Conditional probability）是在已知事件 \\(B\\) 已发生的情况下，度量事件 \\(A\\) 的可能性。样本空间被限制到 \\(B\\)，其中属于 \\(A\\) 的部分是交集。只有 \\(P(B)>0\\) 时可直接用比值定义。",
          "formula": "\\[P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}\\]\\[P(A\\cap B)=P(A\\mid B)P(B)\\]",
          "sections": [
            {
              "number": "01.03.01",
              "title": "独立与互斥的区别",
              "body": "独立的判据是 \\(P(A\\cap B)=P(A)P(B)\\)。当 \\(P(B)>0\\) 时等价于 \\(P(A\\mid B)=P(A)\\)。互斥的事件交集为空；若两者概率均为正，互斥反而不独立。"
            },
            {
              "number": "01.03.02",
              "title": "从已知结果反推原因",
              "body": "由交集概率的两种写法，得到贝叶斯公式：\\[\\displaystyle P(B\\mid A)=\\frac{P(A\\mid B)P(B)}{P(A)}\\] 其中 \\(P(A)>0\\) 且用比值定义 \\(P(A\\mid B)\\) 时需 \\(P(B)>0\\)。若 \\(B_i\\) 是互斥完备分类，分母可按全概率 \\(\\sum_iP(A\\mid B_i)P(B_i)\\)（正概率类）计算。"
            }
          ],
          "examples": [
            {
              "prompt": "20 个组件中甲组 5 个，其中 3 个通过；乙组 15 个，其中 12 个通过。随机取一件，求已知来自甲时通过的概率、已知通过时来自甲的概率，并判断独立。",
              "solution": "前者 \\(3/5\\)，后者 \\(3/(3+12)=1/5\\)。总体通过率 \\(15/20=3/4\\)，与条件通过率 \\(3/5\\) 不同，故事件不独立。"
            }
          ],
          "example": "前者 \\(3/5\\)，后者 \\(3/(3+12)=1/5\\)。总体通过率 \\(15/20=3/4\\)，与条件通过率 \\(3/5\\) 不同，故事件不独立。",
          "mistake": "交换条件方向会改变分母及概率；独立与互斥不能混同。",
          "diagram": "probability"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "probability-random-vars",
      "chapterTitle": "随机变量、分布与矩",
      "intro": "用统一的累积分布函数描述随机变量，再区分离散质量和连续密度。",
      "lessons": [
        {
          "id": "distribution",
          "title": "概率分布与密度",
          "english": "PMF, PDF and CDF",
          "number": "02.02",
          "definition": "**累积分布函数**（Cumulative distribution function, CDF）是随机变量不超过某阈值的概率，适用于任意实随机变量。离散变量用概率质量函数（PMF），绝对连续变量用概率密度函数（PDF）描述；混合分布等仍可用累积分布函数。",
          "formula": "\\[F_X(x)=P(X\\le x)\\]\\[P(a<X\\le b)=F_X(b)-F_X(a)\\]",
          "sections": [
            {
              "number": "02.02.01",
              "title": "离散质量与连续面积",
              "body": "离散质量 \\(p_X(x)=P(X=x)\\) 非负且各取值概率总和为 1，累积到 \\(x\\) 即 \\(F_X(x)\\)。绝对连续时 \\(F_X(x)=\\int_{-\\infty}^{x}f_X(t)\\,dt\\)，密度非负且全域积分为 1；区间概率是曲线下面积，密度高度不是概率本身。"
            },
            {
              "number": "02.02.02",
              "title": "累积分布的边界与跳跃",
              "body": "累积分布函数非降、右连续，随 \\(x\\to-\\infty\\) 趋于 0，随 \\(x\\to+\\infty\\) 趋于 1。某一点的概率等于该处跳跃量 \\(F_X(x)-F_X(x^-)\\)。绝对连续分布没有点质量；一般连续但不绝对连续的分布不能保证具有密度。典型分布的具体参数公式见同学科下一章。"
            }
          ],
          "examples": [
            {
              "prompt": "均匀随机变量 \\(X\\) 在 0 到 4 之间，求 \\(P(1<X<3)\\) 与 \\(P(X=2)\\)，并说明为什么密度高于 1 也不矛盾。",
              "solution": "密度为 \\(1/4\\)，所求区间概率为 \\(2/4=1/2\\)，单点概率为 0。若改为 0 到 0.25 的均匀分布，密度为 4，全域面积仍为 1；概率必须在 0 到 1 之间，但密度可大于 1。"
            }
          ],
          "example": "密度为 \\(1/4\\)，所求区间概率为 \\(2/4=1/2\\)，单点概率为 0。若改为 0 到 0.25 的均匀分布，密度为 4，全域面积仍为 1；概率必须在 0 到 1 之间，但密度可大于 1。",
          "mistake": "区分 PMF 的单点概率与 PDF 的面积；累积分布的跳跃不能用普通连续密度积分表示。",
          "diagram": "math-distribution"
        },
        {
          "id": "variance",
          "title": "均值、方差与均方",
          "english": "Expectation and variance",
          "number": "02.05",
          "definition": "**期望**（Expectation）描述实随机变量按概率加权的平均。方差衡量偏离这个平均值的平方，均方衡量相对于零的平方。若二阶矩有限，三者可通过展开平方精确联系。",
          "formula": "\\[\\mu=E[X],\\quad \\operatorname{Var}(X)=E[(X-\\mu)^2]\\]\\[\\operatorname{Var}(X)=E[X^2]-\\mu^2\\]",
          "sections": [
            {
              "number": "02.05.01",
              "title": "如何计算期望",
              "body": "离散情形对取值与概率乘积求和；具有密度的连续情形对取值乘密度积分。存在有限绝对一阶矩时，期望运算具有线性性。期望并不必然是随机变量能够取得的某个值。"
            },
            {
              "number": "02.05.02",
              "title": "展开中心化平方",
              "body": "用期望的线性性展开：\\[\\displaystyle E[X^2-2\\mu X+\\mu^2]\\]\\[\\displaystyle =E[X^2]-2\\mu^2+\\mu^2\\] 所以方差等于均方减均值平方。标准差是方差开方，与原变量量纲相同；方差量纲为平方。"
            }
          ],
          "examples": [
            {
              "prompt": "一个随机变量等概率取 2 与 6，求期望、均方、方差、标准差；若减去常数 4，方差和均方如何改变？",
              "solution": "\\(\\mu=4\\)，\\(E[X^2]=(4+36)/2=20\\)，方差 \\(20-16=4\\)，标准差 2。定义 \\(Y=X-4\\)，均值 0、方差仍 4、均方变为 4。"
            }
          ],
          "example": "\\(\\mu=4\\)，\\(E[X^2]=(4+36)/2=20\\)，方差 \\(20-16=4\\)，标准差 2。定义 \\(Y=X-4\\)，均值 0、方差仍 4、均方变为 4。",
          "mistake": "量纲不同的期望、标准差和方差不能直接相加；只有零均值时均方等于方差。",
          "diagram": "math-variance"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "probability-random-vectors",
      "chapterTitle": "随机向量与联合分布",
      "intro": "研究多个随机变量之间的共同变化，以及标准化后对线性关系的衡量。",
      "lessons": [
        {
          "id": "covariance",
          "title": "协方差与相关系数",
          "english": "Covariance and correlation",
          "number": "04.04",
          "definition": "**协方差**（Covariance）衡量两个实随机变量中心化后的共同线性波动；正值表示同向波动偏多，负值表示反向波动偏多。相关系数用各自标准差归一化，因此没有量纲。",
          "formula": "\\[\\operatorname{Cov}(X,Y)=E[XY]-E[X]E[Y]\\]\\[\\rho=\\frac{\\operatorname{Cov}(X,Y)}{\\sigma_X\\sigma_Y}\\]",
          "sections": [
            {
              "number": "04.04.01",
              "title": "定义及归一化条件",
              "body": "当 \\(X,Y\\) 二阶矩有限，协方差等于 \\(E[(X-\\mu_X)(Y-\\mu_Y)]\\)。由柯西—施瓦茨不等式，\\(\\lvert\\operatorname{Cov}(X,Y)\\rvert\\le\\sigma_X\\sigma_Y\\)。仅当两标准差都为正时，相关系数有定义且位于 \\([-1,1]\\)。"
            },
            {
              "number": "04.04.02",
              "title": "协方差矩阵与线性变换",
              "body": "将各变量的协方差排列成矩阵 \\(C\\)，对角线为各方差，矩阵是实对称半正定的。任意实权向量 \\(a\\) 的线性组合方差等于 \\(a^{\\mathsf T}Ca\\ge0\\)，可作为合法协方差矩阵的必要条件。独立且二阶矩有限的变量协方差为零，反过来不总成立。"
            }
          ],
          "examples": [
            {
              "prompt": "若 \\(\\operatorname{Var}(X)=9\\)，且 \\(Y=-2X+5\\)，计算协方差、\\(Y\\) 的方差和相关系数。若将常数 5 改成 100，结论会改变吗？",
              "solution": "\\(\\operatorname{Cov}(X,Y)=-2\\operatorname{Var}(X)=-18\\)。\\(\\operatorname{Var}(Y)=4\\cdot9=36\\)，\\(\\rho=-18/(3\\cdot6)=-1\\)。改变常数只改变均值，不改变中心化后的量。"
            }
          ],
          "example": "\\(\\operatorname{Cov}(X,Y)=-2\\operatorname{Var}(X)=-18\\)。\\(\\operatorname{Var}(Y)=4\\cdot9=36\\)，\\(\\rho=-18/(3\\cdot6)=-1\\)。改变常数只改变均值，不改变中心化后的量。",
          "mistake": "不相关不保证独立；标准差为零时相关系数无定义。负相关不等于任意时刻都反向变化。",
          "diagram": "math-covariance"
        },
        {
          "id": "gaussian",
          "title": "联合高斯与去相关",
          "english": "Joint Gaussian distribution",
          "number": "04.05",
          "definition": "**联合高斯**（Joint Gaussian distribution）指实随机向量的任意实线性组合都服从高斯分布（允许方差为零的常量退化情形）。联合分布由均值向量和协方差矩阵唯一决定；对向量做实线性变换，仍保持联合高斯。",
          "formula": "\\[Y=AX+b,\\quad \\mu_Y=A\\mu_X+b\\]\\[C_Y=AC_XA^{\\mathsf T}\\]",
          "sections": [
            {
              "number": "04.05.01",
              "title": "线性变换的二阶结构",
              "body": "直接中心化有 \\(Y-\\mu_Y=A(X-\\mu_X)\\)。对外积取期望，可将确定矩阵移到期望外，得到 \\(C_Y=AC_XA^{\\mathsf T}\\)。任意线性组合 \\(v^{\\mathsf T}Y\\) 都是 \\(X\\) 的线性组合再加常数，因而仍为高斯。"
            },
            {
              "number": "04.05.02",
              "title": "去相关与独立的条件",
              "body": "联合高斯向量的协方差矩阵若为对角矩阵，则其特征函数分解成各分量特征函数的乘积，因此各分量相互独立，包括退化情形。只知道每个边缘分布是高斯，不能推断整个向量联合高斯；一般随机变量也不能由零协方差推出独立。"
            }
          ],
          "examples": [
            {
              "prompt": "独立标准高斯 \\(U,V\\)，定义 \\(Y_1=U+V,\\,Y_2=U-V\\)。求均值、协方差矩阵，判断两个输出是否独立。",
              "solution": "两均值均为 0，各方差为 \\(1+1=2\\)。交叉协方差 \\(E[(U+V)(U-V)]=E[U^2]-E[V^2]=0\\)。故 \\(C_Y=2I\\)；因为输入独立高斯，联合高斯性质在线性变换下保持，故两输出独立。"
            }
          ],
          "example": "两均值均为 0，各方差为 \\(1+1=2\\)。交叉协方差 \\(E[(U+V)(U-V)]=E[U^2]-E[V^2]=0\\)。故 \\(C_Y=2I\\)；因为输入独立高斯，联合高斯性质在线性变换下保持，故两输出独立。",
          "mistake": "不能把两条边缘分布都是高斯当作联合高斯；独立结论依赖联合分布条件。",
          "diagram": "math-gaussian"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "statistics-sample-models",
      "chapterTitle": "抽样、统计量与样本分布",
      "intro": "重复测量的平均值是一个随机量；用方差和极限定理分析它的估计波动。",
      "lessons": [
        {
          "id": "sample-mean",
          "title": "样本均值与估计波动",
          "english": "Sample mean and sampling variability",
          "number": "01.02",
          "definition": "**样本均值**（Sample mean）是观测值的算术平均。对独立同分布且方差有限的样本，样本平均的期望等于总体均值，方差随样本数量增加而降低；因此独立重复测量能够改善平均噪声。",
          "formula": "\\[\\bar X=\\frac{1}{N}\\sum_{i=1}^{N}X_i\\]\\[E[\\bar X]=\\mu,\\quad \\operatorname{Var}(\\bar X)=\\frac{\\sigma^2}{N}\\]",
          "sections": [
            {
              "number": "01.02.01",
              "title": "平均为何减少波动",
              "body": "利用独立性，和的方差是各方差之和；平均值再乘 \\(1/N\\)，方差乘 \\(1/N^2\\)，得到 \\(\\sigma^2/N\\)。若样本相关，必须计算所有协方差项：\\[\\operatorname{Var}(\\bar X)=N^{-2}\\sum_{i,j=1}^{N}\\operatorname{Cov}(X_i,X_j)\\] 此时不能保证缩减比例。"
            },
            {
              "number": "01.02.02",
              "title": "中心极限定理",
              "body": "若样本独立同分布且 \\(0<\\sigma^2<\\infty\\)，则 \\(\\sqrt N(\\bar X-\\mu)/\\sigma\\) 依分布收敛到标准正态。定理描述标准化平均的极限分布，不宣称有限样本的平均一定高斯；对于独立高斯样本，有限样本平均本身才精确高斯。"
            }
          ],
          "examples": [
            {
              "prompt": "某重复测量单次标准差为 8 mV，假设独立同分布，16 次平均的标准差是多少？若希望降到 1 mV，需要多少次？",
              "solution": "平均值的标准差 \\(\\sigma/\\sqrt{N}\\)。16 次时为 \\(8/4=2\\,\\mathrm{mV}\\)。降到 1 mV 要 \\(\\sqrt N\\ge8\\)，至少 64 次。平均次数增加四倍才使标准差减半。"
            }
          ],
          "example": "平均值的标准差 \\(\\sigma/\\sqrt{N}\\)。16 次时为 \\(8/4=2\\,\\mathrm{mV}\\)。降到 1 mV 要 \\(\\sqrt N\\ge8\\)，至少 64 次。平均次数增加四倍才使标准差减半。",
          "mistake": "相关或有系统偏差的噪声不能靠独立平均公式直接处理；标准差缩减不是每次都缩小同一比例。",
          "diagram": "math-sample"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "discrete-number",
      "chapterTitle": "整数、同余与模运算",
      "intro": "模运算是一种整数等价关系；借助最大公约数判定何时能进行乘法消去。",
      "lessons": [
        {
          "id": "modular-inverse",
          "title": "模运算与乘法逆元",
          "english": "Modular arithmetic and inverse",
          "number": "03.02",
          "definition": "**同余**（Congruence）表示两个整数相差模数的整数倍。若模数 \\(m\\ge2\\)，整数 \\(a\\) 存在乘法逆元，当且仅当 \\(a\\) 与 \\(m\\) 的最大公约数为 1。",
          "formula": "\\[a\\equiv b\\pmod m\\iff m\\mid(a-b)\\]\\[(\\exists x\\in\\mathbb Z: ax\\equiv1\\pmod m)\\]\\[\\Longleftrightarrow\\gcd(a,m)=1\\]",
          "sections": [
            {
              "number": "03.02.01",
              "title": "为什么互素是条件",
              "body": "如果 \\(ax\\equiv1\\pmod m\\)，则存在整数 \\(y\\) 使 \\(ax+my=1\\)，所以最大公约数只能是 1。反过来，若互素，裴蜀等式保证存在整数 \\(x,y\\) 使该式成立，取模即可得到乘法逆元。逆元仅在模意义下唯一。"
            },
            {
              "number": "03.02.02",
              "title": "扩展欧几里得算法",
              "body": "普通欧几里得算法不断将 \\((a,b)\\) 变为 \\((b,a\\bmod b)\\) 直到余数为零。扩展算法记录每个余数是最初两个整数的线性组合，由最后一个非零余数反推裴蜀系数。模运算的除法必须先确认除数存在逆元。"
            }
          ],
          "examples": [
            {
              "prompt": "求 7 在模 19 下的逆元，并判断 2 在模 8 下是否存在逆元。",
              "solution": "\\(19=2\\cdot7+5,\\ 7=5+2,\\ 5=2\\cdot2+1\\)。回代：\\(1=5-2(7-5)=3\\cdot19-8\\cdot7\\)。因此逆元为 \\(-8\\equiv11\\pmod{19}\\)，验证 \\(7\\cdot11=77=4\\cdot19+1\\)。而 \\(\\gcd(2,8)=2\\)，故无逆元。"
            }
          ],
          "example": "\\(19=2\\cdot7+5,\\ 7=5+2,\\ 5=2\\cdot2+1\\)。回代：\\(1=5-2(7-5)=3\\cdot19-8\\cdot7\\)。因此逆元为 \\(-8\\equiv11\\pmod{19}\\)，验证 \\(7\\cdot11=77=4\\cdot19+1\\)。而 \\(\\gcd(2,8)=2\\)，故无逆元。",
          "mistake": "模除法不能简单照搬实数除法；只有互素的除数能使用其逆元。"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "programming-foundations",
      "chapterTitle": "程序设计基础",
      "lessons": [
        {
          "id": "variables",
          "title": "对象、变量与引用",
          "english": "Objects and references",
          "number": "01.01",
          "definition": "在 Python 中，**对象**（Object）具有身份、类型、值，**名称绑定**（Name binding）把名称和一个对象关联起来。赋值首先求右侧表达式，再将左侧名称绑定至所得对象；并不默认复制对象。两个名称可能同时引用同一对象，称为**别名**（Alias）。",
          "formula": "令 \\(\\operatorname{ref}(a)\\) 表示名称指向的对象，则赋值 b = a 后有 \\(\\operatorname{ref}(b)=\\operatorname{ref}(a)\\)。\\[a=[1],\\quad b=a\\]\\[\\texttt{b.append(2)}\\ \\Longrightarrow\\ a=[1,2]\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "对象身份与值相等",
              "body": "同一个列表既可通过 a 访问，也可通过 b 访问。修改该列表会被两个名称观察到；给 b 重新赋值只改变 b 的绑定，不改变 a 的绑定。运算符 is 比较身份，== 比较值（依类型定义）。两个独立建立的列表可以值相等但不是同一个对象。列表是**可变对象**（Mutable object），可以原地追加元素。整数是**不可变对象**（Immutable object）。若先令 a = 1、b = a，再执行 b += 1，b 绑定到整数 2，a 仍为 1。若先令 a = [1]、b = a，再执行 b += [2]，列表原地扩展，a 和 b 看到的都是 [1, 2]。"
            },
            {
              "number": "01.01.02",
              "title": "浅拷贝与嵌套结构",
              "body": "列表的 copy() 构造新外层列表，但内部元素仍引用原对象。如果列表中嵌了可变列表，浅拷贝后修改内层对象会影响两边。深拷贝则按其规则递归复制相关对象；不可变对象可以共享而不发生原地修改。"
            },
            {
              "number": "01.01.03",
              "title": "从程序状态预测输出",
              "body": "先画名称与对象的箭头，再区分操作是重新绑定名称还是修改原对象。对于 C/C++ 等语言，需要根据其自身类型、指针、引用和拷贝语义判断，不能直接套 Python 的绑定模型。"
            }
          ],
          "example": "假设 Python 中 a = [[1], [2]]，b = a.copy()。执行 b[0].append(3)，然后 b = [9]。a 最终是什么？",
          "examples": [
            {
              "prompt": "假设 Python 中 a = [[1], [2]]，b = a.copy()。执行 b[0].append(3)，然后 b = [9]。a 最终是什么？",
              "solution": "复制后的 b 与 a 外层身份不同，却共享内层列表。追加 3 后两者均含 [[1,3],[2]]；再重新绑定 b 至 [9]，a 保持 [[1,3],[2]]，b 为 [9]。"
            },
            {
              "prompt": "令 t = ([7],)，其中逗号表示这是单元素元组。先执行 t[0].append(8)，再执行 t[0] = [9]。哪一步会失败？失败后 t 的内容是什么？",
              "solution": "第一步通过元组取出列表，修改的是列表本身。第二步试图替换元组中的元素，触发 TypeError。元组保存的元素引用不能替换，所指列表却可以改变。捕获异常后可看到 t 仍为 ([7, 8],)。"
            }
          ],
          "mistake": "赋值不是普遍意义上的拷贝；is 不可用来检验任意数值或字符串是否相等。",
          "diagram": "legacy-variables"
        },
        {
          "id": "functions",
          "title": "函数、参数与返回值",
          "english": "Functions and parameter passing",
          "number": "01.02",
          "definition": "**函数**（Function）把一个可重复使用的计算封装成可调用单元。形式参数（Parameter）是函数定义中的名称；实际参数（Argument）是调用时提供的值或对象。Python 调用时局部参数绑定到实际参数对象；return 把结果交还调用者。",
          "formula": "\\[\\operatorname{area}(w,h)=wh\\]\\[\\operatorname{area}(3,4)=12\\]若 \\(w,h\\) 表示长度，则结果的单位为长度平方。",
          "sections": [
            {
              "number": "01.02.01",
              "title": "输入、执行、输出",
              "body": "调用普通 Python 函数时，先求值实际参数，再建立本次调用的局部绑定，执行函数体。以矩形面积为例，def area(w, h): return w * h 约定两边是同单位的正实数。函数没有检查这一约定，传入负数仍可能得到计算结果，却不能据此解释为矩形面积。"
            },
            {
              "number": "01.02.02",
              "title": "作用域与共享对象",
              "body": "**作用域**（Scope）决定名称在何处可见。每次调用都有自己的局部绑定。若形参 data 指向调用者的列表，data.append(7) 会修改共享列表，随后执行 data = [] 只让局部名称改指新列表。若此时返回 data，调用者拿到空列表，原列表中追加的 7 仍在。"
            },
            {
              "number": "01.02.03",
              "title": "返回值与显示",
              "body": "普通 Python 函数用 return 交回一个对象。执行空的 return 或正常走到函数末尾，结果都是 None。print 只负责显示，不能代替返回计算结果。若未处理的异常传出，调用表达式没有返回值。例如执行 result = int(\"bad\") 时，ValueError 使赋值中断，原有的 result 绑定保持不变。"
            },
            {
              "number": "01.02.04",
              "title": "默认参数何时求值",
              "body": "为什么连续处理两批采样码，第二批有时会混入第一批的数据？Python 在执行 def 语句时求出默认值。若把空列表写成参数默认值，省略该参数的多次调用就会共用这一个列表。需要每批独立时，可在函数体内新建列表。若还允许调用者提供列表，可约定用 None 表示未提供，仅在参数为 None 时新建，以保留调用者传入的空列表。"
            }
          ],
          "example": "函数 area(w,h) 返回 w*h。求 area(3,4) 与 area(2,7)。若把 return 换成 print，两次调用的返回值如何？",
          "examples": [
            {
              "prompt": "函数 area(w,h) 返回 w*h。求 area(3,4) 与 area(2,7)。若把 return 换成 print，两次调用的返回值如何？",
              "solution": "原函数返回 12 和 14。改为 print 后屏幕仍显示 12 和 14，但两个调用的返回值均为 None。"
            },
            {
              "prompt": "模块中已有 count = 3。定义 def step(): count += 1，调用 step() 时能把它改为 4 吗？",
              "solution": "不能。函数体中对 count 赋值，且没有 global 或 nonlocal 声明，所以整个函数体都把它当作局部名称。+= 先读后写，读取时本次调用还没有绑定 count，触发 UnboundLocalError。可改为 def step(count): return count + 1，由调用者执行 count = step(count)。"
            },
            {
              "prompt": "在 Python 3 中定义 def batch(buf=[]): return buf。依次执行 a = batch()、a.append(7)、b = batch()、c = batch([])。预测 print(b, a is b, c, a is c) 的输出。",
              "solution": "输出为 [7] True [] False。前两次调用返回同一默认列表，第三次显式传入一个新列表。若改为 def batch(buf=None): return [] if buf is None else buf，则重新执行这组调用会得到 [] False [] False。这里用 is None 区分未提供与显式传入空列表。"
            }
          ],
          "mistake": "传参语义取决于具体语言；不要把 Python 可变对象传入后的修改误解为对调用者的名称重新绑定。",
          "diagram": "legacy-functions"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "algorithms-analysis",
      "chapterTitle": "算法分析与递归",
      "lessons": [
        {
          "id": "recursion",
          "title": "递归与调用栈",
          "english": "Recursion and call stack",
          "number": "01.01",
          "definition": "**递归**（Recursion）是在问题可归约为同类较小问题时，让函数直接或间接调用自身。必须有基本情况，并保证输入沿有终止依据的顺序减少。每个未返回调用的局部状态由**调用栈**（Call stack）中的栈帧保存。",
          "formula": "\\[0!=1\\]\\[n!=n(n-1)!,\\quad n\\in\\mathbb{Z}_{>0}\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "终止与递推",
              "body": "阶乘的合法输入为非负整数。基本情况 n=0 直接返回 1；若 n>0，递归计算 n−1 的阶乘并乘以 n。若负数也按这条递推走，则会远离 0，因此输入条件不能省略。"
            },
            {
              "number": "01.01.02",
              "title": "调用与返回的两个阶段",
              "body": "计算 \\(4!\\) 时，依次建立 4、3、2、1、0 五个栈帧；到 0 时开始返回，结果依次为 \\(1,1,2,6,24\\)。挂起的乘法必须等子调用返回。"
            },
            {
              "number": "01.01.03",
              "title": "时间与空间的代价",
              "body": "假设乘法为单位成本，该实现有 \\(n+1\\) 次调用，时间 \\(\\Theta(n)\\)，最深调用栈 \\(\\Theta(n)\\)。大整数乘法的真实成本并非恒定。循环版本可在固定数量的额外变量中累积结果，但仍须保存结果整数。环境可能限制递归深度；尾递归优化并不普遍。"
            }
          ],
          "example": "给定 F(0)=0，F(n)=n+F(n−1)（正整数 n），写出 F(3) 的调用和返回，并解释为什么终止。",
          "examples": [
            {
              "prompt": "给定 F(0)=0，F(n)=n+F(n−1)（正整数 n），写出 F(3) 的调用和返回，并解释为什么终止。",
              "solution": "调用链 F(3)→F(2)→F(1)→F(0)。每步 n 减 1，达到基本情况；返回 0、1、3、6，故 F(3)=6。"
            }
          ],
          "mistake": "只写递归式不足以保证终止；递归深度与执行时间是不同量，不能假设编译器总优化为循环。",
          "diagram": "legacy-recursion"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "algorithms-linear",
      "chapterTitle": "线性数据结构",
      "lessons": [
        {
          "id": "ring-buffer",
          "title": "环形缓冲区",
          "english": "Ring buffer",
          "number": "02.03",
          "definition": "**环形缓冲区**（Ring buffer）用固定数组模拟首尾相接的队列。读索引 \\(r\\) 指向下一可读槽，写索引 \\(w\\) 指向下一待写槽，数组长 \\(N\\ge2\\)。以下采用预留一格方案，将空与满区分开。",
          "formula": "\\[\\operatorname{next}(i)=(i+1)\\bmod N\\]\\[q=(w-r+N)\\bmod N\\]\\[\\text{empty}:w=r\\]\\[\\text{full}:\\operatorname{next}(w)=r\\]\\[q_{\\max}=N-1\\]",
          "sections": [
            {
              "number": "02.03.01",
              "title": "索引如何绕回",
              "body": "索引接近数组末尾时使用取模返回零。\\(N=8\\) 时，从 7 前进一步得到 0。若 \\(r=6,w=2\\)，可读槽依次为 6、7、0、1，容量占用为 4；预留一格后最多容纳 7 项。"
            },
            {
              "number": "02.03.02",
              "title": "生产和消费的顺序",
              "body": "以一个生产者、一个消费者（SPSC）为例：生产者检查是否可写，再写数据并发布新写索引；消费者先观察已发布的写索引，确认有数据后读取并发布新读索引。两者各自维护其索引，不能提前发布导致对方读到未完成数据。"
            },
            {
              "number": "02.03.03",
              "title": "跨线程与外设的边界",
              "body": "跨线程需要使用原子索引和正确的内存次序，例如生产发布写索引用 release，消费观察该索引用 acquire；消费发布读索引与生产观察同理。条件是单生产者、单消费者及正确对象生命周期；多生产者需额外机制。volatile 不提供完整并发同步；DMA 一致性和缓冲所有权另需按平台处理。"
            }
          ],
          "example": "预留一格、N=8，读索引 r=6，写索引 w=2。求待处理样本数；继续写到满时 w 变成多少？",
          "examples": [
            {
              "prompt": "预留一格、N=8，读索引 r=6，写索引 w=2。求待处理样本数；继续写到满时 w 变成多少？",
              "solution": "当前占用 (2−6+8) mod 8=4。再写 3 个样本后 w=5，next(5)=6=r，缓冲区满，不能再写。"
            }
          ],
          "mistake": "不同设计对满/空采用计数器、额外标志或预留槽，不能混用条件；索引发布不代替 DMA 缓存同步。",
          "diagram": "ring"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-ipc",
      "chapterTitle": "进程通信",
      "lessons": [
        {
          "id": "ipc",
          "title": "进程通信方式",
          "english": "Interprocess communication",
          "number": "03.01",
          "definition": "**进程间通信**（Interprocess communication, IPC）允许隔离地址空间中的进程交换信息。两类基本方式是消息传递（Message passing），由通信端点传输数据；共享内存（Shared memory），由多个进程映射同一存储区域，并自行协调数据生命周期。",
          "formula": "消息方式：发送端 → 通信端点 → 接收端。共享方式：生产者 → 共享区域 ← 消费者，并配合同步。",
          "sections": [
            {
              "number": "03.01.01",
              "title": "消息端点与阻塞",
              "body": "管道传输有序字节流，普通单向管道只提供一个方向；若两边都要传输，可使用两条单向管道或支持双向的通信接口。读写可能阻塞，行为取决于端点类型、模式和数据可用性。字节流不必然保留应用消息边界，应用需约定帧格式。"
            },
            {
              "number": "03.01.02",
              "title": "共享区域与就绪通知",
              "body": "共享内存避免每次都经消息接口复制完整数据，但访问顺序必须同步。生产者先写数据，再正确发布就绪状态；消费者确认就绪后读数据。多个执行流可能访问同一共享状态时，需适当互斥或原子方法。"
            },
            {
              "number": "03.01.03",
              "title": "根据负载选择方式",
              "body": "小控制消息适合清晰的消息接口；较大块数据可能用共享区加消息传递通知。选择取决于传输量、复制成本、隔离需求、正确性与维护难度；共享内存并不保证更快。"
            },
            {
              "number": "03.01.04",
              "title": "为什么变量各自独立，管道却能相通",
              "body": "回看 01.02，同一进程的线程能访问同一全局变量，各有自己的栈和寄存器上下文。单线程进程执行 fork 后，子进程改写普通全局变量，父进程看不到这次修改；但父进程保留的描述符与子进程继承的描述符仍可指向同一内核管道。沿 03.02 追踪读端与写端时，先数剩余写端引用，再数缓冲区内未读的字节。两者都为零时，请求正字节数的管道读取才会因流结束返回零。"
            }
          ],
          "example": "生产者生成一帧传感器数据，消费者等待并处理。说明管道方式和共享缓冲区方式各需要何种操作。",
          "examples": [
            {
              "prompt": "生产者生成一帧传感器数据，消费者等待并处理。说明管道方式和共享缓冲区方式各需要何种操作。",
              "solution": "管道方式由生产者写入字节，消费者读取并按协议确定帧边界。共享方式由生产者填充共享缓冲区、发布就绪通知，消费者确认后读取，结束后按约定归还缓冲区；必须防止同时改写。"
            }
          ],
          "mistake": "普通管道不是双向；共享内存只提供共同可访问的存储，并不自动提供互斥和数据就绪通知。",
          "diagram": "legacy-ipc"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "os-concurrency-sync",
      "chapterTitle": "并发与同步原语",
      "lessons": [
        {
          "id": "mutex",
          "title": "竞争条件与互斥",
          "english": "Race conditions and mutual exclusion",
          "number": "04.01",
          "definition": "**竞争条件**（Race condition）指程序正确性依赖相关操作的执行次序或时序。多个执行流访问同一共享状态、至少一个写入而缺少正确同步时，可能产生数据竞争（Data race，语言标准有精确定义）。**互斥锁**（Mutex）用于保护临界区（Critical section），在互斥规则适用范围内同一时刻至多一名持锁者进入。",
          "formula": "把一次共享状态读改写抽象为 \\(v\\leftarrow v+1\\)。\\[0\\xrightarrow{\\text{两次正确累加}}2\\]若两线程同时读到 0 后各写 1，则仅得到 1。",
          "sections": [
            {
              "number": "04.01.01",
              "title": "丢失更新的交错",
              "body": "A 先读 0；B 也读 0；A 算 1 后写回；B 算 1 后写回。虽然执行了两次加法，最终结果却是 1。这是逻辑上的交错示例，并不意味着未同步的 C/C++ 实际运行仅有这种行为；数据竞争可能导致未定义行为。"
            },
            {
              "number": "04.01.02",
              "title": "锁住完整的不变量",
              "body": "保护范围应包括读、计算、写回整个不可分割的逻辑操作。两线程均遵循同一把锁的规则；A 取得锁并完成后释放，B 再执行，从而避免丢失更新。只锁住写回而允许先读旧值，仍有逻辑错误。"
            },
            {
              "number": "04.01.03",
              "title": "锁的使用边界",
              "body": "不同共享状态可有不同锁；跨多个状态维护不变量时须明确锁顺序。锁可能造成阻塞，多个锁顺序不一致可导致死锁。实时系统还需考虑优先级反转，相关主题在实时共享资源章节。"
            },
            {
              "number": "04.01.04",
              "title": "持锁等待会挡住谁",
              "body": "假设消费者持有队列锁，发现队列为空，便持锁等待一个初值为零的信号量，只有生产者入队后才会投放许可。生产者也要这把锁，双方都无法推进。对照 04.03，条件变量等待会原子地释放锁并进入等待，返回时已重新持锁，随后还要循环检查队列。再看 04.04，试着画出消费者等数据、生产者等锁的依赖环。"
            }
          ],
          "example": "初始 v=4，两线程分别执行 v←v+1。A、B先各自读v，再分别在同一把锁内写入读数+1。能否保证最终v=6？",
          "examples": [
            {
              "prompt": "初始 v=4，两线程分别执行 v←v+1。A、B先各自读v，再分别在同一把锁内写入读数+1。能否保证最终v=6？",
              "solution": "不能。两个线程可能均先读4，随后串行写5，最终5。须把读、计算、写回放在锁内，保证第一次更新后的值被第二次读取。"
            }
          ],
          "mistake": "互斥需要所有相关访问遵循同一保护规则；锁住读改写的最后一步不等于锁住整个操作。",
          "diagram": "legacy-mutex"
        },
        {
          "id": "semaphore",
          "title": "信号量与资源计数",
          "english": "Counting semaphore",
          "number": "04.02",
          "definition": "**计数信号量**（Counting semaphore）维护可用许可数，用原子的等待（wait）操作取得许可，释放（post）操作增加许可；当无许可时等待操作可阻塞，直到有许可。信号量用于限制并发容量，也可表示等待某类事件的通知。",
          "formula": "对规范使用的容量 \\(K\\) 资源池，令 \\(S\\) 为可用许可，\\(H\\) 为已成功取得而未归还的许可：\\[S+H=K\\]\\[0\\le H\\le K\\]",
          "sections": [
            {
              "number": "04.02.01",
              "title": "原子获取与释放",
              "body": "wait 在许可充足时原子减一，并允许调用者继续；否则等待。post 增加可用许可并可能唤醒等待者。计数为 3 的容量模型中，至多三个任务成功获取而尚未归还；每项完成后应恰好释放一次，否则计数约束被破坏。"
            },
            {
              "number": "04.02.02",
              "title": "资源容量与事件通知",
              "body": "初值设为资源个数，可限制并行使用者；初值为 0，可等待生产者发出事件。后一种情况下，产生许可的线程未必是曾获取许可的线程，并且未消耗的许可可以保留。"
            },
            {
              "number": "04.02.03",
              "title": "二值信号量和互斥锁",
              "body": "二值信号量的许可最多为一（依具体实现与用法）；互斥锁一般有所有权，要求持锁者正确解锁。条件变量不存储同样意义的许可计数，通常需要互斥锁下检查谓词。应根据资源容量、所有权或等待条件选择原语。"
            },
            {
              "number": "04.02.04",
              "title": "跨进程时如何找到同一个信号量",
              "body": "在 Linux 上，**命名信号量**（Named semaphore）让独立启动的进程通过 sem_open 按约定的名称打开同一对象。各方用 sem_close 关闭自己的引用，约定由一方在无需新参与者时调用 sem_unlink 移除名称。已有引用仍可用，名称移除后再用原名新建的对象有独立的计数。**匿名信号量**（Unnamed semaphore）由 sem_init 在指定存储中初始化一次。同一进程的线程共享时，第二个参数 pshared 设为零；跨进程时设为非零，还须把对象放入各方可访问的共享内存（见 03.03）。第三个参数才是初始许可数。确认所有使用者都已结束且没有等待者后，由一方调用 sem_destroy。"
            }
          ],
          "example": "容量为3的资源池已有A、B、C成功wait，D随后wait。B完成并post。描述D如何继续，释放前后各有多少持有者？",
          "examples": [
            {
              "prompt": "容量为3的资源池已有A、B、C成功wait，D随后wait。B完成并post。描述D如何继续，释放前后各有多少持有者？",
              "solution": "A、B、C合计持有3，D等待；B释放归还1个许可，D可能取得该许可并继续。若D确实取得，则A、C、D持有3；释放和D取得之间持有2。调度器并不保证特定等待者最先获许可，除非接口另外保证。"
            }
          ],
          "mistake": "post 不意味着只能由当前持有者执行，具体语义由接口及资源协议规定；不要把通知次数与互斥所有权混为一谈。",
          "diagram": "legacy-semaphore"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "architecture-pipeline",
      "chapterTitle": "处理器流水线与执行",
      "lessons": [
        {
          "id": "pipeline",
          "title": "流水线、延迟与吞吐量",
          "english": "Pipeline latency and throughput",
          "number": "02.01",
          "definition": "**流水线**（Pipeline）将任务拆成多个连续处理阶段，让不同输入同时占用不同阶段。**延迟**（Latency）指单个输入从进入到结果完成的时间；**吞吐量**（Throughput）指单位时间处理结果的数量。以下从每级一拍、无停顿、每拍可接收新输入的理想模型开始。",
          "formula": "对 \\(k\\) 级、时钟周期 \\(T_c\\)、连续 \\(n\\ge1\\) 项，\\[L=kT_c\\]\\[T_n=(k+n-1)T_c\\]\\[\\lambda_{\\mathrm{steady}}=1/T_c\\]\\[\\lambda_{\\mathrm{finite}}=n/T_n\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "首项延迟与填充时间",
              "body": "第一项依次通过 \\(k\\) 个阶段，要 \\(k\\) 拍才完成。之后若各阶段每拍处理一项，则每拍产生新结果；最后一项在第 \\(k+n-1\\) 拍结束。这包含最初填充和最后排空。"
            },
            {
              "number": "02.01.02",
              "title": "吞吐率不等于单项速度",
              "body": "4级流水连续处理10项，首结果第4拍，末结果第13拍。若周期为2 ns，首项延迟8 ns，总时长26 ns，稳态吞吐为每秒 \\(5\\times10^8\\) 项，有限批次实际平均吞吐为 \\(10/(26\\ \\mathrm{ns})\\)。"
            },
            {
              "number": "02.01.03",
              "title": "停顿、回压与实际吞吐",
              "body": "结构或数据冲突、后级不可接收等会造成停顿或回压（Backpressure）；流水中可能插入气泡。实际延迟与吞吐取决于每级时间、阶段寄存器开销、资源冲突和握手规则。理想每拍一结果是假设而非必然保证。"
            }
          ],
          "example": "5级流水线每拍2 ns，连续8项，无停顿。求首项完成时刻、末项完成时刻与有限批次平均吞吐，设首项在0时刻开始。",
          "examples": [
            {
              "prompt": "5级流水线每拍2 ns，连续8项，无停顿。求首项完成时刻、末项完成时刻与有限批次平均吞吐，设首项在0时刻开始。",
              "solution": "首项5×2=10 ns；末项(5+8−1)×2=24 ns；平均吞吐8/24 ns≈3.33×10⁸ 项/s，稳态上限为5×10⁸ 项/s。"
            }
          ],
          "mistake": "流水线提高吞吐通常不降低单项经过全部阶段的延迟；停顿和回压改变理想数字。",
          "diagram": "pipeline"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "embedded-peripherals",
      "chapterTitle": "外设、时钟与物理接口",
      "lessons": [
        {
          "id": "bus",
          "title": "串行外设总线",
          "english": "Serial peripheral buses",
          "number": "02.03",
          "definition": "**串行总线**（Serial bus）在少量信号线上依时间次序传输比特。常见的**串行外设接口**（Serial Peripheral Interface, SPI）使用时钟、选通及数据线；**集成电路互连总线**（Inter-Integrated Circuit, I²C）使用共享时钟线 SCL、开漏数据线 SDA 与地址协议。实际接口电气限制、模式和速率必须依据设备规格。",
          "formula": "\\[t_{\\mathrm{payload}}=\\frac{8m}{R_b}\\]\\[t_{\\mathrm{total}}\\ge t_{\\mathrm{payload}}\\]其中 \\(m\\) 为有效字节数、\\(R_b\\) 为以 bit/s 表示的比特率。",
          "sections": [
            {
              "number": "02.03.01",
              "title": "SPI 的时钟与选择",
              "body": "典型四线 SPI 使用 SCLK、MOSI、MISO、CS，主设备控制时钟和目标选择。在四线模式下两个独立数据方向可同时传输；具体设备也可能支持三线或半双工。采样边沿与空闲时钟电平必须与目标设备设置相容。"
            },
            {
              "number": "02.03.02",
              "title": "I²C 的共享与寻址",
              "body": "典型 I²C 的 SCL、SDA 使用开漏/开集输出和上拉电阻。总线空闲时为高电平，设备主动拉低；数据通常结合地址、读写方向、应答和 START/STOP。总线速率还受电容、上拉、设备和拓扑限制。"
            },
            {
              "number": "02.03.03",
              "title": "有效载荷与协议开销",
              "body": "读4字节、比特率100 kbit/s 时，仅有效比特需 \\(32/100000=0.32\\ \\mathrm{ms}\\)。若一次简化 I²C 读操作在地址及4个数据字节各包含一个应答时钟（末字节可为 NACK），共45个时钟，时钟部分耗时0.45 ms，尚未包含额外写寄存器地址、起停、伸展等。选择时同时考虑速率、距离、电气约束和设备数量。"
            }
          ],
          "example": "理想 SPI 按2 Mbit/s移出12个有效字节；若还需额外2字节命令，且各比特等长、不计CS间隔，总时长多少？",
          "examples": [
            {
              "prompt": "理想 SPI 按2 Mbit/s移出12个有效字节；若还需额外2字节命令，且各比特等长、不计CS间隔，总时长多少？",
              "solution": "有效载荷时间为 \\(\\frac{96}{2\\times10^6}\\ \\mathrm{s}=48\\,\\mu\\mathrm{s}\\)；全部112比特需 \\(\\frac{112}{2\\times10^6}\\ \\mathrm{s}=56\\,\\mu\\mathrm{s}\\)。有效载荷吞吐低于标称比特率。"
            }
          ],
          "mistake": "总线速率不等于应用有效载荷吞吐；I²C开漏上拉与SPI通常的推挽接口不能随意互换。",
          "diagram": "legacy-bus"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "embedded-interrupts",
      "chapterTitle": "中断、DMA 与设备驱动",
      "lessons": [
        {
          "id": "irq",
          "title": "轮询、中断与 DMA",
          "english": "Polling, interrupts and DMA",
          "number": "03.01",
          "definition": "**轮询**（Polling）是 CPU 主动检查外设状态；**中断**（Interrupt）允许外设事件通知处理器；**直接存储器访问**（Direct Memory Access, DMA）让受配置的控制器搬移内存与外设间的数据，减少每次传输的 CPU 参与。三个机制可组合使用。",
          "formula": "轮询周期 \\(T_p\\)，每次检查CPU时间 \\(t_p\\)，假设周期固定且检查时间可容纳：\\[U_{\\mathrm{poll}}=t_p/T_p\\]若事件持续可读且无其他阻塞，检测等待可近似位于 \\([0,T_p]\\)。\\[f_{\\mathrm{batch}}=f_s/N\\]理想DMA每 N 个样本一次完成通知。",
          "sections": [
            {
              "number": "03.01.01",
              "title": "轮询与中断的取舍",
              "body": "低频按键可以按周期读取，再按具体需求消抖。轮询简单，但检查无事件也消耗CPU；中断按事件触发，空闲时不需反复检查，但有中断进入、处理和返回成本，高频事件会造成开销。实际响应还受屏蔽、优先级和调度影响。"
            },
            {
              "number": "03.01.02",
              "title": "DMA 块传输",
              "body": "连续 ADC 采样可由 DMA 填充配置好的缓冲区，达到块长时发出完成中断，CPU 再读数据。CPU仍需初始化、检查错误、协调生产与消费，且不同平台DMA和存储访问约束不同。"
            },
            {
              "number": "03.01.03",
              "title": "缓冲区所有权与一致性",
              "body": "双缓冲可让一个缓冲区由 DMA 写，另一个由CPU处理。交换前必须确认完成，避免CPU处理仍在更新的区域；对于非一致性缓存平台，要按设备方向及架构要求正确清理/失效缓存和使用屏障，不能仅凭 volatile。"
            }
          ],
          "example": "ADC每秒1000个样本，DMA按100样本一个块通知CPU。理想每秒多少次完成通知？若改为每次采样触发中断，通知数如何变化？",
          "examples": [
            {
              "prompt": "ADC每秒1000个样本，DMA按100样本一个块通知CPU。理想每秒多少次完成通知？若改为每次采样触发中断，通知数如何变化？",
              "solution": "块模式为1000/100=10次/s；逐样本模式为1000次/s。通知频次降为1/100；单块积累约100ms，须权衡允许的处理延迟。"
            }
          ],
          "mistake": "DMA减少数据搬运的CPU干预而不自动完成同步；中断响应和DMA完成延迟不是同一时间。",
          "diagram": "legacy-irq"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "embedded-power",
      "chapterTitle": "低功耗与资源约束",
      "lessons": [
        {
          "id": "power",
          "title": "低功耗与占空运行",
          "english": "Low-power duty cycling",
          "number": "05.01",
          "definition": "**占空运行**（Duty cycling）让设备在工作和休眠状态间切换，以减少平均能量消耗。若供电电压恒定，各状态持续时间和电流可用于加权平均；还应单独计入唤醒、切换等额外成本。",
          "formula": "令周期 \\(T=t_{\\mathrm{on}}+t_{\\mathrm{sleep}}\\)，占空比 \\(D=t_{\\mathrm{on}}/T\\)。\\[I_{\\mathrm{avg}}=DI_{\\mathrm{on}}+(1-D)I_{\\mathrm{sleep}}\\]\\[P_{\\mathrm{avg}}=VI_{\\mathrm{avg}}+E_{\\mathrm{sw}}/T\\]假设切换能量独立于已统计状态能量，忽略切换时长或已恰当归入周期。",
          "sections": [
            {
              "number": "05.01.01",
              "title": "平均电流的加权",
              "body": "每秒运行50 ms、电流20 mA；休眠950 ms、电流0.1 mA。占空比0.05，平均电流为 \\(0.05\\times20+0.95\\times0.1=1.095\\ \\mathrm{mA}\\)。供电电压恒定时，功率为电压乘平均电流；电压若变化，则应积分电压与电流的乘积。"
            },
            {
              "number": "05.01.02",
              "title": "唤醒能量与节能条件",
              "body": "假设醒着待机功率 \\(P_a\\)，睡眠功率 \\(P_s<P_a\\)，进入和唤醒额外能量 \\(E_{\\mathrm{sw}}\\)，简化净收益为 \\((P_a-P_s)t_{\\mathrm{sleep}}-E_{\\mathrm{sw}}\\)。只有 \\(t_{\\mathrm{sleep}}>E_{\\mathrm{sw}}/(P_a-P_s)\\) 才节能，并需满足唤醒延迟与工作期限。"
            },
            {
              "number": "05.01.03",
              "title": "平均功耗和峰值供电",
              "body": "平均电流小不意味着电源可以低于活跃峰值供电。还需考虑峰值瞬态、供电压降、转换效率、电池容量与温度等因素。功率是能量除以时间；电池容量的 Ah 与能量 Wh 在电压条件下才能转换。"
            }
          ],
          "example": "供电3 V，周期1s，工作50ms电流20mA、休眠0.95s电流0.1mA。若另有0.3mJ额外切换能，计算平均功率。",
          "examples": [
            {
              "prompt": "供电3 V，周期1s，工作50ms电流20mA、休眠0.95s电流0.1mA。若另有0.3mJ额外切换能，计算平均功率。",
              "solution": "原平均电流1.095mA，原平均功率3×1.095=3.285mW；0.3mJ/1s=0.3mW，故3.585mW。工作电流20mA仍需满足峰值供电要求。"
            }
          ],
          "mistake": "频繁短休眠可能因切换能量得不偿失；若测得的状态能量已经包含切换开销，不应重复相加。",
          "diagram": "legacy-power"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "signal-systems-system-properties",
      "chapterTitle": "系统和 LTI 性质",
      "lessons": [
        {
          "id": "lti",
          "title": "线性时不变系统",
          "english": "Linear time-invariant system",
          "subject": "signal",
          "number": "02.02",
          "definition": "把一个系统看成映射 \\(T\\)，输入序列 \\(x[n]\\) 得到输出 \\(y[n]=T\\{x\\}[n]\\)。**线性时不变系统**（Linear time-invariant system, LTI）必须同时满足线性和时不变。线性指两种输入的加权叠加产生对应输出的加权叠加；时不变指输入整体平移后输出作完全相同的平移。以下使用离散时间零状态模型，即不含由初始储能独自产生的响应。",
          "formula": "\\[T\\{ax_1+bx_2\\}=aT\\{x_1\\}+bT\\{x_2\\}\\]\\[T\\{x[n-d]\\}=y[n-d]\\]\\[h[n]=T\\{\\delta[n]\\}\\]\\[y[n]=(x*h)[n]\\]",
          "sections": [
            {
              "number": "02.02.01",
              "title": "用冲激描述系统",
              "body": "单位冲激 \\(\\delta[n]\\) 仅在 \\(n=0\\) 时等于 1。定义冲激响应 \\(h[n]\\)。由时不变性可知 \\(T\\{\\delta[n-k]\\}=h[n-k]\\)，再由线性可知 \\(T\\{x[k]\\delta[n-k]\\}=x[k]h[n-k]\\)。把输入拆为冲激叠加，便得到卷积。对于无限序列，还需该叠加与响应存在；具体计算见下一章“卷积与滑动叠加”。"
            },
            {
              "number": "02.02.02",
              "title": "因果性与输入输出稳定性",
              "body": "**因果系统**（Causal system）的输出只依赖当前及过去输入；离散 LTI 的判据是 \\(h[n]=0\\) 对所有 \\(n<0\\) 成立。**有界输入有界输出稳定性**（Bounded-input bounded-output stability, BIBO）要求每个有界输入都产生有界输出；普通离散 LTI 卷积系统当且仅当 \\(\\sum_k|h[k]|<\\infty\\) 时满足此性质。若 \\(|x[n]|\\le M\\)，三角不等式给出 \\[|y[n]|\\le M\\sum_k|h[k]|.\\] 该常数有限就不会因输入长度而无限增长。"
            },
            {
              "number": "02.02.03",
              "title": "条件检验优先于套公式",
              "body": "如 \\(T\\{x\\}[n]=2x[n]+1\\) 对零输入输出 1，不满足线性；\\(T\\{x\\}[n]=nx[n]\\) 虽线性，却因乘数显式依赖时间而不时不变。不能给这些系统套用任意 LTI 卷积或频响判据。"
            }
          ],
          "examples": [
            {
              "prompt": "两点加权平均的冲激响应为 \\(h[0]=0.6,h[1]=0.4\\)，其他时刻为零。求输出表达式，并判断因果性与 BIBO 稳定性。",
              "solution": "\\(y[n]=0.6x[n]+0.4x[n-1]\\)。只依赖当前及前一拍，因果；冲激响应绝对和为 \\(0.6+0.4=1\\)，满足 BIBO 稳定。任何 \\(|x[n]|\\le M\\) 的输入都满足 \\(|y[n]|\\le M\\)。"
            }
          ],
          "example": "两点加权平均的冲激响应为 \\(h[0]=0.6,h[1]=0.4\\)，其他时刻为零。求输出表达式，并判断因果性与 BIBO 稳定性。",
          "mistake": "时不变不代表输出永远不变。BIBO 稳定是输入输出性质，不保证含不可观测或不可控内部模态的实际状态都稳定。",
          "diagram": ""
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "signal-systems-time-convolution",
      "chapterTitle": "时域响应与卷积",
      "lessons": [
        {
          "id": "convolution",
          "title": "卷积与滑动叠加",
          "english": "Discrete convolution",
          "subject": "signal",
          "number": "03.01",
          "definition": "**离散卷积**（Discrete convolution）将一个序列的每个样本当作另一个序列的缩放、平移系数，再把全部贡献相加。对于冲激响应为 \\(h[n]\\) 的 LTI 系统，这些贡献就是不同输入时刻触发的零状态输出。有限序列支持区间以外的样本置零。",
          "formula": "\\[y[n]=(x*h)[n]=\\sum_k x[k]h[n-k]\\]\\[x*h=h*x\\]",
          "sections": [
            {
              "number": "03.01.01",
              "title": "固定输出时刻再滑动",
              "body": "计算某个 \\(n\\) 时，\\(k\\) 是被累加的输入索引，\\(n-k\\) 是响应的相对延迟。计算时先将 \\(h[k]\\) 反转成 \\(h[-k]\\)，平移 \\(n\\) 后得到 \\(h[n-k]\\)，只对重叠位置逐项相乘，再求和。每换一个 \\(n\\)，这些配对都会改变。"
            },
            {
              "number": "03.01.02",
              "title": "从冲激叠加直接理解结果",
              "body": "若 \\(x[0]=2,x[1]=1\\)，输入可写为 \\(2\\delta[n]+\\delta[n-1]\\)。已知 LTI 响应保持平移和缩放，故 \\(y[n]=2h[n]+h[n-1]\\)。这正是卷积定义在这个短序列中的展开，并非另一种计算法。"
            },
            {
              "number": "03.01.03",
              "title": "范围与长度",
              "body": "两个索引从零开始、长度为 \\(L,M\\) 的有限序列，卷积通常分配 \\(L+M-1\\) 个位置，索引为 \\(0,\\ldots,L+M-2\\)。若两端原本为零，则实际非零支持可能更短；对于有负起始索引的序列，输出起始索引是两起点之和。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(x=[2,1]\\)，\\(h=[1,3]\\)，索引均从 0 开始。逐拍求线性卷积。",
              "solution": "\\(n=0\\) 时只有 \\(2\\cdot1=2\\)；\\(n=1\\) 时两项叠加 \\(2\\cdot3+1\\cdot1=7\\)；\\(n=2\\) 时只有 \\(1\\cdot3=3\\)。故 \\(y=[2,7,3]\\)。"
            }
          ],
          "example": "\\(x=[2,1]\\)，\\(h=[1,3]\\)，索引均从 0 开始。逐拍求线性卷积。",
          "mistake": "卷积不是逐项乘法；有限线性卷积与固定长度循环卷积不同，在用 DFT 计算时须适当补零。",
          "diagram": "convolution"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "dsp-sampling-reconstruction",
      "chapterTitle": "采样、重建与混叠",
      "lessons": [
        {
          "id": "sampling",
          "title": "采样与频谱混叠",
          "english": "Sampling and aliasing",
          "subject": "signal",
          "number": "01.01",
          "definition": "**均匀采样**（Uniform sampling）以固定间隔 \\(T_s\\) 测量连续信号。采样率 \\(f_s=1/T_s\\)，样本为 \\(x[n]=x(nT_s)\\)。如果不同模拟频率产生相同样本，那么只靠这串样本便无法区分它们，这叫**混叠**（Aliasing）。",
          "formula": "\\[x[n]=x(nT_s)\\]\\[f_s=1/T_s\\]\\[\\Omega=2\\pi f/f_s\\]\\[f_s>2B\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "采样频率为什么会折叠",
              "body": "对复指数而言，\\(f\\) 与 \\(f+mf_s\\)（整数 \\(m\\)）在采样时等价，因为 \\(e^{j2\\pi mn}=1\\)。对零相位实余弦，由偶对称性，正负数字频率同样产生相同样本。数字频率通常折叠到主区间 \\([-\\pi,\\pi)\\)，实余弦常用非负频率 \\([0,f_s/2]\\) 描述。"
            },
            {
              "number": "01.01.02",
              "title": "带限及重建条件",
              "body": "若基带严格带限于 \\(|f|\\le B\\)，并以 \\(f_s>2B\\) 均匀采样，则理想无噪采样与理想低通重建可恢复原信号，频谱副本不重叠。为保证严格不重叠以及避免边界特殊信号问题，此处采用严格不等式。在 \\(f=f_s/2\\) 时，零初相正弦 \\(\\sin(\\pi n)=0\\)，说明边界不能草率处理。"
            },
            {
              "number": "01.01.03",
              "title": "采样之前先滤波",
              "body": "**抗混叠滤波器**（Anti-aliasing filter）在模拟采样前抑制过高的频率。实际滤波器有过渡带，应留足采样率裕量。采样后再滤波能抑制某些数字频率，却不能恢复已混叠到同一数字频率的原始成分。"
            }
          ],
          "examples": [
            {
              "prompt": "采样率 \\(f_s=12\\) kHz。零相位实余弦的模拟频率分别为 9 kHz、3 kHz，证明二者样本相同。",
              "solution": "\\(\\Omega_9=3\\pi/2\\equiv-\\pi/2\\)，\\(\\Omega_3=\\pi/2\\)。由余弦偶对称，\\(\\cos(3\\pi n/2)=\\cos(\\pi n/2)\\)，所以样本序列同为 \\(1,0,-1,0,\\ldots\\)。"
            }
          ],
          "example": "采样率 \\(f_s=12\\) kHz。零相位实余弦的模拟频率分别为 9 kHz、3 kHz，证明二者样本相同。",
          "mistake": "9 kHz 的模拟频率并不真的变为 3 kHz；是采样表示失去区别能力。采样率高于两倍最高频率是这里基带带限模型的充分条件，不作为所有带通信号的必要条件。",
          "diagram": "sampling"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "dsp-implementations",
      "chapterTitle": "数值表示与数字滤波实现",
      "lessons": [
        {
          "id": "fixed-point",
          "title": "定点表示与溢出",
          "english": "Fixed-point arithmetic",
          "subject": "embedded",
          "number": "05.01",
          "definition": "**定点表示**（Fixed-point representation）将二进制小数点的位置预先约定。整数码 \\(k\\) 乘固定尺度 \\(2^{-F}\\)，其中 \\(F\\) 是小数位数。数值范围、分辨率和算术运算的中间位宽都由具体格式决定。",
          "formula": "\\[x=k2^{-F}\\]\\[\\Delta=2^{-F}\\]\\[-2^{W-1}\\le k\\le 2^{W-1}-1\\]\\[x_1x_2=(k_1k_2)2^{-(F_1+F_2)}\\]",
          "sections": [
            {
              "number": "05.01.01",
              "title": "分辨率与有符号码值范围",
              "body": "若总位宽 \\(W\\) 使用二进制补码表示有符号整数，最小可表示真实值为 \\(-2^{W-1-F}\\)，最大值为 \\((2^{W-1}-1)2^{-F}\\)。把小数位数 \\(F\\) 加大可提高分辨率，但在相同 \\(W\\) 下可表示范围缩小。无符号格式的码值范围为 \\(0\\) 至 \\(2^W-1\\)，不能混用。"
            },
            {
              "number": "05.01.02",
              "title": "乘积、累加和尺度对齐",
              "body": "两个补码整数码相乘，可保留 \\(W_1+W_2\\) 位乘积；小数位数相加。将乘积送回目标格式时应先按目标小数位数做尺度转换，再处理舍入和溢出。累加不同尺度数据时应先对齐尺度。若最多累加 \\(N\\) 个同格式满幅项，在不改变小数位数的情况下，加 \\(\\lceil\\log_2N\\rceil\\) 个保护位是防止最坏情况溢出的充分做法。"
            },
            {
              "number": "05.01.03",
              "title": "量化与溢出是两件事",
              "body": "**舍入**（Rounding）决定如何选择附近的量化格点；就近舍入在未超出范围且使用常规等间隔格点时，误差绝对值不超过 \\(\\Delta/2\\)。**饱和**（Saturation）把超范围值限制在端点；回绕（Wraparound）按整数位宽取模并重新解释为有符号码。对负值，向零截断与向负无穷取整也不一样。"
            }
          ],
          "examples": [
            {
              "prompt": "取总位宽 \\(W=8\\)、小数位 \\(F=4\\)，整数码 23 表示什么值？与同格式整数码 20 相乘，回到相同格式并就近舍入。若真实值 8.5 需要存入该格式，对比饱和与回绕。",
              "solution": "23 表示 \\(23/16=1.4375\\)，20 表示 \\(1.25\\)。完整乘积码为 \\(460\\)，小数位 \\(8\\)，实际值 \\(460/256=1.796875\\)。转回 \\(F=4\\) 时目标整数码 \\(460/16=28.75\\)，取 29，即 \\(1.8125\\)。原格式最大码 127，故 8.5 的目标码 136 饱和为 127（7.9375）；若回绕为 8 位补码，则码 136 解释成 \\(-120\\)，实际值 \\(-7.5\\)。"
            }
          ],
          "example": "取总位宽 \\(W=8\\)、小数位 \\(F=4\\)，整数码 23 表示什么值？与同格式整数码 20 相乘，回到相同格式并就近舍入。若真实值 8.5 需要存入该格式，对比饱和与回绕。",
          "mistake": "位宽与小数位数必须一起声明；右移需要约定负数取整方式。不要把舍入误差与溢出混在一起，也不要把饱和视为仍满足就近舍入误差界。",
          "diagram": ""
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-random-signals",
      "chapterTitle": "随机信号模型与二阶统计",
      "lessons": [
        {
          "id": "autocorrelation",
          "title": "自相关与平稳性",
          "english": "Autocorrelation and stationarity",
          "subject": "signal",
          "number": "01.02",
          "definition": "**自相关函数**（Autocorrelation function）比较同一随机过程在两个时刻的原始取值乘积的期望。对复值信号，第二项取复共轭以保留正确的相位和能量关系。若过程的均值恒定、各时刻二阶矩有限、自相关仅依赖两个时刻的差，则称**广义平稳**（Wide-sense stationarity, WSS），也称宽平稳。上一节已区分一条实现与统计集合；此处讨论理论统计量。",
          "formula": "\\[R_X[n,m]=E[X[n]X^*[m]]\\]\\[R_X[k]=E[X[n]X^*[n-k]]\\]\\[R_X[0]=E[|X[n]|^2]\\]\\[|R_X[k]|\\le R_X[0]\\]",
          "sections": [
            {
              "number": "01.02.01",
              "title": "平稳性是时移下的统计条件",
              "body": "严格平稳要求任意有限个时刻的联合分布在整体平移后不变；若二阶矩有限，严格平稳推出 WSS，反之通常不成立。例：独立样本在偶数时刻取等概率正负 1，在奇数时刻按 1/2、1/4、1/4 的概率取 0、正负 \\(\\sqrt{2}\\)。均值均为 0、方差均为 1，非零延迟相关为 0，故 WSS；但边缘分布在时移后改变，故不严格平稳。"
            },
            {
              "number": "01.02.02",
              "title": "零延迟与绝对值上界",
              "body": "零延迟比较同一拍，使原始乘积变为平方模。Cauchy–Schwarz 不等式与 WSS 给出 \\[|R_X[k]|^2\\le R_X[0]^2.\\] 因而自相关在零延迟处达到最大绝对值，不一定是唯一峰。复值过程有 \\(R_X[-k]=R_X[k]^*\\)；实值过程因此是偶函数。非零均值时，自相关的均值项及自协方差定义详见下一节。"
            }
          ],
          "examples": [
            {
              "prompt": "各拍独立、等概率取 \\(\\pm3\\)。找出自相关函数，并判断是否 WSS。",
              "solution": "每拍均值为 0，均方为 9。不同拍独立，乘积期望是均值乘积 0。因此 \\(R_X[k]=9\\delta[k]\\)，均值恒定、自相关仅依赖延迟，故为 WSS。"
            },
          {
            "prompt": "每次试验只掷一次公平硬币，令 \\(B\\) 等概率取 \\(\\pm1\\)，整条记录共用这个值。令 \\(X[n]=1+(-1)^nB\\)。这个过程是否广义平稳？相邻两拍是否正交、是否不相关？",
            "solution": "从第 \\(0\\) 拍起，两条记录分别是 \\((2,0,2,0,\\ldots)\\) 和 \\((0,2,0,2,\\ldots)\\)。每拍均值为 \\(1\\)。展开乘积，含一次 \\(B\\) 的项期望为零，而 \\(B^2=1\\)，所以\\[R_X[n,m]=1+(-1)^{n-m}.\\]二阶矩有限，相关只依赖时差，故为 WSS。零延迟均方为 \\(2\\)，减去均值平方得到方差 \\(2-1=1\\)。相邻两拍的乘积总为零，满足**正交**（orthogonality）条件 \\(E[UV^*]=0\\)，这里 \\(U=X[n]\\)，\\(V=X[n-1]\\)。判断不相关则要先减去各自均值。两拍偏差总是互为相反数，故\\[E[(U-1)(V-1)]=-1.\\]可见原始样本正交，波动却完全负相关。一般地，同一 WSS 过程的两拍若均值为 \\(\\mu\\)，不相关要求 \\(E[UV^*]=|\\mu|^2\\)。当 \\(\\mu=0\\) 时，这就与正交条件一致。"
          }
          ],
          "example": "各拍独立、等概率取 \\(\\pm3\\)。找出自相关函数，并判断是否 WSS。",
          "mistake": "平稳并不代表每条波形不变；中心化后仍可能有非零延迟的自协方差。零延迟自相关是均方而非恒等于方差，详见 01.03。",
          "diagram": ""
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "stat-signal-power-spectrum",
      "chapterTitle": "功率谱与随机信号的频域模型",
      "lessons": [
        {
          "id": "power-spectrum",
          "title": "功率谱与白噪声",
          "english": "Power spectral density",
          "subject": "signal",
          "number": "02.01",
          "definition": "**功率谱密度**（Power spectral density, PSD）描述广义平稳随机信号的平均均方值如何沿频率分布。对于离散时间信号，归一化角频率 \\(\\Omega\\) 的范围取一个周期 \\([-\\pi,\\pi]\\)。当 WSS 信号的均方值大于零时，长度为 \\(N\\) 的记录的期望能量随 \\(N\\) 线性增长，功率谱关注单位记录长度的平均能量在各频率的分配，而非有限能量信号的傅里叶幅度。",
          "formula": "\\[S_X(\\Omega)=\\sum_k R_X[k]e^{-j\\Omega k}\\]\\[R_X[0]=\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}S_X(\\Omega)\\,d\\Omega\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "先理解谱的面积",
              "body": "若采用普通密度表示，在某个频段上的归一化积分给出该频段的平均功率贡献；一个孤立频率点的密度高度不能直接当作该点的全部功率。整个周期的归一化面积等于零延迟自相关。02.03 将专门讨论非负性、零频及单位。"
            },
            {
              "number": "02.01.02",
              "title": "为什么还需要谱线",
              "body": "上式的普通 DTFT 求和可在自相关绝对可和时成立；更一般的 WSS 过程可能有谱线，需要谱测度描述。例：随机相位正弦 \\(X[n]=A\\cos(\\Omega_0n+\\Theta)\\)，\\(\\Theta\\) 在 \\([0,2\\pi)\\) 均匀分布，对固定 \\(A\\) 得 \\(R_X[k]=(A^2/2)\\cos(\\Omega_0k)\\)。若 \\(0<\\Omega_0<\\pi\\)，全部功率集中在 \\(\\pm\\Omega_0\\) 两条谱线上，各占 \\(A^2/4\\)。该自相关不绝对可和。02.02 将给出维纳–辛钦关系的推导。"
            },
            {
              "number": "02.01.03",
              "title": "白噪声作为频域参考",
              "body": "零均值白噪声每一拍方差相同且有限，不同拍不相关；它只有零延迟自相关非零，因此普通功率谱平坦。白色描述二阶统计，而高斯描述联合分布，二者并不等价。02.04 将用明确模型比较白色与有色噪声以及滤波效果。"
            }
          ],
          "examples": [
            {
              "prompt": "零均值单位方差白噪声经 \\(h[0]=1,h[1]=-1\\) 的两拍差分。计算输出 PSD、零频谱值和平均功率。",
              "solution": "\\(Y[n]=W[n]-W[n-1]\\)。展开乘积可得 \\(R_Y[0]=2\\)，\\(R_Y[\\pm1]=-1\\)，其他延迟为 0。因此 \\(S_Y(\\Omega)=2-2\\cos\\Omega\\)，\\(S_Y(0)=0\\)。完整周期归一化积分为 2，与 \\(R_Y[0]\\) 一致。"
            },
          {
            "prompt": "某零均值实值 WSS 序列的双边谱在 \\(|\\Omega|<\\pi/2\\) 内恒为 \\(4\\)，在本周期其余部分为零，无谱线。它与方差为 \\(2\\) 的零均值白噪声功率相同吗？只看通带能否判白？",
            "solution": "通带占半个周期，归一化面积为 \\(4\\pi/(2\\pi)=2\\)，与白噪声的均方相同。要区分它们，试着从谱中取回一拍延迟的相关。已知可积的谱密度且无谱线，就能用下一节的逆变换，无须先假设自相关绝对可和。因谱为实偶函数，正弦项积分为零，余下\\[R_X[1]=\\frac4\\pi\\int_0^{\\pi/2}\\cos\\Omega\\,d\\Omega\\]\\[=\\frac4\\pi\\approx1.273.\\]白噪声的谱在整个周期恒为 \\(2\\)，余弦的正负面积恰好抵消，故一拍延迟的相关为零。这里高频一半被去掉，抵消不再成立。即使带内完全平坦，这个序列也不是白噪声。"
          }
          ],
          "example": "零均值单位方差白噪声经 \\(h[0]=1,h[1]=-1\\) 的两拍差分。计算输出 PSD、零频谱值和平均功率。",
          "mistake": "零频谱值等于 0 并不意味着信号没有功率，差分例说明功率仍可分布在其他频率。不要把一般谱线当作普通有限密度值。",
          "diagram": ""
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "circuit-theory-energy-transients",
      "chapterTitle": "储能元件与一阶暂态",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解储能元件与一阶暂态。",
      "lessons": [
        {
          "id": "energy-storage",
          "title": "电容、电感与储能",
          "english": "Capacitor and inductor",
          "number": "03.01",
          "definition": "**电容**（Capacitor）以电场存储能量，**电感**（Inductor）以磁场存储能量。两者的瞬时功率取决于电压和电流；与电阻不同，能量可以先存储再释放。采用被动符号约定：电流流入电压参考正端。",
          "formula": "\\[i_C=C\\frac{dv_C}{dt},\\qquad v_L=L\\frac{di_L}{dt}\\]\\[E_C=\\tfrac12 Cv_C^2,\\qquad E_L=\\tfrac12 Li_L^2\\]",
          "sections": [
            {
              "number": "03.01.01",
              "title": "储能关系与连续性",
              "body": "由 \\(p=vi\\) 积分得到 \\(E_C=\\int_0^{v_C} Cv\\,dv\\)，同理 \\(E_L=\\int_0^{i_L} Li\\,di\\)。有限电流下电容电压无法在瞬间跳变，有限电压下电感电流也无法跳变；理想冲激输入可能造成跃迁。切换分析先读出初始储能状态。"
            },
            {
              "number": "03.01.02",
              "title": "恒流、恒压与一阶变化",
              "body": "恒流充电满足 \\(v_C(t)=v_C(0)+It/C\\)，恒压作用于电感满足 \\(i_L(t)=i_L(0)+Vt/L\\)。串联电阻电容接恒压阶跃且初始电压为零时，\\(v_C(t)=V_s(1-e^{-t/(RC)})\\)，而 \\(RC\\) 是时间常数（Time constant）。图中归一化曲线在一个时间常数处达到最终电压的约 63.2%。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(2\\,\\mu\\mathrm F\\) 电容起始为零，恒流 \\(1\\,\\mathrm{mA}\\) 充电 \\(4\\,\\mathrm{ms}\\)。求电压与储能。",
              "solution": "\\(v=It/C=2\\,\\mathrm V\\)，\\(E=\\tfrac12Cv^2=4\\,\\mu\\mathrm J\\)。"
            }
          ],
          "example": "\\(2\\,\\mu\\mathrm F\\) 电容起始为零，恒流 \\(1\\,\\mathrm{mA}\\) 充电 \\(4\\,\\mathrm{ms}\\)。求电压与储能。",
          "mistake": "电容电压连续不是电容电流连续；电感电流连续不是电感电压连续。稳态直流等效开路/短路仅在理想元件且暂态结束后成立。",
          "diagram": "legacy-e-energy-storage"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "circuit-theory-ac-power",
      "chapterTitle": "正弦稳态与交流功率",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解正弦稳态与交流功率。",
      "lessons": [
        {
          "id": "impedance",
          "title": "电阻、电抗与复阻抗",
          "english": "Impedance in sinusoidal steady state",
          "number": "05.01",
          "definition": "**复阻抗**（Complex impedance）是在同一角频率的正弦稳态下，电压相量与电流相量之比。实部描述电阻性，虚部称为 **电抗**（Reactance）；复数同时保留幅度与相位。",
          "formula": "\\[Z_R=R,\\quad Z_L=j\\omega L,\\quad Z_C=\\frac{1}{j\\omega C}\\]\\[\\underline V=Z\\underline I,\\quad Z=R+jX\\]",
          "sections": [
            {
              "number": "05.01.01",
              "title": "相量的参考约定",
              "body": "取 \\(e^{j\\omega t}\\) 约定，实际正弦信号是复指数表达式的实部。微分对应乘 \\(j\\omega\\)；因此电感电压超前电流四分之一周期，电容电压滞后四分之一周期。\\(\\omega=2\\pi f\\)，单位为弧度每秒。相量幅值可选峰值或有效值，但全题必须一致。"
            },
            {
              "number": "05.01.02",
              "title": "串并联复数计算",
              "body": "串联阻抗相加，并联用导纳相加。对于串联电阻电感，\\(Z=R+j\\omega L\\)，\\(|Z|=\\sqrt{R^2+(\\omega L)^2}\\)。角度应使用正确象限；当电阻与电抗分别为 4 和 3 欧姆时，阻抗向量在第一象限。"
            }
          ],
          "examples": [
            {
              "prompt": "串联 \\(R=4\\,\\Omega\\)、\\(X_L=3\\,\\Omega\\)，电流有效值 \\(2\\,\\mathrm A\\)。求端电压有效值及相位差。",
              "solution": "\\(Z=4+3j\\,\\Omega\\)，\\(|Z|=5\\,\\Omega\\)，\\(|\\underline V|=10\\,\\mathrm V\\)，电压超前电流 \\(\\arctan(3/4)\\approx36.87^\\circ\\)。"
            }
          ],
          "example": "串联 \\(R=4\\,\\Omega\\)、\\(X_L=3\\,\\Omega\\)，电流有效值 \\(2\\,\\mathrm A\\)。求端电压有效值及相位差。",
          "mistake": "相量模型要求线性元件与同频正弦稳态；不能用它直接描述开关瞬间或非线性谐波。",
          "diagram": "legacy-e-impedance"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "analog-electronics-opamp-feedback",
      "chapterTitle": "运算放大器与闭环电路",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解运算放大器与闭环电路。",
      "lessons": [
        {
          "id": "feedback",
          "title": "运算放大器与负反馈",
          "english": "Operational amplifier feedback",
          "number": "04.01",
          "definition": "**运算放大器**（Operational amplifier）是高开环差分电压增益放大器。**负反馈**（Negative feedback）把输出的一部分返回反相端，使差分输入趋小。理想模型中的虚短与虚断仅在稳定线性闭环、未饱和、输入电流可忽略时成立。",
          "formula": "\\[V_o=A(V_+-V_-)\\]\\[\\text{non-inverting: }\\;V_o=(1+R_f/R_g)V_i\\]\\[\\text{inverting: }\\;V_o=-\\frac{R_f}{R_{in}}V_i\\]",
          "sections": [
            {
              "number": "04.01.01",
              "title": "从开环到闭环",
              "body": "非反相放大器中反馈分压为 \\(V_-=\\beta V_o\\)，\\(\\beta=R_g/(R_g+R_f)\\)。代入开环关系，\\(V_o/V_i=A/(1+A\\beta)\\)。当 \\(|A\\beta|\\gg1\\) 且反馈稳定时，增益接近 \\(1/\\beta\\)。虚短是电压接近，不表示两端导线相连。"
            },
            {
              "number": "04.01.02",
              "title": "反相结点与使用边界",
              "body": "反相结构把正输入接参考零电位。由结点电流守恒且输入电流近零，\\(V_i/R_{in}+V_o/R_f=0\\)。真实器件的输出摆幅、输入共模范围、转换速率、带宽和反馈相位都会限制这一模型；负反馈不是稳定性的充分保证。"
            }
          ],
          "examples": [
            {
              "prompt": "非反相结构 \\(R_g=2\\,\\mathrm{k}\\Omega\\)、\\(R_f=8\\,\\mathrm{k}\\Omega\\)，输入 \\(0.2\\,\\mathrm V\\)，求理想输出。",
              "solution": "\\(A_{cl}=1+8/2=5\\)，故 \\(V_o=1\\,\\mathrm V\\)。前提是输出与输入共模在器件允许范围内。"
            }
          ],
          "example": "非反相结构 \\(R_g=2\\,\\mathrm{k}\\Omega\\)、\\(R_f=8\\,\\mathrm{k}\\Omega\\)，输入 \\(0.2\\,\\mathrm V\\)，求理想输出。",
          "mistake": "虚短并非物理短路，虚断并非任意频率下输入零电流；饱和时不能强行令两输入电压相等。",
          "diagram": "legacy-e-feedback"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-representation",
      "chapterTitle": "数字抽象与数值表示",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解数字抽象与数值表示。",
      "lessons": [
        {
          "id": "binary",
          "title": "二进制与补码",
          "english": "Binary and two's complement",
          "number": "01.01",
          "definition": "**无符号二进制**（Unsigned binary）把每位当作非负权值。**二进制补码**（Two’s complement）采用负最高位权值；同一固定位宽的加法器可处理无符号和补码运算，结果均按模 \\(2^N\\) 截断，但溢出解释不同。",
          "formula": "\\[U=\\sum_{k=0}^{N-1}b_k2^k\\]\\[S=-b_{N-1}2^{N-1}+\\sum_{k=0}^{N-2}b_k2^k\\]\\[-2^{N-1}\\le S\\le2^{N-1}-1\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "位权与编码范围",
              "body": "对于 \\(N\\) 位，所有 \\(2^N\\) 个模式在无符号解释中覆盖 \\(0\\) 到 \\(2^N-1\\)，补码解释覆盖公式中的范围。最高位为 1 时，补码值等于无符号值减 \\(2^N\\)。负数取反再加 1 可求相反数，但最小负数没有可表示的正相反数。"
            },
            {
              "number": "01.01.02",
              "title": "进位与溢出的区别",
              "body": "固定位宽加法丢弃最高位外的进位。减法也可用同一加法器实现：\\(x-y\\equiv x+(\\operatorname{NOT}(y)+1)\\pmod{2^N}\\)，取反限定于该位宽。无符号进位表示和超过无符号范围；补码溢出则发生于两个同号输入得到异号结果。比如四位 \\(0111+0001=1000\\)，没有最高位外进位，但补码从 7 到 −8，发生溢出。"
            }
          ],
          "examples": [
            {
              "prompt": "将八位模式 \\(11111101_2\\) 分别按无符号和补码解释。",
              "solution": "无符号 \\(253\\)，最高位为 1，补码值 \\(253-256=-3\\)。"
            }
          ],
          "example": "将八位模式 \\(11111101_2\\) 分别按无符号和补码解释。",
          "mistake": "不能看到最高位 1 就认定数值为负；解释由数据类型决定。进位与补码溢出不是同一概念。",
          "diagram": "legacy-e-binary"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-boolean",
      "chapterTitle": "布尔代数与门级化简",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解布尔代数与门级化简。",
      "lessons": [
        {
          "id": "boolean",
          "title": "布尔代数与逻辑门",
          "english": "Boolean algebra",
          "number": "02.01",
          "definition": "**布尔代数**（Boolean algebra）在集合 \\(\\{0,1\\}\\) 上定义逻辑运算。与、或、非分别对应 AND、OR、NOT。异或（XOR）恰在两输入不同的时候为真。",
          "formula": "\\[\\neg(A\\land B)=\\neg A\\lor\\neg B\\]\\[\\neg(A\\lor B)=\\neg A\\land\\neg B\\]\\[A\\oplus B=(A\\land\\neg B)\\lor(\\neg A\\land B)\\]",
          "sections": [
            {
              "number": "02.01.01",
              "title": "真值与代数恒等式",
              "body": "逻辑与要求所有输入为真，逻辑或要求至少一个为真。布尔表达式遵循幂等律 \\(A\\lor A=A\\) 与互补律 \\(A\\land\\neg A=0\\)。这些恒等式可通过枚举真值表验证。"
            },
            {
              "number": "02.01.02",
              "title": "德摩根律与电路等价",
              "body": "德摩根律（De Morgan’s laws）把反相与转成或、反相或转成与，便于门级实现。NAND 和 NOR 均可单独实现任意布尔函数；此结论关于逻辑功能，而非门数或时序必然相同。"
            }
          ],
          "examples": [
            {
              "prompt": "当 \\(A=1,B=0\\) 时，求 AND、OR、XOR 和 NAND 输出。",
              "solution": "依定义分别为 \\(0,1,1,1\\)。"
            }
          ],
          "example": "当 \\(A=1,B=0\\) 时，求 AND、OR、XOR 和 NAND 输出。",
          "mistake": "布尔加号通常表示逻辑或，不等同整数加法；XOR 也不是 OR。",
          "diagram": "legacy-e-boolean"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-combinational",
      "chapterTitle": "组合逻辑功能块",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解组合逻辑功能块。",
      "lessons": [
        {
          "id": "combination",
          "title": "组合逻辑与真值表",
          "english": "Combinational logic",
          "number": "03.01",
          "definition": "**组合逻辑**（Combinational logic）在输入稳定且传播结束后，输出由当前输入唯一决定，不保留内部逻辑状态。设计从功能规范或真值表到逻辑表达式，再选择实现。",
          "formula": "\\[Y=(\\neg S\\land A)\\lor(S\\land B)\\]",
          "sections": [
            {
              "number": "03.01.01",
              "title": "由选择规则得到表达式",
              "body": "二选一多路选择器（Multiplexer, MUX）由选择位 \\(S\\) 决定输出。当 \\(S=0\\)，第一项等于 \\(A\\)，第二项为零；当 \\(S=1\\)，第二项等于 \\(B\\)。因此表达式覆盖全部输入组合。"
            },
            {
              "number": "03.01.02",
              "title": "功能和传播延迟",
              "body": "同一真值表可由不同门级拓扑实现，但面积与传播延迟不必相同。若不同路径到达时间不一致，逻辑输出可能短暂出现毛刺（Glitch）；不能把稳态布尔函数直接当作零延迟电路。"
            }
          ],
          "examples": [
            {
              "prompt": "选择器的两路数据为 \\(A=1\\)、\\(B=0\\)，求 \\(S=0\\) 和 \\(S=1\\) 的稳定输出。",
              "solution": "代入选择式得到 \\(1\\) 和 \\(0\\)。改变选择位后需等待传播结束。"
            }
          ],
          "example": "选择器的两路数据为 \\(A=1\\)、\\(B=0\\)，求 \\(S=0\\) 和 \\(S=1\\) 的稳定输出。",
          "mistake": "组合逻辑没有状态记忆，但不是无延迟；采样毛刺时需要时序分析。",
          "diagram": "legacy-e-combination"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-sequential",
      "chapterTitle": "时序逻辑、计数与控制状态机",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解时序逻辑、计数与控制状态机。",
      "lessons": [
        {
          "id": "fsm",
          "title": "有限状态机",
          "english": "Finite-state machine",
          "number": "04.03",
          "definition": "**有限状态机**（Finite-state machine）以有限个状态描述具有记忆的系统。同步 FSM 的下一状态由当前状态和输入计算，并在时钟边沿更新。",
          "formula": "\\[s[n+1]=F(s[n],u[n])\\]\\[\\text{Moore: } y[n]=G(s[n])\\]\\[\\text{Mealy: } y[n]=G(s[n],u[n])\\]",
          "sections": [
            {
              "number": "04.03.01",
              "title": "状态与转移",
              "body": "状态（State）保留过去输入中对未来行为有用的信息。按键控制灯可用状态关和开，输入为已经同步且去抖的一次有效脉冲。无脉冲则保持，有脉冲则翻转：\\(s[n+1]=s[n]\\oplus u[n]\\)。"
            },
            {
              "number": "04.03.02",
              "title": "Moore、Mealy 与物理实现",
              "body": "Moore 型仅依据状态输出，Mealy 型还读取当前输入。Mealy 输出可能在状态寄存器未更新时随输入变化。状态图必须覆盖每个有效状态的输入组合，并定义初始状态；实际机械按键需要去抖，异步信号还要同步，不能直接当成理想脉冲。"
            }
          ],
          "examples": [
            {
              "prompt": "灯初始关闭，依次输入脉冲序列 \\(1,0,1,1\\)，求每次更新后的灯状态。",
              "solution": "逐次异或：\\(0\\to1\\to1\\to0\\to1\\)。状态序列为开、开、关、开。"
            }
          ],
          "example": "灯初始关闭，依次输入脉冲序列 \\(1,0,1,1\\)，求每次更新后的灯状态。",
          "mistake": "状态不等于计数时钟；输入未改变时状态也可能由状态机规则发生转移。同步器不能保证消除所有亚稳态风险。",
          "diagram": "legacy-e-fsm"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "digital-electronics-synchronous-timing",
      "chapterTitle": "同步时序与时钟域",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解同步时序与时钟域。",
      "lessons": [
        {
          "id": "timing",
          "title": "建立时间与保持时间",
          "english": "Setup time and hold time",
          "number": "05.01",
          "definition": "**建立时间**（Setup time）要求触发器数据在采样边沿之前保持稳定的最短时长；**保持时间**（Hold time）要求边沿之后继续稳定的最短时长。同步时序检查必须分别考虑最长和最短数据路径。",
          "formula": "\\[T_{clk}\\ge t_{CQ,max}+t_{logic,max}+t_{setup}\\]\\[t_{CQ,min}+t_{logic,min}\\ge t_{hold}\\]",
          "sections": [
            {
              "number": "05.01.01",
              "title": "从发射边沿到捕获边沿",
              "body": "无时钟偏斜、不确定度忽略的同一周期路径模型中，前一寄存器在发射边沿后经过时钟到输出延迟，组合逻辑继续传播；下一寄存器必须在下一个边沿前满足建立时间。最大路径决定最低周期。"
            },
            {
              "number": "05.01.02",
              "title": "最早到达与保持条件",
              "body": "保持检查针对同一采样边沿后新数据最早何时到达。如果最小路径过短，新数据可能破坏捕获，因此必须单独检查。真实设计还涉及偏斜（Clock skew）、抖动、过程电压温度与时序不确定度；本节仅给无偏斜简化条件。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(t_{CQ,max}=1\\,\\mathrm{ns}\\)、\\(t_{logic,max}=6\\,\\mathrm{ns}\\)、\\(t_{setup}=1\\,\\mathrm{ns}\\)，求理想时钟上限。",
              "solution": "\\(T_{min}=1+6+1=8\\,\\mathrm{ns}\\)，\\(f_{max}=1/T_{min}=125\\,\\mathrm{MHz}\\)。保持条件仍需另查最短路径。"
            }
          ],
          "example": "\\(t_{CQ,max}=1\\,\\mathrm{ns}\\)、\\(t_{logic,max}=6\\,\\mathrm{ns}\\)、\\(t_{setup}=1\\,\\mathrm{ns}\\)，求理想时钟上限。",
          "mistake": "降低频率能放宽建立时间预算，但同边沿的保持检查通常不随周期放宽；不能用最大延迟检查保持。",
          "diagram": "legacy-e-timing"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "microelectronics-device-models",
      "chapterTitle": "半导体器件及电路模型",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解半导体器件及电路模型。",
      "lessons": [
        {
          "id": "diode",
          "title": "二极管的伏安特性",
          "english": "Diode current and voltage",
          "number": "01.01",
          "definition": "**二极管**（Diode）具有方向相关伏安关系。理想 PN 结在正偏下电流随电压快速增加；反偏下存在有限反向漏电，进入击穿区时简单指数模型不再适用。",
          "formula": "\\[I=I_S\\left(e^{V/(nV_T)}-1\\right)\\]\\[V_T=kT/q\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "指数模型的物理参数",
              "body": "\\(I_S\\) 为反向饱和电流，\\(n\\) 为理想因子，\\(V_T\\) 为热电压。室温约 \\(300\\,\\mathrm K\\) 时，\\(V_T\\approx25.85\\,\\mathrm{mV}\\)。在中等正偏、温度已知且串联电阻影响较小时，指数关系能描述导通；反向击穿和大电流条件需更完整模型。"
            },
            {
              "number": "01.01.02",
              "title": "负载线与简化计算",
              "body": "电源串联电阻与二极管时有 \\(I=(V_s-V_D)/R\\)，其与器件伏安曲线的交点就是工作点。工程估算也常用恒压降模型（比如某个硅二极管工作点取 0.7 V）或理想开关模型，不应把该近似误作固定开启阈值。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(5\\,\\mathrm V\\) 电源串 \\(1\\,\\mathrm{k}\\Omega\\) 电阻与正向硅二极管，恒压降近似为 \\(0.7\\,\\mathrm V\\)。求电流。",
              "solution": "\\(I=(5-0.7)/1000=4.3\\,\\mathrm{mA}\\)。实际电流需由真实伏安关系与负载线交点确定。"
            }
          ],
          "example": "\\(5\\,\\mathrm V\\) 电源串 \\(1\\,\\mathrm{k}\\Omega\\) 电阻与正向硅二极管，恒压降近似为 \\(0.7\\,\\mathrm V\\)。求电流。",
          "mistake": "0.7 V 不是所有二极管的固定开启电压；温度、电流、材料和串联电阻改变真实特性。",
          "diagram": "legacy-e-diode"
        },
        {
          "id": "mosfet",
          "title": "MOSFET 的工作区",
          "english": "MOSFET operating regions",
          "number": "01.03",
          "definition": "**金属氧化物半导体场效应晶体管**（Metal-oxide-semiconductor field-effect transistor, MOSFET）通过栅源电压形成并控制沟道。以下用长沟道增强型 NMOS、源与体相接、\\(V_{DS}\\ge0\\) 的理想平方律近似。",
          "formula": "\\[V_{OV}=V_{GS}-V_T\\]\\[I_D=\\beta(V_{OV}V_{DS}-V_{DS}^2/2)\\]\\[(0\\le V_{DS}<V_{OV})\\]\\[I_D=\\tfrac12\\beta V_{OV}^2\\quad(V_{DS}\\ge V_{OV}>0)\\]",
          "sections": [
            {
              "number": "01.03.01",
              "title": "截止、线性与饱和",
              "body": "理想模型中 \\(V_{GS}\\le V_T\\) 截止。当过驱动为正且漏源电压较小时，沟道沿长度保持反型，工作于线性区（Triode region）。当漏端附近沟道夹断，进入饱和区（Saturation region）。\\(\\beta=\\mu_n C_{ox}W/L\\)，忽略沟道长度调制。"
            },
            {
              "number": "01.03.02",
              "title": "模拟增益与开关导通",
              "body": "模拟放大常利用饱和区电流受栅压控制的性质；功率开关充分导通时通常希望工作在线性区的低电阻状态。真实器件还存在亚阈值电流、体效应、速度饱和及沟道长度调制，不能把长沟道模型当作全部工作条件。"
            }
          ],
          "examples": [
            {
              "prompt": "\\(V_T=0.8\\,\\mathrm V\\)、\\(V_{GS}=1.8\\,\\mathrm V\\)。分别判断 \\(V_{DS}=0.4\\,\\mathrm V\\) 和 \\(1.4\\,\\mathrm V\\) 的工作区。",
              "solution": "\\(V_{OV}=1\\,\\mathrm V\\)。0.4 V 小于过驱动值，属于线性区；1.4 V 大于过驱动值，属于饱和区。"
            }
          ],
          "example": "\\(V_T=0.8\\,\\mathrm V\\)、\\(V_{GS}=1.8\\,\\mathrm V\\)。分别判断 \\(V_{DS}=0.4\\,\\mathrm V\\) 和 \\(1.4\\,\\mathrm V\\) 的工作区。",
          "mistake": "线性区是器件工作区名称，不代表电流对任意电压都严格线性；数字开关导通不等于模拟饱和。",
          "diagram": "legacy-e-mosfet"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "mixed-signal-sampling-quantization",
      "chapterTitle": "采样与量化基础",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解采样与量化基础。",
      "lessons": [
        {
          "id": "adc",
          "title": "ADC、分辨率与量化",
          "english": "Analog-to-digital conversion",
          "number": "01.01",
          "definition": "**模数转换器**（Analog-to-digital converter, ADC）把模拟输入采样、量化并编码成离散数字码。量化（Quantization）把有限范围中的输入归并到有限个重建电平。",
          "formula": "\\[M=2^N,\\qquad \\Delta=\\frac{V_{range}}{M}\\]\\[|e_q|\\le\\Delta/2\\]",
          "sections": [
            {
              "number": "01.01.01",
              "title": "分辨率、编码与输入范围",
              "body": "均匀量化器用 \\(N\\) 位给出 \\(2^N\\) 个码。这里满量程跨度为 \\(V_{range}\\)，采用宽度 \\(\\Delta\\) 的等宽量化区间、区间中心为重建电平。不同器件可能规定不同的端点码或重建约定，必须以传输特性和数据手册为准。"
            },
            {
              "number": "01.01.02",
              "title": "量化误差与实际精度",
              "body": "在最近电平舍入且无过载时，输入与重建值之差的幅度不超过半个量化步长。量化误差并非始终独立或均匀随机；输入信号、采样与编码会影响误差。分辨率不同于准确度，偏置、增益误差、非线性与噪声会降低实际性能。"
            }
          ],
          "examples": [
            {
              "prompt": "满量程跨度 \\(3.2\\,\\mathrm V\\)，10 位理想均匀量化器。求量化步长和最大无过载舍入误差。",
              "solution": "\\(\\Delta=3.2/1024=0.003125\\,\\mathrm V=3.125\\,\\mathrm{mV}\\)。误差幅度最大为 \\(1.5625\\,\\mathrm{mV}\\)。"
            }
          ],
          "example": "满量程跨度 \\(3.2\\,\\mathrm V\\)，10 位理想均匀量化器。求量化步长和最大无过载舍入误差。",
          "mistake": "ADC 码不是无限精确电压读数；接近量程端点或过载时应检查该器件的编码和饱和行为。",
          "diagram": "legacy-e-adc"
        }
      ]
    },
    {
      "schemaVersion": 1,
      "chapterId": "power-electronics-dc-dc",
      "chapterTitle": "非隔离 DC/DC 变换",
      "intro": "本章从基本模型和适用条件出发，用图示与算例理解非隔离 DC/DC 变换。",
      "lessons": [
        {
          "id": "buck",
          "title": "降压转换器与占空比",
          "english": "Ideal buck converter",
          "number": "03.01",
          "definition": "**降压转换器**（Buck converter）通过周期性开关改变电感两端电压，电感和电容储能使电流和输出电压平滑。在理想开关、连续导通模式、周期稳态的低纹波平均模型下，平均输出低于输入。",
          "formula": "\\[D=t_{on}/T,\\qquad 0<D<1\\]\\[D(V_{in}-V_o)+(1-D)(-V_o)=0\\]\\[V_o=DV_{in}\\]",
          "sections": [
            {
              "number": "03.01.01",
              "title": "两种开关状态",
              "body": "导通时电感电压近似为 \\(V_{in}-V_o\\)，电流上升；关断时续流支路维持电感电流，电感电压近似 \\(-V_o\\)，电流下降。周期稳态下电感电流期末回到期初，因此电感平均电压为零，称为伏秒平衡（Volt-second balance）。"
            },
            {
              "number": "03.01.02",
              "title": "纹波和适用边界",
              "body": "由电感关系，低纹波近似的峰峰电流变化量为 \\(\\Delta I_L=(V_{in}-V_o)DT/L\\)。电感、电容影响纹波与暂态，而不改变此理想平均关系。连续导通要求电感电流未降为零；断续导通与负载有关，器件压降和控制限制也会改变结果。"
            }
          ],
          "examples": [
            {
              "prompt": "理想连续导通降压电路输入 \\(12\\,\\mathrm V\\)，占空比 \\(1/3\\)。求平均输出。",
              "solution": "\\(V_o=DV_{in}=4\\,\\mathrm V\\)。导通时电感压差为 8 V，关断时为 −4 V，按 1:2 时间比例平均为零。"
            }
          ],
          "example": "理想连续导通降压电路输入 \\(12\\,\\mathrm V\\)，占空比 \\(1/3\\)。求平均输出。",
          "mistake": "不能对断续导通、有损或未达到周期稳态的电路直接套用理想占空比关系。",
          "diagram": "legacy-e-buck"
        }
      ]
    }
  ],
  "diagrams": {
    "math-derivative": {
      "caption": "抛物线局部切线：工作点的斜率由导数给出；示意。",
      "body": "<path class=\"axis\" d=\"M25 150H305M35 162V15\"/><path class=\"plot\" d=\"M35 150Q149.5 150 264 18.8975\"/><path class=\"accent\" d=\"M107 150.3675L264 36.535\"/><circle class=\"node\" cx=\"180\" cy=\"97.4375\" r=\"4\"/><text x=\"185\" y=\"92\">工作点</text><text x=\"244\" y=\"67\">切线</text><text x=\"286\" y=\"166\">x</text>"
    },
    "math-matrix": {
      "caption": "矩阵的每行与输入列向量做内积，得到一个输出分量。",
      "body": "<rect class=\"box\" x=\"30\" y=\"41\" width=\"92\" height=\"100\"/><path class=\"plot\" d=\"M37 67H114\"/><path class=\"accent\" d=\"M37 113H114\"/><text x=\"55\" y=\"61\">2　1</text><text x=\"55\" y=\"107\">1　3</text><rect class=\"box\" x=\"147\" y=\"41\" width=\"38\" height=\"100\"/><text x=\"158\" y=\"66\">1</text><text x=\"158\" y=\"114\">2</text><text x=\"133\" y=\"93\">×</text><text x=\"200\" y=\"93\">=</text><rect class=\"box\" x=\"232\" y=\"41\" width=\"45\" height=\"100\"/><text x=\"247\" y=\"66\">4</text><text x=\"247\" y=\"114\">7</text>"
    },
    "math-eigen": {
      "caption": "单位圆经过 A=diag(4,1) 的变换；坐标轴保持方向，横向半轴变为 4。等比例。",
      "body": "<path class=\"axis\" d=\"M16 87H314M165 10V164\"/><ellipse cx=\"165\" cy=\"87\" rx=\"120\" ry=\"30\" fill=\"#dbeafe\" stroke=\"#3266ac\"/><circle cx=\"165\" cy=\"87\" r=\"30\" fill=\"none\" stroke=\"#168565\" stroke-dasharray=\"4 3\"/><path class=\"accent\" d=\"M165 87H195M165 87V57\"/><path class=\"plot\" d=\"M165 87H285\"/><text x=\"286\" y=\"76\">4</text><text x=\"169\" y=\"48\">1</text><text x=\"197\" y=\"102\">1</text>"
    },
    "math-distribution": {
      "caption": "均匀分布 U(0,4)：区间 (1,3) 阴影面积为 1/2。",
      "body": "<path class=\"axis\" d=\"M30 140H306M44 155V15\"/><rect x=\"106\" y=\"50\" width=\"124\" height=\"90\" fill=\"#90cbb6\"/><path class=\"plot\" d=\"M44 140V50H292V140\"/><path class=\"guide\" d=\"M44 50H292\"/><text x=\"10\" y=\"55\">1/4</text><text x=\"43\" y=\"157\">0</text><text x=\"105\" y=\"157\">1</text><text x=\"229\" y=\"157\">3</text><text x=\"289\" y=\"157\">4</text><text x=\"142\" y=\"100\">P=1/2</text>"
    },
    "math-variance": {
      "caption": "等概率取值 2 与 6，均值为 4；两者距均值都为 2。",
      "body": "<path class=\"axis\" d=\"M28 103H301\"/><path class=\"accent\" d=\"M91 90V118M241 90V118\"/><path class=\"guide\" d=\"M166 64V124\"/><circle class=\"node\" cx=\"91\" cy=\"103\" r=\"6\"/><circle class=\"node\" cx=\"241\" cy=\"103\" r=\"6\"/><text x=\"88\" y=\"142\">2</text><text x=\"162\" y=\"142\">4</text><text x=\"237\" y=\"142\">6</text><text x=\"151\" y=\"61\">均值</text><path class=\"plot\" d=\"M91 78H166M166 78H241\"/><text x=\"124\" y=\"70\">2</text><text x=\"199\" y=\"70\">2</text>"
    },
    "math-covariance": {
      "caption": "确定的反向线性关系 Y=-2X+5：四个示意点均在同一直线上。",
      "body": "<path class=\"axis\" d=\"M30 151H308M45 163V12\"/><path class=\"plot\" d=\"M67 28L245 145\"/><circle class=\"node\" cx=\"67\" cy=\"28\" r=\"5\"/><circle class=\"node\" cx=\"126.3\" cy=\"67\" r=\"5\"/><circle class=\"node\" cx=\"185.7\" cy=\"106\" r=\"5\"/><circle class=\"node\" cx=\"245\" cy=\"145\" r=\"5\"/><text x=\"58\" y=\"17\">Y</text><text x=\"288\" y=\"167\">X</text><text x=\"155\" y=\"47\">ρ=-1</text>"
    },
    "math-gaussian": {
      "caption": "二维等方高斯的等密度线为同心圆，两个正交轴的二阶结构相同。",
      "body": "<path class=\"axis\" d=\"M30 88H305M165 10V163\"/><circle cx=\"165\" cy=\"88\" r=\"23\" fill=\"none\" stroke=\"#2365ba\"/><circle cx=\"165\" cy=\"88\" r=\"45\" fill=\"none\" stroke=\"#2365ba\"/><circle cx=\"165\" cy=\"88\" r=\"67\" fill=\"none\" stroke=\"#2365ba\"/><circle class=\"node\" cx=\"165\" cy=\"88\" r=\"3\"/><text x=\"276\" y=\"104\">Y₁</text><text x=\"173\" y=\"17\">Y₂</text>"
    },
    "math-sample": {
      "caption": "单次测量标准差 8 mV；独立平均 16 次为 2 mV、64 次为 1 mV。条高等比例。",
      "body": "<path class=\"axis\" d=\"M30 143H300M38 155V15\"/><rect x=\"60\" y=\"31\" width=\"53\" height=\"112\" fill=\"#7199cf\"/><rect x=\"140\" y=\"115\" width=\"53\" height=\"28\" fill=\"#7199cf\"/><rect x=\"220\" y=\"129\" width=\"53\" height=\"14\" fill=\"#7199cf\"/><text x=\"81\" y=\"26\">8</text><text x=\"162\" y=\"110\">2</text><text x=\"242\" y=\"124\">1</text><text x=\"82\" y=\"160\">1</text><text x=\"157\" y=\"160\">16</text><text x=\"237\" y=\"160\">64</text><text x=\"26\" y=\"20\">mV</text>"
    },
    "legacy-variables": {
      "caption": "赋值产生共享引用：a 与 b 都指向同一列表，原地修改可被两者观察。",
      "body": "<defs><marker id=\"legacy-variables-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"16\" y=\"25\" width=\"60\" height=\"32\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"46.0\" y=\"45.0\" text-anchor=\"middle\" font-size=\"12\">a</text><rect x=\"16\" y=\"108\" width=\"60\" height=\"32\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"46.0\" y=\"128.0\" text-anchor=\"middle\" font-size=\"12\">b</text><rect x=\"151\" y=\"57\" width=\"148\" height=\"55\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"225.0\" y=\"88.5\" text-anchor=\"middle\" font-size=\"12\">列表 [1,2]</text><path class=\"axis\" d=\"M76 41L151 73\" marker-end=\"url(#legacy-variables-arr)\"/><path class=\"axis\" d=\"M76 124L151 96\" marker-end=\"url(#legacy-variables-arr)\"/>"
    },
    "legacy-functions": {
      "caption": "调用者传递输入，函数局部计算，return 返回结果。",
      "body": "<defs><marker id=\"legacy-functions-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"8\" y=\"62\" width=\"70\" height=\"48\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"43.0\" y=\"90.0\" text-anchor=\"middle\" font-size=\"12\">3, 4</text><rect x=\"111\" y=\"62\" width=\"108\" height=\"48\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"90.0\" text-anchor=\"middle\" font-size=\"12\">area(w,h)</text><rect x=\"252\" y=\"62\" width=\"70\" height=\"48\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"287.0\" y=\"90.0\" text-anchor=\"middle\" font-size=\"12\">12</text><path class=\"axis\" d=\"M78 86L111 86\" marker-end=\"url(#legacy-functions-arr)\"/><path class=\"axis\" d=\"M219 86L252 86\" marker-end=\"url(#legacy-functions-arr)\"/>"
    },
    "legacy-recursion": {
      "caption": "栈帧逐个建立直至基本情况；结果沿调用栈向上返回。",
      "body": "<defs><marker id=\"legacy-recursion-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"70\" y=\"12\" width=\"145\" height=\"26\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"142.5\" y=\"29.0\" text-anchor=\"middle\" font-size=\"12\">fact(4)</text><rect x=\"92\" y=\"42\" width=\"145\" height=\"26\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"164.5\" y=\"59.0\" text-anchor=\"middle\" font-size=\"12\">fact(3)</text><rect x=\"114\" y=\"72\" width=\"145\" height=\"26\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"186.5\" y=\"89.0\" text-anchor=\"middle\" font-size=\"12\">fact(2)</text><rect x=\"136\" y=\"102\" width=\"145\" height=\"26\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"208.5\" y=\"119.0\" text-anchor=\"middle\" font-size=\"12\">fact(1)</text><rect x=\"158\" y=\"132\" width=\"145\" height=\"26\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"230.5\" y=\"149.0\" text-anchor=\"middle\" font-size=\"12\">fact(0)</text>"
    },
    "legacy-ipc": {
      "caption": "上：消息经过通信端点；下：共享区域需要同步与所有权规则。",
      "body": "<defs><marker id=\"legacy-ipc-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"6\" y=\"23\" width=\"80\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"46.0\" y=\"47.0\" text-anchor=\"middle\" font-size=\"12\">生产者</text><rect x=\"119\" y=\"23\" width=\"92\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"47.0\" text-anchor=\"middle\" font-size=\"12\">消息端点</text><rect x=\"244\" y=\"23\" width=\"80\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"284.0\" y=\"47.0\" text-anchor=\"middle\" font-size=\"12\">消费者</text><path class=\"axis\" d=\"M86 43L119 43\" marker-end=\"url(#legacy-ipc-arr)\"/><path class=\"axis\" d=\"M211 43L244 43\" marker-end=\"url(#legacy-ipc-arr)\"/><rect x=\"6\" y=\"107\" width=\"80\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"46.0\" y=\"131.0\" text-anchor=\"middle\" font-size=\"12\">生产者</text><rect x=\"119\" y=\"107\" width=\"92\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"131.0\" text-anchor=\"middle\" font-size=\"12\">共享区域</text><rect x=\"244\" y=\"107\" width=\"80\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"284.0\" y=\"131.0\" text-anchor=\"middle\" font-size=\"12\">消费者</text><path class=\"axis\" d=\"M86 127L119 127\" marker-end=\"url(#legacy-ipc-arr)\"/><path class=\"axis\" d=\"M244 127L211 127\" marker-end=\"url(#legacy-ipc-arr)\"/>"
    },
    "legacy-mutex": {
      "caption": "未锁住读改写的交错：A、B 都读取 0，最终覆盖为 1 而非 2。",
      "body": "<defs><marker id=\"legacy-mutex-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"9\" y=\"17\" width=\"100\" height=\"34\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"59.0\" y=\"38.0\" text-anchor=\"middle\" font-size=\"12\">A 读 0</text><rect x=\"221\" y=\"17\" width=\"100\" height=\"34\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"271.0\" y=\"38.0\" text-anchor=\"middle\" font-size=\"12\">B 读 0</text><rect x=\"9\" y=\"102\" width=\"100\" height=\"34\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"59.0\" y=\"123.0\" text-anchor=\"middle\" font-size=\"12\">A 写 1</text><rect x=\"221\" y=\"102\" width=\"100\" height=\"34\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"271.0\" y=\"123.0\" text-anchor=\"middle\" font-size=\"12\">B 写 1</text><path class=\"axis\" d=\"M59 51L59 102\" marker-end=\"url(#legacy-mutex-arr)\"/><path class=\"axis\" d=\"M271 51L271 102\" marker-end=\"url(#legacy-mutex-arr)\"/><rect x=\"128\" y=\"70\" width=\"74\" height=\"40\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"94.0\" text-anchor=\"middle\" font-size=\"12\">最终 1</text>"
    },
    "legacy-semaphore": {
      "caption": "三个许可被占用后，第四个任务等待；归还许可后等待者可竞争获取。",
      "body": "<defs><marker id=\"legacy-semaphore-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"12\" y=\"20\" width=\"80\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"52.0\" y=\"41.5\" text-anchor=\"middle\" font-size=\"12\">A 持有</text><rect x=\"125\" y=\"20\" width=\"80\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"41.5\" text-anchor=\"middle\" font-size=\"12\">B 持有</text><rect x=\"238\" y=\"20\" width=\"80\" height=\"35\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"278.0\" y=\"41.5\" text-anchor=\"middle\" font-size=\"12\">C 持有</text><rect x=\"125\" y=\"105\" width=\"80\" height=\"36\" rx=\"7\" fill=\"#fff3db\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\">D 等待</text><path class=\"axis\" d=\"M165 55L165 105\" marker-end=\"url(#legacy-semaphore-arr)\"/>"
    },
    "legacy-bus": {
      "caption": "典型 SPI 有独立方向线和片选；I²C 两根共享信号线带上拉（上拉电阻未绘出）。",
      "body": "<defs><marker id=\"legacy-bus-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"8\" y=\"10\" width=\"75\" height=\"60\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"45.5\" y=\"44.0\" text-anchor=\"middle\" font-size=\"12\">SPI 主机</text><rect x=\"247\" y=\"10\" width=\"75\" height=\"60\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"284.5\" y=\"44.0\" text-anchor=\"middle\" font-size=\"12\">外设</text><path class=\"axis\" d=\"M83 20H247\"/><text x=\"165\" y=\"18\" text-anchor=\"middle\" font-size=\"10\">SCLK</text><path class=\"axis\" d=\"M83 34H247\"/><text x=\"165\" y=\"32\" text-anchor=\"middle\" font-size=\"10\">CS</text><path class=\"axis\" d=\"M83 48H247\"/><text x=\"165\" y=\"46\" text-anchor=\"middle\" font-size=\"10\">MOSI</text><path class=\"axis\" d=\"M83 62H247\"/><text x=\"165\" y=\"60\" text-anchor=\"middle\" font-size=\"10\">MISO</text><rect x=\"8\" y=\"103\" width=\"75\" height=\"60\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"45.5\" y=\"137.0\" text-anchor=\"middle\" font-size=\"12\">I²C 控制</text><rect x=\"247\" y=\"103\" width=\"75\" height=\"60\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"284.5\" y=\"137.0\" text-anchor=\"middle\" font-size=\"12\">目标设备</text><path class=\"axis\" d=\"M83 119H247\"/><text x=\"165\" y=\"116\" text-anchor=\"middle\" font-size=\"11\">SCL</text><path class=\"axis\" d=\"M83 145H247\"/><text x=\"165\" y=\"142\" text-anchor=\"middle\" font-size=\"11\">SDA</text>"
    },
    "legacy-irq": {
      "caption": "实例：ADC→DMA→缓冲区；完成通知 CPU，CPU 按所有权消费。",
      "body": "<defs><marker id=\"legacy-irq-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><rect x=\"7\" y=\"23\" width=\"65\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"39.5\" y=\"49.5\" text-anchor=\"middle\" font-size=\"12\">ADC</text><rect x=\"133\" y=\"23\" width=\"65\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.5\" y=\"49.5\" text-anchor=\"middle\" font-size=\"12\">DMA</text><rect x=\"251\" y=\"23\" width=\"72\" height=\"45\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"287.0\" y=\"49.5\" text-anchor=\"middle\" font-size=\"12\">缓冲区</text><path class=\"axis\" d=\"M72 45L133 45\" marker-end=\"url(#legacy-irq-arr)\"/><path class=\"axis\" d=\"M198 45L251 45\" marker-end=\"url(#legacy-irq-arr)\"/><rect x=\"122\" y=\"112\" width=\"86\" height=\"43\" rx=\"7\" fill=\"#e8f0fa\" stroke=\"#6086af\"/><text x=\"165.0\" y=\"137.5\" text-anchor=\"middle\" font-size=\"12\">CPU</text><path class=\"axis\" d=\"M165 68L165 112\" marker-end=\"url(#legacy-irq-arr)\"/><path class=\"axis\" d=\"M208 133L288 68\" marker-end=\"url(#legacy-irq-arr)\"/>"
    },
    "legacy-power": {
      "caption": "工作50ms与休眠950ms长度按比例；理想周期1s，工作峰值电流远大于平均值。",
      "body": "<defs><marker id=\"legacy-power-arr\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0 0L6 3L0 6Z\" fill=\"#6086af\"/></marker></defs><path class=\"axis\" d=\"M38 20V143H312\"/><path class=\"plot\" d=\"M38 138V32H51.7V143H312\"/><path class=\"guide\" d=\"M38 137H312\"/><text x=\"8\" y=\"34\" font-size=\"10\">20mA</text><text x=\"8\" y=\"143\" font-size=\"10\">0.1</text><text x=\"38\" y=\"159\">0</text><text x=\"52\" y=\"19\" font-size=\"10\">50ms</text><text x=\"290\" y=\"159\">1s</text>"
    },
    "legacy-e-energy-storage": {
      "caption": "理想 RC 阶跃归一化充电曲线；横轴 t/(4τ)，虚线位置 t=τ。",
      "body": "<path d=\"M35 21V145H300\" fill=\"none\" stroke=\"#6b7b90\" stroke-width=\"1\"/><text x=\"280\" y=\"160\" font-size=\"11\">t/4τ</text><text x=\"8\" y=\"19\" font-size=\"11\">v/Vs</text><path d=\"M35.00 145.00L47.75 123.97L60.50 106.76L73.25 92.66L86.00 81.12L98.75 71.67L111.50 63.94L124.25 57.61L137.00 52.42L149.75 48.17L162.50 44.70L175.25 41.85L188.00 39.52L200.75 37.62L213.50 36.05L226.25 34.78L239.00 33.73L251.75 32.87L264.50 32.17L277.25 31.60L290.00 31.12\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><path d=\"M98.75 145V71.7\" fill=\"none\" stroke=\"#cb8b55\" stroke-width=\"1\"/><text x=\"104\" y=\"72\" font-size=\"11\">0.632</text>"
    },
    "legacy-e-impedance": {
      "caption": "串联 R-L 的复平面阻抗；向量斜率决定相位。",
      "body": "<path d=\"M40 143H300M70 155V15\" fill=\"none\" stroke=\"#6b7b90\" stroke-width=\"1\"/><path d=\"M70 143H230V23\" fill=\"none\" stroke=\"#b6c4d5\" stroke-width=\"1\"/><path d=\"M70 143L230 23\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"135\" y=\"156\" font-size=\"11\">R=4 Ω</text><text x=\"236\" y=\"85\" font-size=\"11\">X=3 Ω</text><text x=\"140\" y=\"72\" font-size=\"11\">|Z|=5 Ω</text><text x=\"272\" y=\"156\" font-size=\"11\">Re</text><text x=\"5\" y=\"16\" font-size=\"11\">Im</text>"
    },
    "legacy-e-feedback": {
      "caption": "非反相负反馈功能示意：β 表示外部分压网络，不是实际单个元件。",
      "body": "<path d=\"M25 42H110M110 20L110 124L202 72ZM202 72H300M250 72V145H200M125 145H100V104H110\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"35\" y=\"34\" font-size=\"11\">Vin</text><text x=\"118\" y=\"44\" font-size=\"11\">+</text><text x=\"118\" y=\"107\" font-size=\"11\">−</text><text x=\"263\" y=\"62\" font-size=\"11\">Vout</text><rect x=\"125\" y=\"132\" width=\"75\" height=\"26\" rx=\"3\" fill=\"#e2ecf8\" stroke=\"#356bb1\"/><text x=\"143\" y=\"149\" font-size=\"11\">反馈 β</text><text x=\"145\" y=\"80\" font-size=\"11\">A</text>"
    },
    "legacy-e-binary": {
      "caption": "八位补码权值示意；最高位为负权，其余为正权。",
      "body": "<rect x=\"15\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"27\" y=\"72\" font-size=\"16\">1</text><text x=\"15\" y=\"104\" font-size=\"10\">−128</text><rect x=\"54\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"66\" y=\"72\" font-size=\"16\">1</text><text x=\"54\" y=\"104\" font-size=\"10\">64</text><rect x=\"93\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"105\" y=\"72\" font-size=\"16\">1</text><text x=\"93\" y=\"104\" font-size=\"10\">32</text><rect x=\"132\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"144\" y=\"72\" font-size=\"16\">1</text><text x=\"132\" y=\"104\" font-size=\"10\">16</text><rect x=\"171\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"183\" y=\"72\" font-size=\"16\">1</text><text x=\"171\" y=\"104\" font-size=\"10\">8</text><rect x=\"210\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"222\" y=\"72\" font-size=\"16\">1</text><text x=\"210\" y=\"104\" font-size=\"10\">4</text><rect x=\"249\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"261\" y=\"72\" font-size=\"16\">0</text><text x=\"249\" y=\"104\" font-size=\"10\">2</text><rect x=\"288\" y=\"48\" width=\"35\" height=\"38\" rx=\"4\" fill=\"#e2ecf8\"/><text x=\"300\" y=\"72\" font-size=\"16\">1</text><text x=\"288\" y=\"104\" font-size=\"10\">1</text><text x=\"15\" y=\"132\" font-size=\"14\">补码权值求和 = −3</text>"
    },
    "legacy-e-boolean": {
      "caption": "四种基本逻辑运算的完整双输入真值表。",
      "body": "<text x=\"25\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">A</text><text x=\"65\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">B</text><text x=\"112\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">AND</text><text x=\"164\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">OR</text><text x=\"215\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">XOR</text><text x=\"278\" y=\"30\" text-anchor=\"middle\" font-size=\"12\">NAND</text><text x=\"25\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"65\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"112\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"164\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"215\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"278\" y=\"55\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"25\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"65\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"112\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"164\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"215\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"278\" y=\"81\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"25\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"65\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"112\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"164\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"215\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"278\" y=\"107\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"25\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"65\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"112\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"164\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">1</text><text x=\"215\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">0</text><text x=\"278\" y=\"133\" text-anchor=\"middle\" font-size=\"12\">0</text>"
    },
    "legacy-e-combination": {
      "caption": "2:1 选择器的端口及选择位；两路数据并非同时传到输出。",
      "body": "<path d=\"M22 48H115M22 100H115M115 25L215 54V94L115 125ZM215 74H300M160 145V109\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"28\" y=\"42\" font-size=\"11\">A</text><text x=\"28\" y=\"94\" font-size=\"11\">B</text><text x=\"129\" y=\"51\" font-size=\"11\">0</text><text x=\"129\" y=\"105\" font-size=\"11\">1</text><text x=\"163\" y=\"78\" font-size=\"11\">MUX</text><text x=\"251\" y=\"66\" font-size=\"11\">Y</text><text x=\"166\" y=\"154\" font-size=\"11\">S</text>"
    },
    "legacy-e-fsm": {
      "caption": "按键驱动灯开关的两状态转移图，输入 0 保持，输入 1 翻转。",
      "body": "<circle cx=\"87\" cy=\"82\" r=\"31\" fill=\"#e2ecf8\"/><circle cx=\"242\" cy=\"82\" r=\"31\" fill=\"#e2ecf8\"/><path d=\"M118 70Q165 22 211 70l-9-3M211 94Q165 142 118 94l9 3\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><path d=\"M70 55Q30 12 55 78M257 55Q300 12 273 78\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"73\" y=\"87\" font-size=\"16\">关</text><text x=\"228\" y=\"87\" font-size=\"16\">开</text><text x=\"157\" y=\"39\" font-size=\"11\">1</text><text x=\"157\" y=\"132\" font-size=\"11\">1</text><text x=\"25\" y=\"26\" font-size=\"11\">0</text><text x=\"292\" y=\"26\" font-size=\"11\">0</text>"
    },
    "legacy-e-timing": {
      "caption": "触发器采样窗口示意；黄色区域内数据必须保持稳定，左右分别对应 setup 与 hold。",
      "body": "<rect x=\"128\" y=\"58\" width=\"82\" height=\"75\" fill=\"#f3deaa\" opacity=\"0.7\"/><path d=\"M25 42H169V17H300M25 108H96V80H245V108H300\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><path d=\"M169 15V145\" fill=\"none\" stroke=\"#a96546\" stroke-width=\"1\"/><text x=\"22\" y=\"29\" font-size=\"11\">CLK</text><text x=\"22\" y=\"96\" font-size=\"11\">D</text><text x=\"125\" y=\"155\" font-size=\"11\">setup</text><text x=\"181\" y=\"155\" font-size=\"11\">hold</text><text x=\"137\" y=\"53\" font-size=\"11\">采样边沿</text>"
    },
    "legacy-e-diode": {
      "caption": "定性 PN 结伏安曲线，反向击穿不在图示范围。",
      "body": "<path d=\"M25 130H305M100 150V18\" fill=\"none\" stroke=\"#788a9f\" stroke-width=\"1\"/><path d=\"M30 133H72Q90 133 100 130Q220 129 245 94Q265 60 275 22\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"288\" y=\"145\" font-size=\"11\">V</text><text x=\"85\" y=\"19\" font-size=\"11\">I</text><text x=\"30\" y=\"119\" font-size=\"11\">反向漏电</text><text x=\"210\" y=\"30\" font-size=\"11\">正向指数</text>"
    },
    "legacy-e-mosfet": {
      "caption": "归一化理想 NMOS 输出特性；边界 VDS/VOV=1，长沟道且忽略沟道长度调制。",
      "body": "<path d=\"M35 21V145H300\" fill=\"none\" stroke=\"#6b7b90\" stroke-width=\"1\"/><text x=\"280\" y=\"160\" font-size=\"11\"></text><text x=\"8\" y=\"19\" font-size=\"11\">ID/βVOV²</text><path d=\"M35.00 145.00L47.75 126.63L60.50 110.20L73.25 95.70L86.00 83.13L98.75 72.50L111.50 63.80L124.25 57.03L137.00 52.20L149.75 49.30L162.50 48.33L175.25 48.33L188.00 48.33L200.75 48.33L213.50 48.33L226.25 48.33L239.00 48.33L251.75 48.33L264.50 48.33L277.25 48.33L290.00 48.33\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"242\" y=\"140\" font-size=\"10\">VDS/VOV</text><path d=\"M162.5 145V48.3\" fill=\"none\" stroke=\"#b27845\" stroke-width=\"1\"/><text x=\"82\" y=\"160\" font-size=\"11\">线性</text><text x=\"210\" y=\"160\" font-size=\"11\">饱和</text>"
    },
    "legacy-e-adc": {
      "caption": "两位均匀量化器示意：阶梯为重建电平，斜线为理想连续输入，端点采用区间中心约定。",
      "body": "<path d=\"M35 25V145H300\" fill=\"none\" stroke=\"#788a9f\" stroke-width=\"1\"/><path d=\"M35 130H95V102H155V74H215V46H275\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><path d=\"M35 145L275 33\" fill=\"none\" stroke=\"#c09065\" stroke-width=\"1\"/><text x=\"270\" y=\"160\" font-size=\"11\">Vin</text><text x=\"5\" y=\"20\" font-size=\"11\">Vq</text><text x=\"48\" y=\"126\" font-size=\"11\">00</text><text x=\"108\" y=\"98\" font-size=\"11\">01</text><text x=\"168\" y=\"70\" font-size=\"11\">10</text><text x=\"228\" y=\"42\" font-size=\"11\">11</text>"
    },
    "legacy-e-buck": {
      "caption": "示例中理想电感电压与电流趋势；导通占周期三分之一，正负伏秒相抵，电流纹波按时间成比例。",
      "body": "<path d=\"M35 19V70H305M35 42H116.7V84H280V42\" fill=\"none\" stroke=\"#6f829b\" stroke-width=\"1\"/><path d=\"M35 42H116.7V84H280V42\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"4\" y=\"38\" font-size=\"11\">+8V</text><text x=\"4\" y=\"90\" font-size=\"11\">−4V</text><path d=\"M35 155V110H300\" fill=\"none\" stroke=\"#6f829b\" stroke-width=\"1\"/><path d=\"M35 150L116.7 116L280 150\" fill=\"none\" stroke=\"#356bb1\" stroke-width=\"2\"/><text x=\"10\" y=\"125\" font-size=\"11\">iL</text><text x=\"35\" y=\"171\" font-size=\"11\">0</text><text x=\"106\" y=\"171\" font-size=\"11\">T/3</text><text x=\"276\" y=\"171\" font-size=\"11\">T</text>"
    }
  }
};

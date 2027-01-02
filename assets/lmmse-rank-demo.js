"use strict";
(() => {
  const id = "stat-signal-estimation-normal-equations";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const math = tex => window.ATLAS_EQUATION(tex);
  const num = x => String(Number(x.toFixed(6)));
  const pair = (a, b) => "(" + num(a) + "," + num(b) + ")^T";
  function el(name, cls, ...children) {
    const node = document.createElement(name);
    node.className = cls;
    node.append(...children);
    return node;
  }
  const div = (cls, ...parts) => el("div", cls, ...parts);
  function button(label, action) {
    const b = el("button", "", ...label);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }

  // Coordinates in the orthonormal basis U, V, N. Never invert C numerically.
  function model(eps, sum, diff) {
    const v = eps * diff;
    const ru = 1 - sum, rv = 1 - v;
    const a = (sum + diff) / 2, b = (sum - diff) / 2;
    const optimal = sum === 1 && (eps === 0 || diff === 1 / eps);
    const d0 = eps === 0 ? 0 : 1 / eps;
    return {
      v, a, b, optimal, d0, norm2: a * a + b * b,
      mse: ru * ru + rv * rv + 0.25, min: eps === 0 ? 1.25 : 0.25,
      inner: [ru + eps * rv, ru - eps * rv]
    };
  }

  function plot(svg, eps, sum, v) {
    const x = u => 105 + 75 * u, y = w => 172 - 75 * w;
    function draw(tag, attrs, text) {
      const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, val] of Object.entries(attrs)) node.setAttribute(k, val);
      if (text !== undefined) node.textContent = text;
      svg.append(node);
    }
    const green = "#087360", gold = "#a9430b", blue = "#1757ac";
    svg.replaceChildren();
    svg.setAttribute("aria-label", "估计点横坐标 " + num(sum) + "，纵坐标 " + num(v) +
      "。目标在此平面的分量为 (1,1)。" + (eps ? "整个平面可达。" : "只能沿横轴移动。"));
    if (eps) draw("rect", {x:18,y:10,width:249,height:249,fill:"#e5f5ee"});
    for (let tick = -1; tick <= 2; tick++) {
      const stroke = tick ? "#c6d5e3" : "#74899d";
      draw("line", {x1:x(tick),y1:10,x2:x(tick),y2:259,stroke});
      draw("line", {y1:y(tick),x1:18,y2:y(tick),x2:267,stroke});
      const label = String(tick).replace("-", "−");
      draw("text", {x:x(tick),y:275,"text-anchor":"middle"}, label);
      draw("text", {x:14,y:y(tick)+5,"text-anchor":"end"}, label);
    }
    if (!eps) draw("line", {x1:18,y1:y(0),x2:267,y2:y(0),stroke:green,"stroke-width":3});
    draw("line", {x1:x(sum),y1:y(v),x2:x(1),y2:y(1),stroke:gold,"stroke-width":2.5,"stroke-dasharray":"5 4"});
    draw("path", {d:"M180 88 L189 97 L180 106 L171 97 Z",fill:gold});
    draw("circle", {cx:x(1),cy:y(eps ? 1 : 0),r:11,fill:"none",stroke:green,"stroke-width":2.5});
    draw("circle", {cx:x(sum),cy:y(v),r:5.5,fill:blue,stroke:"white","stroke-width":1.5});
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "lmmse-rank";
    const style = el("style", "", [
      "{font-size:15px;color:#183957;line-height:1.6}",
      " .lr-wrap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}",
      " .lr-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}",
      " button{flex:1 1 46px;min-height:44px;padding:4px 6px;border:1px solid #95b2d2;border-radius:8px;background:#fff;color:#174883;cursor:pointer;font:inherit}",
      " button[aria-pressed=true]{background:#205497;border-color:#205497;color:#fff}",
      " button:focus-visible, [type=range]:focus-visible{outline:3px solid #965007;outline-offset:1px}",
      " .lr-range{display:grid;grid-template-columns:1fr auto;align-items:center;color:#194b83;font-weight:600}",
      " input{grid-column:1/-1;width:100%;height:44px;margin:0;accent-color:#205497;cursor:pointer}",
      " .lr-sliders{display:grid;gap:0 24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}",
      " .lr-panels{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0}",
      " .lr-plot{flex:1 1 254px;min-width:0;text-align:center}",
      " .lr-plot svg{display:block;width:100%;max-width:280px;height:auto;margin:auto;font-size:16px;fill:#28435d}",
      " .lr-calc{flex:1.45 1 274px;min-width:0;display:grid;gap:9px;grid-template-columns:minmax(0,1fr)}",
      " .lr-card{padding:10px;border:1px solid #cfdeed;border-radius:10px;background:white}",
      " .lr-calc strong{color:#18477e}",
      " .demo-status{font-size:14px}",
      " .lr-why{margin-top:10px}",
      " .lr-why summary{min-height:44px;line-height:1.6;padding:10px 0;color:#194b83;cursor:pointer}",
      " .lr-row.lr-actions button{flex-basis:90px}",
      " .lr-why div{margin-bottom:6px}"
    ].map(rule => '[data-demo="lmmse-rank"]' + rule).join("\n"));

    let eps = 0;
    const levels = [0, 0.01, 0.1, 0.5, 1];
    const modes = levels.map(level => button([math(num(level))], () => select(level)));
    const modeRow = div("lr-row", ...modes);
    modeRow.setAttribute("role", "group");
    modeRow.setAttribute("aria-label", "观测中第二个分量的大小");
    function slider(label, formula, min, max, step) {
      const input = el("input", "");
      Object.assign(input, {type:"range", min, max, step});
      input.setAttribute("aria-label", label);
      input.addEventListener("input", render);
      const output = el("span", "");
      const row = el("label", "lr-range", div("",label," ",math(formula)), output, input);
      return {row, input, output};
    }
    const sum = slider("权重和", "s=w_1+w_2", -1, 2, 0.25);
    const diff = slider("权重差", "d=w_1-w_2", -1, 2, 0.1);
    const actions = div("lr-row lr-actions",
      button(["取伪逆解"], () => set(1, eps ? 1 / eps : 0)),
      button(["等权平均"], () => set(1, 0)),
      button(["重置"], () => select(0, 1)));
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","-6 0 288 282");
    svg.setAttribute("role","img");
    const picture = div("lr-plot lr-card",
      div("", "横轴 ",math("U")," 系数，纵轴 ",math("V")," 系数"), svg,
      div("", "蓝点为当前估计，绿圈为最优点。橙色菱形是目标在平面内的分量。"));
    const stats = div("lr-wrap"), matrix = div("lr-wrap"), solution = div("lr-wrap");
    const weights = div("lr-wrap"), estimate = div("lr-wrap"), mse = div("lr-wrap"), check = div("lr-wrap");
    const calc = div("lr-calc",
      div("lr-card", el("strong","","正规方程 "), math("\\mathbf C\\mathbf w=\\mathbf p"), matrix, stats,
        div("", "最小范数解"), solution),
      div("lr-card", el("strong","","当前系数与投影检验"), weights, estimate, mse, check));
    const status = div("demo-status");
    status.setAttribute("role","status");
    status.setAttribute("aria-atomic","true");
    const why = el("details", "lr-why", el("summary", "", "推导与数值边界"),
      div("", "把 ", math("\\hat Y=w_1X_1+w_2X_2"), " 展开得到 ",
        math("\\hat Y=sU+\\varepsilon dV"), "。三个方向在均方内积下正交且等长，故"),
      div("", math("J=(1-s)^2"), math("+(1-\\varepsilon d)^2+1/4"), "。"),
      div("", "前两项之和是蓝点与橙色菱形的距离平方。图外还有垂直于平面的噪声分量 ",
        math("N/2"), "。取 ",math("e=Y-\\hat Y"), "，各量均已中心化，",
        math("E[\\mathbf Xe]=\\mathbf p-\\mathbf C\\mathbf w"), " 的两个分量同时为零就达到最小误差。"),
      div("", "当 ", math("\\varepsilon=0"), "，全部最优解都满足 ",math("s=1"),
        "，任意实数 ", math("d"), " 对应同一估计。改变权重差沿零空间方向 ",
        math("(1,-1)^T"), " 移动。由 ", math("\\|\\mathbf w\\|_2^2=(s^2+d^2)/2"),
        " 可知最小范数解取 ", math("d=0"), "。滑块仅展示其中一段。"),
      div("", "当 ",math("\\varepsilon>0"), "，两路相减就有 ",math("X_1-X_2=2\\varepsilon V"),
        "。最优时 ", math("s=1"), " 且 ", math("d=1/\\varepsilon"), "。协方差的特征值是 ",
        math("2"), " 和 ",math("2\\varepsilon^2"), "。在这些正值档位上，",math("\\kappa_2(\\mathbf C)=1/\\varepsilon^2"), "。两路越接近，求解对差分方向的扰动越敏感。这里使用理论协方差，没有样本估计误差或秩截断。"));

    function set(s, d) {
      sum.input.value = s;
      diff.input.value = d;
      render();
    }
    function select(level, d = 0) {
      eps = level;
      const scale = eps ? 1 / eps : 1;
      Object.assign(diff.input, {min:-scale, max:2*scale, step:scale/10});
      modes.forEach((b,i) => b.setAttribute("aria-pressed", String(levels[i] === eps)));
      set(1, d);
    }
    function render() {
      const s = sum.input.valueAsNumber, d = diff.input.valueAsNumber;
      const m = model(eps, s, d);
      sum.output.replaceChildren(math(num(s)));
      diff.output.replaceChildren(math(num(d)));
      plot(svg, eps, s, m.v);
      const h = num(1 + eps * eps), l = num(1 - eps * eps);
      matrix.replaceChildren(math("\\mathbf C=\\begin{bmatrix}" + h + "&" + l + "\\\\" + l + "&" + h + "\\end{bmatrix}"),
        math("\\mathbf p=" + pair(1 + eps, 1 - eps)));
      stats.replaceChildren(el("span", "", "秩 " + (eps ? 2 : 1)), "条件数", math("\\kappa_2(\\mathbf C)=" + (eps ? num(1/(eps*eps)) : "\\infty")));
      solution.replaceChildren(math("\\mathbf w_0=" + pair((1+m.d0)/2,(1-m.d0)/2)));
      weights.replaceChildren(math("\\mathbf w=" + pair(m.a,m.b)), math("\\|\\mathbf w\\|_2^2=" + num(m.norm2)));
      estimate.replaceChildren(math("\\hat Y=" + num(s) + "U" + (m.v < 0 ? "" : "+") + num(m.v) + "V"));
      mse.replaceChildren("均方误差", math("J=" + num(m.mse)), math("J_{\\min}=" + num(m.min)));
      check.replaceChildren(math("E[\\mathbf Xe]=" + pair(...m.inner)));
      const verdict = m.optimal ? "残差与两路观测都正交。" : "至少有一路观测与残差不正交。";
      const hint = !eps
        ? "两路都是同一个观测，只有绿色横线可达。拖动权重差，蓝点和误差保持不变。"
        : "绿色平面都可达。两路越接近，最优权重差越大。只要两路仍有差别，理论最小误差就保持在 0.25。";
      status.replaceChildren(el("strong", "", verdict), hint,
        !m.optimal ? "点「取伪逆解」回到绿圈。" :
          d === m.d0 ? "当前取最小范数解。" : "当前已最优，点「取伪逆解」还能减小系数范数。");
    }

    box.append(style, el("h3","","交互实验 · 两路读数相同，权重还重要吗？"),
      div("", "实随机变量 ", math("U,V,N"), " 均为零均值、单位方差，彼此不相关。用两路观测估计 ",
        math("Y=U+V+N/2"), "。初始只用第一路，试着改变权重差。"),
      div("lr-wrap", math("X_1=U+\\varepsilon V"), math("X_2=U-\\varepsilon V"),
        div("", "点选 ", math("\\varepsilon"), " 从等权平均开始，权重差的范围随之调整。")),
      modeRow, div("lr-sliders", sum.row, diff.row), actions, div("lr-panels", picture, calc), status, why);
    select(0, 1);
    return box;
  };
})();

"use strict";
(() => {
  const id = "stat-signal-prediction-wiener-yule-walker";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  // Both families use rho = R[1]/R[0]. The second family's poles have modulus sqrt(1/2).
  function predict(rho, q, second, p) {
    const b = second ? -0.5 : 0, c = (1 - b) * rho;
    const r0 = q / ((1 - b * b) * (1 - rho * rho));
    const r1 = rho * r0, r2 = c * r1 + b * r0;
    // Eliminate a1 in the second row. The positive pivot is also the order-one MSE.
    const first = r1 / r0, p1 = r0 - first * r1;
    const a2 = (r2 - first * r1) / p1;
    const a1 = first - first * a2;
    const p2 = r0 - a1 * r1 - a2 * r2;
    const [u, v] = p === 1 ? [first, 0] : [a1, a2];
    return {
      c, b, R: [r0, r1, r2], P: [r0, p1, p2],
      a: p === 1 ? [u] : [u, v],
      residual: [r1 - r0 * u - r1 * v, r2 - r1 * u - r0 * v]
    };
  }

  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = x => (Math.abs(x) < 0.0005 ? 0 : x).toFixed(3);
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...children);
    return node;
  }
  function div(style, ...children) {
    const node = el("div", "", ...children);
    node.style.cssText = style;
    return node;
  }
  const note = (...parts) => el("p", "demo-note", ...parts);
  const colors = ["#dce8f8", "#daf1e3", "#fde8c9"];
  function lag(k, R) {
    const value = R[Math.abs(k)];
    const cell = div("padding:3px 1px;border-radius:5px;background:" + colors[Math.abs(k)],
      math("R[" + k + "]"), el("div", "", math(fmt(value))));
    cell.dataset.lag = k;
    cell.dataset.value = value;
    return cell;
  }
  function matrix(symbol, p, R, rhs) {
    const grid = div("display:grid;gap:3px;padding:0 4px;border-inline:2px solid #637e9a;position:relative");
    const corner = "linear-gradient(#637e9a,#637e9a)";
    grid.style.background = ["top left", "top right", "bottom left", "bottom right"]
      .map(pos => corner + " " + pos + "/6px 2px no-repeat").join(",");
    grid.style.gridTemplateColumns = rhs ? "1fr" : "repeat(" + p + ",1fr)";
    for (let i = 1; i <= p; i++) {
      if (rhs) grid.append(lag(i, R));
      else for (let j = 1; j <= p; j++) grid.append(lag(i - j, R));
    }
    return div("display:grid;gap:5px", el("span", "", rhs ? "右端 " : "相关矩阵 ", math(symbol)), grid);
  }
  function bars(P, p) {
    return P.map((value, i) => {
      const active = i === p;
      const bar = div("height:12px;border-radius:4px;background:" + (active ? "#176e61" : "#97b4d4"));
      bar.style.width = 100 * value / P[0] + "%";
      const row = div("display:grid;grid-template-columns:29px 1fr 54px;align-items:center;gap:5px;min-height:32px",
        math("P_" + i), div("background:#edf3fa;border-radius:4px", bar), math(fmt(value)));
      row.dataset.order = i;
      row.dataset.value = value;
      if (active) row.style.color = "#126356";
      return row;
    });
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "yule-walker";
    const intro = note("第二拍和目标相关，加入它就一定能降低误差吗？切换预测阶数，再换一个模型比较。");
    const premise = note("取零均值实 WSS 过程，", math("W[n]"), " 是与所有过去样本正交的白色创新，方差为 ",
      math("q>0"), "。用相同的一拍相关系数 ", math("\\rho=R[1]/R[0]"), " 比较两种因果稳定模型。");
    const controls = el("div", "demo-controls");
    function slider(label, symbol, min, max, step, initial) {
      const input = el("input");
      Object.assign(input, {type:"range", min, max, step, defaultValue:initial});
      input.setAttribute("aria-label", label);
      input.style.cssText = "margin:0;min-height:44px";
      const out = el("span", "demo-value");
      out.style.fontSize = "15px";
      controls.append(el("label", "demo-slider", el("span", "", label, " ", math(symbol)), out, input));
      input.addEventListener("input", render);
      return {input, out};
    }
    const rho = slider("一拍相关系数", "\\rho", -0.9, 0.9, 0.1, 0.5);
    const q = slider("创新方差", "q", 0.25, 2, 0.25, 0.75);
    let second = false, p = 2;
    function button(action, ...parts) {
      const b = el("button", "", ...parts);
      b.type = "button";
      b.style.cssText = "border:1px solid #a4bedb;border-radius:8px;background:#fff;color:#194b89;min-height:44px;padding:5px 11px;font-size:14px";
      b.addEventListener("click", () => { action(); render(); });
      return b;
    }
    const ar1 = button(() => { second = false; }, "AR(1)");
    const ar2 = button(() => { second = true; }, "AR(2)");
    const one = button(() => { p = 1; }, math("p=1"));
    const two = button(() => { p = 2; }, math("p=2"));
    const reset = button(() => {
      second = false;
      p = 2;
      for (const {input} of [rho, q]) input.value = input.defaultValue;
    }, "复位");
    const pair = (label, ...buttons) => {
      const group = div("display:flex;gap:5px;align-items:center;font-size:14px", label, ...buttons);
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", label);
      return group;
    };
    const choices = div("margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center",
      pair("生成模型", ar1, ar2), pair("预测阶数", one, two), reset);
    const equation = div("display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin:12px 0");
    const strip = div("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;text-align:center");
    const system = div("display:grid;grid-template-columns:2fr 1fr;gap:6px;text-align:center;min-height:142px;align-items:center");
    const coeff = div("display:flex;flex-wrap:wrap;gap:4px 10px;justify-content:center;min-height:32px;align-items:center");
    const error = div("margin:5px 0");
    const gain = div("font-size:15px;text-align:center");
    const panel = (...parts) => div("background:white;border:1px solid #d5e1ee;border-radius:10px;padding:8px;min-width:0;font-size:14px;text-align:center", ...parts);
    const charts = el("div", "demo-charts",
      panel("同色表示相同的滞后绝对值", system, math("\\mathbf T_p\\mathbf a=\\mathbf r_p")),
      panel("直接预测系数", coeff, "最小均方误差（绿色为当前阶）", error, gain));
    charts.style.gridTemplateColumns = "repeat(auto-fit,minmax(min(100%,260px),1fr))";
    const status = el("div", "demo-status");
    status.style.fontSize = "14px";
    status.setAttribute("role", "status");
    const check = div("display:flex;flex-wrap:wrap;gap:3px 16px");
    const insight = el("div");
    status.append(el("strong", "", "残差与过去样本的正交检验"), check, insight);
    const detail = el("details", "", el("summary", "", "这些理论数值怎样算出来？"));
    detail.style.cssText = "margin-top:10px;font-size:14px";
    detail.firstChild.style.cssText = "cursor:pointer;color:#194b89;min-height:44px;line-height:1.6;padding:10px 0";
    detail.append(
      note("把模型写成 ", math("X[n]=cX[n-1]"), " ", math("+bX[n-2]+W[n]"), "。与前两拍分别做相关，得到 ",
        math("R[1]=cR[0]+bR[1]"), " 和 ", math("R[2]=cR[1]+bR[0]"), "。因此选 ",
        math("c=(1-b)\\rho"), "。一阶模型取 ", math("b=0"), "，二阶模型取 ", math("b=-1/2"), "。"),
      note("与当前样本做相关有 ", math("R[0]=cR[1]+bR[2]+q"), "。代入上式得到 ",
        math("R[0]=q/[(1-b^2)(1-\\rho^2)]"), "。这里 ", math("|\\rho|\\le0.9"), "，一阶极点在单位圆内，二阶的两个共轭极点模均为 ",
        math("1/\\sqrt{2}"), "。", math("R[0]>0"), " 且 ", math("\\det\\mathbf T_2=R[0]^2(1-\\rho^2)>0"), "，故两阶解都唯一。"),
      note("二阶时，用第一行消去第二行的 ", math("a_1"), "，得到 ", math("P_1 a_2=R[2]-\\rho R[1]"), "，再回代 ",
        math("a_1=\\rho(1-a_2)"), "。按 ", math("e_p[n]=X[n]-\\hat X_p[n]"), " 取直接预测系数，",
        math("P_p=R[0]-\\sum_j a_jR[-j]"), "。实值时自相关为偶函数。复值时保留 ", math("i-j"), " 的正负，",
        math("R[-j]=R[j]^*"), "，不再对 ", math("a_j"), " 取共轭。"));
    const info = note("试把 ", math("\\rho"), " 调到零。二阶模型中，第一拍单独无用，第二拍却能降低误差。",
      "条长以不使用过去样本的 ", math("P_0=R[0]"), " 为满格。图中用理论自相关，未从有限窗口估计。相关值与误差读数保留三位小数，求解时不预先舍入。");
    info.style.margin = "10px 0 0";

    function render() {
      const r = rho.input.valueAsNumber, variance = q.input.valueAsNumber;
      const {c, b, R, P, a, residual} = predict(r, variance, second, p);
      rho.out.replaceChildren(math(r.toFixed(1)));
      q.out.replaceChildren(math(variance.toFixed(2)));
      for (const [btn, active] of [[ar1,!second], [ar2,second], [one,p===1], [two,p===2]]) {
        btn.setAttribute("aria-pressed", String(active));
        btn.style.background = active ? "#2457a9" : "white";
        btn.style.color = active ? "white" : "#194b89";
      }
      equation.replaceChildren(math("X[n]=" + c.toFixed(2) + "X[n-1]"),
        math((second ? b.toFixed(2) + "X[n-2]" : "") + "+W[n]"));
      strip.replaceChildren(...R.map((_, i) => lag(i, R)));
      system.replaceChildren(matrix("\\mathbf T_" + p, p, R, false), matrix("\\mathbf r_" + p, p, R, true));
      coeff.replaceChildren(...a.map((v, j) => math("a_" + (j + 1) + "=" + fmt(v))));
      error.replaceChildren(...bars(P, p));
      gain.replaceChildren("误差降幅 ", math("P_1-P_2"), " 约为 ", math(fmt(P[1] - P[2])));
      check.replaceChildren(...residual.map((v, i) =>
        el("span", "", math("E[e_" + p + "[n]X[n-" + (i + 1) + "]]\\approx " + fmt(v)),
          p === 1 && i === 1 ? "（未用）" : "")));
      insight.replaceChildren(second
        ? "只用一拍时，残差仍和第二拍相关。加入第二拍后，两项都为零，误差降到创新方差。"
        : "只用一拍时，残差就是创新，残差和第二拍也正交。即使第二拍和目标相关，它的额外权重仍为零。");
    }
    box.append(el("h3", "", "交互实验 · 第二拍能帮多少忙？"), intro, premise, controls, choices,
      equation, strip, charts, status, info, detail);
    render();
    return box;
  };
})();

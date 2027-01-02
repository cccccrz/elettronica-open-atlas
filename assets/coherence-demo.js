"use strict";
(() => {
  const id = "stat-signal-random-lti-cross-spectrum";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  // The 25 probe positions include both exact zeros. Phase is in units of pi.
  const n = 24;
  function sample(k, notch, delay, noise) {
    const c = Math.cos(Math.PI * k / n);
    const x = 1 - c;
    const a = !notch ? 1 : k === n / 3 ? 0 : (1 - 2 * c) / 3;
    const signal = a * a * x;
    const y = signal + noise;
    const mag = Math.abs(a) * x;
    // Integer multiples of pi/24 give an unambiguous principal value at the cut.
    let steps = ((a < 0 ? n : 0) - delay * k) % (2 * n);
    if (steps <= -n) steps += 2 * n;
    const phase = mag === 0 ? null : steps / n;
    const coherence = x > 0 && y > 0 ? signal / y : null;
    return {x, y, a, signal, mag, phase, coherence};
  }

  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = v => Number(v.toFixed(5)).toString();
  const value = (symbol, v) => math(symbol + (v === 0 || v === 1 ? "=" : "\\approx ") + fmt(v));
  const el = (tag, cls, ...parts) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...parts);
    return node;
  };
  const div = (cls, ...parts) => el("div", cls, ...parts);
  const blue = "#1d57a4", orange = "#b4430c", green = "#087264", purple = "#754399";
  const xAt = k => (14 + 81 * k / n) + "%";
  function chart(title, series, bottom, top) {
    const head = div("co-head");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    const yAt = v => 101 - (v - bottom) * 80 / (top - bottom);
    function draw(tag, attrs, label) {
      const node = document.createElementNS(svg.namespaceURI, tag);
      for (const [name, val] of Object.entries(attrs)) node.setAttribute(name, val);
      if (label !== undefined) node.textContent = String(label).replace("-", "−");
      svg.append(node);
    }
    for (const v of [bottom, (bottom + top) / 2, top]) {
      const y = yAt(v);
      draw("line", {x1:xAt(0), x2:xAt(n), y1:y, y2:y, stroke:v ? "#d7e0ed" : "#9db1c8"});
      draw("text", {x:"10%", y:y + 5, "text-anchor":"end"}, v);
    }
    for (const k of [0, n/2, n]) {
      draw("text", {x:xAt(k), y:123, "text-anchor":"middle"}, k/n);
    }
    draw("line", {y1:5, y2:108, stroke:"#62748b", "stroke-width":1.5, "stroke-dasharray":"3 3"});
    const guide = svg.lastChild;
    function update(rows, k) {
      head.replaceChildren(title);
      guide.setAttribute("x1", xAt(k));
      guide.setAttribute("x2", xAt(k));
      while (svg.lastChild !== guide) svg.lastChild.remove();
      const labels = [];
      const names = {x:"输入谱", y:"输出谱", mag:"幅值", phase:"相位除以圆周率", coherence:"平方相干"};
      for (const [key, symbol, color] of series) {
        const v = rows[k][key];
        const reading = v === null ? el("span", "", math(symbol), " 未定义")
          : value(symbol, v);
        reading.style.color = color;
        head.append(reading);
        labels.push(names[key] + " " + (v === null ? "未定义" : fmt(v)));
        rows.forEach((row, i) => {
          if (row[key] === null) {
            draw("text", {x:xAt(i), y:13, "text-anchor":"middle", "font-weight":"bold"}, "×");
            return;
          }
          const ring = key === "x";
          draw("circle", {cx:xAt(i), cy:yAt(row[key]), r:(ring ? 3.4 : 2.1) + (i === k ? 1.2 : 0),
            stroke:color, "stroke-width":ring ? 1.4 : 0.6, fill:ring ? "none" : color});
        });
      }
      svg.setAttribute("aria-label", title + "，归一化角频率 " + fmt(k/n) + "，" + labels.join("，"));
    }
    return {node:div("co-card", head, svg), update};
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "coherence";
    const style = el("style", "", [
      "{color:#193855;line-height:1.55;font-size:14px}",
      " .co-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}",
      " button{font:inherit;min-height:44px;flex:1 1 80px;border:1px solid #9db5d3;border-radius:8px;color:#174883;background:white;padding:4px;cursor:pointer}",
      " button[aria-pressed=true]{background:#205497;color:white;border-color:#205497}",
      " button:focus-visible, input:focus-visible{outline:3px solid #965007;outline-offset:1px}",
      " .co-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,174px),1fr));gap:0 16px}",
      " label{display:grid;grid-template-columns:1fr auto;align-items:center;color:#184881;font-weight:600}",
      " input{grid-column:1/-1;height:44px;accent-color:#205497;margin:0;width:100%;cursor:pointer}",
      " .co-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(260px,45%)),1fr));gap:8px;margin:8px 0}",
      " .co-card{min-width:0;background:white;border:1px solid #c8d9ec;border-radius:10px;padding:7px}",
      " .co-head{display:flex;gap:3px 10px;align-items:center;flex-wrap:wrap;font-weight:600}",
      " .co-card svg{display:block;width:100%;height:129px;fill:#364f6d;font-size:14px}",
      " .demo-status{font-size:14px}",
      " .co-more{margin-top:6px}",
      " .co-more summary{min-height:44px;cursor:pointer;padding:10px 0;color:#174883}",
      " .co-more div{margin:6px 0}"
    ].map(line => '[data-demo="coherence"]' + line).join("\n"));

    let notch = true;
    function slider(name, symbol, max, start, step, min = 0) {
      const input = el("input", "");
      Object.assign(input, {type:"range", min, max, step, value:start});
      input.setAttribute("aria-label", name);
      const output = el("span", "");
      input.addEventListener("input", render);
      return {input, output, node:el("label", "", div("", name, " ", math(symbol)), output, input)};
    }
    const delay = slider("延迟（拍）", "d", 4, 1, 1, 1);
    const noise = slider("噪声方差", "q", 2, 0.25, 0.25);
    const freq = slider("探针", "\\Omega/\\pi", n, 12, 1);
    function button(label, fn) {
      const node = el("button", "", label);
      node.type = "button";
      node.addEventListener("click", () => { fn(); render(); });
      return node;
    }
    const pure = button("纯延迟", () => { notch = false; });
    const stop = button("三点陷波", () => { notch = true; });
    const probe = button("定位陷波", () => { notch = true; freq.input.value = n/3; });
    const reset = button("重置", () => {
      notch = true;
      delay.input.value = 1;
      noise.input.value = 0.25;
      freq.input.value = 12;
    });
    const charts = [
      chart("自谱", [["x","S_X",blue],["y","S_Y",orange]], 0, 4),
      chart("互谱幅值", [["mag","|S_{YX}|",purple]], 0, 2),
      chart("互谱相位", [["phase","\\arg S_{YX}/\\pi",purple]], -1, 1),
      chart("平方相干", [["coherence","\\gamma_{YX}^2",green]], 0, 1)
    ];
    const status = div("demo-status");
    status.setAttribute("role","status");
    status.setAttribute("aria-atomic","true");
    const response = div("");
    function render() {
      const d = delay.input.valueAsNumber, q = noise.input.valueAsNumber, k = freq.input.valueAsNumber;
      pure.setAttribute("aria-pressed", String(!notch));
      stop.setAttribute("aria-pressed", String(notch));
      delay.output.replaceChildren(math(String(d)));
      noise.output.replaceChildren(math(String(q)));
      freq.output.replaceChildren(math(k === 0 || k === n ? String(k/n) : k + "/24"));
      freq.input.setAttribute("aria-valuetext", k + "/24");
      response.replaceChildren(math("H=Ae^{-jd\\Omega}"), "，当前 ",
        math(notch ? "A=(1-2\\cos\\Omega)/3" : "A=1"), "。只改延迟，看看哪张图会变。再增加噪声，比较输出谱和相干。");
      const rows = Array.from({length:n + 1}, (_, i) => sample(i, notch, d, q));
      charts.forEach(c => c.update(rows, k));
      const r = rows[k];
      const why = r.x === 0
        ? "输入谱为零，互谱幅值为零。互谱相位和平方相干均未定义。"
        : r.y === 0
          ? "陷波消除了这一路输入，且没有噪声。输出谱为零，互谱相位和平方相干均未定义。"
          : r.a === 0
            ? "输出在此处只有独立噪声。两路自谱均为正，平方相干为零。互谱幅值为零，相位未定义。"
            : (r.a < 0 ? "负的实幅度因子还会带来半周相移。" : "此处互谱相位只来自延迟。") +
              (q === 0 ? "没有附加噪声，平方相干为一。" : "独立噪声抬高输出自谱，互谱不变，平方相干小于一。");
      status.replaceChildren("探针处 ",value("A", r.a), "，输入对输出谱的贡献为 ",
        value("|H|^2S_X", r.signal), "。", why);
    }

    box.append(style, el("h3","","交互实验 · 延迟和噪声各改变什么？"),
      div("", "取实值联合宽平稳模型 ",math("Y=h*X+V"), "。输入谱 ",
        math("S_X=1-\\cos\\Omega"), "，输出端叠加与输入独立的白噪声，",math("S_V=q"), "。各信号均值为零。"),
      div("co-row", pure, stop, probe, reset), response,
      div("co-controls", delay.node, noise.node, freq.node),
      div("", "横轴均为 ", math("\\Omega/\\pi"), "。蓝圈为输入，橙点为输出。竖虚线标出探针，图顶的叉表示未定义。"),
      div("co-panels", ...charts.map(c => c.node)), status,
      div("co-more", "平方相干只在两路普通谱密度均为正时定义。它衡量频率上的线性关联，不能单独证明因果关系。"),
      el("details","co-more",el("summary","","模型、相位与相干怎么算？"),
        div("", "取独立的实白噪声 ", math("W,V"), "，零均值，方差分别为 ", math("1,q"),
          "。令 ",math("X[n]=(W[n]-W[n-1])/\\sqrt{2}"), "，便得到上面的输入谱。图示无量纲信号的理论双边谱，按 ",
          math("d\\Omega/(2\\pi)"), " 积分。只在非负半周取 25 个点，不加倍，也不代表一次有限记录的谱估计。"),
        div("", "纯延迟只取滞后 ",math("d"), " 拍的输入。陷波路径在延迟 ",math("d-1,d,d+1"),
          " 拍处的系数依次为 ",math("-1/3,1/3,-1/3"), "，在 ",math("\\Omega=\\pi/3"), " 处恰好相消。"),
        div("", "沿用 ",math("R_{YX}[k]=E[Y[n+k]X^*[n]]"), "。独立噪声不贡献互谱，故 ",
          math("S_{YX}=HS_X"), "。交换下标就要取共轭。相位取 ",math("(-\\pi,\\pi]"), " 内的主值，",
          math("A<0"), " 时在 ",math("-d\\Omega"), " 上再加 ",math("\\pi"), " 后折回。零幅值没有相位。"),
        div("", "由 ",math("S_Y=|H|^2S_X+q"), "，当两路自谱均为正时，将 ",
          math("|S_{YX}|^2/(S_YS_X)"), " 化为 ",math("|H|^2S_X/S_Y"), "。本例中，平方相干给出输入对输出谱的贡献比例。改变延迟只旋转互谱，不改变这个比例。不能在输入谱为零处先约分再代值。")));
    render();
    return box;
  };
})();

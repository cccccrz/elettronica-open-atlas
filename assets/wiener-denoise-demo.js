"use strict";
(() => {
  const id = "stat-signal-prediction-wiener-wiener-filter";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  // Even, piecewise constant spectra. Each mirrored band covers 1/3 of the DTFT period.
  function model(p, b) {
    const noise = [p * (1 - b), p, p * (1 + b)];
    return [2, 1, 0].map((d, i) => {
      const n = noise[i], x = d + n;
      const h = x > 0 ? d / x : 0;
      return { d, n, x, h, loss: (1 - h) ** 2 * d, residual: h ** 2 * n };
    });
  }

  function el(tag, cls, ...parts) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...parts);
    return node;
  }
  function attrs(node, values) {
    for (const [k, v] of Object.entries(values)) node.setAttribute(k, v);
    return node;
  }
  const svg = (tag, values) => attrs(document.createElementNS("http://www.w3.org/2000/svg", tag), values);
  const math = tex => window.ATLAS_EQUATION(tex);
  const note = (...parts) => el("p", "demo-note", ...parts);
  const fmt = (v, places = 3) => String(Number(v.toFixed(places)));
  const blue = "#2662a8", orange = "#bf5a0a", green = "#007569", ink = "#253d59";
  const left = 34, width = 84, bottom = 162;
  function label(x, y, text, anchor = "middle") {
    const t = svg("text", { x, y, "text-anchor": anchor, style: "font-size:16.5px" });
    t.textContent = text;
    return t;
  }
  function chart(parent, title, max, ticks) {
    const plot = svg("svg", { viewBox: "0 0 304 196", role: "img" });
    plot.style.maxWidth = "425px";
    const y = v => bottom - 132 * v / max;
    for (const v of ticks) {
      plot.append(svg("line", { x1: left, x2: left + 3 * width, y1: y(v), y2: y(v),
        stroke: v ? "#d6e0ec" : "#6b829d" }), label(left - 6, y(v) + 5, v, "end"));
    }
    ["0", "1/3", "2/3", "1"].forEach((tick, i) => {
      const x = left + i * width;
      plot.append(svg("line", { x1: x, x2: x, y1: y(max), y2: bottom + 4, stroke: "#bdcde0" }),
        label(x, 186, tick));
    });
    const data = svg("g", {});
    plot.append(data);
    const heading = el("div", "", ...title);
    heading.style.cssText = "text-align:center;font-size:15px;margin:6px 0";
    const caption = el("figcaption", "", "归一化频率 ", math("|\\Omega|/\\pi"));
    caption.style.cssText = "font-size:14px;margin:0 0 5px";
    parent.append(el("figure", "figure", heading, plot, caption));
    return { plot, data, y };
  }

  function draw(spectrum, gain, bands) {
    spectrum.data.replaceChildren();
    gain.data.replaceChildren();
    const names = ["低频", "中频", "高频"];
    const powers = [], gains = [];
    bands.forEach(({ d, n, x, h }, i) => {
      const start = left + i * width;
      const rect = (y, height, fill) => svg("rect", { x: start, y, width, height, fill });
      const cap = (y, color, dash = "none") => svg("line", { x1: start, x2: start + width,
        y1: y, y2: y, stroke: color, "stroke-width": 3, "stroke-dasharray": dash });
      const top = spectrum.y(x), split = spectrum.y(d), level = gain.y(h);
      spectrum.data.append(rect(split, bottom - split, blue), rect(top, split - top, orange),
        cap(top, ink), label(start + width / 2, top - 8, fmt(x)));
      gain.data.append(rect(level, bottom - level, "#d5f3ed"),
        cap(level, green, x ? "none" : "5 4"), label(start + width / 2, level - 8, fmt(h)));
      powers.push(names[i] + "目标 " + d + "，噪声 " + fmt(n) + "，观测 " + fmt(x));
      gains.push(names[i] + (x ? "增益 " + fmt(h) : "无观测功率，约定增益为零"));
    });
    spectrum.plot.setAttribute("aria-label", powers.join("。"));
    gain.plot.setAttribute("aria-label", gains.join("。"));
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "wiener-denoise";
    box.append(el("h3", "", "交互实验 · 同样多的噪声，落在哪个频带最难去除？"),
      note("设 ", math("X=D+N"), "。目标和噪声均为零均值，联合宽平稳，且在所有时延上互不相关。于是 ",
        math("S_{DX}=S_D"), "。在 ", math("S_X>0"), " 处，非因果维纳增益为 ",
        math("H=\\dfrac{S_D}{S_D+S_N}"), "。"),
      note("取无量纲信号，把偶对称的双边谱按绝对频率等分成低、中、高三带。目标谱依次为 ", math("(2,1,0)"),
        "，噪声谱为 ", math("p(1-b,1,1+b)"), "。目标功率为 ", math("1"),
        "。固定噪声功率 ", math("p"), "，将 ", math("b"), " 从左拖到右，把噪声从低频移向高频。"));

    const controls = el("div", "demo-controls");
    function slider(name, symbol, min, max, value) {
      const input = attrs(el("input"), { type: "range", min, max, step: 0.1, value, "aria-label": name });
      input.style.cssText = "min-height:44px;margin:0";
      const out = el("span", "demo-value");
      out.style.fontSize = "15px";
      controls.append(el("label", "demo-slider", el("span", "", name, " ", math(symbol)), out, input));
      input.addEventListener("input", render);
      return { input, out };
    }
    const power = slider("噪声功率", "p", 0, 2, 1);
    const tilt = slider("高频偏重程度", "b", -1, 1, 0);
    const reset = attrs(el("button", "", "复位"), { type: "button" });
    reset.style.cssText = "min-height:44px;padding:6px 16px;border:1px solid #aac3df;border-radius:8px;background:white;color:#2457a9;font-weight:600";
    reset.addEventListener("click", () => {
      for (const { input } of [power, tilt]) input.value = input.defaultValue;
      render();
    });
    const status = attrs(el("div", "demo-status"), { role: "status" });
    status.style.cssText = "flex:1 1 270px;display:flex;flex-wrap:wrap;gap:3px 14px;font-size:15px";
    const bar = el("div", "", status, reset);
    bar.style.cssText = "display:flex;align-items:center;flex-wrap:wrap;gap:6px";
    const charts = el("div", "demo-charts");
    charts.style.gridTemplateColumns = "repeat(auto-fit,minmax(min(100%,255px),1fr))";
    const spectrum = chart(charts, ["功率谱密度 ", math("S_X=S_D+S_N")], 6, [0, 2, 4, 6]);
    const gain = chart(charts, ["非因果幅度增益 ", math("H")], 1, [0, 0.5, 1]);
    const check = el("p", "demo-note");
    box.append(controls, bar, charts,
      note("蓝色底层为目标谱，橙色层的厚度为噪声谱，深色顶线为观测谱。绿线表示目标占总谱的比例。若 ",
        math("S_X=0"), "，两谱都为零，比值无定义，虚线约定取零，不影响误差。"),
      note("同一频率的目标和噪声都乘以 ", math("H"), "。两谱重叠时，抑制噪声也会损伤目标。把 ",
        math("b"), " 调到 ", math("1"), "，低频只有目标，增益为 ", math("1"), "。高频没有目标，可以完全滤除。"),
      note("误差谱 ", math("S_e=|1-H|^2S_D+|H|^2S_N"),
        " 的两项分别来自目标失真和残余噪声。直接用观测估计时，均方误差等于噪声功率。滤波后按整周期积分，",
        math("\\mathrm{MSE}=\\dfrac{1}{2\\pi}\\int_{-\\pi}^{\\pi} S_e(\\Omega)\\,d\\Omega"),
        "。三带等宽，所以只需取三个谱值的平均。"), check,
      note("复位后，低频增益为 ", math("2/3"), "，误差谱值为 ", math("(1/3)^2\\cdot 2+(2/3)^2=2/3"),
        "。三带平均得 ", math("(2/3+1/2+0)/3=7/18"), "。这里允许使用未来样本，实时估计仍须另求因果解。"));

    function render() {
      const p = Number(power.input.value), b = Number(tilt.input.value);
      power.out.replaceChildren(math(p.toFixed(1)));
      tilt.out.replaceChildren(math(b.toFixed(1)));
      const bands = model(p, b);
      draw(spectrum, gain, bands);
      const errors = bands.map(row => row.loss + row.residual);
      const mse = errors.reduce((a, v) => a + v, 0) / 3;
      status.replaceChildren(el("span", "", "直接估计 ", math("\\mathrm{MSE}=" + p.toFixed(1))),
        el("strong", "", "滤波后 ", math("\\mathrm{MSE}\\approx " + mse.toFixed(4))));
      check.replaceChildren("低、中、高三带的误差谱值依次约为 ",
        math(errors.map(v => v.toFixed(4)).join(",\\ ")), "。图中增益和读数已舍入，平均值用未舍入的谱值计算。");
    }
    render();
    return box;
  };
})();

"use strict";
(() => {
  const id = "stat-signal-estimation-gaussian-estimation";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const el = (tag, cls, ...children) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...children);
    return node;
  };
  const set = (node, attrs) => {
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };
  const svg = (tag, attrs) => set(document.createElementNS("http://www.w3.org/2000/svg", tag), attrs);
  function math(tex) {
    const node = window.ATLAS_EQUATION(tex);
    node.style.whiteSpace = "nowrap";
    return node;
  }
  const blue = "#2457a9", teal = "#087366", gold = "#a55709", gray = "#566d88";
  // Identical y coordinates in both plots. Left panel: 16 SVG units per data unit on both axes.
  const X = x => 160 + 16 * (x - 3);
  const Y = y => 112 - 16 * (y - 3);
  const D = density => 32 + 256 * density / 0.9;
  const line = (x1, y1, x2, y2, stroke, width = 1) =>
    svg("line", { x1, y1, x2, y2, stroke, "stroke-width": width });
  function tick(x, y, value, anchor = "middle") {
    const label = svg("text", { x, y, "text-anchor": anchor, style: "font-size:16px" });
    label.textContent = String(value).replace("-", "−");
    return label;
  }
  function axes(label, scale, ticks) {
    const plot = svg("svg", { viewBox: "0 0 304 240", role: "img", "aria-label": label });
    for (const y of [-3, 0, 3, 6, 9]) {
      plot.append(line(32, Y(y), 288, Y(y), "#dae4ef"), tick(25, Y(y) + 5, y, "end"));
    }
    for (const x of ticks) {
      plot.append(line(scale(x), 16, scale(x), 208, "#dae4ef"), tick(scale(x), 233, x));
    }
    plot.append(line(32, 16, 32, 208, gray), line(32, 208, 288, 208, gray));
    return plot;
  }
  function densityPath(mean, variance) {
    const peak = 1 / Math.sqrt(2 * Math.PI * variance);
    const points = [];
    for (let i = 0; i <= 384; i++) {
      const y = -3 + i / 32;
      const f = peak * Math.exp(-((y - mean) ** 2) / (2 * variance));
      points.push((i ? "L" : "M") + D(f).toFixed(3) + " " + Y(y));
    }
    return points.join("");
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "gaussian-conditioning";
    const note = (...parts) => el("p", "demo-note", ...parts);
    box.append(el("h3", "", "交互实验 · 联合高斯的条件切片"),
      note("沿用上例，", math("X=Y+N"), "，其中 ", math("Y\\sim\\mathcal N(3,4)"), " 与 ",
        math("N\\sim\\mathcal N(0,v)"), " 独立，第二个参数表示方差。各量均无量纲。先拖动观测值 ",
        math("x"), "，看绿点怎样移动。再调大噪声方差 ", math("v"), "，估计值会往哪边移？"));

    const controls = el("div", "demo-controls");
    function slider(name, tex, key, min, max, step, value) {
      const input = set(el("input"), { type: "range", min, max, step, value, "aria-label": name });
      input.style.cssText = "min-height:44px;margin:0";
      const output = el("span", "demo-value");
      output.dataset.value = key;
      output.style.fontSize = "14px";
      const row = el("label", "demo-slider", el("span", "", name, " ", math(tex)), output, input);
      row.style.gridTemplateColumns = "minmax(0,1fr) 60px";
      controls.append(row);
      input.addEventListener("input", render);
      return { input, output };
    }
    const observation = slider("观测值", "x", "observation", -1, 7, 0.1, 5);
    const noise = slider("噪声方差", "v", "noise", 0.25, 8, 0.25, 1);
    const reset = set(el("button", "", "恢复例题"), { type: "button" });
    reset.style.cssText = "min-height:44px;padding:6px 12px;border:1px solid #aac3df;border-radius:8px;background:white;color:#2457a9;font-weight:600";
    reset.addEventListener("click", () => {
      for (const { input } of [observation, noise]) input.value = input.defaultValue;
      render();
    });
    const status = set(el("div", "demo-status"), { role: "status" });
    status.style.cssText = "display:flex;flex-wrap:wrap;gap:4px 12px;font-size:15px";
    function reading(label, key) {
      const out = el("span", "demo-value");
      out.style.fontSize = "16px";
      out.dataset.value = key;
      const item = el("span", "", label, " ", out);
      item.style.minWidth = "120px";
      status.append(item);
      return out;
    }
    const meanOut = reading("条件均值", "mean"), varianceOut = reading("条件方差", "variance");
    const bar = el("div", "", status, reset);
    bar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:4px";
    status.style.flex = "1 1 270px";
    box.append(controls, bar);

    const joint = axes("联合密度等高线、观测切片及条件均值", X, [-5, -1, 3, 7, 11]);
    // Transform circles in the independent coordinates ((y-3)/2, (x-y)/sqrt(v)).
    const contours = svg("g", { stroke: blue, "stroke-width": 1.8, fill: blue, "fill-opacity": 0.07 });
    for (const r of [2, 1]) contours.append(svg("circle", { r, "vector-effect": "non-scaling-stroke" }));
    const slice = line(0, 16, 0, 208, gold, 2.5);
    const dot = () => svg("circle", { r: 4.7, fill: teal, stroke: "white", "stroke-width": 1.5 });
    const center = dot(), peak = dot();
    const guide = () => set(line(32, 0, 288, 0, teal, 1.5), { "stroke-dasharray": "3 4" });
    const leftGuide = guide(), rightGuide = guide();
    joint.append(contours, slice, leftGuide, center);
    const density = axes("纵轴为目标值，横向比较边缘密度和条件密度", D, [0, 0.2, 0.4, 0.6, 0.8]);
    const marginal = svg("path", { d: densityPath(3, 4), fill: "none", stroke: gray,
      "stroke-width": 2, "stroke-dasharray": "6 4" });
    const conditional = svg("path", { fill: "none", stroke: teal, "stroke-width": 2.8 });
    density.append(rightGuide, marginal, conditional, peak);
    const charts = el("div", "demo-charts");
    charts.style.gridTemplateColumns = "repeat(auto-fit,minmax(min(100%,255px),1fr))";
    function panel(plot, horizontal, caption) {
      const title = el("div", "", "横轴 ", ...horizontal, "　纵轴 ", math("y"));
      plot.style.maxWidth = "450px";
      const legend = el("figcaption", "", ...caption);
      for (const text of [title, legend]) text.style.cssText = "font-size:14px;line-height:1.55;margin:5px 0;text-align:center";
      charts.append(el("figure", "figure", title, plot, legend));
    }
    const cut = el("span");
    panel(joint, ["观测值 ", math("x")], ["蓝色等密度线，橙色切片 ", cut]);
    panel(density, ["概率密度"], ["灰虚线为边缘密度，绿实线为条件密度。"]);
    box.append(charts,
      note("两图的纵轴都表示目标值 ", math("y"), "。把联合密度沿整个横轴积分，得到灰虚线所示的边缘密度 ",
        math("f_Y(y)"), "。如果已知 ", math("X=x"), "，就沿橙线取出一条切片，再除以它沿纵轴的积分 ",
        math("f_X(x)"), "。这样得到的", el("strong", "term-highlight", "条件密度"), "（conditional density）",
        math("f_{Y\\mid X}(y\\mid x)=\\dfrac{f_{X,Y}(x,y)}{f_X(x)}"), " 沿纵轴积分恰好为 ", math("1"), "。"),
      note("绿线的最右端对应密度峰值。两个绿点的纵坐标都是条件均值 ",
        math("3+\\dfrac{4}{4+v}(x-3)"), "。噪声越大，观测值的权重越小，条件方差 ",
        math("\\dfrac{4v}{4+v}"), " 越大，绿线沿纵向越宽。固定噪声方差时，改变观测值只会让绿线沿纵向平移。"),
      note("同一条蓝色椭圆上的联合密度处处相等。两条", el("strong", "term-highlight", "等密度线"),
        "（density contours）满足 ", math("\\dfrac{(y-3)^2}{4}+\\dfrac{(x-y)^2}{v}=c"),
        "。从内到外分别取 ", math("c=1,4"), "。这里的 ", math("c"), " 是", el("strong", "term-highlight", "马氏距离"), "（Mahalanobis distance）的平方，不能当作覆盖概率。要算覆盖概率，需对椭圆内部的联合密度积分。"),
      note("本例中，估计误差均值为零，与观测正交，因而二者不相关。仅凭正交无法断定独立。这里误差和观测还满足联合高斯条件，因而相互独立。观测值变了，误差分布仍然相同。"));

    function render() {
      const x = observation.input.valueAsNumber, v = noise.input.valueAsNumber;
      const mean = 3 + 4 * (x - 3) / (4 + v), variance = 4 * v / (4 + v);
      observation.output.replaceChildren(math(x.toFixed(1)));
      cut.replaceChildren(math("x=" + x.toFixed(1)));
      noise.output.replaceChildren(math(v.toFixed(2)));
      meanOut.replaceChildren(math(mean.toFixed(3)));
      varianceOut.replaceChildren(math(variance.toFixed(3)));
      set(contours, { transform: "matrix(32 -32 " + 16 * Math.sqrt(v) + " 0 160 112)" });
      set(slice, { x1: X(x), x2: X(x) });
      set(center, { cx: X(x), cy: Y(mean) });
      set(peak, { cx: D(1 / Math.sqrt(2 * Math.PI * variance)), cy: Y(mean) });
      for (const line of [leftGuide, rightGuide]) set(line, { y1: Y(mean), y2: Y(mean) });
      set(conditional, { d: densityPath(mean, variance) });
    }
    render();
    return box;
  };
})();

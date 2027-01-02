"use strict";
(() => {
  const id = "stat-signal-random-lti-output-psd";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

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

  const fmt = v => v.toFixed(v > 0 && v < 0.001 ? 6 : 4);

  // The spectra are even. The probe shares the same normalized x coordinate in all three rows.
  const xPosition = t => "calc(24px + (100% - 36px) * " + t + ")";
  function row(parent, name, symbol, color, max) {
    const value = el("span");
    const title = el("div", "", name, " ", math(symbol), value);
    title.style.cssText = "font-size:16px;font-weight:600;color:" + color;
    const plot = svg("svg", { viewBox: "0 0 200 80", preserveAspectRatio: "none", role: "img" });
    plot.style.cssText = "display:block;width:100%;height:76px;max-width:none;overflow:visible";
    const line = { "vector-effect": "non-scaling-stroke" };
    for (const x of [0, 50, 100, 150, 200]) {
      plot.append(svg("line", { x1: x, x2: x, y1: 0, y2: 80, stroke: "#d8e2ee", ...line }));
    }
    const curve = svg("polyline", { stroke: color, fill: "none", "stroke-width": 2.6, ...line });
    const cursor = svg("line", { y1: 0, y2: 80, stroke: "#43546b", "stroke-dasharray": "4 3", ...line });
    plot.append(svg("path", { d: "M0 0H200 M0 40H200 M0 80H200", stroke: "#c5d3e2", ...line }), curve, cursor);
    const dot = el("span");
    dot.style.cssText = "position:absolute;width:11px;height:11px;border:2px solid white;border-radius:50%;transform:translate(-50%,-50%);background:" + color;
    const frame = el("div", "", plot, dot);
    frame.style.cssText = "position:relative;margin:10px 0 12px;padding:0 12px 0 24px";
    for (const v of [0, max]) {
      const tick = el("span", "", math(String(v)));
      tick.style.cssText = "position:absolute;left:4px;transform:translateY(-50%);font-size:14px";
      tick.style.top = v ? "0" : "100%";
      frame.append(tick);
    }
    parent.append(title, frame);
    return (samples, t) => {
      const reading = samples[Math.round(t * 200)];
      const y = v => 1 - v / max;
      curve.setAttribute("points", samples.map((v, i) => i + "," + (80 * y(v)).toFixed(4)).join(" "));
      attrs(cursor, { x1: 200 * t, x2: 200 * t });
      dot.style.left = xPosition(t);
      dot.style.top = 100 * y(reading) + "%";
      value.replaceChildren(math("\\approx " + fmt(reading)));
      plot.setAttribute("aria-label", name + "，从零频到最高频，起点 " + samples[0].toFixed(4) +
        "，中点 " + samples[100].toFixed(4) + "，终点 " + samples[200].toFixed(4));
      return name + "约" + fmt(reading);
    };
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "lti-psd";
    box.append(el("h3", "", "交互实验 · 消掉零频，还剩多少功率？"),
      note("这次取相邻两拍。先把平均切到半差，比较蓝线在零频的高度和输出总功率。再把输入谱的低频偏重调成负值，看看哪种滤波器保留的功率更多。"),
      note("取零均值、无量纲的实宽平稳输入，", math("S_X=1+\\rho\\cos\\Omega"), "。这里 ",
        math("|\\rho|\\le 0.9"), "，双边谱处处为正、偶对称且可积，整周期平均值为 ", math("1"), "。"),
      note("输出 ", math("Y[n]=g\\,(X[n]+sX[n-1])/2"), "。平均取 ", math("s=1"), "，半差取 ",
        math("s=-1"), "。两拍系数绝对值之和为 ", math("|g|\\le 1"), "，系统稳定。"));

    const controls = el("div", "demo-controls");
    function slider(parent, name, symbol, min, max, step, initial) {
      const input = attrs(el("input"), { type: "range", min, max, step, value: initial, "aria-label": name });
      input.style.cssText = "min-height:44px;margin:3px 0 7px";
      const out = el("span", "demo-value");
      out.style.fontSize = "15px";
      parent.append(el("label", "demo-slider", el("span", "", name, " ", math(symbol)), out, input));
      input.addEventListener("input", render);
      return { input, out };
    }
    const tilt = slider(controls, "低频偏重", "\\rho", -0.9, 0.9, 0.1, 0.8);
    const gain = slider(controls, "整体增益", "g", -1, 1, 0.1, 1);
    let s = 1;
    const bar = el("div");
    bar.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap";
    function button(text, action) {
      const node = attrs(el("button", "", text), { type: "button" });
      node.style.cssText = "min-height:44px;padding:6px 12px;border:1px solid #aac3df;border-radius:8px;background:white;color:#2457a9;font-size:14px;font-weight:600";
      node.addEventListener("click", () => { action(); render(); });
      bar.append(node);
      return node;
    }
    const average = button("平均", () => { s = 1; });
    const difference = button("半差", () => { s = -1; });
    const reset = button("复位", () => {
      s = 1;
      for (const { input } of [tilt, gain, probe]) input.value = input.defaultValue;
    });
    reset.style.marginLeft = "auto";
    const status = attrs(el("div", "demo-status"), { role: "status" });
    status.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:4px;font-size:16px;margin-top:10px";
    const figure = el("figure", "figure");
    figure.style.cssText = "background:white;margin:10px 0;padding:10px";
    const probe = slider(figure, "读数频率", "\\Omega/\\pi", 0, 1, 0.05, 0);
    probe.input.style.width = "calc(100% - 20px)";
    probe.input.style.marginLeft = "16px";
    const inputRow = row(figure, "输入谱", "S_X", "#08735c", 2);
    const gainRow = row(figure, "功率增益", "|H|^2", "#ac500b", 1);
    const outputRow = row(figure, "输出谱", "S_Y", "#215ab0", 2);
    const ticks = el("div");
    ticks.style.cssText = "position:relative;height:21px;font-size:14px";
    ["0", "1/4", "1/2", "3/4", "1"].forEach((v, i) => {
      const tick = el("span", "", math(v));
      tick.style.cssText = "position:absolute;transform:translateX(-50%);left:" + xPosition(i / 4);
      ticks.append(tick);
    });
    const caption = el("figcaption", "", "归一化角频率 ", math("\\Omega/\\pi"), " · 双边谱只画非负频率，谱值不加倍");
    caption.style.fontSize = "14px";
    figure.append(ticks, caption);
    box.append(controls, bar, status, figure,
      note("三个圆点对应同一频率，输入谱乘以功率增益得到输出谱。中图的满刻度为 ", math("1"),
        "。取 ", math("g=1"), "，相邻两拍变化很小时，平均保留慢变化，半差将它削弱。若两拍等幅反号，平均恰好抵消，半差则保留交替分量。"),
      note("频响 ",
        math("H=g(1+se^{-j\\Omega})/2"), " 可能是复数，乘上自身共轭才得到 ",
        math("|H|^2=g^2(1+s\\cos\\Omega)/2"), "。把 ", math("g"), " 从 ", math("1"), " 改成 ",
        math("-1"), "，频响变号，输出谱不变。改成 ", math("0.5"), "，输出谱就只剩原来的四分之一。"),
      note("输入和输出都已中心化，总功率等于各自的方差。对输出谱取整周期平均，",
        math("\\cos\\Omega"), " 的平均值为 ", math("0"), "，", math("\\cos^2\\Omega"), " 的平均值为 ",
        math("1/2"), "，所以 ", math("P_Y=g^2(2+s\\rho)/4"), "。复位后切到半差，",
        math("S_Y(0)=0"), "，但其他频率仍有贡献，", math("P_Y=0.3"), "。"));

    function render() {
      const rho = Number(tilt.input.value), g = Number(gain.input.value), t = Number(probe.input.value);
      tilt.out.replaceChildren(math(rho.toFixed(1)));
      gain.out.replaceChildren(math(g.toFixed(1)));
      probe.out.replaceChildren(math(t.toFixed(2)));
      for (const [button, selected] of [[average, s === 1], [difference, s === -1]]) {
        button.setAttribute("aria-pressed", String(selected));
        button.style.background = selected ? "#2457a9" : "white";
        button.style.color = selected ? "white" : "#2457a9";
      }
      const x = [], h2 = [], y = [];
      for (let i = 0; i <= 200; i++) {
        const c = Math.cos(Math.PI * i / 200);
        x.push(1 + rho * c);
        h2.push(g * g * (1 + s * c) / 2);
        y.push(x[i] * h2[i]);
      }
      const readings = [inputRow(x, t), gainRow(h2, t), outputRow(y, t)];
      probe.input.setAttribute("aria-valuetext", t.toFixed(2) + "，" + readings.join("，"));
      const power = g * g * (2 + s * rho) / 4;
      status.replaceChildren(el("span", "", "输入功率 ", math("P_X=1")),
        el("strong", "", "输出功率 ", math("P_Y=" + String(Number(power.toFixed(5))))),
        el("span", "", "零频谱值 ", math("S_Y(0)=" + String(Number(y[0].toFixed(4))))));
    }
    render();
    return box;
  };
})();

"use strict";
(() => {
  const id = "stat-signal-spectral-detection-periodogram";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const fs = 64, N = 128, M = 128, delay = 8, count = 64;
  const df = fs / M, probe = 16 / df;
  const list = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
  const bins = fn => list(M / 2 + 1, fn);
  const fold = k => k === 0 || k === M / 2 ? 1 : 2;
  const add = (a, b) => a + b;

  function records() {
    let seed = 57;
    return list(count, () => {
      // Generate the eight prehistory values too. No zero start-up transient.
      const w = list(N + delay, () => {
        seed = seed * 16807 % 2147483647;
        return seed > 1073741823 ? 1 : -1;
      });
      return list(N, n => (w[n] + w[n + delay]) / Math.SQRT2);
    });
  }

  // Only the zero lag and the two lags ±8 contribute to the expected spectrum.
  const expected = factor => bins(k =>
    fold(k) * (1 + factor * Math.cos(2 * Math.PI * delay * k / M)) / fs);

  function estimate(inputs, L, D, hann) {
    const w = list(L, n => hann ? (1 - Math.cos(2 * Math.PI * n / L)) / 2 : 1);
    const U = w.reduce((s, x) => s + x * x, 0);
    const K = 1 + Math.floor((N - L) / D);
    const lag = w.slice(delay).reduce((s, x, n) => s + x * w[n], 0) / U;
    const re = bins(k => w.map((v, n) => v * Math.cos(2 * Math.PI * k * n / M)));
    const im = bins(k => w.map((v, n) => -v * Math.sin(2 * Math.PI * k * n / M)));
    const trials = inputs.map(x => {
      let power = 0;
      const psd = bins(() => 0);
      for (let r = 0; r < K; r++) {
        const start = r * D;
        for (let n = 0; n < L; n++) power += (w[n] * x[start + n]) ** 2;
        for (let k = 0; k < psd.length; k++) {
          let a = 0, b = 0;
          for (let n = 0; n < L; n++) {
            a += x[start + n] * re[k][n];
            b += x[start + n] * im[k][n];
          }
          psd[k] += fold(k) * (a * a + b * b) / (K * fs * U);
        }
      }
      return {psd, area: df * psd.reduce(add, 0), power: power / (K * U)};
    });
    const values = trials.map(t => t.psd[probe]);
    const mean = values.reduce(add, 0) / count;
    const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / (count - 1);
    return {L, D, K, U, lag, trials, mean, variance, expectation: expected(lag)};
  }

  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, v] of Object.entries(attrs)) node.setAttribute(key, v);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // The plotted interval excludes the two exceptional one-sided endpoints.
  function plot(node, first, second, top, desc) {
    const x = f => (20 + 75 * (f - 4) / 24) + "%";
    const y = v => 166 - 144 * v / top;
    const label = (px, py, text, anchor = "middle") =>
      svg("text", {x: px, y: py, "text-anchor": anchor}, text);
    node.setAttribute("aria-label", desc);
    node.replaceChildren(label("20%", 15, "单边 PSD (V²/Hz)", "start"), label("57.5%", 209, "频率 (Hz)"));
    for (let f = 4; f <= 28; f += 4) {
      node.append(svg("line", {x1:x(f), x2:x(f), y1:22, y2:166,
        stroke: f === 16 ? "#677890" : "#dee7f1", "stroke-dasharray":"3 3"}), label(x(f), 186, f));
    }
    for (const v of [0, top / 2, top]) {
      node.append(svg("line", {x1:x(4), x2:x(28), y1:y(v), y2:y(v), stroke:"#cedae6"}),
        label("18%", y(v) + 4, Number(v.toFixed(3)), "end"));
    }
    const area = svg("svg", {x:x(4), width:"75%", height:216, viewBox:"0 0 48 216", preserveAspectRatio:"none"});
    [first, second].forEach((values, i) => {
      const points = list(49, j => j + "," + y(values[j + 4 / df]).toFixed(5));
      area.append(svg("polyline", {points:points.join(" "), fill:"none", "stroke-width":2.2,
        stroke:i ? "#ae470d" : "#165497", "stroke-dasharray":i ? "none" : "5 3",
        "vector-effect":"non-scaling-stroke", "stroke-linejoin":"round"}));
    });
    node.append(area);
    node.append(svg("circle", {cx:x(16), cy:y(second[probe]), r:4, fill:"#ae470d", stroke:"white"}));
  }
  demos[id] = function () {
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "welch";
    box.innerHTML = `
      <style>
        [data-demo="welch"] {color:#183754;font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums}
        [data-demo="welch"] .wl-controls {display:flex;flex-wrap:wrap;gap:8px 12px;margin-top:10px}
        [data-demo="welch"] [role=group] {display:flex;gap:5px;flex:1 1 180px}
        [data-demo="welch"] button {flex:1;min-height:44px;min-width:44px;padding:4px;border:1px solid #a5bdd5;border-radius:8px;background:white;color:#194c85;font:inherit;font-weight:600}
        [data-demo="welch"] button[aria-pressed=true] {background:#2457a9;color:white}
        [data-demo="welch"] .wl-record {display:flex;align-items:center;gap:10px;margin:6px 0}
        [data-demo="welch"] .wl-record span {min-width:65px}
        [data-demo="welch"] .wl-record button {flex:none;padding:4px 10px}
        [data-demo="welch"] input {min-height:44px;margin:0;flex:1;min-width:48px;accent-color:#2457a9}
        [data-demo="welch"] .wl-params {display:flex;flex-wrap:wrap;gap:2px 16px}
        [data-demo="welch"] .demo-charts {grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
        [data-demo="welch"] .wl-panel {min-width:0;border:1px solid #d3e0ef;border-radius:10px;background:white;text-align:center;padding:6px 0}
        [data-demo="welch"] .wl-key {display:flex;justify-content:center;gap:0 12px;flex-wrap:wrap;font-size:13px}
        [data-demo="welch"] .wl-key span:first-child {color:#165497}
        [data-demo="welch"] .wl-key span:last-child {color:#a03f09}
        [data-demo="welch"] svg {display:block;width:100%;font:12px system-ui,sans-serif;fill:#1d405e}
        [data-demo="welch"] .wl-results {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr));gap:10px}
        [data-demo="welch"] table {width:100%;text-align:right;border-collapse:collapse;font:inherit}
        [data-demo="welch"] th {font-weight:600}
        [data-demo="welch"] th:first-child {text-align:left}
        [data-demo="welch"] td,[data-demo="welch"] th {padding:2px 3px;border-bottom:1px solid #d8e2ef}
        [data-demo="welch"] .demo-status {font:inherit}
        [data-demo="welch"] summary {min-height:44px;cursor:pointer;padding:10px 0;font-weight:600;color:#194c85}
        [data-demo="welch"] details div {margin:5px 0}
      </style>
      <h3>交互实验 · 平均后，谱峰变矮了？</h3>
      <div class="wl-intro"></div>
      <div class="wl-controls">
        <div role="group" aria-label="段长"><button>16 点</button><button>32 点</button><button>64 点</button></div>
        <div role="group" aria-label="分段重叠"><button>不重叠</button><button>重叠一半</button></div>
        <div role="group" aria-label="窗函数"><button>矩形窗</button><button>汉恩窗</button></div>
      </div>
      <div class="wl-record">
        <span>记录 <output></output></span><input type="range" min="1" max="64" value="1" aria-label="记录编号">
        <button data-action="reset">复位</button>
      </div>
      <div class="wl-params"></div>
      <div class="demo-charts">
        <div class="wl-panel"><strong>有限窗带来的偏差</strong>
          <div class="wl-key"><span>蓝虚线 · 真实谱</span><span>橙线 · Welch 期望</span></div>
          <svg role="img" height="216"></svg>
        </div>
        <div class="wl-panel"><strong>同一条记录的两种估计</strong>
          <div class="wl-key"><span>蓝虚线 · 整段</span><span>橙线 · Welch</span></div>
          <svg role="img" height="216"></svg>
        </div>
      </div>
      <div class="wl-focus"></div>
      <div class="wl-results">
        <table aria-label="16 赫兹处的估计量对照">
          <thead><tr><th>指标</th><th>整段</th><th>Welch</th></tr></thead><tbody></tbody>
        </table>
        <div class="demo-status" role="status" aria-atomic="true"></div>
      </div>
      <div class="wl-units"></div>
      <details><summary>怎样求期望、归一化和核对谱面积？</summary>
        <div class="wl-model"></div><div class="wl-mean"></div>
        <div class="wl-scale"></div><div class="wl-area"></div>
      </details>`;
    const math = window.ATLAS_EQUATION;
    const find = selector => box.querySelector(selector);
    const hz = v => math(v + "\\,\\mathrm{Hz}");
    const psdUnit = math("\\mathrm{V^2/Hz}");
    const fmt = v => v.toFixed(5);
    const slider = find("input");
    const groups = [...box.querySelectorAll("[role=group]")];
    const plots = box.querySelectorAll("svg");
    const inputs = records(), raw = estimate(inputs, N, N, false);
    const truth = expected(1);
    const initial = [1, 1, 1];
    let state = initial.slice(), current;

    find(".wl-intro").append("同一随机电压模型生成 64 条记录，每条 128 点，采样率 ", hz(fs),
      "。整段用矩形窗周期图。试着缩短 Welch 段长，再换记录，看哪条曲线随记录跳动。");
    find(".wl-focus").append("比较 ", hz(16), " 的谱峰。真实单边密度为 ", math("0.0625\\,\\mathrm{V^2/Hz}"),
      "。图中各点按频格连线，单次估计图的纵轴自动缩放。");
    find(".wl-units").append("样本均值和样本方差来自 64 条记录，方差分母为 63。方差单位为 ",
      math("(\\mathrm{V^2/Hz})^2"), "，其余表值用 ", psdUnit, "。理论期望由模型计算。");
    find(".wl-model").append("取 ", math("X[n]=(W[n]+W[n-8])/\\sqrt{2}"),
      "。驱动 ", math("W[n]"), " 各拍独立，等概率取 ", math("W[n]=\\pm1\\,\\mathrm V"),
      "。模拟用固定种子 57，含前置八拍，不去均值。输出 ", math("X[n]"), " 的自相关仅在零拍和正负八拍非零，分别为 ",
      math("1"), " 和 ", math("1/2"), " 伏平方。");
    find(".wl-scale").append("实窗能量 ", math("U=\\sum_n w[n]^2"), "。各段分别补零到 128 点，双边密度为 ",
      math("|X_w|^2/(f_s U)"), "。合并负频时，直流与 ", hz(32), " 保持原值，其余正频格加倍，再按段平均功率。",
      "格距 ", hz(df), "。谱面积用全部 65 格求和乘格距，应等于各段窗平方加权均方值的平均，通常不同于全记录等权均方值。");
    function render(recalculate) {
      const [length, overlap, hann] = state;
      const L = [16,32,64][length], D = overlap ? L / 2 : L;
      const idx = slider.valueAsNumber - 1;
      if (recalculate) {
        current = estimate(inputs, L, D, hann);
        groups.forEach((group, i) => [...group.children].forEach((b, j) =>
          b.setAttribute("aria-pressed", String(state[i] === j))));
        find(".wl-params").replaceChildren(math("L=" + L), math("D=" + D), math("K_s=" + current.K),
          math("U=" + Math.round(current.U)), "主瓣首零间宽度", hz((hann ? 4 : 2) * fs / L));
        plot(plots[0], truth, current.expectation, 0.08,
          "单边谱。16 赫兹处真值 0.0625，所选 Welch 期望 " + fmt(current.expectation[probe]));
        find(".wl-mean").replaceChildren("真实双边谱为 ", math("[1+\\cos(2\\pi 8 f/f_s)]/f_s"),
          "。展开加窗模平方，八拍交叉项仅保留窗内配对。把余弦项乘以 ",
          math("C_8=\\sum_{n=8}^{L-1}w[n]w[n-8]/U"),
          " 即得双边期望。本次 ", math("C_8\\approx " + fmt(current.lag)),
          "。汉恩窗用周期型。各段期望相同，平均后仍保留窗引入的偏差。");
      }
      const one = raw.trials[idx], many = current.trials[idx];
      const top = Math.ceil(Math.max(...one.psd, ...many.psd) / 0.04) * 0.04 || 0.04;
      find("output").textContent = (idx + 1) + "/64";
      plot(plots[1], one.psd, many.psd, top, "第 " + (idx + 1) + " 条记录。16 赫兹处整段 " +
        fmt(one.psd[probe]) + "，Welch " + fmt(many.psd[probe]));
      const rows = [
        ["本次", e => e.trials[idx].psd[probe]],
        ["理论期望", e => e.expectation[probe]],
        ["偏差", e => e.expectation[probe] - truth[probe]],
        ["样本均值", e => e.mean],
        ["样本方差", e => e.variance]
      ];
      const body = find("tbody");
      body.replaceChildren();
      for (const [label, value] of rows) {
        const row = body.insertRow();
        const name = document.createElement("th");
        name.scope = "row";
        name.textContent = label;
        row.append(name);
        for (const e of [raw, current]) {
          const val = value(e);
          row.insertCell().append(math(val.toFixed(label === "样本方差" ? 6 : 5)));
        }
      }
      const difference = Math.abs(many.psd[probe] - truth[probe]) - Math.abs(one.psd[probe] - truth[probe]);
      const result = Math.abs(difference) < 1e-12 ? "相同" : difference < 0 ? "更小" : "更大";
      find(".demo-status").replaceChildren("第 " + (idx + 1) + " 条记录在这个频点，Welch 的绝对误差" + result +
        "。样本方差较小，也不能保证每次更准。复位后对比第 1 和第 7 条。", document.createElement("br"),
        "段越短，主瓣越宽，本例的期望谱越难显出峰谷。固定窗和段长，重叠不改变期望。重叠段共享数据，即使不重叠，相邻段也可能相关。");
      find(".wl-area").replaceChildren("本条 Welch 谱面积 ", math(many.area.toFixed(6) + "\\,\\mathrm{V^2}"),
        "，分段加权均方的平均 ", math(many.power.toFixed(6) + "\\,\\mathrm{V^2}"),
        "，整段均方 ", math(one.power.toFixed(6) + "\\,\\mathrm{V^2}"), "。");
    }
    box.querySelectorAll("button").forEach(b => b.type = "button");
    groups.forEach((group, i) => [...group.children].forEach((b, j) => {
      b.addEventListener("click", () => { state[i] = j; render(true); });
    }));
    slider.addEventListener("input", () => render(false));
    find("[data-action=reset]").addEventListener("click", () => {
      state = initial.slice();
      slider.value = "1";
      render(true);
    });
    render(true);
    return box;
  };
})();

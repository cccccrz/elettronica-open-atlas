"use strict";
(() => {
  const id = "dsp-dft-fft-spectral-leakage";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const fs = 128;
  const records = [[32, 32], [32, 64], [64, 64]];
  const tones = [[32], [34], [30, 34]];
  const cos = (cycles) => Math.cos(2 * Math.PI * cycles);

  function spectrum(frequencies, hann, L) {
    let sum = 0;
    const samples = Array.from({length: L}, (_, n) => {
      const w = hann ? (1 - cos(n / L)) / 2 : 1;
      sum += w;
      const x = cos(frequencies[0] * n / fs);
      return w * (frequencies.length === 1 ? x : x - cos(frequencies[1] * n / fs));
    });
    // The padded tail contributes zero. Only the observed window enters the gain.
    function amplitude(f) {
      let re = 0, im = 0;
      for (let n = 0; n < L; n++) {
        const angle = 2 * Math.PI * n * f / fs;
        re += samples[n] * Math.cos(angle);
        im -= samples[n] * Math.sin(angle);
      }
      return Math.hypot(re, im) * (f === 0 || f === fs / 2 ? 1 : 2) / sum;
    }
    return {sum, amplitude};
  }

  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  demos[id] = function () {
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "dft-window";
    box.innerHTML = `
      <style>
        [data-demo="dft-window"] {color:#183754;font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums}
        [data-demo="dft-window"] .dw-row {display:flex;gap:5px;margin:6px 0}
        [data-demo="dft-window"] button {flex:1;min-width:0;min-height:44px;padding:3px;border:1px solid #9db7d0;border-radius:7px;background:white;color:#184881;font:inherit;font-weight:600;line-height:1.3}
        [data-demo="dft-window"] button[aria-pressed=true] {background:#2457a9;color:white}
        [data-demo="dft-window"] .dw-window {flex:2;display:flex;gap:5px}
        [data-demo="dft-window"] .dw-plot {background:white;border:1px solid #cadcf1;border-radius:9px;padding:8px 0;margin:10px 0}
        [data-demo="dft-window"] .dw-plot > svg {display:block;width:100%;font:13px system-ui,sans-serif;fill:#183754}
        [data-demo="dft-window"] .dw-legend {display:flex;justify-content:center;gap:5px 15px;flex-wrap:wrap;padding:0 6px}
        [data-demo="dft-window"] .dw-values {display:grid;grid-template-columns:repeat(4,1fr);text-align:center;margin-top:6px;border-top:1px solid #c2d5ed;padding-top:6px}
        [data-demo="dft-window"] .demo-status {font:inherit;padding:9px}
        [data-demo="dft-window"] summary {cursor:pointer;color:#2457a9;font-weight:600;min-height:44px;padding:10px 0}
        [data-demo="dft-window"] .dw-tip {margin-top:8px}
      </style>
      <h3>交互实验 · 同样是 64 点，能分开两个音吗？</h3>
      <div class="dw-input"></div>
      <div class="dw-row" role="group" aria-label="输入信号">
        <button>32 Hz</button><button>34 Hz</button><button>双音</button>
      </div>
      <div class="dw-row" role="group" aria-label="实测与变换长度">
        <button>实测 32 点</button><button>32 点补至 64 点</button><button>实测 64 点</button>
      </div>
      <div class="dw-row">
        <div class="dw-window" role="group" aria-label="窗函数"><button>矩形窗</button><button>汉恩窗</button></div>
        <button data-action="reset">复位</button>
      </div>
      <div class="dw-plot">
        <div class="dw-legend">
          <span style="color:#175a98">蓝线 · 有限记录的频谱</span>
          <span style="color:#9b430c">橙点 · DFT 读数</span>
          <span>虚线 · 输入频率</span>
        </div>
      </div>
      <div class="demo-status" role="status" aria-atomic="true">
        <div class="dw-summary"></div>
        <div class="dw-values"></div>
        <div>短横线表示该处没有频点。读数单位为伏，保留三位小数。</div>
      </div>
      <div class="dw-tip"></div>
      <details><summary>怎样校准幅度和核对两个端点？</summary>
        <div class="dw-gain"></div>
        <div class="dw-ends"></div>
      </details>`;
    const math = window.ATLAS_EQUATION;
    const find = selector => box.querySelector(selector);
    find(".dw-input").append("采样率 ", math("f_s=128\\,\\mathrm{Hz}"),
      "。每个音都是峰值为 ", math("1\\,\\mathrm V"), " 的余弦。双音取 ",
      math("30\\,\\mathrm{Hz}"), " 的余弦减去 ", math("34\\,\\mathrm{Hz}"),
      " 的余弦，相减前两个余弦的初相均为零。先给实测段加窗，再按需补零。汉恩窗用周期型。");
    const gain = document.createElement("strong");
    gain.className = "term-highlight";
    gain.textContent = "相干增益";
    find(".dw-gain").append("对实测的 ", math("L"), " 点求窗权重和 ",
      math("S=\\sum_{n=0}^{L-1}w[n]"), "。矩形窗和周期型汉恩窗的", gain, "（coherent gain）",
      math("S/L"), " 分别为 ", math("1"), " 和 ", math("1/2"),
      "。图中只画单边幅度谱的内部区间，读数为 ", math("2|X_w(f)|/S"),
      "。直流与奈奎斯特点各自与自身配对，只取 ", math("|X_w(f)|/S"),
      "。要从读数估计一个音的幅度，须对准频率，且其他音及负频镜像的影响可忽略。");

    const plot = svg("svg", {height: 250, role: "img"});
    find(".dw-plot").append(plot);
    const x = f => (12 + 82 * (f - 16) / 32) + "%";
    const label = (px, y, text, anchor = "middle") =>
      svg("text", {x: px, y, "text-anchor": anchor}, text);
    const summary = find(".dw-summary");
    const values = find(".dw-values");
    const ends = find(".dw-ends");
    const tip = find(".dw-tip");
    const groups = [...box.querySelectorAll("[role=group]")];
    const initial = [1, 0, 0];
    let state = initial.slice();

    function render() {
      const [tone, record, hann] = state;
      const frequencies = tones[tone];
      const [L, N] = records[record];
      const df = fs / N;
      const width = (hann ? 4 : 2) * fs / L;
      const {sum, amplitude} = spectrum(frequencies, hann, L);
      const bins = Array.from({length: N / 2 + 1}, (_, k) => amplitude(k * df));
      const dual = frequencies.length === 2;
      const top = dual ? 2 : 1;
      const y = a => 198 - 164 * a / top;
      groups.forEach((group, i) => [...group.children].forEach((button, j) =>
        button.setAttribute("aria-pressed", String(state[i] === j))));

      plot.replaceChildren(label(x(16), 17, "单边幅度 (V)", "start"), label("53%", 244, "频率 (Hz)"));
      for (const f of [16, 24, 32, 40, 48]) {
        plot.append(svg("line", {x1: x(f), x2: x(f), y1: 34, y2: 198, stroke: "#dce6f0"}),
          label(x(f), 222, f));
      }
      for (const v of [0, top / 2, top]) {
        plot.append(svg("line", {x1: x(16), x2: x(48), y1: y(v), y2: y(v), stroke: "#c4d4e4"}),
          label("10%", y(v) + 4, v, "end"));
      }
      for (const f of frequencies) {
        plot.append(svg("line", {x1: x(f), x2: x(f), y1: 24, y2: 198,
          stroke: "#48586a", "stroke-width": 1.5, "stroke-dasharray": "5 4"}));
      }
      // Sample the continuous-frequency transform directly, independently of N.
      const curve = svg("svg", {x: x(16), y: 0, width: "82%", height: 250,
        viewBox: "0 0 512 250", preserveAspectRatio: "none"});
      const points = Array.from({length: 513}, (_, i) => i + "," + y(amplitude(16 + i / 16)).toFixed(5));
      curve.append(svg("polyline", {points: points.join(" "), fill: "none", stroke: "#175a98",
        "stroke-width": 2.3, "vector-effect": "non-scaling-stroke"}));
      plot.append(curve);
      for (let f = 16; f <= 48; f += df) {
        const a = bins[f / df];
        plot.append(svg("circle", {cx: x(f), cy: y(a), r: 4.3, fill: "#b94d09", stroke: "white",
          "stroke-width": 1.2, "data-f": f, "data-amplitude": a}));
      }

      const hz = v => math(v + "\\,\\mathrm{Hz}");
      summary.replaceChildren(math("L=" + L), "，实测时长 ", math("L/f_s=" + (L / fs) + "\\,\\mathrm{s}"), "，", math("N=" + N),
        " 点变换。格距 ", math("\\Delta f=" + df + "\\,\\mathrm{Hz}"),
        "，窗谱主瓣宽度（两侧首零之间）", hz(width), "。");
      values.replaceChildren();
      const readings = [];
      for (const f of [30, 32, 34, 36]) {
        const cell = document.createElement("div");
        const a = bins[f / df];
        cell.append(hz(f), document.createElement("br"), a === undefined ? "–" : math(a.toFixed(3)));
        values.append(cell);
        if (a !== undefined) readings.push(f + " 赫兹处 " + a.toFixed(3) + " 伏");
      }
      plot.setAttribute("aria-label", "单边幅度谱局部，输入频率 " + frequencies.join(" 和 ") +
        " 赫兹，格距 " + df + " 赫兹。" + readings.join("，"));
      ends.replaceChildren("本次 ", math("S=" + Math.round(sum)), "。直流读数 ",
        math(bins[0].toFixed(5) + "\\,\\mathrm V"), "，", hz(fs / 2), " 处读数 ",
        math(bins[N / 2].toFixed(5) + "\\,\\mathrm V"), "。");

      if (dual) {
        tip.replaceChildren(L === 32
          ? "两音之间的读数反而最高。给 32 个样本补零，只会在同一条蓝线上多读几个点。再改为实测 64 点。"
          : "两音之间出现了谷。切回补零方案，格距相同，但实测时间减半，窗谱主瓣宽了一倍。",
          " 两音先按相位叠加，再取模并校准，读数可能超过单个音的峰值。能否分开还受相位、强弱和噪声影响。");
      } else if (tone === 0) {
        tip.replaceChildren("音调对准原来的格点。选实测 32 点，矩形窗的其他格恰落在零点上。换汉恩窗，注意主瓣变宽、远旁瓣变低，邻格的读数来自同一个音。");
      } else {
        tip.replaceChildren(record === 0
          ? "音调在两格正中，橙点错过了峰顶，这就是栅栏效应。补到 64 点，再看蓝线变了没有。"
          : record === 1
            ? "新增的格点对准了音调。蓝线和窗谱主瓣宽度都没变，补零只细化网格。切到双音试试。"
            : "格距与补到 64 点相同。实测时长翻倍，窗谱主瓣才缩窄到原来的一半。切到双音比较。");
      }
    }

    box.querySelectorAll("button").forEach(b => b.type = "button");
    groups.forEach((group, i) => [...group.children].forEach((button, j) => {
      button.addEventListener("click", () => { state[i] = j; render(); });
    }));
    find("[data-action=reset]").addEventListener("click", () => {
      state = initial.slice();
      render();
    });
    render();
    return box;
  };
})();

"use strict";
(() => {
  const id = "signal-systems-frequency-analysis-complex-eigenfunction";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const systems = [
    {name: "两点平均", h: [1/2, 1/2], taps: "(1/2,1/2)", formula: "H=(1+e^{-j\\Omega})/2"},
    {name: "三点平均", h: [1/3, 1/3, 1/3], taps: "(1,1,1)/3", formula: "H=e^{-j\\Omega}(1+2\\cos\\Omega)/3"},
    {name: "延迟两拍", h: [0, 0, 1], taps: "(0,0,1)", formula: "H=e^{-2j\\Omega}"}
  ];
  const clean = x => Math.abs(x) < 1e-12 ? 0 : x;
  const fmt = x => x.toFixed(3);
  function frequency(q) {
    if (!q) return "0";
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const d = gcd(q, 24);
    return (q === d ? "" : q/d) + "\\pi" + (d === 24 ? "" : "/" + 24/d);
  }

  function response(h, q) {
    const omega = q * Math.PI / 24;
    const x = n => Math.cos(omega * n);
    const sum = fn => clean(h.reduce((s, c, k) => s + c * fn(k), 0));
    const re = sum(x), im = sum(k => -Math.sin(omega * k));
    // Snap roundoff at the axes before choosing the principal angle in (-π,π].
    const gain = Math.hypot(re, im);
    const phase = gain ? Math.atan2(im, re) : null;
    const samples = Array.from({length: 12}, (_, n) => [clean(x(n)), sum(k => x(n-k))]);
    return {re, im, gain, phase, samples};
  }

  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function plane({re, im, gain, phase}) {
    const g = svg("svg", {role: "img", viewBox: "0 0 212 200",
      "aria-label": "频率响应复平面，实部 " + fmt(re) + "，虚部 " + fmt(im) + "，虚线为单位圆"});
    const x = 106 + 77*re, y = 100 - 77*im;
    g.append(
      svg("circle", {cx: 106, cy: 100, r: 77, fill: "none", stroke: "#9eb1c9", "stroke-dasharray": "4 3"}),
      svg("path", {d: "M12 100H200l-5 -3m5 3l-5 3 M106 192V8l-3 5m3 -5l3 5", fill: "none", stroke: "#7189a4"}),
      svg("text", {x: 190, y: 89}, "Re"), svg("text", {x: 114, y: 15}, "Im"),
      svg("text", {x: 190, y: 117}, "1"), svg("text", {x: 6, y: 117}, "−1")
    );
    if (gain) {
      g.append(svg("line", {x1: 106, y1: 100, x2: x, y2: y, stroke: "#774097", "stroke-width": 2.5}));
      if (phase) {
        const radius = Math.min(20, 77*gain);
        const end = (106 + radius*Math.cos(phase)) + " " + (100 - radius*Math.sin(phase));
        g.append(svg("path", {d: "M" + (106 + radius) + " 100A" + radius + " " + radius + " 0 0 " + (phase > 0 ? 0 : 1) + " " + end,
          stroke: "#774097", fill: "none", "stroke-width": 1.6}));
      }
    }
    g.append(svg("circle", {cx: x, cy: y, r: 4.5, fill: "#774097"}));
    return g;
  }

  function waves(samples) {
    const g = svg("svg", {role: "img", height: 200, width: "100%", "aria-label":
      "第 0 至 11 拍。" + ["输入", "输出"].map((name, i) =>
        name + " " + samples.map(pair => fmt(pair[i])).join("，")).join("。")});
    // Percentage x-coordinates keep labels at their native size on narrow screens.
    const pos = n => (14 + n*7.3) + "%";
    ["#165d9c", "#ac460b"].forEach((color, row) => {
      const mid = 48 + 91*row;
      for (const v of [1, 0, -1]) {
        const y = mid - 35*v;
        g.append(svg("line", {x1: "11%", x2: "98%", y1: y, y2: y, stroke: v ? "#e3eaf2" : "#869aae"}),
          svg("text", {x: "9%", y: y+4, "text-anchor": "end"}, v < 0 ? "−1" : v));
      }
      samples.forEach((pair, n) => {
        const x = pos(n), y = mid - 35*pair[row];
        g.append(svg("line", {x1: x, x2: x, y1: mid, y2: y, stroke: color, "stroke-width": 2}),
          svg("circle", {cx: x, cy: y, r: 3.6, fill: color}));
        if (row && n % 2 === 0) g.append(svg("text", {x, y: 194, "text-anchor": "middle"}, n));
      });
    });
    g.append(svg("text", {x: "95%", y: 194, "text-anchor": "middle"}, "n"));
    return g;
  }

  demos[id] = function () {
    const math = window.ATLAS_EQUATION;
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "lti-phase";
    box.innerHTML = `
      <style>
        [data-demo="lti-phase"] {font:14px/1.65 system-ui,sans-serif;color:#183754;font-variant-numeric:tabular-nums}
        [data-demo="lti-phase"] .lp-row {display:flex;gap:6px;margin:8px 0}
        [data-demo="lti-phase"] button {flex:1;min-height:44px;min-width:0;padding:3px;background:white;border:1px solid #99b5d2;border-radius:8px;color:#194780;font:inherit;line-height:1.3;font-weight:600}
        [data-demo="lti-phase"] button[aria-pressed=true] {background:#2457a9;color:white}
        [data-demo="lti-phase"] label {display:flex;align-items:center;flex-wrap:wrap;gap:0 12px}
        [data-demo="lti-phase"] :is(input,button) {scroll-margin-top:80px}
        [data-demo="lti-phase"] .lp-frequency {flex:0 0 190px}
        [data-demo="lti-phase"] .lp-jump {gap:clamp(0px,25% - 55px,6px)}
        [data-demo="lti-phase"] .lp-jump button {min-width:44px}
        [data-demo="lti-phase"] input {flex:1 0 120px;min-height:44px;min-width:0;width:100%;margin:0;accent-color:#2457a9}
        [data-demo="lti-phase"] .lp-plots {display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
        [data-demo="lti-phase"] .lp-plots>div {flex:1 0 210px;text-align:center;border:1px solid #cadcf1;background:white;border-radius:10px;padding:7px 0}
        [data-demo="lti-phase"] .lp-plots>div+div {flex:4 0 230px;max-width:100%}
        [data-demo="lti-phase"] svg {display:block;height:200px;width:100%;font:13px system-ui,sans-serif;fill:#314e6d}
        [data-demo="lti-phase"] .demo-status {display:flex;flex-wrap:wrap;justify-content:space-around;gap:3px 15px;font:inherit;padding:8px}
        [data-demo="lti-phase"] .lp-note {border-top:1px solid #d4e2f3;margin-top:8px;padding-top:8px}
      </style>
      <h3>交互实验 · 一个复数怎样决定每一拍？</h3>
      <div class="lp-intro"></div>
      <div class="lp-row lp-systems" role="group" aria-label="选择系统"></div>
      <label><span class="lp-frequency"></span><input type="range" min="0" max="24" step="1" value="12" aria-label="数字角频率"></label>
      <div class="lp-row lp-jump"><button type="button">复位</button></div>
      <div class="lp-formula"></div>
      <div class="lp-plots">
        <div><b style="color:#774097">响应点</b> · 虚线为单位圆</div>
        <div><b style="color:#165d9c">上图 · 输入</b>　<b style="color:#ac460b">下图 · 输出</b></div>
      </div>
      <div class="demo-status" role="status" aria-atomic="true"></div>
      <div class="lp-check"></div>
      <div class="lp-note"></div>
    `;
    const get = selector => box.querySelector(selector);
    const slider = get("input");
    let index = 0;
    get(".lp-intro").append("实系数有限冲激响应（FIR）系统的输入 ", math("x[n]=\\cos(\\Omega n)"),
      " 在所有整数时刻都存在。图中截取稳态的 12 拍，计算时保留负时刻输入。若从第 0 拍才接通，开头几拍可能不同。");
    const presets = systems.map(({name}, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.onclick = () => { index = i; update(); };
      get(".lp-systems").append(button);
      return button;
    });
    const reset = get(".lp-jump button");
    reset.onclick = () => { index = 0; slider.value = "12"; update(); };
    for (const q of [0, 12, 16, 24]) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", frequency(q).replace("\\pi", "π") + " 弧度每样本");
      button.append(math(frequency(q)));
      button.onclick = () => { slider.value = q; update(); };
      reset.before(button);
    }

    function update() {
      const q = Number(slider.value);
      const {h, taps, formula} = systems[index];
      const r = response(h, q);
      const {re, im, gain, phase, samples} = r;
      presets.forEach((b, i) => b.setAttribute("aria-pressed", String(index === i)));
      slider.setAttribute("aria-valuetext", frequency(q).replace("\\pi", "π") + " 弧度每样本");
      get(".lp-frequency").replaceChildren("角频率 ", math("\\Omega=" + frequency(q)), " 弧度/样本");
      get(".lp-formula").replaceChildren("从第 0 拍起的系数为 ", math(taps), "，记 ", math("H=H(e^{j\\Omega})"), "，则 ", math(formula), "。");
      const plots = get(".lp-plots");
      plots.querySelectorAll("svg").forEach(g => g.remove());
      plots.firstElementChild.append(plane(r));
      plots.lastElementChild.append(waves(samples));
      const status = get(".demo-status");
      status.replaceChildren(math("H\\approx " + fmt(re) + (im < 0 ? "-" : "+") + fmt(Math.abs(im)) + "j"),
        math("|H|\\approx " + fmt(gain)), phase === null ? "相位无定义" :
          math("\\arg H\\approx " + fmt(phase) + "\\,\\mathrm{rad}"));

      const check = get(".lp-check");
      check.replaceChildren("橙色样本由卷积逐拍算出，", math("y[n]=\\sum_k h[k]x[n-k]"), "。");
      if (gain) {
        check.append("也可用 ", math("y[n]=|H|\\cos(\\Omega n+\\arg H)"),
          " 核对。写成 ", math("H=a+jb"), "，则 ",
          math("y[0]=a\\approx " + fmt(samples[0][1])), "，",
          math("y[1]=a\\cos\\Omega-b\\sin\\Omega\\approx " + fmt(samples[1][1])), "。");
      } else {
        check.append("平均窗口内恰好相消，", math("H=0"), "，每拍输出都是零。原点没有方向。");
      }
      const note = get(".lp-note");
      note.replaceChildren();
      if (q === 0 || q === 24) {
        note.append(q ? "奈奎斯特频率下 " : "直流时 ", math(q ? "x[n]=(-1)^n" : "x[n]=1"),
          "，正弦分量在每一拍都为零。此时响应是实数，直接算 ", math("y[n]=H x[n]"), "。");
      }
      if (index === 2) {
        note.append("延迟两拍始终给出 ", math("y[n]=x[n-2]"), "。展开相位为 ", math("-2\\Omega"),
          "，主值取在 ", math("(-\\pi,\\pi]"), "。", q >= 12 ?
            "这里加一整圈得到主值，时间方向没有改变。" : "用滑块在半个奈奎斯特频率附近观察主值折返。");
      } else if (index === 1) {
        note.append("在 ", math("\\Omega=2\\pi/3"), " 处实因子过零。越过后它变成负数，",
          "模取绝对值，相位在 ", math("-\\Omega"), " 上再加 ", math("\\pi"), "。");
      } else {
        note.append("试着切换到三点平均并选 ", math("2\\pi/3"), "，再比较相邻两档。单个频率的相角无法确定整个系统的时延。");
      }
    }
    slider.oninput = update;
    update();
    return box;
  };
})();

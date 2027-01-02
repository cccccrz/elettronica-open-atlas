"use strict";
(() => {
  const id = "stat-signal-random-signals-autocovariance";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const fs = 8;
  const math = tex => window.ATLAS_EQUATION(tex);
  const volts2 = x => math(x.toFixed(4) + "\\,\\mathrm{V^2}");
  const hz = x => math(x + "\\,\\mathrm{Hz}");
  function model(mu, a, v, B) {
    const mass = mu * mu;
    const cov = k => v * a ** Math.abs(k);
    const density = f => v * (1 - a * a) / (fs * (1 + a * a - 2 * a * Math.cos(2 * Math.PI * f / fs)));
    // Integrate the continuous part over [-B,B] by the tangent half-angle substitution.
    const t = Math.PI * B / fs;
    const area = 2 * v / Math.PI * Math.atan2((1 + a) * Math.sin(t), (1 - a) * Math.cos(t));
    return {cov, density, mass, area};
  }

  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const label = (x,y,text,anchor = "middle") => svg("text", {x,y,"text-anchor":anchor}, text);
  const line = (x1,y1,x2,y2,stroke = "#d6e0eb") => svg("line", {x1,y1,x2,y2,stroke});
  const x = fraction => (17 + 77 * fraction) + "%";
  function axes(plot, title, unit, ticks, y) {
    plot.replaceChildren(label(x(0),16,title,"start"), label(x(0.5),208,unit));
    for (const v of ticks) {
      plot.append(line(x(0),y(v),x(1),y(v),v === 0 ? "#74879b" : "#d6e0eb"),
        label("13%",y(v)+4,String(v).replace("-", "−"),"end"));
    }
  }

  function drawLags(plot, {cov, mass}) {
    const y = v => 126 - 22 * v;
    axes(plot, "相关值 (V²)", "延迟（拍）", [-2,0,2,4], y);
    for (let k = -6; k <= 6; k++) {
      const px = x((k + 6) / 12);
      const c = cov(k), r = c + mass;
      if (k % 2 === 0) plot.append(label(px,188,String(k).replace("-", "−")));
      plot.append(line(px,y(c),px,y(r),"#899aaa"),
        svg("circle",{cx:px, cy:y(r), r:4.7, fill:"none", stroke:"#b4480c", "stroke-width":2}),
        svg("circle",{cx:px, cy:y(c), r:2.8, fill:"#175b9c"}));
    }
    plot.setAttribute("aria-label","实值偶函数，延迟负六到六拍。协方差与自相关分别在零拍为 " +
      cov(0) + " 和 " + (cov(0)+mass) + " 平方伏，各拍差 " + mass + " 平方伏。");
  }

  function drawDensity(plot, {density}, B) {
    const peak = Math.max(density(0), density(4));
    const top = Math.max(0.5, Math.ceil(peak * 2) / 2);
    const y = d => 170 - 140 * d / top;
    axes(plot, "双边连续谱 (V²/Hz)", "频率 (Hz)", [0, top/2, top], y);
    for (let f = -4; f <= 4; f += 2) {
      const px = x((f + 4) / fs);
      plot.append(line(px,30,px,170), label(px,188,String(f).replace("-", "−")));
    }
    const curve = svg("svg", {x:x(0), width:"77%", height:216, viewBox:"0 0 256 216", preserveAspectRatio:"none"});
    const points = Array.from({length:257}, (_, i) => i + "," + y(density(i / 32 - 4)).toFixed(5));
    if (B > 0) {
      const left = 128 - 32 * B, right = 128 + 32 * B;
      curve.append(svg("polygon", {fill:"#b1e3d2",
        points:[left + ",170", ...points.slice(left, right+1), right + ",170"].join(" ")}));
    }
    curve.append(svg("polyline", {points:points.join(" "), fill:"none", stroke:"#0c705e",
      "stroke-width":2.4, "vector-effect":"non-scaling-stroke"}));
    plot.append(curve);
    plot.setAttribute("aria-label","仅画连续谱。零频密度 " + density(0).toFixed(5) +
      " 平方伏每赫兹。绿色区域为正负 " + B + " 赫兹以内。");
  }
  demos[id] = function () {
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "wss-mean";
    box.innerHTML = `
      <style>
        [data-demo="wss-mean"] {color:#183754;font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums}
        [data-demo="wss-mean"] .demo-controls {margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr))}
        [data-demo="wss-mean"] input {min-height:44px;margin:0}
        [data-demo="wss-mean"] output {font-size:15px}
        [data-demo="wss-mean"] .wm-row {display:flex;flex-wrap:wrap;align-items:center;gap:5px 8px;margin:6px 0}
        [data-demo="wss-mean"] button {min-height:44px;min-width:44px;padding:5px 10px;border:1px solid #a5bdd5;border-radius:8px;background:white;color:#194c85;font:inherit;font-weight:600}
        [data-demo="wss-mean"] button[aria-pressed=true] {background:#2457a9;color:white}
        [data-demo="wss-mean"] .demo-charts {grid-template-columns:repeat(auto-fit,minmax(min(100%,254px),1fr))}
        [data-demo="wss-mean"] .wm-panel {min-width:0;background:white;border:1px solid #cedeed;border-radius:10px;text-align:center;padding:8px 0}
        [data-demo="wss-mean"] svg {display:block;width:100%;font:13px system-ui,sans-serif;fill:#173655}
        [data-demo="wss-mean"] .demo-status {font:inherit}
        [data-demo="wss-mean"] .wm-power {display:flex;flex-wrap:wrap;gap:5px 16px;font-weight:600}
        [data-demo="wss-mean"] summary {cursor:pointer;color:#194c85;min-height:44px;padding:10px 0;font-weight:600}
        [data-demo="wss-mean"] details div {margin-bottom:5px}
      </style>
      <h3>交互实验 · 正相关，还是直流偏置？</h3>
      <div class="wm-intro"></div>
      <div class="demo-controls"></div>
      <div class="wm-row">
        <button data-action="center">去均值</button>
        <button data-action="flip">均值反号</button>
        <button data-action="reset">复位</button>
      </div>
      <div class="wm-total"></div>
      <div class="demo-charts">
        <div class="wm-panel">
          <div><span style="color:#175b9c">● 自协方差</span>　<span style="color:#a23e08">○ 自相关</span></div>
          <svg height="216" role="img"></svg>
          <div class="wm-lag"></div>
        </div>
        <div class="wm-panel">
          <div>阴影为带内连续谱，直流谱线另计</div>
          <svg height="216" role="img"></svg>
          <div class="wm-zero"></div>
        </div>
      </div>
      <div class="wm-ratios"></div>
      <div class="wm-row" role="group" aria-label="以零频为中心的频带半宽"></div>
      <div class="demo-status" role="status">
        <div class="wm-power"></div>
        <div class="wm-explain"></div>
      </div>
      <details>
        <summary>从所有延迟到连续谱与直流谱线</summary>
        <div class="wm-model"></div><div class="wm-density"></div><div class="wm-mass"></div>
      </details>`;
    const find = sel => box.querySelector(sel);
    find(".wm-intro").append("实值广义平稳电压 ", math("X[n]=\\mu+Z[n]"), "，其中 ",
      math("Z[n]"), " 为零均值、方差为 ", math("v"), " 的一阶自回归过程，系数为 ", math("a"),
      "。先将均值反号，再去均值，比较两种一拍相关读数。");
    function slider(title, symbol, min, max, step, initial) {
      const row = document.createElement("label");
      row.className = "demo-slider";
      const text = document.createElement("span");
      text.append(title, " ", math(symbol));
      const out = document.createElement("output");
      out.className = "demo-value";
      const input = document.createElement("input");
      Object.assign(input, {type:"range", min, max, step, defaultValue:initial});
      input.setAttribute("aria-label", title);
      input.addEventListener("input", render);
      row.append(text, out, input);
      find(".demo-controls").append(row);
      return {input, out};
    }
    const mean = slider("均值（伏）", "\\mu", -1.5, 1.5, 0.5, 1);
    const variance = slider("方差（平方伏）", "v", 0, 2, 0.5, 1);
    const memory = slider("递推系数", "a", -0.8, 0.8, 0.1, -0.5);
    const plots = box.querySelectorAll("svg");
    let B = 1;
    const band = find("[role=group]");
    band.append("频带 ", math("[-B,B]"), " 的半宽");
    const choices = [4, 1, 0.25, 0].map(value => {
      const btn = document.createElement("button");
      btn.append(hz(value));
      btn.addEventListener("click", () => { B = value; render(); });
      band.append(btn);
      return {value,btn};
    });

    find(".wm-model").append("取因果平稳解 ", math("Z[n]=aZ[n-1]+W[n]"), "，",
      math("|a|<1"), "。零均值白噪声 ", math("W[n]"), " 的方差随参数调整为 ",
      math("v(1-a^2)"), "。于是 ", math("C_X[k]=v a^{|k|}"), "，",
      math("R_X[k]=C_X[k]+\\mu^2"), "。图只取十三个延迟，连续谱由全部延迟的协方差求得。不相关通常不能推出独立。");
    find(".wm-density").append("采样率 ", math("f_s=8\\,\\mathrm{Hz}"), "。令 ",
      math("\\Omega=2\\pi f/f_s"), "，双边连续谱密度为 ",
      math("P_Z(f)=\\dfrac{v(1-a^2)}{f_s(1+a^2-2a\\cos\\Omega)}"),
      "。在一个频率周期上对 ", math("f"), " 积分得到 ", math("v"), "。");
    find(".wm-mass").append("本例的均值项在每个延迟上都贡献 ", math("\\mu^2"),
      "，在一个周期内对应 ", math("\\mu^2\\delta(f)"), "。积分得到直流谱线的质量 ",
      math("\\mu^2"), "，单位为平方伏。它不能用连续谱在零频的高度或有限记录的某个频格读数代替。");
    function ratio(tex, num, den) {
      if (den > 0) return math(tex + "\\approx " + (num / den).toFixed(3));
      const span = document.createElement("span");
      span.append(math(tex), " 无定义");
      return span;
    }
    function render() {
      const [mu, v, a] = [mean, variance, memory].map(({input, out}) => {
        const value = input.valueAsNumber;
        out.replaceChildren(math(value.toFixed(1)));
        return value;
      });
      const m = model(mu, a, v, B);
      const c = m.cov(1), r = c + m.mass;
      drawLags(plots[0], m);
      drawDensity(plots[1], m, B);
      find(".wm-total").replaceChildren("零延迟均方 ", math("R_X[0]=v+|\\mu|^2"),
        "，方差 ", volts2(v), " 加上均值平方 ", volts2(m.mass), " 得 ", volts2(v + m.mass), "。");
      find(".wm-lag").replaceChildren(math("C_X[1]=" + c.toFixed(2)), "，", math("R_X[1]=" + r.toFixed(2)));
      find(".wm-zero").replaceChildren(math("P_Z(0)\\approx " + m.density(0).toFixed(5) + "\\,\\mathrm{V^2/Hz}"));
      const hint = !v ? "常量没有随机波动，分母为零的比值无定义。" :
        !mu ? "均值为零，两种归一化相同。" :
        !a ? "相邻波动不相关，原始乘积的期望仍为正。" :
        c < 0 && r >= 0 ? "波动负相关，均值平方却使原始相关不再为负。" :
        "非零均值使原始比值更大。";
      find(".wm-ratios").replaceChildren("中心化 ", ratio("C_X[1]/C_X[0]", c, v),
        "，原始 ", ratio("R_X[1]/R_X[0]", r, v + m.mass), "。", hint);
      for (const {value,btn} of choices) btn.setAttribute("aria-pressed", String(B === value));
      const power = (name,value) => {
        const span = document.createElement("span");
        span.append(name, " ", volts2(value));
        return span;
      };
      find(".wm-power").replaceChildren(power("连续谱面积",m.area), power("直流谱质量",m.mass),
        power("带内合计",m.area + m.mass));
      find(".wm-explain").textContent = (B === 0 ? "只取零频这一个点，连续谱面积为零。" :
        B === fs / 2 ? "取满一个周期，合计等于零延迟均方。" : "把半宽调为零，观察连续谱面积的变化。") +
        (mu === 0 ? "均值为零，本模型没有直流谱线。" : "只要包含零频，均值贡献就全部保留。");
    }
    box.querySelectorAll("button").forEach(b => b.type = "button");
    find("[data-action=center]").addEventListener("click", () => { mean.input.value = "0"; render(); });
    find("[data-action=flip]").addEventListener("click", () => { mean.input.value = -mean.input.valueAsNumber; render(); });
    find("[data-action=reset]").addEventListener("click", () => {
      for (const {input} of [mean,variance,memory]) input.value = input.defaultValue;
      B = 1;
      render();
    });
    render();
    return box;
  };
})();

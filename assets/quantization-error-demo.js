"use strict";
(() => {
  const id = "dsp-implementations-quantized-coefficients";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const N = 256;
  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = v => String(Number(v.toFixed(6)));
  const mean = a => a.reduce((s, x) => s+x, 0)/N;
  const center = a => {
    const mu = mean(a);
    return a.map(x => x-mu);
  };
  const quantize = x => Math.floor(x+0.5);
  function record(sine, replay) {
    const T = sine ? 16 : 64;
    const v = [], d = [];
    let state = 66;
    for (let n = 0; n < N; n++) {
      const j = n%T;
      v.push(sine ? 0.125+0.35*Math.sin(2*Math.PI*j/T) : 3*(j+0.5)/T-1.5);
      state = (Math.imul(1664525, state)+1013904223) >>> 0;
      d.push(replay && n >= T ? d[j] : (state+0.5)/4294967296-0.5);
    }
    return {T, v, d};
  }

  // Two-sided, rectangular-window periodogram of the raw error, including DC.
  function periodogram(e) {
    return Array.from({length:N/2+1}, (_, k) => {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) {
        const w = 2*Math.PI*k*n/N;
        re += e[n]*Math.cos(w);
        im -= e[n]*Math.sin(w);
      }
      return (re*re+im*im)/N;
    });
  }
  function analyze({T, v, d}, subtract) {
    const q = v.map((x,n) => quantize(subtract ? x+d[n] : x));
    const y = q.map((x,n) => subtract ? x-d[n] : x);
    const e = y.map((x,n) => x-v[n]);
    const u = center(e), x = center(v);
    const variance = mean(u.map(a => a*a));
    // Both selectable inputs and all four error records have nonzero centered energy.
    const rho = lag => mean(u.map((a,n) => a*u[(n+lag)%N]))/variance;
    const cross = mean(u.map((a,n) => a*x[n])) / Math.sqrt(variance*mean(x.map(a => a*a)));
    const counts = Array(8).fill(0);
    for (const err of e) counts[Math.min(7, Math.floor(8*(err+0.5)))]++;
    const power = periodogram(e);
    const peak = power.indexOf(Math.max(...power));
    return {q, y, e, variance, cross, counts, power, peak, bias:mean(e), one:rho(1), cycle:rho(T)};
  }

  function el(tag, cls, ...content) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...content);
    return node;
  }
  const div = (cls, ...content) => el("div", cls, ...content);
  const span = (...content) => el("span", "", ...content);
  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg",tag);
    for (const [key,val] of Object.entries(attrs)) node.setAttribute(key, val);
    if (text !== undefined) node.textContent = String(text).replace("-", "−");
    return node;
  }
  const line = (x1,y1,x2,y2,stroke,dash="none") => svg("line", {x1,y1,x2,y2,stroke,"stroke-dasharray":dash});
  function plot(series, color, spectrum) {
    const count = series.length;
    const x = i => (19+75*i/(count-1))+"%";
    const y = v => spectrum ? 108-96*(v+40)/60 : 60-96*v;
    const chart = svg("svg", {role:"img", "aria-label":spectrum ?
      "未去均值的双边误差周期图，横轴为频格，纵轴为分贝" : "前两个输入周期的误差，横轴为采样序号"});
    for (const tick of spectrum ? [-40,-20,0,20] : [-0.5,0,0.5]) {
      chart.append(line(x(0),y(tick),x(count-1),y(tick),"#cbd7e5"),
        svg("text", {x:"16%",y:y(tick)+5,"text-anchor":"end"},tick));
    }
    for (const i of [0,Math.floor(count/2),count-1]) {
      chart.append(svg("text", {x:x(i),y:128,"text-anchor":"middle"},i));
    }
    if (spectrum) {
      series.forEach((p,k) => {
        if (p >= 1e-4) chart.append(line(x(k),108,x(k),y(10*Math.log10(p)),color));
      });
      const ref = y(10*Math.log10(1/12));
      chart.append(line(x(0),ref,x(count-1),ref,"#704593","5 3"));
    } else {
      const curve = svg("svg", {x:x(0),width:"75%",height:134,viewBox:"0 0 "+(count-1)+" 134",
        preserveAspectRatio:"none",overflow:"visible"});
      curve.append(svg("polyline", {points:series.map((v,i) => i+","+y(v).toFixed(5)).join(" "),
        fill:"none",stroke:color,"stroke-width":1.6,"vector-effect":"non-scaling-stroke"}));
      chart.append(curve);
    }
    return {chart,x,y};
  }

  function panel(data, subtract) {
    const {T} = data;
    const a = analyze(data, subtract);
    const color = subtract ? "#04715e" : "#1a54a1";
    const wave = plot(a.e.slice(0,2*T),color,false);
    const spectrum = plot(a.power,color,true);
    const guide = line(0,8,0,111,"#90460e","3 3");
    const dot = svg("circle",{r:3.8,stroke:"white",fill:"#a33c10"});
    wave.chart.append(guide,dot);
    const sample = div("qe-values");
    const node = div("qe-card",
      el("strong","",subtract ? "减法抖动" : "直接舍入"),
      div("",math(subtract ? "y=Q(v+d)-d" : "y=Q(v)")),
      div("qe-values",span("均值 ",math(fmt(a.bias))),span("方差 ",math(fmt(a.variance)))),
      div("qe-values",math("\\rho[1]="+fmt(a.one)),math("\\rho["+T+"]="+fmt(a.cycle))),
      div("", "与输入的零延迟相关系数 ", math(fmt(a.cross))),
      div("qe-counts",...a.counts.map(c => span(c))),
      div("", "误差序列 · 前两周期"),wave.chart,sample,
      div("", "误差周期图 · dB"),spectrum.chart,
      div("qe-values", "峰值（线性）",math("k="+a.peak),math("I[k]="+fmt(a.power[a.peak]))));
    node.style.borderTopColor = color;
    function probe(n) {
      const x = wave.x(n);
      guide.setAttribute("x1", x);
      guide.setAttribute("x2", x);
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", wave.y(a.e[n]));
      sample.replaceChildren(math("q="+fmt(a.q[n])),math("y="+fmt(a.y[n])),math("e="+fmt(a.e[n])));
    }
    return {node,probe};
  }

  demos[id] = function () {
    const box = el("section","demo-box");
    box.dataset.demo = "quantized-coefficients";
    const style = el("style","",[
      "{font-size:14px;line-height:1.55;color:#193855;font-variant-numeric:tabular-nums}",
      " .qe-controls{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}",
      " button{min-height:44px;padding:5px 10px;border-radius:8px;border:1px solid #98b6d7;background:white;color:#144a86}",
      " button[aria-pressed=true]{background:#194f93;color:white;border-color:#194f93}",
      " :focus-visible{outline:2px solid #9c451a;outline-offset:1px}",
      " label{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      " input{flex:1 1 128px;min-width:0;margin:0;height:44px;accent-color:#1a54a1;cursor:pointer}",
      " label .qe-values{flex:0 1 255px}",
      " .qe-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(252px,45%)),1fr));gap:10px;margin:7px 0}",
      " .qe-values{display:flex;gap:1px 10px;flex-wrap:wrap;justify-content:center;align-items:center}",
      " .qe-card{text-align:center;background:white;border:1px solid #c5d6e9;border-top:3px solid;border-radius:10px;padding:8px;min-width:0}",
      " .qe-counts{display:grid;grid-template-columns:repeat(8,1fr);background:#eaf2fb;border-radius:5px;margin:6px 0;padding:3px 0;font-size:13px}",
      " svg[role=img]{display:block;width:100%;height:134px;fill:#334e69;font-size:13px}",
      " .demo-status{font-size:14px;margin:5px 0}",
      " summary{color:#184885;cursor:pointer;min-height:44px;padding:10px 0}",
      " details div{margin-bottom:7px}"
    ].map(r => '[data-demo="quantized-coefficients"]'+r).join("\n"));
    let sine = false, replay = false, data, panels;
    const pair = div("qe-pair"), info = div(""), sample = div("qe-values"), status = div("demo-status");
    status.setAttribute("role","status");
    const probe = el("input","");
    Object.assign(probe, {type:"range",min:0,step:1,value:5});
    probe.setAttribute("aria-label","样本探针");
    function update() {
      const n = probe.valueAsNumber;
      sample.replaceChildren(math("n="+n),math("v="+fmt(data.v[n])),math("d="+fmt(data.d[n])));
      panels.forEach(p => p.probe(n));
    }
    probe.addEventListener("input", update);
    function button(text, action) {
      const b = el("button","",text);
      b.type = "button";
      b.addEventListener("click", () => { action(); render(); });
      return b;
    }
    const ramp = button("慢斜坡", () => { sine = false; });
    const tone = button("小正弦", () => { sine = true; });
    const fresh = button("抖动逐拍取数", () => { replay = false; });
    const repeat = button("抖动周期重放", () => { replay = true; });
    const reset = button("复位", () => { sine = replay = false; probe.value = 5; });
    function render() {
      data = record(sine, replay);
      const {T} = data;
      for (const [b, on] of [[ramp,!sine],[tone,sine],[fresh,!replay],[repeat,replay]]) {
        b.setAttribute("aria-pressed",String(on));
      }
      probe.max = 2*T-1;
      info.replaceChildren(math("T="+T), "，", math("j=n\\bmod T"), "，",
        math(sine ? "v=0.125+0.35\\sin(2\\pi j/T)" : "v=3(j+0.5)/T-1.5"));
      panels = [panel(data,false),panel(data,true)];
      pair.replaceChildren(...panels.map(p => p.node));
      status.replaceChildren(sine ?
        "正弦始终在同一量化格内，直接舍入全为零，误差恰为输入的相反数。留意零频的偏差分量。" :
        "直接舍入的八组计数完全相同，但误差每 64 拍重复，周期延迟的相关系数为 1。",
        replay ? "抖动也按同一周期重放，两路误差都严格重复。" :
          "逐拍使用伪随机抖动时，样本相关仍会偏离零。理想白噪声的单次周期图也会起伏。");
      update();
    }

    box.append(style, el("h3","","交互实验 · 误差分布均匀，就能当作白噪声吗？"),
      div("", "运行时就近舍入，", math("\\Delta=1"), "，中点向上，量程足够，无过载。两路共用 256 点输入，误差 ",
        math("e=y-v"), "。减法抖动先加伪随机数 ",math("d"), "，再从量化值 ",math("q"), " 中减回同一个值。"),
      div("qe-controls",ramp,tone,fresh,repeat,reset),info,
      el("label","","样本探针",probe,sample),
      div("", "以下均为有限记录的统计量。浅蓝行按误差从 −0.5 到 0.5 分八个等宽区间计数。",math("\\rho"), " 为去均值的循环自相关系数。紫虚线标出理想白误差谱（约 −10.79 dB）。"),
      pair, status,
      el("details","",el("summary","","如何读谱？减法抖动何时能保证独立？"),
        div("", "误差图横轴为样本序号，连线只引导读数。统计用全部 ",math("N=256"),
          " 点。用误差均值估计偏差，方差用去均值后的平方和除以 N。循环相关把去均值序列首尾相接，移位后与原序列做内积，再除以原能量。与输入的相关系数用两列去均值后的内积除以各自范数的乘积。"),
        div("", "周期图保留均值。取误差的未归一化 DFT ",math("E[k]"), "，双边谱估计 ",
          math("I[k]=|E[k]|^2/N"), "，横轴 ",math("k=0,\\ldots,128"),
          "，仅画非负频率，不加倍。全部频格求和除以 N 得误差均方。纵轴取 ",math("10\\log_{10} I[k]"),
          "，以 1 为参考，低于 −40 dB 的格不画。紫虚线为理想白误差的 ",math("1/12"), " 参考值。"),
        div("", "理想减法抖动要求各拍抖动独立、均匀分布在 ",math("[-1/2,1/2)"),
          "，且整列与输入独立。加抖后不过载，减回精确相同的抖动且不再量化。给定整列输入，每拍加抖后在一个步长内的余数仍独立均匀，因此误差也独立且均匀分布于 ",math("(-1/2,1/2]"), "，条件分布不随输入改变。误差序列与输入序列独立，均值为零、方差为 ",math("1/12"), "。"),
        div("", "若只抽一个周期的理想抖动后重放，单拍仍可均匀，本例却有 ",math("e[n+T]=e[n]"),
          "。边缘均匀不能保证白性，白性也不能推出与输入独立。例如，若输入在一个量化格内逐拍独立且均匀地取值（以零为中心），直接舍入误差就是输入的相反数。它是白的，却完全由输入决定。这里用固定种子 66 生成有限精度伪随机数，有限记录的相关系数和谱形都不能证明独立。")));
    render();
    return box;
  };
})();

"use strict";
(() => {
  const id = "stat-signal-spectral-detection-parametric-spectrum";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const fs = 12, pi = Math.PI;
  const blue = "#1c58aa", green = "#08715c", orange = "#ac440d";
  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = x => String(Number(x.toFixed(6)));
  const hz = x => fmt(x) + "\\,\\mathrm{Hz}";
  const volts = x => fmt(x) + "\\,\\mathrm{V^2}";

  function model(r, degrees, variance) {
    const angle = degrees * pi / 180;
    const c = degrees === 90 ? 0 : Math.cos(angle);
    const a1 = 2 * r * c, a2 = -r * r;
    const poles = {a1, a2, angle, center: fs * degrees / 360};
    if (r === 1) return poles;

    // Minimize the denominator as a quadratic in cos(omega), including both endpoints.
    const vertex = (1 + r * r) * c / (2 * r);
    const peak = fs * Math.acos(Math.max(-1, Math.min(1, vertex))) / (2 * pi);
    const gain = f => {
      const w = 2 * pi * f / fs;
      const re = 1 - a1 * Math.cos(w) - a2 * Math.cos(2 * w);
      const im = a1 * Math.sin(w) + a2 * Math.sin(2 * w);
      return 1 / (re * re + im * im);
    };
    // AR(1) shares the true zeroth and first lags, not the driving variance.
    const b = a1 / (1 - a2), v1 = variance / (1 - a2 * a2);
    const power = v1 / (1 - b * b);
    return {...poles, peak, b, v1, power, peakGain:gain(peak),
      second:f => variance / fs * gain(f),
      first:f => v1 / fs / (1 + b * b - 2 * b * Math.cos(2 * pi * f / fs))};
  }

  function svg(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = String(text).replace("-", "−");
    return node;
  }
  const label = (x,y,text,anchor = "middle") => svg("text", {x,y,"text-anchor":anchor}, text);
  const line = (x1,y1,x2,y2,stroke, dash = "none") =>
    svg("line", {x1,y1,x2,y2,stroke,"stroke-dasharray":dash});

  function polePlot(plot, m, r) {
    const x = 120 + 88 * m.a1 / 2, dy = 88 * r * Math.sin(m.angle);
    plot.replaceChildren(svg("circle", {cx:120,cy:111,r:88,stroke:"#667f9b",fill:"#f3f8fe"}),
      line(14,111,226,111,"#acbbcb"), line(120,7,120,215,"#acbbcb"),
      label(230,105,"实","end"), label(130,17,"虚","start"),
      label(23,128,-1), label(218,128,1));
    if (m.second) {
      const w = 2 * pi * m.peak / fs;
      const u = 120 + 88 * Math.cos(w), v = 111 - 88 * Math.sin(w);
      for (const y of [111-dy,111+dy]) plot.append(line(u,v,x,y,green,"4 3"));
      plot.append(svg("circle", {cx:u,cy:v,r:4,fill:green}));
    }
    for (const y of [111-dy,111+dy]) {
      plot.append(line(120,111,x,y,"#779ed0"),
        svg("path", {d:"M-5 -5L5 5 M-5 5L5 -5", transform:"translate(" + x + " " + y + ")",
          stroke:m.second ? blue : orange, "stroke-width":2.5, fill:"none"}));
    }
    plot.setAttribute("aria-label", "共轭极点半径 " + r + (m.second ? "，在单位圆内" : "，位于单位圆上"));
  }

  const xAt = f => (18 + 77 * f / (fs/2)) + "%";
  const yAt = p => 110 - 3 * (10 * Math.log10(p));
  function spectrum(plot, m) {
    plot.replaceChildren();
    if (!m.second) {
      plot.setAttribute("aria-label", "单位圆边界，没有稳定因果模型的平稳谱");
      plot.append(label("50%",95,"极点落在单位圆上"), label("50%",122,"无有限方差的平稳谱"));
      return;
    }
    for (const db of [-30,-15,0,15,30]) {
      const y = 110 - 3 * db;
      plot.append(label("14%", y+5, db, "end"),
        line("18%",y,"95%",y,db ? "#d7e1ec" : "#a2b4c8"));
    }
    for (let f=0; f<=fs/2; f++) plot.append(label(xAt(f),220,f));
    plot.append(line(xAt(m.center),12,xAt(m.center),200,"#566a81","3 3"));
    // Independent horizontal scale, fixed dB vertical scale. Include the exact peak.
    const curves = svg("svg", {x:"18%", width:"77%", height:226, viewBox:"0 0 600 226",
      preserveAspectRatio:"none", overflow:"visible"});
    const grid = Array.from({length:601}, (_,i) => i/100);
    grid.push(m.peak);
    grid.sort((a,b) => a-b);
    for (const [power,stroke,dash] of [[m.first,orange,"6 4"],[m.second,blue,"none"]]) {
      const points = grid.map(f => 100*f + "," + yAt(power(f)).toFixed(5));
      curves.append(svg("polyline", {points:points.join(" "),stroke,fill:"none","stroke-width":2.2,
        "stroke-dasharray":dash,"vector-effect":"non-scaling-stroke"}));
    }
    plot.append(curves, svg("circle", {cx:xAt(m.peak),cy:yAt(m.second(m.peak)),r:4.5,fill:green,stroke:"white"}));
    plot.setAttribute("aria-label", "双边谱的非负半周，二阶峰位 " + fmt(m.peak) + " 赫兹，极角对应 " +
      fmt(m.center) + " 赫兹，橙虚线是一阶对照");
  }

  function el(tag, cls, ...parts) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...parts);
    return node;
  }
  const div = (cls, ...parts) => el("div", cls, ...parts);
  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "ar-spectrum";
    const style = el("style", "", [
      "{color:#193855;line-height:1.55;font-size:14px}",
      " .ar-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,173px),1fr));gap:0 16px;margin-top:8px}",
      " label{display:grid;grid-template-columns:1fr auto;font-weight:600;color:#194b83;align-items:center}",
      " input{width:100%;height:44px;grid-column:1/-1;margin:0;accent-color:#205497;cursor:pointer}",
      " .ar-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:6px}",
      " button{min-height:44px;font:inherit;background:white;color:#174883;border:1px solid #95b2d2;border-radius:8px;cursor:pointer;padding:4px}",
      " button:focus-visible, input:focus-visible{outline:3px solid #965007;outline-offset:1px}",
      " .ar-wrap{display:flex;gap:3px 14px;flex-wrap:wrap;align-items:center;margin:7px 0}",
      " .ar-panels{display:flex;gap:8px;flex-wrap:wrap}",
      " .ar-card{background:white;border:1px solid #c8daeb;border-radius:10px;padding:8px;min-width:0;text-align:center}",
      " .ar-poles{flex:1 1 225px}",
      " .ar-density{flex:2.2 1 300px}",
      " svg[role=img]{display:block;width:100%;height:226px;fill:#2c4562;font-size:14px}",
      " .ar-poles svg{font-size:16px}",
      " .ar-legend{display:flex;gap:2px 10px;justify-content:center;flex-wrap:wrap}",
      " .demo-status{font-size:14px}",
      " .ar-alert{background:#ffeddf;color:#80360b}",
      " summary{min-height:44px;padding:10px 0;color:#174883;cursor:pointer}",
      " details div{margin-bottom:6px}"
    ].map(line => '[data-demo="ar-spectrum"]' + line).join("\n"));
    function slider(name, symbol, min, max, step, value) {
      const input = el("input", "");
      Object.assign(input, {type:"range", min, max, step, value});
      input.setAttribute("aria-label",name);
      input.addEventListener("input",render);
      const out = el("span","");
      return {input,out,node:el("label","",div("",name," ",math(symbol)),out,input)};
    }
    const r = slider("半径","r",0.25,1,0.05,0.55);
    const angle = slider("极角","\\theta",15,165,15,45);
    const variance = slider("创新方差","\\sigma_e^2",0.25,2,0.25,1);
    function button(title, action) {
      const b = el("button","",title);
      b.type = "button";
      b.addEventListener("click", () => {action(); render();});
      return b;
    }
    const buttons = div("ar-actions",
      button("峰移到零频", () => {r.input.value=0.4; angle.input.value=30;}),
      button("靠近单位圆", () => {r.input.value=0.95;}),
      button("单位圆边界", () => {r.input.value=1;}),
      button("复位", () => {r.input.value=0.55; angle.input.value=45; variance.input.value=1;}));
    const poles = svg("svg",{viewBox:"0 0 240 226",role:"img"}), plot = svg("svg",{role:"img"});
    const coeff = div("ar-wrap"), readings = div("ar-wrap"), status = div("demo-status");
    const orderNote = div("", "橙线用二阶过程的理论 ",math("R[0],R[1]"), " 构造一阶模型。只保留这两项，能否重现二阶谱的内部峰？");
    const compare = div("ar-wrap"), legend = div("ar-legend"), distance = div("");
    status.setAttribute("role","status");
    status.setAttribute("aria-atomic","true");
    const first = el("span","","橙虚线 · AR(1)"), second = el("span","","蓝实线 · AR(2)");
    first.style.color = orange;
    second.style.color = blue;
    function render() {
      const radius = r.input.valueAsNumber, degrees = angle.input.valueAsNumber, v = variance.input.valueAsNumber;
      const m = model(radius, degrees, v);
      r.out.replaceChildren(math(fmt(radius)));
      angle.out.replaceChildren(math(degrees + "^\\circ"));
      variance.out.replaceChildren(math(volts(v)));
      coeff.replaceChildren("直接系数",math("a_1\\approx " + fmt(m.a1)),math("a_2=" + fmt(m.a2)),
        math("f_\\theta=" + hz(m.center)));
      polePlot(poles,m,radius);
      spectrum(plot,m);
      status.classList.toggle("ar-alert", !m.second);
      orderNote.hidden = !m.second;
      if (!m.second) {
        distance.textContent = "两极点都在单位圆上";
        legend.textContent = "请减小半径";
        readings.replaceChildren();
        compare.replaceChildren();
        status.replaceChildren(math("r=1"), " 时，创新方差仍为正。因果响应不稳定，极角处的谱发散且不可积，不能得到有限方差的宽平稳过程。这里不画平稳谱，也不作一阶对照。");
        return;
      }
      distance.textContent = "叉号标极点，绿点标峰位";
      legend.replaceChildren(second, first, "灰竖线 · 极角频率");
      readings.replaceChildren(math("f_{\\max}\\approx " + hz(m.peak)),
        math("|H|_{\\max}^2\\approx " + fmt(m.peakGain)),
        math("P_{2,\\max}\\approx " + fmt(m.second(m.peak)) + "\\,\\mathrm{V^2/Hz}"));
      const where = m.peak === 0 ? "峰落在零频。" :
        m.peak === fs/2 ? "峰落在奈奎斯特频率。" :
        degrees === 90 ? "峰位与极角频率重合。" :
        m.peak < m.center ? "峰在灰线左侧。" : "峰在灰线右侧。";
      status.replaceChildren(el("strong","",where), "绿点到两个极点的距离乘积最小。固定极角，半径接近 1 时峰会变尖。只改创新方差，两条谱线在分贝轴上一起平移。");
      compare.replaceChildren("一阶对照", math("b\\approx " + fmt(m.b)), math("v_1\\approx " + volts(m.v1)),
        div("", "两模型方差相同，",math("R[0]\\approx " + volts(m.power)), "。"));
    }

    box.append(style, el("h3","","交互实验 · 谱峰一定对准极角吗？"),
      div("", "设采样率 ",math("f_s=12\\,\\mathrm{Hz}"), "，一对共轭极点为 ",
        math("re^{\\pm j\\theta}"), "。在稳定因果模型中，比较极角频率 ",
        math("f_\\theta=f_s\\theta/(2\\pi)"), " 与实际峰位。这里用理论谱，未拟合样本。"),
      div("ar-controls",r.node,angle.node,variance.node), buttons, coeff,
      div("ar-panels", div("ar-card ar-poles",el("strong","","极点与单位圆"),poles,distance),
        div("ar-card ar-density",el("strong","","双边谱密度（dB）· 频率（Hz）"),plot,legend)),
      div("", "只画非负半周，谱值不加倍。分贝参考值为 ",math("1\\,\\mathrm{V^2/Hz}"), "。"),
      readings,status,compare,
      orderNote,
      el("details","",el("summary","","峰位与一阶对照怎么算？"),
        div("", "按正文符号，",math("A(z)=1-a_1z^{-1}-a_2z^{-2}"), "。由极点得到 ",
          math("a_1=2r\\cos\\theta"), "，",math("a_2=-r^2"), "。极角换算用弧度。"),
        div("", "分贝纵轴取 ",math("10\\log_{10}(P_2/P_{\\rm ref})"), "。令 ",math("\\Omega=2\\pi f/f_s"), "。单位圆上 ",math("|A|"), " 等于到两个极点的距离之积。",
          "令 ",math("u=\\cos\\Omega"), "，把 ",math("|A|^2"), " 展成关于 ",math("u"), " 的二次式，得到"),
        div("",math("4r^2u^2-4r(1+r^2)u\\cos\\theta"),math("+(1-r^2)^2+4r^2\\cos^2\\theta"), "。"),
        div("", "取顶点 ",math("u_*=(1+r^2)\\cos\\theta/(2r)"), "，越过 ",math("[-1,1]"),
          " 就取最近端点。再取反余弦并换算成赫兹。谱峰依据解析最小值，绘图频格不决定峰位。"),
        div("", "在 ",math("r<1"), " 时，由尤尔–沃克方程，",math("b=R[1]/R[0]=a_1/(1-a_2)"),
          "。一阶模型采用系数 ",math("b"), "，创新方差 ", math("v_1=R[0](1-b^2)"),
          "，等于 ",math("\\sigma_e^2/(1-r^4)"), "。一阶谱在非负半周单调或平坦，因此会漏掉二阶模型的内部峰。这项对照不能替代有限数据的选阶。")));
    render();
    return box;
  };
})();

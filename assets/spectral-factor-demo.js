"use strict";
(() => {
  const id = "stat-signal-random-lti-spectral-factor";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const blue = "#1856a3", orange = "#ad440e", green = "#096855";
  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = v => String(Number(v.toFixed(6)));
  const n = 256;
  function sample(a, i) {
    // Each numerator has squared modulus (1-a)^2 + 4a sin^2(omega/2).
    const w = Math.PI * i / n;
    const psd = ((1-a)**2 + 4*a*Math.sin(w/2)**2) / (1+a*a);
    if (psd === 0) return {psd, first:null, second:null, gain:null, db:null};
    // Principal phase in [-pi,pi). Force the negative real endpoint to -pi.
    const s = i === n ? 0 : Math.sin(w), c = Math.cos(w);
    const first = Math.atan2(a*s, 1-a*c) / Math.PI;
    const second = Math.atan2(-s, c-a) / Math.PI;
    const gain = 1 / Math.sqrt(psd);
    return {psd, first, second, gain, db:20*Math.log10(gain)};
  }

  function el(tag, cls, ...parts) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...parts);
    return node;
  }
  const div = (cls, ...parts) => el("div", cls, ...parts);
  function svg(name, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [attr, value] of Object.entries(attrs)) node.setAttribute(attr, value);
    if (text !== undefined) node.textContent = String(text).replace("-","−");
    return node;
  }
  const label = (x,y,text,anchor="middle") => svg("text",{x,y,"text-anchor":anchor},text);
  const line = (x1,y1,x2,y2,stroke,dash="none") => svg("line",{x1,y1,x2,y2,stroke,"stroke-dasharray":dash});

  function zeros(plot,a) {
    const x = z => 78 + 56*z;
    plot.replaceChildren(
      svg("circle",{cx:78,cy:70,r:56,stroke:"#64859e",fill:"#f1f7ff"}),
      line(7,70,230,70,"#a2b3c6"),line(78,5,78,135,"#a2b3c6"),
      label(224,58,"实"),label(111,16,"虚"),
      label(x(-1),90,-1),label(x(0),90,0),label(x(1),90,1),label(x(2),90,2),
      svg("circle",{cx:x(a),cy:70,r:5.8,stroke:blue,"stroke-width":2.2,fill:"white"}),
      svg("path",{d:"M0 -4L4 0L0 4L-4 0Z",transform:"translate(" + x(1/a) + " 70)",fill:orange}));
    plot.setAttribute("aria-label","单位圆，蓝圈为 A 的零点 " + a + "，橙菱形为 B 的零点 " + fmt(1/a));
  }

  const xAt = i => (17 + 78*i/n) + "%";
  function graph(title,ticks) {
    const plot = svg("svg",{role:"img"});
    const readout = div("sf-values");
    const y = v => 112 - 96*(v-ticks[0])/(ticks[ticks.length-1]-ticks[0]);
    for (const tick of ticks) {
      plot.append(label("13%",y(tick)+5,tick,"end"),
        line("17%",y(tick),"95%",y(tick),tick ? "#d7e1ee" : "#9eb4cb"));
    }
    for (const i of [0,n/2,n]) plot.append(label(xAt(i),134,i/n));
    const guide = line(0,8,0,118,"#5c7089","3 3");
    const curves = svg("svg",{x:"17%",width:"78%",height:140,viewBox:"0 0 256 140",
      preserveAspectRatio:"none",overflow:"visible"});
    const dots = svg("g",{});
    plot.append(guide, curves, dots);
    function update(rows,probe,series) {
      guide.setAttribute("x1",xAt(probe));
      guide.setAttribute("x2",xAt(probe));
      curves.replaceChildren();
      dots.replaceChildren();
      for (const [key,color,dash] of series) {
        const points = [];
        rows.forEach((row,i) => {
          if (row[key] !== null) points.push(i + "," + y(row[key]).toFixed(5));
        });
        curves.append(svg("polyline",{points:points.join(" "),fill:"none",stroke:color,
          "stroke-dasharray":dash,"stroke-width":2.3,"vector-effect":"non-scaling-stroke"}));
        const v = rows[probe][key];
        if (v !== null) dots.append(svg("circle",{cx:xAt(probe),cy:y(v),r:3.8,fill:color,stroke:"white"}));
      }
      if (rows[0][series[0][0]] === null) dots.append(label(xAt(0),12,"×"));
      plot.setAttribute("aria-label",title + "，探针 " + probe/n + "，" + readout.textContent);
    }
    return {node:div("sf-card",el("strong","",title),plot,readout),readout,update};
  }

  demos[id] = function () {
    const box = el("section","demo-box");
    box.dataset.demo = "spectral-factor";
    const style = el("style","",[
      "{font-size:14px;line-height:1.55;color:#193855}",
      " .sf-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(245px,45%)),1fr));gap:8px;margin:7px 0}",
      " .sf-values{display:flex;align-items:center;flex-wrap:wrap;gap:3px 12px;justify-content:center}",
      " label{display:grid;grid-template-columns:1fr auto;color:#194b82;font-weight:600;align-items:center}",
      " input{grid-column:1/-1;height:44px;width:100%;margin:0;accent-color:#205497;cursor:pointer}",
      " .sf-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,103px),1fr));gap:6px;margin:6px 0}",
      " button{font:inherit;color:#184b86;border:1px solid #9fb7d2;padding:4px;background:white;border-radius:8px;min-height:44px;cursor:pointer}",
      " button:focus-visible, input:focus-visible{outline:3px solid #965007;outline-offset:1px}",
      " .sf-card{background:white;border:1px solid #ccdbeb;border-radius:10px;padding:7px;min-width:0;text-align:center}",
      " .sf-card svg[role=img]{display:block;width:100%;height:140px;font-size:14px;fill:#334e69}",
      " .sf-card svg[viewBox][role=img]{font-size:16px}",
      " .demo-status{font-size:14px}",
      " .sf-edge{color:#793510;background:#ffecdf}",
      " summary{color:#174883;cursor:pointer;padding:10px 0;min-height:44px}",
      " details div{margin-bottom:6px}"
    ].map(line=>'[data-demo="spectral-factor"]'+line).join("\n"));

    function slider(name,symbol,min,max,step,initial) {
      const input = el("input","");
      Object.assign(input,{type:"range",min,max,step,value:initial});
      input.setAttribute("aria-label",name);
      input.addEventListener("input",render);
      const out = el("span","");
      return {input,out,node:el("label","",div("",name," ",math(symbol)),out,input)};
    }
    const radius = slider("零点参数","a",0.4,1,0.02,0.6);
    const freq = slider("频率探针","\\Omega/\\pi",0,32,1,16);
    function button(text,a,k) {
      const b = el("button","",text);
      b.type = "button";
      b.addEventListener("click",() => {
        radius.input.value = a;
        freq.input.value = k;
        render();
      });
      return b;
    }
    const poleMap = svg("svg",{viewBox:"0 0 240 140",role:"img"});
    const locations = div("sf-values");
    const phase = graph("因子相位（单位 π）",[-1,-0.5,0,0.5]);
    const power = graph("共同成形谱与白化输出谱",[0,1,2]);
    const inverse = graph("平坦化所需的幅度增益（dB）",[-10,0,20,40,50]);
    const status = div("demo-status");
    status.setAttribute("role","status");
    status.setAttribute("aria-atomic","true");
    function color(symbol,ink) {
      const node = math(symbol);
      node.style.color = ink;
      return node;
    }
    function render() {
      const a = radius.input.valueAsNumber, k = freq.input.valueAsNumber, probe = k*n/32;
      const edge = a === 1;
      const rows = Array.from({length:n+1}, (_,i) => sample(a,i));
      const current = rows[probe];
      radius.out.replaceChildren(math(fmt(a)));
      freq.out.replaceChildren(math(k === 0 || k === 32 ? String(k/32) : k + "/32"));
      freq.input.setAttribute("aria-valuetext",k + "/32");
      zeros(poleMap,a);
      locations.replaceChildren(color("z_A=" + fmt(a),blue),color("z_B\\approx " + fmt(1/a),orange));
      if (current.first === null) phase.readout.replaceChildren("零频幅度为零，两相位均未定义");
      else phase.readout.replaceChildren(color("\\varphi_A/\\pi\\approx " + fmt(current.first),blue),
        color("\\varphi_B/\\pi\\approx " + fmt(current.second),orange));
      phase.update(rows,probe,[["first",blue,"none"],["second",orange,"5 3"]]);
      const spectra = [["psd",blue,"none"]];
      if (!edge) {
        rows.forEach(row => { row.white = row.psd * row.gain**2; });
        spectra.push(["white",green,"5 3"]);
      }
      power.readout.replaceChildren(color("S_X" + (current.psd === 0 ? "=0" : "\\approx " + fmt(current.psd)),blue),
        edge ? "无稳定白化器" : color("S_{\\rm out}=1",green));
      power.update(rows,probe,spectra);
      if (current.gain === null) inverse.readout.replaceChildren("零频所需增益无界");
      else inverse.readout.replaceChildren(
        math("D\\approx " + fmt(current.gain)), edge ? "无有限上界" :
        math("D_{\\max}\\approx " + fmt(rows[0].gain)));
      inverse.update(rows,probe,[["db",green,"none"]]);
      status.classList.toggle("sf-edge",edge);
      if (edge) {
        status.replaceChildren("两零点在 ",math("z=1")," 重合，两因子互为相反数。靠近零频，所需增益无界，两者都没有稳定逆。图顶叉号标记零频缺值，相位和增益曲线从 ",
          math("\\Omega=\\pi/256")," 起画。");
      } else {
        status.replaceChildren("只有零点在圆内的 A 是最小相位。",math("Q=1/G_A")," 可因果稳定地白化两路。接在 A 后能还原驱动，接在 B 后保留全通相移。B 的逆极点在单位圆外，因果逆不稳定。");
      }
    }

    box.append(style,el("h3","","交互实验 · 同一张功率谱，能认出成形滤波器吗？"),
      div("", "用零均值、单位方差的实白噪声驱动两个因果稳定的一阶 FIR。设 ",
        math("c=1/\\sqrt{1+a^2}"),"。拖动频率探针，比较两路相位，再把零点移到单位圆。"),
      div("sf-values", color("G_A=c(1-az^{-1})",blue),color("G_B=c(z^{-1}-a)",orange)),
      div("sf-pair",radius.node,freq.node),
      div("sf-actions",button("靠近单位圆",0.98,0),button("单位圆零点",1,0),button("复位",0.6,16)),
      div("", "零点图中蓝圈为 A，橙菱形为 B。各频率图横轴均为 ",math("\\Omega/\\pi"),"。竖虚线标出探针。"),
      div("sf-pair",div("sf-card",el("strong","","零点与单位圆"),poleMap,locations),
        phase.node,power.node,inverse.node),
      div("", "成形谱用蓝实线，白化谱用绿虚线。所需倍数 ",math("D=1/\\sqrt{S_X}"),
        "，纵轴取 ",math("20\\log_{10}D"),"。"),
      status,
      el("details","",el("summary","","为什么同谱？白化后能否断言独立？"),
        div("", "两路频响的平方模相同，", math("S_X=1-\\frac{2a}{1+a^2}\\cos\\Omega"),
          "。按 ",math("d\\Omega/(2\\pi)")," 对完整周期积分得 1。这里画无量纲信号的理论双边谱，仅显示非负频率，不加倍。相位主值取 ",math("[-\\pi,\\pi)"), "。"),
        div("", "当 ",math("a<1"), "，A 的因果逆冲激响应为 ",math("a^nu[n]/c"),
          "，绝对可和。B 的逆极点为 ",math("1/a"), "，要稳定须取反因果实现。用 A 的逆处理 B 得 ",
          math("G_B/G_A=(z^{-1}-a)/(1-az^{-1})"), "，幅度恒为 1，通常不会还原原样本。"),
        div("", "白化只保证二阶不相关。令 ",math("U[n]")," 为独立等概率正负一，取与整列独立的正随机变量 ",
          math("C"), "，所有时刻共用同一个取值。让 ",math("C^2")," 等概率取 ",math("1/2")," 和 ",math("3/2"),
          "。驱动 ",math("W[n]=C U[n]"), " 方差为 1，非零延迟相关为零，但所有样本的平方完全相同。即使精确还原这列非高斯白噪声，样本仍不独立。")));
    render();
    return box;
  };
})();

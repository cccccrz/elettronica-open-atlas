"use strict";
(() => {
  const id = "stat-signal-spectral-detection-matched-filter";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const blue = "#1655a1", amber = "#ad460c";
  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = x => String(Number(x.toFixed(6)));
  const pair = a => "(" + a.map(fmt).join(",") + ")";
  const prob = p => p > 0.999999 ? ">0.999999" : "="+fmt(p);

  // Phi(x) - 1/2 = phi(x) (x + x^3/3 + x^5/15 + ...).
  function normal(x) {
    if (Math.abs(x) > 8) return x > 0 ? 1 : 0;
    let term = x, sum = x;
    for (let j = 3; Math.abs(term) > 1e-17*Math.abs(sum); j += 2) {
      term *= x*x/j;
      sum += term;
    }
    const value = 0.5 + Math.exp(-x*x/2)*sum/Math.sqrt(2*Math.PI);
    return Math.min(1, Math.max(0, value));
  }

  function model(a, b, rho, h) {
    // Work with integer multiples of q and s on the slider grid. The scale
    // cancels in Z, including at exact ties with the strict threshold.
    const i = 4*a, j = 4*b, r = Math.round(10*rho);
    function project(u, v, scale) {
      const sd = Math.sqrt((10*(u*u+v*v)+2*r*u*v)/10);
      const w = [u/sd,v/sd];
      const shift = (a*u+b*v)/sd;
      const z = (1.5*u-0.5*v)/sd;
      return {raw:[u*scale,v*scale], w, shift, z, alarm:z > h, pd:normal(shift-h)};
    }
    const match = project(10*i-r*j,10*j-r*i,1/(40*(1-rho*rho)));
    const plain = project(i,j,0.25);
    return {match,plain,fa:normal(-h)};
  }

  function el(tag, cls, ...content) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...content);
    return node;
  }
  const div = (cls,...content) => el("div",cls,...content);
  function svg(tag,attrs,text) {
    const n = document.createElementNS("http://www.w3.org/2000/svg",tag);
    for (const [key,value] of Object.entries(attrs)) n.setAttribute(key,value);
    if (text !== undefined) n.textContent = text;
    return n;
  }
  const line = (x1,y1,x2,y2,stroke,dash="none",width=1) =>
    svg("line",{x1,y1,x2,y2,stroke,"stroke-dasharray":dash,"stroke-width":width});
  const label = (x,y,text,anchor="middle") => svg("text",{x,y,"text-anchor":anchor},text);
  const chart = name => svg("svg",{viewBox:"0 0 272 214",role:"img","aria-label":name});
  function mark(x,y,optimal) {
    return optimal ? svg("circle",{cx:x,cy:y,r:5.6,stroke:blue,"stroke-width":2.5,fill:"white"}) :
      svg("path",{d:"M0 -4L4 0L0 4L-4 0Z",transform:"translate("+x+" "+y+")",fill:amber});
  }

  function geometry(rho,match,plain) {
    const g = chart("单位输出噪声方差的权重椭圆，蓝圈为最优权重，橙菱形为直接模板");
    const scale = 80*Math.sqrt(1-Math.abs(rho));
    const tip = p => [136+scale*p.w[0],107-scale*p.w[1]];
    const [x,y] = tip(match), [u,v] = tip(plain);
    const a = plain.w[0]/Math.hypot(...plain.w), b = plain.w[1]/Math.hypot(...plain.w);
    g.append(svg("ellipse",{cx:136,cy:107,rx:scale/Math.sqrt(1+rho),ry:scale/Math.sqrt(1-rho),
      transform:"rotate(-45 136 107)",fill:"#edf5fe",stroke:"#638ab2","stroke-width":1.6}),
      line(20,107,250,107,"#94abc2"),line(136,7,136,207,"#94abc2"),
      label(253,99,"w₁"),label(151,14,"w₂"),
      line(x-26*b,y-26*a,x+26*b,y+26*a,"#395569","3 3",1.6),
      line(136,107,x,y,blue,"none",3),line(136,107,u,v,amber,"5 3",2.2),
      mark(x,y,true),mark(u,v,false));
    return g;
  }

  function roc({match,plain,fa}) {
    const g = chart("ROC 曲线，横轴为单次虚警率，纵轴为检测率。两个标记使用同一标准化门限。");
    const x = p => 37+218*p, y = p => 182-164*p;
    for (const p of [0,0.5,1]) {
      g.append(line(x(p),18,x(p),182,"#d2dfed"),line(37,y(p),255,y(p),"#d2dfed"),
        label(x(p),202,p),label(29,y(p)+5,p,"end"));
    }
    g.append(line(37,182,255,18,"#879aae","4 4"),line(x(fa),18,x(fa),182,"#667685","2 3"));
    for (const p of [match,plain]) {
      const points = ["37,182"];
      for (let i = 200; i >= -120; i--) {
        const h = i/20;
        points.push(x(normal(-h)).toFixed(5)+","+y(normal(p.shift-h)).toFixed(5));
      }
      points.push("255,18");
      g.append(svg("polyline",{points:points.join(" "),fill:"none",stroke:p===match?blue:amber,
        "stroke-width":2.4,"stroke-dasharray":p===match?"none":"6 4"}));
    }
    g.append(mark(x(fa),y(match.pd),true),mark(x(fa),y(plain.pd),false));
    return g;
  }

  demos[id] = function () {
    const box = el("section","demo-box");
    box.dataset.demo = "matched-filter";
    const style = el("style","",[
      "{font-size:14px;line-height:1.55;color:#193855}",
      " .mf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(254px,45%)),1fr));gap:8px;margin:7px 0}",
      " .mf-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(205px,22%)),1fr));gap:4px 12px;margin:8px 0}",
      " label{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;color:#16487b}",
      " input{width:100%;height:44px;margin:0;accent-color:#205497;cursor:pointer}",
      " .mf-actions{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px}",
      " button{min-height:44px;flex:auto;border:1px solid #97b7d7;color:#144a86;border-radius:8px;background:white;padding:4px 8px}",
      " :focus-visible{outline:2px solid #a2490d;outline-offset:1px}",
      " .mf-card{background:white;border:1px solid #cbddec;border-radius:10px;padding:8px;text-align:center;min-width:0}",
      " svg{display:block;width:100%;height:214px;fill:#354f69;font-size:16px}",
      " .mf-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 12px}",
      " .demo-status{font-size:14px}",
      " summary{cursor:pointer;min-height:44px;padding:10px 0;color:#184885}",
      " details div{margin-bottom:6px}"
    ].map(r => '[data-demo="matched-filter"]'+r).join("\n"));
    function slider(title,symbol,min,max,step,initial) {
      const input = el("input","");
      Object.assign(input,{type:"range",min,max,step,value:initial});
      input.setAttribute("aria-label",title);
      input.addEventListener("input",render);
      const out = el("span","");
      return {input,out,node:el("label","",el("span","",title," ",math(symbol)),out,input)};
    }
    const fields = [slider("模板第一拍","s_1",0.5,1.25,0.25,1.25),
      slider("模板第二拍","s_2",-1.25,1.25,0.25,0.25),
      slider("噪声相关","\\rho",-0.9,0.9,0.1,0.8),
      slider("标准化门限","h",-1.5,3,0.1,1.5)];
    function button(text,action) {
      const b = el("button","",text);
      b.type = "button";
      b.addEventListener("click", () => { action(); render(); });
      return b;
    }
    const plots = div("mf-grid"), scores = div("mf-grid"), status = div("demo-status");
    status.setAttribute("role","status");
    const row = (...parts) => div("mf-row",...parts);
    const card = (title,...rest) => div("mf-card",el("strong","",title),...rest);
    function score(p,optimal) {
      const node = card(optimal ? "蓝圈 · 匹配权重" : "橙菱形 · 直接用模板",
        row(math((optimal?"q":"s")+"="+pair(p.raw))),
        row(math("w="+pair(p.w))),
        row(math("\\mu="+fmt(p.shift)),math("\\mathrm{SNR}="+fmt(p.shift**2))),
        row(math("Z="+fmt(p.z)),p.alarm?"报警":"不报警",math("P_{\\mathrm D}"+prob(p.pd))));
      node.firstChild.style.color = optimal ? blue : amber;
      return node;
    }
    function render() {
      const [a,b,rho,h] = fields.map(f => {
        const v = f.input.valueAsNumber;
        f.out.replaceChildren(math(fmt(v)));
        return v;
      });
      const m = model(a,b,rho,h);
      const equal = rho === 0 || a === Math.abs(b);
      plots.replaceChildren(
        card("权重平面 · 等噪声椭圆",geometry(rho,m.match,m.plain),"短虚线是蓝圈处的切线，与模板垂直。"),
        card("ROC · 横轴虚警率，纵轴检测率",roc(m),
          row("共同虚警率",math("P_{\\rm FA}="+fmt(m.fa)))));
      scores.replaceChildren(score(m.match,true),score(m.plain,false));
      status.replaceChildren(m.match.z === h || m.plain.z === h ? "投影恰好等于门限时不报警。" : "",
        equal ? (rho === 0 ? "噪声为白，两种方向重合。" :
        "模板沿协方差矩阵的特征方向，即使噪声相关，两种方向也重合。") :
        "匹配权重更偏向噪声较弱的方向，在相同虚警率下检测率更高。",
        !equal && prob(m.match.pd) === prob(m.plain.pd) ?
          "两者检测率相差不到百万分之一，按当前精度显示相同。" : "",
        "只调门限，标记沿曲线移动，权重和输出信噪比保持不变。");
    }

    box.append(style,el("h3","","交互实验 · 同样的虚警率，怎样提高检测率？"),
      div("", "已知实模板和到达时刻，单次检测。两假设共用零均值高斯噪声，两拍方差均为 1，协方差为 ",
        math("\\rho"), "。固定一组示例观测 ",math("y=(1.5,-0.5)^{\\mathsf T}"), "。"),
      div("mf-controls",...fields.map(f => f.node)),
      div("mf-actions",button("白噪声", () => { fields[2].input.value = 0; }),
        button("相关但同向", () => { fields[1].input.value = fields[0].input.value; fields[2].input.value = 0.8; }),
        button("复位", () => { fields.forEach((f,i) => { f.input.value = [1.25,0.25,0.8,1.5][i]; }); })),
      div("", "蓝实线用 ",math("q=C^{-1}s"), "，橙虚线用 ",math("s"),
        "。各自除以投影噪声标准差得到 ",math("w"), "，使 ",math("w^{\\mathsf T}Cw=1"),
        "。若 ",math("Z=w^{\\mathsf T}y>h"), " 则报警。"),
      plots,div("", "有信号时投影均值 ",math("\\mu=w^{\\mathsf T}s"), "，输出信噪比取线性值 ",math("\\mu^2"), "。圆圈和菱形标出当前门限对应的 ROC 工作点。"),
      scores,status,
      el("details","",el("summary","","为什么看切点？单次判决与检测率有什么区别？"),
        div("", "在椭圆上，投影噪声方差相同。信号使均值增加 ",math("\\mu=w^{\\mathsf T}s"),
          "，等均值直线垂直于模板。沿模板方向把直线推到最后一个交点，便得到正向最优权重。此时 ",
          math("\\mu=d"), "，输出信噪比为 ",math("d^2"), "。图中向量按分量列出，坐标轴等比例缩放。"),
        div("", "两种权重下，标准化投影的方差均为 1。无信号时均值为零，有信号时为各自的 ",
          math("\\mu"), "，故 ",math("P_{\\mathrm D}=\\Phi(\\mu-h)"), "。ROC 扫过所有门限，灰色对角线表示检测率等于虚警率。概率来自模型，单次观测只决定本次是否报警。搜索多个时延后的总虚警率须另算。"),
        div("", "协方差矩阵的特征值为 ",math("1\\pm\\rho"), "。只允许 ",math("|\\rho|\\le 0.9"),
          "，确保正定。若 ",math("|\\rho|=1"), "，矩阵奇异，需先检查无噪声方向，不能直接套用逆矩阵公式。")));
    render();
    return box;
  };
})();

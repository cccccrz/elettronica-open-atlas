"use strict";
(() => {
  const id = "signal-systems-system-transforms-roc-causality";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const math = tex => window.ATLAS_EQUATION(tex);
  function html(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...children);
    return node;
  }
  function svg(tag, attrs, ...children) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...children);
    return node;
  }
  function axisLabel(x, y, tex, width = 42) {
    return svg("foreignObject", {x, y, width, height: 26, style: "font-size:16px;line-height:1.35"}, math(tex));
  }
  function tick(x, y, value, anchor = "middle") {
    return svg("text", {x, y, "text-anchor": anchor, style: "font-size:16px"}, String(value).replace("-", "−"));
  }
  function line(x1, y1, x2, y2, stroke = "#71869d", width = 1.2) {
    return svg("line", {x1, y1, x2, y2, stroke, "stroke-width": width});
  }
  function chart() {
    const plot = svg("svg", {viewBox: "0 0 280 224", role: "img"});
    plot.style.maxWidth = "350px";
    const caption = html("figcaption");
    caption.style.cssText = "font-size:15px;min-height:26px;margin:6px 0";
    return {plot, caption, figure: html("figure", "figure", plot, caption)};
  }

  function plane({plot, caption}, a, inside) {
    const r = 62 * a;
    const disk = `M${140-r} 112a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
    const region = svg("path", {
      d: (inside ? "" : "M0 0H280V224H0Z") + disk,
      "fill-rule": "evenodd", fill: "#b9ebd9"
    });
    const circle = (radius, stroke, dash) => svg("circle", {
      cx: 140, cy: 112, r: radius, stroke, "stroke-width": 2, "stroke-dasharray": dash, fill: "none"
    });
    const pole = svg("g", {transform: "translate(" + (140+r) + " 112)"},
      line(-5,-5,5,5,"#ac271e",3), line(-5,5,5,-5,"#ac271e",3));
    plot.replaceChildren(region, line(7,112,273,112), line(140,5,140,219),
      circle(r, "#b94529", "none"), circle(62, "#194b99", "6 4"),
      svg("circle", {cx:140, cy:112, r:4.5, stroke:"#194b99", "stroke-width":2, fill:"white"}),
      pole, axisLabel(235,48,"\\mathrm{Re}\\,z"), axisLabel(189,1,"\\mathrm{Im}\\,z"));
    plot.setAttribute("aria-label", "原点为零点，实轴上极点为 " + a + "，绿色收敛域在半径 " + a +
      " 的圆" + (inside ? "内" : "外，向无穷延伸") + "，不含边界。");
    caption.replaceChildren(inside ? "内侧 " : "外侧 ", math("|z|" + (inside ? "<" : ">") + a));
  }

  function sequence({plot, caption}, a, inside) {
    const values = Array.from({length: 9}, (_, i) => {
      const n = i - 4;
      return (n < 0) === inside ? (inside ? -1 : 1) * a ** n : 0;
    });
    const limit = Math.ceil(Math.max(...values.map(Math.abs)));
    plot.replaceChildren(line(48,32,260,32,"#d4dfeb"), line(48,192,260,192,"#d4dfeb"),
      line(48,112,267,112), line(151,21,151,202),
      tick(45,37,limit,"end"), tick(45,117,0,"end"), tick(45,197,-limit,"end"),
      axisLabel(158,0,"h[n]"), axisLabel(258,85,"n",20));
    values.forEach((v, i) => {
      const n = i - 4, x = 151 + 24*n, y = 112 - 80*v/limit;
      const color = inside ? "#934422" : "#126b65";
      const point = svg("circle", {cx:x, cy:y, r:4, stroke:v ? color : "#627891",
        "stroke-width":1.5, fill:v ? color : "white", "data-n":n, "data-value":v});
      plot.append(line(x,112,x,y,color,2.5), point, tick(x,218,n));
    });
    plot.setAttribute("aria-label", "冲激响应，从负四拍到第四拍依次约为 " +
      values.map(v => +v.toPrecision(4)).join("，"));
    caption.replaceChildren(math(inside ? "h[n]=-a^n u[-n-1]" : "h[n]=a^n u[n]"));
  }

  demos[id] = function () {
    const box = html("section", "demo-box");
    box.dataset.demo = "z-roc";
    const intro = html("p", "demo-note", "先固定正实极点 ", math("a=0.8"), "，从外侧切到内侧。再把极点拖到 ", math("a=1.2"), "。绝对和回到原值时，序列还因果吗？");
    const model = html("div", "", math("H(z)=\\dfrac{1}{1-az^{-1}}=\\dfrac{z}{z-a}"));
    model.style.cssText = "text-align:center;margin:10px 0 16px;font-size:18px";
    const range = html("input");
    Object.assign(range, {type:"range", min:"0.2", max:"1.6", step:"0.1", value:"0.8"});
    range.style.cssText = "min-height:44px;margin:0";
    range.setAttribute("aria-label", "正实极点半径 a");
    const readout = html("span", "demo-value");
    readout.style.fontSize = "16px";
    const slider = html("label", "demo-slider", html("span", "", "极点半径 ", math("a")), readout, range);
    const buttons = html("div");
    buttons.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:6px";
    const controls = html("div", "demo-controls", slider, buttons);
    controls.style.gridTemplateColumns = "repeat(auto-fit,minmax(min(100%,274px),1fr))";
    function button(action, ...children) {
      const b = html("button", "", ...children);
      b.type = "button";
      b.style.cssText = "min-height:44px;min-width:46px;padding:6px 8px;border:1px solid #a7bfd9;border-radius:8px;color:#194b89;background:white;font-size:14px";
      b.addEventListener("click", action);
      buttons.append(b);
      return b;
    }
    let inside = false;
    const outer = button(() => { inside = false; render(); }, "外侧");
    const inner = button(() => { inside = true; render(); }, "内侧");
    button(() => { range.value = "1"; render(); }, math("a=1"));
    button(() => { inside = false; range.value = "0.8"; render(); }, "重置");
    range.addEventListener("input", render);

    const z = chart(), h = chart();
    const charts = html("div", "demo-charts", z.figure, h.figure);
    charts.style.gridTemplateColumns = "repeat(auto-fit,minmax(min(100%,245px),1fr))";
    const verdict = html("strong"), reason = html("div"), sum = html("div");
    sum.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,148px),max-content));column-gap:18px;align-items:center";
    const status = html("div", "demo-status", verdict, reason, sum);
    status.setAttribute("role", "status");
    status.style.cssText = "font-size:14px;margin-top:8px";
    const legend = html("p", "demo-note", "绿色为 ROC，外侧延伸到图外。红叉是极点，红色圆周整圈都不取。蓝圈为原点零点。极点落在蓝虚线所示的单位圆上时，两侧 ROC 都不含单位圆。序列图仅画九拍，纵轴自动缩放。");
    const note = html("p", "demo-note", "内侧展开为 ", math("-\\sum_{k=1}^{\\infty}(z/a)^k"),
      "。令 ", math("n=-k"), "，从 ", math("-1"), " 向左数，保留负号。原点按此级数取零。本例无多项式提前项。分母不能决定 ROC。");
    note.style.marginBottom = "0";

    function render() {
      const a = range.valueAsNumber;
      const stable = inside ? a > 1 : a < 1;
      readout.replaceChildren(math(a.toFixed(1)));
      for (const b of [outer, inner]) {
        const selected = (b === inner) === inside;
        b.setAttribute("aria-pressed", String(selected));
        b.style.background = selected ? "#2457a9" : "white";
        b.style.color = selected ? "white" : "#194b89";
      }
      plane(z, a, inside);
      sequence(h, a, inside);
      verdict.textContent = (inside ? "左边 · 非因果" : "右边 · 因果") +
        (stable ? " · BIBO 稳定" : " · BIBO 不稳定");
      const comparison = a === 1 ? "a=1" : (a < 1 ? "a<1" : "a>1");
      reason.replaceChildren(math(comparison), a === 1 ? "，极点在单位圆上。" :
        stable ? "，ROC 包含单位圆。" : "，单位圆在 ROC 外。");
      let total = "\\infty";
      if (stable) {
        // Express |1-a| in tenths so only recurring decimals use an approximation sign.
        const tenths = Math.abs(Math.round(a * 10) - 10);
        const value = 1000 % tenths === 0 ? "=" + 10 / tenths : "\\approx " + (10 / tenths).toFixed(2);
        total = (inside ? "\\frac{1}{a-1}" : "\\frac{1}{1-a}") + value;
      }
      sum.replaceChildren(math(inside ? "h[-1]=-1/a,\\ h[0]=0" : "h[-1]=0,\\ h[0]=1"),
        math("\\sum_n |h[n]|=" + total));
      sum.lastChild.style.cssText = "display:flex;align-items:center;min-height:32px";
    }
    box.append(html("h3", "", "交互实验 · 同一极点，两种冲激响应"), intro, model,
      controls, status, charts, legend, note);
    render();
    return box;
  };
})();

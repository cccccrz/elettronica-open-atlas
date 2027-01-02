"use strict";
(() => {
  const id = "stat-signal-prediction-wiener-levinson-durbin";
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, id)) return;

  const math = tex => window.ATLAS_EQUATION(tex);
  const fmt = x => String(Number(x.toFixed(5)));
  const number = x => fmt(x).replace("-", "−");
  const par = x => x < 0 ? "(" + fmt(x) + ")" : fmt(x);
  function el(tag, cls, ...parts) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...parts);
    return node;
  }
  const div = (cls, ...parts) => el("div", cls, ...parts);
  const span = (cls, ...parts) => el("span", cls, ...parts);

  // Exact cos(k*pi/3) values. At v=0 the second step reaches P=0 exactly.
  function steps(v) {
    const r = [1+v, 0.5, -0.5, -1, -0.5, 0.5];
    const rows = [];
    let p = r[0], old = [];
    for (let m = 1; m < r.length && p > 0; m++) {
      const sum = old.reduce((s, a, i) => s + a*r[m-1-i], 0);
      const b = r[m] - sum;
      const k = b/p;
      const mirror = old.slice().reverse();
      const next = old.map((a, i) => a - k*mirror[i]);
      next.push(k);
      const error = (1-k*k)*p;
      rows.push({m, old, mirror, sum, b, k, p, next, error});
      old = next;
      p = error;
    }
    return {r, rows};
  }

  // Separate dense elimination on [T_m | r_m]. Each selectable T_m is SPD.
  function direct(r, m) {
    const t = Array.from({length:m}, (_, i) =>
      Array.from({length:m}, (_, j) => r[Math.abs(i-j)]).concat(r[i+1]));
    for (let i = 0; i < m; i++) {
      for (let j = i+1; j < m; j++) {
        const ratio = t[j][i]/t[i][i];
        for (let h = i; h <= m; h++) t[j][h] -= ratio*t[i][h];
      }
    }
    const a = [];
    for (let i = m-1; i >= 0; i--) {
      let rhs = t[i][m];
      for (let j = i+1; j < m; j++) rhs -= t[i][j]*a[j];
      a[i] = rhs/t[i][i];
    }
    return {a, error:r[0] - a.reduce((s, x, i) => s + x*r[i+1], 0)};
  }

  demos[id] = function () {
    const box = el("section", "demo-box");
    box.dataset.demo = "levinson-durbin";
    const rules = [
      "{font-size:14px;color:#183956;line-height:1.55;font-variant-numeric:tabular-nums;container-type:inline-size}",
      " button{background:white;color:#184c86;min-height:44px;border-radius:8px;border:1px solid #a6bdd7;padding:4px 8px}",
      " :focus-visible{outline:2px solid #1854a3;outline-offset:1px}",
      " button:hover:not(:disabled){border-color:#2154a6}",
      " button[aria-pressed=true]{background:#e4efff;border-color:#1854a3;box-shadow:inset 3px 0 #1854a3}",
      " button:disabled{cursor:default;color:#58697c;background:#f2f4f7;border-color:#dee6ed}",
      " input{height:44px;margin:0;min-width:0;width:100%;accent-color:#16579c;cursor:pointer}",
      " .ld-controls, .ld-controls label{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
      " .ld-controls{margin:8px 0}",
      " .ld-controls label{flex:1 1 212px}",
      " .ld-controls input{flex:1 1 104px}",
      " .ld-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(250px,45%)),1fr));gap:10px;margin:8px 0}",
      " .ld-chart{display:grid;gap:5px}",
      " .ld-row{display:grid;grid-template-columns:30px 1fr 1fr;align-items:center;text-align:center;gap:6px;padding:0 8px}",
      " .ld-row b{font-weight:600}",
      " .ld-track{display:block;height:6px;background:#d7e3ef;border-radius:4px;overflow:hidden}",
      " .ld-track i{display:block;height:100%;background:#0a7968}",
      " .ld-calc{background:white;border:1px solid #cdddeb;border-radius:10px;padding:10px;display:grid;gap:6px;align-content:start}",
      " .ld-flow{display:flex;align-items:center;gap:1px 8px;flex-wrap:wrap}",
      " .ld-table{margin:6px 0;background:white;border:1px solid #cbddeb;border-radius:8px;overflow:hidden}",
      " .ld-line{display:grid;grid-template-columns:32px 1fr 1.4fr 1fr 1fr;text-align:center;padding:6px;gap:4px;align-items:center}",
      " .ld-line+.ld-line{border-top:1px solid #dbe6f3}",
      " .ld-head{background:#e8f1ff}",
      " .ld-mirror{color:#984014}",
      " .ld-result{font-weight:650;color:#135298}",
      " .ld-line small{display:none}",
      " .demo-status{font-size:14px;margin:6px 0}",
      " .ld-stop{background:#ffebdc;color:#803405}"
    ];
    const prefix = '[data-demo="levinson-durbin"]';
    const style = el("style", "", rules.map(r => prefix+r).join("\n") +
      "@container (max-width:470px){" +
      prefix+" .ld-head{display:none}"+prefix+" .ld-line:not(.ld-head){grid-template-columns:1fr 1fr}"+
      prefix+" .ld-line small{display:block;font-size:13px;font-weight:400}"+
      prefix+" .ld-line b{grid-column:1/-1;background:#edf4ff}}");

    let selected = 3;
    const variance = el("input", "");
    Object.assign(variance, {type:"range", min:0, max:1, step:0.05, value:0.5});
    variance.setAttribute("aria-label", "白噪声方差");
    variance.addEventListener("input", render);
    const value = span("");
    function button(cls, action, ...parts) {
      const b = el("button", cls, ...parts);
      b.type = "button";
      b.addEventListener("click", action);
      return b;
    }
    const orders = Array.from({length:5}, (_, i) => button("ld-row", () => {
      selected = i+1;
      render();
    }));
    const status = div("demo-status");
    status.setAttribute("role", "status");
    const calc = div("ld-calc"), table = div("ld-table"), check = div(""), trap = div("");
    const flow = (...parts) => div("ld-flow", ...parts);

    function render() {
      const v = variance.valueAsNumber;
      const {r, rows} = steps(v);
      selected = Math.min(selected, rows.length);
      const {m, old, mirror, sum, b, k, p, next, error} = rows[selected-1];
      const ref = direct(r, m);
      value.replaceChildren(math("v="+fmt(v)));
      orders.forEach((btn, i) => {
        const row = rows[i];
        btn.disabled = !row;
        btn.setAttribute("aria-pressed", String(i+1 === m));
        const order = el("b", "", i+1+" 阶");
        if (row) {
          const fill = el("i", "");
          fill.style.width = 100*row.error/r[0]+"%";
          btn.replaceChildren(order, span("", number(row.k)),
            span("", number(row.error), span("ld-track", fill)));
          btn.setAttribute("aria-label", (i+1)+" 阶，反射系数 "+number(row.k)+"，误差方差 "+number(row.error));
        } else {
          btn.replaceChildren(order, span("", "停止"), span("", "—"));
          btn.setAttribute("aria-label", (i+1)+" 阶，递推已停止");
        }
      });
      status.classList.toggle("ld-stop", v === 0);
      if (v === 0) {
        status.replaceChildren("无噪声时，两拍就能预测纯余弦。", math("T_2"), " 仍正定。二阶系数为 (1, −1)，",
          math("\\kappa_2=-1"), "，", math("P_2=0"), "。", math("T_3"),
          " 秩为 2，三阶起系数不唯一，停止递推以免除零。");
      } else {
        status.replaceChildren("白噪声给相关矩阵加上 ", math("vI"), "，各阶都正定。当前从 ",
          math("P_{"+(m-1)+"}\\approx "+fmt(p)), " 降至 ", math("P_"+m+"\\approx "+fmt(error)),
          "，误差方差减少约 ", (100*k*k).toFixed(2)+"%。");
      }
      calc.replaceChildren(el("strong", "", (m-1)+" → "+m+" 阶"),
        flow("新一拍相关", math("R["+m+"]="+fmt(r[m]))),
        flow("减去旧预测贡献", math("B_"+m+"\\approx "+fmt(r[m])+"-"+par(sum)), math("\\approx "+fmt(b))),
        flow("反射系数", math("\\kappa_"+m+"\\approx "+fmt(b)+"/"+fmt(p)), math("\\approx "+fmt(k))),
        flow("剩余方差", math("P_"+m+"\\approx(1-"+par(k)+"^2)\\cdot "+fmt(p)), math("\\approx "+fmt(error))),
        flow("直接解的误差方差", math("P_"+m+"\\approx "+fmt(ref.error))));
      if (m > 1) calc.append(flow("首项更新",
        math("a_1^{("+m+")}\\approx "+fmt(old[0])), math("-"+par(k)+"\\cdot "+par(mirror[0])),
        math("\\approx "+fmt(next[0]))));
      const headers = ["旧值", "镜像旧值", "递推新值", "直接解"];
      table.replaceChildren(div("ld-line ld-head", math("j"), ...headers.map(s => span("", s))));
      next.forEach((a, i) => {
        const added = i === m-1;
        const fields = [added ? "—" : number(old[i]),
          added ? "新增 κ" : "第 "+(m-1-i)+" 项　"+number(mirror[i]), number(a), number(ref.a[i])];
        const cells = fields.map((s, j) => span(["","ld-mirror","ld-result",""][j], el("small", "", headers[j]), s));
        table.append(div("ld-line", el("b", "", String(i+1)), ...cells));
      });
      check.replaceChildren(m === 1 ? "第一项直接填入 " : "各旧值同时减去反射系数与镜像旧值的乘积，末项填入 ", math("\\kappa_"+m),
        "。用消元法直接解同阶 Yule–Walker 方程作对照。");
      if (m >= 3) {
        // The last old entry needs the original first entry, even after row 1 was computed.
        const wrong = old[m-2] - k*next[0];
        trap.replaceChildren("若先覆盖第一项，第 "+(m-1)+" 项会误用 "+number(next[0])+
          "，算出 "+number(wrong)+"。保留旧的 "+number(old[0])+" 才得到 "+number(next[m-2])+"。");
      } else {
        trap.replaceChildren(m === 1 ? "一阶还没有旧系数要修正。" :
          "二阶只有一个旧系数，它的镜像就是自己。");
      }
    }

    box.append(style, el("h3", "", "交互实验 · 升一阶，哪些系数要一起改？"),
      div("", "单位功率的实余弦信号 ", math("\\sqrt{2}\\cos(\\pi n/3+\\Phi)"),
        " 加独立零均值白噪声。初相在一周期内均匀分布。理论自相关为 ",
        math("R[k]=\\cos(\\pi k/3)+v\\delta[k]"), "。"),
      div("ld-controls", el("label", "", "噪声方差", value, variance),
        button("", () => { variance.value = 0; selected = 2; render(); }, "无噪声"),
        button("", () => { variance.value = 0.5; selected = 3; render(); }, "复位")),
      div("", "点选阶数，观察直接预测系数。误差滤波器的滞后项系数取相反号。绿条长度为 ",
        math("P_m/P_0"), "，", math("P_0=1+v"), "。数值至多显示五位小数。"),
      div("ld-pair", div("ld-chart", div("ld-row", "阶数", span("", "反射系数 ", math("\\kappa_m")),
        span("", "误差方差 ", math("P_m"))), ...orders), calc),
      status, check, table, trap);
    render();
    return box;
  };
})();

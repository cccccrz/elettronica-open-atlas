"use strict";
// Companion panel for the Banker lesson. Both checks read the same immutable snapshot.
(() => {
  const held = [[1, 0], [0, 1], [0, 1], [0, 0]];
  const max = [[1, 2], [2, 1], [1, 1], [2, 0]];
  const need = max.map((row, i) => row.map((v, j) => v - held[i][j]));
  const total = [2, 2];
  const available = total.map((v, j) => v - held.reduce((sum, row) => sum + row[j], 0));
  const add = (a, b) => a.map((v, j) => v + b[j]);
  const vec = row => "(" + row.join(",") + ")";
  const pid = i => "P" + i;

  // A stopped check keeps its last state while the other can still advance.
  function trace(demand, detection) {
    let work = available;
    const finish = held.map(row => detection && row.every(v => v === 0));
    const states = [];
    while (true) {
      const remaining = held.map((_, i) => i).filter(i => !finish[i]);
      const next = remaining.find(i => demand[i].every((v, j) => v <= work[j]));
      states.push({ work, finish: finish.map(Number), remaining, next });
      if (next === undefined) return states;
      work = add(work, held[next]);
      finish[next] = true;
    }
  }

  const math = tex => window.ATLAS_EQUATION(tex);
  function node(tag, ...children) {
    const n = document.createElement(tag);
    n.append(...children);
    return n;
  }
  function note(...children) {
    const n = node("p", ...children);
    n.className = "demo-note";
    n.style.margin = "0 0 10px";
    return n;
  }

  window.ATLAS_DEADLOCK_COMPARISON = function () {
    const box = node("section", node("h3", "同样不安全，何时会死锁？"));
    box.className = "demo-box";
    box.dataset.demo = "deadlock-comparison";
    box.style.padding = "12px";
    box.append(
      note("安全性检查按最大剩余需求 Need 推演。", node("strong", "死锁检测"),
        "（Deadlock detection）只看当前请求 Request。假设请求须一次满足，等待时不释放资源，资源不可抢占。检测时假定进程拿到这次请求的资源后就能完成并归还全部资源，暂不考虑未来追加的请求。"),
      note("换一组数据。向量按 ", math("(A,B)"), " 排列，总量 ", math(vec(total)),
        "，初始可用 ", math(vec(available)), "。只改变 P0 本次请求的 B 数量。P2 归还资源后，谁能接着走？")
    );

    function button(label, act) {
      const b = node("button", label);
      b.type = "button";
      b.addEventListener("click", act);
      b.style.cssText = "min-height:44px;min-width:0;padding:5px 2px;border:1px solid #93aec9;border-radius:8px;background:white;color:#17334f;font-size:14px;font-weight:600";
      return b;
    }
    function group(label, ...buttons) {
      const row = node("div", ...buttons);
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", label);
      row.style.cssText = "display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px";
      return row;
    }
    const presets = [1, 2].map(n => button("P0 要 " + n + " 个 B", () => select(n)));
    const header = node("tr");
    for (const label of ["进程", "持有", "上限", "Need", "请求"]) {
      const th = node("th", label);
      th.scope = "col";
      header.append(th);
    }
    const tbody = node("tbody");
    const table = node("table", node("thead", header), tbody);
    table.setAttribute("aria-label", "分配快照，依次为进程、已分配量、最大需求、最大剩余需求和当前请求");
    table.style.cssText = "width:100%;border-collapse:collapse;font-size:14px;line-height:1.55;text-align:center;margin:8px 0";
    const prev = button("上一步", () => move(step - 1));
    const next = button("下一步", () => move(step + 1));
    const reset = button("复位", () => move(0));
    const panels = node("div");
    panels.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:8px;margin:10px 0";
    const status = note();
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    status.style.cssText = "margin:10px 0;padding:7px 10px;background:white;border-left:3px solid #2457a9";
    box.append(group("选择当前请求并重新开始", ...presets), table,
      note("Finish 按 P0 至 P3 排列，1 表示无需再查。安全性检查初值全为 0。死锁检测把未持有资源的 P3 标为 1。即使它仍在等待，也没有资源可释放给别人。"),
      group("同步推演两种检查", prev, next, reset), status, panels,
      note("每步按编号选第一个符合条件的进程。临时借入与归还抵消，Work 只净增原持有量（Allocation）。多实例下即使等待关系有环，也要检查其他持有者能否释放所需资源。")
    );

    let request, detection, step;
    const safety = trace(need, false);
    function select(n) {
      request = [[0, n], [2, 0], [1, 0], [2, 0]];
      detection = trace(request, true);
      presets.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(n === i + 1));
        b.style.background = n === i + 1 ? "#dceaff" : "white";
      });
      tbody.replaceChildren();
      held.forEach((row, i) => {
        const name = node("th", pid(i));
        name.scope = "row";
        const tr = node("tr", name);
        for (const v of [row, max[i], need[i], request[i]]) tr.append(node("td", math(vec(v))));
        if (i === 0) tr.lastChild.style.background = "#dceaff";
        tbody.append(tr);
      });
      for (const cell of table.querySelectorAll("th,td")) {
        cell.style.padding = "4px 1px";
        cell.style.borderBottom = "1px solid #c9d8e9";
      }
      move(0);
    }

    function panel(states, demand, detect) {
      const k = Math.min(step, states.length - 1);
      const { work, finish, remaining, next: i } = states[k];
      const name = detect ? "Request" : "Need";
      const heading = node("div", node("strong", detect ? "死锁检测" : "安全性检查"),
        math("\\mathrm{" + name + "}_i\\leq\\mathrm{Work}"));
      heading.style.cssText = "display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;color:#184881";
      const p = node("div", heading,
        node("div", "Work ", math(vec(work))), node("div", "Finish ", math(vec(finish))));
      p.className = "demo-status";
      p.dataset.check = name;
      p.style.cssText = "font-size:14px;min-height:15.2em";
      for (let j = 0; j < k; j++) {
        const before = states[j], id = before.next;
        p.append(node("div", pid(id) + " 释放后 ",
          math(vec(before.work) + "+" + vec(held[id]) + "=" + vec(states[j + 1].work))));
      }
      if (i !== undefined) {
        p.append(node("div", "下一步可选 " + pid(i) + "，", math(vec(demand[i]) + "\\leq" + vec(work))));
        return p;
      }
      const result = node("strong");
      p.append(result);
      if (remaining.length) {
        result.style.color = "#8a3229";
        result.textContent = detect ? "死锁：" + remaining.map(pid).join("、") : "不安全：无法继续";
        for (const r of remaining) {
          const j = demand[r].findIndex((v, j) => v > work[j]);
          p.append(node("div", pid(r) + " 缺 " + "AB"[j] + "，", math(demand[r][j] + ">" + work[j])));
        }
      } else {
        result.style.color = "#086653";
        result.textContent = detect ? "当前未检测到死锁" : "安全";
      }
      return p;
    }

    function move(index) {
      const last = Math.max(safety.length, detection.length) - 1;
      step = Math.max(0, Math.min(last, index));
      prev.disabled = step === 0;
      next.disabled = step === last;
      next.style.background = next.disabled ? "#edf2f7" : "#2457a9";
      next.style.color = next.disabled ? "#526577" : "white";
      prev.style.background = prev.disabled ? "#edf2f7" : "white";
      panels.replaceChildren(panel(safety, need, false), panel(detection, request, true));
      const current = detection[Math.min(step, detection.length - 1)];
      const outcome = step === 0 ? "P2 的请求恰好等于可用量，两种检查都能推进。"
        : current.next === undefined && current.remaining.length ? "P0 要两个 B，P1 要两个 A，各只剩一个可用。两者都无法释放，已发生死锁。"
        : step === last ? "不安全，但当前未死锁。若将来追加请求，仍需重新判断。"
        : step === 1 ? "归还的一个 B 足以满足 P0 这次的请求，却不够满足其最大剩余需求。"
        : "P0 归还一个 A，P1 的请求现在也能满足。";
      status.textContent = "P0 请求 " + request[0][1] + " 个 B · 第 " + step + " 步 · " + outcome;
    }
    select(1);
    return box;
  };
})();

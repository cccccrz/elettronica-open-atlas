"use strict";
// A sequential interleaving model, with no live threads or shared-memory code.
(() => {
  const demos = window.ATLAS_DEMOS;
  if (!demos || Object.prototype.hasOwnProperty.call(demos, "mutex")) return;

  const threads = ["A", "B"];
  const increment = {A: 1, B: 2};
  const bare = ["读", "加", "写"];
  const guarded = ["取锁", ...bare, "解锁"];
  const plans = {
    none: {A: bare, B: bare},
    one: {A: guarded, B: bare},
    both: {A: guarded, B: guarded}
  };
  const initial = () => ({
    value: 0, owner: null,
    A: {pc: 0, local: null, readValue: null}, B: {pc: 0, local: null, readValue: null}
  });
  const next = (plan, state, t) => plan[t][state[t].pc];
  const blocked = (plan, state, t) => next(plan, state, t) === "取锁" && state.owner !== null;

  // Each successful step produces a snapshot. Waiting never consumes a step.
  function advance(plan, before, t) {
    const op = next(plan, before, t);
    if (!op || blocked(plan, before, t)) return null;
    const lane = {...before[t], pc: before[t].pc + 1};
    const state = {...before, [t]: lane};
    switch (op) {
      case "取锁": state.owner = t; break;
      case "读":
        lane.readValue = before.value;
        lane.local = lane.readValue;
        break;
      case "加": lane.local += increment[t]; break;
      case "写": state.value = lane.local; break;
      case "解锁": state.owner = null; break;
    }
    const result = bare.includes(op) ? (op === "加" ? "至 " : " ") + lane.local : "";
    state.event = t + " " + op + result;
    return state;
  }

  demos.mutex = function () {
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "mutex-coverage";
    box.innerHTML = `
      <style>
        [data-demo="mutex-coverage"] {container-type:inline-size;font-size:14px;line-height:1.6;color:#193855}
        [data-demo="mutex-coverage"] .mc-grid {display:grid;gap:7px;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
        [data-demo="mutex-coverage"] button {padding:5px 3px;min-height:44px;border:1px solid #99b3d1;border-radius:8px;font:inherit;font-weight:600;color:#194b8c;background:white;cursor:pointer}
        [data-demo="mutex-coverage"] button:focus-visible {outline:3px solid #965007;outline-offset:1px}
        [data-demo="mutex-coverage"] button:hover:enabled {border-color:#204e94}
        [data-demo="mutex-coverage"] button[aria-pressed="true"] {background:#205497;color:white;border-color:#205497}
        [data-demo="mutex-coverage"] button:disabled {background:#f5f7fa;color:#58697e;border-color:#ccd8e6;cursor:default}
        [data-demo="mutex-coverage"] .mc-count {display:flex;align-items:center;justify-content:space-between;gap:3px 12px;flex-wrap:wrap;padding:5px 0;color:#244e84}
        [data-demo="mutex-coverage"] .mc-value {font-size:24px;font-variant-numeric:tabular-nums}
        [data-demo="mutex-coverage"] .mc-lane {display:grid;grid-template-columns:118px 1fr 110px;background:white;border:1px solid #c8daeb;border-radius:10px;align-items:center;gap:8px;padding:9px;margin-bottom:8px}
        [data-demo="mutex-coverage"] .mc-lane button {background:#eaf3ff}
        [data-demo="mutex-coverage"] .mc-track {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;text-align:center}
        [data-demo="mutex-coverage"] .mc-track span {border-bottom:3px solid #d5dfeb;padding:5px 0;color:#50667c}
        [data-demo="mutex-coverage"] .mc-track [aria-current] {background:#e6efff;border-color:#21539b;color:#183e79;font-weight:700}
        [data-demo="mutex-coverage"] .mc-track .mc-done {background:#e1f5f0;border-color:#18816a;color:#125b4c}
        [data-demo="mutex-coverage"] .mc-track .mc-missing {border-bottom:2px dashed #c1cede}
        [data-demo="mutex-coverage"] .mc-log {display:flex;gap:5px;flex-wrap:wrap;padding:8px 0}
        [data-demo="mutex-coverage"] .mc-log span {padding:2px 6px;background:white;border:1px solid #c6d8eb;border-radius:5px;font-size:13px}
        [data-demo="mutex-coverage"] .mc-log b {font-size:12px;color:#536783;margin-right:5px}
        [data-demo="mutex-coverage"] .demo-status {font-size:14px;margin-bottom:10px}
        [data-demo="mutex-coverage"] [data-loss="true"] {background:#ffeddf;color:#843909}
        @container (max-width: 535px) {
          [data-demo="mutex-coverage"] .mc-lane {grid-template-columns:1fr 1fr}
          [data-demo="mutex-coverage"] .mc-track {grid-area:2/1/3/3;gap:3px}
          [data-demo="mutex-coverage"] .mc-grid.mc-tools {grid-template: auto auto / 1fr 1fr;grid-auto-flow:row}
        }
      </style>
      <h3>交互实验 · 锁能挡住谁？</h3>
      <p class="demo-note">计数器从 0 开始。A 加 1，B 加 2，目标是 3。A 持锁时，B 还能写吗？先让 A 取锁，再点 B 的按钮。换成「共用一把锁」试一次。</p>
      <div class="mc-grid" role="group" aria-label="切换保护方式并重新开始">
        <button type="button" data-mode="none">都不加锁</button>
        <button type="button" data-mode="one">仅 A 用锁</button>
        <button type="button" data-mode="both">共用一把锁</button>
      </div>
      <div class="mc-count">
        <span>共享值 <strong class="mc-value"></strong> / 目标 3</span>
        <strong class="mc-owner"></strong>
        <span class="mc-progress"></span>
      </div>
      <div class="mc-lanes"></div>
      <div class="mc-grid mc-tools">
        <button type="button" data-action="undo">退一步</button>
        <button type="button" data-action="reset">重置</button>
        <button type="button" data-action="alternate">从头交替执行</button>
        <button type="button" data-action="serial">从头顺序执行</button>
      </div>
      <div class="mc-log" role="group" aria-label="已执行步骤"></div>
      <div class="demo-status" role="status" aria-atomic="true"></div>
      <div><strong>模型边界</strong>　每步不可分割。读操作把当前共享值复制到局部，加法只改副本，写操作把副本存回共享计数器。交替时从 A 开始，跳过无法推进的一方。顺序执行时先跑完 A 再跑 B。这些顺序一致的交错仅供推演，不能用来列举真实程序的可能输出。</div>
      <div style="margin-top:6px">在 C/C++ 中，两线程访问同一计数器，至少一次写、至少一次非原子，且两者没有先行发生（happens-before）关系，就构成数据竞争，行为未定义。即使某次得到 3，也不能证明同步正确。</div>
      <div style="margin-top:6px">用锁时，所有冲突访问都要遵守同一把锁的规则，每次更新从读到写都要持锁。也可把这个独立计数器设为原子对象，两边都用一次原子读改写（如 fetch_add）完成累加。分开做原子读和原子写仍可能丢失更新。</div>`;

    const get = selector => box.querySelector(selector);
    const modes = box.querySelectorAll("[data-mode]");
    const undo = get('[data-action="undo"]');
    const lanes = {};
    for (const t of threads) {
      const row = document.createElement("div");
      row.className = "mc-lane";
      row.innerHTML = `<div><strong>${t} · 局部值 <span></span></strong><div class="mc-guard"></div></div>
        <div class="mc-track"></div><button type="button" data-thread="${t}"></button>`;
      const button = row.querySelector("button");
      button.addEventListener("click", () => {
        render(step(t) ? null : t);
      });
      const track = row.querySelector(".mc-track");
      const cells = guarded.map(() => {
        const cell = document.createElement("span");
        track.append(cell);
        return cell;
      });
      lanes[t] = {button, cells, local: row.querySelector("span"), guard: row.querySelector(".mc-guard")};
      get(".mc-lanes").append(row);
    }

    let mode = "one", history = [initial()];
    function step(t) {
      const state = advance(plans[mode], history.at(-1), t);
      if (!state) return false;
      history.push(state);
      return true;
    }
    function run(alternate) {
      history = [initial()];
      if (alternate) {
        // Both lanes get a turn, including when A succeeds.
        while (true) {
          const a = step("A"), b = step("B");
          if (!a && !b) break;
        }
      } else {
        for (const t of threads) while (step(t)) { /* finish this lane */ }
      }
      render();
    }

    function explain(s, waiting, writes, loss) {
      if (waiting) return waiting + " 取不到锁，读数和进度都不变。请先让 " + s.owner + " 执行到解锁。";
      if (loss) {
        const last = s.value === 1 ? "A" : "B";
        const lost = last === "A" ? "B" : "A";
        return "丢失更新。两边都读到 0，" + last + " 最后写入 " + s.value +
          "，覆盖了 " + lost + " 写入的 " + increment[lost] + "。" + (s.owner ? "还需解锁。" : "");
      }
      if (writes === 2) return (mode === "both" ?
        "两次累加都保留了。同一把锁让后取锁的一方读到前一次更新。" :
        "这次得到 3，因为第二次读发生在第一次写之后。试试交替执行，检查保护是否足够。") +
        (s.owner ? "还需解锁。" : "");
      if (writes === 1) {
        const pending = threads.find(t => s[t].pc <= plans[mode][t].indexOf("写"));
        const read = s[pending].readValue;
        if (read === null) return "第一次写回已生效。另一方再读时会取到 " + s.value + "，能在此基础上累加。";
        if (read !== s.value) return pending + " 读的是 " + read + "，共享值已变成 " + s.value + "。继续用旧副本写回会覆盖刚才的更新。";
        return pending + " 读到的 " + read + " 已包含第一次更新。在此基础上累加就能保留两次更新。";
      }
      if (s.A.readValue !== null && s.B.readValue !== null) return "两边都读到 0。先写入的增量会被后一次写回覆盖。";
      if (mode === "both") return s.owner ? s.owner + " 持锁，另一方须等到解锁才能取锁。" : "两边都要先取得同一把锁，再读共享值。";
      return mode === "one" ? "只有 A 使用锁。即使 A 持锁，B 也可以直接读写共享值。" : "两边都不取锁。如果它们在第一次写回前各读一次，会发生什么？";
    }

    function render(waiting) {
      const s = history.at(-1), plan = plans[mode];
      let writes = 0;
      for (const t of threads) {
        const {button, cells, local, guard} = lanes[t];
        const op = next(plan, s, t);
        if (s[t].pc > plan[t].indexOf("写")) writes++;
        const busy = blocked(plan, s, t);
        local.textContent = s[t].local ?? "—";
        guard.textContent = plan[t] === bare ? "不加锁" : s.owner === t ? "持锁中" :
          !op ? "已解锁" : busy ? "锁被占用" : "可取锁";
        button.disabled = !op;
        button.textContent = t + " " + (!op ? "已完成" : busy ? "尝试取锁" : op === "加" ? "加 " + increment[t] : op);
        cells.forEach((cell, i) => {
          const j = plan[t].indexOf(guarded[i]);
          cell.textContent = j < 0 ? "—" : guarded[i] === "加" ? "加 " + increment[t] : guarded[i];
          cell.className = j < 0 ? "mc-missing" : j < s[t].pc ? "mc-done" : "";
          if (j === s[t].pc) cell.setAttribute("aria-current", "step");
          else cell.removeAttribute("aria-current");
        });
      }
      modes.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      undo.disabled = history.length === 1;
      get(".mc-value").textContent = s.value;
      get(".mc-owner").textContent = mode === "none" ? "未使用锁" : s.owner ? s.owner + " 持锁" : "锁空闲";
      get(".mc-progress").textContent = "已写回 " + writes + " 次";
      const log = get(".mc-log");
      log.replaceChildren();
      if (undo.disabled) log.textContent = "蓝色是下一步，绿色是已完成的步骤。切换保护方式会重置。";
      history.slice(1).forEach((state,i) => {
        const item = document.createElement("span"), order = document.createElement("b");
        order.textContent = i + 1;
        item.append(order, state.event);
        log.append(item);
      });
      const status = get(".demo-status");
      const loss = writes === 2 && s.value !== 3;
      status.dataset.loss = String(loss);
      status.textContent = (waiting || !s.event || writes === 2 ? "" : s.event + "。") + explain(s, waiting, writes, loss);
    }

    function reset() { history = [initial()]; render(); }
    modes.forEach(b => b.addEventListener("click", () => {
      if (mode !== b.dataset.mode) { mode = b.dataset.mode; reset(); }
    }));
    undo.addEventListener("click", () => { if (history.length > 1) history.pop(); render(); });
    get('[data-action="reset"]').addEventListener("click", reset);
    get('[data-action="alternate"]').addEventListener("click", () => run(true));
    get('[data-action="serial"]').addEventListener("click", () => run(false));
    render();
    return box;
  };
})();

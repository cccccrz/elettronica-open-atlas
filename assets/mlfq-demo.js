"use strict";
(() => {
  const registry = window.ATLAS_DEMOS;
  const id = "os-concurrency-scheduling-queues";
  if (!registry || Object.prototype.hasOwnProperty.call(registry, id)) return;

  const levels = ["高", "低"], quantum = [2, 3], allotment = [4, 6];
  // Both arrive at zero. Bursts alternate CPU and I/O in ms.
  const jobs = [{name: "A", bursts: [1, 6, 5]}, {name: "B", bursts: [10]}];

  function simulate() {
    const tasks = jobs.map(({name, bursts}) => ({
      name, bursts: bursts.slice(1), left: bursts[0], wake: Infinity,
      level: 0, slice: quantum[0], quota: allotment[0]
    }));
    const queues = [tasks.slice(), []], frames = [];
    let now = 0, cpu = null;
    let events = ["两者同时到达，A 先入高层，B 排在其后。"];

    while (true) {
      if (cpu && cpu.level && queues[0].length) {
        events.push(queues[0][0].name + " 抢占 " + cpu.name + "，后者保留余片 " + cpu.slice + " ms。");
        queues[1].unshift(cpu);
        cpu = null;
      }
      cpu ??= queues[0].shift() || queues[1].shift() || null;
      const next = Math.min(...tasks.map(p => p.wake),
        cpu ? now + Math.min(cpu.left, cpu.slice, cpu.quota) : Infinity);
      const rows = tasks.map(p => {
        const blocked = p.wake !== Infinity;
        const state = !p.left ? "完成" : blocked ? "阻塞" : p === cpu ? "运行" : "就绪";
        const total = p.left + p.bursts.reduce((sum, n, i) => sum + (i % 2 ? n : 0), 0);
        return [p.name, state, p.left ? levels[p.level] : "–", total,
          p.left && !blocked ? p.slice : "–", p.left ? p.quota : "–"];
      });
      frames.push({now, next, events, rows, run: cpu?.name,
        ready: queues.map(q => q.map(p => p.name).join(" → ") || "空")});
      if (next === Infinity) return frames;

      events = [];
      const elapsed = next - now;
      now = next;
      if (cpu) {
        cpu.left -= elapsed;
        cpu.slice -= elapsed;
        cpu.quota -= elapsed;
        if (!cpu.left && !cpu.bursts.length) {
          events.push(cpu.name + " 完成" + (!cpu.quota ? "，配额也恰好用尽，无需再排队。" : "。"));
          cpu = null;
        }
      }
      // Wakeups join before the outgoing task rotates or changes level.
      for (const p of tasks) {
        if (p.wake !== now) continue;
        p.wake = Infinity;
        p.slice = quantum[p.level];
        queues[p.level].push(p);
        events.push(p.name + " 的 I/O 结束，配额还剩 " + p.quota + " ms。");
      }
      if (!cpu || (cpu.left && cpu.slice && cpu.quota)) continue;
      if (!cpu.quota) {
        const reason = cpu.slice ? "片还剩 " + cpu.slice + " ms，配额先用尽" : "片和配额同时用尽";
        events.push(cpu.name + " 的时间" + reason + (cpu.level ? "，留在低层续额。" : "，降到低层。"));
        cpu.level = 1;
        cpu.quota = allotment[1];
      } else if (cpu.left) {
        events.push(cpu.name + " 片满，配额还剩 " + cpu.quota + " ms，回到本层队尾。");
      }
      cpu.slice = quantum[cpu.level];
      if (!cpu.left) {
        cpu.wake = now + cpu.bursts.shift();
        cpu.left = cpu.bursts.shift();
        events.push(cpu.name + " 开始 I/O，余片作废，" + cpu.wake + " ms 时返回。");
      } else {
        queues[cpu.level].push(cpu);
      }
      cpu = null;
    }
  }

  registry[id] = function () {
    const frames = simulate();
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "mlfq";
    box.innerHTML = `
      <style>
        [data-demo="mlfq"] {font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#183754}
        [data-demo="mlfq"] summary {color:#2457a9;font-weight:600;cursor:pointer;padding:10px 0}
        [data-demo="mlfq"] .ml-controls {display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:6px 0 10px}
        [data-demo="mlfq"] button {min-height:44px;background:white;border:1px solid #abc4df;border-radius:7px;color:#2457a9;font:inherit;font-weight:600;padding:2px}
        [data-demo="mlfq"] button:nth-child(3):enabled {background:#2457a9;color:white}
        [data-demo="mlfq"] button:disabled {background:#edf2f7;color:#617383}
        [data-demo="mlfq"] [role=status] {background:white;border-left:3px solid #2457a9;padding:8px;min-height:6.1em}
        [data-demo="mlfq"] table {width:100%;margin:10px 0 4px;table-layout:fixed;border-collapse:collapse;font:inherit}
        [data-demo="mlfq"] :is(td,th) {font-size:14px;text-align:center;padding:4px 0;border:0;border-bottom:1px solid #d5e2ef}
        [data-demo="mlfq"] th {background:#e5effb}
        [data-demo="mlfq"] .ml-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px;margin:10px 0}
        [data-demo="mlfq"] .ml-strip {display:grid;grid-template-columns:2fr repeat(8,1fr);gap:1px;text-align:center;line-height:26px}
        [data-demo="mlfq"] [data-mark] {background:#eaf0f6}
        [data-demo="mlfq"] :is([data-mark="A"],[data-mark="B"],[data-mark="高"]) {background:#235aac;color:white}
        [data-demo="mlfq"] [data-mark="低"] {background:#58438e;color:white}
        [data-demo="mlfq"] [data-mark="等"] {background:#ffe6ad;color:#704308}
        [data-demo="mlfq"] [data-mark="阻"] {background:#bceee4;color:#074c48}
        @media(max-width:500px){[data-demo="mlfq"] [role=status] {min-height:8.2em}}
      </style>
      <h3>交互实验 · 做完 I/O，配额会补满吗？</h3>
      <div>单核，切换不耗时，单位为毫秒（ms）。A 和 B 同时到达。A 先跑 1 ms，做 6 ms 的 I/O，再跑 5 ms。B 只需 10 ms 的 CPU 时间。</div>
      <div><strong class="term-highlight">时间片</strong>（time slice）限制一轮运行的时长，<strong class="term-highlight">配额</strong>（time allotment）限制同一层多轮累计的 CPU 时间。</div>
      <div>高层片长 2、配额 4，低层片长 3、配额 6。只有运行才扣这两项。A 做完 I/O 回来时，哪一项恢复了初值？</div>
      <details><summary>同刻先处理谁？怎样续片？</summary>
        本实验两层都用 RR，高层严格优先，不提升。先扣实际运行时间，完成的进程直接退出。I/O 返回者按 A、B 顺序回本层队尾，领新片，保留配额。<br>
        再看原运行者。配额耗尽就降级并领新片和新配额，已在低层则留在低层重领。若此时要做 I/O，就阻塞并丢弃余片。否则降级、续额或片满的进程排到相应队尾，若只是片满，就只换新片，保留配额。<br>
        最后选队首。高层可抢占仍在运行的低层进程，被抢占者回低层队首，保留余片和配额。同层不抢占。
      </details>
      <div class="ml-controls" role="group" aria-label="多级反馈队列事件">
        <button type="button">复位</button><button type="button">上一步</button>
        <button type="button">下一步</button><button type="button">终局</button>
      </div>
      <div role="status" aria-atomic="true"><b></b><div></div><div></div></div>
      <table aria-label="调度后各进程的剩余时间（毫秒）"><thead><tr>
        <th>进程</th><th>状态</th><th>层级</th><th>CPU余</th><th>片余</th><th>额余</th>
      </tr></thead><tbody></tbody></table>
      <div>CPU 余量含后续各段，片余和额余只看当前层。短横线表示不适用。</div>
      <div class="ml-grid" role="group" aria-label="已经过的时间线"></div>
      <div>每格从标示时刻起算 1 ms。高、低表示运行层级，等表示就绪（Ready），阻表示 I/O 阻塞。短横线表示已完成，空白表示尚未推演。</div>
      <details><summary>核对 A 的降级时刻</summary>
        <div class="ml-answer"></div>
      </details>`;
    const [reset, prev, next, end] = box.querySelectorAll("button");
    const status = box.querySelector("[role=status]").children;
    const rows = jobs.map(() => {
      const row = box.querySelector("tbody").insertRow();
      return Array.from({length: 6}, () => row.insertCell());
    });
    const grid = box.querySelector(".ml-grid");
    const duration = frames.at(-1).now;
    const cells = [];
    for (let start = 0; start < duration; start += 8) {
      const strip = document.createElement("div");
      strip.className = "ml-strip";
      grid.append(strip);
      ["ms", "CPU", ...jobs.map(p => p.name)].forEach((label, i) => {
        strip.append(Object.assign(document.createElement("b"), {textContent: label}));
        for (let t = start; t < Math.min(start + 8, duration); t++) {
          const cell = document.createElement("span");
          strip.append(cell);
          if (!i) {
            cell.textContent = t;
            cells[t] = [];
          } else cells[t].push(cell);
        }
      });
    }
    const math = window.ATLAS_EQUATION;
    box.querySelector(".ml-answer").append(
      "A 在 I/O 前用掉 1 ms。到 7 ms 时，时间片恢复到 2 ms，配额只剩 ",
      math("4-1=3"), " ms。再跑一片后，配额只够跑 1 ms，所以在 ",
      math("7+2+1=10"), " ms 时就降级。若把配额也补满，就会误算成 ",
      math("7+4=11"), " ms。在终局的时间线上，A 行恰好有四格「高」。"
    );

    let step;
    function draw(index) {
      step = index;
      const frame = frames[index];
      const done = index === frames.length - 1;
      status[0].textContent = frame.now + " ms · " + (done ? "全部完成" : "CPU " + (frame.run || "空闲"));
      status[1].textContent = frame.events.join("");
      status[2].textContent = "就绪队列　高层 " + frame.ready[0] + "　低层 " + frame.ready[1];
      frame.rows.forEach((row, i) => row.forEach((value, j) => rows[i][j].textContent = value));
      cells.forEach((column, t) => {
        const f = frames.find(item => t < item.next);
        const marks = [f.run || "空", ...f.rows.map(([, state, level]) =>
          state === "运行" ? level : state === "就绪" ? "等" : state === "阻塞" ? "阻" : "–")];
        column.forEach((cell, i) => cell.textContent = cell.dataset.mark = t < frame.now ? marks[i] : "");
      });
      prev.disabled = reset.disabled = !step;
      next.disabled = end.disabled = done;
    }
    reset.onclick = () => draw(0);
    prev.onclick = () => draw(step - 1);
    next.onclick = () => draw(step + 1);
    end.onclick = () => draw(frames.length - 1);
    draw(0);
    return box;
  };
})();

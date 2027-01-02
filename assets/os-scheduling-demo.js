"use strict";
(() => {
  const registry = window.ATLAS_DEMOS;
  const id = "os-concurrency-scheduling-policies";
  if (!registry || Object.prototype.hasOwnProperty.call(registry, id)) return;

  // Arrival, first CPU burst, independent I/O, second CPU burst (ms).
  const jobs = [[0, 5, 5, 1], [1, 1, 2, 1], [2, 1, 3, 2]];
  const quantum = 2;

  function simulate(policy) {
    const tasks = jobs.map(([arrival, left, io, second], i) => ({
      name: "ABC"[i], arrival, left, io, second, wake: arrival,
      phase: 1, wait: 0, first: null, finish: null
    }));
    const queue = [], frames = [];
    let now = 0, cpu = null, expiry = Infinity;
    while (true) {
      const events = [];
      if (cpu && cpu.left === 0) {
        if (cpu.phase === 1) {
          cpu.phase = 2;
          cpu.left = cpu.second;
          cpu.wake = now + cpu.io;
          events.push(cpu.name + " 开始 I/O");
        } else {
          cpu.finish = now;
          events.push(cpu.name + " 完成");
        }
        cpu = null;
      }
      for (const p of tasks) {
        if (p.wake !== now) continue;
        events.push(p.name + (p.phase === 1 ? " 到达" : " I/O 结束"));
        p.wake = Infinity;
        queue.push(p);
      }
      if (cpu && expiry === now) {
        events.push(cpu.name + " 片满");
        queue.push(cpu);
        cpu = null;
      }
      if (policy === "SRTF") {
        // Stable sort preserves FIFO among equal remaining bursts.
        queue.sort((a, b) => a.left - b.left);
        if (cpu && queue.length && queue[0].left < cpu.left) {
          events.push(queue[0].name + " 抢占 " + cpu.name);
          queue.push(cpu);
          queue.sort((a, b) => a.left - b.left);
          cpu = null;
        }
      }
      if (!cpu && queue.length) {
        // SJF compares the next bursts only at dispatch, keeping FIFO on ties.
        if (policy === "SJF") queue.sort((a, b) => a.left - b.left);
        cpu = queue.shift();
        cpu.first ??= now;
        expiry = policy === "RR" ? now + quantum : Infinity;
      }
      const next = Math.min(...tasks.map(p => p.wake),
        cpu ? now + cpu.left : Infinity, cpu ? expiry : Infinity);
      const rows = tasks.map(p => ({
        state: p.finish !== null ? "完成" : p.arrival > now ? "未到" :
          p === cpu ? "运行" : Number.isFinite(p.wake) ? "I/O" : "就绪",
        left: p.left, wait: p.wait, finish: p.finish,
        turn: p.finish === null ? null : p.finish - p.arrival,
        response: p.first === null ? null : p.first - p.arrival
      }));
      frames.push({now, next, events, rows, ready: queue.map(p => p.name),
        run: cpu?.name ?? "空", slice: cpu && policy === "RR" ? expiry - now : null});
      if (next === Infinity) return frames;
      for (const p of queue) p.wait += next - now;
      if (cpu) cpu.left -= next - now;
      now = next;
    }
  }

  registry[id] = function () {
    const box = document.createElement("section");
    box.className = "demo-box";
    box.dataset.demo = "os-scheduling";
    box.innerHTML = `
      <style>
        [data-demo="os-scheduling"] {font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#183754}
        @media (max-width:360px) {
          .reader-body [data-demo="os-scheduling"] {padding-inline:7px}
        }
        [data-demo="os-scheduling"] .os-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
        [data-demo="os-scheduling"] table {width:100%;table-layout:fixed;border-collapse:collapse;font:inherit;margin:0}
        [data-demo="os-scheduling"] :is(td,th) {padding:3px 0;border:0;border-bottom:1px solid #d5e2ef;text-align:center;font-size:14px}
        [data-demo="os-scheduling"] th {background:#e5effb}
        [data-demo="os-scheduling"] summary {cursor:pointer;color:#2457a9;font-weight:600;line-height:44px}
        [data-demo="os-scheduling"] .os-buttons {display:grid;gap:4px;margin:6px 0;grid-template-columns:repeat(4,1fr)}
        [data-demo="os-scheduling"] button {min-height:44px;padding:2px;border:1px solid #abc4df;background:white;border-radius:7px;color:#2457a9;font:inherit;font-weight:600}
        [data-demo="os-scheduling"] button[aria-pressed=true] {background:#2457a9;color:white}
        [data-demo="os-scheduling"] button:disabled {color:#687989;background:#edf2f7}
        [data-demo="os-scheduling"] .os-line {min-height:25px;display:grid;grid-template-columns:2.1fr repeat(8,1fr);text-align:center;gap:1px}
        [data-demo="os-scheduling"] .os-line span {background:#edf2f7;line-height:25px}
        [data-demo="os-scheduling"] .os-line [data-cell="时"] {background:transparent}
        [data-demo="os-scheduling"] .os-line [data-cell="跑"] {color:white;background:#225bae}
        [data-demo="os-scheduling"] .os-line [data-cell="等"] {color:#704308;background:#ffe6ad}
        [data-demo="os-scheduling"] .os-line [data-cell="阻"] {color:#074c48;background:#bceee4}
        [data-demo="os-scheduling"] [role=status] {padding:8px;background:white;border-left:3px solid #2457a9;margin:10px 0;min-height:8em}
      </style>
      <h3>交互实验 · 谁在等 CPU？</h3>
      <p class="demo-note">在单核模型中加入 I/O。时间单位为毫秒，切换耗时为零。每个进程依次执行两段已知长度的 CPU 工作，中间的 I/O 可彼此重叠，也可与 CPU 并行。</p>
      <table aria-label="进程输入"><thead><tr><th>进程</th><th>到达</th><th>CPU₁</th><th>I/O</th><th>CPU₂</th></tr></thead><tbody></tbody></table>
      <details><summary>同刻事件与调度规则</summary>
        同刻先结算 CPU 段结束，再把到达和 I/O 返回的进程按 A、B、C 顺序追加到就绪队尾。<br>
        FCFS 按入队顺序运行，不抢占。RR 也按队首分配，每次派发获 2 毫秒。到达或返回不刷新当前时间片。片满且本段未完者最后入队，无人竞争时可立即续跑。<br>
        SJF 仅在 CPU 空闲时从就绪队列选下一段 CPU 时间最短者，平局按入队先后。运行中即使有更短的任务到达或从 I/O 返回，也要等当前段结束。<br>
        SRTF 只在到达、I/O 返回或 CPU 段结束时重选，比较当前 CPU 段剩余时间。严格更短才抢占，原运行者重新入队。相等时运行者优先，再按入队先后。
      </details>
      <div class="os-buttons" role="group" aria-label="调度策略"><button>FCFS</button><button>SJF</button><button>SRTF</button><button>RR</button></div>
      <div class="os-buttons"><button>复位</button><button>上一步</button><button>下一步</button><button>终局</button></div>
      <div role="status" aria-atomic="true"><div></div><div></div><div></div></div>
      <strong>甘特图 · 每格从标示时刻起算 1 ms</strong>
      <div>跑＝运行　等＝就绪　阻＝I/O</div>
      <div class="os-grid" style="margin:8px 0"></div>
      <div>空表示 CPU 空闲。短横线表示未到、已完成或超出本策略总时长。灰色空格表示尚未推演。</div>
      <div class="os-grid" style="margin:12px 0">
        <table aria-label="事件后状态"><thead><tr><th>进程</th><th>状态</th><th>CPU余</th><th>已等</th></tr></thead><tbody></tbody></table>
        <table aria-label="时间指标"><thead><tr><th>进程</th><th>完成</th><th>周转</th><th>等待</th><th>响应</th></tr></thead><tbody></tbody></table>
      </div>
      <div>CPU 余量指本段剩余工作，阻塞时列出下一段。已等只累计就绪（Ready）时间。完成列记录结束时刻，周转从到达算到完成，等待为最终就绪总时长，响应从到达算到首次运行。未确定的指标显示短横线。</div>
      <div style="margin:10px 0 4px"><strong>等待时间速算 · 毫秒</strong></div>
      <div class="os-check"></div>
      <table aria-label="等待时间核对" style="margin:6px 0"><thead><tr><th>进程</th><th>总 CPU</th><th>总 I/O</th><th style="width:50%">等待速算</th><th>逐段</th></tr></thead><tbody></tbody></table>
      <div>本例的 I/O 无需排队，实际阻塞就等于 I/O 服务时间。若还要阻塞等待设备，排队时间也要扣除，否则会高估就绪等待。</div>
      <div style="margin-top:8px">试一试：选 SRTF，推到第 4 毫秒。谁从 I/O 返回？再到第 6 毫秒，比较两次选择时的 CPU 余量。</div>
      <div>换成 SJF。时刻 1，B 的首段虽短，也得等 A 释放 CPU。时刻 5，B、C 的下一段同长，B 先入队。时刻 10，A、C 同时返回，A 的下一段更短。本例的 SJF 与 FCFS 因此恰好同序。</div>`;
    const math = window.ATLAS_EQUATION;
    box.querySelector(".os-check").append(
      "每个进程完成后，用完成时刻减去到达时刻、总运行时间和实际阻塞时间，即 ",
      math("W_i=c_i-a_i-B_i-I_i"), "。再沿该进程一行数「等」格，核对逐段累加值。");
    const tables = [...box.querySelectorAll("tbody")].map((body, i) =>
      jobs.map((job, j) => {
        const tr = body.insertRow();
        const head = document.createElement("th");
        head.scope = "row";
        head.textContent = "ABC"[j];
        tr.append(head);
        return Array.from({length: i === 1 ? 3 : 4}, (_, k) => {
          const td = tr.insertCell();
          if (!i) td.textContent = job[k];
          return td;
        });
      }));
    const buttons = [...box.querySelectorAll("button")];
    buttons.forEach(b => b.type = "button");
    const policies = [...box.querySelectorAll("[role=group] button")];
    const [reset, prev, next, end] = buttons.slice(policies.length);
    const status = box.querySelector("[role=status]").children;
    const plot = box.querySelector(".os-grid");
    const tracks = ["ms", "CPU", "A", "B", "C"];
    const traces = policies.map(b => simulate(b.textContent));
    const duration = Math.max(...traces.map(trace => trace.at(-1).now));
    const cells = [];
    for (let start = 0; start < duration; start += 8) {
      const strip = document.createElement("div");
      plot.append(strip);
      tracks.forEach((name, row) => {
        const line = document.createElement("div");
        line.className = "os-line";
        line.append(Object.assign(document.createElement("b"), {textContent: name}));
        strip.append(line);
        for (let t = start; t < Math.min(duration, start + 8); t++) {
          const cell = document.createElement("span");
          line.append(cell);
          if (!row) {
            cell.dataset.cell = "时";
            cell.textContent = t;
            cells[t] = [];
          } else cells[t].push(cell);
        }
      });
    }
    let trace, step;
    function draw(index) {
      step = index;
      const frame = trace[index];
      const {now, events, run, ready, rows, slice} = frame;
      const done = index === trace.length - 1;
      status[0].textContent = now + " ms · " + (done ? "全部完成" : "CPU " + run) +
        (slice === null ? "" : " · 片余 " + slice);
      status[1].textContent = events.join("，");
      status[2].textContent = "就绪顺序　" + (ready.join(" → ") || "无");
      cells.forEach((column, t) => {
        const f = t < now && trace.find(item => t < item.next);
        column.forEach((cell, i) => {
          const mark = !f ? (done ? "–" : "") : i === 0 ? f.run :
            ({"运行":"跑", "就绪":"等", "I/O":"阻"}[f.rows[i - 1].state] || "–");
          cell.textContent = mark;
          cell.dataset.cell = /^[ABC]$/.test(mark) ? "跑" : mark;
        });
      });
      rows.forEach((p, i) => {
        const values = [p.state, p.left, p.wait, p.finish, p.turn,
          p.finish === null ? null : p.wait, p.response];
        tables[1][i].concat(tables[2][i]).forEach((td, k) => {
          td.textContent = values[k] ?? "–";
        });
        const [cpuTotal, ioTotal, shortcut, readySum] = tables[3][i];
        const [arrival, first, io, second] = jobs[i];
        const totalCPU = first + second;
        cpuTotal.textContent = totalCPU;
        ioTotal.textContent = io;
        shortcut.replaceChildren(p.finish === null ? "–" :
          math(`${p.finish}-${arrival}-${totalCPU}-${io}=${p.finish - arrival - totalCPU - io}`));
        readySum.textContent = p.finish === null ? "–" : p.wait;
      });
      prev.disabled = reset.disabled = !step;
      next.disabled = end.disabled = done;
    }
    function select(i) {
      trace = traces[i];
      policies.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
      draw(0);
    }
    policies.forEach((b, i) => b.addEventListener("click", () => select(i)));
    reset.onclick = () => draw(0);
    prev.onclick = () => draw(step - 1);
    next.onclick = () => draw(step + 1);
    end.onclick = () => draw(trace.length - 1);
    select(policies.findIndex(b => b.textContent === "SRTF"));
    return box;
  };
})();


"use strict";
// Original offline Banker safety simulation; no scheduler or actual process control.
(() => {
 const id="os-concurrency-sync-deadlock",registry=window.ATLAS_DEMOS;
 if(!registry||Object.prototype.hasOwnProperty.call(registry,id))return;
 const allocation=[[1,0],[1,1],[0,1]],maximum=[[2,0],[3,2],[1,2]],need=maximum.map((r,i)=>r.map((v,j)=>v-allocation[i][j]));
 const available={safe:[1,1],unsafe:[1,0]},fmt=v=>`(${v.join(", ")})`;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const buttonStyle="min-height:44px;min-width:0;padding:5px 3px;border:1px solid #9db7d0;border-radius:8px;background:#fff;color:#17334f;font-size:14px;font-weight:600;line-height:1.2;";
 registry[id]=function(){
  const box=el("section","demo-box");box.dataset.demo="banker-safety";box.style.padding="10px";
  const title=el("h3","","交互实验 · Banker 安全性检查");
  const intro=el("p","demo-note","原创小例：3 个进程，资源 A、B。先选初始可用资源，再逐步选择可完成的进程。这里只模拟最大需求全部获得并完成后的资源回收，不是真实调度。两种预设的总资源不同。");
  const controls=el("div");controls.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-bottom:10px;";
  function button(key,label){const b=el("button","",label);b.type="button";b.dataset.action=key;b.style.cssText=buttonStyle;return b;}
  const safeBtn=button("safe","可安全预设"),unsafeBtn=button("unsafe","不安全预设"),reset=button("reset","重置本预设");reset.style.gridColumn="1 / -1";
  controls.append(safeBtn,unsafeBtn,reset);
  const formula=el("p","demo-note");formula.append(window.ATLAS_EQUATION("\\mathrm{Need}=\\mathrm{Max}-\\mathrm{Allocation}",false),"；各资源都满足 ",window.ATLAS_EQUATION("\\mathrm{Need}\\le\\mathrm{Work}",false)," 才可模拟完成。" );
  const table=el("table");table.setAttribute("aria-label","初始分配、最大需求、剩余需求及完成状态，向量顺序 A、B");table.style.cssText="width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px;line-height:1.3;text-align:center;margin:8px 0;";
  const thead=el("thead"),tr=el("tr");
  for(const [label,w] of [["进程","16%"],["Alloc.","21%"],["Max","21%"],["Need","21%"],["完成","21%"]]){const th=el("th","",label);th.scope="col";th.style.cssText=`width:${w};padding:5px 1px;border-bottom:1px solid #9db7d0;color:#17334f;`;tr.append(th);}thead.append(tr);table.append(thead);
  const tbody=el("tbody"),rows=[];for(let i=0;i<3;i++){const tr=el("tr"),th=el("th","",`P${i}`);th.scope="row";th.style.cssText="padding:7px 1px;border-bottom:1px solid #d5e0ec;";tr.append(th);for(const nums of [allocation[i],maximum[i],need[i]]){const td=el("td","",fmt(nums));td.style.cssText="padding:7px 1px;border-bottom:1px solid #d5e0ec;white-space:nowrap;";tr.append(td);}const td=el("td");td.style.cssText="padding:7px 1px;border-bottom:1px solid #d5e0ec;";td.dataset.finish=String(i);tr.append(td);tbody.append(tr);rows.push(td);}table.append(tbody);
  const legend=el("p","demo-note","Alloc. = Allocation（初始已分配），Max = 最大总需求，Need = 剩余需求。各向量均为 (A, B)。表中三组数保持为原快照，完成标记随模拟改变。" );
  const panel=el("div","demo-status");panel.style.cssText="padding:8px;display:grid;gap:3px;grid-template-columns:minmax(0,1fr);";
  function row(label,key){const r=el("div");r.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:4px;min-height:24px;";r.append(el("span","",label));const v=el("strong");v.dataset.value=key;v.style.cssText="white-space:nowrap;font-size:14px;";r.append(v);panel.append(r);return v;}
  const av=row("初始 Available","available"),total=row("总资源","total"),workVal=row("当前 Work","work"),status=row("检查状态","status");
  const msg=el("p","demo-note");msg.dataset.value="message";msg.setAttribute("role","status");msg.setAttribute("aria-live","polite");msg.setAttribute("aria-atomic","true");msg.style.cssText="font-size:13px;line-height:1.45;height:82px;margin:6px 0;overflow-wrap:anywhere;";
  const choices=el("div");choices.setAttribute("role","group");choices.setAttribute("aria-label","选择下一个模拟完成的进程");choices.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;";
  const buttons=Array.from({length:3},(_,i)=>button(`p${i}`,`选 P${i}`));choices.append(...buttons);
  const hist=el("ol");hist.setAttribute("aria-label","资源释放步骤");hist.style.cssText="padding-left:22px;margin:8px 0;line-height:1.4;font-size:13px;";
  const histRows=Array.from({length:3},()=>{const li=el("li","","—");li.style.cssText="height:44px;overflow-wrap:anywhere;";hist.append(li);return li;});
  const note=el("p","demo-note","安全：存在一条所有进程都能模拟完成的序列。不安全：此模型不能找到这样的序列；不等于已实际死锁。真实的当前请求、持有及等待关系还未给出。");
  let preset="safe",work=[],done=[],history=[],message="";
  const eligible=i=>!done[i]&&need[i].every((v,j)=>v<=work[j]);
  const state=()=>done.every(Boolean)?"safe":done.some((v,i)=>!v&&eligible(i))?"search":"unsafe";
  function render(){
   const s=state();av.textContent=fmt(available[preset]);total.textContent=fmt(available[preset].map((v,j)=>v+allocation.reduce((sum,r)=>sum+r[j],0)));workVal.textContent=fmt(work);status.textContent={search:"继续检查",safe:"安全",unsafe:"不安全"}[s];status.style.color=s==="unsafe"?"#8a3229":s==="safe"?"#086653":"#17334f";
   [safeBtn,unsafeBtn].forEach((b,i)=>{const selected=preset===(i?"unsafe":"safe");b.setAttribute("aria-pressed",String(selected));b.style.background=selected?"#dceaff":"#fff";});
   done.forEach((finished,i)=>{rows[i].textContent=finished?"是":"否";buttons[i].disabled=finished;buttons[i].style.opacity=finished?".65":"1";buttons[i].setAttribute("aria-label",`选择进程 P${i}${finished?"，已完成":""}`);});
   history.forEach((item,i)=>{histRows[i].textContent=`P${item.i}：${fmt(item.before)} + ${fmt(allocation[item.i])} → ${fmt(item.after)}`;});for(let i=history.length;i<3;i++)histRows[i].textContent="—";
   msg.textContent=message;
   box.dataset.preset=preset;box.dataset.work=work.join(",");box.dataset.finish=done.map(Number).join(",");box.dataset.order=history.map(x=>x.i).join(",");box.dataset.state=s;
  }
  function init(p){preset=p;work=[...available[p]];done=[false,false,false];history=[];message="从初始 Work 开始，选择一个进程尝试完成。";render();}
  function step(i){if(done[i])return;if(!eligible(i)){message=`P${i} 的 Need ${fmt(need[i])} 超过当前 Work ${fmt(work)} ，不能完成。状态未变。${state()==="unsafe"?"不等于已经死锁。":""}`;render();return;}
   const before=[...work];work=work.map((v,j)=>v+allocation[i][j]);done[i]=true;history.push({i,before,after:[...work]});
   const s=state();message=s==="safe"?"全部进程已模拟完成，这是一条安全序列。":s==="unsafe"?"仍有未完成进程，但无一满足 Need ≤ Work；本状态不安全，不等于已经死锁。":`P${i} 已模拟完成，回收其初始 Allocation；继续尝试。`;render();}
  safeBtn.addEventListener("click",()=>init("safe"));unsafeBtn.addEventListener("click",()=>init("unsafe"));reset.addEventListener("click",()=>init(preset));buttons.forEach((b,i)=>b.addEventListener("click",()=>step(i)));
  box.append(title,intro,controls,formula,table,legend,panel,choices,msg,hist,note);init("safe");
  if(!window.ATLAS_DEADLOCK_COMPARISON)return box;
  const pair=document.createDocumentFragment();
  pair.append(box,window.ATLAS_DEADLOCK_COMPARISON());
  return pair;
 };
})();

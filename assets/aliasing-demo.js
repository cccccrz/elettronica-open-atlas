"use strict";
// Original isolated aliasing demonstration; no external resources or shared state.
(() => {
 const id="mixed-signal-sampling-quantization-anti-alias-front-end";
 const registry=window.ATLAS_DEMOS;
 if(!registry||Object.prototype.hasOwnProperty.call(registry,id))return;
 const fs=1000, defaultFrequency=900, ns="http://www.w3.org/2000/svg";
 const colors={input:"#175a91",alias:"#087668",dot:"#8c5200",axis:"#627d97",text:"#17334f",grid:"#cbd6e3"};
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const math=(tex,display=false)=>window.ATLAS_EQUATION(tex,display);
 const svg=(tag,attrs={},text)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;};
 const set=(n,attrs)=>{for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));};
 const txt=(x,y,text,anchor="middle")=>svg("text",{x,y,"text-anchor":anchor,style:`font-size:20px;fill:${colors.text}`},text);
 const line=(x1,y1,x2,y2,c=colors.axis,w=1.5)=>svg("line",{x1,y1,x2,y2,stroke:c,"stroke-width":w});
 const x=t=>32+22.6*t; // t in milliseconds, [0,10]
 const y=a=>85-45*a; // both charts share amplitude scale, [-1,1]
 const wave=(f,t)=>Math.cos(2*Math.PI*f*t/1000);
 const alias=f=>Math.abs(f-fs*Math.floor(f/fs+.5));
 const number=v=>Math.abs(v)<.0005?"0.000":v.toFixed(3);
 const graph=(type,title,desc)=>{
  const s=svg("svg",{viewBox:"0 0 280 184",role:"img","aria-label":title});
  for(let k=0;k<=10;k+=2)s.append(line(x(k),34,x(k),136,colors.grid,.9),txt(x(k),155,String(k)));
  for(const a of [-1,0,1])s.append(line(32,y(a),258,y(a),a===0?colors.axis:colors.grid,a===0?1.5:.9),txt(25,y(a)+6,String(a).replace("-","−"),"end"));
  s.append(line(32,34,32,136),txt(9,20,"幅值","start"),txt(278,177,"t (ms)","end"));
  const curve=svg("path",{fill:"none",stroke:colors[type],"stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"});curve.dataset.part=type+"-curve";
  if(type==="alias")curve.setAttribute("stroke-dasharray","5 4");s.append(curve);
  const dots=[];for(let n=0;n<=10;n++){const d=svg("circle",{cx:x(n),cy:y(0),r:3.5,fill:colors.dot,stroke:"white","stroke-width":1});d.dataset.sample=String(n);d.dataset.series=type;dots.push(d);s.append(d);}
  const fig=el("figure","figure");fig.append(s,el("figcaption","",desc));return {s,curve,dots,fig};
 };
 const path=f=>Array.from({length:801},(_,i)=>{const t=i/80;return `${i?"L":"M"}${x(t).toFixed(3)} ${y(wave(f,t)).toFixed(3)}`;}).join("");
 const buttonStyle="min-height:44px;padding:7px 12px;border:1px solid #b9cde3;border-radius:8px;background:#fff;color:#2457a9;font-weight:600;";
 registry[id]=function(){
  const box=el("section","demo-box");box.dataset.demo="aliasing";
  const title=el("h3","","交互实验 · 相同样本，不同模拟信号");
  const note=el("p","demo-note");note.append("固定采样频率 ",math("f_s=1000\\,\\mathrm{Hz}"),"，输入是零相位余弦 ",math("x(t)=\\cos(2\\pi f_{in}t)"),"（公式中 ",math("t")," 以秒计）。调整模拟频率，对比原信号图与基带候选图；金色点仅为实际采样。两条曲线分别计算，并非把样本连成模拟波形。");
  const formula=el("div","formula math-formula");formula.append(math("k=\\operatorname{round}(f_{in}/f_s)",true),math("f_{alias}=|f_{in}-k f_s|",true));
  const controls=el("div","demo-controls");controls.style.gridTemplateColumns="minmax(0,1fr)";
  const row=el("label","demo-slider");row.style.gridTemplateColumns="minmax(0,1fr) 80px";
  const cap=el("span","","模拟频率 ");cap.append(math("f_{in}\\;(\\mathrm{Hz})"));
  const value=el("output","demo-value");value.dataset.value="input-frequency";value.style.fontSize="14px";
  const range=el("input");Object.assign(range,{type:"range",min:"0",max:"1500",step:"25",value:String(defaultFrequency)});range.setAttribute("aria-label","模拟输入频率（赫兹）");range.style.minHeight="44px";
  row.append(cap,value,range);controls.append(row);
  const presets=el("div");presets.style.cssText="display:flex;flex-wrap:wrap;gap:7px;align-items:center;";const buttons=[];
  for(const f of [100,900,1100]){const b=el("button","",`${f} Hz`);b.type="button";b.style.cssText=buttonStyle;b.dataset.preset=String(f);b.setAttribute("aria-pressed","false");presets.append(b);buttons.push(b);}
  const reset=el("button","","重置");reset.type="button";reset.dataset.action="reset-aliasing";reset.style.cssText=buttonStyle;presets.append(reset);controls.append(presets);
  const charts=el("div","demo-charts");charts.style.gridTemplateColumns="repeat(auto-fit,minmax(min(100%,230px),1fr))";
  const original=graph("input","模拟输入连续曲线与采样点","蓝色实线：实际模拟输入；金点：每隔1毫秒取得一个样本。"), folded=graph("alias","基带候选连续曲线与采样点","绿色虚线：与样本相容的基带余弦候选，不一定是原输入；金点位置相同。");charts.append(original.fig,folded.fig);
  const status=el("div","demo-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.style.cssText="display:grid;grid-template-columns:minmax(0,1fr);gap:3px;font-variant-numeric:tabular-nums;";
  const read=(key,labelTex,plain="")=>{const r=el("div");r.style.cssText="min-height:27px;display:grid;grid-template-columns:minmax(0,1fr) 86px;align-items:center;gap:4px;";const label=el("span","",plain);if(labelTex)label.append(math(labelTex));const v=el("span","demo-value");v.dataset.value=key;v.style.cssText="text-align:right;font-size:14px;min-width:0;font-variant-numeric:tabular-nums;";r.append(label,v);status.append(r);return v;};
  const aRead=read("alias-frequency","f_{alias}\\;(\\mathrm{Hz})"),kRead=read("nearest-k","k"),offA=read("off-input",null,"原信号 @ 0.5 ms"),offB=read("off-alias",null,"基带候选 @ 0.5 ms"),match=read("sample-match",null,"相同采样点");
  const stateRow=el("div");stateRow.style.minHeight="27px";const state=el("strong");state.dataset.value="state";stateRow.append(state);status.append(stateRow);
  const explanation=el("p","demo-note");explanation.style.cssText="margin:12px 0 0;";explanation.append("先尝试 100、900、1100 Hz，观察金点保持一致而模拟曲线变化；0.5 毫秒不是采样时刻，可观察它们的差异。若 ",math("f_{alias}=500\\,\\mathrm{Hz}"),"，达到 Nyquist 边界，零相位余弦样本正负交替；任意初相的正弦成分不一定能由这些样本恢复。这里只展示零相位的基带候选，真实恢复还需要输入带宽等条件，采样前应按需抗混叠滤波。最近整数半值向上取整，折叠结果不受边界选择影响。");
  const render=f=>{
   const k=Math.floor(f/fs+.5), fa=alias(f);set(original.curve,{d:path(f)});set(folded.curve,{d:path(fa)});
   let error=0;for(let n=0;n<=10;n++){
    const ia=wave(f,n),ib=wave(fa,n);error=Math.max(error,Math.abs(ia-ib));
    set(original.dots[n],{cy:y(ia)});set(folded.dots[n],{cy:y(ib)});
    original.dots[n].dataset.value=String(ia);folded.dots[n].dataset.value=String(ib);
   }
   value.replaceChildren(math(String(f)));aRead.replaceChildren(math(String(fa)));kRead.replaceChildren(math(String(k)));offA.replaceChildren(math(number(wave(f,.5))));offB.replaceChildren(math(number(wave(fa,.5))));match.replaceChildren(math(error<1e-10?"11/11":"0/11"));
   state.textContent=fa===fs/2?"Nyquist 边界：正负交替":fa===0?(f===0?"直流：恒定样本":"混叠到零频：恒定样本"):f>fs/2?"发生混叠：频率折叠":"基带频率范围内";
   box.dataset.frequency=String(f);box.dataset.alias=String(fa);box.dataset.error=String(error);range.setAttribute("aria-valuetext",`${f} 赫兹`);
   buttons.forEach(b=>{const active=Number(b.dataset.preset)===f;b.setAttribute("aria-pressed",String(active));b.style.background=active?"#dceaff":"#fff";});
  };
  function select(f){range.value=String(f);render(f);}
  range.addEventListener("input",()=>render(Number(range.value)));buttons.forEach(b=>b.addEventListener("click",()=>select(Number(b.dataset.preset))));reset.addEventListener("click",()=>select(defaultFrequency));
  box.append(title,note,formula,controls,charts,status,explanation);render(defaultFrequency);return box;
 };
})();

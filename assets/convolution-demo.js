"use strict";
// Original isolated demo; app.js owns mounting and navigation. No network dependencies.
(() => {
 const id = "signal-systems-time-convolution-continuous-convolution";
 const registry = window.ATLAS_DEMOS;
 if (!registry || Object.prototype.hasOwnProperty.call(registry, id)) return;
 const element = (tag, cls, text) => {
  const node=document.createElement(tag); if(cls) node.className=cls;
  if(text!==undefined) node.textContent=text; return node;
 };
 const math = (tex, display=false) => window.ATLAS_EQUATION(tex, display);
 const ns = "http://www.w3.org/2000/svg";
 const svg = (tag, attrs={}, text) => {
  const node=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value));
  if(text!==undefined) node.textContent=text; return node;
 };
 const set = (node, attrs) => { for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value)); };
 const blue="#175a91", green="#087668", gold="#8c5200", axis="#627d97", textColor="#17334f";
 const label=(x,y,value,anchor="middle")=>svg("text",{x,y,"text-anchor":anchor,style:`font-size:20px;fill:${textColor}`},value);
 const line=(x1,y1,x2,y2,color=axis,width=1.5)=>svg("line",{x1,y1,x2,y2,stroke:color,"stroke-width":width});
 const rect=(x,y,width,height,fill,stroke="none")=>svg("rect",{x,y,width,height,fill,stroke,"stroke-width":1.5});
 const path=(d,color,width=2.5)=>svg("path",{d,fill:"none",stroke:color,"stroke-width":width,"stroke-linejoin":"round","stroke-linecap":"round"});
 const fmt=v=>Math.abs(v)<1e-10?"0.00":v.toFixed(2);
 const pulse=(scale,min,max,L,U,base)=>`M${scale(min)} ${base}H${scale(L)}V${base-27}H${scale(U)}V${base}H${scale(max)}`;
 const output=t=>Math.max(0,Math.min(1,t)-Math.max(0,t-1));
 registry[id]=function(){
  const box=element("section","demo-box");box.dataset.demo="continuous-convolution";
  const head=element("h3","","交互实验 · 连续卷积的重叠面积");
  const note=element("p","demo-note");note.append("两个单位高度、宽1秒的矩形脉冲：",math("x(\\tau)=1\\quad(0\\le\\tau\\le1)"),"，移动 ",math("h(t-\\tau)=1\\quad(t-1\\le\\tau\\le t)"),"。在当前时刻，输出就是共同区间的长度；单点接触长度为零。两信号在所示区间外均为0。");
  const formula=element("div","formula math-formula");formula.append(math("L=\\max(0,t-1),\\quad U=\\min(1,t)",true),math("y(t)=\\max(0,U-L)",true));
  // Use native range + reset; one control, constant layouts and independent instance state.
  const controls=element("div","demo-controls");controls.style.gridTemplateColumns="minmax(0,1fr)";
  const row=element("label","demo-slider");row.style.gridTemplateColumns="minmax(0,1fr) 64px";
  const caption=element("span","","输出时刻 ");caption.append(math("t\\;(\\mathrm{s})"));
  const tRead=element("output","demo-value");tRead.dataset.value="time";tRead.style.fontSize="14px";
  const input=element("input");input.type="range";input.min="-1";input.max="3";input.step="0.05";input.value="0.5";input.setAttribute("aria-label","输出时刻 t（秒）");input.style.minHeight="44px";
  row.append(caption,tRead,input);
  const reset=element("button","","重置");reset.type="button";reset.dataset.action="reset-convolution";reset.style.cssText="justify-self:start;min-height:44px;padding:7px 16px;border:1px solid #b9cde3;border-radius:8px;background:#fff;color:#2457a9;font-weight:600;";
  controls.append(row,reset);
  const charts=element("div","demo-charts");charts.style.gridTemplateColumns="repeat(auto-fit,minmax(min(100%,230px),1fr))";
  // Chart A keeps one fixed τ axis for both rectangular pulses and the shaded intersection.
  const a=svg("svg",{viewBox:"0 0 280 186",role:"img","aria-label":"固定脉冲、移动脉冲及其重叠区间"});
  const ax=t=>23+(t+2)*46;
  const overlap=rect(ax(0),25,0,102,"#f6d99099","none");overlap.dataset.part="overlap";a.append(overlap);
  for(let k=-2;k<=3;k++)a.append(line(ax(k),25,ax(k),132,"#cbd6e3",.8),label(ax(k),155,String(k).replace("-","−")));
  a.append(label(9,20,"x(τ)","start"),label(9,82,"h(t−τ)","start"),line(ax(-2),64,ax(3),64),line(ax(-2),126,ax(3),126),label(278,177,"τ (s)","end"));
  const xPulse=path(pulse(ax,-2,3,0,1,64),blue,2.7),hPulse=path("",green,2.7);hPulse.dataset.part="shifted-pulse";
  a.append(xPulse,hPulse,label(9,43,"1","start"),label(9,105,"1","start"));
  const aFig=element("figure","figure");aFig.append(a,element("figcaption","","蓝色固定脉冲、绿色移动脉冲；金色阴影为共同时间区间。两行高度均为1。"));
  // Chart B's fixed triangle and moving marker share the same t and output scales.
  const b=svg("svg",{viewBox:"0 0 280 196",role:"img","aria-label":"连续卷积输出三角形和当前输出点"});
  const bx=t=>28+(t+1)*57, by=y=>140-y*98;
  for(let k=-1;k<=3;k++)b.append(line(bx(k),30,bx(k),140,"#cbd6e3",.8),label(bx(k),162,String(k).replace("-","−")));
  b.append(line(bx(-1),140,bx(3),140),line(bx(0),30,bx(0),140),label(12,48,"1","start"),label(12,139,"0","start"),label(9,20,"y(t)","start"),label(278,190,"t (s)","end"),path(`M${bx(-1)} ${by(0)}H${bx(0)}L${bx(1)} ${by(1)}L${bx(2)} ${by(0)}H${bx(3)}`,blue,3));
  const cursor=line(bx(0),26,bx(0),140,gold,1.6);cursor.setAttribute("stroke-dasharray","4 4");cursor.dataset.part="cursor";
  const point=svg("circle",{cx:bx(0),cy:by(0),r:5,fill:gold,stroke:"white","stroke-width":1.5});point.dataset.part="output-point";
  b.append(cursor,point);const bFig=element("figure","figure");bFig.append(b,element("figcaption","","金色点是当前输出；阴影越长，卷积值越大，最大值为1秒。"));charts.append(aFig,bFig);
  // Fixed three short rows; only values update, not chart DOM or wrapping layout.
  const status=element("div","demo-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.style.cssText="display:grid;grid-template-columns:minmax(0,1fr);gap:3px;font-variant-numeric:tabular-nums;";
  const valueRow=(key,prefix)=>{const line=element("div");line.style.cssText="min-height:26px;display:grid;grid-template-columns:minmax(0,1fr) 76px;align-items:center;gap:4px;";line.append(math(prefix));const val=element("span","demo-value");val.dataset.value=key;val.style.cssText="text-align:right;font-size:14px;min-width:0;font-variant-numeric:tabular-nums;";line.append(val);status.append(line);return val;};
  const segment=element("div");segment.style.cssText="min-height:26px;display:flex;justify-content:space-between;align-items:center;gap:4px;";segment.append(element("span","","移动区间"));const interval=element("span","demo-value");interval.dataset.value="moving-interval";interval.style.cssText="font-size:14px;white-space:nowrap;";segment.append(interval);status.append(segment);
  const lRead=valueRow("left","L\\;(\\mathrm{s})"),uRead=valueRow("right","U\\;(\\mathrm{s})"),yRead=valueRow("area","y(t)\\;(\\mathrm{s})");
  const stateRow=element("div");stateRow.style.minHeight="26px";const state=element("strong","","");state.dataset.value="state";stateRow.append(state);status.append(stateRow);
  const render=t=>{
   const L=Math.max(0,t-1),U=Math.min(1,t),length=output(t);
   set(hPulse,{d:pulse(ax,-2,3,t-1,t,126)});set(overlap,{x:ax(L),width:46*length});
   set(point,{cx:bx(t),cy:by(length)});set(cursor,{x1:bx(t),x2:bx(t)});
   // Display numeric values with the existing MathML path. Fixed width and 2 decimals.
   tRead.replaceChildren(math(fmt(t)));interval.replaceChildren(math(`[${fmt(t-1)},${fmt(t)}]`));
   lRead.replaceChildren(math(fmt(L)));uRead.replaceChildren(math(fmt(U)));yRead.replaceChildren(math(fmt(length)));
   state.textContent=length>1e-10?"状态：有重叠":Math.abs(U-L)<1e-10?"状态：单点接触":"状态：无重叠";
   box.dataset.time=fmt(t);box.dataset.length=fmt(length);input.setAttribute("aria-valuetext",`${fmt(t)} 秒`);
  };
  input.addEventListener("input",()=>render(Number(input.value)));
  reset.addEventListener("click",()=>{input.value="0.5";render(.5);});
  box.append(head,note,formula,controls,charts,status);render(.5);return box;
 };
})();

"use strict";
// Original isolated, offline short-time Fourier experiment.
(() => {
 const id="dsp-time-frequency-stft",registry=window.ATLAS_DEMOS;
 if(!registry||Object.prototype.hasOwnProperty.call(registry,id))return;
 const fs=128,N=128,hop=8,centers=Array.from({length:16},(_,i)=>4+8*i),reference=7; // c=60, exact center=59.5 samples.
 const episodes=[{start:8,end:48,f:16},{start:64,end:112,f:20}];
 const sample=n=>{const e=episodes.find(e=>n>=e.start&&n<e.end);return e?Math.cos(2*Math.PI*e.f*(n-e.start)/fs):0;};
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const ns="http://www.w3.org/2000/svg";
 const svg=(tag,attrs={},text)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;};
 const set=(n,a)=>{for(const [k,v] of Object.entries(a))n.setAttribute(k,String(v));};
 const label=(x,y,t,anchor="middle")=>svg("text",{x,y,"text-anchor":anchor,style:"font-size:19px;fill:#17334f"},t);
 const line=(x1,y1,x2,y2,c="#627d97",w=1.5,dash="")=>svg("line",{x1,y1,x2,y2,stroke:c,"stroke-width":w,...(dash?{"stroke-dasharray":dash}:{})});
 const rect=(x,y,w,h,fill,stroke="none")=>svg("rect",{x,y,width:w,height:h,fill,stroke,"stroke-width":1});
 const boxStyle="min-height:44px;min-width:0;padding:5px 3px;border:1px solid #9db7d0;border-radius:8px;background:#fff;color:#17334f;font-size:14px;font-weight:600;line-height:1.2;";
 // Rectangular window and no zero padding inside FFT. Beyond record boundaries the signal is zero.
 function frame(c,L){
  const first=c-L/2,values=[];
  for(let k=0;k<=L/2;k++){
   let re=0,im=0;
   for(let n=0;n<L;n++){const q=-2*Math.PI*k*n/L,x=sample(first+n);re+=x*Math.cos(q);im+=x*Math.sin(q);}
   values.push({k,f:k*fs/L,a:Math.hypot(re,im)/L*(k===0||k===L/2?1:2)});
  }
  return {first,c,values};
 }
 // Fixed continuous blue color scale from pale (−40 dB) to navy (0 dB).
 const db=a=>Math.max(-40,Math.min(0,20*Math.log10(Math.max(a,1e-12))));
 const color=v=>{const t=(v+40)/40,lo=[237,242,248],hi=[18,57,105];return "rgb("+lo.map((x,i)=>Math.round(x+(hi[i]-x)*t)).join(",")+")";};
 registry[id]=function(){
  const box=el("section","demo-box");box.dataset.demo="stft-window";box.style.padding="10px";
  const title=el("h3","","交互实验 · 窗长与时频定位");
  const intro=el("p","demo-note","合成信号采样率 128 Hz，共128点：第8–47点为16 Hz余弦，第64–111点为20 Hz余弦，其余为0。使用矩形窗，帧移8点，FFT长度等于窗长；记录外补0。");
  const control=el("div","demo-controls");control.style.cssText="grid-template-columns:minmax(0,1fr);gap:6px;";
  const choices=el("div");choices.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;";
  const buttons=[];
  for(const L of [16,32,64]){const b=el("button","",L+" 点");b.type="button";b.dataset.window=String(L);b.style.cssText=boxStyle;b.setAttribute("aria-pressed","false");choices.append(b);buttons.push(b);}
  const reset=el("button","","重置");reset.type="button";reset.dataset.action="reset-stft";reset.style.cssText=boxStyle+"justify-self:start;padding:5px 16px;";control.append(choices,reset);
  const charts=el("div","demo-charts");charts.style.gridTemplateColumns="minmax(0,1fr)";
  const wave=svg("svg",{viewBox:"0 0 300 142",role:"img","aria-label":"合成波形与所选分析窗"});
  const x=t=>42+238*t;const wy=v=>73-35*v;
  wave.append(rect(x(episodes[0].start/fs),29,x(episodes[0].end/fs)-x(episodes[0].start/fs),88,"#d4eadd"),rect(x(episodes[1].start/fs),29,x(episodes[1].end/fs)-x(episodes[1].start/fs),88,"#d7e8f4"));
  const span=rect(42,27,0,92,"#eab66b33","#8c5200");span.dataset.part="window-span";wave.append(span);
  wave.append(line(x(0),73,x(1),73),line(x(0),25,x(0),117),label(18,43,"1"),label(18,79,"0"),label(18,113,"−1"),label(94,18,"16 Hz"),label(215,18,"20 Hz"));
  const wavePath=Array.from({length:N},(_,n)=>`${n?"L":"M"}${x(n/fs).toFixed(3)} ${wy(sample(n)).toFixed(3)}`).join("");
  wave.append(svg("path",{d:wavePath,fill:"none",stroke:"#075e92","stroke-width":1.5}));
  const refTime=(centers[reference]-.5)/fs;
  wave.append(line(x(refTime),24,x(refTime),119,"#8c5200",1.6,"4 3"));
  for(const t of [0,.5,1])wave.append(label(x(t),135,String(t)));
  const waveFig=el("figure","figure");waveFig.append(wave,el("figcaption","","固定波形时间轴（秒）；金框为过渡附近参考帧的分析窗。线段仅连接离散样本。"));
  const heat=svg("svg",{viewBox:"0 0 300 235",role:"img","aria-label":"短时傅里叶幅度谱图，时间与频率坐标固定"});
  const hy=f=>170-140*f/64;
  const cells=svg("g");cells.dataset.part="heatmap";heat.append(cells);
  const bars=svg("g");
  for(let i=0;i<32;i++)bars.append(rect(48+i*6.4,204,6.45,12,color(-40+40*i/31)));
  heat.append(bars,label(48,228,"−40","start"),label(150,228,"−20"),label(252,228,"0","end"),label(277,216,"dB"));
  // Tick marks/labels outside grid; horizontal reference is gold dashed marker.
  for(const f of [0,16,32,48,64])heat.append(line(37,hy(f),42,hy(f)),label(33,hy(f)+6,String(f),"end"));
  for(const t of [0,.5,1])heat.append(label(x(t),191,String(t)));
  heat.append(label(44,19,"Hz","start"),label(280,19,"t (s)","end"),line(x(refTime),30,x(refTime),170,"#8c5200",2,"4 3"));
  const heatFig=el("figure","figure");heatFig.append(heat,el("figcaption","","谱图：单边幅度 dB，共用 −40 至0色标（0 dB 对应幅度1）。每格是一个实际DFT频点，不做频谱插值；帧中心按最近时间格显示。"));
  charts.append(waveFig,heatFig);
  const status=el("div","demo-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.setAttribute("aria-atomic","true");status.style.cssText="display:grid;gap:2px;grid-template-columns:minmax(0,1fr);font-size:14px;";
  function row(key,cap){const r=el("div");r.style.cssText="display:grid;grid-template-columns:minmax(0,1fr) 92px;align-items:center;gap:5px;height:29px;";r.append(el("span","",cap));const v=el("strong");v.dataset.value=key;v.style.cssText="font-size:14px;text-align:right;white-space:nowrap;";r.append(v);status.append(r);return v;}
  const length=row("length","窗长"),duration=row("duration","观察时长"),spacing=row("spacing","频率格距"),firstCount=row("first-count","参考窗前段"),lastCount=row("last-count","参考窗后段"),peak=row("peak-frequency","参考帧峰格"),peakA=row("peak-amplitude","峰格幅度");
  const note=el("p","demo-note","参考帧中心约0.465秒（两段之间）。短窗更聚焦时间，但频率格较稀；长窗能同时覆盖两段样本，时间定位变模糊。频率格距不是实际分辨力，矩形窗的主瓣、泄漏及观测时长同样重要。幅度归一化为 |X|/L，非直流与 Nyquist 频点再乘2；不是功率谱密度。");
  function render(L){
   const frames=centers.map(c=>frame(c,L)),df=fs/L,newCells=document.createDocumentFragment();
   for(let m=0;m<frames.length;m++)for(const p of frames[m].values){
    const lower=Math.max(0,p.f-df/2),upper=Math.min(fs/2,p.f+df/2);
    // Exact frame centers (c−0.5)/fs; each display tile fills its nearest time span.
    const center=(frames[m].c-.5)/fs,left=m===0?0:center-hop/(2*fs),right=m===frames.length-1?1:center+hop/(2*fs);
    const r=rect(x(left),hy(upper),x(right)-x(left),hy(lower)-hy(upper),color(db(p.a)));
    Object.assign(r.dataset,{frame:String(m),bin:String(p.k),frequency:String(p.f),amplitude:String(p.a),db:String(db(p.a)),center:String(center)});newCells.append(r);
   }
   cells.replaceChildren(newCells);
   const ref=frames[reference],end=ref.first+L,lo=Math.max(0,(ref.first-.5)/fs),hi=Math.min(1,(end-.5)/fs);
   set(span,{x:x(lo),width:x(hi)-x(lo)});span.dataset.first=String(ref.first);span.dataset.end=String(end);
   const counts=episodes.map(e=>Math.max(0,Math.min(end,e.end)-Math.max(ref.first,e.start)));
   const best=ref.values.reduce((a,b)=>b.a>a.a+1e-12?b:a);
   length.textContent=L+" 点";duration.textContent=(1000*L/fs).toFixed(0)+" ms";spacing.textContent=df+" Hz";firstCount.textContent=counts[0]+" 点";lastCount.textContent=counts[1]+" 点";peak.textContent=best.f+" Hz";peakA.textContent=best.a.toFixed(3);
   heat.setAttribute("aria-label",`谱图：窗长${L}点，格距${df}赫兹，参考帧峰格${best.f}赫兹，幅度${best.a.toFixed(3)}`);
   box.dataset.length=String(L);box.dataset.spacing=String(df);box.dataset.firstCount=String(counts[0]);box.dataset.lastCount=String(counts[1]);box.dataset.peakFrequency=String(best.f);box.dataset.peakAmplitude=String(best.a);
   buttons.forEach(b=>{const active=Number(b.dataset.window)===L;b.setAttribute("aria-pressed",String(active));b.style.background=active?"#dceaff":"#fff";b.style.borderColor=active?"#175a91":"#9db7d0";});
  }
  buttons.forEach(b=>b.addEventListener("click",()=>render(Number(b.dataset.window))));reset.addEventListener("click",()=>render(16));box.append(title,intro,control,charts,status,note);render(16);return box;
 };
})();

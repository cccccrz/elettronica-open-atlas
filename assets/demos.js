"use strict";
// Optional original interactive extensions; catalog.js and its lesson bodies are untouched.
window.ATLAS_DEMOS = (()=>{
 const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const math=(tex,display=false)=>window.ATLAS_EQUATION?window.ATLAS_EQUATION(tex,display):element("span","math-fallback",tex);
 const parts=(node,items)=>{for(const item of items)node.append(typeof item==="string"?document.createTextNode(item):math(item.tex));return node;};
 const expr=tex=>({tex});
 const dec=v=>String(Number(v.toFixed(12)));
 const relation=(v,d=3)=>{const rounded=Number(v.toFixed(d));return (Math.abs(v-rounded)<1e-12?"=":"\\approx")+String(rounded);};
 const svgNS="http://www.w3.org/2000/svg";
 const svgEl=(tag,attrs={},text="")=>{const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text)e.textContent=text;return e};
 function plot(label,range,yrange,fn,color="plot",vertices=null){
  const w=310,h=176,x0=37,y0=15,x1=293,y1=139;
  const scaleX=x=>x0+(x-range[0])/(range[1]-range[0])*(x1-x0);
  const scaleY=y=>y1-(y-yrange[0])/(yrange[1]-yrange[0])*(y1-y0);
  const g=svgEl("svg",{viewBox:"0 0 310 176",role:"img","aria-label":label});
  const axisY=scaleY(0);
  g.append(svgEl("path",{class:"axis",d:`M${x0} ${axisY}H${x1} M${x0} ${y0}V${y1}`}));
  for(let i=0;i<5;i++){const val=range[0]+(range[1]-range[0])*i/4,x=scaleX(val);g.append(svgEl("line",{class:"guide",x1:x,y1:y0,x2:x,y2:y1}),svgEl("text",{x,y:157,"text-anchor":"middle","font-family":"math, Cambria Math, serif"},Number(val.toFixed(2)).toString().replace("-","−")));}
  const yLabels=yrange[0]===0?[0,yrange[1]/2,yrange[1]]:[yrange[0],0,yrange[1]];
  for(const val of yLabels)g.append(svgEl("text",{x:x0-6,y:scaleY(val)+4,"text-anchor":"end","font-family":"math, Cambria Math, serif"},Number(val.toFixed(2)).toString().replace("-","−")));
  const points=vertices||Array.from({length:401},(_,i)=>{const x=range[0]+(range[1]-range[0])*i/400;return [x,fn(x)]});
  const d=points.map(([x,y],i)=>(i?"L":"M")+scaleX(x).toFixed(2)+" "+scaleY(y).toFixed(2)).join("");
  g.append(svgEl("path",{class:color,d}));
  return {g,scaleX,scaleY};
 }
 function slider(label,tex,min,max,step,value,update){
  const row=element("label","demo-slider"),out=element("output","demo-value"),input=element("input");
  const labelNode=parts(element("span"),[label," ",expr(tex)]);out.append(math(dec(value)));
  input.type="range";input.min=min;input.max=max;input.step=step;input.value=value;
  row.append(labelNode,out,input);
  input.addEventListener("input",()=>{out.replaceChildren(math(dec(Number(input.value))));update(Number(input.value))});
  return row;
 }
 function container(title,desc){
  const box=element("section","demo-box"),head=element("h2","",title),p=parts(element("p","demo-note"),Array.isArray(desc)?desc:[desc]);
  const controls=element("div","demo-controls"),charts=element("div","demo-charts"),status=element("div","demo-status");
  status.setAttribute("role","status");box.append(head,p,controls,charts,status);
  return {box,controls,charts,status};
 }
 function figure(label,svg){const fig=element("figure","figure");fig.append(svg,parts(element("figcaption"),Array.isArray(label)?label:[label]));return fig}
 function distribution(){
  const {box,controls,charts,status}=container("交互实验 · PDF 与 CDF 同步变化",["令 ",expr("X\\sim U(0,b)"),"，滑动分布上界 ",expr("b")," 和观察阈值 ",expr("x"),"。概率密度曲线在阈值左侧的面积等于累积分布函数值。"]);
  let b=4,x=2;
  function refresh(){
   const f=t=>(t>=0&&t<=b?1/b:0),F=t=>Math.max(0,Math.min(1,t/b));
   const pdf=plot("均匀分布概率密度 PDF",[-1,7],[0,1.1],f,"plot",[[-1,0],[0,0],[0,1/b],[b,1/b],[b,0],[7,0]]);
   const areaEnd=Math.max(0,Math.min(b,x));
   pdf.g.insertBefore(svgEl("rect",{x:pdf.scaleX(0),y:pdf.scaleY(1/b),width:Math.max(0,pdf.scaleX(areaEnd)-pdf.scaleX(0)),height:pdf.scaleY(0)-pdf.scaleY(1/b),fill:"#8bd0b288"}),pdf.g.lastChild);
   const cdf=plot("均匀分布累积分布 CDF",[-1,7],[0,1.1],F,"accent",[[-1,0],[0,0],[b,1],[7,1]]);
   cdf.g.append(svgEl("circle",{class:"node",cx:cdf.scaleX(x),cy:cdf.scaleY(F(x)),r:4}));
   charts.replaceChildren(figure(["PDF：",expr("f_X(t)"),"，阴影面积"],pdf.g),figure(["CDF：",expr("F_X(t)"),"，观察点"],cdf.g));
   status.replaceChildren();parts(status,[expr("b="+dec(b)),"，",expr("x="+dec(x)),"；密度高度 ",expr("1/b"+relation(1/b)),"；",expr("F_X(x)=P(X\\le x)"+relation(F(x))),"。"]);
  }
  controls.append(slider("分布上界","b",1,6,.25,b,v=>{b=v;refresh()}),slider("观察阈值","x",0,6,.25,x,v=>{x=v;refresh()}));refresh();return box;
 }
 function fourier(){
  const {box,controls,charts,status}=container("交互实验 · 脉冲宽度与频谱",["对中心在零、幅度为 1 的矩形脉冲，频谱横轴使用 Hz。增大宽度 ",expr("T"),"，频域的首个零点向原点移动。"]);
  let T=2;
  function refresh(){
   const sig=plot("矩形脉冲时域波形",[-3,3],[0,1.2],t=>Math.abs(t)<=T/2?1:0,"plot",[[-3,0],[-T/2,0],[-T/2,1],[T/2,1],[T/2,0],[3,0]]);
   const X=f=>Math.abs(f)<1e-10?T:Math.sin(Math.PI*f*T)/(Math.PI*f);
   const spec=plot("傅里叶变换有符号实谱",[-4,4],[-1.2,4.4],X,"accent");
   for(const f of [-1/T,1/T])spec.g.append(svgEl("circle",{class:"node",cx:spec.scaleX(f),cy:spec.scaleY(0),r:4}));
   charts.replaceChildren(figure(["时域 ",expr("x(t)")," · ",expr("t\\,(\\mathrm{s})")],sig.g),figure(["实谱 ",expr("X(f)")," · ",expr("f\\,(\\mathrm{Hz})"),"，不是模谱"],spec.g));
   status.replaceChildren();parts(status,[expr("T="+dec(T)+"\\,\\mathrm{s}"),"；",expr("X(0)=T="+dec(T)),"；",expr("X(f)=\\frac{\\sin(\\pi fT)}{\\pi f}"),"（",expr("f\\ne0"),"）；首个正频率零点 ",expr("f_z"+relation(1/T)+"\\,\\mathrm{Hz}"),"，负频率零点 ",expr("-f_z"),"。"]);
  }
  controls.append(slider("矩形脉冲宽度","T\\,(\\mathrm{s})",.5,4,.25,T,v=>{T=v;refresh()}));refresh();return box;
 }
 return {distribution,fourier};
})();

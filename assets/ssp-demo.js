/* Original offline two-tap random-process visualization. */
(function(root){
'use strict';
const model=a=>({r:k=>k===0?1+a*a:Math.abs(k)===1?a:0,S:w=>1+a*a+2*a*Math.cos(w)});
if(typeof module==='object')module.exports=model;
if(!root||typeof document==='undefined')return;
const ns='http://www.w3.org/2000/svg';
function e(t,cls,txt){let x=document.createElement(t);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
function s(t,a,txt){let x=document.createElementNS(ns,t);Object.entries(a).forEach(([k,v])=>x.setAttribute(k,String(v)));if(txt!=null)x.textContent=txt;return x}
function math(tex){return root.ATLAS_EQUATION?root.ATLAS_EQUATION(tex,false):e('span','math-fallback',tex);}
function fmt(n){return Number(n.toFixed(3));}
function make(){
 const sec=e('section','example ssp-lab'); sec.append(e('h3','','两拍混合：相关与功率谱联动'),e('p','','调节第二拍权重；纵轴范围固定，便于比较功率的绝对变化。'));
 const ctl=e('label','','权重 ');ctl.append(math('a'));const input=e('input');Object.assign(input,{type:'range',min:'-1',max:'1',step:'.1',value:'.5'});input.setAttribute('aria-label','第二拍权重 a');const v=e('output');ctl.append(input,v);sec.append(ctl);
 const graphs=e('div','ssp-graphs');graphs.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;';sec.append(graphs);
 const rSvg=s('svg',{viewBox:'0 0 320 210',width:'100%',role:'img','aria-label':'自相关：横轴延迟，纵轴自相关'}),pSvg=s('svg',{viewBox:'0 0 320 210',width:'100%',role:'img','aria-label':'功率谱：横轴角频率，纵轴功率谱密度'});
 const g1=e('div',''),g2=e('div','');g1.append(e('h4','','自相关（延迟）'),rSvg);g2.append(e('h4','','功率谱（角频率）'),pSvg);graphs.append(g1,g2);
 const result=e('p','');result.setAttribute('aria-live','polite');sec.append(result);
 const line=(x,y,x2,y2,stroke='#94a3b8',width=1)=>s('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':width}),txt=(x,y,t,anchor='middle')=>s('text',{x,y,fill:'#475569','font-size':'11','text-anchor':anchor},t);
 function draw(){
  const a=+input.value,m=model(a);v.replaceChildren(math('a='+fmt(a)));
  rSvg.replaceChildren();pSvg.replaceChildren();
  const rx=k=>33+(k+3)*42, ry=r=>160-(r+1)*45;
  [-1,0,1,2].forEach(t=>{rSvg.append(line(33,ry(t),285,ry(t),'#cbd5e1'),txt(27,ry(t)+4,t,'end'));});
  for(let k=-3;k<=3;k++){let x=rx(k),y=ry(m.r(k));rSvg.append(line(x,ry(0),x,y,'#2563eb',3),s('circle',{cx:x,cy:y,r:3.6,fill:'#2563eb'}),txt(x,180,k));}
  rSvg.append(txt(160,198,'延迟 k'),line(33,ry(0),285,ry(0),'#64748b'));
  const px=w=>33+(w+Math.PI)/(2*Math.PI)*252,py=p=>160-p*33;
  for(let t=0;t<=4;t++){pSvg.append(line(33,py(t),285,py(t),'#cbd5e1'),txt(27,py(t)+4,t,'end'));}
  const points=Array.from({length:161},(_,i)=>{const w=-Math.PI+2*Math.PI*i/160;return [px(w),py(m.S(w))].join(',')}).join(' ');
  pSvg.append(s('polyline',{points,fill:'none',stroke:'#2563eb','stroke-width':3,'stroke-linejoin':'round'}));
  pSvg.append(txt(33,180,'−π'),txt(159,180,'0'),txt(285,180,'π'),txt(159,198,'角频率 Ω'));
  result.replaceChildren(math('R_X[0]='+fmt(m.r(0))),document.createTextNode('；'),math('R_X[1]='+fmt(m.r(1))),document.createTextNode('；'),math('S_X(0)='+fmt(m.S(0))),document.createTextNode('；'),math('S_X(\\pi)='+fmt(m.S(Math.PI))));
 }
 input.addEventListener('input',draw);draw();return sec;
}
(root.ATLAS_DEMOS||(root.ATLAS_DEMOS={} ))['stat-signal-power-spectrum-wiener-khinchin']=make;
})(typeof window==='undefined'?null:window);

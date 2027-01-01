/* Original fixed-point teaching widget; W=8 signed two's-complement. */
(function(root){
'use strict';
function model(x,F){if(!Number.isFinite(x)||!Number.isInteger(F)||F<0||F>6)throw Error('invalid input');const scale=2**F,k=Math.round(x*scale)||0,ks=Math.min(127,Math.max(-128,k)),kw=((k+128)%256+256)%256-128;return {F,x,k,ks,kw,delta:1/scale,min:-128/scale,max:127/scale,saturated:ks/scale,wrapped:kw/scale,overflow:k!==ks};}
if(typeof module==='object')module.exports=model;if(!root||typeof document==='undefined')return;
const E=(t,text)=>{let n=document.createElement(t);if(text!=null)n.textContent=text;return n;};
const M=t=>root.ATLAS_EQUATION?root.ATLAS_EQUATION(t,false):E('span',t);
const S=(t,a,txt)=>{let n=document.createElementNS('http://www.w3.org/2000/svg',t);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));if(txt!=null)n.textContent=txt;return n;};
const fmt=v=>String(v); // All widget inputs and outputs are exactly representable small dyadic rationals.
function make(){const sec=E('section');sec.className='example fixed-lab';sec.append(E('h3','8 位定点表示：精度、范围与溢出'),E('p','改变小数位数或输入数值。采用就近舍入（恰好中点向较大整数取），对比饱和和回绕。'));
 const ctl=E('label','小数位数 '),F=E('input'),fv=E('output');Object.assign(F,{type:'range',min:0,max:6,step:1,value:4});F.setAttribute('aria-label','小数位数 F');ctl.append(F,fv);
 const ctl2=E('label','输入值 '),x=E('input'),xv=E('output');Object.assign(x,{type:'range',min:-10,max:10,step:0.125,value:8.5});x.setAttribute('aria-label','实数输入 x');ctl2.append(x,xv);
 for(const l of [ctl,ctl2]){l.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:.6rem 0;';sec.append(l);}
 const chart=S('svg',{viewBox:'0 0 360 128',width:'100%',role:'img','aria-label':'位宽固定时允许范围，以及饱和和回绕结果'});sec.append(chart);
 const stat=E('p');stat.setAttribute('aria-live','polite');sec.append(stat);
 function draw(){let m=model(+x.value,+F.value);fv.replaceChildren(M('F='+m.F));xv.replaceChildren(M('x='+fmt(m.x)));const p=v=>28+304*(v-m.min)/(m.max-m.min),clamped=Math.min(m.max,Math.max(m.min,m.x));chart.replaceChildren(
 S('line',{x1:28,y1:54,x2:332,y2:54,stroke:'#94a3b8','stroke-width':5,'stroke-linecap':'round'}),
 S('text',{x:28,y:77,fill:'#475569','font-size':11,'text-anchor':'start'},fmt(m.min)),S('text',{x:332,y:77,fill:'#475569','font-size':11,'text-anchor':'end'},fmt(m.max)),
 S('line',{x1:p(clamped),x2:p(clamped),y1:21,y2:54,stroke:'#64748b','stroke-width':2,'stroke-dasharray':'3 2'}),
 S('circle',{cx:p(m.saturated),cy:54,r:5,fill:'#2563eb'}),S('circle',{cx:p(m.wrapped),cy:54,r:4,fill:'#dc7622'}),
 S('rect',{x:24,y:96,width:9,height:9,fill:'#2563eb'}),S('text',{x:39,y:104,fill:'#475569','font-size':11},'饱和'),S('rect',{x:103,y:96,width:9,height:9,fill:'#dc7622'}),S('text',{x:118,y:104,fill:'#475569','font-size':11},'回绕'),
 S('text',{x:180,y:18,fill:'#475569','text-anchor':'middle','font-size':12},m.overflow?'输入超范围（虚线示边界）':'输入未超范围')
 );stat.replaceChildren(M('\\Delta='+fmt(m.delta)),document.createTextNode('；'),M('k='+m.k),document.createTextNode('；饱和 '),M('x='+fmt(m.saturated)),document.createTextNode('；回绕 '),M('x='+fmt(m.wrapped)));}
 F.addEventListener('input',draw);x.addEventListener('input',draw);draw();return sec;
}
(root.ATLAS_DEMOS||(root.ATLAS_DEMOS={}))['fixed-point']=make;
})(typeof window==='undefined'?null:window);

/* Original, offline teaching widget. No third-party code or network. */
(function(root){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const fmt=v=>Math.abs(v)<1e-12?'0':Number(v.toPrecision(4)).toString();
const fmtTex=v=>fmt(v).replace(/e([+-]?\d+)$/i,(_,exponent)=>'\\times10^{'+Number(exponent)+'}');
function normalCDF(z){ // Simpson integration on [0,|z|], tails bounded at 9 SD
 if(z===0)return .5;if(z>9)return 1;if(z< -9)return 0;
 let a=Math.abs(z),n=400,h=a/n,s=1+Math.exp(-a*a/2);
 for(let i=1;i<n;i++)s+=(i%2?4:2)*Math.exp(-((i*h)**2)/2);
 return clamp(.5+Math.sign(z)*s*h/(3*Math.sqrt(2*Math.PI)),0,1);
}
function makeModel(kind,p1,p2){
 if(!Number.isFinite(p1)||!Number.isFinite(p2))throw Error('finite parameters required');
 let name,pdf,cdf,mean,variance,lo,hi,discrete=true,support;
 switch(kind){
 case 'bernoulli': if(p1<0||p1>1)throw Error('p');name='Bernoulli';mean=p1;variance=p1*(1-p1);lo=0;hi=1;support='0, 1';pdf=k=>k===0?1-p1:k===1?p1:0;cdf=x=>x<0?0:x<1?1-p1:1;break;
 case 'binomial': {const n=p1,p=p2;if(n<0||!Number.isInteger(n)||p<0||p>1)throw Error('n,p');name='二项';mean=n*p;variance=n*p*(1-p);lo=0;hi=Math.max(1,n);support=`0,…,${n}`;pdf=k=>{if(!Number.isInteger(k)||k<0||k>n)return 0;if(p===0)return k===0?1:0;if(p===1)return k===n?1:0;let c=1;for(let i=1;i<=k;i++)c*=((n-i+1)/i);return c*p**k*(1-p)**(n-k);};cdf=x=>{if(x<0)return 0;if(x>=n)return 1;let s=0;for(let k=0;k<=Math.floor(x);k++)s+=pdf(k);return clamp(s,0,1);};break;}
 case 'poisson': {const l=p1;if(l<0)throw Error('λ');name='Poisson';mean=l;variance=l;lo=0;hi=Math.max(12,Math.ceil(l+5*Math.sqrt(l)));support='0,1,…';pdf=k=>{if(!Number.isInteger(k)||k<0)return 0;let p=Math.exp(-l);for(let i=1;i<=k;i++)p*=l/i;return p;};cdf=x=>{if(x<0)return 0;if(x===Infinity)return 1;let s=Math.exp(-l),p=s;for(let k=1;k<=Math.floor(x);k++){p*=l/k;s+=p;if(p<1e-18&&k>l+12*Math.sqrt(l))break;}return clamp(s,0,1);};break;}
 case 'geometric': {const p=p1;if(!(p>0&&p<=1))throw Error('p');name='几何';mean=1/p;variance=(1-p)/(p*p);lo=1;hi=Math.max(12,Math.ceil(5/p));support='1,2,…';pdf=k=>Number.isInteger(k)&&k>=1?(1-p)**(k-1)*p:0;cdf=x=>x<1?0:1-(1-p)**Math.floor(x);break;}
 case 'uniform': {const a=p1,b=p2;if(!(a<b))throw Error('a<b');discrete=false;name='均匀';mean=(a+b)/2;variance=(b-a)**2/12;lo=a-(b-a)*.15;hi=b+(b-a)*.15;support=`[${fmt(a)}, ${fmt(b)}]`;pdf=x=>x>=a&&x<=b?1/(b-a):0;cdf=x=>clamp((x-a)/(b-a),0,1);break;}
 case 'exponential': {const l=p1;if(!(l>0))throw Error('λ');discrete=false;name='指数';mean=1/l;variance=1/l**2;lo=0;hi=6/l;support='[0, ∞)';pdf=x=>x>=0?l*Math.exp(-l*x):0;cdf=x=>x<=0?0:-Math.expm1(-l*x);break;}
 case 'normal': {const mu=p1,s=p2;if(!(s>0))throw Error('σ');discrete=false;name='正态';mean=mu;variance=s*s;lo=mu-4*s;hi=mu+4*s;support='ℝ';pdf=x=>Math.exp(-(((x-mu)/s)**2)/2)/(s*Math.sqrt(2*Math.PI));cdf=x=>normalCDF((x-mu)/s);break;}
 default:throw Error('unknown distribution');
 }
 return {kind,name,pdf,cdf,mean,variance,lo,hi,discrete,support,probability:(a,b)=>a>b?0:clamp(cdf(b)-cdf(discrete?Math.ceil(a)-1:a),0,1)};
}
const PARAMS={bernoulli:[['p',0,1,.05,.4]],binomial:[['n',1,30,1,10],['p',0,1,.05,.4]],poisson:[['λ',.1,15,.1,3]],geometric:[['p',.1,1,.05,.3]],uniform:[['a',-3,0,.1,0],['b',.5,6,.1,3]],exponential:[['λ',.25,4,.05,1]],normal:[['μ',-3,3,.1,0],['σ',.25,3,.05,1]]};
function node(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;}
function svgEl(tag,attrs={},text){let el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!=null)el.textContent=text;return el;}
const symbolTex={'λ':"\\lambda",'μ':"\\mu",'σ':"\\sigma"};
function math(tex,display=false,fallback=null){
 if(root?.ATLAS_EQUATION)return root.ATLAS_EQUATION(tex,display,fallback);
 const e=node('span',fallback||tex);e.className='math-fallback';return e;
}
function mathSymbol(name){return symbolTex[name]||name;}
function supportTex(model){
 if(model.kind==='normal')return '\\mathbb{R}';
 if(model.kind==='bernoulli')return '\\{0,1\\}';
 if(model.kind==='binomial')return '\\{'+model.support.replace('…','\\ldots')+'\\}';
 if(model.kind==='poisson')return '\\{0,1,\\ldots\\}';
 if(model.kind==='geometric')return '\\{1,2,\\ldots\\}';
 return model.support.replace('∞','\\infty');
}
const modelFormula={
 bernoulli:['P(X=1)=p','P(X=0)=1-p'],
 binomial:['P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'],
 poisson:['P(X=k)=\\frac{e^{-\\lambda}\\lambda^k}{k!}'],
 geometric:['P(X=k)=(1-p)^{k-1}p'],
 uniform:['f(x)=\\frac{1}{b-a}','a\\le x\\le b'],
 exponential:['f(x)=\\lambda e^{-\\lambda x}','x\\ge0'],
 normal:['f(x)=\\frac{e^{-(x-\\mu)^2/(2\\sigma^2)}}{\\sigma\\sqrt{2\\pi}}']
};
function graph(model,a,b,cumulative){
 const W=460,H=240,L=50,R=18,T=24,B=38,P=W-L-R,Q=H-T-B;
 const lo=model.discrete?model.lo-.55:model.lo,hi=model.discrete?model.hi+.55:model.hi;
 const xs=x=>L+(x-lo)*P/(hi-lo);
 let ticks=[];if(model.discrete){for(let k=model.lo;k<=model.hi;k++)ticks.push(k);}else{for(let i=0;i<=300;i++)ticks.push(lo+i*(hi-lo)/300);}
 let yMax=cumulative?1:Math.max(...ticks.map(model.pdf),1e-8)*1.12;
 const ys=y=>T+Q-y*Q/yMax;
 const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`${model.name}分布 ${cumulative?'累积分布函数':model.discrete?'概率质量函数':'概率密度函数'}`});svg.style.cssText='width:100%;height:auto;display:block;overflow:visible';
 const line=(x1,y1,x2,y2,stroke='#91a5b8',width=1,dash='')=>svg.append(svgEl('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash}));
 const label=(x,y,t,anchor='middle',fill='#475569')=>{const e=svgEl('text',{x,y,fill,'font-size':11,'text-anchor':anchor}),m=String(t).match(/^(.+)e([+-]?\d+)$/i);if(m){e.append(svgEl('tspan',{},m[1]+'×10'),svgEl('tspan',{'baseline-shift':'super','font-size':8},String(Number(m[2]))));}else e.textContent=t;svg.append(e);};
 for(let i=0;i<=4;i++){const y=yMax*i/4;line(L,ys(y),W-R,ys(y),'#dbe6ef');label(L-6,ys(y)+4,fmt(y),'end');}
 line(L,T,L,H-B);line(L,H-B,W-R,H-B);
 const axisMath=(x,y,parts,anchor='start')=>{const t=svgEl('text',{x,y,fill:'#475569','font-size':12,'font-family':'math, Cambria Math, serif','text-anchor':anchor,'class':'lab-axis-math','aria-label':parts.join('')});for(const ch of parts){t.append(svgEl('tspan',{'font-style':/^[a-zA-Z]$/.test(ch)?'italic':'normal'},ch));}svg.append(t);};
 axisMath(9,12,cumulative?['F','(','x',')']:model.discrete?['P','(','X','=','k',')']:['f','(','x',')']);
 axisMath(W-R,H-5,[!cumulative&&model.discrete?'k':'x'],'end');
 let xt=model.discrete?ticks.filter((k,i)=>i%Math.max(1,Math.ceil(ticks.length/8))===0||k===model.hi):Array.from({length:6},(_,i)=>lo+i*(hi-lo)/5);for(let x of xt){line(xs(x),H-B,xs(x),H-B+4);label(xs(x),H-B+19,fmt(x));}
 if(cumulative){
  // Stair paths with vertical jumps, dots at the right-continuous value.
  let d=`M${xs(lo)},${ys(model.cdf(lo))}`;
  if(model.discrete){for(let k of ticks){d+=` H${xs(k)} V${ys(model.cdf(k))}`;}d+=` H${xs(hi)}`;}
  else for(let x of ticks)d+=` L${xs(x)},${ys(model.cdf(x))}`;
  svg.append(svgEl('path',{d,fill:'none',stroke:'#2563eb','stroke-width':2.5}));
  if(model.discrete)for(const k of ticks){svg.append(svgEl('circle',{cx:xs(k),cy:ys(model.cdf(k-1)),r:2.6,fill:'white',stroke:'#2563eb'}),svgEl('circle',{cx:xs(k),cy:ys(model.cdf(k)),r:2.8,fill:'#2563eb'}));}
  const left=model.discrete?Math.ceil(a)-1:a,upper=model.cdf(b),lower=model.cdf(left),xleft=clamp(left,lo,hi);
  line(xs(xleft),ys(lower),W-R,ys(lower),'#d97706',1.5,'5,4');line(xs(b),ys(upper),W-R,ys(upper),'#d97706',1.5,'5,4');line(W-R,ys(lower),W-R,ys(upper),'#d97706',3);
  svg.append(svgEl('circle',{cx:xs(b),cy:ys(upper),r:4,fill:'#d97706'}));if(left>=lo)svg.append(svgEl('circle',{cx:xs(left),cy:ys(lower),r:4,fill:'#d97706'}));
 }else if(model.discrete){
  for(let k of ticks){let p=model.pdf(k);let active=k>=a&&k<=b;line(xs(k),ys(0),xs(k),ys(p),active?'#d97706':'#2563eb',Math.max(2,Math.min(8,P/(ticks.length*3))));svg.append(svgEl('circle',{cx:xs(k),cy:ys(p),r:Math.max(1.7,Math.min(3.3,P/(ticks.length*3))),fill:active?'#d97706':'#2563eb'}));}
 }else{
  // Uniform discontinuities need exact corners, not a sampled slant.
  let points=model.kind==='uniform'?[lo,model.mean-Math.sqrt(3*model.variance),model.mean+Math.sqrt(3*model.variance),hi].map(x=>[x,model.pdf(x)]):ticks.map(x=>[x,model.pdf(x)]);
  if(model.kind==='uniform'){const ua=model.mean-Math.sqrt(3*model.variance),ub=model.mean+Math.sqrt(3*model.variance),height=1/(ub-ua);points=[[lo,0],[ua,0],[ua,height],[ub,height],[ub,0],[hi,0]];}
  let ap=[];if(b>a){if(model.kind==='uniform'){const l=Math.max(a,model.mean-Math.sqrt(3*model.variance)),r=Math.min(b,model.mean+Math.sqrt(3*model.variance));if(r>l)ap=[[l,1/(Math.sqrt(12*model.variance))],[r,1/(Math.sqrt(12*model.variance))]];}else{ap=Array.from({length:181},(_,i)=>{let x=a+(b-a)*i/180;return [x,model.pdf(x)];});}}
  if(ap.length)svg.append(svgEl('path',{d:`M${xs(ap[0][0])},${ys(0)} `+ap.map(([x,y])=>`L${xs(x)},${ys(y)}`).join(' ')+` L${xs(ap.at(-1)[0])},${ys(0)} Z`,fill:'#fbbf24','fill-opacity':.45,stroke:'none'}));
  svg.append(svgEl('path',{d:points.map(([x,y],i)=>`${i?'L':'M'}${xs(x)},${ys(y)}`).join(' '),fill:'none',stroke:'#2563eb','stroke-width':2.5}));
  line(xs(a),ys(0),xs(a),ys(model.pdf(a)),'#d97706',1.5,'5,4');line(xs(b),ys(0),xs(b),ys(model.pdf(b)),'#d97706',1.5,'5,4');
 }
 return svg;
}
function mount(initial='bernoulli'){
 const panel=node('section');panel.className='distribution-lab';panel.style.cssText='border:1px solid #d5e0eb;border-radius:16px;background:#f8fbff;color:#203449;padding:18px;margin:18px 0;box-shadow:0 6px 20px #173a6a0a';
 const h=node('h3','概率分布实验室');h.style.margin='0 0 8px';panel.append(h,node('p','切换模型并拖动参数与概率区间。左侧查看概率质量或密度；右侧查看累积概率。橙色表示同一个区间。'));
 const select=node('select');select.setAttribute('aria-label','分布类型');select.style.cssText='border:1px solid #aebfce;background:white;color:#203449;border-radius:8px;padding:8px;font:inherit;width:min(100%,260px)';
 const names={bernoulli:'伯努利分布',binomial:'二项分布',poisson:'泊松分布',geometric:'几何分布',uniform:'连续均匀分布',exponential:'指数分布',normal:'正态分布'};for(const [key,name] of Object.entries(names)){const o=node('option',name);o.value=key;select.append(o);}select.value=PARAMS[initial]?initial:'bernoulli';panel.append(select);
 const controls=node('div'),modelInfo=node('div'),graphGrid=node('div'),result=node('div'),notes=node('p');modelInfo.className='lab-model-formula';result.className='lab-result';notes.className='lab-notes';controls.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:14px 0';graphGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px;';result.style.cssText='background:#e8f1ff;padding:12px;border-radius:8px;font-weight:650;line-height:1.75';result.setAttribute('aria-live','polite');notes.style.cssText='font-size:0.9em;color:#475569;margin:8px 0 0';
 panel.append(controls,modelInfo,graphGrid,result,notes);let vals=[],sliders=[],av,bv,model;
 function slider(title,min,max,step,value,handler){let l=node('label'),span=node('span'),r=node('input');l.style.cssText='display:flex;flex-direction:column;gap:6px;min-width:0;font:inherit';r.type='range';r.min=min;r.max=max;r.step=step;r.value=value;r.style.cssText='width:100%;accent-color:#2563eb';r.setAttribute('aria-label',title);let refresh=()=>{const match=title.match(/^(.*?)([ab])$/),label=match&&match[1].trim()?match[1].trim():null,symbol=label?match[2]:title;span.replaceChildren();if(label)span.append(node('span',label+' '));span.append(math(mathSymbol(symbol)+'='+fmtTex(Number(r.value)),false,symbol+' = '+fmt(Number(r.value))));};refresh();r.addEventListener('input',()=>{refresh();handler(Number(r.value));});l.append(span,r);controls.append(l);return {r,refresh};}
 function render(){let a=Number(av.r.value),b=Number(bv.r.value);graphGrid.replaceChildren();for(const isCDF of [false,true]){let box=node('div');box.style.cssText='border-radius:11px;background:white;border:1px solid #dbe5ed;padding:10px;min-width:0;';let title=node('strong',isCDF?'CDF 累积分布':model.discrete?'PMF 概率质量':'PDF 概率密度');box.append(title,graph(model,a,b,isCDF));graphGrid.append(box);}let p=model.probability(a,b),lower=model.discrete?Math.ceil(a)-1:a;
  modelInfo.replaceChildren(node('strong',model.discrete?'概率质量函数':'概率密度函数'));
  for(const tex of modelFormula[model.kind])modelInfo.append(math(tex,true));
  result.replaceChildren();
  const heading=node('strong','区间概率');result.append(heading);
  // Do not display rounded CDF operands that falsely cancel at rare-event probabilities.
  const upper=model.cdf(b),below=model.cdf(lower),roundedDifference=Number(fmt(upper))-Number(fmt(below));
  const stableOperands=Math.abs(roundedDifference-p)<=Math.max(1e-12,.005*p);
  const formulaParts=[
   `P(${fmtTex(a)}\\le X\\le ${fmtTex(b)})`,
   `=F(${fmtTex(b)})-F(${fmtTex(lower)})`,
   ...(stableOperands?[`\\approx${fmtTex(upper)}-${fmtTex(below)}`]:[]),
   `\\approx${fmtTex(p)}`
  ];
  for(const tex of formulaParts)result.append(math(tex,true));
  const stats=node('div');stats.className='lab-statistics';stats.append(math('E[X]='+fmtTex(model.mean),false,'E[X] = '+fmt(model.mean)),math('\\mathrm{Var}(X)='+fmtTex(model.variance),false,'Var(X) = '+fmt(model.variance)));result.append(stats);
  result.dataset.probability=String(p);result.dataset.mean=String(model.mean);result.dataset.variance=String(model.variance);
  notes.replaceChildren(node('span','取值范围：'),math(supportTex(model),false,model.support),node('span','。'+(model.discrete?'离散右连续阶跃；区间含两端，因此减去左端前的累计概率。':'连续变量的单点概率为 0，区间概率为密度下的面积，等于 CDF 的高度差。')+(['poisson','geometric','normal','exponential'].includes(model.kind)?' 图窗仅截取主要范围，窗外尾部仍属于分布。':'')));
 }

 function updateModel(resetInterval){model=makeModel(select.value,vals[0],vals[1]??0);const step=model.discrete?1:(model.hi-model.lo)/200,min=model.lo,max=model.hi;let a=resetInterval?(model.discrete?Math.max(min,Math.floor(model.mean)):model.mean-Math.sqrt(model.variance)):Number(av.r.value),b=resetInterval?(model.discrete?Math.min(max,Math.ceil(model.mean+Math.sqrt(model.variance))):model.mean+Math.sqrt(model.variance)):Number(bv.r.value);for(const s of [av,bv]){s.r.min=min;s.r.max=max;s.r.step=step;}av.r.value=clamp(a,min,max);bv.r.value=clamp(b,min,max);if(Number(av.r.value)>Number(bv.r.value))av.r.value=bv.r.value;av.refresh();bv.refresh();render();}
 function initialize(){controls.replaceChildren();const spec=PARAMS[select.value];vals=spec.map(p=>p[4]);sliders=spec.map(([title,min,max,step,value],i)=>slider(title,min,max,step,value,v=>{vals[i]=v;updateModel(false);}));av=slider('区间下限 a',0,1,1,0,v=>{if(v>Number(bv.r.value)){bv.r.value=v;bv.refresh();}render();});bv=slider('区间上限 b',0,1,1,1,v=>{if(v<Number(av.r.value)){av.r.value=v;av.refresh();}render();});updateModel(true);}
 select.addEventListener('change',initialize);initialize();return panel;
}
const api={makeModel,normalCDF,mount};if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root&&root.document){root.ATLAS_PILOT_DEMOS=Object.assign({},root.ATLAS_PILOT_DEMOS,{'probability-distribution-lab':()=>mount('bernoulli')});for(const key of Object.keys(PARAMS))root.ATLAS_PILOT_DEMOS['probability-families-'+key]=()=>mount(key);}
})(typeof window==='undefined'?null:window);

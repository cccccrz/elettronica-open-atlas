"use strict";
// Original isolated, offline K-map group experiment; no global style or route mutations.
(() => {
 const id="digital-electronics-boolean-karnaugh",registry=window.ATLAS_DEMOS;
 if(!registry||Object.prototype.hasOwnProperty.call(registry,id))return;
 const gray=[0,1,3,2],required=new Set([0,2,4,6,7]),wrap=[0,2,4,6],pair=[6,7],bottom=[4,5,6,7];
 const maskOf=indices=>indices.reduce((m,i)=>m|(1<<i),0);
 // Rectangular cyclic groups: all contiguous row/column intervals of power-of-two extent.
 const rectangles=new Set();
 for(const nr of [1,2])for(const nc of [1,2,4])for(let r=0;r<2;r++)for(let c=0;c<4;c++){
  const group=[];for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)group.push(4*((r+i)%2)+gray[(c+j)%4]);
  rectangles.add(maskOf(group));
 }
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const math=(tex)=>window.ATLAS_EQUATION(tex,false);
 const buttonStyle="min-height:44px;min-width:0;padding:5px 3px;border:1px solid #9db7d0;border-radius:8px;background:#fff;color:#17334f;font-size:14px;font-weight:600;line-height:1.2;";
 const bitNames=["A","B","C"];
 function fixedTerm(indices){
  const fixed=[];
  for(let j=0;j<3;j++){const v=(indices[0]>>(2-j))&1;if(indices.every(i=>((i>>(2-j))&1)===v))fixed.push([bitNames[j],v]);}
  return {key:fixed.map(([name,v])=>v?name:"~"+name).join("")||"1",tex:fixed.map(([name,v])=>v?name:"\\bar{"+name+"}").join("")||"1"};
 }
 function evaluate(mask,dc){
  const indices=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));
  if(!indices.length)return {indices,reason:"empty"};
  if(indices.some(i=>!required.has(i)&&!(dc&&i===5)))return {indices,reason:"zero"};
  if(!indices.some(i=>required.has(i)))return {indices,reason:"no-one"};
  if(!rectangles.has(mask))return {indices,reason:"shape"};
  return {indices,reason:"valid",term:fixedTerm(indices)};
 }
 registry[id]=function(){
  const box=el("section","demo-box");box.dataset.demo="kmap-group";box.style.padding="10px";
  const title=el("h3","","交互实验 · 卡诺图分组");
  const intro=el("p","demo-note");intro.append("点击格子选入或移出当前组。固定函数 ",math("F=\\sum m(0,2,4,6,7)"),"；可选择把行5改成 X。此实验仅判断一个分组，不自动生成最简覆盖。");
  const ctrl=el("div","demo-controls");ctrl.style.gridTemplateColumns="minmax(0,1fr)";
  const dcLabel=el("label");dcLabel.style.cssText="display:flex;align-items:center;gap:8px;min-height:44px;font-size:14px;";
  const dc=el("input");dc.type="checkbox";dc.dataset.control="dont-care";dc.style.cssText="width:22px;height:22px;flex-shrink:0;";dcLabel.append(dc,el("span","","允许 m5 为无关项 X"));ctrl.append(dcLabel);
  const presetRows=el("div");presetRows.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;";
  function action(key,label){const b=el("button","",label);b.type="button";b.dataset.action=key;b.style.cssText=buttonStyle;return b;}
  const wrapBtn=action("wrap","环绕四格"),pairBtn=action("pair","底行两格"),bottomBtn=action("bottom","底行四格"),clear=action("clear","清空选中"),reset=action("reset","重置实验");
  reset.style.gridColumn="1 / -1";presetRows.append(wrapBtn,pairBtn,bottomBtn,clear,reset);ctrl.append(presetRows);
  const grid=el("div");grid.dataset.part="grid";grid.setAttribute("role","group");grid.setAttribute("aria-label","卡诺图，行 A，列 BC 按格雷码排列");
  grid.style.cssText="display:grid;grid-template-columns:17px repeat(4,minmax(0,1fr));gap:3px;align-items:stretch;width:100%;max-width:430px;margin:12px auto;";
  function header(text){const n=el("span","",text);n.style.cssText="font-size:13px;font-weight:700;align-self:center;text-align:center;line-height:1.2;";return n;}
  grid.append(header("BC"));gray.forEach(c=>grid.append(header(c.toString(2).padStart(2,"0"))));
  const buttons=new Map();
  for(let a=0;a<2;a++){
   grid.append(header(String(a)));
   for(const c of gray){
    const i=4*a+c,b=el("button");b.type="button";b.dataset.cell=String(i);
    b.style.cssText=buttonStyle+"min-height:52px;display:grid;grid-template-rows:16px 21px;align-content:center;justify-items:center;gap:2px;";
    const name=el("span","",`m${i}`);name.style.fontSize="12px";
    const val=el("span");val.dataset.part="cell-value";val.style.cssText="font-size:16px;line-height:20px;white-space:nowrap;";
    b.append(name,val);buttons.set(i,{b,val});grid.append(b);
   }
  }
  const hint=el("p","demo-note","A 为行；BC 列序 00、01、11、10。首尾列相邻，斜对角不相邻。✓ 表示已选择。");hint.style.margin="0 0 12px";
  const status=el("div","demo-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.setAttribute("aria-atomic","true");
  status.style.cssText="display:grid;gap:2px;grid-template-columns:minmax(0,1fr);font-size:14px;";
  function statusRow(key,label){const r=el("div");r.style.cssText="display:grid;grid-template-columns:68px minmax(0,1fr);align-items:center;gap:5px;height:28px;";r.append(el("span","",label));const v=el("strong");v.dataset.value=key;v.style.cssText="font-size:14px;text-align:right;white-space:nowrap;";r.append(v);status.append(r);return v;}
  const count=statusRow("count","格数"),valid=statusRow("validity","判定"),term=statusRow("term","与项"),reason=statusRow("reason","依据");
  let selection=maskOf(wrap);
  const explanation={empty:"先选至少一格",zero:"包含必需 0",shape:"不是合法矩形", "no-one":"只有无关项",valid:"形状与取值合法"};
  function render(){
   const x=dc.checked,result=evaluate(selection,x),isValid=result.reason==="valid";
   for(const [i,{b,val}] of buttons){
    const value=required.has(i)?"1":x&&i===5?"X":"0",selected=Boolean(selection&(1<<i));
    b.setAttribute("aria-pressed",String(selected));b.setAttribute("aria-label",`m${i}，值 ${value}，${selected?"已选中":"未选中"}`);
    b.dataset.value=value;val.textContent=value+(selected?" ✓":"");
    b.style.background=selected?"#dceaff":"#fff";b.style.borderColor=selected?"#175a91":"#9db7d0";
    b.style.boxShadow=selected?"inset 0 0 0 1px #175a91":"none";
   }
   count.textContent=String(result.indices.length);valid.textContent=isValid?"合法":result.reason==="empty"?"待选择":"不合法";valid.style.color=isValid?"#086653":"#8a3229";
   term.replaceChildren(isValid?math(result.term.tex):document.createTextNode("—"));reason.textContent=explanation[result.reason];
   bottomBtn.disabled=!x;bottomBtn.style.opacity=x?"1":".62";
   box.dataset.mask=String(selection);box.dataset.dontCare=String(x);box.dataset.reason=result.reason;box.dataset.term=isValid?result.term.key:"";
  }
  function choose(indices){selection=maskOf(indices);render();}
  buttons.forEach(({b},i)=>b.addEventListener("click",()=>{selection^=1<<i;render();}));
  dc.addEventListener("change",render);
  wrapBtn.addEventListener("click",()=>choose(wrap));pairBtn.addEventListener("click",()=>choose(pair));bottomBtn.addEventListener("click",()=>{if(dc.checked)choose(bottom);});clear.addEventListener("click",()=>choose([]));
  reset.addEventListener("click",()=>{dc.checked=false;choose(wrap);});
  box.append(title,intro,ctrl,grid,hint,status);render();return box;
 };
})();

"use strict";

const cards = window.PUBLIC_LESSONS;
const byId = new Map(cards.map(x => [x.id,x]));
const $ = id=>document.getElementById(id);
const el=(tag,cls="",content="")=>{
 const e=document.createElement(tag);if(cls)e.className=cls;if(content)e.textContent=content;return e;
};
const nodes = new Map(), canonical = new Map(), entries = new Map();
const expanded = new Set(["math"]);
const roots = window.ATLAS_TREE.map(([id,title,english,fields])=>{
 const root={id,title,english,kind:"domain",children:[]};
 nodes.set(id,root);
 root.children=fields.map(([id,title,chapters])=>{
  const field={id,title,kind:"field",parent:root,children:[]};nodes.set(id,field);
  field.children=chapters.map(([id,title,topics])=>{
   const ch={id,title,kind:"chapter",parent:field,children:[]};nodes.set(id,ch);
   ch.children=topics.map(key=>{
    const alias=key.startsWith("~"),id=alias?key.slice(1):key;
    const c=byId.get(id);
    if(!c)throw new Error("Missing lesson "+id);
    const entry={id,title:c.title,kind:"topic",parent:ch,alias,c};
    if(!entries.has(id))entries.set(id,[]);
    entries.get(id).push(entry);
    if(!alias){if(canonical.has(id))throw new Error("Duplicate canonical lesson "+id);canonical.set(id,entry);}
    return entry;
   });
   ch.ids=new Set(ch.children.map(x=>x.id));ch.direct=new Set(ch.children.filter(x=>!x.alias).map(x=>x.id));return ch;
  });
  field.ids=new Set(field.children.flatMap(x=>[...x.ids]));field.direct=new Set(field.children.flatMap(x=>[...x.direct]));return field;
 });
 root.ids=new Set(root.children.flatMap(x=>[...x.ids]));root.direct=new Set(root.children.flatMap(x=>[...x.direct]));return root;
});
if(canonical.size!==cards.length)throw new Error("Canonical lesson coverage mismatch");
const all={id:"all",title:"全部知识点",english:"All topics",kind:"all",ids:new Set(byId.keys()),direct:new Set(byId.keys())};
let scope=all,lastBrowseHash="",lastCard=null,currentTopic=null,search="",focusMain=false;
const ancestors = n=>{let a=[];while(n){a.unshift(n);n=n.parent;}return a};
const topicPath = c=>ancestors(canonical.get(c.id));
const nodeHash = n=>n.kind==="all"?"#":n.kind==="topic"?"#topic/"+n.id:"#"+n.kind+"/"+n.id;
const extraCount=n=>n.ids.size-n.direct.size;
const countText=n=>n.direct.size?String(n.direct.size)+(extraCount(n)?"+"+extraCount(n):""):n.ids.size?"↗"+n.ids.size+" · 待建":"待建";
const countLong=n=>n.direct.size?"正文 "+n.direct.size+" 篇"+(extraCount(n)?" · 另有 "+extraCount(n)+" 关联":""):n.ids.size?"正文待建 · "+n.ids.size+" 个关联知识点":"待建 · 暂无正文";
const normalize = s => String(s).normalize("NFKC").toLowerCase().trim();
const searchTerms = q=>normalize(q).split(/\s+/).filter(Boolean);
const searchMatch=(parts,q)=>searchTerms(q).every(t=>normalize(parts.join(" ")).includes(t));
const topicMatches=(c,q)=>searchMatch([c.title,c.english,c.definition,c.formula,c.example,c.mistake,...entries.get(c.id).flatMap(e=>ancestors(e).map(n=>n.title))],q);
const nodeMatches=(n,q)=>searchMatch(ancestors(n).map(x=>x.title),q);
function expandPath(n){for(const x of ancestors(n)){if(x.kind!=="topic")expanded.add(x.id);}}
function navLink(n,cls=""){const a=el("a",cls,n.title);a.href=nodeHash(n);a.dataset.nav=n.id;return a;}
function setMobileOpen(open){
 $("sidebar").classList.toggle("mobile-open",open);$("nav-toggle").setAttribute("aria-expanded",String(open));$("nav-toggle").textContent=open?"关闭目录":"目录";
}
function jump(hash,opts={}){
 if(opts.clear!==false){search="";$("query").value="";$("tree-query").value="";}
 if(opts.card)lastCard=opts.card;
 else lastCard=null;
 if(opts.close!==false)setMobileOpen(false);
 focusMain=opts.focus!==false;
 if(location.hash===hash || (!location.hash&&hash==="#"))route();
 else location.hash=hash==="#"?"":hash;
}
function wireLink(a,n){a.addEventListener("click",ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;ev.preventDefault();jump(nodeHash(n),{card:n.kind==="topic"?n.id:null,clear:n.kind!=="topic"});});return a;}
function makeBranch(n,depth=0){
 const box=el("div","branch branch-"+n.kind),row=el("div","tree-row");
 box.dataset.depth=String(depth);row.style.setProperty("--depth",String(depth));
 const children=el("div","tree-children");children.id="children-"+n.id;
 const toggle=el("button","tree-toggle",expanded.has(n.id)?"▾":"▸");toggle.type="button";toggle.setAttribute("aria-label",(expanded.has(n.id)?"收起":"展开")+n.title);toggle.setAttribute("aria-expanded",String(expanded.has(n.id)));toggle.setAttribute("aria-controls",children.id);
 children.hidden=!expanded.has(n.id);
 toggle.addEventListener("click",()=>{const open=!expanded.has(n.id);if(open)expanded.add(n.id);else expanded.delete(n.id);children.hidden=!open;toggle.textContent=open?"▾":"▸";toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",(open?"收起":"展开")+n.title);});
 const a=wireLink(navLink(n,"tree-link"),n);if(!currentTopic&&scope.id===n.id)a.setAttribute("aria-current","page");
 const count=el("span","tree-count"+(n.direct.size?"":" planned"),countText(n));count.title=countLong(n);
 a.append(count);row.append(toggle,a);box.append(row,children);
 for(const child of n.children){
  if(child.kind!=="topic"){children.append(makeBranch(child,depth+1));continue;}
  const leaf=wireLink(navLink(child,"tree-topic"),child);
  leaf.style.setProperty("--depth",String(depth+1));
  if(child.alias){leaf.append(el("small","alias-mark"," ↗"));leaf.setAttribute("aria-label",child.title+"（关联入口）");}
  if(currentTopic===child.id)leaf.setAttribute("aria-current","page");
  children.append(leaf);
 }
 if(!n.children.length)children.append(el("div","tree-planned","章节待建设"));
 if(n.kind==="chapter"&&!n.children.length)children.lastChild.textContent="知识点待建设";
 return box;
}
function renderNav(){
 const nav=$("categories"),old=$("sidebar").scrollTop;
 const a=wireLink(navLink(all,"all-link"),all);a.append(el("span","tree-count",String(cards.length)));
 if(!currentTopic&&scope.id==="all")a.setAttribute("aria-current","page");
 nav.replaceChildren(a,...roots.map(x=>makeBranch(x)));$("sidebar").scrollTop=old;
}
const diagrams = {
  complex:{caption:"复数 z=3+4j 的实部、虚部与模",body:'<path class="axis" d="M37 145H276M95 160V18"/><path class="guide" d="M95 38H215V145"/><path class="plot" d="M95 145 215 38"/><circle class="node" cx="215" cy="38" r="4"/><path class="accent" d="M132 145 A37 37 0 0 0 122 119"/><text x="220" y="33">3+4j</text><text x="213" y="159">3</text><text x="78" y="42">4</text><text x="258" y="137">Re</text><text x="104" y="25">Im</text><text x="148" y="85">5</text><text x="133" y="132">θ</text>'},
  projection:{caption:"正交投影：x = (4,2)，proj = (3,3)；等比例坐标中残差 e 与目标方向 u 垂直",body:'<path class="axis" d="M37 146H292M68 165V15"/><path class="guide" d="M68 146 198 16"/><path class="plot" d="M68 146 188 86"/><path class="accent" d="M68 146 158 56"/><path class="plot" d="M188 86 158 56" stroke-dasharray="4 3"/><path class="axis" d="M150 64 158 72 166 64"/><circle class="node" cx="188" cy="86" r="4"/><circle class="node" cx="158" cy="56" r="3"/><text x="192" y="98">x (4,2)</text><text x="82" y="46">proj (3,3)</text><text x="174" y="62">e</text><text x="204" y="17">u</text><text x="55" y="160">0</text><path class="axis" d="M98 143v6M65 116h6"/><text x="94" y="160">1</text><text x="52" y="120">1</text>'},
  probability:{caption:"全集中的条件区域：A∩B 在 B 内",body:'<rect class="axis" x="30" y="15" width="270" height="145" rx="8"/><circle cx="130" cy="91" r="52" fill="#dfebfb" stroke="#7199cf"/><circle cx="195" cy="91" r="52" fill="#bce6d5aa" stroke="#4a9f84"/><text x="94" y="78">A</text><text x="218" y="78">B</text><text x="142" y="96">A∩B</text><text x="40" y="34">Ω</text>'},
  convolution:{caption:"两个短序列卷积后形成三个样本",body:'<path class="axis" d="M24 148H304M37 155V25"/><g stroke="#2c62aa" stroke-width="3"><path d="M83 148V116M163 148V36M243 148V100"/></g><g fill="#2c62aa"><circle cx="83" cy="116" r="4"/><circle cx="163" cy="36" r="4"/><circle cx="243" cy="100" r="4"/></g><text x="75" y="108">2</text><text x="155" y="27">7</text><text x="235" y="92">3</text><text x="78" y="164">0</text><text x="158" y="164">1</text><text x="238" y="164">2</text><text x="286" y="141">n</text>'},
  spectrum:{caption:"矩形脉冲的频谱：主瓣与旁瓣的定性示意",body:'<path class="axis" d="M24 90H308M166 162V12"/><path class="plot" d="M24 87Q42 105 63 90Q84 73 97 90Q112 126 133 90C148 32 156 26 166 26C176 26 184 32 199 90Q220 126 235 90Q249 73 271 90Q290 105 308 87"/><text x="171" y="20">X(f)</text><text x="296" y="82">f</text><text x="133" y="104">−1/T</text><text x="188" y="104">1/T</text>'},
  sampling:{caption:"连续波形与等间隔采样点",body:'<path class="axis" d="M24 90H308M36 160V20"/><path class="plot" d="M36 90C58 12 91 12 113 90S168 168 190 90 245 12 267 90 300 145 308 116"/><g class="guide"><path d="M36 90V155M74 32V155M113 90V155M151 148V155M190 90V155M229 32V155M267 90V155"/></g><g fill="#1e8a68"><circle cx="36" cy="90" r="4"/><circle cx="74" cy="32" r="4"/><circle cx="113" cy="90" r="4"/><circle cx="151" cy="148" r="4"/><circle cx="190" cy="90" r="4"/><circle cx="229" cy="32" r="4"/><circle cx="267" cy="90" r="4"/></g><text x="288" y="81">t</text><text x="70" y="169">Tₛ</text>'},
  circuit:{caption:"串联电阻与电感：相量阻抗相加",body:'<path class="axis" d="M38 138V48H88M153 48h30M243 48h40v90H38"/><path class="plot" d="M88 48l6-12 8 24 8-24 8 24 8-24 8 24 8-24 8 12"/><path class="accent" d="M183 48c0-22 15-22 15 0 0-22 15-22 15 0 0-22 15-22 15 0 0-22 15-22 15 0"/><circle class="node" cx="38" cy="93" r="15"/><path class="axis" d="M29 93q4-8 9 0t9 0"/><text x="103" y="20">R</text><text x="208" y="20">L</text><text x="51" y="105">V</text><text x="145" y="130">Z=R+jωL</text>'},
  rc:{caption:"恒流为电容充电，在线性模型下电压随时间增长",body:'<path class="axis" d="M35 145H304M45 155V17"/><path class="plot" d="M45 145L268 35"/><path class="guide" d="M268 35V145M45 35H268"/><text x="253" y="158">4 ms</text><text x="20" y="39">2 V</text><text x="285" y="137">t</text><text x="52" y="22">vC</text><circle class="node" cx="268" cy="35" r="4"/>'},
  opamp:{caption:"非反相负反馈示意",body:'<path class="plot" d="M120 32V128L205 80Z"/><text x="126" y="62">+</text><text x="126" y="106">−</text><path class="axis" d="M28 58H120M28 104H120M205 80H292M243 80V145H87V104"/><rect class="box" x="144" y="136" width="54" height="18" rx="3"/><text x="160" y="150">Rf</text><rect class="box" x="56" y="122" width="42" height="18" rx="3"/><path class="axis" d="M77 104v18m0 18v13m-10 0h20m-16 5h12"/><text x="25" y="51">Vin</text><text x="258" y="72">Vout</text><text x="58" y="136">Rg</text>'},
  diode:{caption:"二极管理想指数正向特性，示意非实测曲线",body:'<path class="axis" d="M28 140H303M54 155V19"/><path class="plot" d="M28 141L54 140C104 140 134 138 166 128S215 72 225 20"/><text x="291" y="133">V</text><text x="61" y="26">I</text><text x="120" y="157">正向偏置</text>'},
  pwm:{caption:"PWM 占空比决定理想降压变换的平均占比",body:'<path class="axis" d="M25 138H306M41 152V18"/><path class="plot" d="M41 138V36H98V138H212V36H269V138H300"/><path class="guide" d="M41 104H300"/><path class="accent" d="M41 113H98M46 109l-5 4 5 4M93 109l5 4-5 4"/><text x="55" y="106">ton</text><text x="209" y="153">T</text><text x="48" y="27">Vin</text><text x="230" y="98">平均</text><text x="290" y="130">t</text>'},
  logic:{caption:"双输入 AND 门的基本真值关系",body:'<path class="axis" d="M25 55H114M25 108H114M215 82H299"/><path class="plot" d="M114 34H165 A48 48 0 0 1 165 130H114Z"/><text x="25" y="48">A</text><text x="25" y="101">B</text><text x="263" y="74">Y</text><text x="139" y="88">AND</text><text x="103" y="153">Y=1 only if A=B=1</text>'},
  fsm:{caption:"两状态切换：每次有效输入脉冲改变状态",body:'<circle class="box" cx="82" cy="82" r="42"/><circle class="box" cx="250" cy="82" r="42"/><path class="plot" d="M112 52Q166 5 220 52"/><path class="accent" d="M220 112Q166 159 112 112"/><path class="plot" d="M209 49l11 3-4-10"/><path class="accent" d="M122 114l-10-2 2 10"/><text x="64" y="87">OFF</text><text x="237" y="87">ON</text><text x="146" y="25">press</text><text x="145" y="147">press</text>'},
  timing:{caption:"采样边沿前后的建立、保持窗口",body:'<path class="axis" d="M26 50H304M26 113H304"/><path class="plot" d="M35 80H155V30H245V80H300"/><rect x="126" y="92" width="65" height="40" fill="#dce8f9"/><path class="accent" d="M40 118H96L108 100H213L228 118H300"/><path class="guide" d="M155 17V151M126 90V143M191 90V143"/><text x="25" y="24">CLK</text><text x="25" y="102">D</text><text x="121" y="156">setup</text><text x="166" y="156">hold</text>'},
  pipeline:{caption:"四个流水级处理连续输入，颜色代表不同数据",body:'<g font-size="12"><text x="8" y="34">级 1</text><text x="8" y="63">级 2</text><text x="8" y="92">级 3</text><text x="8" y="121">级 4</text></g><g fill="#7fa9df"><rect x="53" y="19" width="33" height="23" rx="3"/><rect x="91" y="48" width="33" height="23" rx="3"/><rect x="129" y="77" width="33" height="23" rx="3"/><rect x="167" y="106" width="33" height="23" rx="3"/></g><g fill="#80c7ad"><rect x="91" y="19" width="33" height="23" rx="3"/><rect x="129" y="48" width="33" height="23" rx="3"/><rect x="167" y="77" width="33" height="23" rx="3"/><rect x="205" y="106" width="33" height="23" rx="3"/></g><g fill="#edc485"><rect x="129" y="19" width="33" height="23" rx="3"/><rect x="167" y="48" width="33" height="23" rx="3"/><rect x="205" y="77" width="33" height="23" rx="3"/><rect x="243" y="106" width="33" height="23" rx="3"/></g><path class="axis" d="M48 143H300"/><text x="60" y="159">1</text><text x="99" y="159">2</text><text x="137" y="159">3</text><text x="175" y="159">4</text><text x="213" y="159">5</text><text x="251" y="159">6</text><text x="290" y="159">cycle</text>'},
  ring:{caption:"环形数组的读、写索引和预留空槽",body:'<g class="box"><rect x="14" y="61" width="35" height="57" rx="5"/><rect x="52" y="61" width="35" height="57" rx="5"/><rect x="90" y="61" width="35" height="57" rx="5"/><rect x="128" y="61" width="35" height="57" rx="5"/><rect x="166" y="61" width="35" height="57" rx="5"/><rect x="204" y="61" width="35" height="57" rx="5"/><rect x="242" y="61" width="35" height="57" rx="5"/><rect x="280" y="61" width="35" height="57" rx="5"/></g><g fill="#90cbb6"><rect x="90" y="61" width="35" height="57" rx="5"/><rect x="128" y="61" width="35" height="57" rx="5"/><rect x="166" y="61" width="35" height="57" rx="5"/></g><g text-anchor="middle"><text x="31" y="94">0</text><text x="69" y="94">1</text><text x="107" y="94">2</text><text x="145" y="94">3</text><text x="183" y="94">4</text><text x="221" y="94">5</text><text x="259" y="94">6</text><text x="297" y="94">7</text><text x="107" y="45">read</text><text x="221" y="45">write</text></g><path class="accent" d="M107 48v10m-5-5 5 5 5-5M221 48v10m-5-5 5 5 5-5"/><path class="guide" d="M297 123Q164 169 31 123"/><text x="137" y="156">wrap</text>'}
};
function makeFigure(type) {
 const d=diagrams[type]; if(!d)return null;
 const fig=el("figure","figure");
 fig.innerHTML='<svg viewBox="0 0 330 176" role="img" aria-label="知识点示意图">'+d.body+'</svg>';
 fig.append(el("figcaption","",d.caption));return fig;
}
function makeCard(c){
 const a=wireLink(navLink(canonical.get(c.id),"card"),canonical.get(c.id));a.textContent="";a.dataset.topic=c.id;
 const p=topicPath(c),linked=scope!==all&&!scope.direct.has(c.id);
 a.append(el("span","label",(linked?"↗ 关联 · ":"")+p[1].title),el("h4","",c.title),el("span","en",c.english),el("p","",c.definition.slice(0,83)+(c.definition.length>83?"…":"")),el("span","open","阅读知识点 →"));
 return a;
}
function makeScopeCard(n){
 const a=wireLink(navLink(n,"scope-card"),n);a.textContent="";
 a.append(el("span","scope-card-name",n.title),el("small",n.direct.size?"":"planned",countLong(n)));
 return a;
}
function renderBrowse(){
 currentTopic=null;
 $("browse").hidden=false;$("reader").hidden=true;$("reader").replaceChildren();
 document.title=scope===all?"电子工程知识图谱 · Elettronica":scope.title+" · Elettronica";
 renderNav();
 const found=cards.filter(c=>scope.ids.has(c.id)&&topicMatches(c,search));
 const out=$("results"),panel=$("scope");out.replaceChildren();panel.replaceChildren();
 $("results-title").textContent=scope===all?"全部知识点":scope.title;
 $("results-count").textContent=found.length+" 个可读知识点"+(scope!==all?" · "+found.filter(c=>scope.direct.has(c.id)).length+" 篇正文":"");
 $("empty").hidden=found.length>0;
 $("empty").textContent=scope.ids.size===0?"此方向已列入学科规划，正文尚未建设。":scope===all&&search?"未找到匹配的已建知识点，或仅匹配待建方向。":"未找到匹配的知识点。可以试试更简短的中文或英文术语。";
 $("clear").hidden=!search;
 const branchChildren=scope===all?roots:scope.children.filter(n=>n.kind!=="topic");
 const choices=search?(scope===all?[...nodes.values()].filter(n=>nodeMatches(n,search)):branchChildren.filter(n=>nodeMatches(n,search))):branchChildren;
 if(choices.length){
  panel.hidden=false;panel.append(el("h3","",search?"匹配学科与章节":scope===all?"一级学科":scope.kind==="domain"?"二级方向":"章节"));
  const grid=el("div","scope-grid");grid.append(...choices.map(makeScopeCard));panel.append(grid);
 }else panel.hidden=true;
 // Group each lesson at most once in results, even if it has several alias entries.
 for(const root of roots){
  const list=found.filter(c=>topicPath(c)[0]===root);
  if(!list.length)continue;
  const block=el("section","subject-block"),h=el("div","group-header"),g=el("div","cards");
  h.append(el("h3","",root.title),el("small","",root.english));g.append(...list.map(makeCard));block.append(h,g);out.append(block);
 }
}
function makeSection(title,body,cls=""){
 const sec=el("section",cls);sec.append(el("h2","",title),el("p","",body));return sec;
}
function showLesson(id){
 const c=byId.get(id);if(!c){jump("#");return;}
 currentTopic=id;expandPath(canonical.get(id));renderNav();
 $("browse").hidden=true;
 const reader=$("reader");reader.hidden=false;reader.replaceChildren();
 const path=topicPath(c),root=path[0],crumb=el("div","reader-crumb");
 const back=el("button","","← 返回列表");back.type="button";back.onclick=()=>jump(lastBrowseHash||nodeHash(path[2]),{card:c.id,clear:false});
 crumb.append(back);
 for(const n of path.slice(0,-1)){crumb.append(wireLink(navLink(n,"crumb-link"),n),el("span","","/"));}
 crumb.append(el("span","",c.title));
 const shell=el("article","reader-shell"),header=el("div","reader-header"),body=el("div","reader-body");
 header.append(el("div","eyebrow blue",root.english.toUpperCase()),el("h1","",c.title),el("p","en",c.english));
 body.append(makeSection("定义与直觉",c.definition));
 const d=makeFigure(c.diagram);if(d)body.append(d);
 const formula=el("section","formula-block");formula.append(el("h2","","核心公式与条件"),el("div","formula",c.formula));
 body.append(formula,makeSection("算例与应用",c.example,"example"));
 if(window.ATLAS_DEMOS&&window.ATLAS_DEMOS[c.id])body.append(window.ATLAS_DEMOS[c.id]());
 body.append(makeSection("容易混淆的点",c.mistake,"mistake"));
 const aliases=entries.get(id).filter(e=>e.alias);
 if(aliases.length){
  const cross=el("section","related");cross.append(el("h2","","跨学科应用入口"),el("p","relation-note","以下是该基础概念的学科关联入口；专业章正文待建状态在目录标注，基础正文保持唯一。"));
  for(const e of aliases){const path=ancestors(e.parent),a=wireLink(navLink(e.parent),e.parent);a.textContent=path.map(n=>n.title).join(" / ");a.append(el("small","",countLong(e.parent)));cross.append(a);}
  body.append(cross);
 }
 const siblings=[...new Set([...path[1].ids])].filter(x=>x!==id).slice(0,6);
 if(siblings.length){
  const related=el("section","related");related.append(el("h2","","同领域继续阅读"));
  for(const other of siblings){const n=canonical.get(other),a=wireLink(navLink(n),n);a.append(el("small","",byId.get(other).english));related.append(a);}
  body.append(related);
 }
 shell.append(header,body);reader.append(crumb,shell);document.title=c.title+" · Elettronica";
 window.scrollTo(0,0);reader.focus({preventScroll:true});focusMain=false;
}
function route(){
 const hash=location.hash;
 if(hash.startsWith("#topic/")){showLesson(hash.slice(7));return;}
 const m=hash.match(/^#(domain|field|chapter)\/([a-z0-9-]+)$/);
 const n=m&&nodes.get(m[2]);scope=n&&n.kind===m[1]?n:all;
 expandPath(scope);lastBrowseHash=scope===all?"#":nodeHash(scope);renderBrowse();
 if(lastCard){const a=$("results").querySelector('[data-topic="'+lastCard+'"]');if(a){a.focus({preventScroll:true});a.scrollIntoView({block:"center"});focusMain=false;return;}}
 window.scrollTo(0,0);if(focusMain)$("content").focus({preventScroll:true});focusMain=false;
}
$("nav-toggle").addEventListener("click",()=>setMobileOpen($("nav-toggle").getAttribute("aria-expanded")!=="true"));
$("collapse-tree").addEventListener("click",()=>{expanded.clear();renderNav();$("collapse-tree").focus();});
$("query").addEventListener("input",()=>{search=$("query").value;$("tree-query").value=search;renderBrowse();});
$("tree-query").addEventListener("input",()=>{search=$("tree-query").value;$("query").value=search;lastCard=null;if(scope!==all||currentTopic){jump("#",{clear:false,close:false,focus:false});}else renderBrowse();});
$("clear").addEventListener("click",()=>{search="";$("query").value="";$("tree-query").value="";renderBrowse();$("query").focus();});
for(const cls of [".brand",".home-link"])document.querySelector(cls).addEventListener("click",ev=>{ev.preventDefault();jump("#");});
$("topic-count").textContent=String(cards.length);$("subject-count").textContent=String(roots.length);$("field-count").textContent=String(roots.reduce((n,r)=>n+r.children.length,0));
document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();$("content").focus({preventScroll:true});$("content").scrollIntoView({block:"start"});});
window.addEventListener("hashchange",route);
route();

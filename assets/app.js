"use strict";

const pilotContent=window.ATLAS_PILOT||{lessons:[]};
const devMode=/(?:^|[?&])mode=dev(?:&|$)/.test(location.search||"");
const legacyContent=window.ATLAS_LEGACY_CONTENT||{chapters:[],diagrams:{}};
const chapterContent = [pilotContent,...(window.ATLAS_FOCUS?.chapters||[])];
const chapterContentById = new Map(chapterContent.map(c=>[c.chapterId,c]));
for(const chapter of legacyContent.chapters){
 const old=chapterContentById.get(chapter.chapterId);
 chapterContentById.set(chapter.chapterId,old?{...old,lessons:[...old.lessons,...chapter.lessons]}:chapter);
}
const authoredLessons = [...chapterContentById.values()].flatMap(c=>c.lessons);
const pilotById=new Map(authoredLessons.map(c=>[c.id,c]));
const originalIds=new Set(window.PUBLIC_LESSONS.map(x=>x.id));
if(legacyContent.chapters.length&&legacyContent.chapters.flatMap(x=>x.lessons).some(x=>!originalIds.has(x.id)))throw Error("Invalid legacy canonical ID");
const cards = [...window.PUBLIC_LESSONS.filter(c=>!pilotById.has(c.id)),...authoredLessons];
if(new Set(cards.map(x=>x.id)).size!==cards.length)throw Error("Duplicate authored canonical ID");
const byId = new Map(cards.map(x => [x.id,x]));
const $ = id=>document.getElementById(id);
const el=(tag,cls="",content="")=>{
 const e=document.createElement(tag);if(cls)e.className=cls;if(content)e.textContent=content;return e;
};
const nodes=new Map(),canonical=new Map(),entries=new Map(),planned=new Map(),typed=new Map();
const expanded=new Set(),subtopicByKey=new Map();
const seq=i=>String(i+1).padStart(2,"0");
const labelOf=n=>n.number?n.number+" "+n.title:n.title;
function register(n,raw){nodes.set(n.id,n);typed.set(raw.nodeKey,n);return n;}
function summarize(n){
 n.ids=new Set(n.children.flatMap(x=>x.kind==="topic"?[x.id]:x.kind==="planned"?[]:[...x.ids]));
 n.direct=new Set(n.children.flatMap(x=>x.kind==="topic"&&!x.alias?[x.id]:x.kind==="topic"||x.kind==="planned"?[]:[...x.direct]));
 n.plans=new Set(n.children.flatMap(x=>x.kind==="planned"?[x.id]:x.kind==="topic"?[]:[...x.plans]));
 return n;
}
const roots=window.ATLAS_FULL.domains.map(raw=>{
 const root=register({id:raw.id,title:raw.title,english:raw.english,kind:"domain",children:[]},raw);
 root.children=raw.subjects.map(fieldRaw=>{
  const field=register({id:fieldRaw.id,title:fieldRaw.title,kind:"field",parent:root,children:[]},fieldRaw);
  field.children=fieldRaw.chapters.map((chapterRaw,ci)=>{
   const ch=register({id:chapterRaw.id,title:chapterRaw.title,number:seq(ci),kind:"chapter",parent:field,children:[],prerequisites:chapterRaw.prereqKey||[],related:chapterRaw.relatedKey||[]},chapterRaw);
   ch.children=chapterRaw.topics.map((topic,ti)=>{
    const number=ch.number+"."+seq(ti),id=topic.id,c=byId.get(topic.existingId||id);
    if(topic.status==="existing"||pilotById.has(id)){
     if(!c||canonical.has(c.id))throw Error("Invalid canonical "+id);
     const entry={id:c.id,title:c.title,number,kind:"topic",parent:ch,alias:false,c,refs:topic.refsKey||[]};
     if(pilotById.has(c.id))entry.subtopics=(c.sections||[]).map((part,i)=>{const number=part.number||entry.number+"."+seq(i),key=entry.id+":"+number,item={id:key,number,title:part.title,kind:"subtopic",parent:entry};subtopicByKey.set(key,item);return item;});
     canonical.set(c.id,entry);if(!entries.has(c.id))entries.set(c.id,[]);entries.get(c.id).push(entry);typed.set(topic.nodeKey,entry);return entry;
    }
    const entry={id,title:topic.title,number,kind:"planned",type:topic.kind,parent:ch,refs:topic.refsKey||[]};
    if(planned.has(id)||byId.has(id))throw Error("Invalid planned "+id);
    planned.set(id,entry);typed.set(topic.nodeKey,entry);return entry;
   });
   for(const alias of chapterRaw.aliases||[]){
    const id=alias.existingId,c=byId.get(id);if(!c)throw Error("Missing alias "+id);
    const entry={id,title:c.title,kind:"topic",parent:ch,alias:true,c};
    if(!entries.has(id))entries.set(id,[]);entries.get(id).push(entry);ch.children.push(entry);
   }
   return summarize(ch);
  });
  return summarize(field);
 });
 return summarize(root);
});
if(canonical.size!==cards.length)throw Error("Canonical lesson coverage mismatch");
const all=summarize({id:"all",title:"全部知识点",english:"All topics",kind:"all",children:roots});
const topicNode=id=>canonical.get(id)||planned.get(id);
// Navigation only: keep programming examples outside the taxonomy and counts.
// The source has no example IDs. A chapter + exact title survives reordering.
const codeGroups=new Map();
for(const [id,content] of chapterContentById){
 const chapter=nodes.get(id),examples=content.codingExamples;
 if(!chapter?.direct.size||!Array.isArray(examples)||!examples.length)continue;
 const group={kind:"code-group",id:"code:"+id,title:"编程示例",parent:chapter};
 group.children=examples.map(demo=>({
  kind:"code",parent:group,id:group.id+":"+encodeURIComponent(demo.title),title:demo.title,demo
 }));
 if(new Set(group.children.map(x=>x.id)).size!==examples.length)throw Error("Duplicate code title in "+id);
 codeGroups.set(group.id,group);
}
const treeTopic=id=>topicNode(id)||codeGroups.get(id);
const codeHash=group=>"#chapter/"+group.parent.id+"/code";
let pendingTreeFocus=null,currentSubtopic=null,pendingTreeReveal=null;
const visible=n=>devMode||n.kind==="subtopic"||n.kind==="topic"||(n.kind!=="planned"&&n.ids?.size>0);
function visibleChildren(n){
 if(n.kind==="code-group")return n.children;
 const children=(n.subtopics||n.children||[]).filter(visible);
 const group=n.kind==="chapter"&&codeGroups.get("code:"+n.id);
 if(group)children.push(group);
 return children;
}
const branchKeys=()=>[...nodes.keys(),...pilotById.keys()].filter(id=>nodes.has(id)?visible(nodes.get(id)):canonical.get(id)?.subtopics?.length).concat([...codeGroups.keys()]);
let scope=all,lastBrowseHash="",lastCard=null,currentTopic=null,search="",focusMain=false,sidebarCollapsed=false,currentChapter=null;
const ancestors = n=>{let a=[];while(n){a.unshift(n);n=n.parent;}return a};
const topicPath = c=>ancestors(canonical.get(c.id));
const nodeHash = n=>n.kind==="all"?"#overview":(n.kind==="topic"||n.kind==="planned")?"#topic/"+n.id:"#"+n.kind+"/"+n.id;
const extraCount=n=>n.ids.size-n.direct.size;
const countText=n=>n.direct.size+"/"+(n.direct.size+n.plans.size)+(extraCount(n)?"+"+extraCount(n):"");
const countLong=n=>"正文 "+n.direct.size+"/"+(n.direct.size+n.plans.size)+" 篇 · 待建 "+n.plans.size+(extraCount(n)?" · 关联 "+extraCount(n):"");
const normalize = s => String(s).normalize("NFKC").toLowerCase().trim();
const searchTerms = q=>normalize(q).split(/\s+/).filter(Boolean);
const searchMatch=(parts,q)=>searchTerms(q).every(t=>normalize(parts.join(" ")).includes(t));
const topicMatches=(c,q)=>searchMatch([c.title,c.english,c.definition,c.formula,c.example,c.mistake,...(c.sections||[]).flatMap(x=>[x.title,x.body]),...(c.examples||[]).flatMap(x=>[x.prompt,x.solution]),...entries.get(c.id).flatMap(e=>ancestors(e).map(n=>n.title))],q);
const nodeMatches=(n,q)=>searchMatch(ancestors(n).map(x=>x.title),q);
function expandPath(n){for(const x of ancestors(n)){if(x.kind!=="topic"&&x.kind!=="planned"&&x.kind!=="all")expanded.add(x.id);}}
const sectionHash=n=>"#chapter/"+n.parent.id+"/section/"+n.id;
const subtopicHash=n=>sectionHash(n.parent)+"/subtopic/"+n.number;
const targetFor=(n,cls)=>n.kind==="code"?codeHash(n.parent)+"/"+encodeURIComponent(n.title):
 n.kind==="subtopic"?subtopicHash(n):!n.alias&&(n.kind==="topic"||n.kind==="planned")&&(cls.includes("tree-topic")||cls.includes("chapter-section"))?sectionHash(n):nodeHash(n);
function navLink(n,cls=""){const a=el("a",cls,labelOf(n));a.href=targetFor(n,cls);a.dataset.nav=n.id;return a;}
function setMobileOpen(open){
 $("sidebar").classList.toggle("mobile-open",open);$("nav-toggle").setAttribute("aria-expanded",String(open));$("nav-toggle").setAttribute("aria-label",open?"关闭目录":"打开目录");$("nav-toggle").title=open?"关闭目录":"打开目录";
 if(open)revealReaderRow();
}
function setSidebarCollapsed(closed){
 sidebarCollapsed=closed;
 $("layout").classList.toggle("sidebar-collapsed",closed);
 $("show-sidebar").setAttribute("aria-expanded",String(!closed));
 $("hide-sidebar").setAttribute("aria-expanded",String(!closed));
 if(closed)$("show-sidebar").focus();else {$("hide-sidebar").focus();revealReaderRow();}
}
function updateTreeTools(){
 const keys=branchKeys(),allOpen=keys.length>0&&keys.every(id=>expanded.has(id));
 const allClosed=!keys.some(id=>expanded.has(id));
 for(const [id,boundary] of [["expand-tree",allOpen],["collapse-tree",allClosed]]){
  const button=$(id);button.setAttribute("aria-disabled",String(boundary));
 }
}
function treeChevron(open){
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+(open?'m5 7.5 5 5 5-5':'m7.5 5 5 5-5 5')+'"/></svg>';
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
function wireLink(a,n){a.addEventListener("click",ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;ev.preventDefault();jump(targetFor(n,a.className),{card:n.kind==="topic"?n.id:null,clear:n.kind!=="topic"&&n.kind!=="planned"&&n.kind!=="subtopic"&&n.kind!=="code"});});return a;}
function setBranchOpen(n,toggle,next){
 const children=$(toggle.getAttribute("aria-controls"));
 if(next)expanded.add(n.id);else expanded.delete(n.id);
 children.hidden=!next;
 if(next)renderChildren(n,children,Number(toggle.closest(".branch").dataset.depth));else children.replaceChildren();
 toggle.querySelector(".tree-chevron").innerHTML=treeChevron(next);
 toggle.setAttribute("aria-expanded",String(next));toggle.setAttribute("aria-label",(next?"收起":"展开")+labelOf(n));
 updateTreeTools();
}
function makeBranch(n,depth=0){
 const box=el("div","branch branch-"+n.kind),row=el("div","tree-row");
 box.dataset.depth=String(depth);row.style.setProperty("--depth",String(depth));
 const children=el("div","tree-children");children.id="children-"+n.id;
 const open=expanded.has(n.id),toggle=el("button","tree-toggle tree-branch-button");toggle.type="button";toggle.dataset.nav=n.id;
 const icon=el("span","tree-chevron");icon.innerHTML=treeChevron(open);
 const title=el("span","tree-branch-label",labelOf(n));
 toggle.append(icon,title);
 if(n.kind==="code-group"){
  const badge=el("span","tree-code-icon","</>");badge.setAttribute("aria-hidden","true");toggle.append(badge);
 }
 else if(n.kind==="topic"){if(devMode){const count=el("span","tree-count subtopic-count",String(n.subtopics.length));count.title="本节子主题 "+n.subtopics.length;toggle.append(count);}}
 else if(devMode){const count=el("span","tree-count"+(n.direct.size?"":" planned"),countText(n));count.title=countLong(n);toggle.append(count);if(n.kind==="chapter"&&n.direct.size>0&&!n.plans.size){toggle.append(el("small","tree-complete","已完成"));}}
 toggle.setAttribute("aria-label",(open?"收起":"展开")+labelOf(n));toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-controls",children.id);
 const activePath=ancestors(currentSubtopic|| (currentTopic?treeTopic(currentTopic):scope));
 if((!currentTopic&&scope.id===n.id)||(currentTopic===n.id&&!currentSubtopic))toggle.setAttribute("aria-current","page");else if(activePath.includes(n))toggle.classList.toggle("active-ancestor",true);
 children.hidden=!open;
 toggle.addEventListener("click",()=>{
  const next=!expanded.has(n.id);
  setBranchOpen(n,toggle,next);
  if(!next)reading?.fold(n.id);
  // Expanding opens the matching chapter/subject; closing only affects the tree.
  if(next){pendingTreeFocus=n.id;jump(n.kind==="code-group"?codeHash(n):n.kind==="topic"?sectionHash(n):nodeHash(n),{close:false,focus:false});}
 });
 row.append(toggle);box.append(row,children);
 if(open)renderChildren(n,children,depth);
 return box;
}
function renderChildren(n,children,depth){
 children.replaceChildren();
 for(const child of visibleChildren(n)){
  if(child.kind==="subtopic"||child.kind==="code"){
   const cls=child.kind==="code"?"tree-subtopic tree-code-example":"tree-subtopic";
   const a=wireLink(navLink(child,cls),child);a.style.setProperty("--depth",String(depth+1));
   if(currentSubtopic===child)a.setAttribute("aria-current","location");
   children.append(a);continue;
  }
  if(child.subtopics?.length){children.append(makeBranch(child,depth+1));continue;}
  if(child.kind!=="topic"&&child.kind!=="planned"){children.append(makeBranch(child,depth+1));continue;}
  const leaf=wireLink(navLink(child,child.kind==="planned"?"tree-topic tree-planned-topic":"tree-topic"),child);
  leaf.style.setProperty("--depth",String(depth+1));
  if(child.alias){leaf.append(el("small","alias-mark"," ↗"));leaf.setAttribute("aria-label",child.title+"（关联入口）");}
  if(child.kind==="planned"){leaf.append(el("small","plan-dot","待建"));leaf.setAttribute("aria-label",labelOf(child)+"（待建）");}
  if(currentTopic===child.id){if(!child.alias)leaf.setAttribute("aria-current","page");else leaf.classList.toggle("related-current",true);}
  children.append(leaf);
 }
 if(devMode&&!visibleChildren(n).length)children.append(el("div","tree-planned","知识点待建设"));
}
// Routes reveal their canonical selection after rebuilding the tree. Scroll
// only the tree container; defer while a mobile drawer/desktop rail is hidden.
function revealSelectedTreeRow(){
 if(!pendingTreeReveal)return;
 const scroller=$("tree-scroll");
 if(!scroller.clientHeight||!scroller.getClientRects().length)return;
 const row=[...$("categories").querySelectorAll('[aria-current="page"],[aria-current="location"]')].find(x=>x.dataset.nav===pendingTreeReveal);
 if(!row){pendingTreeReveal=null;return;}
 const view=scroller.getBoundingClientRect(),item=row.getBoundingClientRect();
 if(item.top<view.top||item.bottom>view.bottom)scroller.scrollTop+=(item.top+item.height/2)-(view.top+scroller.clientHeight/2);
 pendingTreeReveal=null;
}
function renderNav(){
 const nav=$("categories"),scroller=$("tree-scroll"),old=scroller.scrollTop;
 const a=wireLink(navLink(all,"all-link"),all);if(devMode)a.append(el("span","tree-count",cards.length+"/"+(cards.length+planned.size)));
 if(!currentTopic&&scope.id==="all")a.setAttribute("aria-current","page");
 nav.replaceChildren(a,...roots.filter(visible).map(x=>makeBranch(x)));scroller.scrollTop=old;updateTreeTools();revealSelectedTreeRow();
 if(pendingTreeFocus){const button=nav.querySelector('[data-nav="'+pendingTreeFocus+'"]');pendingTreeFocus=null;if(button)button.focus({preventScroll:true});}
}
const diagrams = {
  ...(window.ATLAS_FOCUS?.diagrams||{}),
  ...(legacyContent.diagrams||{}),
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
 a.append(el("span","label",(linked?"↗ 关联 · ":"")+p[1].title),el("h4","",c.title),...(pilotById.has(c.id)?[]:[el("span","en",c.english)]),pilotById.has(c.id)?mathText("p","",excerpt(c)):el("p","",excerpt(c)),el("span","open","阅读知识点 →"));
 return a;
}
function makeScopeCard(n){
 const a=wireLink(navLink(n,"scope-card"),n);a.textContent="";
 a.append(el("span","scope-card-name",labelOf(n)));if(devMode)a.append(el("small",n.direct.size?"":"planned",countLong(n)));
 return a;
}
// The landing portal presents the real catalogue domains, not synthetic teaching records.
const portalDomainVisuals={
 math:{pos:[320,46],short:"数学",symbol:"∑",color:"#8dbdff"},
 physics:{pos:[500,94],short:"物理",symbol:"ψ",color:"#a6d6ee"},
 electronics:{pos:[550,225],short:"电子",symbol:"Ω",color:"#6ed6c4"},
 signal:{pos:[455,350],short:"信号",symbol:"∿",color:"#87dbe8"},
 computing:{pos:[185,350],short:"计算机",symbol:"⌘",color:"#9eb9ff"},
 control:{pos:[90,225],short:"控制",symbol:"↺",color:"#8accc4"},
 "data-ai":{pos:[140,94],short:"AI",symbol:"⊕",color:"#b7b3ff"}
};
const svgNS="http://www.w3.org/2000/svg";
function portalSvg(tag,attrs={},label=""){const node=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(label)node.textContent=label;return node;}
function showPortal(){
 scope=all;currentTopic=null;currentChapter=null;currentSubtopic=null;pendingTreeReveal=null;lastBrowseHash="#overview";
 $("portal").hidden=false;$("layout").classList.add("portal-active");$("browse").hidden=true;$("reader").hidden=true;$("reader").replaceChildren();
 $("portal-query").value="";document.querySelector(".brand").setAttribute("aria-current","page");document.querySelector(".home-link").setAttribute("aria-current","false");
 document.title="电子工程知识图谱 · Elettronica";setMobileOpen(false);setHeroPlaying(false);window.scrollTo(0,0);if(focusMain)$("content").focus({preventScroll:true});focusMain=false;
}
function initPortal(){
 $("portal-topic-count").textContent=String(cards.length);
 $("portal-complete-count").textContent=String([...nodes.values()].filter(n=>n.kind==="chapter"&&n.direct.size>0&&n.plans.size===0).length);
 $("portal-domain-count").textContent=String(roots.length);
 const graph=$("portal-nodes"),edges=$("portal-edges"),domains=$("portal-domains");
 const activate=(id,on)=>{for(const t of $("portal").querySelectorAll('[data-portal-domain="'+id+'"]'))t.classList.toggle("portal-domain-active",on);};
 roots.forEach((root,i)=>{
  const visual=portalDomainVisuals[root.id], [x,y]=visual.pos, {symbol,short,color}=visual;
  const path="M320 205 Q"+((320+x)/2+(y-205)*.13)+" "+((205+y)/2+(320-x)*.13)+" "+x+" "+y;
  const edge=portalSvg("g",{"data-portal-domain":root.id,style:"--node-color:"+color+";--pulse-delay:"+(-i*.47)+"s"});
  edge.append(portalSvg("path",{d:path,class:"portal-edge"}),portalSvg("path",{d:path,pathLength:100,class:"portal-pulse"}));edges.append(edge);
  const a=portalSvg("a",{href:nodeHash(root),tabindex:0,"aria-label":"进入"+root.title,"data-portal-domain":root.id,class:"portal-node",style:"--node-color:"+color});
  a.append(portalSvg("circle",{cx:x,cy:y,r:32,class:"portal-node-halo"}),portalSvg("circle",{cx:x,cy:y,r:23,class:"portal-node-core"}),portalSvg("text",{x,y:y+7,"text-anchor":"middle",class:"portal-node-symbol"},symbol));
  const labelY=y<70?y+55:y>320?y+48:y+52;
  a.append(portalSvg("text",{x,y:labelY,"text-anchor":"middle",class:"portal-graph-label"},root.title),portalSvg("text",{x,y:labelY,"text-anchor":"middle",class:"portal-graph-short"},short));graph.append(a);
  const card=el("a","portal-domain-card");card.href=nodeHash(root);card.dataset.portalDomain=root.id;card.style.setProperty("--node-color",color);
  const code=el("span","portal-card-symbol",symbol);code.setAttribute("aria-hidden","true");
  const title=el("div","portal-card-title");title.append(el("h3","",root.title),el("small","",root.english));
  const count=el("span","portal-domain-count",root.direct.size?root.direct.size+" 篇正文":root.ids.size?root.ids.size+" 个关联入口":"暂无正式讲义");
  const arrow=el("span","portal-domain-arrow","↗");arrow.setAttribute("aria-hidden","true");card.append(code,title,count,arrow);domains.append(card);
  for(const entry of [a,card]){entry.addEventListener("pointerenter",()=>activate(root.id,true));entry.addEventListener("pointerleave",()=>activate(root.id,false));entry.addEventListener("focus",()=>activate(root.id,true));entry.addEventListener("blur",()=>activate(root.id,false));entry.addEventListener("click",event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();jump(nodeHash(root));});}
 });
 $("portal-search").addEventListener("submit",event=>{event.preventDefault();search=$("portal-query").value;$("query").value=search;$("tree-query").value=search;jump("#overview",{clear:false});});
 for(const a of $("portal").querySelectorAll('a[href="#overview"],a[href="#learning-start"]'))a.addEventListener("click",event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();jump(a.getAttribute("href"));});
 const motion=$("portal-motion"),reduced=window.matchMedia("(prefers-reduced-motion: reduce)");let paused=false;
 const update=()=>{const stopped=paused||reduced.matches;$("portal").classList.toggle("portal-motion-paused",stopped);motion.disabled=reduced.matches;motion.setAttribute("aria-pressed",String(stopped));motion.textContent=reduced.matches?"动效已简化":stopped?"播放动效":"暂停动效";motion.title=motion.textContent;};
 motion.addEventListener("click",()=>{paused=!paused;update();});reduced.addEventListener?.("change",update);update();
}
function renderBrowse(){
 currentTopic=null;currentChapter=null;currentSubtopic=null;
 $("browse").hidden=false;$("reader").hidden=true;$("reader").replaceChildren();
 const isHome=scope===all&&location.hash==="#learning-start";
 $("home-hero").hidden=!isHome;
 const brand=document.querySelector(".brand"),overview=document.querySelector(".home-link");
 brand.setAttribute("aria-current","false");
 overview.setAttribute("aria-current",isHome?"false":"page");
 document.title=isHome?"交互学习示例 · Elettronica":scope.title+" · Elettronica";
 renderNav();
 const found=cards.filter(c=>scope.ids.has(c.id)&&topicMatches(c,search));
 const planFound=devMode?[...scope.plans].map(id=>planned.get(id)).filter(t=>searchMatch(ancestors(t).map(n=>n.title),search)):[];
 const out=$("results"),panel=$("scope");out.replaceChildren();panel.replaceChildren();
 $("results-title").textContent=scope===all?(devMode?"已建知识点":"全部知识点"):labelOf(scope);
 $("results-count").textContent=devMode?found.length+" 个可读知识点 · "+planFound.length+" 个待建":found.length+" 个知识点";
 $("empty").hidden=found.length>0||planFound.length>0;
 $("empty").textContent=devMode?(scope.ids.size===0&&scope.plans.size===0?"此方向已列入学科规划，正文尚未建设。":scope===all&&search?"未找到匹配的已建知识点，或仅匹配待建方向。":"未找到匹配的知识点。可以试试更简短的中文或英文术语。"):scope.kind==="domain"&&!scope.ids.size&&!search?"此学科暂无正式讲义。可以返回知识总览探索其他已发布内容。":"未找到匹配的知识点。可以试试更简短的中文或英文术语。";
 $("clear").hidden=!search;
 const branchChildren=(scope===all?roots:scope.children.filter(n=>n.kind!=="topic"&&n.kind!=="planned")).filter(visible);
 const choices=search?(scope===all?[...nodes.values()].filter(n=>visible(n)&&nodeMatches(n,search)):branchChildren.filter(n=>nodeMatches(n,search))):branchChildren;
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
 const pp=$("planned-results");pp.replaceChildren();pp.hidden=!planFound.length;
 if(planFound.length){
  pp.append(el("h3","","待建知识点 · "+planFound.length),el("p","plan-note","以下是正式目录中的计划知识点，当前尚无讲义正文。"));
  if(scope.kind==="chapter"||search){
   let limit=100;const grid=el("div","plan-grid"),more=el("button","plan-more","显示更多待建知识点");more.type="button";
   const fill=()=>{grid.replaceChildren();for(const t of planFound.slice(0,limit)){const a=wireLink(navLink(t,"plan-card"),t);a.append(el("small","planned","待建"));grid.append(a);}more.hidden=limit>=planFound.length;};
   more.onclick=()=>{limit+=100;fill();};fill();pp.append(grid,more);
  }else pp.append(el("p","plan-note","展开左侧学科树，或进入上面的章节，即可浏览完整清单及编号。"));
 }

}
// MathML only: local KaTeX is the parser/serializer, native browser renders the math.
function equation(tex,display=false,fallback=null){
 const math=el("span",display?"math-display":"math-inline");
 try{
  if(!window.katex?.renderToString)throw Error("local renderer unavailable");
  math.innerHTML=window.katex.renderToString(tex,{output:"mathml",displayMode:display,trust:false,strict:"error",throwOnError:true,maxExpand:100,maxSize:20}).replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/g,"");
 }catch(error){
  math.classList.toggle("math-fallback",true);
  // Plain text only; show the source locally so a reader can still inspect the formula.
  math.textContent=(fallback||tex)+"［公式排版暂不可用］";
  if(!window.ATLAS_MATH_DIAGNOSTICS)window.ATLAS_MATH_DIAGNOSTICS=[];
  window.ATLAS_MATH_DIAGNOSTICS.push({message:String(error.message||error),source:tex});
  console.warn("Local math rendering failed",String(error.message||error));
 }
 return math;
}
window.ATLAS_EQUATION=equation;
function appendText(node,text){
 let last=0;
 for(const m of text.matchAll(/\*\*([^*\n]+)\*\*/g)){
  if(m.index>last)node.append(el("span","",text.slice(last,m.index)));
  node.append(el("strong","term-highlight",m[1]));last=m.index+m[0].length;
 }
 if(last<text.length)node.append(el("span","",text.slice(last)));
}
function mathText(tag,cls,text){
 const node=el(tag,cls);let last=0;
 const source=String(text||"");
 for(const m of source.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)){
  if(m.index>last)appendText(node,source.slice(last,m.index));
  const display=m[2]!==undefined,tex=display?m[2]:m[1];
  node.append(equation(tex,display));last=m.index+m[0].length;
 }
 if(last<source.length)appendText(node,source.slice(last));
 return node;
}
function excerpt(c){
 if(!pilotById.has(c.id))return c.definition.slice(0,83)+(c.definition.length>83?"…":"");
 // Avoid cutting through an inline mathematical expression.
 const text=c.definition,limit=110;let end=Math.min(text.length,limit);
 const match=[...text.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)].find(m=>m.index<end&&m.index+m[0].length>end);
 if(match)end=match.index;
 const bold=[...text.matchAll(/\*\*([^*\n]+)\*\*/g)].find(m=>m.index<end&&m.index+m[0].length>end);if(bold)end=bold.index;
 return text.slice(0,end)+(end<text.length?"…":"");
}
function makeSection(title,body,cls=""){
 const sec=el("section",cls);sec.append(el("h2","",title),el("p","",body));return sec;
}
function appendLessonCore(body,c,inline=false){
 const isPilot=pilotById.has(c.id);
 if(isPilot)body.append(mathText("p","subsection-definition",c.definition));
 else if(inline)body.append(el("p","subsection-definition",c.definition));else body.append(makeSection("定义与直觉",c.definition));
 const d=makeFigure(c.diagram);if(d)body.append(d);
 const formula=el("section","formula-block");formula.append(el(inline?"h3":"h2","","核心公式与条件"),isPilot?mathText("div","formula math-formula",c.formula):el("div","formula",c.formula));body.append(formula);
 if(isPilot){for(const [i,s] of (c.sections||[]).entries()){const sec=el("section","pilot-explanation"),number=s.number||(c.number?c.number+"."+String(i+1).padStart(2,"0"):"");if(number){sec.id="subtopic-"+c.id+"-"+number.replaceAll(".","-");sec.dataset.subtopic=c.id+":"+number;sec.setAttribute("tabindex","-1");}const h=el("h3","pilot-subtopic-title");if(number)h.append(el("span","subtopic-number",number));h.append(el("span","",s.title));sec.append(h,mathText("p","",s.body));body.append(sec);}}
 if(pilotById.has(c.id)){const examples=el("section","example pilot-examples");examples.append(el("h3","","算例与应用"));for(const row of c.examples||[]){examples.append(mathText("p","example-prompt",row.prompt));const answer=el("details","chapter-example");answer.append(el("summary","","展开题解"),mathText("p","",row.solution));examples.append(answer);}body.append(examples);}
 else if(inline){const ex=el("details","example chapter-example");ex.append(el("summary","","算例与应用 · 展开讲解"),el("p","",c.example));body.append(ex);}
 else body.append(makeSection("算例与应用",c.example,"example"));
 if(window.ATLAS_DEMOS&&window.ATLAS_DEMOS[c.id])body.append(window.ATLAS_DEMOS[c.id]());
 if(!inline&&window.ATLAS_PILOT_DEMOS?.[c.id])body.append(window.ATLAS_PILOT_DEMOS[c.id]());
 if(inline||isPilot){const caution=el("section","mistake chapter-mistake");caution.append(el("h3","","容易混淆的点"),isPilot?mathText("p","",c.mistake):el("p","",c.mistake));body.append(caution);}
 else body.append(makeSection("容易混淆的点",c.mistake,"mistake"));
}
function showLesson(id){
 currentChapter=null;currentSubtopic=null;const c=byId.get(id);if(!c){jump("#");return;}
 currentTopic=id;document.querySelector(".brand").setAttribute("aria-current","false");document.querySelector(".home-link").setAttribute("aria-current","page");expandPath(canonical.get(id));pendingTreeReveal=id;renderNav();
 $("browse").hidden=true;
 const reader=$("reader");reader.hidden=false;reader.replaceChildren();
 const path=topicPath(c),root=path[0],crumb=el("div","reader-crumb");
 const back=el("button","","← 返回列表");back.type="button";back.onclick=()=>jump(lastBrowseHash||nodeHash(path[2]),{card:c.id,clear:false});
 crumb.append(back);
 for(const n of path.slice(0,-1)){crumb.append(wireLink(navLink(n,"crumb-link"),n),el("span","","/"));}
 crumb.append(el("span","",labelOf(path[path.length-1])));
 const shell=el("article","reader-shell"),header=el("div","reader-header"),body=el("div","reader-body");
 header.append(el("div","eyebrow blue",root.english.toUpperCase()+" · "+path.at(-1).number),el("h1","",c.title));if(!pilotById.has(id))header.append(el("p","en",c.english));
 appendLessonCore(body,c);
 const aliases=entries.get(id).filter(e=>e.alias);
 if(aliases.length){
  const cross=el("section","related");cross.append(el("h2","","跨学科应用入口"),el("p","relation-note",devMode?"以下是该基础概念的学科关联入口；专业章正文待建状态在目录标注，基础正文保持唯一。":"以下是该基础概念的跨学科关联入口。"));
  for(const e of aliases){const path=ancestors(e.parent),a=wireLink(navLink(e.parent),e.parent);a.textContent=path.map(labelOf).join(" / ");if(devMode)a.append(el("small","",countLong(e.parent)));cross.append(a);}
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
function focusChapterSection(section,keepTreeFocus=false,part=null){
 const reader=$("reader"),old=reader.querySelector(".subsection-current"),oldPart=reader.querySelector(".subtopic-current");if(old)old.classList.toggle("subsection-current",false);if(oldPart)oldPart.classList.toggle("subtopic-current",false);
 reader.querySelector(".code-current")?.classList.remove("code-current");
 if(section?.kind==="code-group"){
  const target=$((part||section).id);
  target.classList.add("code-current");
  if(!keepTreeFocus)target.focus({preventScroll:true});
  target.scrollIntoView({block:"start"});
 }
 else if(section){const selected=reader.querySelector('[data-topic="'+section.id+'"]');if(selected){selected.classList.toggle("subsection-current",true);const target=part?reader.querySelector('[data-subtopic="'+part.id+'"]')||selected:selected;if(part)target.classList.toggle("subtopic-current",true);if(!keepTreeFocus)target.focus({preventScroll:true});target.scrollIntoView({block:"start"});}}
 else{window.scrollTo(0,0);if(!keepTreeFocus)reader.focus({preventScroll:true});}
 focusMain=false;
}
function appendChapterCodeExamples(body,group){
 if(!group)return;
 function anchor(element,node){
  element.id=node.id;element.tabIndex=-1;element.style.scrollMarginTop="88px";element.style.outlineOffset="4px";
  return element;
 }
 const section=anchor(el("section","chapter-code-examples"),group);section.append(el("h2","","章末编程示例"));
 for(const item of group.children){
  const demo=item.demo;
  const article=anchor(el("article","chapter-code-example"),item);article.append(el("h3","",demo.title));
  if(demo.intro)article.append(el("p","",demo.intro));
  const pre=el("pre","chapter-code-source"),code=el("code","",demo.code);pre.tabIndex=0;pre.setAttribute("aria-label",demo.title+" · "+demo.language);pre.append(code);article.append(pre);
  if(Array.isArray(demo.explanation)){const list=el("ol","chapter-code-explanation");for(const item of demo.explanation)list.append(el("li","",item));article.append(list);}
  else if(demo.explanation)article.append(el("p","chapter-code-explanation",demo.explanation));
  if(demo.output){const output=el("pre","chapter-code-output",demo.output);output.tabIndex=0;output.setAttribute("aria-label","示例输出");article.append(el("h4","","示例输出"),output);}
  section.append(article);
 }
 body.append(section);
}
function showChapter(ch,section=null,part=null){
 const keepTreeFocus=!!pendingTreeFocus;
 currentChapter=ch.id;currentTopic=section?.id||null;currentSubtopic=part;
 document.querySelector(".brand").setAttribute("aria-current","false");document.querySelector(".home-link").setAttribute("aria-current","page");
 expandPath(section||ch);if(part)expanded.add(section.id);pendingTreeReveal=(part||section||ch).id;renderNav();$("browse").hidden=true;
 const reader=$("reader");reader.hidden=false;reader.replaceChildren();
 const path=ancestors(ch),crumb=el("div","reader-crumb");
 const back=el("button","","← 返回二级方向");back.type="button";back.onclick=()=>jump(nodeHash(ch.parent));crumb.append(back);
 for(const n of path.slice(0,-1)){crumb.append(wireLink(navLink(n,"crumb-link"),n),el("span","","/"));}crumb.append(el("span","",labelOf(ch)));
 const shell=el("article","reader-shell"),header=el("div","reader-header"),body=el("div","reader-body");
 header.append(el("div","eyebrow blue",path[0].english.toUpperCase()+" · 第"+ch.number+"章"),el("h1","",ch.title));if(devMode)header.append(el("p","plan-note",countLong(ch)+(ch.direct.size&&!ch.plans.size?" · 已完成":"")));

 const authoredChapter=chapterContentById.get(ch.id);
 if(authoredChapter?.intro)body.append(mathText("p","pilot-intro",authoredChapter.intro));
 let labMounted=false;
 for(const t of ch.children.filter(n=>!n.alias&&visible(n))){
  const sub=el("section",t.kind==="planned"?"chapter-subsection subsection-planned":"chapter-subsection subsection-written");
  sub.dataset.topic=t.id;sub.id="section-"+t.id;sub.setAttribute("tabindex","-1");
  const heading=el("h2","subsection-title");heading.append(el("span","subsection-number",t.number),el("span","",t.title));
  sub.append(heading);
  if(t.kind==="planned")sub.append(el("p","plan-placeholder","正文待建设"));
  else{ if(!pilotById.has(t.id))sub.append(el("p","en",t.c.english));appendLessonCore(sub,t.c,true);if(ch.id===pilotContent.chapterId&&!labMounted&&window.ATLAS_PILOT_DEMOS?.["probability-distribution-lab"]){sub.append(window.ATLAS_PILOT_DEMOS["probability-distribution-lab"]());labMounted=true;} }
  body.append(sub);
 }
 appendChapterCodeExamples(body,codeGroups.get("code:"+ch.id));
 if(ch.children.some(n=>n.alias)){
  const links=el("section","related");links.append(el("h2","","跨学科关联入口"),el("p","relation-note","以下已有基础讲义从其他学科引用，不计作本章新正文。"));
  for(const t of ch.children.filter(n=>n.alias)){const a=wireLink(navLink(t),t);a.append(el("small","","↗ 基础正文"));links.append(a);}body.append(links);
 }
 const addRefs=(title,keys)=>{const unique=[...new Set(keys)].filter(k=>typed.has(k)&&visible(typed.get(k)));if(!unique.length)return;const sec=el("section","related");sec.append(el("h2","",title));for(const key of unique){const t=typed.get(key);sec.append(wireLink(navLink(t),t));}body.append(sec);};
 addRefs("章节前置知识",ch.prerequisites);addRefs("相关学科与章节",ch.related);
 const siblings=ch.parent.children.filter(visible),idx=siblings.indexOf(ch),paging=el("nav","chapter-paging");paging.setAttribute("aria-label","章节导航");
 const prev=idx>0?siblings[idx-1]:null,next=idx<siblings.length-1?siblings[idx+1]:null;
 if(prev){const a=wireLink(navLink(prev,"previous-chapter"),prev);a.textContent="← 上一章 · "+labelOf(prev);paging.append(a);}else paging.append(el("span","","已是第一章"));
 if(next){const a=wireLink(navLink(next,"next-chapter"),next);a.textContent="下一章 · "+labelOf(next)+" →";paging.append(a);}else paging.append(el("span","","已是最后一章"));body.append(paging);
 shell.append(header,body);reader.append(crumb,shell);document.title=labelOf(ch)+" · "+ch.parent.title+" · Elettronica";
 focusChapterSection(section,keepTreeFocus,part);
}
function showPlanned(id){
 currentChapter=null;currentSubtopic=null;const t=planned.get(id);if(!t){jump("#");return;}
 currentTopic=id;document.querySelector(".brand").setAttribute("aria-current","false");document.querySelector(".home-link").setAttribute("aria-current","page");expandPath(t);pendingTreeReveal=id;renderNav();
 $("browse").hidden=true;const reader=$("reader");reader.hidden=false;reader.replaceChildren();
 const path=ancestors(t),crumb=el("div","reader-crumb"),back=el("button","","← 返回章节");back.type="button";back.onclick=()=>jump(nodeHash(t.parent));crumb.append(back);
 for(const n of path.slice(0,-1)){crumb.append(wireLink(navLink(n,"crumb-link"),n),el("span","","/"));}crumb.append(el("span","",labelOf(t)));
 const shell=el("article","reader-shell"),header=el("div","reader-header"),body=el("div","reader-body");
 header.append(el("div","eyebrow blue",path[0].english.toUpperCase()+" · "+t.number),el("h1","",t.title),el("p","plan-note","待建知识点 · "+(t.type==="application"?"专业应用":"基础概念")));
 body.append(makeSection("正文待建设","这一条目属于公开知识目录计划。目前尚未发布正式讲义、公式、算例或图解，不应视作已完成教学内容。","plan-notice"));
 const addRefs=(title,keys)=>{const unique=[...new Set(keys)].filter(k=>typed.has(k));if(!unique.length)return;const sec=el("section","related");sec.append(el("h2","",title));for(const key of unique){const n=typed.get(key);const a=wireLink(navLink(n),n);if(n.kind==="planned")a.append(el("small","planned","待建"));sec.append(a);}body.append(sec);};
 addRefs("相关知识入口",t.refs);addRefs("章节前置知识",t.parent.prerequisites);addRefs("相关学科与章节",t.parent.related);
 const chapter=el("section","related");chapter.append(el("h2","","本章知识点"));for(const n of t.parent.children.filter(x=>x!==t&&!x.alias)){const a=wireLink(navLink(n),n);if(n.kind==="planned")a.append(el("small","planned","待建"));chapter.append(a);}body.append(chapter);
 shell.append(header,body);reader.append(crumb,shell);document.title=t.title+"（待建） · Elettronica";window.scrollTo(0,0);reader.focus({preventScroll:true});
}
// Reading position is transient. Only explicit navigation changes the URL,
// moves focus or rebuilds the reader. Keep existing tree elements in place.
let reading=null;
function revealReaderRow(){
 if(reading)pendingTreeReveal=$("categories").querySelector("[aria-current]")?.dataset.nav;
 revealSelectedTreeRow();
}
function followReader(){
 const reader=$("reader"),body=reader.querySelector(".reader-body");
 const chapter=nodes.get(currentChapter),single=canonical.get(currentTopic);
 if(reader.hidden||!body||(!chapter&&!single))return null;
 const root=chapter||single,bar=document.querySelector(".topbar");
 const sections=chapter?[...body.querySelectorAll(":scope > .chapter-subsection[data-topic]")]:[body];
 const blocks=sections.reverse().map(element=>({
  element,topic:chapter?topicNode(element.dataset.topic):single,
  parts:[...element.querySelectorAll(":scope > .pilot-explanation[data-subtopic]")].reverse()
 }));
 const group=chapter&&codeGroups.get("code:"+chapter.id);
 const articles=group&&group.children.map(item=>({item,element:$(item.id)})).reverse();
 const closed=new Set();
 let active=currentSubtopic||treeTopic(currentTopic)||root;
 function mark(reveal){
  const nav=$("categories"),old=nav.querySelector("[aria-current]")?.dataset.nav;
  for(const item of nav.querySelectorAll("[aria-current],.active-ancestor,.related-current")){
   item.removeAttribute("aria-current");item.classList.remove("active-ancestor","related-current");
  }
  // Never open a manually folded path. Mark its nearest visible ancestor.
  let row=null;
  for(const node of ancestors(active)){
   const next=nav.querySelector('[data-nav="'+node.id+'"]:not([href^="#topic/"])');
   if(!next)break;
   if(row)row.classList.add("active-ancestor");
   row=next;
   if(node===active.parent&&(active.kind==="subtopic"||active.kind==="code")&&!expanded.has(node.id)&&!closed.has(node.id)){
    setBranchOpen(node,row,true);
   }
  }
  if(!row)return;
  row.setAttribute("aria-current",row.classList.contains("tree-subtopic")?"location":"page");
  if(reveal&&old!==row.dataset.nav)revealReaderRow();
 }
 function position(){
  if(scrollY<=0)return root;
  // Match the top reading line just below the sticky header. At the end
  // even a short final section may never be able to reach that line.
  // The mobile drawer temporarily covers the text, not the reading line.
  const line=bar.getBoundingClientRect().bottom+Math.min(56,innerHeight*.08);
  const end=scrollY+innerHeight>=document.documentElement.scrollHeight-1;
  if(group){
   const rect=$(group.id).getBoundingClientRect();
   if(rect.bottom<=line)return chapter;
   if(end)return articles[0].item;
   if(rect.top<=line)return articles.find(a=>a.element.getBoundingClientRect().top<=line)?.item||group;
  }
  const block=end?blocks[0]:blocks.find(b=>b.element.getBoundingClientRect().top<=line);
  if(!block)return root;
  // Ordinary worked examples and demos stay with the enclosing topic.
  // They must not inherit the last subheading or become navigation targets.
  const part=block.parts[0]?.getBoundingClientRect().bottom>line
   ?block.parts.find(el=>el.getBoundingClientRect().top<=line):null;
  return subtopicByKey.get(part?.dataset.subtopic)||block.topic;
 }
 let frame=0,y=scrollY,moved=false;
 function update(){
  frame=0;
  if(scrollY!==y){moved=true;y=scrollY;}
  if(!moved)return; // Keep direct links, including bottom-clamped anchors.
  const next=position();
  if(next===active)return;
  active=next;mark(true);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 const resize=new ResizeObserver(schedule);
 resize.observe(reader);
 window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule);
 return {
  fold(id){closed.add(id);pendingTreeReveal=null;mark(false);},
  rebuild(){pendingTreeReveal=null;mark(false);},
  stop(){
   cancelAnimationFrame(frame);resize.disconnect();
   window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);
  }
 };
}
function route(){
 reading?.stop();reading=null;
 renderRoute();
 reading=followReader();
}
function renderRoute(){
 const hash=location.hash;
 if(!hash||hash==="#"){showPortal();return;}
 $("portal").hidden=true;$("layout").classList.remove("portal-active");
 if(hash.startsWith("#topic/")){const id=hash.slice(7);if(planned.has(id)){if(devMode)showPlanned(id);else jump("#overview");}else showLesson(id);return;}
 const codePath=hash.match(/^(#chapter\/[a-z0-9-]+)\/code(?:\/(.*))?$/);
 const m=(codePath?codePath[1]:hash).match(/^#(domain|field|chapter)\/([a-z0-9-]+)(?:\/section\/([a-z0-9-]+)(?:\/subtopic\/([0-9.]+))?)?$/);
 const legacy=m&&m[1]==="chapter"&&(window.ATLAS_LEGACY_ROUTES||{})[m[2]];const n=m&&nodes.get(legacy?legacy[1]:m[2]);if(n&&!visible(n)&&n.kind!=="domain"){jump("#overview");return;}scope=n&&n.kind===(legacy?legacy[0]:m[1])?n:all;
 expandPath(scope);lastBrowseHash=scope===all?(hash==="#learning-start"?"#learning-start":"#overview"):nodeHash(scope);if(scope.kind==="chapter"){
  let section=m[3]?topicNode(m[3]):null;
  if(section&&!visible(section)){jump("#overview");return;}
  if(section&&section.parent!==scope)section=null;
  let part=section&&m[4]?subtopicByKey.get(section.id+":"+m[4])||null:null;
  if(codePath){
   section=codeGroups.get("code:"+scope.id)||null;
   if(section&&codePath[2]){
    // Unknown or malformed titles fall back to the group, never another article.
    try{
     const title=decodeURIComponent(codePath[2]);
     part=section.children.find(item=>item.title===title)||null;
    }catch{part=null;}
   }
  }
  if(currentChapter===scope.id&&!$("reader").hidden){const keepTreeFocus=!!pendingTreeFocus;currentTopic=section?.id||null;currentSubtopic=part;expandPath(section||scope);if(part)expanded.add(section.id);pendingTreeReveal=(part||section||scope).id;renderNav();focusChapterSection(section,keepTreeFocus,part);}else showChapter(scope,section,part);return;
 }
 pendingTreeReveal=scope===all?null:scope.id;renderBrowse();if(hash==="#learning-start"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&window.matchMedia("(min-width:731px)").matches)setHeroPlaying(true);
 if(lastCard){const a=$("results").querySelector('[data-topic="'+lastCard+'"]');if(a){a.focus({preventScroll:true});a.scrollIntoView({block:"center"});focusMain=false;return;}}
 window.scrollTo(0,0);if(focusMain)$("content").focus({preventScroll:true});focusMain=false;
}
$("nav-toggle").addEventListener("click",()=>{if(!$("portal").hidden){jump("#overview",{close:false,focus:false});setMobileOpen(true);return;}setMobileOpen($("nav-toggle").getAttribute("aria-expanded")!=="true");});
$("expand-tree").addEventListener("click",()=>{if($("expand-tree").getAttribute("aria-disabled")==="true")return;pendingTreeReveal=null;for(const id of branchKeys())expanded.add(id);renderNav();reading?.rebuild();$("expand-tree").focus();});
$("collapse-tree").addEventListener("click",()=>{if($("collapse-tree").getAttribute("aria-disabled")==="true")return;pendingTreeReveal=null;expanded.clear();renderNav();reading?.rebuild();$("collapse-tree").focus();});
$("hide-sidebar").addEventListener("click",()=>setSidebarCollapsed(true));
$("show-sidebar").addEventListener("click",()=>setSidebarCollapsed(false));
$("query").addEventListener("input",()=>{search=$("query").value;$("tree-query").value=search;renderBrowse();});
$("tree-query").addEventListener("input",()=>{search=$("tree-query").value;$("query").value=search;lastCard=null;if(scope!==all||currentTopic){jump("#overview",{clear:false,close:false,focus:false});}else renderBrowse();});
$("clear").addEventListener("click",()=>{search="";$("query").value="";$("tree-query").value="";renderBrowse();$("query").focus();});
for(const [cls,dest] of [[".brand","#"],[".home-link","#overview"]])document.querySelector(cls).addEventListener("click",ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;ev.preventDefault();jump(dest);});
$("topic-count").textContent=String(cards.length);$("subject-count").textContent=String(roots.filter(visible).length);$("field-count").textContent=String(roots.reduce((n,r)=>n+r.children.filter(visible).length,0));$("chapter-count").textContent=String([...nodes.values()].filter(x=>x.kind==="chapter"&&visible(x)).length);$("plan-count").textContent=String(cards.length+planned.size);
$("plan-ratio").hidden=!devMode;$("stats-reading-label").textContent=devMode?"正文/规划":"篇讲义";
$("tree-help-note").textContent=devMode?"正文 / 规划　+关联":"学科与关联";
$("side-note-text").textContent=devMode?"正文 / 规划　+关联分开显示；待建方向可能已有相关知识入口。↗ 是跨学科入口，同一知识点只保存一份正文。":"↗ 是跨学科入口，同一知识点只保存一份正文。";
$("footer-edition").textContent=devMode?"公开内容 · 原创教学示例 · 贡献路线图":"公开内容 · 原创教学示例 · 开放学习版";
document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();$("content").focus({preventScroll:true});$("content").scrollIntoView({block:"start"});});
// Original homepage teaching diagram. One normalized period; the moving start sample equals Im(z).
const heroPhase=$("hero-phase"),heroPlay=$("hero-play");
const heroPoint=(degree)=>{const a=degree*Math.PI/180;return [59+37*Math.cos(a),81-37*Math.sin(a)]};
const cleanCoord=x=>Number(x.toFixed(3));
let phasorPlaying=false,phasorLast=null,phasorTime=30,phasorFrame=0;
function drawHero(degree){
 const deg=Number(degree),r=deg*Math.PI/180,[x,y]=heroPoint(deg), px=cleanCoord(x),py=cleanCoord(y);
 $("hero-vector").setAttribute("d","M59 81 "+px+" "+py);
 $("hero-project").setAttribute("d","M"+px+" "+py+" H118");
 $("hero-sample").setAttribute("cy",String(py));
 const arcRad=15,ax=cleanCoord(59+arcRad*Math.cos(r)),ay=cleanCoord(81-arcRad*Math.sin(r));
 $("hero-phase-arc").setAttribute("d","M74 81 A15 15 0 0 "+(deg<0?1:0)+" "+ax+" "+ay);
 let wave="";for(let i=0;i<=120;i++){const t=i/120,v=cleanCoord(81-37*Math.sin(2*Math.PI*t+r));wave+=(i===0?"M":" L")+cleanCoord(118+145*t)+" "+v;}
 $("hero-wave").setAttribute("d",wave);
 $("hero-phase-value").textContent="φ = "+Math.round(deg)+"°";
}
function setHeroPlaying(on){
 phasorPlaying=on&&typeof window.requestAnimationFrame==="function";
 heroPlay.setAttribute("aria-pressed",String(phasorPlaying));const label=phasorPlaying?"暂停相量演示":"播放相量演示";
 heroPlay.setAttribute("aria-label",label);heroPlay.title=label;
 heroPlay.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(phasorPlaying?'M7 5v10M13 5v10':'m7 4 9 6-9 6z')+'"/></svg>';
 if(phasorFrame&&typeof window.cancelAnimationFrame==="function")window.cancelAnimationFrame(phasorFrame);
 phasorFrame=0;phasorLast=null;
 if(phasorPlaying)phasorFrame=window.requestAnimationFrame(animateHero);
}
function animateHero(t){
 if(!phasorPlaying)return;
 if($("home-hero").hidden||$("browse").hidden||document.hidden){setHeroPlaying(false);return;}
 if(phasorLast!==null){phasorTime=((phasorTime+Math.min(t-phasorLast,100)*.036+180)%360)-180;heroPhase.value=String(Math.round(phasorTime));drawHero(phasorTime);}
 phasorLast=t;phasorFrame=window.requestAnimationFrame(animateHero);
}
heroPhase.addEventListener("input",()=>{setHeroPlaying(false);phasorTime=Number(heroPhase.value);drawHero(phasorTime);});
heroPlay.addEventListener("click",()=>setHeroPlaying(!phasorPlaying));
$("hero-mobile-demo").addEventListener("click",()=>{const open=$("hero-mobile-demo").getAttribute("aria-expanded")!=="true";$("hero-art").classList.toggle("mobile-demo-open",open);$("hero-mobile-demo").setAttribute("aria-expanded",String(open));$("hero-mobile-demo").setAttribute("aria-label",open?"隐藏交互工程图":"查看交互工程图");if(!open)setHeroPlaying(false);});
heroPhase.value="30";drawHero(30);setHeroPlaying(false);
if(typeof window.matchMedia==="function"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&window.matchMedia("(min-width:731px)").matches&&location.hash==="#learning-start")setHeroPlaying(true);
initPortal();
window.addEventListener("hashchange",route);
route();

"use strict";

const subjects = [
  {id:"math", title:"数学基础", english:"Mathematics", symbol:"∑"},
  {id:"prob", title:"概率与统计", english:"Probability", symbol:"P"},
  {id:"signal", title:"信号与系统", english:"Signals", symbol:"∿"},
  {id:"circuit", title:"电路与模拟", english:"Circuits", symbol:"Ω"},
  {id:"digital", title:"数字逻辑", english:"Digital logic", symbol:"01"},
  {id:"program", title:"编程与操作系统", english:"Programming & OS", symbol:"{}"},
  {id:"embedded", title:"嵌入式系统", english:"Embedded systems", symbol:"IC"}
];
const cards = window.PUBLIC_LESSONS;
const byId = new Map(cards.map(x => [x.id,x]));
const bySubject = new Map(subjects.map(x => [x.id,x]));
const all = {id:"all",title:"全部知识点",english:"All topics",symbol:"⊞"};
const $ = id=>document.getElementById(id);
let category = "all";
let lastCard = null;
const el=(tag,cls="",content="")=>{
  const e=document.createElement(tag);if(cls)e.className=cls;if(content)e.textContent=content;return e;
};
const diagrams = {
  complex:{caption:"复数 z=3+4j 的实部、虚部与模",body:'<path class="axis" d="M37 145H276M95 160V18"/><path class="guide" d="M95 38H215V145"/><path class="plot" d="M95 145 215 38"/><circle class="node" cx="215" cy="38" r="4"/><path class="accent" d="M132 145 A37 37 0 0 0 122 119"/><text x="220" y="33">3+4j</text><text x="213" y="159">3</text><text x="78" y="42">4</text><text x="258" y="137">Re</text><text x="104" y="25">Im</text><text x="148" y="85">5</text><text x="133" y="132">θ</text>'},
  projection:{caption:"正交投影：残差与目标方向垂直",body:'<path class="axis" d="M34 151H282M55 166V15"/><path class="guide" d="M55 151 255 20"/><path class="plot" d="M55 151 246 102"/><path class="accent" d="M55 151 179 69"/><path class="plot" d="M246 102 179 69" stroke-dasharray="4 3"/><path class="axis" d="M170 76 181 84 190 77"/><circle class="node" cx="246" cy="102" r="4"/><text x="235" y="95">x</text><text x="117" y="114">proj</text><text x="210" y="75">e</text><text x="257" y="25">u</text>'},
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
function makeCategory(s,mobile) {
 const b=el("button",mobile?"mobile-chip":"category");
 b.type="button";b.dataset.subject=s.id;b.setAttribute("aria-pressed",String(s.id===category));
 if(!mobile)b.append(el("span","symbol",s.symbol));
 b.append(el("span","",s.id==="all"?"全部":s.title));
 if(!mobile)b.append(el("span","count",String(s.id==="all"?cards.length:cards.filter(c=>c.subject===s.id).length)));
 b.addEventListener("click",()=>{category=s.id;lastCard=null;if(location.hash.startsWith("#topic/"))location.hash="";else renderBrowse();});
 return b;
}
function renderNav(){
 for(const [id,mobile] of [["categories",false],["mobile-categories",true]]){
  const n=$(id);n.replaceChildren(...[all,...subjects].map(s=>makeCategory(s,mobile)));
 }
}
const normalize = s => s.normalize("NFKC").toLowerCase().trim();
function filter(){
 const q=normalize($("query").value);
 const terms=q.split(/\s+/).filter(Boolean);
 return cards.filter(c=>{
   if(category!=="all"&&c.subject!==category)return false;
   const subject=bySubject.get(c.subject);
   const full=normalize([c.title,c.english,c.definition,c.formula,c.example,c.mistake,subject.title,subject.english].join(" "));
   return terms.every(t=>full.includes(t));
 });
}
function makeCard(c){
 const a=el("a","card");a.href="#topic/"+c.id;a.dataset.topic=c.id;
 a.append(el("span","label",bySubject.get(c.subject).title),el("h4","",c.title),el("span","en",c.english),el("p","",c.definition.slice(0,83)+(c.definition.length>83?"…":"")),el("span","open","阅读知识点 →"));
 a.addEventListener("click",()=>{lastCard=c.id;});
 return a;
}
function renderBrowse() {
 $("browse").hidden=false;$("reader").hidden=true;$("reader").replaceChildren();
 document.title="电子工程知识图谱 · Elettronica";
 renderNav();
 const found=filter(),out=$("results");out.replaceChildren();
 $("results-title").textContent=category==="all"?"全部知识点":bySubject.get(category).title;
 $("results-count").textContent=found.length+" 个知识点";
 $("empty").hidden=found.length>0;
 $("clear").hidden=!$("query").value;
 for(const sub of subjects){
   const list=found.filter(c=>c.subject===sub.id);
   if(!list.length)continue;
   const block=el("section","subject-block"),h=el("div","group-header"),g=el("div","cards");
   h.append(el("h3","",sub.title),el("small","",sub.english));
   block.append(h,g);g.append(...list.map(makeCard));out.append(block);
 }
}
function makeSection(title,body,cls=""){
 const sec=el("section",cls);sec.append(el("h2","",title),el("p","",body));return sec;
}
function showLesson(id){
 const c=byId.get(id);
 if(!c){location.hash="";return;}
 category=c.subject;renderNav();
 $("browse").hidden=true;
 const reader=$("reader");reader.hidden=false;reader.replaceChildren();
 const sub=bySubject.get(c.subject),crumb=el("div","reader-crumb");
 const back=el("button","","← 返回列表");back.type="button";back.onclick=()=>{lastCard=c.id;location.hash="";};
 crumb.append(back,el("span","",sub.title),el("span","","/"),el("span","",c.title));
 const shell=el("article","reader-shell"),header=el("div","reader-header"),body=el("div","reader-body");
 header.append(el("div","eyebrow blue",sub.english.toUpperCase()),el("h1","",c.title),el("p","en",c.english));
 body.append(makeSection("定义与直觉",c.definition));
 const d=makeFigure(c.diagram);if(d)body.append(d);
 const formula=el("section","formula-block");formula.append(el("h2","","核心公式与条件"),el("div","formula",c.formula));body.append(formula,makeSection("算例与应用",c.example,"example"),makeSection("容易混淆的点",c.mistake,"mistake"));
 const related=el("section","related");related.append(el("h2","","同领域继续阅读"));
 const siblings=cards.filter(x=>x.subject===c.subject&&x.id!==c.id);
 for(const other of siblings.slice(0,3)){
  const a=el("a","",other.title);a.href="#topic/"+other.id;a.append(el("small","",other.english));related.append(a);
 }
 body.append(related);shell.append(header,body);reader.append(crumb,shell);
 document.title=c.title+" · Elettronica";
 window.scrollTo(0,0);
 reader.focus({preventScroll:true});
}
function route(){
 if(location.hash.startsWith("#topic/")) {
  const id=location.hash.slice(7); showLesson(id);return;
 }
 renderBrowse();
 if(lastCard){const a=$("results").querySelector('[data-topic="'+lastCard+'"]');if(a){a.focus({preventScroll:true});a.scrollIntoView({block:"center"});}}
 else window.scrollTo(0,0);
}
$("query").addEventListener("input",()=>renderBrowse());
$("clear").addEventListener("click",()=>{$("query").value="";renderBrowse();$("query").focus();});
document.querySelector(".brand").addEventListener("click",()=>{category="all";$("query").value="";lastCard=null;if(!location.hash)renderBrowse();});
document.querySelector(".home-link").addEventListener("click",()=>{category="all";$("query").value="";lastCard=null;if(!location.hash)renderBrowse();});
$("topic-count").textContent=String(cards.length);$("subject-count").textContent=String(subjects.length);
document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();$("content").focus({preventScroll:true});$("content").scrollIntoView({block:"start"});});
window.addEventListener("hashchange",route);
route();

/* ===== Mise en page libre : rendu commun (lecteur + éditeur) ===== */
const LVFONTS={
 rubik:['Rubik',"'Rubik',sans-serif"],montserrat:['Montserrat',"'Montserrat',sans-serif"],
 playfair:['Playfair Display',"'Playfair Display',Georgia,serif"],cormorant:['Cormorant Garamond',"'Cormorant Garamond',Georgia,serif"],
 oldstd:['Old Standard TT',"'Old Standard TT',Georgia,serif"],cinzel:['Cinzel',"'Cinzel',Georgia,serif"],
 great:['Great Vibes',"'Great Vibes',cursive"],pinyon:['Pinyon Script',"'Pinyon Script',cursive"],dancing:['Dancing Script',"'Dancing Script',cursive"],
 fraktur:['Gothique',"'UnifrakturMaguntia',Georgia,serif"]};
const LVTEX={
 blanc:{n:"Blanc",c:"#ffffff"},
 creme:{n:"Papier crème",c:"#fbf6ec"},
 parchemin:{n:"Parchemin",c:"#f6ecd6",i:"radial-gradient(ellipse 110% 90% at 50% 45%,rgba(255,255,255,0) 55%,rgba(170,120,55,.24) 100%),radial-gradient(circle at 18% 22%,rgba(170,120,55,.10),rgba(170,120,55,0) 22%),radial-gradient(circle at 80% 76%,rgba(170,120,55,.09),rgba(170,120,55,0) 24%)"},
 poudre:{n:"Rose poudré",c:"#fce9f1",i:"radial-gradient(ellipse at 50% 0,rgba(255,255,255,.7),rgba(255,255,255,0) 60%)"},
 rose:{n:"Rose Mieux Assuré",c:"#E71C7C"},
 nuit:{n:"Bleu nuit",c:"#1f2c40",i:"radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.08),rgba(255,255,255,0) 70%)"},
 bleu:{n:"Bleu Mieux Assuré",c:"#2D3F58"},
 lin:{n:"Lin",c:"#f1ece4",i:"repeating-linear-gradient(0deg,rgba(120,100,80,.05) 0 1px,rgba(0,0,0,0) 1px 3px),repeating-linear-gradient(90deg,rgba(120,100,80,.05) 0 1px,rgba(0,0,0,0) 1px 3px)"},
 damas:{n:"Damas rose",c:"#fbe3ee",i:"radial-gradient(circle at 25% 25%,rgba(231,28,124,.10) 0 6px,rgba(0,0,0,0) 7px),radial-gradient(circle at 75% 75%,rgba(231,28,124,.10) 0 6px,rgba(0,0,0,0) 7px)",s:"34px 34px"}};
const lvNum=(v,d,a,b)=>{v=+v;if(!isFinite(v))v=d;return Math.max(a,Math.min(b,v))};
const lvCss=v=>String(v??"").replace(/[^#a-zA-Z0-9(),.%\s-]/g,"");
const lvUrl=u=>{u=String(u||"").trim();if(!u)return "";if(/^(https?:|data:image\/)/.test(u))return u.replace(/["'\\]/g,"");return (typeof srcOf==="function"?srcOf(u):u).replace(/["'\\]/g,"")};
/* texte riche : on ne garde que les balises et styles utiles */
const LVTAG=new Set(["B","STRONG","I","EM","U","BR","P","DIV","SPAN","S"]);
const LVSTY=["color","font-weight","font-style","text-decoration","text-decoration-line","font-family","font-size","background-color"];
function lvSan(html){const box=document.createElement("div");box.innerHTML=String(html||"");
 const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}
  if(c.tagName==="FONT"){const s=document.createElement("span");if(c.getAttribute("color"))s.style.color=c.getAttribute("color");if(c.getAttribute("face"))s.style.fontFamily=c.getAttribute("face");while(c.firstChild)s.appendChild(c.firstChild);c.replaceWith(s);walk(s);return}
  if(!LVTAG.has(c.tagName)){walk(c);while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.remove();return}
  const st=c.style,keep=[];LVSTY.forEach(p=>{const v=st.getPropertyValue(p);if(v&&!/url\(|expression/i.test(v))keep.push(p+":"+v)});[...c.attributes].forEach(a=>c.removeAttribute(a.name));if(keep.length)c.setAttribute("style",keep.join(";"));walk(c)})};
 walk(box);return box.innerHTML}
const lvBg=f=>{f=f||{};const t=LVTEX[f.tex]||(f.tex?null:LVTEX.blanc);let c=f.c||(t&&t.c)||"#fff",bg="background-color:"+lvCss(c)+";";const im=[];
 if(f.img)im.push(`url('${lvUrl(f.img)}') center/cover no-repeat`);if(t&&t.i&&!f.img)im.push(t.i+(t.s?" 0 0/"+t.s:""));
 if(im.length)bg+="background:"+im.join(",")+","+lvCss(c)+";";return bg};
const lvShadow=x=>x.sh?`filter:drop-shadow(0 ${x.t==="texte"?2:8}px ${x.t==="texte"?3:14}px rgba(40,20,30,${x.t==="texte"?.35:.35}));`:"";
function lvInner(x,o){const t=x.t;
 if(t==="texte"){const F=LVFONTS[x.f]||LVFONTS.rubik;
  const st=`font-family:${F[1]};font-size:${lvNum(x.s,16,4,400)}px;color:${lvCss(x.c||"#2D3F58")};text-align:${["left","center","right","justify"].includes(x.al)?x.al:"left"};line-height:${lvNum(x.lh,1.3,.6,4)};letter-spacing:${lvNum(x.ls,0,-5,40)/100}em;font-weight:${x.b?700:400};font-style:${x.i?"italic":"normal"};text-decoration:${x.u?"underline":"none"};text-transform:${x.up?"uppercase":"none"};${x.bg?`background:${lvCss(x.bg)};padding:.25em .5em;border-radius:${lvNum(x.rad,0,0,200)}px;`:""}`;
  return `<div class="lv-tx"${o&&o.edit?' spellcheck="false"':""} style="${st}">${lvSan(x.html)||"&nbsp;"}</div>`}
 if(t==="image"){const src=lvUrl(x.src);const fr=`border-radius:${lvNum(x.rad,0,0,999)}px;${x.bw?`border:${lvNum(x.bw,0,0,40)}px solid ${lvCss(x.bc||"#fff")};`:""}`;
  return src?`<img class="lv-img" src="${src}" alt="" draggable="false" style="object-fit:${x.fit==="contain"?"contain":"cover"};object-position:${lvNum(x.px,50,0,100)}% ${lvNum(x.py,50,0,100)}%;${fr}">`:`<div class="lv-ph" style="${fr}">Image</div>`}
 if(t==="picto"){const k=String(x.p||"");const u=(typeof LIB!=="undefined"&&LIB[k])||("picto/"+k+".webp");return `<img class="lv-img" src="${lvUrl(u)}" alt="" draggable="false" style="object-fit:contain">`}
 if(t==="forme"){const k=x.k;const bw=lvNum(x.bw,0,0,60);
  if(k==="ligne")return `<div class="lv-sh" style="position:absolute;left:0;right:0;top:50%;height:${Math.max(1,bw||2)}px;transform:translateY(-50%);background:${lvCss(x.bc||x.bg||"#2D3F58")};border-radius:${x.rond?"99px":"0"}"></div>`;
  return `<div class="lv-sh" style="background:${x.bg?lvCss(x.bg):"transparent"};${bw?`border:${bw}px ${x.pt?"dashed":"solid"} ${lvCss(x.bc||"#2D3F58")};`:""}border-radius:${k==="rond"?"50%":lvNum(x.rad,0,0,999)+"px"}"></div>`}
 if(t==="bloc")return `<div class="lv-bloc-in"></div>`;
 return ""}
function lvEl(x,o){const t=x.t,auto=t==="texte"||t==="bloc";
 return `<div class="lv-e lv-${t}" data-id="${String(x.id).replace(/[^\w-]/g,"")}" style="left:${lvNum(x.x,0,-2000,2000)}px;top:${lvNum(x.y,0,-2000,2000)}px;width:${lvNum(x.w,100,4,3000)}px;${auto?"":`height:${lvNum(x.h,100,1,3000)}px;`}"><div class="lv-r" style="${x.r?`transform:rotate(${lvNum(x.r,0,-360,360)}deg);`:""}${x.o!==undefined&&x.o!==""&&+x.o<100?`opacity:${lvNum(x.o,100,0,100)/100};`:""}${lvShadow(x)}">${lvInner(x,o)}</div></div>`}
function lvPageHTML(p,o){return `<div class="lv-pg" style="${lvBg(p&&p.fond)}">${((p&&p.els)||[]).map(x=>lvEl(x,o)).join("")}</div>`}
/* blocs interactifs : on réutilise les rubriques existantes */
const LVW=new Map();
function lvFillBlocs(root,p,run){const inits=[];((p&&p.els)||[]).forEach(x=>{if(x.t!=="bloc")return;const box=root.querySelector(`.lv-e[data-id="${String(x.id).replace(/[^\w-]/g,"")}"] .lv-bloc-in`);if(!box)return;
  const st=x.story||{};const r=R[st.type];if(!r){box.innerHTML='<p class="lv-ph">Bloc</p>';return}
  let si=-1;if(run){if(!LVW.has(x.id)){D.stories=D.stories||[];D.stories.push(st);LVW.set(x.id,D.stories.length-1)}si=LVW.get(x.id)}
  let out;try{out=r(st)[0]||{}}catch(err){out={html:""}}box.innerHTML=out.html||"";if(si>=0)box.dataset.si=si;box.querySelectorAll("svg.ink g[stroke] :is(path,circle,ellipse,rect,line,polyline)").forEach(n=>n.setAttribute("pathLength","1"));
  if(run&&out.init)inits.push(()=>{try{out.init(box)}catch(err){}})});return inits}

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
const lvSvgM=b=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">${b}</svg>`)}')`;
const LVMASK={coeur:lvSvgM('<path d="M50 94C20 72 2 54 2 31C2 14 14 4 28 4C38 4 46 10 50 19C54 10 62 4 72 4C86 4 98 14 98 31C98 54 80 72 50 94Z"/>'),
 etoile:lvSvgM('<polygon points="50,2 62,36 98,37 69,59 79,95 50,74 21,95 31,59 2,37 38,36"/>'),
 hexagone:lvSvgM('<polygon points="25,3 75,3 98,50 75,97 25,97 2,50"/>'),
 losange:lvSvgM('<polygon points="50,1 99,50 50,99 1,50"/>'),
 blob:lvSvgM('<path d="M58 4C78 8 96 24 95 46C94 66 84 90 60 95C38 100 12 88 6 64C0 42 10 16 32 7C40 4 49 2 58 4Z"/>'),
 fleur:lvSvgM('<circle cx="50" cy="50" r="33"/>'+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<circle cx="${(50+32*Math.cos(a)).toFixed(1)}" cy="${(50+32*Math.sin(a)).toFixed(1)}" r="17"/>`}).join("")),
 timbre:lvSvgM('<rect x="5" y="5" width="90" height="90"/>'+Array.from({length:10},(_,i)=>{const p=5+i*10;return `<circle cx="${p}" cy="5" r="4.2"/><circle cx="${p}" cy="95" r="4.2"/><circle cx="5" cy="${p}" r="4.2"/><circle cx="95" cy="${p}" r="4.2"/>`}).join("")),
 bulle:lvSvgM('<path d="M12 4H88Q96 4 96 12V66Q96 74 88 74H40L22 94L26 74H12Q4 74 4 66V12Q4 4 12 4Z"/>')};
const LVMASKN={"":"Libre",carre:"Carré",carrearr:"Carré arrondi",rect:"Rectangle",rectarr:"Rectangle arrondi",medaillon:"Médaillon fleuri",rond:"Rond / ovale",arche:"Arche",coeur:"Cœur",etoile:"Étoile",hexagone:"Hexagone",losange:"Losange",feuille:"Feuille",blob:"Galet",fleur:"Fleur",timbre:"Timbre",bulle:"Bulle",polaroid:"Polaroïd"};
const LVSDEF={titre:{n:"Titre",f:"playfair",s:36,b:1,c:"#2D3F58",lh:1.1},soustitre:{n:"Sous-titre",f:"playfair",s:21,i:1,c:"#E71C7C",lh:1.2},paragraphe:{n:"Paragraphe",f:"rubik",s:15,c:"#2D3F58",lh:1.55},citation:{n:"Citation",f:"cormorant",s:26,i:1,c:"#2D3F58",lh:1.25},calligraphie:{n:"Calligraphie",f:"great",s:46,c:"#2D3F58",lh:1.1},etiquette:{n:"Étiquette",f:"rubik",s:11,b:1,up:1,ls:22,c:"#ffffff",bg:"#E71C7C",rad:99,lh:1.2},journal:{n:"Titre de journal",f:"fraktur",s:50,c:"#2a2017",lh:1.1},capitales:{n:"Capitales chic",f:"cinzel",s:19,ls:25,c:"#2D3F58",lh:1.2},legende:{n:"Légende",f:"rubik",s:12,i:1,c:"#7b8494",lh:1.4}};
const LVAN={fondu:"Fondu",monte:"Monte",descend:"Descend",gauche:"Glisse de la gauche",droite:"Glisse de la droite",zoom:"Zoom",rebond:"Rebond",tampon:"Coup de tampon",tourne:"Tourbillon",flou:"Flou qui s’éclaircit",ecrit:"S’écrit (gauche → droite)"};
const LVLOOP={flotte:"Flotte doucement",bat:"Bat comme un cœur",balance:"Se balance",brille:"Scintille",tremble:"Petit frisson"};
const LVSPD={lent:1.4,normal:.8,rapide:.45};
const LVTP=["f","s","c","b","i","u","up","lh","ls","bg","rad"];
let LVS=null;
const lvStyle=k=>(LVS&&LVS[k])||LVSDEF[k]||null;
const lvRes=x=>{if(!x||x.t!=="texte"||!x.sty)return x;const st=lvStyle(x.sty);if(!st)return x;const y={...x};LVTP.forEach(p=>{y[p]=st[p]});return y};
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
 if(t==="texte"){x=lvRes(x);const F=LVFONTS[x.f]||LVFONTS.rubik;
  const st=`font-family:${F[1]};font-size:${lvNum(x.s,16,4,400)}px;color:${lvCss(x.c||"#2D3F58")};text-align:${["left","center","right","justify"].includes(x.al)?x.al:"left"};line-height:${lvNum(x.lh,1.3,.6,4)};letter-spacing:${lvNum(x.ls,0,-5,40)/100}em;font-weight:${x.b?700:400};font-style:${x.i?"italic":"normal"};text-decoration:${x.u?"underline":"none"};text-transform:${x.up?"uppercase":"none"};${x.bg?`background:${lvCss(x.bg)};padding:.25em .5em;border-radius:${lvNum(x.rad,0,0,200)}px;`:""}`;
  return `<div class="lv-tx"${o&&o.edit?' spellcheck="false"':""} style="${st}">${lvSan(x.html)||"&nbsp;"}</div>`}
 if(t==="image"){const src=lvUrl(x.src),mk=LVMASK[x.m]||null;let br=lvNum(x.rad,0,0,999)+"px";
  if(x.m==="rond")br="50%";else if(x.m==="carrearr"||x.m==="rectarr")br=lvNum(x.rad===undefined||x.rad===""?24:x.rad,24,0,999)+"px";else if(x.m==="carre"||x.m==="rect")br="0px";else if(x.m==="arche"){const r=lvNum(x.w,100,4,3000)/2;br=`${r}px ${r}px 0 0`}else if(x.m==="feuille")br="50% 0 50% 0";
  const fr=`border-radius:${br};${x.bw&&!mk?`border:${lvNum(x.bw,0,0,40)}px solid ${lvCss(x.bc||"#fff")};`:""}${mk?`-webkit-mask:${mk} center/100% 100% no-repeat;mask:${mk} center/100% 100% no-repeat;`:""}`;
  const inner=src?`<img class="lv-img" src="${src}" alt="" draggable="false" style="object-fit:${x.fit==="contain"?"contain":"cover"};object-position:${lvNum(x.px,50,0,100)}% ${lvNum(x.py,50,0,100)}%;${x.m==="polaroid"?"":fr}">`:`<div class="lv-ph" style="${x.m==="polaroid"?"":fr}"><span>Photo</span></div>`;
  if(x.m==="medaillon")return `<div class="lv-med">${src?`<img class="lv-img lv-med-ph" src="${src}" alt="" draggable="false" style="object-fit:cover;object-position:${lvNum(x.px,50,0,100)}% ${lvNum(x.py,50,0,100)}%">`:`<div class="lv-ph lv-med-ph"><span>Photo</span></div>`}<img class="lv-med-fr" src="${lvUrl("visuels/cadres/cadre-ovale.webp")}" alt="" draggable="false"></div>`;
  return x.m==="polaroid"?`<div class="lv-pol" style="${x.bc?`background:${lvCss(x.bc)};`:""}">${inner}</div>`:inner}
 if(t==="picto"){const k=String(x.p||"");const u=(typeof LIB!=="undefined"&&LIB[k])||("picto/"+k+".webp");return `<img class="lv-img" src="${lvUrl(u)}" alt="" draggable="false" style="object-fit:contain">`}
 if(t==="forme"){const k=x.k;const bw=lvNum(x.bw,0,0,60);
  if(k==="ligne")return `<div class="lv-sh" style="position:absolute;left:0;right:0;top:50%;height:${Math.max(1,bw||2)}px;transform:translateY(-50%);background:${lvCss(x.bc||x.bg||"#2D3F58")};border-radius:${x.rond?"99px":"0"}"></div>`;
  return `<div class="lv-sh" style="background:${x.bg?lvCss(x.bg):"transparent"};${bw?`border:${bw}px ${x.pt?"dashed":"solid"} ${lvCss(x.bc||"#2D3F58")};`:""}border-radius:${k==="rond"?"50%":lvNum(x.rad,0,0,999)+"px"}"></div>`}
 if(t==="signature"){const c=lvCss(x.c||"#E71C7C"),al=["left","right"].includes(x.al)?x.al:"center",F=LVFONTS[x.f]||LVFONTS.great;const dk=x.d==="aucun"?"":(x.d==="cachet"?"cachet":"plume");const di=dk?`<img class="lv-sig-i${dk==="cachet"?" c":""}" src="${lvUrl((typeof LIB!=="undefined"&&LIB[dk])||("picto/"+dk+".webp"))}" alt="" draggable="false">`:"";const fo=x.fo===undefined?"Votre dévouée,":String(x.fo);
  return `<div class="lv-tx lv-sig al-${al}" style="font-size:${lvNum(x.s,18,4,200)}px;text-align:${al};color:${lvCss(x.c2||"#2D3F58")}">${fo.trim()?`<div class="lv-sig-f">${e(fo)}</div>`:""}<div class="lv-sig-n" style="color:${c};font-family:${F[1]}"><span>${e(x.nm||"Lady Marketing")}</span>${di}</div><svg class="lv-sig-u" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M4 9C40 2 70 13 100 7S160 1 196 6" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" pathLength="1"/></svg></div>`}
 if(t==="chiffre"){const F=LVFONTS[x.f]||LVFONTS.playfair,al=["left","right"].includes(x.al)?x.al:"center";const v=String(x.v??"0");
  return `<div class="lv-tx lv-ch" style="font-size:${lvNum(x.s,44,8,300)}px;text-align:${al}"><div class="lv-ch-n" style="font-family:${F[1]};color:${lvCss(x.c||"#E71C7C")}">${x.pre?`<span class="lv-ch-a">${e(x.pre)}</span>`:""}<span class="lv-ch-v" data-v="${e(v)}">${e(v)}</span>${x.suf?`<span class="lv-ch-a">${e(x.suf)}</span>`:""}</div>${String(x.lg||"").trim()?`<div class="lv-ch-l" style="color:${lvCss(x.c2||"#2D3F58")}">${e(x.lg)}</div>`:""}</div>`}
 if(t==="bloc"){const z=lvNum(x.z,1,.25,2);return `<div class="lv-bloc-in${z<.8?" lv-sm":""}"${z!==1?` style="zoom:${z};--bz:${z}"`:""}></div>`}
 return ""}
function lvEl(x,o){const t=x.t,auto=t==="texte"||t==="bloc"||t==="signature"||t==="chiffre";const an=LVAN[x.an]?x.an:"",lp=LVLOOP[x.lp]?x.lp:"";const dur=LVSPD[x.av]||LVSPD.normal,del=lvNum(x.ad,0,0,30);
 return `<div class="lv-e lv-${t}${an?" lv-an lv-an-"+an:""}${lp?" lv-lp lv-lp-"+lp:""}" data-id="${String(x.id).replace(/[^\w-]/g,"")}" style="${an||lp?`--ad:${del}s;--av:${dur}s;`:""}left:${lvNum(x.x,0,-2000,2000)}px;top:${lvNum(x.y,0,-2000,2000)}px;width:${lvNum(x.w,100,4,3000)}px;${auto?"":`height:${lvNum(x.h,100,1,3000)}px;`}"><div class="lv-r" style="${x.r?`transform:rotate(${lvNum(x.r,0,-360,360)}deg);`:""}${x.o!==undefined&&x.o!==""&&+x.o<100?`opacity:${lvNum(x.o,100,0,100)/100};`:""}${lvShadow(x)}">${lvInner(x,o)}</div></div>`}
function lvPageHTML(p,o){return `<div class="lv-pg" style="${lvBg(p&&p.fond)}">${((p&&p.els)||[]).map(x=>lvEl(x,o)).join("")}</div>`}
/* blocs interactifs : on réutilise les rubriques existantes */
const LVW=new Map();
function lvFillBlocs(root,p,run,exec){const inits=[];((p&&p.els)||[]).forEach(x=>{if(x.t!=="bloc")return;const box=root.querySelector(`.lv-e[data-id="${String(x.id).replace(/[^\w-]/g,"")}"] .lv-bloc-in`);if(!box)return;
  const st=x.story||{};const r=R[st.type];if(!r){box.innerHTML='<p class="lv-ph">Bloc</p>';return}
  let si=-1;if(run){if(!LVW.has(x.id)){D.stories=D.stories||[];D.stories.push(st);LVW.set(x.id,D.stories.length-1)}si=LVW.get(x.id)}
  let out;try{out=r(st)[0]||{}}catch(err){out={html:""}}box.innerHTML=out.html||"";if(si>=0)box.dataset.si=si;box.querySelectorAll("svg.ink g[stroke] :is(path,circle,ellipse,rect,line,polyline)").forEach(n=>n.setAttribute("pathLength","1"));
  if(run&&out.init)inits.push(()=>{try{out.init(box)}catch(err){}});else if(exec&&out.init&&st.type!=="voeux"&&st.type!=="chiffres"){try{out.init(box)}catch(err){}}});return inits}

/* compteur des chiffres animés */
function lvCount(root){if(!root)return;root.querySelectorAll(".lv-ch-v").forEach(n=>{const raw=n.dataset.v||"";const m=raw.match(/^([^0-9]*)([0-9][0-9\s\u202f.]*)(?:,([0-9]+))?(.*)$/);if(!m){n.textContent=raw;return}
 const intS=m[2].replace(/[\s\u202f.]/g,""),dec=m[3]||"",sep=/[\s\u202f]/.test(m[2])?"\u202f":(/\./.test(m[2])&&!dec?".":"");const target=parseFloat(intS+(dec?"."+dec:""));if(!isFinite(target)){n.textContent=raw;return}
 const fmt=v=>{let [i,d]=v.toFixed(dec.length).split(".");if(sep)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,sep);return m[1]+i+(dec?","+d:"")+m[4]};
 const el=n.closest(".lv-e");const delay=el?parseFloat(getComputedStyle(el).getPropertyValue("--ad"))||0:0;const dur=1600;n.textContent=fmt(0);
 const t0=performance.now()+delay*1000;const step=t=>{if(!n.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/dur));n.textContent=fmt(target*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);else n.textContent=raw};requestAnimationFrame(step)})}

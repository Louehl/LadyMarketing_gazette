/* ===== Mise en page libre : éditeur façon Canva (ouvert depuis le studio) ===== */
function lvEditor(){
const CFG=D.__lvedit||{};
document.body.classList.add("lvedit");document.body.classList.remove("loading");
const send=m=>{try{parent.postMessage({gz:1,...m},"*")}catch(x){}};
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>"e"+Math.random().toString(36).slice(2,9);
const MOIS=String((D.accueil||{}).mois||"").trim();
const starter=()=>[
 {id:uid(),fond:{tex:"parchemin"},els:[
  {id:uid(),t:"picto",p:"cachet",x:195,y:96,w:110,h:110},
  {id:uid(),t:"texte",sty:"capitales",html:"Les chroniques de",al:"center",x:40,y:248,w:420},
  {id:uid(),t:"texte",html:"Lady Marketing",f:"great",s:66,c:"#E71C7C",al:"center",lh:1.1,x:20,y:276,w:460},
  {id:uid(),t:"forme",k:"ligne",bc:"#c9a24e",bw:2,x:170,y:372,w:160,h:12},
  {id:uid(),t:"texte",html:"Édition "+(/^[aeiouyàâéèêîôûh]/i.test(MOIS)?"d’":"de ")+(MOIS||"janvier"),f:"playfair",s:21,i:1,c:"#2D3F58",al:"center",lh:1.2,x:40,y:398,w:420}]},
 {id:uid(),fond:{tex:"creme"},els:[
  {id:uid(),t:"texte",sty:"calligraphie",html:"Chers lecteurs,",al:"left",x:44,y:56,w:412},
  {id:uid(),t:"texte",html:"Cliquez deux fois sur ce texte pour l’écrire. Glissez-le où vous voulez, tirez sur les poignées pour l’élargir ou l’agrandir.",sty:"paragraphe",al:"left",x:44,y:130,w:412}]},
 {id:uid(),fond:{tex:"creme"},els:[]}];
let L=clone(D.livre&&Array.isArray(D.livre.pages)&&D.livre.pages.length?D.livre:{actif:false,numeros:true,pages:starter()});
if(L.numeros===undefined)L.numeros=true;
const fixStyles=()=>{L.styles=L.styles||{};Object.entries(LVSDEF).forEach(([k,v])=>{if(!L.styles[k])L.styles[k]=clone(v)});LVS=L.styles};fixStyles();let styEdit=null;
L.pages.forEach(p=>{p.id=p.id||uid();p.els=p.els||[];p.fond=p.fond||{tex:"creme"}});
let cur=Math.max(0,Math.min(+CFG.page||0,L.pages.length-1)),selId=null,editing=null,Z=1,ZF=1,panTab="textes",blocForm=false,pickFor=null;
const U=[],RU=[];
const P=()=>L.pages[cur],byId=id=>P().els.find(x=>x.id===id),SEL=()=>selId?byId(selId):null;
const NAMES=CFG.names||{};
const PAL=["#E71C7C","#b01562","#FCE7F0","#2D3F58","#1f2c40","#D5DAE3","#ffffff","#000000","#c9a24e","#8a6d3b","#f6ecd6","#7b3fe4","#2a9d8f","#f4a261"];
/* ---------- interface ---------- */
const app=document.createElement("div");app.id="lvApp";
app.innerHTML=`<div class="lvT"><button class="lvb" id="lvBack" type="button">← Studio</button><b class="lvTi">Mise en page libre</b>
<button class="lvb ic" id="lvUndo" type="button" title="Annuler (Ctrl+Z)" disabled>↶</button><button class="lvb ic" id="lvRedo" type="button" title="Rétablir (Ctrl+Maj+Z)" disabled>↷</button>
<span class="lvSp"></span><span id="lvSave" aria-live="polite"></span>
<label class="lvAct" title="Quand c’est coché, vos lecteurs voient ces pages (après « Publier » dans le studio)"><input type="checkbox" id="lvOn"><span>Utiliser ces pages dans la gazette</span></label>
<button class="lvb main" id="lvPv" type="button">▶ Aperçu du livre</button></div>
<div class="lvB"><nav class="lvRail" id="lvRail">
<button type="button" data-t="textes"><i>T</i>Textes</button><button type="button" data-t="pictos"><i>✿</i>Pictos</button><button type="button" data-t="images"><i>▣</i>Images</button><button type="button" data-t="formes"><i>◆</i>Formes</button><button type="button" data-t="blocs"><i>☑</i>Blocs</button><button type="button" data-t="fond"><i>▤</i>Fond</button></nav>
<aside class="lvPan" id="lvPan"></aside>
<main class="lvM"><div class="lvCtx" id="lvCtx"></div><div class="lvWs" id="lvWs"><div class="lvSpread" id="lvSpread"></div></div>
<div class="lvBot"><div class="lvPages" id="lvPages"></div><div class="lvZm"><button type="button" class="lvb ic" id="lvZo" title="Dézoomer">−</button><span id="lvZv">100 %</span><button type="button" class="lvb ic" id="lvZi" title="Zoomer">+</button><button type="button" class="lvb sm" id="lvZf">Ajuster</button></div></div></main></div>
<div class="lvPop" id="lvPop" hidden></div><div class="lvToast" id="lvToast"></div><input type="file" id="lvFile" accept="image/*" hidden>`;
document.body.appendChild(app);
const q=s=>app.querySelector(s),qa=s=>[...app.querySelectorAll(s)];
const toast=t=>{const m=q("#lvToast");m.textContent=t;m.classList.add("on");clearTimeout(m._t);m._t=setTimeout(()=>m.classList.remove("on"),2400)};
/* ---------- historique et sauvegarde ---------- */
let sendT;
const flush=()=>{clearTimeout(sendT);send({t:"lv",livre:clone(L)});q("#lvSave").textContent="✓ Enregistré"};
const save=()=>{q("#lvSave").textContent="Enregistrement…";clearTimeout(sendT);sendT=setTimeout(flush,350)};
const snap=()=>{U.push(JSON.stringify({L,cur}));if(U.length>80)U.shift();RU.length=0;btns()};
const btns=()=>{q("#lvUndo").disabled=!U.length;q("#lvRedo").disabled=!RU.length};
const restore=s=>{const o=JSON.parse(s);L=o.L;fixStyles();cur=Math.min(o.cur,L.pages.length-1);selId=null;editing=null;full();save()};
const undo=()=>{if(editing)endEdit();const s=U.pop();if(!s)return;RU.push(JSON.stringify({L,cur}));restore(s);btns()};
const redo=()=>{const s=RU.pop();if(!s)return;U.push(JSON.stringify({L,cur}));restore(s);btns()};
const act=fn=>{snap();fn();changed()};
const changed=()=>{renderPage();renderCtx();thumb(cur);if(blocForm&&!SEL())closeBlocForm();save()};
q("#lvUndo").onclick=undo;q("#lvRedo").onclick=redo;
if(CFG.only){L.actif=true;const lb=q(".lvAct");if(lb)lb.remove();const bk=q("#lvBack");if(bk)bk.remove()}
if(q("#lvOn"))q("#lvOn").checked=!!L.actif;if(q("#lvOn"))q("#lvOn").onchange=ev=>{act(()=>{L.actif=ev.target.checked});toast(L.actif?"Vos lecteurs verront ces pages dès que vous aurez cliqué sur « Publier »":"La gazette garde sa mise en page en blocs")};
if(q("#lvBack"))q("#lvBack").onclick=()=>{if(editing)endEdit();flush();send({t:"lvclose"})};
q("#lvPv").onclick=()=>{if(editing)endEdit();flush();send({t:"lvpv",page:cur})};
/* ---------- rendu de la page ---------- */
const ws=q("#lvWs"),spread=q("#lvSpread");
const facing=i=>i===0?-1:(i%2===1?i+1:i-1);
const isLeft=i=>i>0&&i%2===1;
function full(){renderSpread();renderPage();renderCtx();renderPan();renderThumbs()}
function renderSpread(){const f=facing(cur),left=isLeft(cur);
 const faceHTML=f<0?`<div class="lvFace end" title="Intérieur de la couverture"><div class="lv-endp"></div></div>`:(f<L.pages.length?`<div class="lvFace" data-go="${f}" title="Aller à la page ${f+1}"><div class="lvFaceIn"></div><span class="lvFaceN">Page ${f+1}</span></div>`:`<div class="lvFace add" data-add="1"><span>＋ Ajouter la page ${f+1}</span></div>`);
 const me=`<div class="lvPwBox" id="lvPwBox"><div class="lvPw" id="lvPw"><div class="book single lvEdBook" style="--pw:500px;--ph:700px"><div class="pg pg-r ${left?"lvLeft":""}"><div class="pc dark bg-blanc lv-pc" id="lvPc"></div></div></div><div class="lvOv" id="lvOv"></div></div><span class="lvPgN">Page ${cur+1}</span></div>`;
 spread.innerHTML=left?me+faceHTML:faceHTML+me;spread.classList.toggle("left",left);
 const fi=spread.querySelector(".lvFaceIn");if(fi){fi.innerHTML=`<div class="book single lvEdBook" style="--pw:500px;--ph:700px"><div class="pg pg-r"><div class="pc dark bg-blanc lv-pc">${lvPageHTML(L.pages[f])}</div></div></div>`;lvFillBlocs(fi,L.pages[f],false)}
 spread.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>goPage(+b.dataset.go));
 spread.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addPage(cur+1));
 fit();bindCanvas()}
let lastWH="";function fit(){const box=q("#lvPwBox");if(!box)return;ws.classList.toggle("zoomed",ZF>1);const W=ws.clientWidth-80,H=ws.clientHeight-90;const base=Math.max(.2,Math.min(H/700,(W-24)/1000));Z=base*ZF;
 const pw=q("#lvPw");pw.style.transform=`scale(${Z})`;box.style.width=500*Z+"px";box.style.height=700*Z+"px";app.style.setProperty("--iz",1/Z);
 spread.querySelectorAll(".lvFace").forEach(f=>{f.style.width=500*Z+"px";f.style.height=700*Z+"px";const fi=f.querySelector(".lvFaceIn");if(fi)fi.style.transform=`scale(${Z})`});
 q("#lvZv").textContent=Math.round(ZF*100)+" %";drawSel()}
addEventListener("resize",()=>fit());try{let roT;new ResizeObserver(()=>{const k=ws.clientWidth+"x"+ws.clientHeight;if(k===lastWH)return;lastWH=k;cancelAnimationFrame(roT);roT=requestAnimationFrame(()=>fit())}).observe(ws)}catch(err){}
q("#lvZi").onclick=()=>{ZF=Math.min(3,ZF+.25);fit()};q("#lvZo").onclick=()=>{ZF=Math.max(.5,ZF-.25);fit()};q("#lvZf").onclick=()=>{ZF=1;fit()};
function renderPage(){const pc=q("#lvPc");if(!pc)return;if(editing)return;pc.innerHTML=lvPageHTML(P(),{edit:1});lvFillBlocs(pc,P(),false,true);
 pc.querySelectorAll(".lv-bloc-in").forEach(b=>b.querySelectorAll("input,textarea,button,select").forEach(x=>{x.tabIndex=-1}));
 measure();mmApply();if(cropId){const cd=dom(cropId);if(cd)cd.classList.add("lv-cropping")}drawSel();pc.querySelectorAll("img").forEach(im=>{if(!im.complete)im.addEventListener("load",()=>{measure();drawSel()},{once:true})})}
function mmApply(){const M=window.__mmShow;if(!M)return;const d=dom(M.id);if(!d)return;const sds=[...d.querySelectorAll(".mm-sd")];if(!sds.length)return;const k=Math.min(M.k,sds.length-1);sds.forEach((n,i)=>n.classList.toggle("on",i===k));const ct=d.querySelector(".mm-ct");if(ct)ct.textContent=`${k+1} / ${sds.length}`}
function measure(){const pc=q("#lvPc");if(!pc)return;P().els.forEach(x=>{if(AUTO(x.t)){const d=pc.querySelector(`.lv-e[data-id="${x.id}"]`);if(d)x.h=Math.round(d.offsetHeight)}})}
const dom=id=>q(`#lvPc .lv-e[data-id="${id}"]`);
/* ---------- sélection ---------- */
const HS=["nw","n","ne","e","se","s","sw","w"];const AUTO=t=>t==="texte"||t==="bloc"||t==="signature"||t==="chiffre",TXL=t=>t==="texte"||t==="signature"||t==="chiffre";
function drawSel(guides){const ov=q("#lvOv");if(!ov)return;const x=SEL();let h="";
 if(x){const auto=AUTO(x.t);const hs=TXL(x.t)?(x.sty?["e","w"]:["nw","ne","se","sw","e","w"]):(x.t==="bloc"?["nw","ne","se","sw","e","w"]:(x.t==="forme"&&x.k==="ligne"?["e","w"]:HS));
  h+=`<div class="lvSel${editing?" ed":""}${cropId===x.id?" crop":""}" style="left:${x.x}px;top:${x.y}px;width:${x.w}px;height:${x.h||10}px;transform:rotate(${x.r||0}deg)">${editing||cropId===x.id?"":hs.map(k=>`<i class="lvH ${k}" data-h="${k}"></i>`).join("")+(x.t==="bloc"?"":`<i class="lvH rot" data-h="rot" title="Faire pivoter"></i>`)}</div>`}
 (guides||[]).forEach(g=>{h+=g.v!==undefined?`<i class="lvG v" style="left:${g.v}px"></i>`:`<i class="lvG h" style="top:${g.h}px"></i>`});
 ov.innerHTML=h}
let cropId=null;
const cropImg=x=>{const d=dom(x.id);if(!d)return null;return x.t==="bloc"?d.querySelector(".meme img"):d.querySelector("img.lv-img")};
const canCrop=x=>x&&((x.t==="bloc"&&(x.story||{}).type==="meme"&&(x.story||{}).image)||(x.t==="image"&&x.src&&x.fit!=="contain"));
function cropApply(x){const im=cropImg(x);if(!im)return;const o=x.t==="bloc"?x.story:x;const px=o.px??50,py=o.py??(x.t==="bloc"?28:50),iz=+o.iz||1;im.style.objectPosition=`${px}% ${py}%`;if(x.t==="bloc"){im.style.transform=iz>1?`scale(${iz})`:"";im.style.transformOrigin=`${px}% ${py}%`}}
function startCrop(id){const x=byId(id);if(!canCrop(x))return;cropId=id;const d=dom(id);if(d)d.classList.add("lv-cropping");toast(x.t==="bloc"?"Glissez la photo pour la recadrer · molette pour zoomer · Échap pour terminer":"Glissez la photo pour la recadrer · Échap pour terminer");drawSel()}
function endCrop(){if(!cropId)return;const d=dom(cropId);if(d)d.classList.remove("lv-cropping");cropId=null;drawSel()}
function select(id){if(cropId&&cropId!==id)endCrop();if(editing&&editing!==id)endEdit();selId=id;blocForm=false;drawSel();renderCtx();if(panTab==="bloc")renderPan()}
/* ---------- géométrie ---------- */
const pt=ev=>{const r=q("#lvPw").getBoundingClientRect();return{x:(ev.clientX-r.left)/Z,y:(ev.clientY-r.top)/Z}};
const rot=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return{x:v.x*c-v.y*s,y:v.x*s+v.y*c}};
function cands(skip){const V=[0,250,500,40,460],H=[0,350,700,40,660];P().els.forEach(o=>{if(o.id===skip||o.r)return;V.push(o.x,o.x+o.w/2,o.x+o.w);const h=o.h||0;H.push(o.y,o.y+h/2,o.y+h)});return{V,H}}
function snap1(vals,C,thr){let best=null;vals.forEach((v,i)=>C.forEach(c=>{const d=c-v;if(Math.abs(d)<=thr&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,c,i}}));return best}
let op=null;
function bindCanvas(){const pw=q("#lvPw");if(!pw)return;
 pw.addEventListener("pointerdown",down);
 pw.addEventListener("dblclick",ev=>{if(window.__lvTest)return;const e=(document.elementsFromPoint(ev.clientX,ev.clientY).find(n=>n.closest&&n.closest("#lvPc .lv-e"))||{closest:()=>null}).closest(".lv-e");if(!e)return;const x=byId(e.dataset.id);if(!x)return;const pim=cropImg(x),pr=pim&&pim.getBoundingClientRect(),onPhoto=!!pr&&ev.clientX>=pr.left&&ev.clientX<=pr.right&&ev.clientY>=pr.top&&ev.clientY<=pr.bottom;if(canCrop(x)&&(x.t==="image"||onPhoto)){select(x.id);startCrop(x.id);return}if(x.t==="texte")startEdit(x.id,ev);else if(x.t==="bloc"){openBlocForm()}else if(x.t==="image"){pickImage(x.id)}else if(x.t==="picto"){pickFor=x.id;setTab("pictos")}})}
function down(ev){if(window.__lvTest)return;if(ev.button!==0)return;closePop();const h=ev.target.closest("[data-h]");
 if(cropId&&!h){const cx=byId(cropId),cd=dom(cropId);if(cx&&cd&&cd.contains(ev.target)){ev.preventDefault();const o=cx.t==="bloc"?cx.story:cx;snap();op={k:"crop",p0:pt(ev),px0:o.px??50,py0:o.py??(cx.t==="bloc"?28:50),moved:false};capture(ev);return}endCrop()}
 if(editing){const ed=dom(editing);if(ed&&ed.contains(ev.target))return;endEdit()}
 const p0=pt(ev);
 if(h){const x=SEL();if(!x)return;ev.preventDefault();snap();op={k:h.dataset.h,x0:clone(x),p0,moved:false};
  if(op.k==="rot"){op.c={x:x.x+x.w/2,y:x.y+(x.h||0)/2}}
  capture(ev);return}
 const e=ev.target.closest(".lv-e");if(!e){select(null);return}
 const id=e.dataset.id;if(id!==selId)select(id);const x=SEL();if(!x)return;ev.preventDefault();
 op={k:"move",x0:clone(x),p0,moved:false,snapped:false};capture(ev)}
addEventListener("wheel",ev=>{if(!cropId)return;const x=byId(cropId);if(!x||x.t!=="bloc")return;const d=dom(cropId);if(!d||!d.contains(ev.target))return;ev.preventDefault();const o=x.story;if(!o._zs){snap();o._zs=1}o.iz=Math.round(Math.max(.6,Math.min(3,(+o.iz||1)+(ev.deltaY<0?.06:-.06)))*100)/100;cropApply(x);clearTimeout(o._zt);o._zt=setTimeout(()=>{delete o._zs;delete o._zt;changed();startCropMark()},400)},{passive:false});
const startCropMark=()=>{const d=cropId&&dom(cropId);if(d)d.classList.add("lv-cropping")};
function capture(ev){const pw=q("#lvPw");try{pw.setPointerCapture(ev.pointerId)}catch(x){}
 const mv=e=>move(e),up=e=>{pw.removeEventListener("pointermove",mv);pw.removeEventListener("pointerup",up);pw.removeEventListener("pointercancel",up);end(e)};
 pw.addEventListener("pointermove",mv);pw.addEventListener("pointerup",up);pw.addEventListener("pointercancel",up)}
function move(ev){if(!op)return;const x=SEL();if(!x)return;const p=pt(ev),dx=p.x-op.p0.x,dy=p.y-op.p0.y;
 if(!op.moved&&Math.hypot(dx,dy)*Z<3)return;if(!op.moved){op.moved=true;if(op.k==="move")snap()}
 if(op.k==="crop"){const o=x.t==="bloc"?x.story:x;const k=150/Math.max(60,x.w);o.px=Math.round(Math.max(0,Math.min(100,op.px0-dx*k)));o.py=Math.round(Math.max(0,Math.min(100,op.py0-dy*k)));cropApply(x);return}
 const o=op.x0,thr=6/Z,G=[];
 if(op.k==="move"){let nx=o.x+dx,ny=o.y+dy;if(!ev.altKey){const C=cands(x.id),h=o.h||0;
   const sx=snap1([nx,nx+o.w/2,nx+o.w],C.V,thr);if(sx){nx+=sx.d;G.push({v:sx.c})}
   const sy=snap1([ny,ny+h/2,ny+h],C.H,thr);if(sy){ny+=sy.d;G.push({h:sy.c})}}
  if(ev.shiftKey){if(Math.abs(dx)>Math.abs(dy))ny=o.y;else nx=o.x}
  x.x=Math.round(nx);x.y=Math.round(ny)}
 else if(op.k==="rot"){let a=Math.atan2(p.y-op.c.y,p.x-op.c.x)*180/Math.PI+90;if(ev.shiftKey)a=Math.round(a/15)*15;else{const s=Math.round(a/45)*45;if(Math.abs(a-s)<4)a=s}a=((a+540)%360)-180;x.r=Math.round(a*10)/10;q("#lvSave").textContent=Math.round(x.r)+"°"}
 else{const k=op.k,sx=k.includes("e")?1:k.includes("w")?-1:0,sy=k.includes("s")?1:k.includes("n")?-1:0,a=(o.r||0)*Math.PI/180;
  const d=rot({x:dx,y:dy},-a);let w=o.w+sx*d.x,hh=(o.h||1)+sy*d.y;
  const corner=sx&&sy,ratio=(o.t==="image"||o.t==="picto"||o.t==="bloc"||TXL(o.t))?!ev.shiftKey:ev.shiftKey;
  if(corner&&ratio){const k2=Math.max(.05,((o.w+sx*d.x)/o.w+((o.h||1)+sy*d.y)/(o.h||1))/2);w=o.w*k2;hh=(o.h||1)*k2}
  if(!o.r&&!ev.altKey&&!(corner&&ratio)){const C=cands(x.id);
   if(sx){const ed=sx>0?o.x+w:o.x+o.w-w,s1=snap1([ed],C.V,thr);if(s1){w+=sx>0?s1.d:-s1.d;G.push({v:s1.c})}}
   if(sy){const ed=sy>0?o.y+hh:o.y+(o.h||1)-hh,s1=snap1([ed],C.H,thr);if(s1){hh+=sy>0?s1.d:-s1.d;G.push({h:s1.c})}}}
  w=Math.max(12,w);hh=Math.max(o.t==="forme"&&o.k==="ligne"?6:12,hh);
  if(o.t==="bloc"){if(corner){x.z=Math.max(.25,Math.min(2,Math.round((o.z||1)*(w/o.w)*100)/100))}x.w=Math.round(w)}
  else if(TXL(o.t)){if(corner){const k2=w/o.w;x.s=Math.max(4,Math.round(o.s*k2*10)/10)}x.w=Math.round(w)}
  else{x.w=Math.round(w);if(!(o.t==="bloc"||(o.t==="forme"&&o.k==="ligne")))x.h=Math.round(hh)}
  const sh={x:sx*(x.w-o.w)/2,y:sy*(AUTO(x.t)?0:(x.h-(o.h||1)))/2},sr=rot(sh,a);
  const cx=o.x+o.w/2+sr.x,cy=o.y+(o.h||0)/2+sr.y;x.x=Math.round(cx-x.w/2);if(!AUTO(x.t))x.y=Math.round(cy-x.h/2);else x.y=Math.round(cy-(o.h||0)/2)}
 live(x);drawSel(G)}
function live(x){const d=dom(x.id);if(!d)return;d.style.left=x.x+"px";d.style.top=x.y+"px";d.style.width=x.w+"px";if(!AUTO(x.t))d.style.height=x.h+"px";
 d.firstElementChild.style.transform=x.r?`rotate(${x.r}deg)`:"";const tx=d.querySelector(".lv-tx");if(tx)tx.style.fontSize=x.s+"px";const bi=d.querySelector(".lv-bloc-in");if(bi){bi.style.zoom=x.z||1;bi.style.setProperty("--bz",x.z||1);bi.classList.toggle("lv-sm",(x.z||1)<.8)}if(AUTO(x.t))x.h=d.offsetHeight}
function end(){if(!op)return;const moved=op.moved;op=null;if(moved){q("#lvSave").textContent="";changed()}else{U.pop();btns();drawSel()}}
/* ---------- édition du texte ---------- */
function startEdit(id,ev){const x=byId(id);if(!x||x.t!=="texte")return;select(id);snap();editing=id;const d=dom(id);const tx=d.querySelector(".lv-tx");
 tx.contentEditable="true";tx.focus();try{document.execCommand("styleWithCSS",false,true)}catch(err){}
 let r=null;if(ev&&document.caretRangeFromPoint)r=document.caretRangeFromPoint(ev.clientX,ev.clientY);const s=getSelection();s.removeAllRanges();
 if(r&&tx.contains(r.startContainer))s.addRange(r);else{const rr=document.createRange();rr.selectNodeContents(tx);s.addRange(rr)}
 tx.oninput=()=>{x.html=lvSan(tx.innerHTML);x.h=d.offsetHeight;drawSel();save()};
 tx.onpaste=e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");document.execCommand("insertText",false,t)};
 drawSel();renderCtx()}
function endEdit(){const id=editing;if(!id)return;const x=byId(id),d=dom(id);editing=null;if(d){const tx=d.querySelector(".lv-tx");tx.contentEditable="false";if(x){x.html=lvSan(tx.innerHTML);if(!tx.textContent.trim()&&!/<br/i.test(x.html)){P().els=P().els.filter(o=>o.id!==id);selId=null}}}
 getSelection().removeAllRanges();changed()}
const hasSel=()=>{if(!editing)return false;const s=getSelection();return s.rangeCount&&!s.isCollapsed&&dom(editing).contains(s.anchorNode)};
function cmd(c,v){const d=dom(editing);if(!d)return;d.querySelector(".lv-tx").focus();document.execCommand("styleWithCSS",false,true);document.execCommand(c,false,v);const x=byId(editing);x.html=lvSan(d.querySelector(".lv-tx").innerHTML);x.h=d.offsetHeight;drawSel();save()}
/* ---------- ajout d'éléments ---------- */
function add(o,keepPos){act(()=>{o.id=uid();if(!keepPos){o.x=Math.round(250-o.w/2);o.y=Math.round(350-(o.h||40)/2)}
  const n=P().els.filter(e=>Math.abs(e.x-o.x)<3&&Math.abs(e.y-o.y)<3).length;o.x+=n*14;o.y+=n*14;P().els.push(o);selId=o.id});
 renderCtx();return o}
const STX={titre:["Votre titre","center",420],soustitre:["Un sous-titre élégant","center",400],paragraphe:["Écrivez ici votre texte. Cliquez deux fois pour le modifier.","left",380],citation:["« Rien n’échappe à votre Lady. »","center",400],calligraphie:["Très chère Lady","center",420],etiquette:["Exclusif","center",120],journal:["Lady Marketing","center",440],capitales:["Les chroniques","center",400],legende:["Légende de la photo","center",300]};
const usesOf=k=>L.pages.reduce((n,p)=>n+p.els.filter(x=>x.t==="texte"&&x.sty===k).length,0);
const stPrev=(st,txt,max)=>`<span style="font-family:${(LVFONTS[st.f]||LVFONTS.rubik)[1]};font-size:${Math.min(max||26,Math.max(11,st.s*.6))}px;font-weight:${st.b?700:400};font-style:${st.i?"italic":"normal"};${st.u?"text-decoration:underline;":""}${st.up?"text-transform:uppercase;":""}letter-spacing:${(st.ls||0)/100}em;color:${st.bg&&st.c==="#ffffff"?"#fff":st.c};${st.bg?`background:${st.bg};padding:3px 10px;border-radius:${Math.min(99,st.rad||0)}px;`:""}">${e(txt)}</span>`;
const detach=x=>{if(!x||!x.sty)return;const st=lvStyle(x.sty)||{};const nm=st.n||"";LVTP.forEach(p=>{if(st[p]!==undefined)x[p]=st[p];else delete x[p]});delete x.sty;toast(`Ce texte n’utilise plus le style « ${nm} »`)};
const DECOS={baroque:{n:"Cadre baroque doré",src:"visuels/cadres/cadre-baroque.webp",w:420,h:526},ovale:{n:"Cadre ovale fleuri",src:"visuels/cadres/cadre-ovale.webp",w:220,h:283},bandeau:{n:"Bandeau ruban bordeaux",src:"visuels/cadres/bandeau.svg",w:420,h:85}};
const FORMES={rect:{n:"Rectangle",o:{t:"forme",k:"rect",bg:"#FCE7F0",w:220,h:140}},arr:{n:"Carte arrondie",o:{t:"forme",k:"rect",bg:"#ffffff",rad:18,sh:1,w:220,h:150}},
 rond:{n:"Rond",o:{t:"forme",k:"rond",bg:"#E71C7C",w:140,h:140}},ligne:{n:"Ligne",o:{t:"forme",k:"ligne",bc:"#2D3F58",bw:2,w:220,h:12}},
 cadre:{n:"Cadre",o:{t:"forme",k:"rect",bc:"#c9a24e",bw:2,w:260,h:180}},pill:{n:"Pastille",o:{t:"forme",k:"rect",bg:"#2D3F58",rad:99,w:200,h:44}},
 pointil:{n:"Cadre pointillé",o:{t:"forme",k:"rect",bc:"#E71C7C",bw:2,pt:1,rad:14,w:260,h:160}}};
const TYPES=CFG.types||{};
const BDESC={sondage:"Vos collègues votent, vous voyez leurs noms dans les statistiques",ragots:"Un message arrive directement dans le studio",chiffres:"Les chiffres montent tout seuls à l’ouverture",evolutions:"Qui évolue vers quel service",portraits:"Photos des nouveaux talents, qui s’ouvrent au clic",quiz:"Une question, la bonne réponse se révèle",enquete:"Qui est le coupable ? Les lecteurs votent",test:"Test de personnalité avec résultats",horoscope:"Les prédictions des 12 signes",meme:"Une image drôle et deux réactions",cartes:"Des cartes à retourner",agenda:"Les dates à retenir",potin:"Un potin caché derrière un éventail, avec photos",anniversaires:"Les anniversaires du mois",voeux:"Grand titre animé et feu d’artifice",texte:"Titre et paragraphes, comme dans l’ancien studio",citation:"Une citation mise en valeur",photo:"Une photo avec légende",picto:"Un picto avec légende",couverture:"La lettre de couverture",fin:"Le mot de la fin"};
const BSKIP=new Set(["espace","chiffres","texte","citation","couverture","fin","photo","picto"]);const MINE=t=>!!TYPES[t]&&t!=="espace";
const BNOM={mystere:"Page mystère",finale:"Le mot de la fin",vraifaux:"Vrai ou faux",quiadit:"Qui a dit ça ?",chiffre:"Chiffre animé",chiffre3:"3 chiffres côte à côte",signature:"Signature de Lady Marketing",texte:"Texte / article",citation:"Citation",couverture:"Lettre de couverture",fin:"Petit mot de fin (simple)",chiffres:"Chiffres clés",agenda:"Agenda",anniversaires:"Anniversaires",cartes:"Cartes d’annonces",portraits:"Portraits des nouveaux",evolutions:"Promotions",sondage:"Sondage",quiz:"Quiz",test:"Test de personnalité",enquete:"Enquête : qui est coupable ?",horoscope:"Horoscope",meme:"Meme",potin:"Potin à l’éventail",ragots:"Boîte à ragots",voeux:"Vœux animés",photo:"Photo avec légende",picto:"Picto avec légende"};
const BICO={mystere:"🔒",finale:"🎆",vraifaux:"✅",quiadit:"🗣️",chiffre:"🔢",chiffre3:"📈",signature:"✒️",texte:"📝",citation:"❝",couverture:"💌",fin:"🎀",chiffres:"📊",agenda:"📅",anniversaires:"🎂",cartes:"🃏",portraits:"🖼️",evolutions:"🎖️",sondage:"🗳️",quiz:"❓",test:"🎭",enquete:"🔍",horoscope:"✨",meme:"😂",potin:"🤫",ragots:"💬",voeux:"🎆",photo:"📷",picto:"🌸"};
const BCATS=[{n:"Chiffres et infos",i:"📊",k:["chiffre","chiffre3","agenda","anniversaires","cartes"]},{n:"L’équipe",i:"👥",k:["portraits","evolutions"]},{n:"Jeux et votes",i:"🎲",k:["vraifaux","quiadit","sondage","quiz","test","enquete","horoscope","meme","potin"]},{n:"Messages des lecteurs",i:"💬",k:["ragots"]},{n:"Fêtes et fin",i:"🎉",k:["mystere","finale","voeux"]}];
const BCATM=[{n:"Textes",i:"✍️",k:["texte","citation","couverture","fin"]},{n:"Photos et pictos",i:"📷",k:["photo","picto"]},...BCATS];
BDESC.chiffre="Juste le chiffre qui monte et sa légende, sans cadre";BDESC.chiffre3="Trois chiffres animés alignés, prêts à modifier";BDESC.mystere="Une enveloppe scellée à ouvrir : la lettre secrète se dévoile";BDESC.finale="Un parchemin à dérouler, puis la gazette se scelle dans une pluie d’or";BDESC.vraifaux="Des affirmations à départager, carte par carte";BDESC.quiadit="Une phrase culte : trouvez qui l’a prononcée";BDESC.signature="Votre dévouée, Lady Marketing";BDESC.evolutions="Qui évolue vers quel service";

const BLOCS=Object.fromEntries(Object.entries(TYPES).filter(([k])=>!BSKIP.has(k)).map(([k,v])=>[k,{n:v.nom,d:BDESC[k]||"",w:k==="portraits"||k==="voeux"||k==="couverture"?440:(k==="sondage"?340:420)}]));
const BDEF=k=>{const s=(CFG.samples&&CFG.samples[k])||(CFG.defs&&CFG.defs[k])||{type:k};const o=clone(s);o.type=k;delete o.colle;delete o.duree;return o};
/* ---------- images ---------- */
let upN=0;const ups=new Map();
addEventListener("message",ev=>{const m=ev.data;if(!m||!m.gz)return;if(m.t==="lvupok"||m.t==="lvupko"){const cb=ups.get(m.id);if(cb){ups.delete(m.id);cb(m)}}});
function upload(file,at,replaceId){if(!file||!/^image\//.test(file.type)){toast("Ce fichier n’est pas une image");return}
 const id=++upN,tmp=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const k=im.naturalHeight/im.naturalWidth||1;let w=Math.min(320,im.naturalWidth),h=w*k;if(h>420){h=420;w=h/k}
  let x;if(replaceId){x=byId(replaceId);act(()=>{x.src=tmp})}else{x=add({t:"image",src:tmp,w:Math.round(w),h:Math.round(h),fit:"cover"},false);if(at){x.x=Math.round(at.x-x.w/2);x.y=Math.round(at.y-x.h/2);changed()}}
  toast("Envoi de l’image…");ups.set(id,m=>{const pg=L.pages.find(p=>p.els.includes(x));if(m.t==="lvupok"){x.src=m.url;toast("Image ajoutée")}else{toast(m.err||"L’image n’a pas pu être envoyée");if(pg&&!replaceId)pg.els=pg.els.filter(o=>o!==x)}changed()});send({t:"lvup",id,file})};im.src=tmp}
const pickImage=rid=>{const f=q("#lvFile");f.value="";f.onchange=()=>{if(f.files[0])upload(f.files[0],null,rid)};f.click()};
ws.addEventListener("dragover",ev=>{if([...(ev.dataTransfer.types||[])].includes("Files")){ev.preventDefault();ws.classList.add("drop")}});
ws.addEventListener("dragleave",()=>ws.classList.remove("drop"));
ws.addEventListener("drop",ev=>{ws.classList.remove("drop");const f=ev.dataTransfer.files&&ev.dataTransfer.files[0];if(!f)return;ev.preventDefault();const hit=document.elementsFromPoint(ev.clientX,ev.clientY).map(n=>n.closest&&n.closest("#lvPc .lv-image")).find(Boolean);if(hit&&byId(hit.dataset.id)){select(hit.dataset.id);upload(f,null,hit.dataset.id)}else upload(f,pt(ev))});
addEventListener("paste",ev=>{if(editing)return;const it=[...(ev.clipboardData||{}).items||[]].find(i=>i.type.startsWith("image/"));if(it){ev.preventDefault();upload(it.getAsFile())}});
const knownImgs=()=>{const s=new Set();const J=JSON.stringify([D.stories,L]);(J.match(/https:\/\/[^"\\]+?\.(?:jpe?g|png|webp|gif)/gi)||[]).forEach(u=>{if(!/\/picto\//.test(u))s.add(u)});return [...s].slice(0,40)};
/* ---------- import de la gazette actuelle ---------- */
function measureBloc(x){const m=document.createElement("div");m.className="lvMeas";m.innerHTML=`<div class="book single lvEdBook" style="--pw:500px;--ph:700px"><div class="pg pg-r"><div class="pc dark bg-blanc lv-pc"><div class="lv-pg">${lvEl(x)}</div></div></div></div>`;app.appendChild(m);lvFillBlocs(m,{els:[x]},false,true);const d=m.querySelector(".lv-e");const h=d?d.offsetHeight:200;m.remove();return h}
function importAll(auto){const S=(D.stories||[]).filter(st=>MINE(st.type));if(!S.length)return;
 const keep=auto?false:L.pages.some(p=>p.els.length)?confirm("Ajouter les pages de votre gazette actuelle après vos pages ?\n\n(OK = ajouter à la suite · Annuler = remplacer toutes les pages)"):false;
 snap();const fond=clone((P()&&P().fond)||{tex:"creme"});const out=[];let pgc=null,y=0;
 const np=()=>{pgc={id:uid(),fond:clone(fond),els:[]};out.push(pgc);y=44};
 S.forEach(st0=>{const st=clone(st0);delete st.colle;const full=st.type==="couverture"||st.type==="voeux"||st.type==="portraits";
  const x={id:uid(),t:"bloc",story:st,x:40,y:0,w:420,h:200};const h=measureBloc(x);x.h=h;
  if(full||!pgc||y+h>670){np()}if(full&&h<620){x.y=Math.round((700-h)/2)}else x.y=y;pgc.els.push(x);y+=h+22;if(full)pgc=null});
 if(keep)L.pages.push(...out);else L.pages=out;cur=keep?L.pages.length-out.length:0;selId=null;blocForm=false;
 renderThumbs();goPage(cur);save();toast(`${out.length} page${out.length>1?"s":""} créée${out.length>1?"s":""} à partir de votre gazette`)}
/* ---------- panneau de gauche ---------- */
q("#lvRail").onclick=ev=>{const b=ev.target.closest("[data-t]");if(!b)return;pickFor=null;setTab(b.dataset.t)};
function setTab(t){panTab=t;blocForm=false;styEdit=null;renderPan()}
const sw=(c,cls="")=>`<button type="button" class="lvSw ${cls}" data-c="${c}" style="background:${c==="none"?"":c}" title="${c==="none"?"Aucune":c}"></button>`;
function renderPan(){const pan=q("#lvPan");qa("#lvRail [data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===panTab&&!blocForm));
 if(blocForm){pan.innerHTML=blocFormHTML();bindBlocForm();return}
 let h="";
 if(panTab==="textes"&&styEdit&&L.styles[styEdit]){const st=L.styles[styEdit],n=usesOf(styEdit);
  h=`<button type="button" class="lvb sm" id="lvStX">← Retour</button><h3>Style « ${e(st.n)} »</h3><p class="lvHint">${n?`Utilisé par ${n} texte${n>1?"s":""}. Chaque changement s’applique à tous en même temps.`:"Aucun texte n’utilise encore ce style."}</p>
  <div class="lvStPrev">${stPrev(st,STX[styEdit]?STX[styEdit][0]:"Aperçu",40)}</div>
  <label class="lvF"><span>Police</span><select class="lvIn" data-sk="f">${Object.entries(LVFONTS).map(([k,v])=>`<option value="${k}"${st.f===k?" selected":""}>${v[0]}</option>`).join("")}</select></label>
  <label class="lvF"><span>Taille</span><input class="lvIn" type="number" min="6" max="200" data-sk="s" value="${st.s}"></label>
  <div class="lvF"><span>Mise en forme</span><div class="lvRow"><button type="button" class="lvb ic ${st.b?"on":""}" data-stg="b"><b>B</b></button><button type="button" class="lvb ic ${st.i?"on":""}" data-stg="i"><i>I</i></button><button type="button" class="lvb ic ${st.u?"on":""}" data-stg="u"><u>U</u></button><button type="button" class="lvb ic ${st.up?"on":""}" data-stg="up">AA</button></div></div>
  <div class="lvF"><span>Couleur du texte</span><div class="lvRow">${PAL.map(c=>sw(c,c===st.c?"on":"")).join("").replace(/class="lvSw/g,'data-sc="c" class="lvSw')}<input type="color" data-sk="c" value="${/^#[0-9a-f]{6}$/i.test(st.c||"")?st.c:"#2D3F58"}"></div></div>
  <div class="lvF"><span>Fond (pastille)</span><div class="lvRow">${sw("none","none").replace('class="lvSw','data-sc="bg" class="lvSw')}${PAL.map(c=>sw(c,c===st.bg?"on":"")).join("").replace(/class="lvSw/g,'data-sc="bg" class="lvSw')}</div></div>
  <label class="lvF"><span>Interligne</span><input class="lvIn" type="number" step=".05" min=".6" max="4" data-sk="lh" value="${st.lh??1.3}"></label>
  <label class="lvF"><span>Espacement des lettres</span><input class="lvIn" type="number" step="1" min="-5" max="60" data-sk="ls" value="${st.ls??0}"></label>
  <button type="button" class="lvb wide" id="lvStR">Revenir au style d’origine</button>`}
 else if(panTab==="textes"){h=`<h3>Textes</h3><p class="lvHint">Chaque type de texte suit ses propres règles (police, taille, couleur). Modifiez un style avec ✎ : tous les textes qui l’utilisent changent ensemble.</p><button type="button" class="lvAdd sig" data-sig="1"><span class="lvSigP">Votre dévouée,</span><span class="lvSigN">Lady Marketing</span><small>Signature de Lady Marketing</small></button>
  <h4>Styles de texte</h4>`+Object.entries(L.styles).map(([k,st])=>`<div class="lvStyR"><button type="button" class="lvAdd tx" data-sty="${k}" title="Ajouter un texte « ${e(st.n)} »">${stPrev(st,st.n)}<small>${(LVFONTS[st.f]||LVFONTS.rubik)[0]} · ${st.s} px${usesOf(k)?` · ${usesOf(k)} sur vos pages`:""}</small></button><button type="button" class="lvb ic" data-sed="${k}" title="Modifier le style « ${e(st.n)} »">✎</button></div>`).join("")}
 else if(panTab==="pictos"){const ks=[...new Set([...Object.keys(LIB),...BRI])];h=`<h3>${pickFor?"Remplacer le picto":"Pictos"}</h3><input class="lvIn" id="lvPs" placeholder="Rechercher un picto…"><div class="lvGrid" id="lvPg2">${ks.map(k=>`<button type="button" class="lvPic" data-p="${e(k)}" title="${e(NAMES[k]||k)}"><img src="${e(lvUrl(LIB[k]||("picto/"+k+".webp")))}" alt="" loading="lazy"></button>`).join("")}</div>`}
 else if(panTab==="images"){const ims=knownImgs();h=`<h3>Images</h3><button type="button" class="lvb main wide" id="lvUp">⬆ Importer une image</button><h4>Cadres photo</h4><p class="lvHint">Posez un cadre, puis glissez une photo dessus (ou double-cliquez).</p><div class="lvGrid fr">${Object.entries(LVMASKN).filter(([k])=>k).map(([k,n])=>`<button type="button" class="lvFr" data-fr="${k}" title="${n}"><span class="lvFrS">${lvInner({t:"image",m:k,w:60})}</span><small>${n}</small></button>`).join("")}</div><p class="lvHint">Vous pouvez aussi glisser une photo directement sur la page, ou la coller (Ctrl+V).</p>${ims.length?`<h4>Déjà utilisées</h4><div class="lvGrid im">${ims.map(u=>`<button type="button" class="lvPic im" data-u="${e(u)}"><img src="${e(u)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}`}
 else if(panTab==="formes"){h=`<h3>Formes</h3><h4>Cadres photo</h4><p class="lvHint">Posez un cadre puis glissez une photo dessus (ou double-cliquez).</p><div class="lvGrid fr">${Object.entries(LVMASKN).filter(([k])=>k).map(([k,n])=>`<button type="button" class="lvFr" data-fr="${k}" title="${n}"><span class="lvFrS">${lvInner({t:"image",m:k,w:60})}</span><small>${n}</small></button>`).join("")}</div><h4>Cadres décoratifs</h4><div class="lvGrid fm">${Object.entries(DECOS).map(([k,v])=>`<button type="button" class="lvShp" data-deco="${k}" title="${v.n}"><img src="${e(lvUrl(v.src))}" alt="" style="height:54px;width:auto"><small>${v.n}</small></button>`).join("")}</div><h4>Formes décoratives</h4><div class="lvGrid fm">`+Object.entries(FORMES).map(([k,v])=>`<button type="button" class="lvShp" data-f="${k}" title="${v.n}"><span class="sh ${k}"></span><small>${v.n}</small></button>`).join("")+`</div>`}
 else if(panTab==="blocs"){const mine=(D.stories||[]).map((st,i)=>[st,i]).filter(([st])=>MINE(st.type));
  const lab=st=>{const t=String(st.titre||st.kicker||st.question||st.texte||st.intro||"").replace(/<[^>]+>|[*_#>]/g," ").replace(/\s+/g," ").trim();return t.length>54?t.slice(0,52)+"…":t};
  const tile=(k,attr,sub)=>`<button type="button" class="lvBk" ${attr} data-q="${e((BNOM[k]||"")+" "+(sub||"")+" "+(BDESC[k]||"")).toLowerCase()}"><i>${BICO[k]||"▫"}</i><span><b>${e(BNOM[k]||(BLOCS[k]||{}).n||k)}</b><small>${e(sub||BDESC[k]||"")}</small></span></button>`;
  const cats=BCATS.map(c=>{const ks=c.k.filter(k=>k==="signature"||k==="chiffre"||k==="chiffre3"||BLOCS[k]);return ks.length?`<details class="lvCat" open><summary><span>${c.i}</span>${e(c.n)}<em>${ks.length}</em></summary>${ks.map(k=>k==="signature"?tile("signature",'data-sig="1"'):(k==="chiffre"||k==="chiffre3"?tile(k,`data-chf="${k}"`):tile(k,`data-b="${k}"`))).join("")}</details>`:""}).join("");
  const mineBy=BCATM.map(c=>{const it=mine.filter(([st])=>c.k.includes(st.type));return it.length?`<p class="lvSub">${c.i} ${e(c.n)}</p>${it.map(([st,i])=>tile(st.type,`data-mine="${i}"`,lab(st)||BNOM[st.type])).join("")}`:""}).join("");
  h=`<h3>Blocs</h3><input class="lvIn" id="lvBs" placeholder="🔍 Rechercher un bloc (ex. : sondage, chiffres…)">
  ${mine.length?`<details class="lvCat mine"><summary><span>📰</span>Ma gazette actuelle<em>${mine.length}</em></summary><button type="button" class="lvb main wide" id="lvImpAll">⇣ Importer toute ma gazette en pages</button>${mineBy}</details>`:""}
  ${cats}<p class="lvHint">Double-cliquez sur un bloc posé sur la page pour modifier son contenu.</p>`}
 else if(panTab==="fond"){const f=P().fond||{};h=`<h3>Fond de la page ${cur+1}</h3><div class="lvGrid tex">${Object.entries(LVTEX).map(([k,v])=>`<button type="button" class="lvTex${f.tex===k&&!f.img?" on":""}" data-tex="${k}"><span style="${lvBg({tex:k})}"></span><small>${v.n}</small></button>`).join("")}</div>
  <h4>Couleur libre</h4><div class="lvRow">${PAL.map(c=>sw(c)).join("")}<input type="color" id="lvFc" value="${f.c&&/^#[0-9a-f]{6}$/i.test(f.c)?f.c:"#ffffff"}" title="Autre couleur"></div>
  <h4>Image de fond</h4><div class="lvRow"><button type="button" class="lvb" id="lvFi">⬆ Choisir une image</button>${f.img?`<button type="button" class="lvb" id="lvFx">Retirer</button>`:""}</div>
  <h4>Toutes les pages</h4><button type="button" class="lvb wide" id="lvFall">Appliquer ce fond à toutes les pages</button>
  <label class="lvChk"><input type="checkbox" id="lvNum"${L.numeros!==false?" checked":""}> Afficher les numéros de page</label><h4>Support du livre</h4><div class="lvSup">${[["ancien","Livre ancien","Cuir, pages jaunies dorées sur tranche, table en bois"],["moderne","Livre moderne","Couverture rose, pages blanches"]].map(([k,n,d])=>`<button type="button" class="lvAdd bl${(L.support||"ancien")===k?" on":""}" data-sup="${k}"><b>${n}</b><small>${d}</small></button>`).join("")}</div><p class="lvHint">Visible dans l’aperçu du livre et dans la gazette.</p>`}
 pan.innerHTML=h;bindPan()}
function bindPan(){const pan=q("#lvPan");
 pan.querySelectorAll("[data-sig]").forEach(b=>b.onclick=()=>add({t:"signature",fo:"Votre dévouée,",nm:"Lady Marketing",d:"plume",f:"great",c:"#E71C7C",c2:"#2D3F58",al:"center",s:17,w:340,h:100}));
 pan.querySelectorAll("[data-sty]").forEach(b=>b.onclick=()=>{const k=b.dataset.sty,d=STX[k]||["Votre texte","center",380];add({t:"texte",sty:k,html:d[0],al:d[1],w:d[2]})});
 pan.querySelectorAll("[data-sed]").forEach(b=>b.onclick=()=>{styEdit=b.dataset.sed;renderPan()});
 if(styEdit){const st=L.styles[styEdit];const ap=()=>{renderSpread();renderPage();renderThumbs();renderCtx();save();const pv=pan.querySelector(".lvStPrev");if(pv)pv.innerHTML=stPrev(st,STX[styEdit]?STX[styEdit][0]:"Aperçu",40)};
  const bx=pan.querySelector("#lvStX");if(bx)bx.onclick=()=>{styEdit=null;renderPan()};
  pan.querySelectorAll("[data-sk]").forEach(i=>{i.addEventListener("focus",()=>snap(),{once:true});i.oninput=i.onchange=()=>{const k=i.dataset.sk;st[k]=i.type==="number"?+i.value:i.value;ap()}});
  pan.querySelectorAll("[data-stg]").forEach(b=>b.onclick=()=>{snap();const k=b.dataset.stg;st[k]=st[k]?0:1;b.classList.toggle("on",!!st[k]);ap()});
  pan.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{snap();const k=b.dataset.sc;st[k]=b.dataset.c==="none"?"":b.dataset.c;if(k==="bg"&&st.bg&&!st.rad)st.rad=99;pan.querySelectorAll(`[data-sc="${k}"]`).forEach(z=>z.classList.toggle("on",z===b));ap()});
  const rs=pan.querySelector("#lvStR");if(rs)rs.onclick=()=>{act(()=>{L.styles[styEdit]=clone(LVSDEF[styEdit])});renderThumbs();renderPan()}}
 pan.querySelectorAll(".lvPic[data-p]").forEach(b=>b.onclick=()=>{const k=b.dataset.p;if(pickFor&&byId(pickFor)){const x=byId(pickFor);act(()=>{x.p=k});pickFor=null;renderPan();return}add({t:"picto",p:k,w:120,h:120})});
 const ps=pan.querySelector("#lvPs");if(ps)ps.oninput=()=>{const v=ps.value.toLowerCase();pan.querySelectorAll(".lvPic[data-p]").forEach(b=>b.hidden=v&&!(b.title.toLowerCase().includes(v)||b.dataset.p.includes(v)))};
 pan.querySelectorAll("[data-fr]").forEach(b=>b.onclick=()=>{const k=b.dataset.fr;const sz={arche:[220,300],bulle:[260,220],polaroid:[220,260],timbre:[230,230],rect:[320,210],rectarr:[320,210],medaillon:[220,283]}[k]||[240,240];add({t:"image",src:"",m:k,w:sz[0],h:sz[1],fit:"cover"})});
 const up=pan.querySelector("#lvUp");if(up)up.onclick=()=>pickImage(null);
 pan.querySelectorAll(".lvPic[data-u]").forEach(b=>b.onclick=()=>{const im=new Image();im.onload=()=>{const k=im.naturalHeight/im.naturalWidth||1;let w=300,h=w*k;if(h>420){h=420;w=h/k}add({t:"image",src:b.dataset.u,w:Math.round(w),h:Math.round(h),fit:"cover"})};im.onerror=()=>add({t:"image",src:b.dataset.u,w:300,h:220,fit:"cover"});im.src=b.dataset.u});
 pan.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>add(clone(FORMES[b.dataset.f].o)));
 pan.querySelectorAll("[data-deco]").forEach(b=>b.onclick=()=>{const d=DECOS[b.dataset.deco];add({t:"image",src:d.src,fit:"contain",w:d.w,h:d.h})});
 const center=x=>{measure();x.y=Math.max(24,Math.round(350-(x.h||200)/2));renderPage();thumb(cur)};
 pan.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{const k=b.dataset.b;center(add({t:"bloc",story:BDEF(k),w:BLOCS[k].w,h:200}))});
 pan.querySelectorAll("[data-mine]").forEach(b=>b.onclick=()=>{const st=clone(D.stories[+b.dataset.mine]);delete st.colle;center(add({t:"bloc",story:st,w:(BLOCS[st.type]||{}).w||420,h:200}));toast("Bloc ajouté : modifiez-le sans toucher à l’ancienne gazette")});
 pan.querySelectorAll("[data-chf]").forEach(b=>b.onclick=()=>{const base={t:"chiffre",f:"playfair",s:44,c:"#E71C7C",c2:"#2D3F58",al:"center",w:150,an:"monte",av:"normal"};
  if(b.dataset.chf==="chiffre"){add({...base,v:"128",lg:"nouveaux avis",w:180});playPage();return}
  snap();const ys=300;[["128","nouveaux avis"],["35","recrues"],["4,8","note moyenne"]].forEach(([v,lg],i)=>{P().els.push({...clone(base),id:uid(),v,lg,x:20+i*157,y:ys,ad:i*.2})});selId=null;changed();playPage();toast("3 chiffres ajoutés : cliquez sur chacun pour le modifier")});
 const ia=pan.querySelector("#lvImpAll");if(ia)ia.onclick=importAll;
 const bs=pan.querySelector("#lvBs");if(bs)bs.oninput=()=>{const v=bs.value.trim().toLowerCase();pan.querySelectorAll(".lvBk").forEach(b=>b.hidden=!!v&&!b.dataset.q.includes(v));pan.querySelectorAll(".lvCat").forEach(d=>{const any=[...d.querySelectorAll(".lvBk")].some(b=>!b.hidden);d.hidden=!any;if(v&&any)d.open=true});pan.querySelectorAll(".lvSub").forEach(p=>{let n=p.nextElementSibling,any=false;while(n&&n.classList.contains("lvBk")){if(!n.hidden)any=true;n=n.nextElementSibling}p.hidden=!any})};
 pan.querySelectorAll("[data-tex]").forEach(b=>b.onclick=()=>act(()=>{P().fond={tex:b.dataset.tex}}));
 pan.querySelectorAll(".lvRow .lvSw:not([data-sc])").forEach(b=>b.onclick=()=>act(()=>{P().fond={c:b.dataset.c,tex:"",img:(P().fond||{}).img}}));
 const fc=pan.querySelector("#lvFc");if(fc)fc.onchange=()=>act(()=>{P().fond={c:fc.value,tex:"",img:(P().fond||{}).img}});
 const fi=pan.querySelector("#lvFi");if(fi)fi.onclick=()=>{const f=q("#lvFile");f.value="";f.onchange=()=>{const file=f.files[0];if(!file)return;const id=++upN;toast("Envoi de l’image…");ups.set(id,m=>{if(m.t==="lvupok"){act(()=>{P().fond={...(P().fond||{}),img:m.url}});renderPan()}else toast(m.err||"Envoi impossible")});send({t:"lvup",id,file})};f.click()};
 const fx=pan.querySelector("#lvFx");if(fx)fx.onclick=()=>{act(()=>{const f=P().fond||{};delete f.img});renderPan()};
 const fa=pan.querySelector("#lvFall");if(fa)fa.onclick=()=>{act(()=>{const f=clone(P().fond||{});L.pages.forEach(p=>p.fond=clone(f))});renderThumbs();toast("Fond appliqué à toutes les pages")};
 pan.querySelectorAll("[data-sup]").forEach(b=>b.onclick=()=>{act(()=>{L.support=b.dataset.sup});renderPan();toast(b.dataset.sup==="ancien"?"Support : livre ancien":"Support : livre moderne")});
 const nm=pan.querySelector("#lvNum");if(nm)nm.onchange=()=>act(()=>{L.numeros=nm.checked})}
/* formulaire des blocs interactifs */
function openBlocForm(){const x=SEL();if(!x||x.t!=="bloc")return;blocForm=true;renderPan()}
function closeBlocForm(){blocForm=false;renderPan()}
const BFSKIP=new Set(["colle","fond","duree","align","taille"]);
const SIGNS=["Bélier","Taureau","Gémeaux","Cancer","Lion","Vierge","Balance","Scorpion","Sagittaire","Capricorne","Verseau","Poissons"];
const pictoKeys=()=>[...new Set([...Object.keys(LIB),...BRI])];
function blocFormHTML(){const x=SEL();if(!x||x.t!=="bloc")return"";const st=x.story||{},F=((TYPES[st.type]||{}).f||[]).filter(f=>!BFSKIP.has(f.k));
 const fld=(f,o,path)=>{const k=f.k,l=f.l,t=f.t,v=o[k]??"",p=path+k;
  if(t==="area")return `<label class="lvF"><span>${e(l)}</span><textarea data-p="${p}" rows="4">${e(v)}</textarea></label>`;
  if(t==="bool")return `<label class="lvF lvChk"><input type="checkbox" data-p="${p}" data-bool="1"${v?" checked":""}> ${e(l)}</label>`;
  if(t==="select")return `<label class="lvF"><span>${e(l)}</span><select class="lvIn" data-p="${p}">${Object.entries(f.o||{}).map(([a,b])=>`<option value="${e(a)}"${String(v)===a?" selected":""}>${e(b)}</option>`).join("")}</select></label>`;
  if(t==="num"||t==="range")return `<label class="lvF"><span>${e(l)}</span><input class="lvIn" type="number" data-p="${p}" data-num="1" value="${e(v)}"${f.o&&f.o.min!==undefined?` min="${f.o.min}" max="${f.o.max}" step="${f.o.step||1}"`:""}></label>`;
  if(t==="picto")return `<label class="lvF"><span>${e(l)}</span><select class="lvIn" data-p="${p}"><option value="">Automatique / aucun</option>${pictoKeys().map(a=>`<option value="${e(a)}"${v===a?" selected":""}>${e(NAMES[a]||a)}</option>`).join("")}</select></label>`;
  if(t==="image")return `<div class="lvF"><span>${e(l)}</span><div class="lvImgF">${v?`<img src="${e(lvUrl(v))}" alt="">`:""}<button type="button" class="lvb sm" data-img="${p}">⬆ ${v?"Changer":"Choisir"} la photo</button>${v?`<button type="button" class="lvb sm" data-imgx="${p}">Retirer</button>`:""}</div></div>`;
  if(t==="signs"){const arr=Array.isArray(v)?v:[];return `<div class="lvF"><span>${e(l)}</span>${SIGNS.map((n,i)=>`<label class="lvF"><span>${n}</span><textarea data-p="${p}.${i}" rows="2">${e(arr[i]||"")}</textarea></label>`).join("")}</div>`}
  if(t==="list"){const arr=Array.isArray(v)?v:[],O=f.o||{};return `<div class="lvF"><span>${e(l)}</span>${arr.map((it,i)=>`<div class="lvLi"><div class="lvLiH"><b>${e(O.item||"Élément")} ${i+1}</b>${O.fixed?"":`<button type="button" class="lvb sm" data-del="${p}.${i}">Supprimer</button>`}</div>${(O.f||[]).map(sf=>fld(sf,it,`${p}.${i}.`)).join("")}</div>`).join("")}${O.fixed?"":`<button type="button" class="lvb sm" data-addl="${p}">＋ Ajouter ${O.item==="Citation"?"une citation":O.item==="Affirmation"?"une affirmation":(O.item?"("+e(O.item)+")":"")}</button>`}</div>`}
  return `<label class="lvF"><span>${e(l)}</span><input class="lvIn" data-p="${p}" value="${e(v)}"></label>`};
 return `<button type="button" class="lvb sm" id="lvBfX">← Retour</button><h3>${BICO[st.type]||""} ${e(BNOM[st.type]||(BLOCS[st.type]||{}).n||"Bloc")}</h3><p class="lvHint">Les changements s’affichent tout de suite sur la page.</p>${F.map(f=>fld(f,st,"")).join("")}`}
const getP=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);
function setP(o,p,v){const ks=p.split(".");let a=o;for(let i=0;i<ks.length-1;i++){if(a[ks[i]]==null)a[ks[i]]={};a=a[ks[i]]}a[ks[ks.length-1]]=v}
let bfT,bfSnap=false;
function bindBlocForm(){const pan=q("#lvPan"),x=SEL();if(!x)return;const st=x.story;
 const mmShow=k=>{window.__mmShow={id:x.id,k};mmApply()};
 pan.querySelectorAll("[data-p],[data-img],button").forEach(i=>{const p=i.dataset.p||i.dataset.img||i.dataset.del||Object.values(i.dataset)[0]||"";const m=/^suite\.(\d+)/.exec(p);const f=()=>mmShow(m?+m[1]+1:0);if(st.type==="meme"){i.addEventListener("focus",f);i.addEventListener("pointerdown",f)}});
 q("#lvBfX").onclick=closeBlocForm;
 const upd=()=>{clearTimeout(bfT);bfT=setTimeout(()=>{bfSnap=false;renderPage();thumb(cur);save()},250)};
 pan.querySelectorAll("[data-p]").forEach(i=>{const ev=i.tagName==="SELECT"||i.dataset.bool?"onchange":"oninput";i[ev]=()=>{if(!bfSnap){snap();bfSnap=true}setP(st,i.dataset.p,i.dataset.bool?i.checked:(i.dataset.num?(i.value===""?"":+i.value):i.value));upd()}});
 pan.querySelectorAll("[data-img]").forEach(b=>b.onclick=()=>{const f=q("#lvFile");f.value="";f.onchange=()=>{const file=f.files[0];if(!file)return;const id=++upN;toast("Envoi de l’image…");ups.set(id,m=>{if(m.t==="lvupok"){act(()=>setP(st,b.dataset.img,m.url));renderPan();toast("Photo ajoutée")}else toast(m.err||"Envoi impossible")});send({t:"lvup",id,file})};f.click()});
 pan.querySelectorAll("[data-imgx]").forEach(b=>b.onclick=()=>{act(()=>setP(st,b.dataset.imgx,""));renderPan()});
 const findF=p=>{let F=(TYPES[st.type]||{}).f||[],f=null;p.split(".").filter(k=>isNaN(+k)).forEach(k=>{f=F.find(z=>z.k===k);F=f&&f.o&&f.o.f?f.o.f:[]});return f};
 pan.querySelectorAll("[data-addl]").forEach(b=>b.onclick=()=>{const p=b.dataset.addl,f=findF(p);act(()=>{const arr=getP(st,p)||[];arr.push(clone((f&&f.o&&f.o.tpl)||{}));setP(st,p,arr)});renderPan()});
 pan.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const p=b.dataset.del.split("."),i=+p.pop();act(()=>{const arr=getP(st,p.join("."));if(arr)arr.splice(i,1)});renderPan()})}
/* ---------- barre contextuelle ---------- */
function renderCtx(){const c=q("#lvCtx"),x=SEL();let h="";
 const anb=x?`<button type="button" class="lvb anim ${x.an||x.lp?"on":""}" data-anim="1" title="Animation d’apparition">✨ ${x.an?e(LVAN[x.an]||"Animer"):(x.lp?e(LVLOOP[x.lp]||"Animer"):"Animer")}</button>`:"";
 const lay=anb+`<span class="lvSep"></span><button type="button" class="lvb ic" data-a="up" title="Avancer d’un plan">⬆</button><button type="button" class="lvb ic" data-a="down" title="Reculer d’un plan">⬇</button><button type="button" class="lvb ic" data-a="dup" title="Dupliquer (Ctrl+D)">⧉</button><button type="button" class="lvb ic danger" data-a="del" title="Supprimer (Suppr)">🗑</button>`;
 const opa=x?`<label class="lvMini" title="Transparence">◐<input type="range" min="10" max="100" step="5" value="${x.o??100}" data-k="o"></label>`:"";
 const shd=x?`<button type="button" class="lvb ${x.sh?"on":""}" data-tg="sh" title="Ombre portée">Ombre</button>`:"";
 if(!x){h=`<span class="lvCtxT">Page ${cur+1}</span><button type="button" class="lvb" data-a="fond">▤ Fond de la page</button><button type="button" class="lvb" data-a="pdup">⧉ Dupliquer la page</button><button type="button" class="lvb" data-a="padd">＋ Nouvelle page</button><button type="button" class="lvb danger" data-a="pdel">🗑 Supprimer la page</button><span class="lvSep"></span><button type="button" class="lvb ${window.__lvTest?"on":""}" data-a="test" title="Cliquer dans les blocs comme un lecteur (boutons, jauges, jeux…)">🖐 ${window.__lvTest?"Terminer le test":"Tester la page"}</button><button type="button" class="lvb" data-a="play">▶ Jouer les animations</button><button type="button" class="lvb" data-a="animall">✨ Animer toute la page</button>${P().els.some(o=>o.an||o.lp)?`<button type="button" class="lvb" data-a="animoff">Retirer les animations</button>`:""}<span class="lvHint2">Astuce : glissez une photo sur la page pour l’ajouter.</span>`}
 else if(x.t==="texte"){const R=lvRes(x);const fo=Object.entries(LVFONTS).map(([k,v])=>`<option value="${k}"${R.f===k?" selected":""} style="font-family:${v[1]}">${v[0]}</option>`).join("");
  h=`<select class="lvSel2 sty" data-sty2="1" title="Style du texte"><option value="">Personnalisé</option>${Object.entries(L.styles).map(([k,v])=>`<option value="${k}"${x.sty===k?" selected":""}>${e(v.n)}</option>`).join("")}</select>${x.sty?`<button type="button" class="lvb" data-sedit="${x.sty}" title="Modifier ce style pour tous les textes">✎ Style</button>`:""}<span class="lvSep"></span><select class="lvSel2" data-k="f" title="Police">${fo}</select><span class="lvNumI"><button type="button" class="lvb ic" data-s="-1">−</button><input type="number" min="4" max="400" step="1" value="${Math.round(R.s||16)}" data-k="s" title="Taille"><button type="button" class="lvb ic" data-s="1">+</button></span>
  <button type="button" class="lvb ic col" data-pop="c" title="Couleur du texte"><b style="color:${R.c||"#2D3F58"}">A</b><i style="background:${R.c||"#2D3F58"}"></i></button>
  <button type="button" class="lvb ic ${R.b?"on":""}" data-st="b" title="Gras"><b>B</b></button><button type="button" class="lvb ic ${R.i?"on":""}" data-st="i" title="Italique"><i>I</i></button><button type="button" class="lvb ic ${R.u?"on":""}" data-st="u" title="Souligné"><u>U</u></button><button type="button" class="lvb ic ${R.up?"on":""}" data-tg="up" title="Majuscules">Aa</button>
  <span class="lvSep"></span>${["left","center","right","justify"].map(a=>`<button type="button" class="lvb ic ${(x.al||"left")===a?"on":""}" data-al="${a}" title="${{left:"À gauche",center:"Centré",right:"À droite",justify:"Justifié"}[a]}">${{left:"⯇",center:"≡",right:"⯈",justify:"☰"}[a]}</button>`).join("")}
  <label class="lvMini" title="Interligne">↕<input type="number" step=".05" min=".6" max="4" value="${R.lh??1.3}" data-k="lh"></label><label class="lvMini" title="Espacement des lettres">↔<input type="number" step="1" min="-5" max="40" value="${R.ls??0}" data-k="ls"></label>
  <button type="button" class="lvb" data-pop="bg" title="Fond derrière le texte">Surligner</button>${shd}${opa}${lay}`}
 else if(x.t==="signature"){h=`<label class="lvMini" title="Formule au-dessus">✎<input class="lvTxtI" type="text" value="${e(x.fo??"")}" data-k="fo" placeholder="Votre dévouée,"></label><label class="lvMini" title="Nom">✒<input class="lvTxtI" type="text" value="${e(x.nm??"")}" data-k="nm" placeholder="Lady Marketing"></label>
  <select class="lvSel2 sm" data-k="f" title="Écriture du nom">${["great","pinyon","dancing","playfair","cormorant"].map(k=>`<option value="${k}"${(x.f||"great")===k?" selected":""}>${LVFONTS[k][0]}</option>`).join("")}</select>
  <select class="lvSel2 sm" data-k="d" title="Petit dessin">${Object.entries({plume:"Avec la plume",cachet:"Avec le cachet",aucun:"Sans dessin"}).map(([k,n])=>`<option value="${k}"${(x.d||"plume")===k?" selected":""}>${n}</option>`).join("")}</select>
  <span class="lvNumI"><button type="button" class="lvb ic" data-s="-1">−</button><input type="number" min="6" max="120" value="${Math.round(x.s||18)}" data-k="s" title="Taille"><button type="button" class="lvb ic" data-s="1">+</button></span>
  <button type="button" class="lvb ic col" data-pop="c" title="Couleur du nom"><b style="color:${x.c||"#E71C7C"}">A</b><i style="background:${x.c||"#E71C7C"}"></i></button><button type="button" class="lvb ic col" data-pop="c2" title="Couleur de la formule"><b style="color:${x.c2||"#2D3F58"}">a</b><i style="background:${x.c2||"#2D3F58"}"></i></button>
  ${["left","center","right"].map(a=>`<button type="button" class="lvb ic ${(x.al||"center")===a?"on":""}" data-al="${a}">${{left:"⯇",center:"≡",right:"⯈"}[a]}</button>`).join("")}${shd}${opa}${lay}`}
 else if(x.t==="chiffre"){h=`<label class="lvMini" title="Chiffre">🔢<input class="lvTxtI sm" type="text" value="${e(x.v??"")}" data-k="v" placeholder="128"></label><label class="lvMini" title="Avant le chiffre (ex. +)">avant<input class="lvTxtI xs" type="text" value="${e(x.pre??"")}" data-k="pre"></label><label class="lvMini" title="Après le chiffre (ex. %, k, €)">après<input class="lvTxtI xs" type="text" value="${e(x.suf??"")}" data-k="suf"></label><label class="lvMini" title="Légende">✎<input class="lvTxtI" type="text" value="${e(x.lg??"")}" data-k="lg" placeholder="nouveaux avis"></label>
  <select class="lvSel2 sm" data-k="f" title="Police du chiffre">${Object.entries(LVFONTS).map(([k,v])=>`<option value="${k}"${(x.f||"playfair")===k?" selected":""}>${v[0]}</option>`).join("")}</select>
  <span class="lvNumI"><button type="button" class="lvb ic" data-s="-1">−</button><input type="number" min="8" max="300" value="${Math.round(x.s||44)}" data-k="s" title="Taille"><button type="button" class="lvb ic" data-s="1">+</button></span>
  <button type="button" class="lvb ic col" data-pop="c" title="Couleur du chiffre"><b style="color:${x.c||"#E71C7C"}">8</b><i style="background:${x.c||"#E71C7C"}"></i></button><button type="button" class="lvb ic col" data-pop="c2" title="Couleur de la légende"><b style="color:${x.c2||"#2D3F58"}">a</b><i style="background:${x.c2||"#2D3F58"}"></i></button>
  ${["left","center","right"].map(a=>`<button type="button" class="lvb ic ${(x.al||"center")===a?"on":""}" data-al="${a}">${{left:"⯇",center:"≡",right:"⯈"}[a]}</button>`).join("")}<button type="button" class="lvb" data-a="play" title="Voir le compteur">▶</button>${shd}${opa}${lay}`}
 else if(x.t==="image"){h=`<button type="button" class="lvb" data-a="rimg">⬆ ${x.src?"Remplacer":"Ajouter la photo"}</button>${x.src&&x.fit!=="contain"?`<button type="button" class="lvb ${cropId===x.id?"on":""}" data-a="crop" title="Recadrer directement sur la photo">✥ Recadrer</button>`:""}<select class="lvSel2 sm" data-k="m" title="Forme de l’image">${Object.entries(LVMASKN).map(([k,n])=>`<option value="${k}"${(x.m||"")===k?" selected":""}>${n}</option>`).join("")}</select>${x.src&&x.fit!=="contain"?`<label class="lvMini" title="Cadrage horizontal">⇔<input type="range" min="0" max="100" value="${x.px??50}" data-k="px"></label><label class="lvMini" title="Cadrage vertical">⇕<input type="range" min="0" max="100" value="${x.py??50}" data-k="py"></label>`:""}<button type="button" class="lvb ${x.fit!=="contain"?"on":""}" data-fit="cover" title="L’image remplit le cadre">Remplir</button><button type="button" class="lvb ${x.fit==="contain"?"on":""}" data-fit="contain" title="On voit toute l’image">Entière</button>
  <label class="lvMini" title="Arrondi des coins">◜<input type="range" min="0" max="250" value="${x.rad||0}" data-k="rad"></label><button type="button" class="lvb ic col" data-pop="bc" title="Bordure"><b>▢</b><i style="background:${x.bc||"#fff"}"></i></button><label class="lvMini" title="Épaisseur de la bordure">▭<input type="range" min="0" max="20" value="${x.bw||0}" data-k="bw"></label>${shd}${opa}${lay}`}
 else if(x.t==="picto"){h=`<button type="button" class="lvb" data-a="rpic">✿ Changer de picto</button>${shd}${opa}${lay}`}
 else if(x.t==="forme"){h=(x.k!=="ligne"?`<button type="button" class="lvb ic col" data-pop="bg" title="Couleur de remplissage"><b>■</b><i style="background:${x.bg||"transparent"}"></i></button>`:"")+`<button type="button" class="lvb ic col" data-pop="bc" title="Couleur du trait"><b>▢</b><i style="background:${x.bc||"#2D3F58"}"></i></button><label class="lvMini" title="Épaisseur du trait">▭<input type="range" min="0" max="30" value="${x.bw||0}" data-k="bw"></label>`+(x.k==="rect"?`<label class="lvMini" title="Arrondi">◜<input type="range" min="0" max="200" value="${x.rad||0}" data-k="rad"></label><button type="button" class="lvb ${x.pt?"on":""}" data-tg="pt">Pointillés</button>`:"")+`${shd}${opa}${lay}`}
 else if(x.t==="bloc"){h=`<button type="button" class="lvb main" data-a="bform">✎ Modifier le contenu du bloc</button>${(x.story||{}).type==="meme"?`<span class="lvSep"></span><button type="button" class="lvb" data-a="mmadd" title="Ajouter un meme à la chaîne (bouton « Meme suivant »)">＋ Meme suivant${(x.story.suite||[]).length?` (${(x.story.suite||[]).length+1})`:""}</button>`:""}${(x.story||{}).type==="meme"&&(x.story||{}).image?`<span class="lvSep"></span><button type="button" class="lvb ${cropId===x.id?"on":""}" data-a="crop" title="Recadrer directement sur la photo">✥ Recadrer</button><label class="lvMini" title="Déplacer la photo à gauche / à droite">⇔<input type="range" min="0" max="100" value="${x.story.px??50}" data-mm="px"></label><label class="lvMini" title="Déplacer la photo en haut / en bas">⇕<input type="range" min="0" max="100" value="${x.story.py??28}" data-mm="py"></label><label class="lvMini" title="Zoomer dans la photo">🔍<input type="range" min="60" max="250" step="5" value="${Math.round((+x.story.iz||1)*100)}" data-mm="iz"></label><span class="lvSep"></span>`:""}<label class="lvMini" title="Taille du contenu (les coins font la même chose)">Taille<input type="range" min="25" max="150" step="5" value="${Math.round((x.z||1)*100)}" data-bz="1"><b id="lvBzV">${Math.round((x.z||1)*100)} %</b></label><span class="lvHint2">${BICO[(x.story||{}).type]||""} ${e(BNOM[(x.story||{}).type]||"")} · tirez un coin pour le réduire</span>${opa}${lay}`}
 c.innerHTML=h;bindCtx()}
function bindCtx(){const c=q("#lvCtx"),x=SEL();
 c.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>doAct(b.dataset.a));
 if(!x)return;
 let kT;c.querySelectorAll("[data-k]").forEach(i=>{const k=i.dataset.k;const ap=()=>{const v=i.type==="range"||i.type==="number"?+i.value:i.value;if(x.t==="texte"&&x.sty&&LVTP.includes(k)){if(lvRes(x)[k]===v)return;detach(x)}if(x[k]===v)return;x[k]=v;if(editing&&k==="f"){const d=dom(editing);d.querySelector(".lv-tx").style.fontFamily=LVFONTS[v][1];x.h=d.offsetHeight;drawSel();save();return}renderPage();thumb(cur);save()};
  i.addEventListener("focus",()=>snap(),{once:true});i.oninput=()=>{clearTimeout(kT);kT=setTimeout(ap,i.type==="range"?0:120)};i.onchange=()=>{ap();changed()}});
 c.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>act(()=>{if(x.t==="texte")detach(x);x.s=Math.max(4,Math.round((x.s||16)+(+b.dataset.s)*((x.s||16)>=40?4:(x.s||16)>=20?2:1)))}));
 c.querySelectorAll("[data-st]").forEach(b=>b.onmousedown=ev=>{ev.preventDefault();const k=b.dataset.st;if(hasSel()){cmd({b:"bold",i:"italic",u:"underline"}[k]);return}act(()=>{if(x.t==="texte")detach(x);x[k]=x[k]?0:1;if(k==="b"||k==="i"||k==="u")x.html=lvSan(x.html).replace(new RegExp(`<(/?)${k==="b"?"(?:b|strong)":k==="i"?"(?:i|em)":"u"}>`,"gi"),"")})});
 c.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>act(()=>{const k=b.dataset.tg;if(x.t==="texte"&&LVTP.includes(k))detach(x);x[k]=x[k]?0:1}));
 c.querySelectorAll("[data-sty2]").forEach(sl=>sl.onchange=()=>act(()=>{if(sl.value){x.sty=sl.value;LVTP.forEach(p=>delete x[p])}else detach(x)}));
 c.querySelectorAll("[data-sedit]").forEach(b=>b.onclick=()=>{styEdit=b.dataset.sedit;panTab="textes";blocForm=false;renderPan()});
 c.querySelectorAll("[data-al]").forEach(b=>b.onmousedown=ev=>{ev.preventDefault();act(()=>{x.al=b.dataset.al})});
 c.querySelectorAll("[data-fit]").forEach(b=>b.onclick=()=>act(()=>{x.fit=b.dataset.fit}));
 c.querySelectorAll("[data-pop]").forEach(b=>b.onmousedown=ev=>{ev.preventDefault();colorPop(b,b.dataset.pop)});
 c.querySelectorAll("[data-anim]").forEach(b=>b.onclick=()=>animPop(b));
 c.querySelectorAll("[data-mm]").forEach(r=>{r.addEventListener("pointerdown",()=>snap(),{once:true});r.oninput=()=>{const k=r.dataset.mm,st=x.story;st[k]=k==="iz"?+r.value/100:+r.value;const im=dom(x.id)&&dom(x.id).querySelector(".meme img");if(im){const px=st.px??50,py=st.py??28,iz=+st.iz||1;im.style.objectPosition=`${px}% ${py}%`;im.style.transform=iz>1?`scale(${iz})`:"";im.style.transformOrigin=`${px}% ${py}%`}};r.onchange=()=>changed()});
 c.querySelectorAll("[data-bz]").forEach(r=>{r.addEventListener("pointerdown",()=>snap(),{once:true});r.oninput=()=>{x.z=+r.value/100;const v=q("#lvBzV");if(v)v.textContent=r.value+" %";live(x);drawSel()};r.onchange=()=>changed()})}
let playT;function playPage(){const pc=q("#lvPc");if(!pc)return;if(editing)endEdit();pc.classList.remove("lv-play","reveal");void pc.offsetWidth;pc.classList.add("lv-play","reveal");lvCount(pc);const mx=Math.max(1,...P().els.map(o=>(+o.ad||0)+(LVSPD[o.av]||.8)*2+(o.lp?3:0)));clearTimeout(playT);playT=setTimeout(()=>pc.classList.remove("lv-play","reveal"),Math.max(mx*1000+400,pc.querySelector(".vx-mo")?4200:0))}
function animPop(btn){const x=SEL();if(!x)return;const pop=q("#lvPop");const r=btn.getBoundingClientRect();
 const draw=()=>{const sp=x.av||"normal";pop.innerHTML=`<h5>Apparition</h5><div class="lvAnG"><button type="button" data-an=""${!x.an?' class="on"':""}>Aucune</button>${Object.entries(LVAN).map(([k,n])=>`<button type="button" data-an="${k}"${x.an===k?' class="on"':""}>${n}</button>`).join("")}</div>
  <div class="lvAnRow"><span>Attendre</span><input type="range" min="0" max="6" step=".1" value="${+x.ad||0}" data-ad="1"><b id="lvAdV">${(+x.ad||0).toFixed(1)} s</b></div>
  <div class="lvAnRow"><span>Vitesse</span>${Object.entries({lent:"Lente",normal:"Normale",rapide:"Rapide"}).map(([k,n])=>`<button type="button" class="lvb sm ${sp===k?"on":""}" data-av="${k}">${n}</button>`).join("")}</div>
  <h5>Ensuite, en continu</h5><div class="lvAnG"><button type="button" data-lp=""${!x.lp?' class="on"':""}>Rien</button>${Object.entries(LVLOOP).map(([k,n])=>`<button type="button" data-lp="${k}"${x.lp===k?' class="on"':""}>${n}</button>`).join("")}</div>
  <button type="button" class="lvb main wide" data-play="1">▶ Voir sur la page</button>`;
  pop.querySelectorAll("[data-an]").forEach(b=>b.onclick=()=>{act(()=>{x.an=b.dataset.an;if(!x.an)delete x.an});draw();playPage()});
  pop.querySelectorAll("[data-lp]").forEach(b=>b.onclick=()=>{act(()=>{x.lp=b.dataset.lp;if(!x.lp)delete x.lp});draw();playPage()});
  pop.querySelectorAll("[data-av]").forEach(b=>b.onclick=()=>{act(()=>{x.av=b.dataset.av});draw();playPage()});
  const ad=pop.querySelector("[data-ad]");ad.addEventListener("pointerdown",()=>snap(),{once:true});ad.oninput=()=>{x.ad=+ad.value;pop.querySelector("#lvAdV").textContent=(+ad.value).toFixed(1)+" s"};ad.onchange=()=>{changed();playPage()};
  pop.querySelector("[data-play]").onclick=()=>playPage()};
 draw();pop.classList.add("lvAnPop");pop.hidden=false;pop.style.left=Math.max(8,Math.min(innerWidth-345,r.left))+"px";pop.style.top=r.bottom+6+"px"}
function colorPop(btn,k){const x=SEL();if(!x)return;const pop=q("#lvPop");pop.classList.remove("lvAnPop");const r=btn.getBoundingClientRect();const none=k==="bg"||k==="bc";
 pop.innerHTML=`<div class="lvRow">${none?sw("none","none"):""}${PAL.map(c=>sw(c)).join("")}</div><label class="lvChk">Autre couleur <input type="color" value="${/^#[0-9a-f]{6}$/i.test(x[k]||"")?x[k]:"#E71C7C"}"></label>`;
 pop.hidden=false;pop.style.left=Math.min(innerWidth-260,r.left)+"px";pop.style.top=r.bottom+6+"px";
 const apply=c=>{if(k==="c"&&hasSel()){cmd("foreColor",c);return}act(()=>{if(x.t==="texte"&&LVTP.includes(k))detach(x);x[k]=c==="none"?"":c;if(k==="c")x.html=lvSan(x.html).replace(/color:[^;"]+;?/gi,"")});if(k==="bc"&&c!=="none"&&!x.bw&&x.t!=="texte"){x.bw=x.t==="forme"?2:4;changed()}};
 pop.querySelectorAll(".lvSw").forEach(s=>s.onmousedown=ev=>{ev.preventDefault();apply(s.dataset.c);closePop()});
 pop.querySelector("input[type=color]").onchange=ev=>{apply(ev.target.value);closePop()}}
const closePop=()=>{const p=q("#lvPop");if(p){p.hidden=true;p.classList.remove("lvAnPop")}};
document.addEventListener("pointerdown",ev=>{if(!ev.target.closest("#lvPop,[data-pop],[data-anim]"))closePop()},true);
function doAct(a){const x=SEL();
 if(a==="del"&&x){act(()=>{P().els=P().els.filter(o=>o.id!==x.id);selId=null;editing=null})}
 else if(a==="dup"&&x){const o=clone(x);o.x+=16;o.y+=16;add(o,true)}
 else if(a==="up"&&x)act(()=>{const a2=P().els,i=a2.indexOf(x);if(i<a2.length-1){a2.splice(i,1);a2.splice(i+1,0,x)}})
 else if(a==="down"&&x)act(()=>{const a2=P().els,i=a2.indexOf(x);if(i>0){a2.splice(i,1);a2.splice(i-1,0,x)}})
 else if(a==="rimg"&&x)pickImage(x.id);
 else if(a==="rpic"&&x){pickFor=x.id;setTab("pictos")}
 else if(a==="bform")openBlocForm();
 else if(a==="fond")setTab("fond");
 else if(a==="padd")addPage(cur+1);
 else if(a==="play")playPage();
 else if(a==="test"){window.__lvTest=!window.__lvTest;document.body.classList.toggle("lvTesting",!!window.__lvTest);if(window.__lvTest){select(null);window.__mmShow=null;renderPage();toast("Mode test : cliquez partout comme un lecteur. Recliquez sur « Terminer le test » pour reprendre la mise en page.")}else{renderPage()}const b=document.querySelector('[data-a="test"]');if(b){b.classList.toggle("on",!!window.__lvTest);b.textContent=window.__lvTest?"🖐 Terminer le test":"🖐 Tester la page"}}
 else if(a==="mmadd"&&x){act(()=>{x.story.suite=x.story.suite||[];x.story.suite.push({image:"",emoji:"😂",legende:""})});openBlocForm();setTimeout(()=>{const l=[...document.querySelectorAll("#lvPan .lvLi")].pop();if(l)l.scrollIntoView({block:"center",behavior:"smooth"})},60)}
 else if(a==="crop"&&x){if(cropId===x.id)endCrop();else startCrop(x.id);renderCtx()}
 else if(a==="animall"){act(()=>{const els=[...P().els].sort((p,q)=>(p.y-q.y)||(p.x-q.x));els.forEach((o,i)=>{o.an=o.t==="picto"?"rebond":(o.t==="forme"?"fondu":(o.t==="image"?"zoom":"monte"));o.ad=Math.round(i*.25*100)/100;o.av=o.av||"normal"})});playPage();toast("Les éléments apparaissent l’un après l’autre, de haut en bas")}
 else if(a==="animoff"){act(()=>{P().els.forEach(o=>{delete o.an;delete o.ad;delete o.av;delete o.lp})});toast("Animations retirées de cette page")}
 else if(a==="pdup")dupPage(cur);
 else if(a==="pdel")delPage(cur)}
/* ---------- pages ---------- */
function goPage(i){if(editing)endEdit();cur=Math.max(0,Math.min(i,L.pages.length-1));selId=null;blocForm=false;renderSpread();renderPage();renderCtx();renderPan();qa("#lvPages .lvTh").forEach(t=>t.classList.toggle("on",+t.dataset.i===cur));const t=q(`#lvPages .lvTh[data-i="${cur}"]`);if(t)t.scrollIntoView({block:"nearest",inline:"nearest"})}
function addPage(at){act(()=>{L.pages.splice(at,0,{id:uid(),fond:clone(P().fond||{tex:"creme"}),els:[]});cur=at;selId=null});renderThumbs();goPage(at)}
function dupPage(i){act(()=>{const p=clone(L.pages[i]);p.id=uid();p.els.forEach(o=>o.id=uid());L.pages.splice(i+1,0,p);cur=i+1;selId=null});renderThumbs();goPage(i+1)}
function delPage(i){if(L.pages.length<2){toast("Il faut garder au moins une page");return}if(!confirm(`Supprimer la page ${i+1} ?`))return;act(()=>{L.pages.splice(i,1);cur=Math.min(i,L.pages.length-1);selId=null});renderThumbs();goPage(cur)}
function thumbHTML(i){return `<div class="lvThIn"><div class="book single lvEdBook" style="--pw:500px;--ph:700px"><div class="pg pg-r"><div class="pc dark bg-blanc lv-pc">${lvPageHTML(L.pages[i])}</div></div></div></div>`}
function renderThumbs(){const box=q("#lvPages");let h="";L.pages.forEach((p,i)=>{if(i===0||i%2===1)h+=`<span class="lvSpr">`;h+=`<div class="lvTh${i===cur?" on":""}" data-i="${i}" draggable="true" title="Page ${i+1}">${thumbHTML(i)}<span class="n">${i+1}</span><button type="button" class="x" data-pd="${i}" title="Supprimer la page">×</button></div>`;if(i===0||i%2===0||i===L.pages.length-1)h+=`</span>`});
 h+=`<button type="button" class="lvThAdd" id="lvPadd" title="Ajouter une page à la fin">＋<small>Page</small></button>`;box.innerHTML=h;
 box.querySelectorAll(".lvTh").forEach(t=>{const i=+t.dataset.i;lvFillBlocs(t,L.pages[i],false);t.onclick=ev=>{if(ev.target.closest("[data-pd]"))return;goPage(i)};
  t.ondragstart=ev=>{ev.dataTransfer.setData("text/lvp",String(i));ev.dataTransfer.effectAllowed="move"};t.ondragover=ev=>{if([...ev.dataTransfer.types].includes("text/lvp")){ev.preventDefault();t.classList.add("ov")}};t.ondragleave=()=>t.classList.remove("ov");
  t.ondrop=ev=>{t.classList.remove("ov");const f=+ev.dataTransfer.getData("text/lvp");if(isNaN(f)||f===i)return;ev.preventDefault();act(()=>{const [p]=L.pages.splice(f,1);L.pages.splice(i,0,p);cur=i});renderThumbs();goPage(i)}});
 box.querySelectorAll("[data-pd]").forEach(b=>b.onclick=()=>delPage(+b.dataset.pd));
 q("#lvPadd").onclick=()=>addPage(L.pages.length)}
let thT={};function thumb(i){clearTimeout(thT[i]);thT[i]=setTimeout(()=>{const t=q(`#lvPages .lvTh[data-i="${i}"]`);if(!t)return;t.querySelector(".lvThIn").outerHTML=thumbHTML(i);lvFillBlocs(t,L.pages[i],false)},200)}
/* ---------- clavier ---------- */
let clip=null;
document.addEventListener("keydown",ev=>{const mod=ev.ctrlKey||ev.metaKey,k=ev.key;
 if(editing){if(k==="Escape"){ev.preventDefault();endEdit()}else if(mod&&["b","i","u"].includes(k.toLowerCase())){ev.preventDefault();cmd({b:"bold",i:"italic",u:"underline"}[k.toLowerCase()])}return}
 if(ev.target.closest("input,textarea,select"))return;
 if(mod&&k.toLowerCase()==="z"){ev.preventDefault();ev.shiftKey?redo():undo();return}
 if(mod&&k.toLowerCase()==="y"){ev.preventDefault();redo();return}
 const x=SEL();
 if(mod&&k.toLowerCase()==="c"&&x){clip=clone(x);toast("Copié");return}
 if(mod&&k.toLowerCase()==="v"&&clip){ev.preventDefault();const o=clone(clip);o.x+=16;o.y+=16;add(o,true);clip=clone(o);return}
 if(mod&&k.toLowerCase()==="d"&&x){ev.preventDefault();doAct("dup");return}
 if(k==="PageDown"){goPage(cur+1);return}if(k==="PageUp"){goPage(cur-1);return}
 if(!x)return;
 if(k==="Delete"||k==="Backspace"){ev.preventDefault();doAct("del");return}
 if(k==="Escape"){if(cropId){endCrop();return}select(null);return}
 if(k==="Enter"&&x.t==="texte"){ev.preventDefault();startEdit(x.id);return}
 const st=ev.shiftKey?10:1,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];
 if(mv){ev.preventDefault();if(!ev.repeat)snap();x.x+=mv[0];x.y+=mv[1];live(x);drawSel();clearTimeout(thT.k);thT.k=setTimeout(()=>{thumb(cur);save()},300)}});
/* ---------- démarrage ---------- */
full();setTimeout(fit,60);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{renderPage();renderThumbs()});
if(!D.livre||!D.livre.pages||!D.livre.pages.length){if(CFG.only&&(D.stories||[]).some(st=>MINE(st.type)))setTimeout(()=>importAll(true),300);else save()}
window.__lv={get L(){return L},get cur(){return cur},get sel(){return selId},select,goPage,startEdit,endEdit}
}

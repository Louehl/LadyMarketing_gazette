/* ===== Mise en page libre : construction des pages du livre ===== */
const LV=D.livre&&(D.livre.actif||(D.__preview&&D.__preview.lvforce))&&Array.isArray(D.livre.pages)&&D.livre.pages.length&&!D.__canvas&&!D.__map?D.livre:null;
if(LV){LVS=LV.styles||null;document.body.classList.add("lv-on");if(LV.numeros===false)document.body.classList.add("lv-nonum");
 GARDE.el=mk('<div class="lv-endp"></div>',"lv-pc");FINP.el=mk('<div class="lv-endp"><p>Fin</p></div>',"lv-pc")}
function lvBuild(){pages=[];starts.length=0;
 LV.pages.forEach((p,i)=>{const el=mk(lvPageHTML(p),"lv-pc");const inits=lvFillBlocs(el,p,true);pages.push({el,lv:1,init:inits.length?(()=>inits.forEach(f=>f())):null})})}

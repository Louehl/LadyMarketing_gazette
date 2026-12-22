document.body.style.setProperty("--fr-ovale",`url("${srcOf("visuels/cadres/cadre-ovale.webp")}")`);
document.body.style.setProperty("--fr-noeud",`url("${srcOf("visuels/cadres/noeud.webp")}")`);document.body.style.setProperty("--fr-rose",`url("${srcOf("visuels/cadres/rose-medaillon.webp")}")`);
/* ===== Mise en page libre : construction des pages du livre ===== */
const LV=D.livre&&(D.livre.actif||(D.__preview&&D.__preview.lvforce))&&Array.isArray(D.livre.pages)&&D.livre.pages.length&&!D.__canvas&&!D.__map?D.livre:null;
const lvAnc=()=>{document.body.classList.add("lv-anc");const bs=document.body.style;bs.setProperty("--tx-cadre",`url("${srcOf("visuels/livre/cadre-page.webp")}")`);document.querySelectorAll(".bk-camee,.bk-cachet").forEach(i=>{const f=i.classList.contains("bk-camee")?"camee":"cachet";i.src=srcOf("visuels/livre/"+f+".webp")});bs.setProperty("--tx-fond2",`url("${srcOf("visuels/livre/fond-rose-large.webp")}")`);bs.setProperty("--tx-fond",`url("${srcOf("visuels/livre/fond-rose.webp")}")`);bs.setProperty("--tx-cuir",`url("${srcOf("visuels/livre/cuir.jpg")}")`);bs.setProperty("--tx-bois",`url("${srcOf("visuels/livre/bois.jpg")}")`);bs.setProperty("--tx-pap",`url("${srcOf("visuels/livre/papier.png")}")`)};
if(!LV&&!D.__canvas&&!D.__map&&!document.body.classList.contains("hb-gz")&&(((D.livre||{}).support)||"ancien")==="ancien"){document.body.classList.add("lv-on","lv-blk");lvAnc()}
if(LV){LVS=LV.styles||null;document.body.classList.add("lv-on");if((LV.support||"ancien")==="ancien")lvAnc();if(LV.numeros===false)document.body.classList.add("lv-nonum");
 GARDE.el=mk('<div class="lv-endp"></div>',"lv-pc");FINP.el=mk('<div class="lv-endp"><p>Fin</p></div>',"lv-pc")}
function lvBuild(){pages=[];starts.length=0;
 LV.pages.forEach((p,i)=>{const el=mk(lvPageHTML(p),"lv-pc");const inits=lvFillBlocs(el,p,true);pages.push({el,lv:1,init:inits.length?(()=>inits.forEach(f=>f())):null})})}

/* ---------- Mise en page libre (éditeur façon Canva) ---------- */
{const lvf=()=>$("#lvf");
 const lvOpen=(page)=>{const names={};try{LIBS.forEach(r=>names[r.slug]=r.nom)}catch(err){}
  const ser=f=>(f||[]).map(x=>({k:x.k,l:x.l,t:x.t,o:x.t==="list"?{item:x.o&&x.o.item,fixed:x.o&&x.o.fixed,f:ser(x.o&&x.o.f),tpl:(x.o&&x.o.mk)?x.o.mk():(x.o&&x.o.fixed?Object.fromEntries((x.o.f||[]).map(z=>[z.k,""])):{})}:(x.t==="select"||x.t==="range"?x.o:undefined)}));
  const types={},defs={},samples={};Object.entries(T).forEach(([k,v])=>{types[k]={nom:v.nom,f:ser(v.f)};try{defs[k]=blank(k)}catch(err){}});
  try{SAMPLE.stories.forEach(st=>{if(!samples[st.type])samples[st.type]=JSON.parse(JSON.stringify(st))})}catch(err){}
  $("#lvModal").hidden=false;document.body.classList.add("lvopen");lvf().srcdoc=build({...data,__lvedit:{page:page||0,names,defs,types,samples}})};
 const lvClose=()=>{$("#lvModal").hidden=true;document.body.classList.remove("lvopen");lvf().srcdoc="";try{cvLoad()}catch(err){}lvBadge()};
 const lvBadge=()=>{const b=$("#bLv");if(b)b.classList.toggle("lvon",!!(data.livre&&data.livre.actif))};
 $("#bLv").onclick=()=>lvOpen(0);lvBadge();
 addEventListener("message",async ev=>{const m=ev.data;if(!m||!m.gz||!lvf()||ev.source!==lvf().contentWindow)return;
  if(m.t==="lv"){data.livre=m.livre;persist();lvBadge()}
  else if(m.t==="lvclose")lvClose();
  else if(m.t==="lvpv"){$("#pvModal").hidden=false;$("#pv").srcdoc=build(data,{start:-1,lvp:m.page||0,lvforce:1});$("#pvClose").focus()}
  else if(m.t==="lvup"){try{const url=await upImg(m.file);lvf().contentWindow.postMessage({gz:1,t:"lvupok",id:m.id,url},"*")}catch(err){lvf().contentWindow.postMessage({gz:1,t:"lvupko",id:m.id,err:(err&&err.message)?fr(err.message):"Envoi impossible"},"*")}}});
}

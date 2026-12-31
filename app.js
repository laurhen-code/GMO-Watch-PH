const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const link=k=>`<a href="${esc(SOURCES[k][1])}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a>`;
const srcList=keys=>`<ul class="srcs">${keys.map(k=>`<li>${link(k)} <span class="muted">(${esc(SOURCES[k][2])})</span></li>`).join("")}</ul>`;
const TRAITS={IR:"Insect resistance",HT:"Herbicide tolerance",Q:"Modified nutrition or product quality",DT:"Drought tolerance",P:"Pollination control",DR:"Disease resistance"};
const TRAIT_INFO={
 IR:["Produces a protein toxic to certain insect pests.","Fewer losses and less insecticide spraying.","Pests can evolve resistance; effects on non-target species need monitoring."],
 HT:["Lets the crop survive a specific weedkiller.","Simpler weed control and possibly less tillage.","Herbicide-resistant weeds, heavier herbicide reliance, erosion on slopes."],
 Q:["Changes nutrient, oil or processing properties.","Better nutrition or processing quality.","Benefit depends on adoption and diet; needs compositional safety checks."],
 DT:["Helps yield under water stress.","More stable harvests in dry periods.","Gains may be modest and vary with conditions."],
 P:["Controls male sterility or fertility for hybrid seed.","Makes hybrid seed production easier.","Seed supplier dependence; gene flow."],
 DR:["Resists a plant disease.","Fewer losses and fungicide sprays.","Pathogens can overcome resistance."]};
const USE={FFP:"Direct use: food, feed or processing",Propagation:"Commercial propagation (planting)"};
const FIRST={"Corn MON810":2002,"Corn Bt11":2005,"Corn MON89034":2010,"Corn TC1507":2013};
const AUTH="Bureau of Plant Industry (DA), biosafety permit";
const courtHit=e=>e.name==="Rice GR2E"||e.name==="Eggplant EE-1";
const legal=(e,a)=>courtHit(e)?(a.use==="Propagation"?"Revoked by Court of Appeals (2024); appeal pending":"Affected by court case; check ruling"):"Approval recorded; current validity not verified";
const uses=e=>[...new Set(e.approvals.map(a=>a.use))];
const uniq=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));
const opts=(el,label,values,names={})=>el.innerHTML=`<option value="">${label}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(names[v]||v)}</option>`).join("");
const color=ha=>{const t=Math.sqrt(ha/138288),a=[28,37,65],b=[58,80,107],c=[91,192,190];const[m,n,u]=t<.5?[a,b,t*2]:[b,c,t*2-1];return`rgb(${m.map((v,i)=>Math.round(v+(n[i]-v)*u))})`};
const TYPES={cultivation:["Cultivation record","#5BC0BE"],halted:["Cultivation halted","#F2C14E"],product:["Product evidence (historical)","#F28FAD"],institution:["Research institution","#EEF4F8"],study:["Field study","#A8D86E"]};
const kind=l=>l.status.startsWith("Halted")?"halted":l.type;
const shape=(k,r)=>{const f=`fill="${TYPES[k][1]}"`;return k==="halted"?`<path ${f} d="M0 ${-r*1.3}L${r*1.3} 0L0 ${r*1.3}L${-r*1.3} 0Z"/>`:k==="product"?`<rect ${f} x="${-r}" y="${-r}" width="${2*r}" height="${2*r}"/>`:k==="institution"?`<path ${f} d="M0 ${-r*1.3}L${r*1.2} ${r}L${-r*1.2} ${r}Z"/>`:k==="study"?`<path ${f} d="M${-r*.4} ${-r*1.2}h${r*.8}v${r*.8}h${r*.8}v${r*.8}h${-r*.8}v${r*.8}h${-r*.8}v${-r*.8}h${-r*.8}v${-r*.8}h${r*.8}z"/>`:`<circle ${f} r="${r}"/>`};
const icon=k=>`<svg class="sym" viewBox="-10 -10 20 20" aria-hidden="true">${shape(k,7)}</svg>`;

/* ---------- map ---------- */
const K=Math.cos(12*Math.PI/180), XY=l=>[(l.lon-116.8)*K*60,(21.2-l.lat)*60];
const HOME={x:-5,y:-5,w:600,h:1030};
let view={...HOME}, hidden=new Set(), selProv="";
const svg=$("#phmap");
const paths=()=>PROVINCES.map(p=>`<path class="prov" data-n="${esc(p.n)}" data-r="${p.r}" fill="${color(HECTARES[p.r]||0)}" d="${p.d}"><title>${esc(p.n)}: ${esc(REGION_NAMES[p.r])}</title></path>`).join("");
svg.innerHTML=`<g>${paths()}</g><g id="marks"></g>`;
$("#heroMap").setAttribute("viewBox",`${HOME.x} ${HOME.y} ${HOME.w} ${HOME.h}`);
$("#heroMap").innerHTML=paths()+LOCATIONS.map(l=>`<g transform="translate(${XY(l)})">${shape(kind(l),6)}</g>`).join("");
function filtered(){
 const q=$("#mq").value.toLowerCase().trim(),c=$("#mcrop").value,r=$("#mregion").value,p=$("#mprov").value,s=$("#mstatus").value;
 return LOCATIONS.filter(l=>!hidden.has(kind(l))&&(!c||l.crop===c)&&(!r||l.region===r)&&(!p||l.province===p)&&(!s||l.status===s)&&
  (!q||[l.title,l.province,l.municipality,l.crop,l.org,l.supplier,l.event,l.note,REGION_NAMES[l.region]].join(" ").toLowerCase().includes(q)));
}
function scale(){const b=svg.getBoundingClientRect();return b.width?Math.max(view.w/b.width,view.h/b.height):1.5}
function draw(){
 svg.setAttribute("viewBox",`${view.x} ${view.y} ${view.w} ${view.h}`);
 const s=scale(),groups=[];
 for(const l of filtered()){const[x,y]=XY(l);let g=groups.find(g=>Math.hypot(g.x-x,g.y-y)<22*s);
  if(g){g.items.push(l);g.x+=(x-g.x)/g.items.length;g.y+=(y-g.y)/g.items.length}else groups.push({x,y,items:[l]})}
 $("#marks").innerHTML=groups.map((g,i)=>{const one=g.items.length===1,l=g.items[0];
  return`<g class="mk" tabindex="0" role="button" data-i="${i}" aria-label="${esc(one?l.title:g.items.length+" records, activate to zoom in")}" transform="translate(${g.x} ${g.y}) scale(${s})">${one?shape(kind(l),8):`<circle r="13" fill="#EEF4F8"/><text text-anchor="middle" dy="4">${g.items.length}</text>`}<title>${esc(one?l.title:g.items.length+" records")}</title></g>`}).join("");
 draw.groups=groups;
}
function zoom(f,cx=view.x+view.w/2,cy=view.y+view.h/2){
 const w=Math.min(HOME.w*1.4,Math.max(30,view.w*f)),k=w/view.w;
 view={x:cx-(cx-view.x)*k,y:cy-(cy-view.y)*k,w,h:view.h*k};draw();
}
function toSvg(e){const m=svg.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)}
function list(){
 const f=filtered();
 $("#mlist").innerHTML=`<h2>${f.length} record${f.length===1?"":"s"}</h2>`+(f.map(l=>`<button type="button" class="item" data-l="${LOCATIONS.indexOf(l)}">${icon(kind(l))}<span><b>${esc(l.title)}</b><br><span class="muted">${esc(l.province)} · ${esc(l.status)}</span></span></button>`).join("")||"<p>No records match. Try resetting the filters.</p>");
}
function profileBtn(name){return EVENTS.some(e=>e.name===name)?`<p><button type="button" class="btn" data-ev="${esc(name)}">Open GMO profile</button></p>`:""}
function detail(l){
 const row=(a,b)=>b?`<dt>${a}</dt><dd>${esc(b)}</dd>`:"";
 $("#detail").innerHTML=`<h2>${esc(l.title)}</h2><span class="tag ${kind(l)==="halted"?"warn":"ok"}">${esc(TYPES[kind(l)][0])}</span><dl>${row("Crop",l.crop)}${row("Variety or event",l.event)}${row("Type of modification",l.event&&EVENTS.find(e=>e.name===l.event)?.traits.map(t=>TRAITS[t]).join(", "))}${row("Province",l.province)}${row("Municipality",l.municipality)}${row("Approximate coordinates",l.lat.toFixed(2)+", "+l.lon.toFixed(2))}${row("Status",l.status)}${row("Year",l.year)}${row("Organisation",l.org)}${row("Seed developer or supplier",l.supplier)}${row("Evidence",l.note)}${row("Record checked",VERIFIED)}</dl>${profileBtn(l.event)}${srcList(l.src)}`;
}
function regionDetail(name,r){
 const n=LOCATIONS.filter(l=>l.province===name||(name.startsWith("Maguindanao")&&l.province==="Maguindanao")).length;
 $("#detail").innerHTML=`<h2>${esc(name)}</h2><p class="muted">${esc(REGION_NAMES[r])}</p><dl><dt>GM corn planted in the whole region, dry season 2021–22</dt><dd>${r in HECTARES?HECTARES[r].toLocaleString()+" ha":"Not listed"}</dd><dt>Point records in this province</dt><dd>${n}</dd></dl>${srcList(["bpi_adopt"])}`;
}
function welcome(){$("#detail").innerHTML=`<h2>Select a marker or province</h2><p class="muted">Numbered circles group nearby records. Select one to zoom in. Shading shows regional GM corn area.</p>`}
function choose(l){detail(l);const[x,y]=XY(l),w=Math.min(view.w,200),h=w*view.h/view.w;view={x:x-w/2,y:y-h/2,w,h};draw();if(innerWidth<860)$("#detail").scrollIntoView({block:"nearest"})}
function openGroup(i){const g=draw.groups[i];if(g.items.length===1)return detail(g.items[0]);
 const before=view.w;zoom(.45,g.x,g.y);view.x=g.x-view.w/2;view.y=g.y-view.h/2;draw();
 $("#detail").innerHTML=`<h2>${g.items.length} nearby records</h2>`+g.items.map(l=>`<button type="button" class="item" data-l="${LOCATIONS.indexOf(l)}">${icon(kind(l))}<span>${esc(l.title)}</span></button>`).join("")}
let drag=null,moved=false,pts=new Map(),pinch=0;
svg.addEventListener("pointerdown",e=>{pts.set(e.pointerId,e);moved=false;drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,s:scale()}});
addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch){const m=toSvg({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2});zoom(pinch/d,m.x,m.y)}pinch=d;moved=true;return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){moved=true;svg.classList.add("drag")}
 if(moved){view.x=drag.vx-dx*drag.s;view.y=drag.vy-dy*drag.s;draw()}});
const up=e=>{pts.delete(e.pointerId);pinch=0;svg.classList.remove("drag")};addEventListener("pointerup",up);addEventListener("pointercancel",up);
svg.addEventListener("click",e=>{if(moved)return;const m=e.target.closest(".mk"),p=e.target.closest(".prov");
 if(m)openGroup(+m.dataset.i);else if(p){$$(".prov.sel").forEach(x=>x.classList.remove("sel"));p.classList.add("sel");regionDetail(p.dataset.n,p.dataset.r)}});
svg.addEventListener("keydown",e=>{const m=e.target.closest(".mk");if(m&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openGroup(+m.dataset.i)}});
svg.addEventListener("wheel",e=>{e.preventDefault();const p=toSvg(e);zoom(e.deltaY>0?1.18:.85,p.x,p.y)},{passive:false});
$("#zin").onclick=()=>zoom(.7);$("#zout").onclick=()=>zoom(1.4);$("#zfit").onclick=()=>{view={...HOME};draw()};
function refresh(){draw();list()}
opts($("#mcrop"),"All crops",uniq(LOCATIONS.map(l=>l.crop)));
opts($("#mregion"),"All regions",uniq(LOCATIONS.map(l=>l.region)),REGION_NAMES);
opts($("#mprov"),"All provinces",uniq(LOCATIONS.map(l=>l.province)));
opts($("#mstatus"),"All statuses",uniq(LOCATIONS.map(l=>l.status)));
["mq","mcrop","mregion","mprov","mstatus"].forEach(id=>$("#"+id).addEventListener("input",refresh));
$("#legend").innerHTML=Object.entries(TYPES).map(([k,[n]])=>`<label><input type="checkbox" checked value="${k}">${icon(k)}${n}</label>`).join("");
$("#legend").onchange=e=>{e.target.checked?hidden.delete(e.target.value):hidden.add(e.target.value);refresh()};
$("#mreset").onclick=()=>{["mq","mcrop","mregion","mprov","mstatus"].forEach(id=>$("#"+id).value="");hidden.clear();$$("#legend input").forEach(c=>c.checked=true);view={...HOME};welcome();refresh()};

/* ---------- database ---------- */
const eventsOf=c=>c.match?EVENTS.filter(e=>c.match.some(m=>e.developer.includes(m)||e.approvals.some(a=>a.by.includes(m)))):[];
const TABS={
 events:{label:"GMO events",data:EVENTS,
  text:e=>[e.name,e.crop,e.developer,...e.traits.map(t=>TRAITS[t]),...e.approvals.map(a=>a.by+" "+USE[a.use]+" "+legal(e,a))].join(" "),
  filters:[["All crops",e=>[e.crop]],["All developers",e=>[e.developer]],["All traits",e=>e.traits,TRAITS],["All approval uses",uses,USE],["All regulatory statuses",e=>e.approvals.map(a=>legal(e,a))],["All approval years",e=>e.approvals.map(a=>a.date.slice(0,4))]],
  card:e=>`<div class="card"><h2>${esc(e.name)}</h2><div>${e.traits.map(t=>`<span class="tag">${TRAITS[t]}</span>`).join("")}</div><div>${uses(e).map(u=>`<span class="tag ${courtHit(e)?"warn":"ok"}">${u==="FFP"?"Food/feed/processing":"Planting"}</span>`).join("")}</div><p class="muted">${esc(e.developer)}</p><button type="button" class="btn ghost" data-ev="${esc(e.name)}">View profile</button></div>`},
 products:{label:"Products",data:PRODUCTS,
  text:p=>Object.values(p).join(" "),
  filters:[["All categories",p=>[p.category]],["All GMO crops",p=>[p.crop]],["All brands",p=>[p.brand]],["All manufacturers",p=>[p.manufacturer]],["All distributors",p=>[p.distributor]]],
  card:p=>`<div class="card"><h2>${esc(p.brand==="Not stated"||p.name.startsWith(p.brand)?p.name:p.brand+" "+p.name)}</h2><div><span class="tag warn">Historical</span><span class="tag">${esc(p.category)}</span></div><dl><dt>Brand</dt><dd>${esc(p.brand)}</dd><dt>GMO crop or ingredient</dt><dd>${esc(p.crop)}</dd><dt>Manufacturer</dt><dd>${esc(p.manufacturer)}</dd><dt>Distributor or vendor</dt><dd>${esc(p.distributor)}</dd><dt>Store or location</dt><dd>${esc(p.store)}</dd><dt>Evidence</dt><dd>${esc(p.evidence)}</dd><dt>Evidence date</dt><dd>${esc(p.date)}</dd><dt>Availability</dt><dd>${esc(p.availability)}</dd></dl>${srcList(p.src)}</div>`},
 companies:{label:"Developers and vendors",data:COMPANIES,
  text:c=>c.name+" "+c.role+" "+eventsOf(c).map(e=>e.name).join(" "),
  filters:[["All roles",c=>[/developer/i.test(c.role)?"Developer":/Manufacturer/.test(c.role)?"Manufacturer":"Distributor"]]],
  card:c=>{const ev=eventsOf(c),pr=PRODUCTS.filter(p=>(p.manufacturer+p.distributor).includes(c.name.split(/ [\/(]/)[0]));return`<div class="card"><h2>${esc(c.name)}</h2><p>${esc(c.role)}</p>${ev.length?`<details><summary>${ev.length} event${ev.length>1?"s":""} on record</summary>${ev.map(e=>`<button type="button" class="item" data-ev="${esc(e.name)}">${esc(e.name)}</button>`).join("")}</details>`:""}${pr.length?`<p class="muted">Products: ${esc(pr.map(p=>p.brand+" "+p.name).join("; "))}</p>`:""}${srcList(c.src)}</div>`}},
 locations:{label:"Locations",data:LOCATIONS,
  text:l=>Object.values(l).join(" ")+" "+REGION_NAMES[l.region],
  filters:[["All types",l=>[TYPES[kind(l)][0]]],["All crops",l=>[l.crop]],["All provinces",l=>[l.province]],["All municipalities",l=>[l.municipality]]],
  card:l=>`<div class="card"><h2>${esc(l.title)}</h2><p class="muted">${esc(l.municipality)}, ${esc(l.province)}</p><span class="tag ${kind(l)==="halted"?"warn":""}">${esc(l.status)}</span>${srcList(l.src)}<button type="button" class="btn ghost" data-show="${LOCATIONS.indexOf(l)}">Show on map</button></div>`},
 other:{label:"Crops in commerce",data:COMMODITIES,text:c=>c.name+" "+c.status,filters:[],card:c=>`<div class="card"><h2>${esc(c.name)}</h2><p>${esc(c.status)}</p>${srcList(c.src)}</div>`}
};
let tab="events";
function showTab(k){
 tab=k;const t=TABS[k];
 $("#tabs").innerHTML=Object.entries(TABS).map(([id,v])=>`<button type="button" role="tab" data-tab="${id}" aria-selected="${id===k}">${v.label} (${v.data.length})</button>`).join("");
 $("#dfilters").innerHTML=`<input type="search" id="dq" placeholder="Search by name, crop, company or place" aria-label="Search database">`+t.filters.map((f,i)=>`<select data-f="${i}" aria-label="${f[0].replace("All ","")}"></select>`).join("")+`<button type="button" class="btn ghost" id="dreset">Reset</button>`;
 t.filters.forEach(([label,get,names],i)=>opts($(`[data-f="${i}"]`),label,uniq(t.data.flatMap(get)),names));
 $("#dreset").onclick=()=>showTab(tab);results();
}
function results(){
 const t=TABS[tab],words=$("#dq").value.toLowerCase().split(/\s+/).filter(Boolean),sel=$$("#dfilters select").map(s=>s.value);
 const rows=t.data.filter(d=>{const h=t.text(d).toLowerCase();return words.every(w=>h.includes(w))&&sel.every((v,i)=>!v||t.filters[i][1](d).includes(v))});
 $("#count").textContent=`${rows.length} of ${t.data.length} records`;
 $("#results").innerHTML=rows.length?`<div class="grid">${rows.map(t.card).join("")}</div>`:"<p>No records match these filters.</p>";
}
$("#dfilters").addEventListener("input",results);
function profile(name){
 const e=EVENTS.find(e=>e.name===name);if(!e)return;
 const keys=uniq([...e.approvals.map(a=>a.src),...(FIRST[e.name]?["pmc_hist"]:[]),...(e.name==="Rice GR2E"?["philrice_faq","ca24"]:e.name==="Eggplant EE-1"?["ca24","inq_ca"]:[]),"nas"]);
 const hist=[...e.approvals].sort((a,b)=>a.date.localeCompare(b.date));
 $("#dlgbody").innerHTML=`<h2>${esc(e.name)}</h2><dl><dt>Crop</dt><dd>${esc(e.crop)}</dd><dt>Genetic modification</dt><dd>${e.traits.map(t=>`<b>${TRAITS[t]}</b>: ${TRAIT_INFO[t][0]}`).join("<br>")}</dd><dt>Developer (as listed in the record)</dt><dd>${esc(e.developer)}</dd><dt>History in the Philippines</dt><dd>${FIRST[e.name]?`First approved for planting in ${FIRST[e.name]}. The dates below are later permits or renewals. `:""}Earliest permit date in this database: ${hist[0].date} (${esc(USE[hist[0].use])}).${e.name.includes(" x ")?" This is a stacked event combining several single events.":""}${e.name==="Rice GR2E"?" Developed with IRRI; planted from 2022 until the 2024 court ruling.":""}${e.name==="Eggplant EE-1"?" Developed by UP Los Baños; earlier field trials were also litigated.":""}</dd></dl>
 <h3>Philippine regulatory status</h3><div class="scroll"><table><tr><th>Approved use</th><th>Approval date</th><th>Expiry or review</th><th>Current legal status</th><th>Document</th></tr>${hist.map(a=>`<tr><td>${esc(USE[a.use])}</td><td>${a.date}</td><td>Not recorded here</td><td>${esc(legal(e,a))}</td><td>${link(a.src)}</td></tr>`).join("")}</table></div><p class="muted">Approval type and authority: ${AUTH}.</p>
 <h3>Intended purpose, benefits and concerns</h3><p class="muted">General to the trait type, not findings about this specific event.</p><ul>${e.traits.map(t=>`<li><b>${TRAITS[t]}</b>. Potential benefit: ${TRAIT_INFO[t][1]} Concern: ${TRAIT_INFO[t][2]}</li>`).join("")}</ul><h3>Sources</h3>${srcList(keys)}`;
 if(!$("#dlg").open)$("#dlg").showModal();$("#dlg").scrollTop=0;
}
document.addEventListener("click",e=>{const t=e.target.closest("[data-ev],[data-tab],[data-l],[data-show]");if(!t)return;
 if(t.dataset.ev)profile(t.dataset.ev);else if(t.dataset.tab)showTab(t.dataset.tab);else if(t.dataset.l)choose(LOCATIONS[t.dataset.l]);
 else{$("#mreset").click();location.hash="map";setTimeout(()=>choose(LOCATIONS[t.dataset.show]),50)}});
$("#dlg .x").onclick=()=>$("#dlg").close();

/* ---------- pages ---------- */
const cite=h=>h.replace(/\[\[(\w+)\]\]/g,(_,k)=>`<sup><a href="${esc(SOURCES[k][1])}" target="_blank" rel="noopener" title="${esc(SOURCES[k][0])}">[${esc(SOURCES[k][0].split(/[:(]/)[0].trim())}]</a></sup>`);
$("#learn").innerHTML=cite(LEARN);$("#about").innerHTML=ABOUT;
$("#allsrc").innerHTML=srcList(Object.keys(SOURCES));
$$("[data-src]").forEach(n=>n.innerHTML=link(n.dataset.src));
$("#vd").textContent=VERIFIED;
const recs=EVENTS.flatMap(e=>e.approvals.map(a=>({crop:e.crop,use:a.use})));
$("#stats").innerHTML=[[EVENTS.length,"GMO events documented"],[recs.length,"separate approval records"],[LOCATIONS.filter(l=>l.type==="cultivation").length,"point cultivation records, current and past"],[PRODUCTS.length,"products with published evidence (historical)"]].map(([n,t])=>`<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");
const bars=(el,rows)=>{const max=Math.max(...rows.map(r=>r[1]));$(el).innerHTML=rows.map(([n,v])=>`<div class="bar"><span>${esc(n)}</span><span><i style="width:${v/max*100}%"></i></span><span>${v.toLocaleString()}</span></div>`).join("")};
bars("#bars",Object.entries(HECTARES).sort((a,b)=>b[1]-a[1]).map(([r,v])=>[REGION_NAMES[r],v]));
bars("#cropBars",uniq(recs.map(r=>r.crop)).map(c=>[c,recs.filter(r=>r.crop===c).length]).sort((a,b)=>b[1]-a[1]));
bars("#useBars",["FFP","Propagation"].map(u=>[u==="FFP"?"Food, feed, processing":"Planting",recs.filter(r=>r.use===u).length]));
const PAGES=["home","map","database","learn","about"];
function route(){const h=location.hash.slice(1),p=PAGES.includes(h)?h:"home";
 if(h==="main")return;
 $$("main>section").forEach(s=>s.classList.toggle("on",s.id===p));
 $$("nav a").forEach(a=>a.getAttribute("href")==="#"+p?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 if($("#dlg").open)$("#dlg").close();scrollTo(0,0);
 if(p==="map"){const b=svg.getBoundingClientRect();if(b.width){view.h=Math.max(view.h,0);draw()}}}
addEventListener("hashchange",route);addEventListener("resize",draw);
showTab("events");welcome();list();route();draw();

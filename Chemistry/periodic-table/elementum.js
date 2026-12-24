/* The table of Elementum 3D: cards with real samples, colours, layouts, heights and the game.
   The page for a single element is in stage.js. */
(()=>{"use strict";
const Stage=window.Stage,Samples=window.Samples;
const baseTitle=document.title;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const COLORS={"Reactive Nonmetal":"#86cfa3","Noble Gas":"#b9a5f0","Alkali Metal":"#f28b74","Alkaline Earth Metal":"#f4c25b","Metalloid":"#c3d36a","Halogen":"#6fcfd0","Transition Metal":"#86aee6","Post-Transition Metal":"#cdbb9a","Lanthanide":"#f2a3bf","Actinide":"#d58ac6"};
const SANS='"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',MONO='ui-monospace,"SF Mono",Menlo,Consolas,monospace';
const blockOf=e=>e.period>7?"f-block":e.group<=2||e.number===2?"s-block":e.group>=13?"p-block":"d-block";
const stableOf=e=>e.number===43||e.number===61||e.number>=84?"No stable isotope":"Has stable isotope";
const MODES={category:{key:e=>e.category,colors:COLORS},
block:{key:blockOf,colors:{"s-block":"#f28b74","p-block":"#6fcfd0","d-block":"#86aee6","f-block":"#f4c25b"}},
state:{key:e=>STATES[Samples?Samples.phase(e,roomT):"unknown"],colors:{Solid:"#cdbb9a",Liquid:"#5fa8f0",Gas:"#f28b74","Not known":"#8c8579"}},
stability:{key:stableOf,colors:{"Has stable isotope":"#86cfa3","No stable isotope":"#f28b74"}}};
const STATES={solid:"Solid",liquid:"Liquid",gas:"Gas",unknown:"Not known"};
let roomT=293.15,face="look",rise="";
let mode="category";const keyOf=e=>MODES[mode].key(e),colorOf=e=>MODES[mode].colors[keyOf(e)];
const ELEMENTS=window.ELEMENTS.map(o=>Object.assign(o,{number:o.n,symbol:o.s,category:o.cat,period:o.p,group:o.g}));

const mount=document.getElementById("scene"),hud=document.getElementById("hud"),modal=document.getElementById("modal");
const mobile=innerWidth<760;
// Pictures of all samples and objects, drawn beforehand from the same 3D models (12 across, 10 down).
const PIC=240,sheets={};
function sheet(n){if(!sheets[n]){const im=new Image();im.decoding="async";im.onload=()=>{im.ready=true;cards.forEach(c=>c.userData.S=0);planLOD()};im.src=n+".webp";sheets[n]=im}return sheets[n]}
const celsius=K=>{const c=Math.round(K-273.15);return(c<0?"−"+-c:c)+" °C"};
const RISE={density:{of:e=>e.d,top:22.6,text:e=>e.d>=.02?+e.d.toPrecision(3)+" g/cm³":"very light",say:"Taller means heavier for the same size. Osmium is the tallest."},
melt:{of:e=>e.sub||e.mp,top:3915,text:e=>celsius(e.sub||e.mp),say:"Taller means it needs more heat to melt. Carbon is the tallest."},
size:{of:e=>e.r,low:20,top:235,text:e=>e.r+" pm",say:"Taller means a bigger atom. Atoms shrink along a row and grow down a column."},
pull:{of:e=>e.en,low:.5,top:4,text:e=>e.en.toFixed(2),say:"Taller means the atom pulls harder on electrons. Fluorine is the tallest."},
crust:{of:e=>e.crust>=1e-6?Math.log10(e.crust)+6.2:0,top:12,text:e=>e.crust>=1e4?+(e.crust/1e4).toPrecision(3)+" %":e.crust>=.01?+e.crust.toPrecision(2)+" g/t":"traces",say:"Taller means more of it in the ground. Each step up is ten times more. Oxygen is the tallest."}};
const heightOf=e=>{const q=RISE[rise],v=q&&q.of(e);return v?Math.max(2,(v-(q.low||0))/(q.top-(q.low||0))*125):0};
const renderer=new THREE.WebGLRenderer({antialias:!mobile,powerPreference:"high-performance"});
const pixelRatio=()=>Math.min(devicePixelRatio||1,mobile?3:still?1.5:2.5);
renderer.setPixelRatio(pixelRatio());renderer.setSize(innerWidth,innerHeight);renderer.setClearColor(0x14110e);
renderer.outputEncoding=THREE.sRGBEncoding;mount.appendChild(renderer.domElement);
renderer.domElement.addEventListener("webglcontextlost",e=>e.preventDefault());
renderer.domElement.addEventListener("webglcontextrestored",()=>{cards.forEach(c=>c.userData.S=0);planLOD()});
const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,1,9000);camera.position.set(0,0,920);
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=180;controls.maxDistance=5000;controls.rotateSpeed=.85;
controls.screenSpacePanning=true;controls.panSpeed=1;controls.enablePan=true;
let interacted=false;controls.addEventListener("start",()=>{interacted=true});
function setInteraction(n){if(n==="grid"&&!rise){controls.touches={ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_PAN};controls.mouseButtons={LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE}}
else{controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN}}}
function fitGrid(){
const tan=Math.tan(camera.fov*Math.PI/360),halfW=480,halfH=300;
const topUI=hud.getBoundingClientRect().bottom+10;
const botUI=innerWidth<=680?112:66;
const availH=Math.max(120,innerHeight-topUI-botUI),availW=Math.max(120,innerWidth-16);
const d=Math.min(controls.maxDistance,Math.max(controls.minDistance,Math.max(halfH*innerHeight/(tan*availH),halfW*innerWidth/(tan*camera.aspect*availW))));
const y=-23+((topUI-botUI)/2)*(2*d*tan/innerHeight);
controls.target.set(0,y,0);camera.position.set(0,y,d);
if(rise){const D=d*.98,Y=(y+23)*.7;controls.target.set(0,Y-25,20);camera.position.set(0,Y-25-D*.62,20+D*.78)}}


const group=new THREE.Group();scene.add(group);
const cards=[],targets={grid:[],sphere:[],helix:[],rings:[]},geo=new THREE.PlaneGeometry(46,58);

function rr(x,px,py,pw,ph,pr){x.beginPath();x.moveTo(px+pr,py);x.arcTo(px+pw,py,px+pw,py+ph,pr);x.arcTo(px+pw,py+ph,px,py+ph,pr);x.arcTo(px,py+ph,px,py,pr);x.arcTo(px,py,px+pw,py,pr);x.closePath()}
function texture(e,S){const w=210,h=262,c=document.createElement("canvas");c.width=w*S;c.height=h*S;
const x=c.getContext("2d"),co=colorOf(e),ink="#17130f",pic=face!=="plain"&&sheet(face==="look"?"looks":"things"),P=pic?146:0;x.scale(S,S);
x.save();rr(x,3,3,w-6,h-6,12);x.clip();x.fillStyle=co;x.fillRect(0,0,w,h);
if(pic){x.fillStyle="#16181d";x.fillRect(0,0,w,P);
if(pic.ready){const q=e.number-1,cut=26;x.imageSmoothingQuality="high";x.drawImage(pic,q%12*PIC+2,Math.floor(q/12)*PIC+cut*1.4,PIC-4,(PIC-4)*(P-3)/(w-6),3,3,w-6,P-3)}
if(mode==="state"&&Samples.phase(e,roomT)!==Samples.phase(e,293.15)){x.fillStyle="#16181dcc";x.fillRect(0,0,w,P);x.fillStyle=co;x.textAlign="center";x.font="800 40px "+SANS;x.fillText(keyOf(e),w/2,P/2+14)}
x.fillStyle="#ffffffe6";x.textAlign="left";x.font="700 26px "+SANS;x.fillText(e.number,14,34);
x.fillStyle=ink;x.textAlign="center";x.font="800 74px "+SANS;x.fillText(e.symbol,w/2,P+64)}
else{const sh=x.createLinearGradient(0,h*.5,0,h);sh.addColorStop(0,"#00000000");sh.addColorStop(1,"#0000002e");x.fillStyle=sh;x.fillRect(0,0,w,h);
x.fillStyle=ink;x.textAlign="left";x.font="700 22px "+SANS;x.fillText(e.number,16,37);
x.textAlign="right";x.globalAlpha=.7;x.font="600 17px "+MONO;x.fillText(e.period>7?"f":e.group,w-16,37);x.globalAlpha=1;
x.textAlign="center";x.font="800 98px "+SANS;x.fillText(e.symbol,w/2,148)}
let fs=26;x.font="700 "+fs+"px "+SANS;while(x.measureText(e.name).width>w-22&&fs>12){fs--;x.font="700 "+fs+"px "+SANS}
x.fillText(e.name,w/2,pic?P+90:190);
const v=rise?(RISE[rise].of(e)?RISE[rise].text(e):"not known"):pic?"":e.mass;
if(v){x.globalAlpha=rise?1:.75;x.font=(rise?"700 ":"600 ")+(pic?18:20)+"px "+MONO;x.fillText(v,w/2,pic?P+110:230);x.globalAlpha=1}
x.restore();rr(x,3,3,w-6,h-6,12);x.lineWidth=3;x.strokeStyle="#00000059";x.stroke();
const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=maxAniso;return t}

function slot(e){if(e.period===8)return[e.number-55,7];if(e.period===9)return[e.number-87,8];return[e.group-1,e.period-1]}
const baseS=mobile?1.5:2;
const periodCount={};ELEMENTS.forEach(e=>periodCount[e.period]=(periodCount[e.period]||0)+1);const periodIdx={};

// Every card is a solid tile: the picture on top, and a body behind it that can grow into a tower.
const side=new THREE.Shape();{const a=22.3,b=28.3,r=2.4;side.moveTo(-a+r,-b);side.lineTo(a-r,-b);side.quadraticCurveTo(a,-b,a,-b+r);side.lineTo(a,b-r);side.quadraticCurveTo(a,b,a-r,b);side.lineTo(-a+r,b);side.quadraticCurveTo(-a,b,-a,b-r);side.lineTo(-a,-b+r);side.quadraticCurveTo(-a,-b,-a+r,-b)}
const bodyGeo=new THREE.ExtrudeGeometry(side,{depth:1,bevelEnabled:false,curveSegments:4});bodyGeo.translate(0,0,-1);
{const n=bodyGeo.attributes.normal,c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const s=n.getZ(i)<-.5?.12:.3+.2*n.getY(i)*-1+.12*n.getX(i);c[i*3]=c[i*3+1]=c[i*3+2]=s}bodyGeo.setAttribute("color",new THREE.BufferAttribute(c,3))}
ELEMENTS.forEach((e,i)=>{
const mat=new THREE.MeshBasicMaterial({map:texture(e,baseS),transparent:true,toneMapped:false});
const m=new THREE.Mesh(geo,mat),body=new THREE.Mesh(bodyGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,toneMapped:false}));body.position.z=-.15;body.scale.z=4;m.add(body);
m.userData={e,body,h:0,visible:true,targetOpacity:1,targetScale:1,S:baseS,base:new THREE.Vector3(),baseQ:new THREE.Quaternion(),o:new THREE.Vector3(),v:new THREE.Vector3(),pr:0,flip:0,flash:0,ok:false};

group.add(m);cards.push(m);
const q=slot(e);targets.grid.push({p:new THREE.Vector3((q[0]-8.5)*52,(3.65-q[1])*66,0),q:new THREE.Quaternion()});
let phi=Math.acos(-1+2*(i+.5)/118),theta=Math.sqrt(118*Math.PI)*phi,p=new THREE.Vector3(390*Math.cos(theta)*Math.sin(phi),390*Math.sin(theta)*Math.sin(phi),390*Math.cos(phi)),o=new THREE.Object3D();
o.position.copy(p);o.lookAt(p.clone().multiplyScalar(2));targets.sphere.push({p,q:o.quaternion.clone()});
let a=i*.34,y=(i-58.5)*6.2,hp=new THREE.Vector3(265*Math.sin(a),y,265*Math.cos(a)),ho=new THREE.Object3D();
ho.position.copy(hp);ho.lookAt(new THREE.Vector3(0,y,0));ho.rotateY(Math.PI);targets.helix.push({p:hp,q:ho.quaternion.clone()});
const k=periodIdx[e.period]=(periodIdx[e.period]||0)+1,ang=(k-1)/periodCount[e.period]*Math.PI*2-Math.PI/2,r=60+e.period*48,rp=new THREE.Vector3(r*Math.cos(ang),-r*Math.sin(ang),0);
targets.rings.push({p:rp,q:new THREE.Quaternion()});
});

let layout="grid",moving=false,start=0,duration=950,visible=cards.slice(),hover=null,query="",category="All";
const ease=t=>1-Math.pow(1-t,4),WHITE=new THREE.Color(1,1,1),HOT=new THREE.Color(1.18,1.14,1.05);

function setLayout(n,instant=false){if(n!=="grid"&&rise){rise=riseSel.value="";riseSay.hidden=true;cards.forEach(c=>{c.userData.H=0});repaint()}layout=n;interacted=false;group.rotation.set(0,0,0);document.querySelectorAll("[data-layout]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.layout===n));
start=performance.now();duration=instant||still?1:950;moving=true;
cards.forEach((m,i)=>{m.userData.fp=m.userData.base.clone();m.userData.fq=m.userData.baseQ.clone();m.userData.tp=targets[n][i].p;m.userData.tq=targets[n][i].q});
controls.target.set(0,0,0);setInteraction(n);
if(n==="grid")fitGrid();else if(!instant){const y=n==="sphere"||n==="rings"?38:0;controls.target.set(0,y,0); // sits a little low, clear of the toolbar
camera.position.set(0,y,n==="sphere"?1260:n==="helix"?1120:1120)}}

const chipBox=document.getElementById("chips"),modeBtns=document.querySelectorAll("[data-mode]");
function buildChips(){chipBox.textContent="";["All",...Object.keys(MODES[mode].colors)].forEach((cat,i)=>{const b=document.createElement("button");b.className="chip";b.textContent=cat;b.setAttribute("aria-pressed",i===0);
b.style.setProperty("--c",i?MODES[mode].colors[cat]:"#efe8da");b.onclick=()=>{category=cat;chipBox.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));filter()};chipBox.appendChild(b)})}
function setMode(m){mode=m;category="All";modeBtns.forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===m));buildChips();document.getElementById("warm").hidden=m!=="state";repaint();filter();if(layout==="grid"&&!rise)fitGrid()}
function repaint(){cards.forEach(c=>{c.userData.S=0;c.userData.body.material.color.set(colorOf(c.userData.e)).convertSRGBToLinear()});planLOD()}
document.querySelectorAll("[data-face]").forEach(b=>b.onclick=()=>{face=b.dataset.face;document.querySelectorAll("[data-face]").forEach(x=>x.setAttribute("aria-pressed",x===b));repaint()});
// The same room, colder or hotter: which elements are solid, liquid or gas now?
const warm=document.getElementById("temp"),warmOut=document.getElementById("tempout");
function setRoom(K){roomT=K;const n={};ELEMENTS.forEach(e=>{const k=MODES.state.key(e);n[k]=(n[k]||0)+1});warmOut.textContent=celsius(K)+": "+(n.Solid||0)+" solid, "+(n.Liquid||0)+" liquid, "+(n.Gas||0)+" gas";
cards.forEach(c=>{const k=MODES.state.key(c.userData.e);if(c.userData.k!==k){c.userData.k=k;if(mode!=="state")return;c.userData.S=0;c.userData.body.material.color.set(colorOf(c.userData.e)).convertSRGBToLinear()}});if(category!=="All")filter();planLOD()}
warm.oninput=()=>setRoom(6300*(warm.value/1000)**2);
document.getElementById("room").onclick=()=>{warm.value=Math.round(Math.sqrt(293.15/6300)*1000);setRoom(293.15)};
// Heights: the table lies down and every tile grows into a tower.
const riseSel=document.getElementById("rise"),riseSay=document.getElementById("risesay");
riseSel.onchange=()=>{const was=rise;rise=riseSel.value;riseSay.hidden=!rise;riseSay.textContent=rise?RISE[rise].say:"";cards.forEach(c=>{c.userData.H=heightOf(c.userData.e)});repaint();if(layout!=="grid"||!was!==!rise)setLayout("grid");riseSel.blur()};
modeBtns.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));buildChips();

function filter(){const q=query.trim().toLowerCase();visible=[];
cards.forEach(m=>{const e=m.userData.e,ok=(!q||e.name.toLowerCase().includes(q)||e.symbol.toLowerCase().includes(q)||String(e.number)===q)&&(category==="All"||keyOf(e)===category);
m.userData.visible=ok;m.userData.targetOpacity=ok?1:.025;m.userData.targetScale=ok?1:.72;if(ok)visible.push(m)});
document.getElementById("count").textContent=`${visible.length} element${visible.length===1?"":"s"} visible`;
document.getElementById("empty").style.display=visible.length?"none":"block"}

const searchEl=document.getElementById("search");
searchEl.oninput=e=>{query=e.target.value;filter()};
searchEl.addEventListener("keydown",e=>{if(e.key==="Enter")searchEl.blur()});
document.querySelectorAll("[data-layout]").forEach(b=>b.onclick=()=>setLayout(b.dataset.layout));
let auto=false;document.getElementById("auto").onclick=e=>{auto=!auto;controls.autoRotate=auto;controls.autoRotateSpeed=.6;e.currentTarget.setAttribute("aria-pressed",auto)};
document.getElementById("reset").onclick=()=>setLayout(layout);
document.getElementById("rand").onclick=()=>{if(visible.length)openElement(visible[Math.random()*visible.length|0].userData.e)};

const ray=new THREE.Raycaster();
function pick(cx,cy){const r=renderer.domElement.getBoundingClientRect(),v=new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);
ray.setFromCamera(v,camera);const h=ray.intersectObjects(visible,true);return h.length?(h[0].object.userData.e?h[0].object:h[0].object.parent):null}
let downPt=null;
renderer.domElement.addEventListener("pointerdown",e=>{downPt={x:e.clientX,y:e.clientY,t:performance.now()}});
renderer.domElement.addEventListener("pointermove",e=>{const r=renderer.domElement.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width*2-1;ptr.y=-(e.clientY-r.top)/r.height*2+1;ptr.on=true;px=e.clientX;py=e.clientY;if(e.pointerType==="mouse"&&!downPt)hoverDirty=true});
renderer.domElement.addEventListener("pointerleave",()=>{hover=null;ptr.on=false});
renderer.domElement.addEventListener("pointercancel",()=>{downPt=null});
renderer.domElement.addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")ptr.on=false;if(!downPt)return;const d=Math.hypot(e.clientX-downPt.x,e.clientY-downPt.y),dt=performance.now()-downPt.t;downPt=null;
if(d<8&&dt<600){const m=pick(e.clientX,e.clientY);if(m)activate(m);else if(!game.on)burst(350)}});
renderer.domElement.addEventListener("dblclick",e=>{if(!pick(e.clientX,e.clientY))setLayout(layout)});

let selected=null;
function openElement(e){selected=e;hover=null;document.title=e.name+" ("+e.symbol+"): what it looks like and what it is used for | Elementum 3D";history.replaceState(null,"","#"+e.symbol);Stage.open(e,colorOf(e))}
Stage.colourOf=colorOf;
Stage.onclose=()=>{document.title=baseTitle;history.replaceState(null,"",location.pathname+location.search)};
function stepElement(d){const L=visible.length?visible.map(m=>m.userData.e):ELEMENTS;let i=L.indexOf(selected);i=i<0?0:(i+d+L.length)%L.length;openElement(L[i])}
Stage.onstep=stepElement;
const closeModal=()=>Stage.close();
let lastW=innerWidth;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(pixelRatio());renderer.setSize(innerWidth,innerHeight);
if(layout==="grid"&&innerWidth!==lastW)fitGrid();lastW=innerWidth;scheduleLOD()}
addEventListener("resize",resize);

const keys=new Set(),V=new THREE.Vector3(),V2=new THREE.Vector3(),SPH=new THREE.Spherical();
let shiftDown=false,zp=0,lastT=performance.now();
const zoomDir=e=>(e.key==="+"||e.key==="="||e.code==="NumpadAdd")?1:(e.key==="-"||e.key==="_"||e.code==="NumpadSubtract")?-1:0;
function dolly(cam,ctl,f){V.copy(cam.position).sub(ctl.target);V.setLength(Math.min(ctl.maxDistance,Math.max(ctl.minDistance,V.length()*f)));cam.position.copy(ctl.target).add(V)}
function stepView(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
if(zp){const s=zp*.2;zp=Math.abs(zp)<.002?0:zp-s;dolly(camera,controls,Math.exp(-s));interacted=true}
if(!keys.size)return;
const dx=(keys.has("ArrowRight")?1:0)-(keys.has("ArrowLeft")?1:0),dy=(keys.has("ArrowUp")?1:0)-(keys.has("ArrowDown")?1:0);
if(!dx&&!dy)return;interacted=true;
if((layout==="grid"&&!rise)!==shiftDown){
const sp=camera.position.distanceTo(controls.target)*.9*dt;
V.setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(dx*sp);V2.setFromMatrixColumn(camera.matrixWorld,1).multiplyScalar(dy*sp);V.add(V2);
camera.position.add(V);controls.target.add(V)}
else{
V.copy(camera.position).sub(controls.target);SPH.setFromVector3(V);
SPH.theta-=dx*1.4*dt;SPH.phi=Math.min(Math.PI-.05,Math.max(.05,SPH.phi-dy*1.4*dt));
V.setFromSpherical(SPH);camera.position.copy(controls.target).add(V)}}
document.getElementById("zin").onclick=()=>{zp+=.45;interacted=true};
document.getElementById("zout").onclick=()=>{zp-=.45;interacted=true};
addEventListener("keydown",e=>{shiftDown=e.shiftKey;
const at=document.activeElement,typing=/INPUT|TEXTAREA|SELECT/.test(at.tagName),open=modal.classList.contains("open");
if(e.key==="Escape"&&open){closeModal();return}
if(e.key==="Escape"&&game.on){togglePlay();return}
if(e.key==="/"&&!typing&&!open){e.preventDefault();searchEl.focus();return}
if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
if(!open&&scrollY>innerHeight*.5)return;
const z=zoomDir(e);
if(z){e.preventDefault();if(open)Stage.zoom(Math.exp(-z*.22));else zp+=z*.22;return}
if(open){const v=["look","heat","atom","weight","uses"][+e.key-1];if(v)Stage.show(v);else if(e.key===" "&&at.tagName!=="BUTTON"){e.preventDefault();document.getElementById("tour").click()}else if(e.key==="0")Stage.home();else if(e.key==="ArrowLeft")stepElement(-1);else if(e.key==="ArrowRight")stepElement(1);return}
if(e.key.startsWith("Arrow")){e.preventDefault();keys.add(e.key);return}
const k=e.key.toLowerCase();
if(k==="g")setLayout("grid");else if(k==="s")setLayout("sphere");else if(k==="h")setLayout("helix");else if(k==="r")setLayout("rings");
else if(k==="0"||k==="home")setLayout(layout);else if(k==="a")document.getElementById("auto").click();else if(k==="b")burst(1100);else if(k==="p")togglePlay()});
addEventListener("keyup",e=>{shiftDown=e.shiftKey;keys.delete(e.key)});
addEventListener("blur",()=>{keys.clear();shiftDown=false});

const frustum=new THREE.Frustum(),PM=new THREE.Matrix4(),LODS=[1.5,2,3,4],maxS=mobile?3:4;
let lodQueue=[],lodTimer=0,lastSig="";
function wantedScale(){
const tan=Math.tan(camera.fov*Math.PI/360),d=Math.max(60,camera.position.distanceTo(controls.target)-(layout==="sphere"||layout==="helix"?330:0));
const need=46*renderer.domElement.height/(2*d*tan)/210*1.1;
let s=LODS[0];for(const v of LODS){s=v;if(v>=need)break}
return Math.min(Math.max(s,baseS),maxS)}
function scheduleLOD(){clearTimeout(lodTimer);lodTimer=setTimeout(planLOD,160)}
function planLOD(){camera.updateMatrixWorld();PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(PM);
const w=wantedScale();lodQueue=[];
cards.forEach(m=>{const s=frustum.intersectsObject(m)?w:baseS;if(m.userData.S!==s)lodQueue.push([m,s])})}
function runLOD(){let n=0;while(lodQueue.length&&n<6){const q=lodQueue.shift(),m=q[0],s=q[1];if(m.userData.S===s)continue;
const old=m.material.map;m.material.map=texture(m.userData.e,s);if(old)old.dispose();m.userData.S=s;n++}}
const _b=new THREE.Vector3(),_c=new THREE.Vector3(),_p=new THREE.Vector3(),_d=new THREE.Vector3(),_q=new THREE.Quaternion(),_t=new THREE.Quaternion(),_e=new THREE.Euler();
const ptr={x:9,y:9,on:false},GOOD=new THREE.Color(.6,1.3,.75),BAD=new THREE.Color(1.5,.55,.5);
let tPrev=performance.now(),hoverDirty=false,px=0,py=0,opening=0;
function burst(power){if(still)return;cards.forEach(m=>{_d.set(Math.random()-.5,Math.random()-.5,Math.random()*.8+.2).normalize().multiplyScalar(power*(.5+Math.random()));m.userData.v.add(_d)})}
function shock(m,power){if(still)return;cards.forEach(n=>{if(n===m)return;_d.copy(n.position).sub(m.position);const l=_d.length();if(l<260){const f=1-l/260;_d.normalize().multiplyScalar(power*f);_d.z+=power*.5*f;n.userData.v.add(_d)}})}
const gameEl=document.getElementById("game"),gq=document.getElementById("gq"),gs=document.getElementById("gs"),playBtn=document.getElementById("play"),picked=document.getElementById("gpic"),puzzles=ELEMENTS.filter(e=>"He Li C F Ne Mg Al Si S Cl K Ca Ti Fe Ni Cu Zn Ag Sn I W Au Hg Pb U".split(" ").includes(e.symbol)),game={on:false,t:null,q:"",score:0,streak:0,best:0,miss:0};
function score(){gs.textContent="Score "+game.score+" · Streak "+game.streak+" · Best "+game.best}
function ask(){const pool=visible.length?visible:cards,e=pool[Math.random()*pool.length|0].userData.e,k=Math.random()*(e.period>7?3:4)|0;game.t=e;game.miss=0;picked.textContent="";game.use=false;
game.q=k===0?"Find "+e.name:k===1?"Find the element with symbol "+e.symbol:k===2?"Find the element with atomic number "+e.number:"Find the element in group "+e.group+", period "+e.period;const fit=puzzles.filter(o=>pool.some(m=>m.userData.e===o));
if(Math.random()<.4&&fit.length){const p=fit[Math.random()*fit.length|0];game.t=p;game.use=true;game.q="Which element is this picture about?";picked.appendChild(Stage.thumb("things",p))}
gq.textContent=game.q;score()}
function answer(m){const u=m.userData,e=u.e;
if(e===game.t){game.streak++;game.best=Math.max(game.best,game.streak);game.score+=(game.miss?5:10)+Math.min(game.streak,5);u.flash=.8;u.ok=true;u.flip=still?0:1;shock(m,380);gq.textContent="Correct, that is "+e.name+"."+(game.use?" "+e.use:"");score();setTimeout(()=>{if(game.on)ask()},game.use?2200:900)}
else{game.miss++;game.streak=0;u.flash=.5;u.ok=false;if(!still){u.v.z+=300;u.v.x+=(Math.random()-.5)*600}gq.textContent="Not quite, that was "+e.name+". "+game.q;score();
if(game.miss>=2){const t=cards.find(c=>c.userData.e===game.t);t.userData.flash=1.2;t.userData.ok=true}}}
function togglePlay(){game.on=!game.on;gameEl.hidden=!game.on;playBtn.setAttribute("aria-pressed",game.on);if(game.on){if(face==="thing")document.querySelector('[data-face="look"]').click();game.score=game.streak=0;if(modal.classList.contains("open"))closeModal();ask()}if(layout==="grid")fitGrid()}
playBtn.onclick=togglePlay;document.getElementById("gquit").onclick=togglePlay;document.getElementById("burst").onclick=()=>burst(1100);
function activate(m){if(game.on){answer(m);return}const u=m.userData;if(opening)return;
if(still){openElement(u.e);return}u.flip=1;shock(m,200);opening=setTimeout(()=>{opening=0;openElement(u.e)},320)}
function animate(now){requestAnimationFrame(animate);
if(document.hidden||modal.classList.contains("open")){tPrev=now;return}
const dt=Math.min(.05,Math.max(0,(now-tPrev)/1000));tPrev=now;
let k=1;if(moving){const t=Math.min(1,(now-start)/duration);k=ease(Math.max(0,t));if(t===1)moving=false}
if(layout!=="grid"&&!still&&!downPt)group.rotation.y+=dt*.1;
group.updateMatrixWorld(true);
if(hoverDirty){hoverDirty=false;hover=pick(px,py)}
_c.copy(camera.position);group.worldToLocal(_c);
cards.forEach(m=>{const u=m.userData;
_b.lerpVectors(u.fp,u.tp,k);u.base.copy(_b);_q.slerpQuaternions(u.fq,u.tq,k);u.baseQ.copy(_q);
_p.copy(_b).applyMatrix4(group.matrixWorld).project(camera);
const dx=_p.x-ptr.x,dy=_p.y-ptr.y,near=!still&&ptr.on&&u.visible&&_p.z<1?Math.exp(-((dx*camera.aspect)**2+dy*dy)/.03):0;
u.pr+=(near-u.pr)*Math.min(1,dt*12);
u.v.addScaledVector(u.o,-18*dt).multiplyScalar(Math.max(0,1-3.4*dt));u.o.addScaledVector(u.v,dt);
_d.copy(_c).sub(_b).normalize().multiplyScalar(u.pr*36);
m.position.copy(_b).add(u.o).add(_d);
u.h+=((u.H||0)-u.h)*(still?1:Math.min(1,dt*5));if(u.h>.01){m.position.z+=u.h}u.body.scale.z=u.h+4;
if(mode==="state"&&!still&&u.visible){const g=u.k==="Gas"?5:u.k==="Liquid"?1.6:0;if(g){m.position.z+=g*2+g*Math.sin(now*.0016+m.id);m.position.y+=g*.5*Math.sin(now*.0011+m.id*2)}}
_e.set(dy*u.pr*.9,-dx*u.pr*.9+(u.flip>0?ease(1-u.flip)*Math.PI*2:0),0);
m.quaternion.copy(_q).multiply(_t.setFromEuler(_e));
if(u.flip>0)u.flip=Math.max(0,u.flip-dt/.6);
m.material.opacity+=(u.targetOpacity-m.material.opacity)*.12;u.body.material.opacity=m.material.opacity;
const tar=hover===m&&u.visible?1.16:u.targetScale,s=m.scale.x+(tar-m.scale.x)*.14;m.scale.setScalar(s);
m.material.color.lerp(u.flash>0?(u.ok?GOOD:BAD):hover===m&&u.visible?HOT:WHITE,.2);
if(u.flash>0)u.flash-=dt;
m.visible=m.material.opacity>.012});
renderer.domElement.style.cursor=hover?"pointer":"grab";
stepView(now);controls.update();
const p=camera.position,sig=p.x.toFixed(1)+p.y.toFixed(1)+p.z.toFixed(1)+layout+moving+(layout==="grid"?"":group.rotation.y.toFixed(1));if(sig!==lastSig){lastSig=sig;scheduleLOD()}
runLOD();renderer.render(scene,camera)}

repaint();setRoom(roomT);filter();setInteraction("grid");fitGrid();setLayout("grid",true);
const refit=()=>{if(layout==="grid"&&!interacted)fitGrid()};
addEventListener("load",refit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refit);
const fromHash=()=>{let h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(_){}const hit=h&&ELEMENTS.find(e=>e.symbol===h||String(e.number)===h);if(hit)openElement(hit)};
fromHash();addEventListener("hashchange",fromHash);
scheduleLOD();requestAnimationFrame(animate);
})();

/* Workfriends: a symbolic commercial universe. Values are illustrative, never live revenue or valuations. */
const CONFIG={desktopNodes:500,mobileNodes:300,seed:190626,speed:.72,maxConnections:38,targetFps:30};
const art=document.getElementById('art'),canvas=document.getElementById('network');
const focusedHomepage=!!document.querySelector('.focused-home-hero');
const pause=document.getElementById('pause'),pauseText=document.getElementById('pause-text');
const wordsRoot=document.getElementById('universe-words'),nextButton=document.getElementById('next-connection');
const pathSelect=document.getElementById('universe-area'),status=document.getElementById('universe-status');
const conceptSource=document.getElementById('scene-concepts');
const terms=conceptSource?JSON.parse(conceptSource.textContent):[...document.querySelectorAll('#concept-data .concept-entry')].map(el=>({name:el.querySelector('strong').textContent,description:el.querySelector('.definition').textContent,group:el.dataset.group,kind:el.dataset.kind}));
const paths=JSON.parse(document.getElementById('path-data').textContent);
let pendingSelection=null;
const rememberPath=e=>{pendingSelection={name:'wf-path',detail:e.detail};};
const rememberConcept=e=>{pendingSelection={name:'wf-concept',detail:e.detail};};
document.addEventListener('wf-path',rememberPath);
document.addEventListener('wf-concept',rememberConcept);
// The home hero is independent of the expanded 3D network.
if(!document.documentElement.classList.contains('focus-mode')){
 await new Promise(resolve=>{
  function show(e){if(e.detail){document.removeEventListener('wf-focus',show);resolve()}}
  document.addEventListener('wf-focus',show);
 });
}
pauseText.textContent='Pause motion';
pathSelect.disabled=true;
let fallbackTimer=setTimeout(()=>pauseText.textContent='Still view',9000);
try{
 const THREE=await import('/assets/three.module.js');
 const small=matchMedia('(max-width:600px)').matches,reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.3:1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,1,.1,190);
 let dark=canvas.closest('[data-theme]')?.dataset.theme==='ink',immersive=document.documentElement.classList.contains('focus-mode'),paused=reduced.matches,onScreen=true,contextReady=true;
 let time=0,last=0,raf=0,rendered=0,exchanges=0,completed=0,secondary=0,nextAt=3,nextProximity=5,active=null,selected=-1,pathIndex=-1,focusPoint=null,needsSnap=true,drag=null,viewportW=1,viewportH=1;
 const wander={x:0,y:0},look=new THREE.Vector3(),cameraGoal=new THREE.Vector3(),lookGoal=new THREE.Vector3();
 const background=()=>dark?'#071f1a':'#fbfbf8';scene.background=new THREE.Color(background());scene.fog=new THREE.Fog(background(),32,112);
 const hemi=new THREE.HemisphereLight(0xfffbee,0x4f7566,dark?1.25:2.1);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xfff9ed,3.6);key.position.set(-15,24,17);scene.add(key);
 const fill=new THREE.DirectionalLight(0xcbded0,.7);fill.position.set(24,-4,10);scene.add(fill);
 const env=document.createElement('canvas');env.width=512;env.height=256;const ctx=env.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#fffdf3');grad.addColorStop(.45,'#c7d4c7');grad.addColorStop(1,'#234b3c');ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);
 for(const [x,y,r] of [[70,55,78],[370,80,40]]){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,248,.98)');g.addColorStop(1,'rgba(255,255,248,0)');ctx.fillStyle=g;ctx.fillRect(0,0,512,256);}
 const texture=new THREE.CanvasTexture(env);texture.mapping=THREE.EquirectangularReflectionMapping;texture.colorSpace=THREE.SRGBColorSpace;
 const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromEquirectangular(texture);scene.environment=environment.texture;texture.dispose();pmrem.dispose();
 let seed=CONFIG.seed;function random(){seed|=0;seed=seed+0x6D2B79F5|0;let v=Math.imul(seed^seed>>>15,1|seed);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296;}const range=(a,b)=>a+(b-a)*random();
 const nodes=[],count=small?CONFIG.mobileNodes:CONFIG.desktopNodes;
 const centers={commerce:[13,-2,-9],audience:[-13,-4,-23],talent:[-1,9,-28],people:[10,5,-11],strategy:[-19,7,-34],trust:[-26,-3,-39],value:[23,0,-25]};
 const idByName=new Map(terms.map((x,i)=>[x.name,i]));
 for(let i=0;i<count;i++){
  const term=terms[i],keys=Object.keys(centers),c=centers[term?.group??keys[i%keys.length]];
  const base=new THREE.Vector3(c[0]+range(-18,18),c[1]+range(-14,14),c[2]+range(-20,14));
  const role=term?.kind==='role',outcome=term?.kind==='outcome';
  const radius=term?range(.27,.43)*(role?1.18:outcome?1.08:1):range(.11,.29)*(i%23===0?1.8:1);
  const color=role?'#086b5a':outcome?'#456f58':random()<.15?'#176d54':['#e1e6d8','#c5d3be','#faf6e9','#86a68a'][Math.floor(random()*4)];
  nodes.push({base,pos:base.clone(),natural:base.clone(),radius,growth:1,targetGrowth:1,color:new THREE.Color(color),term,phase:range(0,35),rate:range(.045,.13),amp:range(.45,1.45),response:-100,degree:0});
 }
 const pins={'Founder':[7,3,0],'Go to market':[16,-2,-4],'Revenue':[25,3,-10],'Enterprise value':[22,-7,-20],'TikTok Shop':[27,7,-8],'LIVE selling':[32,0,-12],'Creator commerce':[25,-5,-18],'Talent':[-14,8,-17],'Usage rights':[-4,10,-21],'Owned social channels':[-4,0,-21],'Enterprise equity':[6,2,-32],'Clipping':[-16,-8,-14],'Content libraries':[-24,0,-20],'Audience distribution':[-13,-6,-28],'Recurring revenue':[-5,-11,-28],'CEO':[27,9,-15],'Partnerships':[33,0,-19],'Strategic partnerships':[25,-3,-29],'New markets':[36,-7,-38],'Market intelligence':[-25,12,-34],'Judgment':[-15,9,-33],'Partner selection':[-20,1,-32],'Better decisions':[-29,0,-44],'Owned audience building':[4,12,-42],'Brand partnerships':[15,10,-40],'Sponsorship inventory':[9,3,-43]};
 if(focusedHomepage)[pins['Owned audience building'],pins.Revenue]=[pins.Revenue,pins['Owned audience building']];
 for(const [name,p] of Object.entries(pins)){const n=nodes[idByName.get(name)];n.base.set(...p);n.pos.copy(n.base);n.natural.copy(n.base);n.radius=['Founder','TikTok Shop','Talent','CEO'].includes(name)?.54:.42;}
 paths.forEach(p=>p.ids=p.nodes.map(name=>idByName.get(name)));
 const geometry=new THREE.SphereGeometry(1,14,10),material=new THREE.MeshStandardMaterial({roughness:.4,metalness:.1,envMapIntensity:.78});
 const spheres=new THREE.InstancedMesh(geometry,material,count);spheres.instanceMatrix.setUsage(THREE.DynamicDrawUsage);spheres.frustumCulled=false;scene.add(spheres);
 const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),rotation=new THREE.Quaternion(),color=new THREE.Color(),accent=new THREE.Color('#398965');
 const edges=[],history=new Map(),segments=18,origin=new THREE.Vector3(),destination=new THREE.Vector3(),mid=new THREE.Vector3(),direction=new THREE.Vector3(),point=new THREE.Vector3();
 const beadGeometry=new THREE.SphereGeometry(.056,10,8),beadMaterial=new THREE.MeshStandardMaterial({color:'#5eaa83',roughness:.27,metalness:.13});
 function pairKey(a,b){return a<b?a+':'+b:b+':'+a;}
 function connect(a,b,options={}){
  const id=pairKey(a,b);let found=edges.find(e=>e.id===id);
  if(found){if(options.pulseAt!=null){found.pulseAt=options.pulseAt;found.delivered=false;}found.until=Math.max(found.until,time+24);found.important=!!options.important;return found;}
  if(edges.length>=CONFIG.maxConnections||a===b)return null;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((segments+1)*3),3));
  const mat=new THREE.LineBasicMaterial({color:dark?'#6f9d86':'#387354',transparent:true,opacity:0,depthWrite:false});const line=new THREE.Line(geo,mat);line.frustumCulled=false;scene.add(line);
  const bead=new THREE.Mesh(beadGeometry,beadMaterial);bead.visible=false;scene.add(bead);
  const e={id,a,b,line,bead,born:options.born??time,until:time+range(25,48),bend:range(-.7,.7),pulseAt:options.pulseAt??time+range(12,30),delivered:false,important:!!options.important,trust:history.get(id)??.16};
  nodes[a].degree++;nodes[b].degree++;edges.push(e);return e;
 }
 for(let a=0;a<count&&edges.length<20;a++){if(nodes[a].degree)continue;let candidate=-1,best=7;
  for(let b=a+1;b<count;b++){if(nodes[b].degree)continue;const d=nodes[a].base.distanceTo(nodes[b].base);if(d>2.2&&d<best){candidate=b;best=d;}}
  if(candidate>=0)connect(a,candidate,{born:-range(3,9)});
 }
 const existingWords=[...wordsRoot.querySelectorAll('.world-word')]; const words=terms.map((term,index)=>{const el=existingWords[index]||document.createElement('button');if(!existingWords[index]){el.type='button';el.className='world-word '+term.kind;el.innerHTML='<span></span><small></small>';wordsRoot.append(el);}el.querySelector('span').textContent=focusedHomepage&&term.name==='Owned audience building'?'Owned audiences':term.name;el.querySelector('small').textContent=term.kind==='role'?'People':term.kind==='outcome'?'Value':term.kind==='principle'?'Relationship capital':'';el.setAttribute('aria-label','Explore '+term.name);el.setAttribute('aria-pressed','false');el.setAttribute('aria-hidden','true');el.tabIndex=-1;
  el.addEventListener('click',()=>{if(!immersive)window.workfriendsUI?.open();nextButton.focus({preventScroll:true});selectConcept(index);});wordsRoot.append(el);return{el,index,alpha:0,visible:false,w:0,h:0};});
 let heroTextBoxes=[];
 function measure(){
  words.forEach(w=>{w.w=w.el.offsetWidth;w.h=w.el.offsetHeight;});
  const artBox=art.getBoundingClientRect();
  heroTextBoxes=[...document.querySelectorAll('.hero-content h1,.hero-content>.eyebrow,.hero-copy,.hero-focus,.hero-actions a,.hero-actions button,.hero-briefs')].map(el=>{const r=el.getBoundingClientRect();return{x:r.left-artBox.left-12,y:r.top-artBox.top-10,w:r.width+24,h:r.height+20};});
 }
 function setCopy(title,progress,copy,stage){document.getElementById('encounter-title').textContent=title;document.getElementById('encounter-path').textContent=progress;document.getElementById('encounter-copy').textContent=copy;document.getElementById('encounter-stage').textContent=stage;const inquiry=document.getElementById('universe-inquiry');if(inquiry){const subject='The Universe: '+title;inquiry.dataset.contactTopic=subject;const base=inquiry.dataset.contactBase;inquiry.href=base.startsWith('#')?base:base+'?'+new URLSearchParams({topic:subject})+'#inquiry-form';}}
 function begin(index,user=false){
  pathIndex=index;const path=paths[index],a=nodes[path.ids[0]],b=nodes[path.ids[1]];
  active={path,start:time,center:a.natural.clone().add(b.natural).multiplyScalar(.5),axis:b.natural.clone().sub(a.natural).normalize(),linked:false,first:false,second:false,finished:false,frozen:paused&&user};
  selected=-1;wander.x=0;wander.y=0;
  if(user){focusPoint=active.center.clone().lerp(nodes[path.ids[2]].base,.12);pathSelect.value=path.domain;}
  setCopy(path.nodes[0]+' + '+path.nodes[1],path.nodes[2]+' → '+path.nodes[3],path.copy,'The right connection');
  status.textContent=user?path.name+'. '+path.copy:'';nextAt=time+23;
  words.forEach(w=>w.el.setAttribute('aria-pressed',String(path.ids.includes(w.index))));
  if(user){render();resume();}
 }
 function gain(id,amount){const n=nodes[id];n.targetGrowth=Math.min(2,n.targetGrowth+amount);n.response=time;}
 function updateMeeting(){
  if(!active)return;
  const m=active,t=m.frozen?10:time-m.start,[a,b,c,d]=m.path.ids;
  const approach=THREE.MathUtils.smoothstep(t,0,4),release=1-THREE.MathUtils.smoothstep(t,9,14),pull=approach*release;
  const gap=(nodes[a].radius*nodes[a].growth+nodes[b].radius*nodes[b].growth)*.54+.03;
  point.copy(m.center).addScaledVector(m.axis,-gap);nodes[a].pos.lerp(point,pull);
  point.copy(m.center).addScaledVector(m.axis,gap);nodes[b].pos.lerp(point,pull);
  if(t>=4&&!m.linked){m.linked=true;gain(a,.27);gain(b,.27);connect(a,b,{important:true,born:time-1.3,pulseAt:time+.1});connect(b,c,{important:true,pulseAt:time+.6});exchanges++;if(immersive)document.getElementById('encounter-stage').textContent='Value grows on both sides';}
  if(t>=7&&!m.first){m.first=true;gain(c,.4);connect(c,d,{important:true,pulseAt:time+.25});secondary++;if(immersive)document.getElementById('encounter-stage').textContent='One relationship unlocks another';}
  if(t>=10&&!m.second){m.second=true;gain(d,.35);completed++;if(immersive)document.getElementById('encounter-stage').textContent='The value can compound';}
  if(t>=15&&!m.frozen){active=null;}
 }
 function selectConcept(id){
  const p=paths.findIndex(p=>p.ids.includes(id));if(p>=0){begin(p,true);return;}
  selected=id;focusPoint=nodes[id].pos.clone();wander.x=0;wander.y=0;
  const n=nodes[id],groupPath=paths.findIndex(p=>p.domain===n.term.group);pathIndex=groupPath<0?0:groupPath;pathSelect.value=n.term.group;
  setCopy(n.term.name,'',n.term.description,n.term.kind==='role'?'People in the network':n.term.kind==='outcome'?'What value can look like':'An area of possibility');
  status.textContent=n.term.name+'. '+n.term.description;words.forEach(w=>w.el.setAttribute('aria-pressed',String(w.index===id)));render();resume();
 }
 nextButton.addEventListener('click',()=>begin((pathIndex+1)%paths.length,true));
 document.getElementById('return-field').addEventListener('click',()=>{focusPoint=null;selected=-1;wander.x=0;wander.y=0;pathSelect.value='all';setCopy('People outlast companies.','Trust. Judgment. Relationships.','Select a node. Follow a connection. See what it could make possible.','The Workfriends Universe');words.forEach(w=>w.el.setAttribute('aria-pressed','false'));render();});
 pathSelect.addEventListener('change',()=>{if(pathSelect.value==='all'){document.getElementById('return-field').click();return;}const i=paths.findIndex(p=>p.domain===pathSelect.value);if(i>=0)begin(i,true);});
 document.addEventListener('wf-concept',e=>{const id=idByName.get(e.detail);if(id!=null)selectConcept(id);});
 document.addEventListener('wf-path',e=>begin(e.detail,true));
 function updateNodes(dt){
  for(const n of nodes){const t=time*n.rate,p=n.phase;n.natural.set(n.base.x+n.amp*(Math.sin(t+p)+.2*Math.sin(t*.41+p*2)),n.base.y+n.amp*.73*Math.sin(t*.79+p*1.7),n.base.z+n.amp*.8*Math.cos(t*.63+p*.9));n.pos.copy(n.natural);}
  updateMeeting();
  for(let i=0;i<count;i++){const n=nodes[i];n.growth+=(n.targetGrowth-n.growth)*(paused?1:1-Math.exp(-Math.max(dt,.016)*1.7));scale.setScalar(n.radius*n.growth);matrix.compose(n.pos,rotation,scale);spheres.setMatrixAt(i,matrix);const response=Math.exp(-Math.max(0,time-n.response)*.9);color.copy(n.color).lerp(accent,response*.25);spheres.setColorAt(i,color);}
  spheres.instanceMatrix.needsUpdate=true;spheres.instanceColor.needsUpdate=true;
 }
 function curve(t,target){return target.copy(origin).multiplyScalar((1-t)*(1-t)).addScaledVector(mid,2*(1-t)*t).addScaledVector(destination,t*t);}
 function updateEdges(){for(let i=edges.length-1;i>=0;i--){const e=edges[i],a=nodes[e.a],b=nodes[e.b];direction.subVectors(b.pos,a.pos).normalize();origin.copy(a.pos).addScaledVector(direction,a.radius*a.growth);destination.copy(b.pos).addScaledVector(direction,-b.radius*b.growth);mid.copy(origin).add(destination).multiplyScalar(.5);mid.y+=e.bend;mid.z+=.2;
   const fade=Math.min(1,Math.max(0,(time-e.born)/2))*Math.min(1,Math.max(0,(e.until-time)/5));e.line.material.opacity=fade*(e.important?.5:.19)*(1+e.trust*.3);
   const data=e.line.geometry.attributes.position;for(let j=0;j<=segments;j++){curve(j/segments,point);data.setXYZ(j,point.x,point.y,point.z);}data.needsUpdate=true;
   const phase=(time-e.pulseAt)/2.6;e.bead.visible=phase>=0&&phase<=1;if(e.bead.visible)curve(phase,e.bead.position);
   if(phase>1&&!e.delivered){e.delivered=true;e.trust=Math.min(.9,e.trust+.12);history.set(e.id,e.trust);b.response=time;}
   if(time>e.until){nodes[e.a].degree--;nodes[e.b].degree--;scene.remove(e.line,e.bead);e.line.geometry.dispose();e.line.material.dispose();edges.splice(i,1);}
  }}
 function positionCamera(dt){const tall=viewportW/viewportH<.9;
  if(immersive&&focusPoint){cameraGoal.set(focusPoint.x+wander.x*.8,focusPoint.y+1+wander.y*.6,focusPoint.z+(tall?30:26));lookGoal.set(focusPoint.x+wander.x,focusPoint.y+wander.y,focusPoint.z-4);}
  else{cameraGoal.set((tall?12:immersive?4:1)+Math.sin(time*.024)*3+(immersive?wander.x*.8:0),1.5+Math.sin(time*.018)*1.5+(immersive?wander.y*.6:0),27-Math.sin(time*.013)*4-(immersive?3:0));lookGoal.set((tall?12:3)+(immersive?wander.x:0),tall?(immersive?1:10):.5,-14);if(immersive)lookGoal.y+=wander.y;}
  const blend=needsSnap||paused||reduced.matches?1:1-Math.exp(-Math.max(dt,.016)*1.45);camera.position.lerp(cameraGoal,blend);look.lerp(lookGoal,blend);camera.lookAt(look);camera.updateMatrixWorld();needsSnap=false;
 }
 const projected=new THREE.Vector3();
 function positionWords(dt){
  const w=viewportW,h=viewportH,tall=w/h<.9,margin=tall?20:w*.045;
  const bottom=immersive?(tall?320:220):82,limit=immersive?(tall?4:10):(tall?2:4),candidates=[],boxes=[],placed=new Map();
  for(const word of words){const n=nodes[word.index];projected.copy(n.pos).project(camera);if(projected.z<=-1||projected.z>=1||Math.abs(projected.x)>1.03||Math.abs(projected.y)>1.03)continue;
   const px=(projected.x*.5+.5)*w,py=(-projected.y*.5+.5)*h;
   let x=px+17,y=py-word.h*.5,orientation='right';
   const pathPriority=active?.path.ids.includes(word.index)??false;
   if(active&&word.index===active.path.ids[0]&&(active.frozen||time-active.start>1)){x=px-word.w-18;orientation='left';}
   if(x+word.w>w-margin){x=px-word.w-18;orientation='left';}
   if(pathPriority&&x<margin){x=Math.max(margin,Math.min(w-margin-word.w,px-word.w*.5));y=py-word.h-25;orientation='above';}
   if(!immersive&&((!tall&&x<w*.64)||(tall&&y<h*.64)))continue;
   if(!immersive&&heroTextBoxes.some(b=>x<b.x+b.w&&x+word.w>b.x&&y<b.y+b.h&&y+word.h>b.y))continue;
   if(x<margin||x+word.w>w-margin||y<(immersive?145:50)||y+word.h>h-bottom)continue;
   let priority=word.index===selected?150:pathPriority?120-active.path.ids.indexOf(word.index)*2:40;
   priority+=(word.visible?5:0)-Math.abs(projected.x)*4-Math.abs(projected.y)*2;
   if(pathSelect.value!=='all'&&n.term.group===pathSelect.value)priority+=15;
   if(!immersive&&focusedHomepage&&n.term.name==='Revenue')continue;
   if(!immersive&&['TikTok Shop','LIVE selling',focusedHomepage?'Owned audience building':'Revenue','Creator commerce'].includes(n.term.name))priority+=35;
   if(n.growth>1.08)priority+=5;
   candidates.push({word,x,y,w:word.w,h:word.h,priority,orientation});
  }
  candidates.sort((a,b)=>b.priority-a.priority);
  for(const box of candidates){if(placed.size>=limit)break;const gap=tall?13:22;if(boxes.some(b=>box.x<b.x+b.w+gap&&box.x+box.w+gap>b.x&&box.y<b.y+b.h+gap&&box.y+box.h+gap>b.y))continue;placed.set(box.word,box);boxes.push(box);}
  const activeElement=document.activeElement;
  for(const word of words){const box=placed.get(word),pinned=activeElement===word.el&&word.visible,visible=!!box||pinned;const target=visible?1:0;word.alpha+=(target-word.alpha)*((paused||!dt)?1:1-Math.exp(-dt*5));if(Math.abs(target-word.alpha)<.005)word.alpha=target;
   if(box&&!pinned){const transform='translate3d('+box.x.toFixed(1)+'px,'+box.y.toFixed(1)+'px,0)';if(word._transform!==transform){word.el.style.transform=transform;word._transform=transform;}}
   if(box){const left=box.orientation==='left',above=box.orientation==='above';if(word._left!==left){word.el.classList.toggle('label-left',left);word._left=left;}if(word._above!==above){word.el.classList.toggle('label-above',above);word._above=above;}}
   const opacity=word.alpha.toFixed(3);if(word._opacity!==opacity){word.el.style.opacity=opacity;word._opacity=opacity;}const visibility=word.alpha>.04?'visible':'hidden';if(word._visibility!==visibility){word.el.style.visibility=visibility;word._visibility=visibility;}
   if(word.visible!==visible){word.el.setAttribute('aria-hidden',String(!visible));word.visible=visible;}const tabIndex=visible&&immersive?0:-1;if(word._tabIndex!==tabIndex){word.el.tabIndex=tabIndex;word._tabIndex=tabIndex;}const growing=nodes[word.index].growth>1.05;if(word._growing!==growing){word.el.classList.toggle('growing',growing);word._growing=growing;}}
 }
 function render(dt=0){if(!contextReady)return;updateNodes(dt);updateEdges();positionCamera(dt);positionWords(dt);renderer.render(scene,camera);rendered++;}
 function animate(stamp){raf=0;if(paused||!onScreen||document.hidden||!contextReady){last=0;return;}const minFrame=1000/CONFIG.targetFps;if(last&&stamp-last<minFrame){raf=requestAnimationFrame(animate);return;}const dt=last?Math.min((stamp-last)/1000,.5):0;last=stamp;time+=dt*CONFIG.speed;
  if(time>=nextAt&&!active){const next=immersive?(pathIndex>=0?pathIndex:0):Math.floor(time/24)%paths.length;begin(next);}
  if(time>=nextProximity){nextProximity=time+3.5;let linked=0;for(let k=0;k<60&&linked<2;k++){const a=Math.floor(random()*terms.length),b=Math.floor(random()*terms.length);if(a===b||nodes[a].degree||nodes[b].degree)continue;const relevant=nodes[a].term.group===nodes[b].term.group||paths.some(p=>p.ids.includes(a)&&p.ids.includes(b));const dist=nodes[a].pos.distanceTo(nodes[b].pos);if(relevant&&dist>2&&dist<7){connect(a,b);linked++;}}}
  render(dt);raf=requestAnimationFrame(animate);
 }
 function resume(){if(!raf&&!paused&&onScreen&&!document.hidden&&contextReady){last=0;raf=requestAnimationFrame(animate);}}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function pauseUI(){pause.disabled=false;pause.setAttribute('aria-pressed',String(paused));pauseText.textContent=paused?'Play motion':'Pause motion';pause.querySelector('.symbol').textContent=paused?'▷':'Ⅱ';}
 pause.addEventListener('click',()=>{paused=!paused;pauseUI();if(paused)stop();else{if(active?.frozen){active=null;nextAt=time+1;}resume();}});
 reduced.addEventListener('change',e=>{paused=e.matches;pauseUI();paused?stop():resume();});
 function resize(){const w=art.clientWidth,h=art.clientHeight;if(!w||!h)return;viewportW=w;viewportH=h;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);measure();render();}
 new ResizeObserver(resize).observe(art);new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;onScreen?resume():stop();},{threshold:0}).observe(art);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():resume());
 document.addEventListener('wf-theme',e=>{dark=e.detail;scene.background.set(background());scene.fog.color.set(background());hemi.intensity=dark?1.25:2.1;edges.forEach(e=>e.line.material.color.set(dark?'#6f9d86':'#387354'));render();});
 document.addEventListener('wf-focus',e=>{immersive=e.detail;needsSnap=true;focusPoint=null;selected=-1;wander.x=0;wander.y=0;pathSelect.value='all';measure();resize();if(immersive){begin(0,true);}else{status.textContent='';}resume();});
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 canvas.addEventListener('pointerdown',e=>{if(!immersive||e.button!==0)return;drag={x:e.clientX,y:e.clientY,wx:wander.x,wy:wander.y,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved ||= Math.abs(dx)+Math.abs(dy)>5;const span=viewportW/viewportH<.9?23:40;wander.x=THREE.MathUtils.clamp(drag.wx-dx/viewportW*span,-32,32);wander.y=THREE.MathUtils.clamp(drag.wy+dy/viewportH*20,-15,15);if(paused)render();});
 canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(spheres)[0];if(hit?.instanceId<terms.length)selectConcept(hit.instanceId);}drag=null;canvas.classList.remove('dragging');});
 for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;canvas.classList.remove('dragging');});
 document.addEventListener('keydown',e=>{if(!immersive||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;const moves={ArrowLeft:[-1.8,0],ArrowRight:[1.8,0],ArrowUp:[0,1.2],ArrowDown:[0,-1.2]};if(!moves[e.key])return;e.preventDefault();wander.x=THREE.MathUtils.clamp(wander.x+moves[e.key][0],-32,32);wander.y=THREE.MathUtils.clamp(wander.y+moves[e.key][1],-15,15);render();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextReady=false;stop();art.classList.remove('ready');wordsRoot.hidden=true;pause.disabled=true;pauseText.textContent='Still view';nextButton.disabled=true;});
 canvas.addEventListener('webglcontextrestored',()=>{contextReady=true;wordsRoot.hidden=false;nextButton.disabled=false;art.classList.add('ready');pauseUI();resize();resume();});
 window.addEventListener('pagehide',stop);window.addEventListener('pageshow',resume);
 window.workfriendsScene={get state(){return{nodes:count,concepts:terms.length,connections:edges.length,time,rendered,paused,onScreen,theme:dark?'ink':'paper',immersive,exchanges,completed,secondary,activePath:active?.path.name??null,stage:document.getElementById('encounter-stage').textContent,camera:camera.position.toArray(),wander:{...wander},visibleWords:words.filter(w=>w.visible).map(w=>terms[w.index].name),growth:Object.fromEntries(paths[0].ids.map(id=>[terms[id].name,+nodes[id].growth.toFixed(3)])),renderer:'WebGL / Three.js'};}};
 document.fonts.ready.then(()=>{measure();render();});
 clearTimeout(fallbackTimer);nextButton.disabled=false;pathSelect.disabled=false;pauseUI();resize();art.classList.add('ready');
 document.removeEventListener('wf-path',rememberPath);document.removeEventListener('wf-concept',rememberConcept);
 if(immersive){begin(0,true);if(pendingSelection)document.dispatchEvent(new CustomEvent(pendingSelection.name,{detail:pendingSelection.detail}));}
 pendingSelection=null;resume();document.dispatchEvent(new CustomEvent('wf-ready'));
}catch(error){clearTimeout(fallbackTimer);document.removeEventListener('wf-path',rememberPath);document.removeEventListener('wf-concept',rememberConcept);pause.disabled=true;pauseText.textContent='Still view';wordsRoot.hidden=true;nextButton.disabled=true;pathSelect.disabled=true;document.getElementById('return-field').disabled=true;document.getElementById('encounter-copy').textContent='Explore the roles, capabilities and commercial pathways through the Read the Universe link.';console.info('Workfriends: the still and the complete readable network remain available.',error.message);}

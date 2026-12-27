'use strict';
const $=id=>document.getElementById(id), select=$('site'), scene=$('scene'), status=$('status');
let sites, viewer, shape, active='', version=0, opened=false, target, radius, az, tilt, range, region;
const C=window.Cesium, clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
function message(s){status.textContent=s||'';status.hidden=!s;}
function ready(b){for(const button of document.querySelectorAll('#model-panel button'))button.disabled=!b;}
function position(){
 if(!target)return;
 viewer.camera.lookAt(target,new C.HeadingPitchRange(az,tilt,range));
 viewer.scene.light.direction=C.Cartesian3.clone(viewer.camera.directionWC,viewer.scene.light.direction);
 viewer.scene.requestRender();
 if($('scale'))$('scale').textContent=`${(lastFit/range).toFixed(1)}×`;
}
function viewpoint(view){
 if(!shape)return;
 target=shape.boundingSphere.center.clone();
 az=.24+(view==='side'?Math.PI/2:0);
 tilt=view==='overview'?-.66:-.18;
 range=lastFit/(view==='approach'?2.2:1);
 position();
}
function move(direction){
 if(!target)return;
 const local={a:[-1,0,0],d:[1,0,0],w:[0,1,0],s:[0,-1,0],q:[0,0,-1],e:[0,0,1]};
 const [right,forward,up]=local[direction];
 const offset=new C.Cartesian3(right*Math.cos(az)+forward*Math.sin(az),forward*Math.cos(az)-right*Math.sin(az),up);
 C.Cartesian3.multiplyByScalar(offset,range*.05,offset);
 C.Matrix4.multiplyByPointAsVector(C.Transforms.eastNorthUpToFixedFrame(target),offset,offset);
 C.Cartesian3.add(target,offset,target);
 position();
}
function zoom(f){if(!target)return;range=clamp(range*f,radius*.18,radius*14);position();}
function rotate(x,y){if(!target)return;az-=x*.008;tilt=clamp(tilt+y*.008,-1.54,.6);position();}
async function openSite(key){
 const mark=++version, r=sites.find(x=>x.key===key); if(!r)return;
 active=key;target=null;opened=false;ready(false);
 $('address').textContent=r.address;$('description').textContent=r.desc;
 for(const pin of document.querySelectorAll('.pin'))pin.setAttribute('aria-pressed',`${pin.dataset.key===key}`);
 $('name').textContent=r.name;$('zh').textContent=r.zh;
 $('district').textContent=`${String(r.id).padStart(2,'0')} / ${r.district}`;
 $('count').textContent=`${sites.indexOf(r)+1} / ${sites.length}`;
 if(shape){viewer.scene.primitives.remove(shape);shape=null;}
 message('Loading model…');
 try{
  if(!r.entry)throw Error('Model temporarily unavailable.');
  message('Loading 3D tiles…');
  const model=await C.Cesium3DTileset.fromUrl(r.entry,{maximumScreenSpaceError:r.key==='GreenIslandLighthouse'?2:6,cacheBytes:192*1024**2,maximumCacheOverflowBytes:192*1024**2,skipLevelOfDetail:false,showCreditsOnScreen:false,backFaceCulling:false});
  if(mark!==version){model.destroy();return;}
  shape=viewer.scene.primitives.add(model);
  model.tileFailed.addEventListener(e=>{if(mark===version){console.warn('Tile not loaded',e.url,e.message);if(!opened)message('A model tile could not be loaded. Check the connection or try selecting the monument again.');}});
  model.tileVisible.addEventListener(()=>{if(mark===version&&!opened){opened=true;message('');ready(true);}});
  radius=Math.max(.25,model.boundingSphere.radius);viewer.camera.frustum.near=Math.min(1,radius*.035);
  viewer.resize();
  lastFit=fitRange();
  viewpoint('overview');
  setTimeout(()=>{if(mark===version&&!opened)message('Model tiles did not render. Check WebGL support or reselect the model to try again.');},24000);
 }catch(e){if(mark===version){console.error(e);message(e.message||'Unable to load model.');ready(false);}}
}
let lastFit;
function fitRange(){
 const {fovy,aspectRatio}=viewer.camera.frustum;
 const halfAngle=Math.atan(Math.tan(fovy/2)*Math.min(1,aspectRatio));
 return radius*1.06/Math.sin(halfAngle);
}
function resize(){
 if(!viewer||!scene.clientWidth||!scene.clientHeight)return;
 const previousFit=lastFit;
 viewer.resize();
 if(target){
  lastFit=fitRange();
  if(previousFit)range*=lastFit/previousFit;
  position();
 }else viewer.scene.requestRender();
}

async function buildMap(){
 const svg=$('coast'),pins=$('pins'),ns='http://www.w3.org/2000/svg';
 const project=(x,y)=>[22+(x-113.80)*605,282-(y-22.15)*657];
 const node=(tag,props)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(props))el.setAttribute(k,v);svg.append(el);return el;};
 svg.setAttribute('preserveAspectRatio','none');
 try{
  const g=await (await fetch('hong-kong.json')).json();
  const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  for(const poly of polygons){const d=poly.map(r=>'M'+r.map(([x,y])=>project(x,y).map(n=>n.toFixed(2)).join(',')).join('L')+'Z').join('');node('path',{d,class:'land','fill-rule':'evenodd'});}
  for(const [x,y,label] of [[114.112,22.421,'NEW TERRITORIES'],[113.91,22.271,'LANTAU'],[114.198,22.167,'HONG KONG ISLAND']]){
   const [px,py]=project(x,y);node('text',{x:px,y:py,class:'map-label'}).textContent=label;
  }
 }catch(e){console.warn('Map outline unavailable',e);}
 for(const r of sites){
  const [x,y]=project(r.lon,r.lat);const btn=document.createElement('button');btn.className='pin';btn.style.left=`${x/4.2}%`;btn.style.top=`${y/3.04}%`;btn.dataset.key=r.key;btn.setAttribute('aria-label',`${r.id}. ${r.name}`);btn.title=r.name;btn.setAttribute('aria-pressed',`${select.value===r.key}`);const label=document.createElement('span');label.textContent=r.id;btn.append(label);pins.append(btn);
  btn.addEventListener('click',()=>{select.value=r.key; openSite(r.key);});
 }
}

async function init(){
 ready(false);
 try{sites=await (await fetch('catalog.json')).json();}catch(e){message('Open this viewer from a web server.');return;}
 sites.forEach(r=>select.add(new Option(r.name,r.key)));select.value='StanleyMosque';buildMap();
 try{
  viewer=new C.Viewer(scene,{globe:false,skyBox:false,skyAtmosphere:false,sun:false,moon:false,baseLayer:false,baseLayerPicker:false,animation:false,timeline:false,geocoder:false,homeButton:false,sceneModePicker:false,navigationHelpButton:false,fullscreenButton:false,infoBox:false,selectionIndicator:false,requestRenderMode:true,maximumRenderTimeChange:Infinity,scene3DOnly:true});
  viewer.scene.screenSpaceCameraController.enableInputs=false;viewer.scene.backgroundColor=C.Color.fromCssColorString('#263730');
  viewer.scene.fog.enabled=false;viewer.scene.light=new C.DirectionalLight({direction:new C.Cartesian3(0,0,-1),intensity:1.35});
 }catch(e){message('This viewer needs a browser with WebGL 2 enabled.');return;}
 select.addEventListener('change',()=>openSite(select.value));
 for(const button of document.querySelectorAll('[data-step]'))button.onclick=()=>{
  select.selectedIndex=(select.selectedIndex+Number(button.dataset.step)+sites.length)%sites.length;
  openSite(select.value);
 };
 for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>viewpoint(button.dataset.view);
 for(const button of document.querySelectorAll('[data-move]'))button.onclick=()=>move(button.dataset.move);
 document.addEventListener('keydown',event=>{
  if(!opened||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('select,dialog'))return;
  const key=event.key.toLowerCase();
  if(['a','w','s','d','q','e'].includes(key))move(key);
 });

 const pointers=new Map();let pinch=0;
 function separation(){let [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;}
 scene.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;scene.focus({preventScroll:true});scene.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=separation();});
 scene.addEventListener('pointermove',e=>{const a=pointers.get(e.pointerId);if(!a)return;let b={x:e.clientX,y:e.clientY};pointers.set(e.pointerId,b);if(pointers.size===1){rotate(b.x-a.x,b.y-a.y);}else{let next=separation();if(pinch>0&&next>0)zoom(pinch/next);pinch=next;}});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(evt,e=>{pointers.delete(e.pointerId);pinch=separation();});
 scene.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.026:.0012),-.42,.42)));},{passive:false});
 scene.addEventListener('keydown',e=>{const a={ArrowLeft:()=>rotate(-18,0),ArrowRight:()=>rotate(18,0),ArrowUp:()=>rotate(0,18),ArrowDown:()=>rotate(0,-18),'+':()=>zoom(.83),'=':()=>zoom(.83),'-':()=>zoom(1.2)};if(Object.hasOwn(a,e.key)){e.preventDefault();a[e.key]();}});
 $('plus').addEventListener('click',()=>zoom(.82));$('minus').addEventListener('click',()=>zoom(1.22));new ResizeObserver(resize).observe(scene);
 openSite(select.value);
}
init();

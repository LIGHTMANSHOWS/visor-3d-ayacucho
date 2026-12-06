import * as T from './three.js';
import {buildStage as suitStage} from './stage.js';
import {buildStage as flagStage} from './p-stage.js';
import {createDancers} from './dancers.js';
import {createLedDancers} from './led-dancers-lor.mjs';
import {trajes} from './trajes.js';
import {flags} from './flags-v2.js';
const $=id=>document.getElementById(id),v=$('media'),el=$('scene'),box=$('viewer'),seek=$('seek'),status=$('message');
const selected=new URLSearchParams(location.search).get('show'),solo=selected==='tijeras-led',ldp=selected!=='pincelada',name=solo?'Danzantes de Tijeras LED':ldp?'Tijeras versus Breaking':'Pincelada · Ayacucho',key=solo?'tijeras-led':ldp?'tijeras':'pincelada',duration=solo?194.05:ldp?638.05:567.5;
if(solo)document.querySelector('nav').style.display='none';$('title').textContent=name;document.title='LIGHTMAN · '+name+' en 3D';document.querySelector('a[data-kind='+key+']').setAttribute('aria-current','true');const fmt=t=>Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');$('total').textContent=fmt(duration);seek.max=duration;
const get=async(f,bin=false)=>{const r=await fetch('./'+f);if(!r.ok)throw Error(f);return bin?new Uint8Array(await r.arrayBuffer()):r.json()};
const fail=m=>{v.pause();$('welcome').hidden=false;status.textContent=m;};let active=false,ready=false;
const toggle=()=>{if(!ready)return;if(!v.paused){v.pause();return}if(v.ended)v.currentTime=0;v.play().catch(()=>fail('No se pudo reproducir. Toca Reproducir para reintentar.'));};
$('start').onclick=$('play').onclick=toggle;v.onplaying=()=>{active=true;$('welcome').hidden=true;status.textContent='';$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar')};v.onpause=()=>{$('play').textContent='▶';$('play').setAttribute('aria-label','Reproducir')};v.onended=()=>{$('welcome').hidden=false;$('start').textContent='↻ Volver a ver'};seek.oninput=()=>{if(v.readyState)v.currentTime=Math.min(+seek.value,duration-.001)};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await box.requestFullscreen()}catch{status.textContent='Gira el celular para ampliar la vista.'}};if(!box.requestFullscreen)$('full').hidden=true;
v.onerror=()=>fail('El video no cargó. Revisa tu conexión y vuelve a abrir el enlace.');v.src=solo?'./tijeras-led-20261205.mp4':ldp?'./tijeras-20261205.mp4':'./pincelada.mp4';
try{
 const [data,extra]=await Promise.all(ldp?[get('trajes.json'),get('trajes.rgb',true)]:[get('pincelada.json'),get('motion.json')]);
 const motion=solo?await get('led-motion.json'):null;
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true});renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;const scene=new T.Scene();scene.background=new T.Color(ldp?'#080e18':'#050911');const cam=new T.PerspectiveCamera(ldp?33:34,1,.1,250);
 const params=ldp?{width:16,depth:8,height:1.2,runway:5,runwayWidth:4}:{width:data.stageWidth,depth:data.stageDepth,height:1.2,runway:data.runwayLength,runwayWidth:data.runwayWidth};
 const model=(ldp?suitStage:flagStage)(T,params);model.groups.cotas.visible=false;scene.add(model.root);
 const texture=new T.VideoTexture(v);texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;
 const map=ldp?[[0,0,3182,617],[914,617,2268,1234],[0,617,914,1543],[3182,617,914,1543]]:[[512,0,1792,256],[768,256,1280,512],[0,256,512,640],[2304,256,512,640]];
 model.screens.forEach((m,i)=>{const [x,y,w,h]=map[i];m.geometry=m.geometry.clone();const uv=m.geometry.attributes.uv;for(let n=0;n<uv.count;n++)uv.setXY(n,(x+uv.getX(n)*w)/(ldp?4096:2816),1-(y+(1-uv.getY(n))*h)/(ldp?2160:896));uv.needsUpdate=true;m.material=new T.MeshBasicMaterial({map:texture,toneMapped:false});});
 let anim,dirty=true;
 if(ldp){
  model.root.traverse(o=>{if(o.name==='Referencia persona 1.75 m')o.visible=false});scene.add(new T.HemisphereLight(0xf9f7ff,0x4d596b,2.2));const bulb=new T.DirectionalLight(0xffefcf,2.3);bulb.position.set(-4,16,18);scene.add(bulb);
  if(solo){const dancers=createLedDancers(T,scene,extra,motion);anim=t=>dancers.render(t<96?t:t+444,1)}else{const suit=trajes(T,scene,extra,data);anim=t=>suit(Math.floor(t*20+1e-7),100);}
 }else{
  model.groups.cubierta.visible=model.groups.tela.visible=data.showRoof;model.root.traverse(m=>{if(['Superficie principal','Superficie pasarela'].includes(m.name))m.material.color.set('#151922');if(['Junta modular','Junta pasarela'].includes(m.name))m.visible=false});scene.add(new T.AmbientLight(0xffffff,.8));for(const [x,y,z,n] of [[-10,18,22,2],[15,10,-4,.5]]){const l=new T.DirectionalLight(0xffffff,n);l.position.set(x,y,z);scene.add(l)}
  const floor=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:'#060a12',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.025,8);scene.add(floor);
  const dance=createDancers(T,model,params,extra);dance.group.visible=data.showDancers;
  const cv=data.flags.map(()=>{const c=document.createElement('canvas');c.width=60;c.height=42;return c});const update=flags(T,scene,data.flags,cv,data.gain),atlas=new Map;
  const pic=n=>{if(!atlas.has(n)){const im=new Image();im.onload=()=>dirty=true;im.src='./atlas/'+n;atlas.set(n,im)}return atlas.get(n)};
  anim=t=>{const seg=data.segments.filter(s=>s.newStart<=t).at(-1)??data.segments[0];dance.render(Math.max(0,t+seg.oldStart-seg.newStart),true);
   data.tracks.forEach((clips,i)=>{const ctx=cv[i].getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,60,42);const ix=clips.findIndex(c=>t>=c[0]&&t<c[1]),cl=clips[ix];if(!cl)return;const im=pic(cl[2]);if(cl[1]-t<3&&clips[ix+1])pic(clips[ix+1][2]);if(!im.complete||!im.naturalHeight)return;ctx.imageSmoothingEnabled=false;ctx.globalAlpha=data.brightness*Math.max(0,Math.min(1,t/.36,(duration-.02-t)/.58));ctx.drawImage(im,i*60,(Math.floor((t-cl[0])*25*cl[3]+1e-7)%Math.floor(im.naturalHeight/42))*42,60,42,0,0,60,42);ctx.globalAlpha=1;});update();
   if(atlas.size>4){const current=new Set(data.tracks.flatMap(tr=>tr.filter(c=>c[0]<t+4&&c[1]>t-1).map(c=>c[2])));for(const n of atlas.keys())if(!current.has(n))atlas.delete(n)}
  };
 }
 let closeView=false;const cameraButton=document.getElementById('camera');if(cameraButton){cameraButton.hidden=!solo;cameraButton.onclick=()=>{closeView=!closeView;cameraButton.textContent=closeView?'Vista general':'Ver danzantes';resize()}};
 const resize=()=>{const w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
 if(ldp){const dist=Math.max(27,33.5/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect))*1.01;if(solo&&closeView){cam.position.set(2.0,5.3,7+Math.max(12,12/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect)));cam.lookAt(0,2.5,6)}else{cam.position.set(1.6,8,7+dist);cam.lookAt(0,5.4,6)}}
 else{let theta=.16,phi=1.36,r=43,tar=new T.Vector3(0,4.7,4.5);if(data.cameraView==='frontal'){theta=0;phi=Math.PI/2;tar.y=5}if(data.cameraView==='planta'){theta=0;phi=.01;r=48;tar.set(0,0,5.5)}r=Math.max(r,33/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect));cam.position.set(tar.x+r*Math.sin(phi)*Math.sin(theta),tar.y+r*Math.cos(phi),tar.z+r*Math.sin(phi)*Math.cos(theta));cam.lookAt(tar)}cam.updateProjectionMatrix();dirty=true};
 new ResizeObserver(resize).observe(box);resize();let last=-1;v.onseeked=()=>dirty=true;v.onloadeddata=()=>dirty=true;
 function frame(){const t=v.currentTime,k=Math.floor(t*(ldp?20:50)+1e-7);if(k!==last||dirty){anim(t);renderer.render(scene,cam);last=k;dirty=false;seek.value=t;$('elapsed').textContent=fmt(t);el.dataset.frame=k;}requestAnimationFrame(frame)}frame();
 ready=true;$('start').textContent='▶ Reproducir';$('start').disabled=$('play').disabled=false;
}catch(e){console.error(e);fail('No se pudo cargar el escenario 3D. Abre el enlace en un navegador con WebGL activado.');}

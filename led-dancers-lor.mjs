// Articulated, volumetric LED costumes. Poses and lighting share the video clock.
export function createLedDancers(T,scene,rgb,motion){
 const group=new T.Group();group.name='Danzantes de Tijeras LED · cuerpos articulados 3D';scene.add(group);
 const V=T.Vector3,up=new V(0,1,0),actors=[];
 const basisX=new V(),basisY=new V(),basisZ=new V(),basisMatrix=new T.Matrix4();
 // A cylinder has no front, but a costume does. The shortest up-to-bone
 // rotation can turn LEDs to the back when an arm or leg points down.
 function orientFront(quaternion,direction){
  basisY.copy(direction).normalize();basisZ.set(0,0,1).addScaledVector(basisY,-basisY.z);
  if(basisZ.lengthSq()<1e-8)basisZ.set(0,1,0).addScaledVector(basisY,-basisY.y);
  basisZ.normalize();basisX.crossVectors(basisY,basisZ).normalize();basisZ.crossVectors(basisX,basisY).normalize();
  basisMatrix.makeBasis(basisX,basisY,basisZ);quaternion.setFromRotationMatrix(basisMatrix);
 }
 const cloth=new T.MeshStandardMaterial({color:0x111827,roughness:.9}),skin=new T.MeshStandardMaterial({color:0x5d4337,roughness:.95}),boot=new T.MeshStandardMaterial({color:0x0b1019,roughness:.72}),silver=new T.MeshStandardMaterial({color:0xa2a8b5,metalness:.85,roughness:.25});
 function mesh(parent,geo,mat,pos=[0,0,0]){const m=new T.Mesh(geo,mat);m.position.set(...pos);parent.add(m);return m;}
 function line(parent,pts,material,r=.007,closed=false){const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),closed);return mesh(parent,new T.TubeGeometry(curve,Math.max(12,pts.length*3),r,4,closed),material);}
 const ring=(x,y,rx,ry,z,n=48)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i/n*Math.PI*2),y+ry*Math.sin(i/n*Math.PI*2),z]);
 const flower=(x,y,rx,ry,z)=>Array.from({length:81},(_,i)=>{const a=i/80*Math.PI*2,r=.8+.2*Math.cos(a*8);return [x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),z]});
 for(let slot=0;slot<5;slot++){
  const root=new T.Group();root.name='Danzante LED '+(slot+1);group.add(root);
  const channels=Array.from({length:30},()=>new T.MeshBasicMaterial({color:0x000000,toneMapped:false}));
  const lights=Array.from({length:30},()=>[]),halos=channels.map(m=>{const halo=new T.MeshBasicMaterial({transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});halo.color=m.color;return halo;});
  const led=(parent,region,pts,r=.007,closed=false)=>{
   const radius=Math.max(.012,r),core=line(parent,pts,channels[region-1],radius,closed),halo=line(parent,pts,halos[region-1],radius*2.1,closed);
   for(const m of [core,halo]){m.userData.lorRegion=region;lights[region-1].push(m)}return core;
  };
  const torso=new T.Group();root.add(torso);mesh(torso,new T.CylinderGeometry(.24,.19,.53,12),cloth);torso.scale.z=.68;
  led(torso,1,[[-.22,.23,.25],[-.23,0,.27],[-.19,-.22,.25],[0,-.27,.25],[.19,-.22,.25],[.23,0,.27],[.22,.23,.25]],.009);
  led(torso,2,[[ -.14,.25,.25],[0,.22,.27],[.14,.25,.25]]);
  led(torso,3,flower(0,0,.15,.17,.28),.008,true);led(torso,4,ring(0,0,.09,.10,.29),.007,true);
  const skirt=new T.Group();root.add(skirt);mesh(skirt,new T.CylinderGeometry(.22,.31,.34,12),cloth);skirt.scale.z=.68;
  led(skirt,12,[[-.23,.17,.25],[.23,.17,.25]],.009);
  led(skirt,13,[[-.24,.14,.26],[-.28,-.14,.28],[0,-.18,.29],[.28,-.14,.28],[.24,.14,.26]],.008);
  led(skirt,14,flower(0,-.015,.13,.13,.3),.007,true);led(skirt,15,ring(0,-.015,.075,.075,.31),.007,true);
  const head=new T.Group();root.add(head);mesh(head,new T.SphereGeometry(.115,14,10),skin);
  mesh(head,new T.CylinderGeometry(.23,.23,.035,24),cloth,[0,.14,0]);mesh(head,new T.CylinderGeometry(.18,.20,.21,20),cloth,[0,.25,0]);
  led(head,24,[[-.23,.36,.18],[0,.39,.20],[.23,.36,.18]],.008);
  led(head,27,[[-.17,.30,.20],[-.20,.24,.21],[-.13,.17,.22],[0,.15,.23],[.13,.17,.22],[.20,.24,.21],[.17,.30,.20]],.008);led(head,26,flower(0,.28,.095,.095,.23),.007,true);led(head,25,ring(0,.28,.047,.047,.24),.006,true);
  led(head,28,[[-.11,-.10,.10],[0,-.16,.13],[.11,-.10,.10]],.007);led(head,29,[[-.065,-.04,.115],[-.025,-.04,.12]],.004);led(head,30,[[.025,-.04,.12],[.065,-.04,.115]],.004);
  const limbs=[];
  // MediaPipe joints 0/2/4 and 6/8/10 are the wearer's LEFT side.
  // LOR: left arm 7, wrist 6, hand 5; right arm 8, wrist 9,
  // hand 10, scissors 11. Legs/boots keep that same wearer's laterality.
  for(const [a,b,r,regions] of [[0,2,.075,[7]],[1,3,.075,[8]],[2,4,.055,[7]],[3,5,.055,[8]],[6,8,.095,[20,21]],[7,9,.095,[16,17]],[8,10,.075,[20,21]],[9,11,.075,[16,17]]]){
   const g=new T.Group();root.add(g);mesh(g,new T.CylinderGeometry(r,r*.95,1,9),cloth);
   for(const [j,region] of regions.entries()){const x=(j?1:-1)*r*.68;led(g,region,[[x,-.43,r*.72],[x,-.08,r*1.05],[x,.43,r*.72]],.006);}
   limbs.push({g,a,b});
  }
  const hands=[],feet=[];
  for(let side=0;side<2;side++){
   const h=new T.Group();h.name=side?'Mano derecha':'Mano izquierda';root.add(h);mesh(h,new T.SphereGeometry(.05,8,6),skin);
   led(h,side?9:6,ring(0,.045,.055,.018,.05,20),.006,true);
   led(h,side?10:5,[[-.035,0,.053],[0,-.05,.06],[.035,0,.053]],.006);hands.push(h);
   const foot=new T.Group();root.add(foot);mesh(foot,new T.BoxGeometry(.14,.12,.28),boot,[0,0,.06]);
   foot.name=side?'Pie derecho':'Pie izquierdo';
   led(foot,side?19:23,[[-.075,-.055,-.07],[-.075,-.055,.20],[.075,-.055,.20],[.075,-.055,-.07]],.007);led(foot,side?18:22,[[-.05,.065,0],[.05,.065,.03],[-.05,.065,.07],[.05,.065,.11]],.006);feet.push(foot);
  }
  // Two separate steel blades, held in the right hand like the reference.
  const scissors=new T.Group();scissors.name='Tijera derecha · LOR R11';hands[1].add(scissors);scissors.position.set(.02,-.035,.06);scissors.rotation.z=-.55;
  for(const sign of [-1,1]){const blade=mesh(scissors,new T.BoxGeometry(.027,.22,.012),silver,[sign*.025,.10,.01]);blade.rotation.z=sign*.19;led(scissors,11,[[sign*.013,.015,.025],[sign*.035,.12,.025],[sign*.055,.21,.025]],.006);led(scissors,11,ring(sign*.028,-.012,.026,.030,.025,20),.006,true);}
  const shadow=mesh(group,new T.CircleGeometry(.39,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.55,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=1.255;
  actors.push({root,torso,skirt,head,limbs,hands,feet,scissors,channels,lights,shadow});
 }
 const readPose=time=>{
  const at=Math.max(0,Math.min(motion.frames.length-1,time*motion.fps)),i=Math.floor(at),f=at-i,a=motion.frames[i],b=motion.frames[Math.min(i+1,motion.frames.length-1)];
  return a.map((p,j)=>p.map((v,k)=>v+(b[j][k]-v)*f));
 };
 function render(sourceTime,brightness=1){
  // The final LED section has no matching filming: reuse measured phrases,
  // beat-scaled to its tempo, rather than label it motion capture of that section.
  const final=sourceTime>=540,local=final?sourceTime-540:sourceTime;
  for(let slot=0;slot<5;slot++){
   const A=actors[slot],t=final?8+(local*1.04+(slot===2?0:slot*.16))%78:Math.min(93.9,local);
   const points=readPose(t).map(p=>new V(...p)),sh=points[0].clone().add(points[1]).multiplyScalar(.5),hip=points[6].clone().add(points[7]).multiplyScalar(.5);
   // Keep a readable five-person formation; the video camera cuts do not move the stage.
   const x=(slot-2)*2.05,z=slot===2?7.2:slot%2?6.2:5.4;
   A.root.position.set(x,1.28,z);A.shadow.position.set(x,1.255,z);
   A.torso.position.copy(sh).add(hip).multiplyScalar(.5);A.torso.quaternion.setFromUnitVectors(up,sh.clone().sub(hip).normalize());
   A.skirt.position.copy(hip).add(new V(0,-.07,0));A.skirt.quaternion.copy(A.torso.quaternion);
   A.head.position.copy(points[12]);A.head.quaternion.copy(A.torso.quaternion);
   for(const {g,a,b} of A.limbs){const d=points[b].clone().sub(points[a]);g.position.copy(points[a]).add(points[b]).multiplyScalar(.5);orientFront(g.quaternion,d);g.scale.y=Math.max(.02,d.length());}
   A.hands.forEach((m,i)=>{m.position.copy(points[4+i]);m.quaternion.copy(A.limbs[2+i].g.quaternion)});
   A.feet.forEach((m,i)=>{m.position.copy(points[10+i]);m.rotation.y=.12*(i?1:-1)});
   const frame=Math.min(Math.floor(rgb.length/450)-1,Math.max(0,Math.floor(sourceTime*20+1e-7)));
   A.channels.forEach((m,region)=>{const off=frame*450+slot*90+region*3,r=rgb[off],g=rgb[off+1],b=rgb[off+2];m.color.setRGB(r/255*brightness,g/255*brightness,b/255*brightness,T.SRGBColorSpace);const on=brightness>0&&!!(r||g||b);for(const light of A.lights[region])light.visible=on;});
  }
 }
 return {group,render,actors,method:motion.method};
}

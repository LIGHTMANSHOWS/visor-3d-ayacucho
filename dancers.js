// @ts-nocheck
/* Rehearsal poses reconstructed locally; audio.currentTime is the only clock. */
export function createDancers(T,model,params,motionData){
 const window={DANCE_MOTION:motionData};const document={querySelector:()=>null};
 const motion=window.DANCE_MOTION;if(!motion)return;
 const MAX=motion.maxActors,frames=motion.frames,V=T.Vector3,Q=T.Quaternion,M=T.Matrix4;
 const group=new T.Group();group.name='Elenco 3D · posturas del ensayo';let attached=null,lastTime=-999;
 const skin=new T.MeshStandardMaterial({color:'#c68e69',roughness:.85}),dark=new T.MeshStandardMaterial({color:'#172336',roughness:.9}),shoe=new T.MeshStandardMaterial({color:'#e3e0d4',roughness:.85});
 const shades=['#c4b5a4','#272f43','#aa5169','#e6d8c3','#35677b','#d7ad62','#586c78','#713f54'];
 const shirt=new T.MeshStandardMaterial({color:'white',roughness:.8});
 const parts={};
 function part(name,geometry,material,colorize=false){const mesh=new T.InstancedMesh(geometry,material,MAX);mesh.name=name;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;if(colorize)for(let i=0;i<MAX;i++)mesh.setColorAt(i,new T.Color(shades[i%shades.length]));parts[name]=mesh;group.add(mesh);return mesh;}
 part('torso',new T.SphereGeometry(1,10,8),shirt,true);part('pelvis',new T.SphereGeometry(1,10,6),dark);
 part('head',new T.SphereGeometry(1,12,9),skin);part('hair',new T.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI*.51),dark);
 for(const side of ['L','R']){
  part('upperArm'+side,new T.CylinderGeometry(1,1,1,8),shirt,true);part('forearm'+side,new T.CylinderGeometry(1,.82,1,8),skin);
  part('thigh'+side,new T.CylinderGeometry(1,.82,1,8),dark);part('shin'+side,new T.CylinderGeometry(.85,.65,1,8),dark);
  part('hand'+side,new T.SphereGeometry(1,8,6),skin);part('foot'+side,new T.SphereGeometry(1,8,6),shoe);
 }
 const ident=new Q(),up=new V(0,1,0),scratch=new M(),position=new V(),scale=new V(),direction=new V(),quaternion=new Q();
 let active=0,diagnostics=[];
 function ellipsoid(name,slot,p,s){scratch.compose(p,ident,scale.set(...s));parts[name].setMatrixAt(slot,scratch);}
 function bone(name,slot,a,b,r){direction.copy(b).sub(a);const length=Math.max(.001,direction.length());quaternion.setFromUnitVectors(up,direction.normalize());position.copy(a).add(b).multiplyScalar(.5);scratch.compose(position,quaternion,scale.set(r,length,r));parts[name].setMatrixAt(slot,scratch);}
 function hidden(slot){scratch.makeScale(0,0,0);for(const p of Object.values(parts))p.setMatrixAt(slot,scratch);}
 function sample(t){const at=Math.max(0,Math.min(frames.length-1,t*motion.fps)),i=Math.floor(at),f=at-i;const a=frames[i],b=frames[Math.min(i+1,frames.length-1)],bm=new Map(b.map(r=>[r[0],r]));return a.map(row=>{const next=bm.get(row[0]);if(!next)return row;return row.map((v,k)=>k?v+(next[k]-v)*f:v);});}
 function render(t,force=false){
  if(attached!==model.root){if(group.parent)group.parent.remove(group);model.root.add(group);attached=model.root;const ref=model.root.getObjectByName('Referencia persona 1.75 m');if(ref)ref.visible=false;lastTime=-999;}
  group.visible=document.querySelector('#dancersVisible')?.checked!==false;
  if(!force&&Math.abs(t-lastTime)<.012)return;lastTime=t;active=0;diagnostics=[];const rows=sample(t),used=new Set();
  for(const row of rows){const slot=row[0];used.add(slot);active++;
   let x=row[1]*params.width/16,z=row[2]<=8?row[2]*params.depth/8:params.depth+(row[2]-8)*params.runway/5;
   const half=z>params.depth-.5?params.runwayWidth/2-.45:params.width/2-.5;x=Math.max(-half,Math.min(half,x));z=Math.max(.7,Math.min(params.depth+params.runway-.6,z));
   const joints=[];for(let j=0;j<17;j++)joints.push(new V(row[3+j*3]+x,row[4+j*3]+params.height+.025,row[5+j*3]+z));
   const sh=joints[3].clone().add(joints[4]).multiplyScalar(.5),hip=joints[9].clone().add(joints[10]).multiplyScalar(.5);
   direction.copy(sh).sub(hip);const len=direction.length();quaternion.setFromUnitVectors(up,direction.normalize());position.copy(sh).add(hip).multiplyScalar(.5);scratch.compose(position,quaternion,scale.set(.205,len*.62,.13));parts.torso.setMatrixAt(slot,scratch);
   ellipsoid('pelvis',slot,hip,[.17,.14,.12]);ellipsoid('head',slot,joints[0],[.115,.145,.108]);ellipsoid('hair',slot,joints[0],[.119,.15,.111]);
   for(const [side,si,ei,wi,hi,ki,ai,ti] of [['L',3,5,7,9,11,13,15],['R',4,6,8,10,12,14,16]]){
    bone('upperArm'+side,slot,joints[si],joints[ei],.066);bone('forearm'+side,slot,joints[ei],joints[wi],.043);
    bone('thigh'+side,slot,joints[hi],joints[ki],.09);bone('shin'+side,slot,joints[ki],joints[ai],.065);
    ellipsoid('hand'+side,slot,joints[wi],[.045,.07,.035]);position.copy(joints[ai]).add(joints[ti]).multiplyScalar(.5);ellipsoid('foot'+side,slot,position,[.064,.055,.115]);
   }
   diagnostics.push({slot,x,z,joints:joints.map(v=>v.toArray())});
  }
  for(let i=0;i<MAX;i++)if(!used.has(i))hidden(i);
  for(const p of Object.values(parts))p.instanceMatrix.needsUpdate=true;
  const label=document.querySelector('#dancerCount');if(label)label.textContent=`${active} bailarines · posturas del ensayo`;
 }
 window.stageDancers={group,render,sample,get active(){return active;},get diagnostics(){return diagnostics;},method:motion.method};
return window.stageDancers;
}

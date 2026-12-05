// @ts-nocheck
// Geometría del proyecto Ayacucho; unidades en metros.
export function buildStage(T,p){
 const root=new T.Group();root.name='LIGHTMAN_Ayacucho_T';
 const mats={};const groups={};
 for(const k of ['tarima','pantallas','fachada','truss','audio','cotas','cubierta','tela']){groups[k]=new T.Group();groups[k].name=k;root.add(groups[k]);}
 function mat(color,metalness=0,roughness=.7){let key=[color,metalness,roughness].join();return mats[key]||(mats[key]=new T.MeshStandardMaterial({color,metalness,roughness}));}
 function box(name,size,pos,color,group='fachada',metal=0){let m=new T.Mesh(new T.BoxGeometry(...size),mat(color,metal));m.position.set(...pos);m.name=name;m.castShadow=true;m.receiveShadow=true;groups[group].add(m);return m;}
 const rodGeo=new T.CylinderGeometry(1,1,1,6);
 function rod(name,a,b,r=.035,color='#c0c8d0',group='truss'){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=new T.Mesh(rodGeo,mat(color,.7,.3));m.scale.set(r,v.length(),r);m.position.copy(new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.name=name;groups[group].add(m);return m;
 }
 const {width:w,depth:d,runway:l,runwayWidth:rw,height:h}=p;
 box('Tarima principal estimada',[w,h,d],[0,h/2,d/2],'#20232a','tarima');
 box('Pasarela central avance indicado',[rw,h,l],[0,h/2,d+l/2],'#272b33','tarima');
 box('Superficie principal',[w,.045,d],[0,h+.023,d/2],'#383c43','tarima');
 box('Superficie pasarela',[rw,.045,l],[0,h+.023,d+l/2],'#41464f','tarima');
 for(let x=-w/2+2;x<w/2;x+=2)rod('Junta modular',[x,h+.05,0],[x,h+.05,d],.009,'#60656e','tarima');
 for(let z=2;z<d;z+=2)rod('Junta modular',[-w/2,h+.05,z],[w/2,h+.05,z],.009,'#60656e','tarima');
 for(let z=d+1;z<d+l;z+=1)rod('Junta pasarela',[-rw/2,h+.05,z],[rw/2,h+.05,z],.009,'#71757c','tarima');
 rod('Borde pasarela izquierdo',[-rw/2,h+.07,d],[-rw/2,h+.07,d+l],.018,'#d5a756','tarima');
 rod('Borde pasarela derecho',[rw/2,h+.07,d],[rw/2,h+.07,d+l],.018,'#d5a756','tarima');
 box('Fondo negro',[17,10.5,.18],[0,5.25,-.8],'#090b10');
 box('Portico izquierdo',[1.7,10.6,1],[-8.2,5.3,d-.5],'#14171e');
 box('Portico derecho',[1.7,10.6,1],[8.2,5.3,d-.5],'#14171e');
 box('Coronacion',[18.1,.85,1],[0,11,d-.5],'#13161d');
 box('Cenefa frontal negra',[18.1,3.6,.4],[0,9.6,d-.4],'#13161d');
 const screens=[];
 function screen(name,width,height,x,y,z,pixels){
  box('Marco '+name,[width+.26,height+.26,.22],[x,y,z],'#080b10','pantallas');
  let m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({color:'#183239',emissive:'#183239',emissiveIntensity:.55,roughness:.8,side:T.DoubleSide}));
  m.position.set(x,y,z+.125);m.name=name;m.userData={screen:true,width,height,pixels};groups.pantallas.add(m);screens.push(m);
 }
 screen('Superior',14,2,0,9.1,d-.125,'3584 × 512');
 screen('Central',10,4,0,h+3.2,.05,'2560 × 1024');
 for(let sign of [-1,1]){
  // Align each LED face and the front of its base with the main deck edge.
  box('Torre lateral',[5.6,8.7,.5],[sign*12.1,4.35,d-.475],'#13161c');
  screen(sign<0?'Lateral izquierda':'Lateral derecha',4,5,sign*12.1,5.05,d-.125,'1024 × 1280');
  box('Base torre lateral',[5.8,.35,2],[sign*12.1,.175,d-1],'#171a20');
  for(let y=4;y<8.3;y+=.44)box('Modulo line array',[.65,.4,.72],[sign*8.95,y,1.35],'#151920','audio');
  box('Subgrave',[1.3,1.4,1.0],[sign*8.8,.7,1.5],'#11151b','audio');
  for(let side of [-1,1])for(let y=0;y<10;y+=1.2){
   let x=sign*7.9+side*.26;
   rod('Montante de truss',[x,y,.55],[x,y+1.2,.55]);
   rod('Diagonal de truss',[sign*7.9-.26,y,.55],[sign*7.9+.26,y+1.2,.55],.022);
  }
  for(let j=0;j<4;j++)box('Luminaria lateral',[.22,.35,.28],[sign*7.15,2.6+j*1.5,1.0],'#242a33','truss');
 }
 const roofBack=-1.5,roofFront=d+2;
 for(let z of [roofBack,roofFront]){
  const n=32;let points=[];
  for(let i=0;i<=n;i++){let x=-18+36*i/n,y=9.3+4.5*Math.cos(x/18*Math.PI/2);points.push([x,y,z]);}
  for(let i=0;i<n;i++){
   let a=points[i],b=points[i+1];rod('Arco de cubierta',a,b,.055,'#c0c8d0','cubierta');
   rod('Arco exterior',[a[0],a[1]+.55,z],[b[0],b[1]+.55,z],.055,'#c0c8d0','cubierta');
   rod('Diagonal cubierta',a,[b[0],b[1]+.55,z],.028,'#c0c8d0','cubierta');
   if(i%2===0)rod('Montante cubierta',a,[a[0],a[1]+.55,z],.03,'#c0c8d0','cubierta');
  }
 }
 for(let x=-16;x<=16;x+=4){let y=9.3+4.5*Math.cos(x/18*Math.PI/2);rod('Correa cubierta',[x,y,roofBack],[x,y,roofFront],.045,'#c0c8d0','cubierta');}
 // Opaque dark fabric follows the roof arches, with a light drape between ribs.
 const fabricY=(x,t)=>9.3+4.5*Math.cos(x/18*Math.PI/2)+.70-.07*Math.sin(Math.PI*t)+.018*Math.sin(x*6+t*18)*Math.sin(Math.PI*t);
 const fabricVertices=[],fabricUV=[],fabricIndices=[],nx=96,nz=32;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=-18+36*i/nx,t=j/nz;
  fabricVertices.push(x,fabricY(x,t),roofBack+(roofFront-roofBack)*t);fabricUV.push(i/nx,t);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=j*(nx+1)+i,b=a+1,c=a+nx+1,e=c+1;fabricIndices.push(a,c,b,b,c,e);
 }
 const fabricGeometry=new T.BufferGeometry();fabricGeometry.setAttribute('position',new T.Float32BufferAttribute(fabricVertices,3));fabricGeometry.setAttribute('uv',new T.Float32BufferAttribute(fabricUV,2));fabricGeometry.setIndex(fabricIndices);fabricGeometry.computeVertexNormals();
 const fabric=new T.Mesh(fabricGeometry,new T.MeshStandardMaterial({color:'#12151b',roughness:1,metalness:0,side:T.DoubleSide}));fabric.name='Toldo de tela oscura continuo';fabric.castShadow=true;fabric.receiveShadow=true;groups.tela.add(fabric);
 for(let x=-18;x<=18;x+=3)for(let j=0;j<nz;j++){
  const t=j/nz,u=(j+1)/nz;rod('Costura de tela',[x,fabricY(x,t)+.015,roofBack+(roofFront-roofBack)*t],[x,fabricY(x,u)+.015,roofBack+(roofFront-roofBack)*u],.012,'#34373d','tela');
 }
 for(let x=-6.5;x<=6.5;x+=1.3){
  box('Foco cenital',[.3,.35,.28],[x,7.5,1.8],'#252a32','truss');
 }
 rod('Barra luminarias',[-7,7.8,1.8],[7,7.8,1.8],.055);
 // A scale reference standing on the main platform.
 const human=new T.Group();human.name='Referencia persona 1.75 m';
 let body=new T.Mesh(new T.CylinderGeometry(.15,.13,.7,10),mat('#acb9c6'));body.position.set(0,.95,0);human.add(body);
 let head=new T.Mesh(new T.SphereGeometry(.125,12,8),mat('#acb9c6'));head.position.y=1.61;human.add(head);
 for(let s of [-1,1]){let leg=new T.Mesh(new T.CylinderGeometry(.065,.06,.75,8),mat('#acb9c6'));leg.position.set(s*.09,.375,0);human.add(leg);let arm=new T.Mesh(new T.CylinderGeometry(.045,.04,.65,8),mat('#acb9c6'));arm.position.set(s*.22,.93,0);arm.rotation.z=s*.12;human.add(arm);}
 human.position.set(-w/2+1.5,h+.05,d-1.1);groups.tarima.add(human);
 root.userData={parameters:p,units:'metres',basis:'Foto frontal y plantilla aportada. Base y ancho de pasarela estimados. Avance 5 m aproximado indicado por usuario.',frontAlignment:'Cenefa superior y laterales alineados con el filo frontal de la tarima principal.',canopy:'Tela oscura continua sobre los arcos de cubierta, según foto de referencia.',screens:screens.map(m=>({name:m.name,...m.userData,position:m.position.toArray()}))};
 return {root,groups,screens};
}
// Static glTF 2.0 export, preserving the current scene transforms, in metres.
function exportGLB(T,root){
 let instanced=false;root.traverse(m=>{if(m.isInstancedMesh)instanced=true;});
 if(instanced){root.updateMatrixWorld(true);const flat=new T.Group();flat.userData=root.userData;
  root.traverse(m=>{if(!m.isMesh)return;for(let a=m;a;a=a.parent)if(!a.visible)return;
   if(m.isInstancedMesh){const instance=new T.Matrix4(),world=new T.Matrix4(),color=new T.Color();for(let i=0;i<m.count;i++){m.getMatrixAt(i,instance);if(Math.abs(instance.determinant())<1e-12)continue;world.multiplyMatrices(m.matrixWorld,instance);let material=m.material;if(m.instanceColor){material=material.clone();m.getColorAt(i,color);material.color.multiply(color);}const copy=new T.Mesh(m.geometry,material);copy.name=m.name+' '+(i+1);copy.applyMatrix4(world);flat.add(copy);}}
   else{const copy=new T.Mesh(m.geometry,m.material);copy.name=m.name;copy.applyMatrix4(m.matrixWorld);flat.add(copy);}
  });return exportGLB(T,flat);
 }
 root.updateMatrixWorld(true);let chunks=[],offset=0;
 const gltf={asset:{version:'2.0',generator:'LIGHTMAN stage study'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[],extras:root.userData};
 const geometryCache=new Map(),matCache=new Map();
 function addData(array,target){while(offset%4){chunks.push(new Uint8Array(1));offset++;}const a=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);let id=gltf.bufferViews.length;gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:a.length,target});chunks.push(a);offset+=a.length;return id;}
 function attribute(a,type){const ar=new Float32Array(a.array);let bv=addData(ar,34962),item={bufferView:bv,componentType:5126,count:a.count,type};if(type==='VEC3'){let mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.count;i++)for(let j=0;j<3;j++){mins[j]=Math.min(mins[j],ar[i*3+j]);maxs[j]=Math.max(maxs[j],ar[i*3+j]);}item.min=mins;item.max=maxs;}gltf.accessors.push(item);return gltf.accessors.length-1;}
 function material(m){if(matCache.has(m.uuid))return matCache.get(m.uuid);const q={name:m.name||'Material',pbrMetallicRoughness:{baseColorFactor:[m.color.r,m.color.g,m.color.b,1],metallicFactor:m.metalness||0,roughnessFactor:m.roughness??.7},doubleSided:m.side===T.DoubleSide};if(m.emissive)q.emissiveFactor=[m.emissive.r,m.emissive.g,m.emissive.b];let id=gltf.materials.push(q)-1;matCache.set(m.uuid,id);return id;}
 root.traverse(m=>{if(!m.isMesh)return;for(let parent=m;parent;parent=parent.parent){if(!parent.visible)return;}const g=m.geometry;let attributes,indices;
  if(geometryCache.has(g.uuid))({attributes,indices}=geometryCache.get(g.uuid));else{attributes={POSITION:attribute(g.attributes.position,'VEC3')};if(g.attributes.normal)attributes.NORMAL=attribute(g.attributes.normal,'VEC3');if(g.attributes.uv)attributes.TEXCOORD_0=attribute(g.attributes.uv,'VEC2');if(g.index){let ar=new Uint32Array(g.index.array);gltf.accessors.push({bufferView:addData(ar,34963),componentType:5125,count:ar.length,type:'SCALAR'});indices=gltf.accessors.length-1;}geometryCache.set(g.uuid,{attributes,indices});}
  const primitive={attributes,material:material(m.material)};if(indices!==undefined)primitive.indices=indices;
  const mesh=gltf.meshes.push({name:m.name,primitives:[primitive]})-1;
  const node={name:m.name,mesh,matrix:m.matrixWorld.toArray()};const id=gltf.nodes.push(node)-1;gltf.scenes[0].nodes.push(id);
 });
 while(offset%4){chunks.push(new Uint8Array(1));offset++;}gltf.buffers=[{byteLength:offset}];
 const json=new TextEncoder().encode(JSON.stringify(gltf));const jlen=Math.ceil(json.length/4)*4,total=12+8+jlen+8+offset;const out=new Uint8Array(total);const dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jlen,true);dv.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jlen);out.set(json,20);let at=20+jlen;dv.setUint32(at,offset,true);dv.setUint32(at+4,0x004e4942,true);at+=8;for(let c of chunks){out.set(c,at);at+=c.length;}return out;
}


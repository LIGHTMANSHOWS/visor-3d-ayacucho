export function flags(T,scene,positions,canvases,brightness){const root=new T.Group(),textures=[],faces=[],bus={canvases};
  positions.forEach((flag,i)=>{
   const group=new T.Group();group.name=`Bandera${flag.id}`;group.position.set(flag.x,flag.y,flag.z);
   const h=flag.width*42/60,texture=new T.CanvasTexture(bus.canvases[flag.id-1]);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;textures.push(texture);
   const face=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.DoubleSide});faces.push(face);
   const border=new T.Mesh(new T.BoxGeometry(flag.width+.04,h+.04,.035),new T.MeshStandardMaterial({color:'#11151b'}));group.add(border);
   const plane=new T.Mesh(new T.PlaneGeometry(flag.width,h),face);plane.position.z=.025;plane.name=`LED B${flag.id} · 60x42`;group.add(plane);
   const length=Math.max(.2,flag.y+h/2-1.2),pole=new T.Mesh(new T.CylinderGeometry(.018,.018,length,8),new T.MeshStandardMaterial({color:'#b0b5bc',metalness:.7}));pole.position.set(-flag.width/2-.035,-length/2+h/2,0);group.add(pole);
   const label=document.createElement('canvas');label.width=128;label.height=40;const ctx=label.getContext('2d')!;ctx.fillStyle='#f1f5fb';ctx.font='bold 29px sans-serif';ctx.textAlign='center';ctx.fillText('B'+flag.id,64,31);
   const textTexture=new T.CanvasTexture(label);textures.push(textTexture);const text=new T.Sprite(new T.SpriteMaterial({map:textTexture,depthTest:false}));text.position.set(0,h/2+.18,.02);text.scale.set(.55,.17,1);group.add(text);
   root.add(group);
  });
scene.add(root);faces.forEach((f,i)=>f.color.setScalar(positions[i].enabled?brightness/100*positions[i].gain/100:0));return ()=>textures.forEach(t=>t.needsUpdate=true)}
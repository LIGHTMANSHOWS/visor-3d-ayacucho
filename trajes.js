export function trajes(T,scene,rgb,regions){const anatomy={regions};
const suits=[];const P=8,positions=[[-4.4,5.6],[-2.2,6.55],[0,7.3],[2.2,6.55],[4.4,5.6]];
for(let i=0;i<5;i++){const c=document.createElement('canvas');c.width=24*P;c.height=45*P;const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=T.NearestFilter;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;
 const body=new T.Mesh(new T.PlaneGeometry(1.98*24/45,1.98),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.04,depthWrite:false,toneMapped:false,side:T.DoubleSide}));body.name='Traje T'+(i+1);body.position.set(positions[i][0],1.25+.99,positions[i][1]);scene.add(body);suits.push({g,tx,c});
 const shadow=new T.Mesh(new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0x10151a,transparent:true,opacity:.65,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.y=.52;shadow.position.set(positions[i][0],1.25,positions[i][1]);scene.add(shadow);
}
function suitFrame(frame,brightness=100){
 for(let i=0;i<5;i++){const {g,c,tx}=suits[i];g.clearRect(0,0,c.width,c.height);
 for(const active of [false,true])for(const region of anatomy.regions){
 const off=(frame*5+i)*90+(region.region-1)*3;
 const [r,b1,b2]=frame>=0&&frame<rgb.length/450?[0,1,2].map(c=>Math.round(rgb[off+c]*brightness/100)):[0,0,0],lit=!!(r||b1||b2);if(active!==lit)continue;
 g.fillStyle=lit?'rgb('+[r,b1,b2].join(',')+')':'#1c2429';for(const [x,y] of region.points)g.fillRect(x*P,y*P,P-1,P-1);
 }tx.needsUpdate=true;
 }
}

return suitFrame;}

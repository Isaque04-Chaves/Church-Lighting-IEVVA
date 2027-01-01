// Curva de Hermite monotônica. Não ultrapassa os pontos de referência.
function pitchAt(points,t){
 const slopes=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]));
 function tangent(i){
  if(i===0)return slopes[0];
  if(i===slopes.length)return slopes[i-1];
  const a=slopes[i-1],b=slopes[i];
  return a*b<=0?0:2*a*b/(a+b);
 }
 for(let i=0;i<slopes.length;i++){
  const [x,y]=points[i],[next,to]=points[i+1];
  if(t>next)continue;
  const h=next-x,u=Math.max(0,(t-x)/h);
  return y+(to-y)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
 }
 return points[points.length-1][1];
}
// Semiabertura estimada. Na seção circular, (acos(k)-k*sqrt(1-k²))/π = 0,15.
const beamSlope=.085, segmentCut=.58513742;
function moveAxes(index,src,depth){
 const roof=resonancePosition(resonanceRoof,index);
 const altar=resonancePosition(resonanceAltar,index);
 const church=resonancePosition(1,index);
 const yaw=pan=>(43520-pan)*2*Math.PI/65536;
 // Ângulos inferidos pela altura e pela distância horizontal até cada alvo.
 const elevation=(pose,y,z)=>Math.atan2((y-src.y)*Math.cos(yaw(pose.pan)),z-src.z);
 const floor=z=>elevation(altar,.02,z);
 const points=[
  [roof.tilt,elevation(roof,4.6,25)+Math.atan(segmentCut*beamSlope)],
  [church.tilt,elevation(church,.02,14)],
  [altar.tilt-2816,floor(depth+1.32)],
  [altar.tilt,floor(depth)],
  [altar.tilt+2816,floor(depth-1.32)],
  [32512,-Math.PI/2]
 ];
 // Os pares de palco têm Pan e Tilt próximos mas destinos distintos.
 // Correções locais, contínuas e sem sobreposição na trajetória entre as memórias.
 const targets=[{pose:resonancePosition(0,index),z:3.52},{pose:resonancePosition(3,index),z:2.65}];
 const separation=Math.hypot(targets[0].pose.pan-targets[1].pose.pan,
  targets[0].pose.tilt-targets[1].pose.tilt);
 for(const target of targets){
  const dz=target.z-src.z;
  target.yaw=Math.atan2(-src.x,dz);
  target.pitch=Math.atan2(.615-src.y,Math.hypot(src.x,dz));
 }
 return {roof,front:altar,direction(pan,tilt,theta,prism){
  let a=yaw(pan),b=pitchAt(points,tilt);
  if((mode<0 && (baseIndex===1 || baseIndex===2 || baseIndex===4)) ||
     (mode>=0 && (front.held || front.travel) && (index===1 || index===2)))for(const target of targets){
   const {pose}=target;
   const d=Math.hypot(pan-pose.pan,tilt-pose.tilt);
   const weight=1-resonanceSmooth(d/Math.max(1,Math.min(separation,1200)));
   a+=weight*(target.yaw-yaw(pose.pan));
   b+=weight*(target.pitch-pitchAt(points,pose.tilt));
  }
  const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
  // Deslocamentos ortogonais ao eixo óptico, inclusive perto da vertical.
  const radius=prism?Math.tan(.045):0;
  const dx=radius*Math.cos(theta),dy=radius*Math.sin(theta);
  return [sa*cb+ca*dx-sa*sb*dy,sb+cb*dy,ca*cb-sa*dx-ca*sb*dy];
 }};
}
// Metros. Origem no centro da parede do palco. +Z aponta para os assentos.
function buildHall(T){
 const stageDepth=4, clearance=5, firstSeat=stageDepth+clearance;
 const sideDepth=stageDepth-.9,cobZ=7.45,smokeZ=cobZ+1;
 const canvas=document.querySelector('canvas'),V=T.Vector3;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.045,100);
 scene.background=new T.Color(0x080f1e);
 const hemi=new T.HemisphereLight(0xe8efff,0x8e8495,1);
 const sun=new T.DirectionalLight(0xffebcb,1);
 sun.position.set(-5,8,4);scene.add(hemi,sun);
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16);
 const groups=new Map(),dummy=new T.Object3D();
 function block(x,y,z,w,h,d,color,geo=cube,rx=0,rz=0){
  const key=color+'-'+geo.id;
  if(!groups.has(key))groups.set(key,{geo,color,matrices:[]});
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,rz);
  dummy.updateMatrix();groups.get(key).matrices.push(dummy.matrix.clone());
 }
 function mesh(geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);return m;
 }
 const dark=0x202431,iron=0x343a49,stone=0xb3afac,cloth=0x313543;
 const walls=[];
 function wall(x,y,z,w,h,d,c){
  const m=mesh(cube,new T.MeshLambertMaterial({color:c}),x,y,z);
  m.scale.set(w,h,d);walls.push(m);
 }
 wall(0,4.65,12.5,14,.1,25,0xddddea);
 wall(-7.06,2.3,12.5,.12,4.6,25,0x767580);
 wall(7.06,2.3,12.5,.12,4.6,25,0xc7c6ca);
 wall(0,2.3,25.05,14,4.6,.1,0x868491);
 wall(0,2.3,-.05,14,4.6,.1,0x676875);
 block(0,-.09,12.5,14.1,.18,25.1,0xb1b2ba);
 for(let i=1;i<25;i++)block(0,.002,i,14,.002,.009,0x777880);
 for(let x=-6;x<=6;x++)block(x,.002,12.5,.009,.002,25,0x777880);
 // Plataformas, degraus, monitores e púlpito.
 block(0,.3,sideDepth/2,13.4,.6,sideDepth,stone);
 block(0,.3,sideDepth+.45,5.5,.6,.9,stone);
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)block(s*4.7,.075*(3-j),sideDepth+.15+.3*j,3.85,.15*(3-j),.30,stone);
  block(s*2,.78,stageDepth-.41,.69,.32,.44,dark,cube,-.21);
  block(s*6.7,2.58,4,.38,.8,.45,dark);
  block(s*6.66,3.55,2.4,.48,.41,1.18,0xddddda);
  block(s*6.58,3.44,2.4,.36,.06,1.02,iron);
  for(let z=7;z<25;z+=6)block(s*6.7,2.75,z,.5,1,.6,dark);
 }
 block(0,1.13,2.65,.085,1.06,.09,0x9396a1);
 block(0,1.68,2.65,.76,.055,.48,0x999ca3,cube,.13);
 block(0,.63,2.65,.56,.05,.39,iron);
 // Cabine de bateria e instrumentos à esquerda.
 for(let x of [-6.48,-5.26,-4.04])block(x,1.65,1.84,.045,2.1,.045,iron);
 block(-5.26,2.69,1.84,2.54,.11,.1,iron);
 const glass=mesh(cube,new T.MeshPhongMaterial({color:0x9ecfea,transparent:true,opacity:.18}),-5.26,1.65,1.84);
 glass.scale.set(2.45,2.06,.02);
 block(-5.25,.96,1,.35,.5,.35,iron,round,Math.PI/2);
 for(let x of [-5.91,-4.65]){
  block(x,1.13,1,.018,1,.018,iron,round);
  block(x,1.63,1,.26,.025,.26,0xb9975a,round);
 }
 for(let x of [-5.55,-3.93]){
  block(x,.88,3.05,.19,.12,.24,0xbb8350,round,Math.PI/2);
  block(x,1.34,3.05,.06,.73,.05,0x8c6042);
 }
 // Assentos agrupados, com corredor central e passagem transversal.
 for(let row=0;row<16;row++)for(let side of [-1,1])for(let col=0;col<9;col++){
  const x=side*(1.02+.59*col),z=firstSeat+.23+row*.94+(row>=8?.97:0);
  block(x,.46,z,.49,.1,.46,cloth);
  block(x,.73,z+.215,.49,.42,.083,cloth,cube,.10);
  for(let dx of [-.205,.205])for(let dz of [-.177,.177])
   block(x+dx,.23,z+dz,.031,.46,.031,0xbfc0bd);
  block(x,.012,z,.52,.014,.51,0x686879);
 }
 // Projeção com grafismo gerado localmente.
 const tex=document.createElement('canvas');tex.width=890;tex.height=400;
 const g=tex.getContext('2d'),bg=g.createLinearGradient(0,0,890,400);
 bg.addColorStop(0,'#182b56');bg.addColorStop(1,'#463264');g.fillStyle=bg;g.fillRect(0,0,890,400);
 for(let i=0;i<32;i++){
  g.strokeStyle='#96caff38';g.beginPath();g.moveTo(0,180+i*8);
  g.bezierCurveTo(360,500-i*7,640,30+i*11,890,90+i*10);g.stroke();
 }
 g.fillStyle='#fff';g.fillRect(439,70,12,120);g.fillRect(400,108,90,12);
 g.textAlign='center';g.font='bold 48px sans-serif';g.fillText('VERBO DA VIDA',445,267);
 g.font='24px sans-serif';g.fillText('I E V V A',445,314);
 const screenMap=new T.CanvasTexture(tex);screenMap.colorSpace=T.SRGBColorSpace;
 const screen=mesh(new T.PlaneGeometry(4.45,2),new T.MeshBasicMaterial({map:screenMap}),0,3.2,.04);
 block(0,3.2,.01,4.51,2.06,.035,dark);
 for(let z of [.63,4.75,cobZ,12,17,22]){
  block(0,4.51,z,14,.064,.067,iron);
  for(let x of [-5,-2,2,5])block(x,4.54,z,.24,.08,.24,0xdadbe5);
 }
 // Manchas difusas sobre as superfícies e volumes translúcidos.
 const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
 const gc=glowMap.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64);
 for(const [t,a] of [[0,1],[.15,.76],[.42,.32],[.76,.066],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
 gc.fillStyle=grad;gc.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(glowMap),plane=new T.PlaneGeometry();
 // Núcleo cheio e borda difusa na superfície, sem alargar o cone no ar.
 const disc=glowMap.cloneNode();
 const dc=disc.getContext('2d'),falloff=dc.createRadialGradient(64,64,0,64,64,64);
 for(const [t,a] of [[0,1],[.43,.94],[.65,.66],[.82,.18],[1,0]])
  falloff.addColorStop(t,'rgba(255,255,255,'+a+')');
 dc.fillStyle=falloff;dc.fillRect(0,0,128,128);
 const discMap=new T.CanvasTexture(disc);
 const blend={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
 function spot(x,y,z,w,h,angle=0){
  const m=mesh(plane,new T.MeshBasicMaterial({...blend,map}),x,y,z);
  m.scale.set(w,h,1);m.rotation.x=angle;return m;
 }
 const haze=new T.CylinderGeometry(.055,1,1,20,1,true),up=new V(0,1,0);
 function shaft(){
  const mat=new T.MeshBasicMaterial({...blend,side:T.FrontSide});
  // Atenuar nas bordas e ao longo do cone para sugerir dispersão.
  mat.onBeforeCompile=shader=>{
   const vars='varying vec3 worldBeam; varying float density;\n';
   shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    worldBeam=(modelMatrix*vec4(position,1.)).xyz;
    vec3 n = normalize(normalMatrix * normal);
    float edge = max(0., dot(n,normalize(-mvPosition.xyz)));
    density = (0.18+0.82*sqrt(edge))*(0.35+0.65*uv.y);
   `);
   shader.fragmentShader=vars+shader.fragmentShader.replace('#include <opaque_fragment>',
    'if(worldBeam.y>4.6 || worldBeam.z>25. || abs(worldBeam.x)>7.)discard; diffuseColor.a *= density;\n#include <opaque_fragment>');
  };
  return mesh(haze,mat,0,0,0);
 }
 function aim(m,src,to,radius){
  const axis=src.clone().sub(to);
  m.position.lerpVectors(src,to,.5);
  m.scale.set(radius,axis.length(),radius);
  m.quaternion.setFromUnitVectors(up,axis.normalize());
 }
 // Duas máquinas suspensas junto às laterais. Os bocais apontam para o centro.
 const mist=[];
 for(const side of [-1,1]){
  block(side*6.48,4.44,smokeZ,.06,.3,.05,iron);
  block(side*6.48,4.21,smokeZ,.54,.29,.35,dark);
  block(side*6.18,4.18,smokeZ,.09,.10,.10,iron);
  for(let n=0;n<9;n++){
   const cloud=new T.Sprite(new T.SpriteMaterial({...blend,map,color:0xcad7ee}));
   scene.add(cloud);
   mist.push({side,n,cloud});
  }
 }
 // Projeta a seção do cone nas duas faces da quina. Um único passe por face.
 const rays=Array.from({length:20},()=>new T.Vector4());
 const sources=rays.map(()=>new V()),colors=rays.map(()=>new T.Color());
 const uniforms={rays:{value:rays},sources:{value:sources},colors:{value:colors},count:{value:0}};
 const stains=new T.ShaderMaterial({...blend,uniforms,
  vertexShader:`varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`varying vec3 world;
   uniform vec4 rays[20];
   uniform vec3 sources[20], colors[20];
   uniform int count;
   void main(){
    vec3 sum=vec3(0.);
    for(int i=0;i<20;i++){
     if(i>=count)break;
     vec3 v=world-sources[i];
     float t=dot(v,rays[i].xyz);
     if(t<=0.)continue;
     vec3 radial=v-t*rays[i].xyz;
     float r=t*rays[i].w;
     float u=dot(radial,radial)/(r*r);
     // No teto a incidência é rasante. A luz se espalha por uma área maior.
     float incidence=world.y>4.59 ? abs(rays[i].y) : abs(rays[i].z);
     float falloff=(.16+.84*incidence)/(1.+.002*t*t);
     sum+=colors[i]*falloff*(1.-smoothstep(.04,1.,u));
    }
    gl_FragColor=vec4(sum,1.);
    #include <colorspace_fragment>
   }`});
 const ceilingSpot=mesh(plane,stains,0,4.594,12.5);
 ceilingSpot.scale.set(14,25,1);ceilingSpot.rotation.x=Math.PI/2;
 const rearSpot=mesh(plane,stains,0,2.3,24.994);
 rearSpot.scale.set(14,4.6,1);rearSpot.rotation.y=Math.PI;
 const lights=[];
 for(let i=0;i<28;i++){
  const par=i<16,cob=i>=16&&i<20,panel=i>=20&&i<24,move=i>=24;
  const x=par?(i-7.5)*.46:move?[-4.17,-3.18,3.18,4.17][i-24]:(i%4-1.5)*(panel?2.12:1.43);
  const y=move?3.75:cob?4.1:4.35,z=move?.87:cob?cobZ:panel?4.75:.63;
  const src=new V(x,y,z);
  const mount=move?y+.32:y;
  block(x,(mount+4.52)/2,z,.055,4.52-mount,.055,iron);
  let head,yoke;
  if(move){
   const shell=new T.MeshPhongMaterial({color:iron,shininess:35});
   block(x,y+.32,z,.45,.14,.29,dark);
   yoke=new T.Group();
   yoke.position.copy(src);
   scene.add(yoke);
   for(const side of [-1,1]){
    const arm=new T.Mesh(cube,shell);
    arm.position.set(side*.174,.10,0);
    arm.scale.set(.052,.35,.108);
    yoke.add(arm);
   }
   head=mesh(round,shell,x,y,z);
   head.scale.set(.128,.345,.128);
  }else block(x,y+.075,z,panel?.51:.24,panel?.18:.2,.23,dark);
  const lens=mesh(move?round:cube,new T.MeshBasicMaterial(),x,y,z+.117);
  if(move)lens.scale.set(.098,.012,.098);
  else lens.scale.set(panel?.44:.168,panel?.11:.085,.03);
  const halo=new T.Sprite(new T.SpriteMaterial({...blend,map}));
  halo.position.copy(src);halo.position.z+=.16;scene.add(halo);
  halo.scale.setScalar(move?1.35:.82);
  const wash=par?spot(x,2.38,.024,1.68,4.52):
   panel?spot(x,2.85,.026,4.65,5.5):null;
  const beams=Array.from({length:move?5:1},()=>({cone:shaft(),pool:spot(0,0,0,1,1,-Math.PI/2)}));
  if(move)for(const {pool} of beams)pool.material.map=discMap;
  const axes=move?moveAxes(i-24,src,stageDepth+clearance/2):null;
  lights.push({src,lens,halo,wash,beams,axes,head,yoke});
 }
 for(const {geo,color,matrices} of groups.values()){
  const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color}),matrices.length);
  matrices.forEach((a,i)=>batch.setMatrixAt(i,a));scene.add(batch);
 }
 const color=new T.Color();
 function tint(m,f){m.material.color.copy(color).multiplyScalar(f)}
 function outsideView(){return $('view').selectedIndex>=4}
 function update(rows){
  const lit=$('roomLight').checked,jet=+$('jet').value/100,fan=+$('fan').value/100;
  hemi.intensity=lit?2.2:black?.06:outsideView()?1.38:.55;sun.intensity=lit?1.35:black?.02:.22;
  screen.material.color.setScalar(black?.08:.73);
  uniforms.count.value=0;
  const density=jet*(.65+.35*fan);
  mist.forEach(({cloud,n,side})=>{
   cloud.visible=!black && jet>0;
   if(!cloud.visible)return;
   const f=(elapsed*(1+fan)/5600+n/9)%1;
   cloud.position.set(side*(6.1-f*(2.7+fan*3.4)),4.12-f*1.65,smokeZ+Math.sin(f*5)*.46);
   cloud.scale.set(.45+f*4,.23+f*2.8,1);
   cloud.material.opacity=jet*.28*(1-f)*Math.min(1,f*14);
  });
  lights.forEach(({src,lens,halo,wash,beams,axes,head,yoke},i)=>{
   const test=axes && $('compare').checked;
   const r=test?rows[i].slice():rows[i];
   if(test){
    const u=Number($('travel').value)/100;
    const {front,roof}=axes;
    const pair=resonancePack(front.pan+(roof.pan-front.pan)*u,front.tilt+(roof.tilt-front.tilt)*u);
    r.splice(0,4,...pair);
    r[5]=black?0:Math.round(255*Number($('level').value)/100);
    r[7]=r[9]=r[11]=0;
   }
   const move=i>=24,cob=i>=16&&i<20,par=i<16;
   const level=(move?r[5]:r[0])/255;
   const rgb=move?({20:[255,38,29],55:[40,100,255],110:[255,159,45]})[r[7]]||[220,235,255]:
    cob?[255,172+65*r[3]/200,103+152*r[3]/200]:[r[1]+r[4],r[2]+r[4],r[3]+r[4]];
   color.setRGB(...rgb.map(v=>Math.min(v/255,1)),T.SRGBColorSpace);
   tint(lens,level*3);tint(halo,level*.82*density);
   if(wash)tint(wash,level*(par?.75:.38));
   const prism=move&&r[9]>=8;
   // Sempre os bytes do quadro final, inclusive nas transições.
   const pan=r[0]*256+r[1],tilt=r[2]*256+r[3];
   if(move){
    const axis=new V(...axes.direction(pan,tilt,0,false));
    lens.position.copy(src).addScaledVector(axis,.18);
    yoke.rotation.y=Math.atan2(axis.x,axis.z);
    head.quaternion.setFromUnitVectors(up,axis);
    lens.quaternion.copy(head.quaternion);
    halo.position.copy(src).addScaledVector(axis,.21);
    if($('inspect').open){
     const value=pan+' / '+tilt;
     const field=$('axis'+i);
     if(field.textContent!==value)field.textContent=value;
    }
   }
   beams.forEach(({cone,pool},j)=>{
    pool.visible=!!level&&(j===0||prism);
    cone.visible=pool.visible && density>0;
    if(!pool.visible)return;
    const slope=prism?.041:beamSlope;
    let reach=0;
    const end=new V(src.x,.613,par?1:cob?2.85:2.25);
    pool.rotation.set(-Math.PI/2,0,0);
    if(move){
     const theta=j*2*Math.PI/5+(r[9]>=128?spin*.00085:0);
     const dir=new V(...axes.direction(pan,tilt,theta,prism)).normalize();
     // Encontro com a primeira superfície da sala.
     let distance=Infinity;
     function hit(t,rx,ry){
      if(t>0 && t<distance){distance=t;pool.rotation.set(rx,ry,0)}
     }
     hit((Math.sign(dir.x)*6.99-src.x)/dir.x,0,-Math.sign(dir.x)*Math.PI/2);
     hit(((dir.z>0?24.99:.01)-src.z)/dir.z,0,dir.z>0?Math.PI:0);
     hit(((dir.y>0?4.59:.02)-src.y)/dir.y,Math.sign(dir.y)*Math.PI/2,0);
     const stage=(.615-src.y)/dir.y;
     const sx=Math.abs(src.x+dir.x*stage),sz=src.z+dir.z*stage;
     if(sx<6.7 && sz<(sx<2.75?stageDepth:sideDepth))hit(stage,-Math.PI/2,0);
     end.copy(src).addScaledVector(dir,distance);
     reach=distance;
     if(dir.y+slope>0 || end.z>24.98){
      const k=uniforms.count.value++;
      sources[k].copy(src);
      rays[k].set(dir.x,dir.y,dir.z,slope);
      colors[k].copy(color).multiplyScalar(level*(prism?.48:1.2));
      if(end.y>4.58 || end.z>24.98)pool.visible=false;
     }
     // O corpo do feixe continua até a borda mais distante, recortado pelo salão.
     if(dir.y>0 && end.y>4.58)reach=Math.min(30,(25-src.z)/Math.max(.01,dir.z));
    }
    const radius=move?reach*slope:par?.54:cob?1.42:1.75;
    const tip=end.clone();
    if(move)tip.sub(src).setLength(reach).add(src);
    else tip.addScaledVector(end.clone().sub(src).normalize(),radius*.74);
    if(cone.visible)aim(cone,src,tip,radius);
    pool.position.copy(end);
    if(move){
     const size=radius*(prism?1.42:1.32);
     pool.scale.set(2*size,2*size,1);
    }else pool.scale.set(radius*3,radius*4,1);
    tint(pool,level*(move?1.5:par?.94:.48));
    cone.material.opacity=density;
    const a=level*(move?(prism?.19:.46):par?.11:.055);
    tint(cone,a);
   });
  });
  ceilingSpot.visible=rearSpot.visible=uniforms.count.value>0;
  renderer.render(scene,camera);
 }
 // Vistas internas giram no ponto do observador. Vistas externas orbitam o centro.
 const views=[[0,1.6,14,2.22,42],[5.4,1.56,10,2,54],[0,1.72,24,2,42],[.95,2.23,3.6,1.6,64],
  [19,19,31,1,47],[0,31,12.51,0,50]];
 let yaw=0,pitch=0,fov=42,drag;
 function repaint(){
  const i=$('view').selectedIndex,[x,y,z,target]=views[i],reverse=i===3;
  const outside=i>=4;
  if(outside){
   const theta=(i===5?Math.PI/2-.001:.63)+pitch,phi=(i===5?0:.81)+yaw;
   camera.position.setFromSphericalCoords(33,T.MathUtils.clamp(Math.PI/2-theta,.001,1.47),phi);
   camera.position.z+=12.5;camera.lookAt(0,0,12.5);
  }else{
   camera.position.set(x,y,z);camera.lookAt(0,target,reverse?18:1);
   camera.rotation.reorder('YXZ');camera.rotation.y+=yaw;
   camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+pitch,-1.52,1.52);
  }
  const pos=camera.position;
  [!outside,pos.x>-7,pos.x<7,pos.z<25,pos.z>0].forEach((v,j)=>walls[j].visible=v);
  // Preserva o enquadramento horizontal em telas estreitas.
  const framing=Math.max(1,1.64/camera.aspect);
  const baseFov=views[i][4];
  const fitted=Math.min(108,360/Math.PI*Math.atan(Math.tan(baseFov*Math.PI/360)*framing));
  camera.fov=T.MathUtils.clamp(fitted+(fov-baseFov)*fitted/baseFov,18,120);
  camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 function reset(){
  yaw=pitch=0;fov=views[$('view').selectedIndex][4];repaint();
 }
 function zoom(d){fov=T.MathUtils.clamp(fov+d,18,94);repaint()}
 $('view').onchange=$('home3').onclick=()=>{reset();render(0)};
 $('less').onclick=()=>zoom(6);$('more').onclick=()=>zoom(-6);
 $('roomLight').onchange=()=>render(0);
 $('full3').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.parentElement.requestFullscreen();
 if(!document.fullscreenEnabled)$('full3').hidden=true;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 canvas.onpointermove=e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag[0])*.005;pitch+=(e.clientY-drag[1])*.005;
  drag=[e.clientX,e.clientY];repaint();
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*3)};
 new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,1500/w));
  renderer.setSize(w,h,false);camera.aspect=w/h;repaint();
 }).observe(canvas);
 reset();
 return update;
}
const draw=buildHall(THREE);
function compareFocus(on){
 $('compare').checked=on;
 $('travel').disabled=!on;
 $('focusFlag').hidden=!on;
}
$('compare').onchange=()=>{compareFocus($('compare').checked);render(0)};
$('travel').oninput=()=>render(0);
$('inspect').ontoggle=()=>{
 if(!$('inspect').open)compareFocus(false);
 render(0);
};

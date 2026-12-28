// Metros. Origem no centro da parede do palco. +Z aponta para os assentos.
function buildHall(T){
 const stageDepth=4, clearance=5, firstSeat=stageDepth+clearance;
 const sideDepth=stageDepth-.9;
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
 for(let z of [.63,4.75,7.45,12,17,22]){
  block(0,4.51,z,14,.064,.067,iron);
  for(let x of [-5,-2,2,5])block(x,4.54,z,.24,.08,.24,0xdadbe5);
 }
 // Manchas difusas sobre as superfícies e volumes translúcidos.
 const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
 const gc=glowMap.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64);
 for(const [t,a] of [[0,1],[.15,.76],[.42,.32],[.76,.066],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
 gc.fillStyle=grad;gc.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(glowMap),plane=new T.PlaneGeometry();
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
   const vars='varying float density;\n';
   shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec3 n = normalize(normalMatrix * normal);
    float edge = max(0., dot(n,normalize(-mvPosition.xyz)));
    density = (0.18+0.82*sqrt(edge))*(0.35+0.65*uv.y);
   `);
   shader.fragmentShader=vars+shader.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a *= density;\n#include <opaque_fragment>');
  };
  return mesh(haze,mat,0,0,0);
 }
 function aim(m,src,to,radius){
  const axis=src.clone().sub(to);
  m.position.lerpVectors(src,to,.5);
  m.scale.set(radius,axis.length(),radius);
  m.quaternion.setFromUnitVectors(up,axis.normalize());
 }
 const lights=[];
 for(let i=0;i<28;i++){
  const par=i<16,cob=i>=16&&i<20,panel=i>=20&&i<24,move=i>=24;
  const x=par?(i-7.5)*.46:move?[-4.17,-3.18,3.18,4.17][i-24]:(i%4-1.5)*(panel?2.12:1.43);
  const y=move?3.75:cob?4.1:4.35,z=move?.87:cob?7.45:panel?4.75:.63;
  const src=new V(x,y,z);
  block(x,(y+4.52)/2,z,.055,4.52-y,.055,iron);
  block(x,y+.075,z,panel?.51:move?.34:.24,panel?.18:move?.36:.2,.23,dark);
  const lens=mesh(cube,new T.MeshBasicMaterial(),x,y,z+.117);
  lens.scale.set(panel?.44:.168,panel?.11:.085,.03);
  const halo=new T.Sprite(new T.SpriteMaterial({...blend,map}));
  halo.position.copy(src);halo.position.z+=.16;scene.add(halo);
  halo.scale.setScalar(move?1.35:.82);
  const wash=par?spot(x,2.38,.024,1.68,4.52):
   panel?spot(x,2.85,.026,4.65,5.5):null;
  const beams=Array.from({length:move?5:1},()=>({cone:shaft(),pool:spot(0,0,0,1,1,-Math.PI/2)}));
  lights.push({src,lens,halo,wash,beams});
 }
 for(const {geo,color,matrices} of groups.values()){
  const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color}),matrices.length);
  matrices.forEach((a,i)=>batch.setMatrixAt(i,a));scene.add(batch);
 }
 // Contornos das cadeiras e luminárias continuam legíveis na vista de maquete.
 const mist=[-1,1].map(s=>{
  const cloud=new T.Sprite(new T.SpriteMaterial({...blend,map,color:0xb4d4ff}));
  cloud.position.set(s*4,1.55,3);scene.add(cloud);return cloud;
 });
 const color=new T.Color();
 function tint(m,f){m.material.color.copy(color).multiplyScalar(f)}
 function outsideView(){return $('view').selectedIndex>=4}
 function update(rows){
  const lit=$('roomLight').checked,jet=+$('jet').value/100,fan=+$('fan').value/100;
  hemi.intensity=lit?2.2:black?.06:outsideView()?1.38:.55;sun.intensity=lit?1.35:black?.02:.22;
  screen.material.color.setScalar(black?.08:.73);
  mist.forEach(m=>{m.scale.set(4+fan*5,3+fan*2,1);m.material.opacity=black?0:jet*.37});
  lights.forEach(({src,lens,halo,wash,beams},i)=>{
   const r=rows[i],move=i>=24,cob=i>=16&&i<20,par=i<16;
   const level=(move?r[5]:r[0])/255;
   const rgb=move?({20:[255,38,29],55:[40,100,255],110:[255,159,45]})[r[7]]||[220,235,255]:
    cob?[255,172+65*r[3]/200,103+152*r[3]/200]:[r[1]+r[4],r[2]+r[4],r[3]+r[4]];
   color.setRGB(...rgb.map(v=>Math.min(v/255,1)),T.SRGBColorSpace);
   tint(lens,level*3);tint(halo,level*.82);
   if(wash)tint(wash,level*(par?.75:.38));
   const prism=move&&r[9]>=8;
   // Cada MOVE usa sua própria memória de Tilt para o centro da faixa livre.
   const preset=move && resonanceStates[mode];
   const anchor=preset && ((i===24 || i===27) ? preset.outerAnchor ?? preset.anchor : preset.anchor);
   const altar=anchor===resonanceAltar && resonancePosition(resonanceAltar,i-24);
   const delta=altar ? (r[2]*256+r[3]-altar.tilt)/28160 : 0;
   const front=altar && (preset.alternate===undefined || Math.abs(delta)<=.105);
   beams.forEach(({cone,pool},j)=>{
    cone.visible=pool.visible=!!level&&(j===0||prism);
    if(!cone.visible)return;
    const end=new V(src.x,.613,par?1:cob?2.85:2.25);
    pool.rotation.set(-Math.PI/2,0,0);
    if(move){
     // Pan central em 170 e Tilt vertical em 127. Curso relativo de 108° × 110°.
     const theta=j*2*Math.PI/5+(r[9]>=128?spin*.00085:0);
     const pan=(43520-r[0]*256-r[1])/10240*Math.PI*.3+(prism?.084*Math.cos(theta):0);
     const tilt=(r[2]*256+r[3]-4352)/28160;
     const angle=(20-110*tilt)*Math.PI/180+(prism?.084*Math.sin(theta):0);
     const dir=new V(Math.sin(pan)*Math.cos(angle),Math.sin(angle),Math.cos(pan)*Math.cos(angle));
     if(front){
      // Reserva espaço para a abertura do feixe e as cinco pontas do prisma.
      const depth=stageDepth+clearance/2-1.46*Math.tanh(delta/.082)
       +(prism?.58*Math.sin(theta):0);
      dir.set(Math.tan(pan)*(depth-src.z),.02-src.y,depth-src.z).normalize();
     }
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
    }
    const radius=move?(prism?.105:r[11]?.48:.19):par?.54:cob?1.42:1.75;
    const tip=end.clone();
    tip.addScaledVector(end.clone().sub(src).normalize(),radius*.74);
    aim(cone,src,tip,radius);
    pool.position.copy(end);pool.scale.set(radius*3,radius*4,1);
    tint(pool,level*(move?1.5:par?.94:.48));
    const a=level*(move?(prism?.17:.37):par?.083:.035)*(1+jet*1.4);
    tint(cone,a);
   });
  });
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

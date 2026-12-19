import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
const mat=(color,roughness=.8,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export class CityWorld{
 constructor(scene){
  this.scene=scene;this.roadSegments=[];this.decor=[];this.traffic=[];
  this.makeGround();this.makeRoad();this.makeCity();this.makeStreetProps();this.makeVillageLandmark();this.makeTraffic();this.loadTrafficGLB();
 }
 makeGround(){const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),mat(0x17241f));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;this.scene.add(ground)}
 makeRoad(){
  const asphalt=mat(0x252b33,.95),mark=mat(0xe8e5d9),curb=mat(0x858b8e),lane=mat(0xaaa99e);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(24,1800),asphalt);road.rotation.x=-Math.PI/2;road.receiveShadow=true;this.scene.add(road);
  for(const x of [-11.8,11.8]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,1800),mark);edge.position.set(x,.04,0);this.scene.add(edge)}
  for(const x of [-4,4]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,1800),lane);stripe.position.set(x,.035,0);this.scene.add(stripe)}
  for(let z=-850;z<850;z+=13){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,5.5),mark);dash.position.set(0,.045,z);this.scene.add(dash);this.roadSegments.push(dash)}
  for(const side of [-1,1]){const sidewalk=new THREE.Mesh(new THREE.BoxGeometry(3,.24,1800),curb);sidewalk.position.set(side*13.5,-.02,0);this.scene.add(sidewalk)}
 }
 makeCity(){
  // Leaf-inspired shinobi village: compact timber homes and curved tiled roofs.
  const plaster=[0xd9c9a8,0xe5d8bd,0xc9b99a,0xe0d0b2];
  const timber=mat(0x493024,.86),darkTimber=mat(0x30251f,.82),roofMats=[mat(0x34464c,.72),mat(0x48585b,.72),mat(0x5b4640,.78)];
  const windowMat=new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0x8b4b17,emissiveIntensity:.32,roughness:.55});
  const paper=mat(0xf1e6ce,.9),stone=mat(0x8b887d,.95);
  for(const side of [-1,1])for(let i=0;i<22;i++){
   const g=new THREE.Group(),w=9+Math.random()*5,d=9+Math.random()*5,h=7+Math.random()*4;
   const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(plaster[Math.floor(Math.random()*plaster.length)],.92));
   body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
   // Dark timber framing, sliding paper windows and warm interiors.
   for(const x of [-w*.42,0,w*.42]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(.22,h,.24),timber);beam.position.set(x,h/2,d/2+.14);g.add(beam);
   }
   for(const y of [1.3,3.5,5.6]){
    if(y<h-.3){const beam=new THREE.Mesh(new THREE.BoxGeometry(w,.2,.24),timber);beam.position.set(0,y,d/2+.15);g.add(beam);}
   }
   for(const x of [-w*.25,w*.25]){
    const win=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.65,.08),windowMat);win.position.set(x,Math.min(h-1.3,3.05),d/2+.19);g.add(win);
    const lattice=new THREE.Mesh(new THREE.BoxGeometry(.07,1.7,.12),darkTimber);lattice.position.set(x,Math.min(h-1.3,3.05),d/2+.25);g.add(lattice);
   }
   // Two sloping roof planes form a recognizable Japanese tiled gable.
   const roof=roofMats[i%roofMats.length];
   const slopeL=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.42,d*1.28),roof);slopeL.position.set(-w*.22,h+.55,0);slopeL.rotation.z=-.36;g.add(slopeL);
   const slopeR=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.42,d*1.28),roof);slopeR.position.set(w*.22,h+.55,0);slopeR.rotation.z=.36;g.add(slopeR);
   const ridge=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,w*1.08,8),darkTimber);ridge.rotation.z=Math.PI/2;ridge.position.y=h+1.15;g.add(ridge);
   const eave=new THREE.Mesh(new THREE.BoxGeometry(w*1.18,.22,.22),darkTimber);eave.position.set(0,h+.25,d*.68);g.add(eave);
   // Small balcony / shop awning details.
   if(i%4===0){const awning=new THREE.Mesh(new THREE.BoxGeometry(w*.7,.18,1.5),mat(0x9b4436));awning.position.set(0,2.45,d/2+1);g.add(awning);}
   g.position.set(side*(27+Math.random()*22),0,-820+i*76+(Math.random()-.5)*18);
   this.scene.add(g);this.decor.push(g);
  }
  // A few taller village inns sit behind the smaller homes.
  for(const side of [-1,1])for(let i=0;i<5;i++){
   const g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(12,13,11),mat(0xcbb994));
   body.position.y=6.5;g.add(body);
   for(let level=0;level<3;level++){
    const band=new THREE.Mesh(new THREE.BoxGeometry(13.4,.28,12.4),timber);band.position.y=2+level*4;g.add(band);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(9,2.6,4),roofMats[level%3]);roof.rotation.y=Math.PI/4;roof.position.y=13.7+level*1.2;g.add(roof);
   }
   g.position.set(side*(48+i*3),0,-760+i*165);this.scene.add(g);this.decor.push(g);
  }
 }
 makeStreetProps(){
  const wood=mat(0x493024),lanternBody=mat(0x8e3e2e),glow=new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0xff9d42,emissiveIntensity:1.15});
  const green=[mat(0x24543d),mat(0x32684a),mat(0x52734a)];
  // Village trees and stone planters.
  for(let i=0;i<38;i++){
   const side=i%2===0?-1:1,z=-800+Math.floor(i/2)*84+(Math.random()-.5)*20;
   const tree=new THREE.Group();
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.32,3.2,7),wood);trunk.position.y=1.6;tree.add(trunk);
   for(let j=0;j<4;j++){const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7-j*.16,8,6),green[(i+j)%green.length]);crown.scale.set(1.25,.62,1);crown.position.set((j%2?1:-1)*.85,3.6+Math.floor(j/2)*.65,0);tree.add(crown);}
   const base=new THREE.Mesh(new THREE.CylinderGeometry(.8,.95,.45,8),stone);base.position.y=.22;tree.add(base);
   tree.position.set(side*(19+Math.random()*5),0,z);this.scene.add(tree);this.decor.push(tree);
  }
  // Warm paper lanterns along the village road.
  for(let z=-790;z<820;z+=48)for(const side of [-1,1]){
   const p=new THREE.Group(),post=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,4.8,7),wood);post.position.y=2.4;p.add(post);
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(.55,.45,.2,8),wood);cap.position.y=4.75;p.add(cap);
   const box=new THREE.Mesh(new THREE.BoxGeometry(.78,1.05,.72),lanternBody);box.position.y=4.1;p.add(box);
   const light=new THREE.Mesh(new THREE.BoxGeometry(.55,.8,.56),glow);light.position.y=4.1;p.add(light);
   p.position.set(side*15.8,0,z);this.scene.add(p);this.decor.push(p);
  }
  // Timber shop signs with simple readable labels.
  const labels=["RAMEN","WEAPONS","SCROLLS","TEA HOUSE","MISSION DESK","GENERAL STORE"];
  for(let i=0;i<18;i++){
   const side=i%2===0?-1:1,z=-770+Math.floor(i/2)*88;
   const sign=new THREE.Group(),board=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.25,.22),mat(0x8d3329));
   board.position.y=4.4;sign.add(board);
   const trim=new THREE.Mesh(new THREE.BoxGeometry(3.45,.08,.25),mat(0xe5c58b));trim.position.set(0,4.4,.14);sign.add(trim);
   const post=new THREE.Mesh(new THREE.BoxGeometry(.14,4.2,.14),wood);post.position.y=2.1;sign.add(post);
   sign.position.set(side*17.2,0,z);this.scene.add(sign);this.decor.push(sign);
  }
 }
 makeVillageLandmark(){
  // Large stone ridge and four abstract carved monument busts on the horizon.
  const ridgeMat=mat(0x777b79,1),faceMat=mat(0x92948e,1),dark=mat(0x565e5d,1);
  const ridge=new THREE.Mesh(new THREE.ConeGeometry(92,118,7),ridgeMat);
  ridge.scale.set(1.75,1,0.48);ridge.position.set(0,47,-1040);ridge.rotation.y=.25;this.scene.add(ridge);this.decor.push(ridge);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*43,y=53+(i%2)*9,z=-1000;
   const head=new THREE.Group();
   const cranium=new THREE.Mesh(new THREE.SphereGeometry(15,12,9),faceMat);cranium.scale.set(1,.9,.42);head.add(cranium);
   const jaw=new THREE.Mesh(new THREE.BoxGeometry(20,10,10),faceMat);jaw.position.set(0,-9,1);head.add(jaw);
   const brow=new THREE.Mesh(new THREE.BoxGeometry(19,2.8,2.5),dark);brow.position.set(0,3,6);head.add(brow);
   for(const eyeX of [-5,5]){const eye=new THREE.Mesh(new THREE.SphereGeometry(1.35,8,6),dark);eye.position.set(eyeX,0,7);head.add(eye);}
   const nose=new THREE.Mesh(new THREE.ConeGeometry(2.1,6,5),faceMat);nose.position.set(0,-3,7);nose.rotation.x=Math.PI/2;head.add(nose);
   head.position.set(x,y,z);head.rotation.y=(i-1.5)*-.08;this.scene.add(head);this.decor.push(head);
  }
  // Main village gate: two red pillars and a heavy curved crossbeam.
  const gate=new THREE.Group(),red=mat(0x9e3c2d),black=mat(0x342a27),gold=mat(0xd4ae70);
  for(const x of [-8,8]){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.65,.85,10,10),red);pillar.position.set(x,5,-34);gate.add(pillar);const foot=new THREE.Mesh(new THREE.BoxGeometry(2.2,.65,2.2),black);foot.position.set(x,.35,-34);gate.add(foot);}
  const beam=new THREE.Mesh(new THREE.BoxGeometry(19,1.25,1.5),black);beam.position.set(0,10.2,-34);gate.add(beam);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(22,.65,2.2),red);cap.position.set(0,11,-34);gate.add(cap);
  const plaque=new THREE.Mesh(new THREE.BoxGeometry(5,1.8,.28),gold);plaque.position.set(0,9.7,-33.1);gate.add(plaque);
  gate.position.z=0;this.scene.add(gate);this.decor.push(gate);
 }
 makeTraffic(){
  const colors=[0xd74e42,0xe1b84d,0x527fa5,0x9c9fa4,0x438d69,0x9b78b7];
  for(let i=0;i<10;i++){
   const group=new THREE.Group(),paint=mat(colors[i%colors.length],.3,.65),dark=mat(0x15202a,.2,.3),tire=mat(0x090b0e);
   const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,.65,3.8),paint);body.position.y=.65;group.add(body);
   const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.65,1.65),dark);cabin.position.set(0,1.22,.05);group.add(cabin);
   for(const x of [-.95,.95])for(const z of [-1.2,1.2]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,12),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.37,z);group.add(wheel)}
   const lane=[-7.5,-2.5,2.5,7.5][i%4];group.position.set(lane,0,-35-i*48);group.userData={lane,speed:18+Math.random()*16};this.scene.add(group);this.traffic.push(group);
  }
 }

 loadTrafficGLB(){
  const url="https://cdn.mint.gg/owned-artifacts/dd322a70526f19c1f472436d7f3bd9631d969debb5148809449bf6fc7a8a858e";
  new GLTFLoader().load(url,gltf=>{
   const source=gltf.scene;
   source.rotation.y=Math.PI;
   source.updateMatrixWorld(true);
   const initial=new THREE.Box3().setFromObject(source);
   const size=initial.getSize(new THREE.Vector3());
   const scale=3.55/Math.max(size.x,size.z);
   source.scale.setScalar(scale);
   source.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(source);
   const center=bounds.getCenter(new THREE.Vector3());
   source.position.set(-center.x,-bounds.min.y,-center.z);
   for(const traffic of this.traffic){
    const model=source.clone(true);
    model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
    traffic.clear();
    traffic.add(model);
   }
  },undefined,error=>console.warn("Traffic GLB unavailable; using fallback traffic",error));
 }

 update(dt,playerSpeed,playerX,playerZ){
  for(const d of this.roadSegments){d.position.z+=playerSpeed*dt;if(d.position.z>15)d.position.z-=1700}
  for(const d of this.decor){d.position.z+=playerSpeed*dt;if(d.position.z>45)d.position.z-=1700}
  for(const car of this.traffic){
   car.position.z+=(playerSpeed-car.userData.speed)*dt;
   if(car.position.z>24){car.position.z=-420-Math.random()*220;car.userData.speed=18+Math.random()*16;car.userData.nearMissed=false}
   if(car.position.z<-680)car.position.z=-420;
  }
 }
}
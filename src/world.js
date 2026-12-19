import * as THREE from "three";

const material=(color,roughness=.82,metalness=.08,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export class OpenPlanet {
 constructor(scene){
  this.scene=scene;
  this.time=0;
  this.size=7200;
  this.makeTerrain();
  this.makeSkyObjects();
  this.makeRockFields();
  this.makeAlienFlora();
  this.makeLandmarks();
 }
 getHeightAt(x,z){
  const broad=Math.sin(x*.00135+Math.sin(z*.0011)*1.7)*4.4;
  const rolling=Math.sin(z*.00215+x*.0012)*2.4+Math.cos(x*.0024-z*.0014)*1.8;
  const ridges=Math.pow(Math.max(0,Math.sin(x*.00072+z*.00091)),2)*7.5;
  const crater=Math.sin(Math.hypot(x-620,z+480)*.008)*1.3;
  return broad+rolling+ridges+crater;
 }
 makeTerrain(){
  const segments=220;
  const geo=new THREE.PlaneGeometry(this.size,this.size,segments,segments);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const colors=[];
  const c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),h=this.getHeightAt(x,z);
   pos.setY(i,h);
   const grain=Math.sin(x*.035+z*.022)*.035;
   if(h<0)c.setRGB(.19+grain,.20+grain,.29+grain);
   else if(h<5)c.setRGB(.34+grain,.25+grain,.34+grain);
   else if(h<10)c.setRGB(.27+grain,.22+grain,.34+grain);
   else c.setRGB(.20+grain,.19+grain,.29+grain);
   colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));
  ground.receiveShadow=false;
  this.scene.add(ground);
  const under=new THREE.Mesh(new THREE.PlaneGeometry(this.size+1000,this.size+1000),material(0x080a19,1));
  under.rotation.x=-Math.PI/2;
  under.position.y=-24;
  this.scene.add(under);
 }
 random(seed){let n=seed>>>0;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
 makeSkyObjects(){
  const starGeo=new THREE.BufferGeometry(),points=[];
  const rand=this.random(77123);
  for(let i=0;i<650;i++){
   const a=rand()*Math.PI*2, y=rand()*2-1, r=Math.sqrt(1-y*y);
   points.push(Math.cos(a)*r*1800,y*1800,Math.sin(a)*r*1800);
  }
  starGeo.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
  const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb9d7ff,size:2.2,sizeAttenuation:false}));
  stars.position.y=250;
  this.scene.add(stars);
  const moonMat=material(0x9b91c9,.94,.02,0x29234f,.22);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(92,24,18),moonMat);
  moon.position.set(540,330,-1450);
  this.scene.add(moon);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(132,5,8,80),material(0x6a91b7,.65,.55,0x173c70,.35));
  ring.position.copy(moon.position);ring.rotation.x=1.22;ring.rotation.y=-.2;this.scene.add(ring);
  const smallMoon=new THREE.Mesh(new THREE.SphereGeometry(34,16,12),material(0x8cbbba,.9,.02,0x173b42,.25));
  smallMoon.position.set(-760,210,-1180);this.scene.add(smallMoon);
 }
 makeRockFields(){
  const rand=this.random(22991);
  const rockGeo=new THREE.DodecahedronGeometry(1,0);
  const rockMat=material(0x4a405b,1,.04);
  const rocks=new THREE.InstancedMesh(rockGeo,rockMat,260);
  const dummy=new THREE.Object3D();
  for(let i=0;i<260;i++){
   const x=(rand()-.5)*5700,z=(rand()-.5)*5700;
   const s=1.2+rand()*7;
   dummy.position.set(x,this.getHeightAt(x,z)+s*.38,z);
   dummy.rotation.set(rand()*1.4,rand()*Math.PI,rand()*1.4);
   dummy.scale.set(s*(.7+rand()*.7),s*(.45+rand()*.5),s*(.7+rand()*.7));
   dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);
  }
  this.scene.add(rocks);
  const shardGeo=new THREE.ConeGeometry(1,1,5,1);
  const shardMat=material(0x50d9df,.24,.48,0x1c9eae,1.6);
  const shards=new THREE.InstancedMesh(shardGeo,shardMat,92);
  for(let i=0;i<92;i++){
   const x=(rand()-.5)*5300,z=(rand()-.5)*5300;
   const h=5+rand()*23;
   dummy.position.set(x,this.getHeightAt(x,z)+h*.5,z);
   dummy.rotation.set((rand()-.5)*.28,rand()*Math.PI,(rand()-.5)*.28);
   dummy.scale.set(.8+rand()*2,h,.8+rand()*2);
   dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix);
   if(shards.setColorAt)shards.setColorAt(i,new THREE.Color().setHSL(.47+rand()*.12,.72,.48));
  }
  this.scene.add(shards);
 }
 makeAlienFlora(){
  const rand=this.random(48115);
  const stemGeo=new THREE.CylinderGeometry(.12,.3,3.8,5);
  const stemMat=material(0x3a6970,.9,.05);
  const stems=new THREE.InstancedMesh(stemGeo,stemMat,105);
  const bulbGeo=new THREE.SphereGeometry(1,8,6);
  const bulbMat=material(0x9a4eb8,.5,.08,0x6d2a9a,.8);
  const bulbs=new THREE.InstancedMesh(bulbGeo,bulbMat,105);
  const dummy=new THREE.Object3D();
  for(let i=0;i<105;i++){
   const x=(rand()-.5)*5400,z=(rand()-.5)*5400,h=this.getHeightAt(x,z);
   const tall=2+rand()*6;
   dummy.position.set(x,h+tall/2,z);dummy.rotation.set(0,rand()*Math.PI,0);dummy.scale.set(1,tall/3.8,1);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
   dummy.position.set(x,h+tall,z);dummy.scale.set(1.2+rand()*1.5,.8+rand(),1.2+rand()*1.5);dummy.updateMatrix();bulbs.setMatrixAt(i,dummy.matrix);
  }
  this.scene.add(stems,bulbs);
 }
 makeLandmarks(){
  const cyan=material(0x39d9e8,.22,.65,0x18a6c8,2.1);
  const violet=material(0x8a5ed1,.3,.55,0x4d2399,1.2);
  const dark=material(0x27283d,.9,.18);
  // Enormous ancient gateway visible across the open plain.
  const gate=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(34,3.8,12,96),cyan);
  ring.position.y=38;gate.add(ring);
  for(const x of [-37,37]){
   const pillar=new THREE.Mesh(new THREE.CylinderGeometry(4.2,6,58,7),dark);
   pillar.position.set(x,27,0);gate.add(pillar);
   const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(7,1),violet);
   crown.position.set(x,59,0);gate.add(crown);
  }
  gate.position.set(0,this.getHeightAt(0,-360),-360);
  this.scene.add(gate);
  // Crystal mountain: a cluster of giant luminous shards.
  const mountain=new THREE.Group();
  for(let i=0;i<13;i++){
   const h=24+(i%5)*13;
   const crystal=new THREE.Mesh(new THREE.ConeGeometry(5+(i%3)*2,h,6),i%3===0?violet:cyan);
   crystal.position.set((i-6)*8,h/2,Math.sin(i*1.7)*10);
   crystal.rotation.z=(i%2?-.12:.12);
   mountain.add(crystal);
  }
  mountain.position.set(280,this.getHeightAt(280,-780),-780);
  this.scene.add(mountain);
  // Fallen alien ship on a distant ridge.
  const wreck=new THREE.Group();
  const hull=new THREE.Mesh(new THREE.CapsuleGeometry(8,36,5,10),dark);
  hull.rotation.z=Math.PI/2;hull.position.y=8;wreck.add(hull);
  const core=new THREE.Mesh(new THREE.SphereGeometry(7,16,12),violet);
  core.position.y=11;wreck.add(core);
  for(let i=0;i<4;i++){
   const fin=new THREE.Mesh(new THREE.BoxGeometry(18,1.2,8),dark);
   fin.position.set((i-1.5)*12,5,(i%2?1:-1)*8);fin.rotation.z=(i-1.5)*.08;wreck.add(fin);
  }
  wreck.position.set(-420,this.getHeightAt(-420,-1120),-1120);
  wreck.rotation.y=.45;this.scene.add(wreck);
  // A ringed stone basin with a luminous pool.
  const basin=new THREE.Group();
  const rim=new THREE.Mesh(new THREE.TorusGeometry(46,5,8,72),dark);rim.rotation.x=Math.PI/2;rim.position.y=1;basin.add(rim);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(40,48),material(0x168eaa,.2,.2,0x087fbd,1.3));
  pool.rotation.x=-Math.PI/2;pool.position.y=.1;basin.add(pool);
  basin.position.set(690,this.getHeightAt(690,360),360);this.scene.add(basin);
  this.landmarkLights=[];
  for(const p of [gate,mountain,wreck,basin])this.landmarkLights.push(p);
 }
 update(dt){
  this.time+=dt;
  // Slowly pulse the alien gateway's glow without adding expensive lights.
  const gate=this.landmarkLights?.[0];
  if(gate)gate.rotation.y=Math.sin(this.time*.12)*.035;
 }
}
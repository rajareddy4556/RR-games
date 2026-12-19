import * as THREE from "three";
import { populateAlienWorld } from "./glb-environment.js";
const mat=(color,roughness=.85,metalness=.04,emissive=0,intensity=0,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity,transparent,opacity});
const smooth=(a,b,x)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export class OpenPlanet{
 constructor(scene){this.scene=scene;this.time=0;this.weatherTime=0;this.weatherIndex=0;this.weatherNames=["CLEAR","ALIEN RAIN","ION STORM","MIST"];this.size=7200;this.makeTerrain();this.makeOcean();this.makeSky();this.makeRocks();this.makeDesert();this.makeLandmarks();this.makeWeather();this.glbEnvironment=populateAlienWorld(this.scene,this);}
 random(seed){let n=seed>>>0;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
 oceanMask(x,z){const d=Math.hypot((x-850)/1080,(z-2050)/900);return 1-smooth(.68,1.08,d);}
 forestMask(x,z){return 1-smooth(850,1500,Math.hypot(x+1550,z-550));}
 desertMask(x,z){return 1-smooth(850,1550,Math.hypot(x-1850,z+1450));}
 getBiomeAt(x,z){if(this.oceanMask(x,z)>.42)return "OCEAN";if(this.forestMask(x,z)>.42)return "MYSTIC FOREST";if(this.desertMask(x,z)>.42)return "EMBER DESERT";return "ALIEN PLAINS";}
 getHeightAt(x,z){
  let h=Math.sin(x*.00135+Math.sin(z*.0011)*1.7)*4.4+Math.sin(z*.00215+x*.0012)*2.4+Math.cos(x*.0024-z*.0014)*1.8+Math.pow(Math.max(0,Math.sin(x*.00072+z*.00091)),2)*7.5+Math.sin(Math.hypot(x-620,z+480)*.008)*1.3;
  const desert=this.desertMask(x,z);h+=desert*(Math.sin(z*.012+x*.004)*4+Math.sin(z*.025-x*.009)*1.2+5);
  const sea=this.oceanMask(x,z);h=h*(1-sea)+(-1.2+Math.sin(x*.003+z*.002)*.04)*sea;
  return h;
 }
 biomeColor(x,z,h,out){const f=this.forestMask(x,z),d=this.desertMask(x,z),sea=this.oceanMask(x,z);out.setRGB(.28,.22,.34);out.lerp(new THREE.Color(0x263d36),f*.92);out.lerp(new THREE.Color(0xb18a54),d*.96);out.lerp(new THREE.Color(0x152b43),sea);if(!sea){const tint=THREE.MathUtils.clamp((h-8)/18,0,.45);out.lerp(new THREE.Color(0x817c9a),tint);}}
 makeTerrain(){
  const g=new THREE.PlaneGeometry(this.size,this.size,260,260);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];
  const color=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=this.getHeightAt(x,z);p.setY(i,h);this.biomeColor(x,z,h,color);const grain=Math.sin(x*.034+z*.025)*.025;color.r+=grain;color.g+=grain;color.b+=grain;c.push(color.r,color.g,color.b);}
  g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
  const ground=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));this.scene.add(ground);
  const under=new THREE.Mesh(new THREE.PlaneGeometry(8200,8200),mat(0x080b18));under.rotation.x=-Math.PI/2;under.position.y=-25;this.scene.add(under);
 }
 makeOcean(){
  const g=new THREE.CircleGeometry(1,112);g.rotateX(-Math.PI/2);
  this.waterBase=g.attributes.position.array.slice();
  this.water=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:0x087f9b,roughness:.22,metalness:.25,transparent:true,opacity:.88,clearcoat:.9,clearcoatRoughness:.12,emissive:0x032c4c,emissiveIntensity:.55}));
  this.water.position.set(850,-1.0,2050);this.water.scale.set(1080,900,1);this.scene.add(this.water);
  const shore=new THREE.Mesh(new THREE.TorusGeometry(1,0.025,4,128),mat(0x4ed8d0,.5,.1,0x1a888e,.3));shore.rotation.x=-Math.PI/2;shore.position.set(850,-.92,2050);shore.scale.set(1085,905,1);this.scene.add(shore);
  this.waveTime=0;
 }
 makeSky(){
  const rand=this.random(77123),pts=[];for(let i=0;i<900;i++){const a=rand()*Math.PI*2,y=rand()*2-1,r=Math.sqrt(1-y*y);pts.push(Math.cos(a)*r*1900,y*1900,Math.sin(a)*r*1900);}
  const sg=new THREE.BufferGeometry();sg.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xc7dcff,size:2,sizeAttenuation:false}));stars.position.y=280;this.scene.add(stars);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(105,28,20),mat(0x9993c5,.95,.02,0x29234f,.22));moon.position.set(540,360,-1450);this.scene.add(moon);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(148,5,8,90),mat(0x6a91b7,.65,.55,0x173c70,.35));ring.position.copy(moon.position);ring.rotation.x=1.22;this.scene.add(ring);
  const moon2=new THREE.Mesh(new THREE.SphereGeometry(38,18,14),mat(0x8cbbba,.9,.02,0x173b42,.25));moon2.position.set(-760,230,-1180);this.scene.add(moon2);
 }
 makeRocks(){const rand=this.random(22991),geo=new THREE.DodecahedronGeometry(1,0),rocks=new THREE.InstancedMesh(geo,mat(0x49425b,1),420),o=new THREE.Object3D();for(let i=0;i<420;i++){const x=(rand()-.5)*5900,z=(rand()-.5)*5900;if(this.oceanMask(x,z)>.35||this.forestMask(x,z)>.65){o.position.set(0,-100,0);o.scale.setScalar(0);o.updateMatrix();rocks.setMatrixAt(i,o.matrix);continue;}const s=1.5+rand()*8;o.position.set(x,this.getHeightAt(x,z)+s*.3,z);o.rotation.set(rand()*1.4,rand()*6,rand()*1.4);o.scale.set(s,s*(.45+rand()*.5),s*(.7+rand()*.7));o.updateMatrix();rocks.setMatrixAt(i,o.matrix);}this.scene.add(rocks);}
 makeForest(){
  const rand=this.random(33881),trunkG=new THREE.CylinderGeometry(.55,.9,1,6),canopyG=new THREE.IcosahedronGeometry(1,1);
  const trunks=new THREE.InstancedMesh(trunkG,mat(0x34483b),360),crowns=new THREE.InstancedMesh(canopyG,mat(0x285d4b,.8,.02,0x103a32,.28),360),glow=new THREE.InstancedMesh(new THREE.SphereGeometry(.24,7,6),mat(0x69e6bf,.3,.1,0x32b99b,1.5),360),o=new THREE.Object3D();
  for(let i=0;i<360;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand())*820,x=-1550+Math.cos(a)*r,z=550+Math.sin(a)*r,y=this.getHeightAt(x,z),height=12+rand()*24;
   o.position.set(x,y+height*.5,z);o.scale.set(1,height,1);o.rotation.y=rand()*6;o.updateMatrix();trunks.setMatrixAt(i,o.matrix);
   o.position.set(x,y+height+4,z);o.scale.set(5+rand()*6,7+rand()*10,5+rand()*6);o.rotation.set(rand()*.3,rand()*6,rand()*.3);o.updateMatrix();crowns.setMatrixAt(i,o.matrix);
   o.position.set(x+(rand()-.5)*5,y+height+9,z+(rand()-.5)*5);o.scale.setScalar(.8+rand()*1.7);o.updateMatrix();glow.setMatrixAt(i,o.matrix);
  }this.scene.add(trunks,crowns,glow);
  // Giant fern-like alien leaves around the forest floor.
  const leafG=new THREE.ConeGeometry(1,1,5),leaves=new THREE.InstancedMesh(leafG,mat(0x49a982,.6,.05,0x126c56,.4),520);
  for(let i=0;i<520;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand())*850,x=-1550+Math.cos(a)*r,z=550+Math.sin(a)*r,y=this.getHeightAt(x,z);o.position.set(x,y+2.5,z);o.scale.set(1.1+rand()*2,4+rand()*8,1.1+rand()*2);o.rotation.set((rand()-.5)*.5,rand()*6,(rand()-.5)*.7);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);}this.scene.add(leaves);
 }
 makeDesert(){
  const rand=this.random(8801),duneG=new THREE.ConeGeometry(1,1,7),dunes=new THREE.InstancedMesh(duneG,mat(0xc29a62,.98),130);
  const o=new THREE.Object3D();for(let i=0;i<130;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand())*1250,x=1850+Math.cos(a)*r,z=-1450+Math.sin(a)*r,h=10+rand()*30;o.position.set(x,this.getHeightAt(x,z)+h*.35,z);o.scale.set(18+rand()*42,h,22+rand()*55);o.rotation.y=rand()*6;o.updateMatrix();dunes.setMatrixAt(i,o.matrix);}this.scene.add(dunes);
  const cactusG=new THREE.CylinderGeometry(.8,1.2,1,7),cacti=new THREE.InstancedMesh(cactusG,mat(0x637c58,.9,.02,0x263b28,.15),90);
  for(let i=0;i<90;i++){const a=rand()*6.28,r=Math.sqrt(rand())*1300,x=1850+Math.cos(a)*r,z=-1450+Math.sin(a)*r,h=5+rand()*12;o.position.set(x,this.getHeightAt(x,z)+h/2,z);o.scale.set(1,h,1);o.updateMatrix();cacti.setMatrixAt(i,o.matrix);}this.scene.add(cacti);
 }
 makeAlienLife(){
  const rand=this.random(48115),stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.3,1,5),mat(0x3a6970),260),bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,7),mat(0xa34dc2,.45,.08,0x70259b,1.1),260),o=new THREE.Object3D();
  for(let i=0;i<260;i++){const x=(rand()-.5)*5400,z=(rand()-.5)*5400;if(this.oceanMask(x,z)>.3)continue;const h=this.getHeightAt(x,z),t=3+rand()*9;o.position.set(x,h+t/2,z);o.scale.set(.6,t,.6);o.updateMatrix();stems.setMatrixAt(i,o.matrix);o.position.set(x,h+t,z);o.scale.set(1+rand()*2,1+rand()*2,1+rand()*2);o.updateMatrix();bulbs.setMatrixAt(i,o.matrix);}this.scene.add(stems,bulbs);
  // Tall luminous spore towers in the twilight groves.
  const spore=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),mat(0x6ee0db,.28,.2,0x2aa9a9,1.6),110);
  for(let i=0;i<110;i++){const x=-900+(rand()-.5)*900,z=900+(rand()-.5)*1000,h=8+rand()*22;o.position.set(x,this.getHeightAt(x,z)+h/2,z);o.scale.set(2+rand()*3,h,2+rand()*3);o.updateMatrix();spore.setMatrixAt(i,o.matrix);}this.scene.add(spore);
 }

 makeSettlements(){
  const stone=mat(0x55516f,.82,.24),pale=mat(0x9a9ab1,.7,.22),windowMat=mat(0x38dce8,.22,.5,0x20b9d1,2.2),purple=mat(0x7652a7,.32,.4,0x402078,.8);
  const baseG=new THREE.CylinderGeometry(1,1.12,1,10),domeG=new THREE.SphereGeometry(1,12,8),towerG=new THREE.CylinderGeometry(.65,.9,1,8),spireG=new THREE.ConeGeometry(1,1,7),ringG=new THREE.TorusGeometry(1,.09,5,24);
  const bases=new THREE.InstancedMesh(baseG,stone,42),domes=new THREE.InstancedMesh(domeG,pale,42),towers=new THREE.InstancedMesh(towerG,stone,42),spires=new THREE.InstancedMesh(spireG,purple,42),windows=new THREE.InstancedMesh(ringG,windowMat,42);
  const o=new THREE.Object3D(),rand=this.random(71391);
  const settlements=[{x:320,z:-1020,r:260},{x:-1120,z:1510,r:220},{x:2140,z:-1780,r:230}];
  let n=0;
  for(const site of settlements){
   for(let j=0;j<14;j++){
    const a=rand()*Math.PI*2,r=35+Math.sqrt(rand())*site.r,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r;
    if(this.oceanMask(x,z)>.2)continue;
    const y=this.getHeightAt(x,z),scale=9+rand()*17;
    o.position.set(x,y+scale*.35,z);o.scale.set(scale*1.5,scale*.7,scale*1.5);o.rotation.set(0,rand()*6,0);o.updateMatrix();bases.setMatrixAt(n,o.matrix);
    o.position.set(x,y+scale*.88,z);o.scale.set(scale*.72,scale*.65,scale*.72);o.rotation.set(0,0,0);o.updateMatrix();domes.setMatrixAt(n,o.matrix);
    o.position.set(x+scale*.45,y+scale*1.25,z-scale*.18);o.scale.set(scale*.38,scale*1.9,scale*.38);o.rotation.set(0,rand()*6,0);o.updateMatrix();towers.setMatrixAt(n,o.matrix);
    o.position.set(x+scale*.45,y+scale*2.28,z-scale*.18);o.scale.set(scale*.42,scale*.8,scale*.42);o.rotation.set(0,0,0);o.updateMatrix();spires.setMatrixAt(n,o.matrix);
    o.position.set(x,y+scale*.85,z);o.scale.set(scale*.76,scale*.76,scale*.76);o.rotation.set(Math.PI/2,0,0);o.updateMatrix();windows.setMatrixAt(n,o.matrix);
    n++;if(n>=42)break;
   }
  }
  bases.count=domes.count=towers.count=spires.count=windows.count=n;this.scene.add(bases,domes,towers,spires,windows);
  // A monumental inhabited-looking citadel with terraces, arches and a beacon.
  const city=new THREE.Group(),dark=mat(0x292c49,.65,.35),glow=mat(0x4de8ed,.2,.4,0x25c6df,2.5);
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(105,130,13,12),dark);platform.position.y=7;city.add(platform);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*68,z=Math.sin(a)*68;
   const tower=new THREE.Mesh(new THREE.CylinderGeometry(9,14,95+(i%3)*20,8),pale);tower.position.set(x,55,z);city.add(tower);
   const cap=new THREE.Mesh(new THREE.ConeGeometry(13,28,8),purple);cap.position.set(x,116+(i%3)*20,z);city.add(cap);
   const band=new THREE.Mesh(new THREE.TorusGeometry(10,1.4,6,24),glow);band.position.set(x,75,z);band.rotation.x=Math.PI/2;city.add(band);
  }
  const core=new THREE.Mesh(new THREE.CylinderGeometry(28,42,125,10),stone);core.position.y=68;city.add(core);
  const crown=new THREE.Mesh(new THREE.OctahedronGeometry(30,1),glow);crown.position.y=145;city.add(crown);
  const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1,4,100,6),glow);beacon.position.y=210;city.add(beacon);
  city.position.set(320,this.getHeightAt(320,-1020),-1020);this.scene.add(city);this.citadel=city;
  // Broken columns and fallen masonry around the outer settlement.
  const ruinGeo=new THREE.BoxGeometry(1,1,1),ruins=new THREE.InstancedMesh(ruinGeo,stone,85);
  for(let i=0;i<85;i++){const a=rand()*Math.PI*2,r=260+rand()*160,x=320+Math.cos(a)*r,z=-1020+Math.sin(a)*r,h=4+rand()*22;o.position.set(x,this.getHeightAt(x,z)+h/2,z);o.scale.set(3+rand()*8,h,3+rand()*8);o.rotation.set(rand()*.2,rand()*6,rand()*.2);o.updateMatrix();ruins.setMatrixAt(i,o.matrix);}
  this.scene.add(ruins);
 }
 makeCreatures(){
  const skin=mat(0x567d78,.72,.08,0x163e39,.25),belly=mat(0x9a70b5,.55,.12,0x3b1e58,.3),eye=mat(0xffd76b,.18,.1,0xffa51c,2.8),horn=mat(0x384d61,.7,.18);
  const bodyG=new THREE.SphereGeometry(1,10,8),headG=new THREE.SphereGeometry(1,9,7),legG=new THREE.CapsuleGeometry(.16,.62,3,5),tailG=new THREE.ConeGeometry(.22,1.4,6);
  this.creatures=[];const rand=this.random(99127);
  for(let i=0;i<13;i++){
   const creature=new THREE.Group(),large=i<4,sz=large?1.8:1;
   const body=new THREE.Mesh(bodyG,skin);body.scale.set(1.25*sz,.72*sz,1.85*sz);body.position.y=1.55*sz;creature.add(body);
   const underside=new THREE.Mesh(bodyG,belly);underside.scale.set(1.08*sz,.35*sz,1.55*sz);underside.position.set(0,1.25*sz,.1*sz);creature.add(underside);
   const head=new THREE.Mesh(headG,skin);head.scale.set(.68*sz,.65*sz,.7*sz);head.position.set(0,1.85*sz,-1.45*sz);creature.add(head);
   for(const side of [-1,1]){
    const e=new THREE.Mesh(new THREE.SphereGeometry(.14*sz,8,6),eye);e.position.set(side*.42*sz,2.02*sz,-1.92*sz);creature.add(e);
    const h=new THREE.Mesh(new THREE.ConeGeometry(.13*sz,.8*sz,5),horn);h.position.set(side*.38*sz,2.55*sz,-1.45*sz);h.rotation.z=side*.35;creature.add(h);
   }
   const legs=[];
   for(const side of [-1,1])for(const front of [-1,1]){
    const leg=new THREE.Mesh(legG,skin);leg.position.set(side*.82*sz,1.05*sz,front*.9*sz);leg.rotation.z=side*.13;creature.add(leg);legs.push(leg);
   }
   const tail=new THREE.Mesh(tailG,skin);tail.position.set(0,1.48*sz,1.95*sz);tail.rotation.x=Math.PI/2;tail.scale.setScalar(sz);creature.add(tail);
   const x=(rand()-.5)*1700,z=(rand()-.5)*1900-500;
   creature.position.set(x,this.getHeightAt(x,z),z);creature.scale.setScalar(sz);this.scene.add(creature);
   this.creatures.push({group:creature,legs,baseX:x,baseZ:z,phase:rand()*Math.PI*2,speed:.35+rand()*.55,radius:35+rand()*75,sz});
  }
 }
 makeLandmarks(){
  const cyan=mat(0x39d9e8,.22,.65,0x18a6c8,2.1),violet=mat(0x8a5ed1,.3,.55,0x4d2399,1.2),dark=mat(0x27283d,.9,.18);
  const gate=new THREE.Group(),ring=new THREE.Mesh(new THREE.TorusGeometry(34,3.8,12,96),cyan);ring.position.y=38;gate.add(ring);
  for(const x of [-37,37]){const p=new THREE.Mesh(new THREE.CylinderGeometry(4.2,6,58,7),dark);p.position.set(x,27,0);gate.add(p);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(7,1),violet);c.position.set(x,59,0);gate.add(c);}
  gate.position.set(0,this.getHeightAt(0,-360),-360);this.scene.add(gate);this.gate=gate;
  const wreck=new THREE.Group(),hull=new THREE.Mesh(new THREE.CapsuleGeometry(8,36,5,10),dark);hull.rotation.z=Math.PI/2;hull.position.y=8;wreck.add(hull);wreck.position.set(-420,this.getHeightAt(-420,-1120),-1120);this.scene.add(wreck);
 }
 makeWeather(){
  const count=900,arr=new Float32Array(count*3);for(let i=0;i<count;i++){arr[i*3]=(Math.random()-.5)*150;arr[i*3+1]=Math.random()*90;arr[i*3+2]=(Math.random()-.5)*150;}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(arr,3));this.weatherGeo=g;
  this.rain=new THREE.Points(g,new THREE.PointsMaterial({color:0x9ddcff,size:.13,transparent:true,opacity:0,depthWrite:false}));this.scene.add(this.rain);
  this.weatherLabel="CLEAR";this.applyWeather();
 }
 applyWeather(){
  const w=this.weatherIndex;this.weatherLabel=this.weatherNames[w];
  const settings=[{fog:0x090b20,density:.00022,sun:2.2,rain:0},{fog:0x18384b,density:.00042,sun:1.25,rain:.8},{fog:0x241d43,density:.00072,sun:.65,rain:1},{fog:0x8494a3,density:.00105,sun:.8,rain:0}][w];
  this.scene.fog.color.setHex(settings.fog);this.scene.fog.density=settings.density;
  if(this.sun)this.sun.intensity=settings.sun;
  this.rain.material.opacity=settings.rain;this.rain.visible=settings.rain>0;
 }
 setSun(light){this.sun=light;this.applyWeather();}
 update(dt,carX=0,carZ=0){
  this.time+=dt;this.weatherTime+=dt;if(this.mixers)for(const mixer of this.mixers)mixer.update(dt);
  if(this.weatherTime>48){this.weatherTime=0;this.weatherIndex=(this.weatherIndex+1)%this.weatherNames.length;this.applyWeather();}
  if(this.gate)this.gate.rotation.y=Math.sin(this.time*.12)*.035;
  if(this.citadel){this.citadel.rotation.y=Math.sin(this.time*.045)*.018;}
  for(const animal of this.creatures||[]){const t=this.time*animal.speed+animal.phase,x=animal.baseX+Math.cos(t)*animal.radius,z=animal.baseZ+Math.sin(t*.72)*animal.radius;animal.group.position.set(x,this.getHeightAt(x,z)+Math.abs(Math.sin(t*5))*.45*animal.sz,z);animal.group.rotation.y=Math.atan2(-Math.cos(t*.72)*.72,-Math.sin(t))*-1;for(let i=0;i<animal.legs.length;i++)animal.legs[i].rotation.x=Math.sin(t*6+(i%2)*Math.PI)*.45;}
  if(this.water){this.waveTime+=dt;const p=this.water.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=this.waterBase[i*3],z=this.waterBase[i*3+2];p.setY(i,Math.sin(x*3.4+this.waveTime*1.5)*.035+Math.cos(z*2.7+this.waveTime)*.035);}p.needsUpdate=true;this.water.geometry.computeVertexNormals();}
  if(this.rain.visible){const p=this.weatherGeo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)+carX,y=p.getY(i),z=p.getZ(i)+carZ;y-=dt*75;if(y<0)y=80;p.setXYZ(i,x-carX,y,z-carZ);}p.needsUpdate=true;this.rain.position.set(carX,0,carZ);}
 }
}
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

const carGLBAssets = {
 gray: "https://cdn.mint.gg/owned-artifacts/8613efbd52c92ba1b9c577dc3845483bdc53861edad274584ec178b602b27cef",
 red: "https://cdn.mint.gg/owned-artifacts/a48562173ee793d79703636cb0ccc623ae9b75bd3299837797fbad45f7dc6946",
 green: "https://cdn.mint.gg/owned-artifacts/dd322a70526f19c1f472436d7f3bd9631d969debb5148809449bf6fc7a8a858e"
};
const glbLoadTokens = new WeakMap();
export function upgradeCarWithGLB(root, modelKey="gray") {
 const url = carGLBAssets[modelKey] || carGLBAssets.gray;
 const token = (glbLoadTokens.get(root) || 0) + 1;
 glbLoadTokens.set(root, token);
 const loader = new GLTFLoader();
 return new Promise((resolve,reject)=>loader.load(url,gltf=>{
   if (glbLoadTokens.get(root) !== token) { resolve(root); return; }
   const model = gltf?.scene;
   if (!model) { reject(new Error("GLB contains no scene")); return; }
   model.rotation.y = Math.PI;
   model.updateMatrixWorld(true);
   let bounds = new THREE.Box3().setFromObject(model);
   const size = bounds.getSize(new THREE.Vector3());
   const longest = Math.max(size.x,size.z);
   if (!Number.isFinite(longest) || longest < .01 || !Number.isFinite(size.y) || size.y < .001) {
     reject(new Error("GLB has invalid dimensions")); return;
   }
   model.scale.setScalar(4.25/longest);
   model.updateMatrixWorld(true);
   bounds = new THREE.Box3().setFromObject(model);
   const center = bounds.getCenter(new THREE.Vector3());
   model.position.set(-center.x,-bounds.min.y,-center.z);
   root.clear();
   root.add(model);
   const steeringWheel = new THREE.Group();
   steeringWheel.position.set(0,1.25,-.45);
   const wheelMat = new THREE.MeshStandardMaterial({color:0x171b20,roughness:.55});
   const ring = new THREE.Mesh(new THREE.TorusGeometry(.29,.035,8,24),wheelMat);
   steeringWheel.add(ring);
   const spoke = new THREE.Mesh(new THREE.BoxGeometry(.045,.42,.045),wheelMat);
   steeringWheel.add(spoke);
   root.add(steeringWheel);
   root.userData.wheels = [];
   root.userData.steeringWheel = steeringWheel;
   root.userData.glbModel = model;
   root.userData.setPaint = ()=>{};
   resolve(root);
 },undefined,error=>reject(error instanceof Error ? error : new Error("Unable to load GLB car model"))));
}

const material=(color,metalness=.2,roughness=.42)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
export function createCar(color=0x16b9e8){
 const root=new THREE.Group(),paint=material(color,.82,.24),carbon=material(0x101820,.25,.5),rubber=material(0x080a0e),alloy=material(0x9aa9b8,.9,.22),glass=new THREE.MeshPhysicalMaterial({color:0x17344b,metalness:.45,roughness:.12,transparent:true,opacity:.88}),head=new THREE.MeshStandardMaterial({color:0xdff7ff,emissive:0x83cfff,emissiveIntensity:2}),tail=new THREE.MeshStandardMaterial({color:0xff183b,emissive:0xff0028,emissiveIntensity:1.7});
 const add=(geo,mat,x,y,z,parent=root)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
 add(new THREE.BoxGeometry(2.08,.48,4.35),paint,0,.72,0);
 add(new THREE.BoxGeometry(1.9,.18,1.12),paint,0,1,-1.52);
 add(new THREE.BoxGeometry(1.88,.18,1.08),paint,0,.98,1.56);
 add(new THREE.BoxGeometry(1.55,.68,1.9),glass,0,1.28,.05);
 add(new THREE.BoxGeometry(1.72,.12,1.24),carbon,0,1.66,.05);
 // Aerodynamic front fascia, side skirts and rear diffuser.
 add(new THREE.BoxGeometry(1.42,.22,.12),carbon,0,.55,-2.2);
 add(new THREE.BoxGeometry(.92,.16,.08),material(0x273541,.6,.35),0,.69,-2.24);
 add(new THREE.BoxGeometry(2.12,.16,3.25),carbon,0,.43,0);
 for (const x of [-1.02,1.02]) {
   add(new THREE.BoxGeometry(.12,.22,2.65),carbon,x,.48,0);
   add(new THREE.BoxGeometry(.14,.12,1.25),paint,x*1.03,.77,-1.35);
   add(new THREE.BoxGeometry(.12,.12,1.25),paint,x*1.03,.77,1.35);
 }
 add(new THREE.BoxGeometry(2.16,.12,.25),carbon,0,.92,-2.12);
 add(new THREE.BoxGeometry(1.86,.12,.32),paint,0,1.18,-2.19);
 add(new THREE.BoxGeometry(1.62,.1,.22),carbon,0,.48,2.18);
 // Rear wing with raised supports.
 for (const x of [-.66,.66]) add(new THREE.BoxGeometry(.08,.38,.09),carbon,x,1.48,1.88);
 add(new THREE.BoxGeometry(2.05,.1,.42),carbon,0,1.68,1.9);
 // Side mirrors and low-poly exhaust outlets.
 for (const x of [-1,1]) {
   add(new THREE.BoxGeometry(.25,.13,.24),carbon,x*1.13,1.25,-.92);
   add(new THREE.BoxGeometry(.16,.12,.18),alloy,x*.68,.48,2.22);
 }
 const grille=add(new THREE.BoxGeometry(.78,.2,.035),carbon,0,.73,-2.255);
 grille.material=material(0x070c12,.3,.7);
 // Hood creases and subtle roof detail.
 for (const x of [-.58,.58]) add(new THREE.BoxGeometry(.035,.018,1.05),alloy,x,.97,-1.55);
 add(new THREE.BoxGeometry(.55,.055,.42),carbon,0,1.79,.05);
 for(const x of [-.76,.76]){add(new THREE.BoxGeometry(.34,.13,.07),head,x,.79,-2.18);add(new THREE.BoxGeometry(.34,.13,.07),tail,x,.79,2.18);add(new THREE.BoxGeometry(.12,.12,.4),carbon,x*1.35,.9,-.1)}
 const wheels=[];
 for(const x of [-1.06,1.06])for(const z of [-1.42,1.42]){
  const pivot=new THREE.Group();pivot.position.set(x,.46,z);root.add(pivot);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,20),rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.295,18),alloy);rim.rotation.z=Math.PI/2;pivot.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.31,12),carbon);hub.rotation.z=Math.PI/2;pivot.add(hub);
  for(let spoke=0;spoke<5;spoke++){
    const bar=new THREE.Mesh(new THREE.BoxGeometry(.055,.34,.055),alloy);
    bar.rotation.z=spoke*Math.PI/5;bar.position.x=.151*Math.cos(spoke*Math.PI/5);bar.position.y=.151*Math.sin(spoke*Math.PI/5);pivot.add(bar);
  }
  wheels.push({pivot,front:z<0});
 }
 // Driver-facing cockpit details visible in first-person camera mode.
 const dashMat=material(0x101820,.35,.42),screenMat=new THREE.MeshStandardMaterial({color:0x42d9ff,emissive:0x087fa8,emissiveIntensity:1.6}),seatMat=material(0x111820,.12,.72);
 add(new THREE.BoxGeometry(1.72,.18,.48),dashMat,0,1.37,-.72);
 add(new THREE.BoxGeometry(.48,.08,.025),screenMat,0,1.48,-.91);
 add(new THREE.BoxGeometry(.62,.78,.58),seatMat,0,1.12,.95);
 const wheelGroup=new THREE.Group();wheelGroup.position.set(0,1.36,-.18);wheelGroup.rotation.x=-.18;root.add(wheelGroup);
 const steering=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,8,28),carbon);wheelGroup.add(steering);
 const spoke=new THREE.Mesh(new THREE.BoxGeometry(.055,.48,.055),alloy);spoke.position.y=-.015;wheelGroup.add(spoke);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.07,12),carbon);hub.rotation.x=Math.PI/2;wheelGroup.add(hub);
 const underglow=new THREE.PointLight(color,1.4,5);underglow.position.y=.2;root.add(underglow);
 root.userData.wheels=wheels;root.userData.underglow=underglow;root.userData.steeringWheel=wheelGroup;
 root.userData.setPaint=(nextColor)=>{paint.color.setHex(nextColor);underglow.color.setHex(nextColor)};
 return root;
}
export class VehicleController{
 constructor(mesh){this.mesh=mesh;this.speed=0;this.steer=0;this.slip=0;this.nitro=100;this.distance=0;this.heading=0;this.velocityX=0}
 update(input,dt){
  const boosting=input.boost&&this.nitro>0&&this.speed>8;
  const max=boosting?76:58;
  this.speed+=((input.gas?31:0)-(input.brake?58:0)-(this.speed>0?5.5:0))*dt;
  if(boosting){this.speed+=24*dt;this.nitro=Math.max(0,this.nitro-27*dt)}else this.nitro=Math.min(100,this.nitro+8*dt);
  this.speed=THREE.MathUtils.clamp(this.speed,0,max);
  const steer=(input.right?1:0)-(input.left?1:0),drifting=input.brake&&this.speed>16;
  this.steer=THREE.MathUtils.damp(this.steer,steer,drifting?7:11,dt);
  const grip=drifting?1.45:1;
  const turnRate=.95*THREE.MathUtils.clamp(this.speed/28,.22,1);
  this.heading-=this.steer*turnRate*grip*dt;
  this.slip=THREE.MathUtils.damp(this.slip,drifting?-this.steer*.42:0,drifting?2.4:5,dt);
  this.mesh.rotation.y=this.heading;
  this.mesh.userData.steeringWheel.rotation.z=THREE.MathUtils.damp(this.mesh.userData.steeringWheel.rotation.z,-this.steer*.42,9,dt);
  this.mesh.rotation.z=THREE.MathUtils.damp(this.mesh.rotation.z,-this.steer*(drifting ? 0.32 : 0.13),7,dt);
  this.mesh.position.x-=Math.sin(this.heading)*this.speed*dt+this.slip*this.speed*dt*.12;
  this.mesh.position.z-=Math.cos(this.heading)*this.speed*dt;
  this.distance+=this.speed*dt/1000;
  for(const w of this.mesh.userData.wheels){w.pivot.rotation.x-=this.speed*dt*1.8;if(w.front)w.pivot.rotation.y=THREE.MathUtils.damp(w.pivot.rotation.y,-this.steer*.42,8,dt)}
  return {boosting,drifting};
 }
}
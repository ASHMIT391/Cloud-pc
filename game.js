import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.querySelector('#game');
const loading = document.querySelector('#loading');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9ed);
scene.fog = new THREE.Fog(0x91c9ed, 115, 260);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x36502b, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d2, 2.4);
sun.position.set(-55, 90, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -95; sun.shadow.camera.right = 95;
sun.shadow.camera.top = 95; sun.shadow.camera.bottom = -95;
scene.add(sun);

const mat = (color, roughness=0.85) => new THREE.MeshStandardMaterial({color, roughness});
function box(w,h,d, material, x,y,z, cast=true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function cylinder(rt,rb,h,segments,material,x,y,z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh); return mesh;
}

const outer = new THREE.Mesh(new THREE.CircleGeometry(105,128), mat(0x174b2c));
outer.rotation.x=-Math.PI/2; outer.position.y=-0.3; outer.scale.set(1,0.78,1); scene.add(outer);
const field = new THREE.Mesh(new THREE.CircleGeometry(76,128), mat(0x318a3e));
field.rotation.x=-Math.PI/2; field.position.y=-0.12; field.scale.set(1,0.78,1); field.receiveShadow=true; scene.add(field);

for(let i=0;i<9;i++){
  const r=28+i*5.2;
  const ring=new THREE.Mesh(new THREE.RingGeometry(r,r+2.5,128),mat(i%2?0x328c40:0x2d8139));
  ring.rotation.x=-Math.PI/2; ring.position.y=-0.105+i*0.0005; ring.scale.set(1,.78,1); scene.add(ring);
}

box(5,0.12,31,mat(0xc7a77b),0,0.02,0,false);
box(3.8,0.035,28,mat(0xd8bd91),0,0.095,0,false);
const white=mat(0xf5f4e9);
for(const z of [-11.8,11.8]) box(5.2,.035,.16,white,0,.13,z,false);
for(const z of [-10.5,10.5]) box(.12,.035,2.4,white,0,.13,z,false);
function makeWicket(z){
  for(let x=-.38;x<=.39;x+=.38) cylinder(.055,.055,1.05,10,mat(0xf4eee0),x,.65,z);
  box(.95,.07,.12,mat(0xf4eee0),0,1.2,z);
}
makeWicket(-13.7); makeWicket(13.7);

const boundary=new THREE.Mesh(new THREE.TorusGeometry(69,.12,8,180),mat(0xf1eee0));
boundary.rotation.x=Math.PI/2; boundary.scale.set(1,.78,1); boundary.position.y=.08; scene.add(boundary);

const seatMats=[mat(0x173b66),mat(0x20588a),mat(0x28734f),mat(0x9b3430)];
for(let tier=0;tier<5;tier++){
  const radius=83+tier*4.2, y=2.2+tier*2.05;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,1.5,8,180),mat(tier%2?0x737b82:0x59636d));
  ring.rotation.x=Math.PI/2; ring.scale.set(1,.78,1); ring.position.y=y; scene.add(ring);
  for(let a=0;a<180;a++){
    const angle=a/180*Math.PI*2;
    const seat=box(2.1,.65,1.6,seatMats[(a+tier*7)%seatMats.length],Math.cos(angle)*radius,y+0.2,Math.sin(angle)*radius,false);
    seat.rotation.y=-angle;
  }
}
for(let a=0;a<24;a++){
  const angle=a/24*Math.PI*2;
  const roof=box(14,1.2,5,mat(0x263847),Math.cos(angle)*94,14,Math.sin(angle)*73,false);
  roof.rotation.y=-angle;
}
for(const [x,z] of [[-88,-58],[88,-58],[-88,58],[88,58]]){
  box(1,27,1,mat(0x68727a),x,13.5,z);
  box(8,1.3,2,mat(0x303a43),x,27,z);
  for(let i=0;i<5;i++) box(1.1,.35,.45,mat(0xfff5cf),x-3.2+i*1.6,27.75,z);
}

// Add your own legally licensed rigged GLB player files at these paths.
const playerSlots = [
  {name:'Batsman',file:'models/batsman.glb',position:[0,0,10.2],rotation:Math.PI},
  {name:'Bowler',file:'models/bowler.glb',position:[0,0,-10.2],rotation:0},
  {name:'Wicketkeeper',file:'models/wicketkeeper.glb',position:[0,0,15.5],rotation:Math.PI},
  {name:'Fielder',file:'models/fielder.glb',position:[25,0,4],rotation:-Math.PI/2}
];
const loader=new GLTFLoader();
async function loadPlayer(slot){
  try{
    const gltf=await loader.loadAsync(slot.file);
    const model=gltf.scene;
    model.position.set(...slot.position); model.rotation.y=slot.rotation;
    model.scale.setScalar(1);
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    scene.add(model);
  }catch(err){
    console.info(slot.name+' model not added yet: '+slot.file);
  }
}
await Promise.all(playerSlots.map(loadPlayer));

camera.position.set(0,34,58);
camera.lookAt(0,0,0);
let alternate=false;
document.querySelector('#cameraBtn').addEventListener('click',()=>{
  alternate=!alternate;
  camera.position.set(alternate?48:0,alternate?27:34,alternate?42:58);
  camera.lookAt(0,0,0);
});
document.querySelector('#fullscreenBtn').addEventListener('click',async()=>{
  if(!document.fullscreenElement) await container.requestFullscreen?.();
  else await document.exitFullscreen?.();
});
function resize(){
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
}
addEventListener('resize',resize);
loading.classList.add('done');
setTimeout(()=>loading.remove(),600);
function animate(){
  requestAnimationFrame(animate);
  renderer.render(scene,camera);
}
animate();
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070707);

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
// Start centered but far back
camera.position.set(0, 3, 12); 

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.2, 0);
controls.enablePan = false;

const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(5, 10, 5);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
fillLight.position.set(-5, 3, -5);
scene.add(fillLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const canvas = document.createElement("canvas");
canvas.width = 1024;
canvas.height = 256;
const ctx = canvas.getContext("2d");

function drawText(text) {
  const limitedText = text.substring(0, 11);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000000";
  ctx.font = "bold 140px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const x = canvas.width / 2;
  const y = canvas.height / 2;
  ctx.fillText(limitedText, x, y);
  ctx.fillText(limitedText, x - canvas.width, y);
  ctx.fillText(limitedText, x + canvas.width, y);
}

drawText("HELLO");

const texture = new THREE.CanvasTexture(canvas);
texture.colorSpace = THREE.SRGBColorSpace;
texture.wrapS = THREE.RepeatWrapping;

const billboard = new THREE.Mesh(
  new THREE.PlaneGeometry(0.1, 0.025),
  new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide })
);

const loader = new GLTFLoader();
loader.load("./david.glb", (gltf) => {
  const statue = gltf.scene;
  statue.scale.setScalar(7);
  statue.position.set(0, -4, 0); // Start below floor
  statue.rotation.y = Math.PI * -0.5; // Start angled
  billboard.position.set(0, 0.179, 0.11);
  statue.add(billboard);
  scene.add(statue);

  document.getElementById('loader-overlay').style.opacity = '0';

  // CENTERED OPENING ANIMATION
  const tl = gsap.timeline();
  tl.to(statue.position, { y: 0, duration: 2, ease: "power3.out" })
    .to(statue.rotation, { y: 0, duration: 2.5, ease: "expo.out" }, "-=1.5")
    .to(camera.position, { x: 0, y: 2, z: 5, duration: 3, ease: "expo.inOut" }, "-=2");
    
  gsap.from(".hint, .input-bar, footer", { opacity: 0, y: 20, duration: 1, delay: 2.5 });
}, undefined, (err) => console.error(err));

const textInput = document.getElementById("textInput");
const warning = document.getElementById("limit-warning");

if (textInput) {
  textInput.maxLength = 11;
  textInput.addEventListener("input", (e) => {
    const val = e.target.value;
    warning.style.display = (val.length >= 11) ? "block" : "none";
    drawText(val.toUpperCase() || " ");
    texture.needsUpdate = true;
  });
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  texture.offset.x -= 0.009;
  controls.update();
  renderer.render(scene, camera);
}
animate();
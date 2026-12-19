import * as THREE from "three";
import {InputController} from "./input.js";
import {createCar,VehicleController} from "./vehicle.js";
import {CityWorld} from "./world.js";

const $ = (s) => document.querySelector(s);
const toastEl = $("#toast");
let toastTimer = 0;
function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  toastTimer = 1.8;
}
function showStartupError(error) {
  console.error("RR Street Legends startup error:", error);
  const menu = $("#menu");
  const card = menu?.querySelector(".menu-card");
  if (card) {
    let box = $("#startupError");
    if (!box) {
      box = document.createElement("p");
      box.id = "startupError";
      box.style.cssText = "color:#ff9b9b;background:#451d28;padding:12px;border-radius:10px;font-size:12px;line-height:1.5;overflow-wrap:anywhere";
      card.insertBefore(box, $("#start"));
    }
    box.textContent = "Game could not start: " + (error?.message || String(error)) + ". Reload the page and check your internet/WebGL support.";
  }
  const start = $("#start");
  if (start) { start.disabled = false; start.textContent = "TRY AGAIN"; }
}

try {
  const mount = $("#game");
  if (!mount) throw new Error("Game display element is missing.");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101b2b);
  scene.fog = new THREE.FogExp2(0x101b2b, .00165);
  const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .1, 650);
  camera.position.set(0, 5.5, 12);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({antialias:false, powerPreference:"high-performance", stencil:false, failIfMajorPerformanceCaveat:false});
  } catch (e) {
    throw new Error("WebGL is unavailable on this browser/device. " + (e?.message || ""));
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.15));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  // Disable real-time shadows on mobile to avoid a large GPU cost.
  renderer.shadowMap.enabled = false;
  mount.replaceChildren(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xb8d9ff, 0x253027, 1.75));
  const sun = new THREE.DirectionalLight(0xffdfb6, 2.15);
  sun.position.set(-38, 65, 25);
  scene.add(sun);

  const world = new CityWorld(scene);
  const selectedColor = Number.parseInt($("#carSelect")?.value || "13bce8", 16);
  const car = createCar(selectedColor);
  car.position.set(0, 0, 0);
  scene.add(car);
  const vehicle = new VehicleController(car);
  const input = new InputController();

  let running = false, paused = false, counting = false, last = performance.now(), cameraMode = "chase";
  const raceLength = 1;
  let condition = 100, score = 0, collisionCooldown = 0, raceFinished = false;
  let bestScore = 0;
  try { bestScore = Number(localStorage.getItem("rrStreetLegendsBest") || 0); } catch {}
  const scoreEl = $("#score"), bestEl = $("#best"), goalBar = $("#goalbar");
  const conditionEl = $("#condition"), conditionBar = $("#conditionbar");
  const countdownEl = $("#countdown"), resultScreen = $("#result");
  const resultSummary = $("#resultSummary");
  if (bestEl) bestEl.textContent = String(bestScore).padStart(6,"0");
  const cameraButtons = [...document.querySelectorAll("#cameraModes button")];
  cameraButtons.forEach(btn => btn.addEventListener("click", () => {
    cameraMode = btn.dataset.view || "chase";
    cameraButtons.forEach(b => b.classList.toggle("active", b === btn));
    toast(cameraMode.toUpperCase() + " VIEW");
  }));

  const speedEl = $("#speed"), distanceEl = $("#distance");
  const nitroEl = $("#nitro"), nitroBar = $("#nitrobar"), gearEl = $("#gear");
  const menu = $("#menu"), pauseScreen = $("#pause"), startButton = $("#start");

  function setPause(value) {
    paused = value;
    pauseScreen?.classList.toggle("hidden", !paused);
    input.reset();
  }
  startButton?.addEventListener("click", () => {
    if (running) return;
    running = true;
    menu?.classList.add("hidden");
    toast("ENGINE STARTED");
  });
  $("#pauseBtn")?.addEventListener("click", () => { if (running) setPause(!paused); });
  $("#resume")?.addEventListener("click", () => setPause(false));
  $("#carSelect")?.addEventListener("change", () => toast("RIDE SELECTED · START A NEW RUN"));
  addEventListener("keydown", e => {
    if (e.code === "Escape" && running) setPause(!paused);
  });

  renderer.domElement.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    running = false;
    showStartupError(new Error("Graphics context was lost. Reload the page to restart."));
  });

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(Math.max((now - last) / 1000, 0), .04);
    last = now;

    if (running && !paused && !counting) {
      const result = vehicle.update(input.state, dt);
      const p = car.position;
      if (p.x > 9.1) { p.x = 9.1; vehicle.speed *= .985; }
      if (p.x < -9.1) { p.x = -9.1; vehicle.speed *= .985; }
      world.update(dt, vehicle.speed, p.x, p.z);

      for (const traffic of world.traffic) {
        if (Math.abs(traffic.position.z - p.z) < 3.1 &&
            Math.abs(traffic.position.x - p.x) < 1.8 && vehicle.speed > 3) {
          vehicle.speed *= .91;
          traffic.position.z -= .4;
          if (toastTimer <= 0) toast("TRAFFIC IMPACT");
        }
      }

      const worldPoint = (x, y, z) => car.localToWorld(new THREE.Vector3(x, y, z));
      if (cameraMode === "cockpit") {
        camera.position.copy(worldPoint(0, 1.48, .48));
        camera.lookAt(worldPoint(0, 1.38, -22));
        camera.fov = THREE.MathUtils.damp(camera.fov, 78, 4, dt);
      } else if (cameraMode === "hood") {
        const eye = worldPoint(0, 1.42, -1.48);
        camera.position.lerp(eye, 1 - Math.exp(-9 * dt));
        camera.lookAt(worldPoint(0, 1.2, -24));
        camera.fov = THREE.MathUtils.damp(camera.fov, 72, 4, dt);
      } else {
        const eye = worldPoint(0, 5.1 + vehicle.speed * .012, 11.5 + vehicle.speed * .045);
        camera.position.lerp(eye, 1 - Math.exp(-3.5 * dt));
        camera.lookAt(worldPoint(0, 1, -12));
        camera.fov = THREE.MathUtils.damp(camera.fov, result.boosting ? 73 : 66, 3.5, dt);
      }
      camera.updateProjectionMatrix();
      if (speedEl) speedEl.textContent = String(Math.round(vehicle.speed * 3.6)).padStart(3, "0");
      if (distanceEl) distanceEl.textContent = vehicle.distance.toFixed(2);
      if (nitroEl) nitroEl.textContent = Math.round(vehicle.nitro) + "%";
      if (nitroBar) nitroBar.style.width = vehicle.nitro + "%";
      if (gearEl) gearEl.textContent = "GEAR " + Math.min(6, Math.max(1, Math.floor(vehicle.speed / 10) + 1));
      if (result.drifting && vehicle.speed > 25 && toastTimer <= 0) toast("DRIFT");
      if (result.boosting && toastTimer <= 0) toast("NITRO BOOST");
    }

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl?.classList.remove("show");
    }
    renderer.render(scene, camera);
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.15));
  }
  addEventListener("resize", resize);
  document.addEventListener("contextmenu", e => e.preventDefault());
  document.addEventListener("selectstart", e => e.preventDefault());
  document.addEventListener("dragstart", e => e.preventDefault());
  document.addEventListener("gesturestart", e => e.preventDefault(), {passive:false});
  addEventListener("error", e => { if (e.error) showStartupError(e.error); });
  addEventListener("unhandledrejection", e => showStartupError(e.reason));
  requestAnimationFrame(animate);
} catch (error) {
  showStartupError(error);
}

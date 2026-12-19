export class InputController {
  constructor() {
    this.state = {left:false, right:false, gas:false, brake:false, boost:false};
    this.activePointers = new Map();
    this.buttons = [...document.querySelectorAll("[data-control]")];
    this.bindTouch();
    this.bindKeyboard();
  }

  bindTouch() {
    this.buttons.forEach(button => {
      const key = button.dataset.control;
      button.addEventListener("pointerdown", e => {
        e.preventDefault();
        this.activePointers.set(e.pointerId, key);
        this.refreshTouchState();
      }, {passive:false});
      button.addEventListener("contextmenu", e => e.preventDefault());
    });
    const release = e => {
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.delete(e.pointerId);
        this.refreshTouchState();
      }
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("lostpointercapture", release);
  }

  refreshTouchState() {
    for (const key of Object.keys(this.state)) {
      this.state[key] = [...this.activePointers.values()].includes(key);
    }
    this.buttons.forEach(button => {
      button.classList.toggle("pressed", [...this.activePointers.values()].includes(button.dataset.control));
    });
  }

  bindKeyboard() {
    const map = {
      ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right",
      ArrowUp:"gas", KeyW:"gas", ArrowDown:"brake", KeyS:"brake",
      ShiftLeft:"boost", ShiftRight:"boost"
    };
    const held = new Set();
    addEventListener("keydown", e => {
      const key = map[e.code];
      if (key) { held.add(e.code); this.state[key] = true; e.preventDefault(); }
    });
    addEventListener("keyup", e => {
      const key = map[e.code];
      if (key) {
        held.delete(e.code);
        this.state[key] = [...held].some(code => map[code] === key);
        e.preventDefault();
      }
    });
    addEventListener("blur", () => this.reset());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.reset();
    });
  }

  reset() {
    this.activePointers.clear();
    Object.keys(this.state).forEach(key => this.state[key] = false);
    this.buttons.forEach(button => button.classList.remove("pressed"));
  }
}

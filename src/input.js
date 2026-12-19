export class InputController {
  constructor() {
    this.state = {left:false, right:false, gas:false, brake:false, boost:false};
    this.activePointers = new Map();
    this.heldKeys = new Set();
    this.keyMap = {ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right", ArrowUp:"gas", KeyW:"gas", ArrowDown:"brake", KeyS:"brake", ShiftLeft:"boost", ShiftRight:"boost"};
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
        try { button.setPointerCapture(e.pointerId); } catch {}
        this.refreshState();
      }, {passive:false});
      button.addEventListener("contextmenu", e => e.preventDefault());
    });
    const release = e => {
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.delete(e.pointerId);
        this.refreshState();
      }
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("lostpointercapture", release);
  }

  refreshState() {
    for (const key of Object.keys(this.state)) {
      const touchActive = [...this.activePointers.values()].includes(key);
      const keyboardActive = [...this.heldKeys].some(code => this.keyMap[code] === key);
      this.state[key] = touchActive || keyboardActive;
    }
    this.buttons.forEach(button => button.classList.toggle("pressed", this.state[button.dataset.control]));
  }

  bindKeyboard() {
    addEventListener("keydown", e => {
      if (this.keyMap[e.code]) {
        this.heldKeys.add(e.code);
        this.refreshState();
        e.preventDefault();
      }
    });
    addEventListener("keyup", e => {
      if (this.keyMap[e.code]) {
        this.heldKeys.delete(e.code);
        this.refreshState();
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
    this.heldKeys.clear();
    Object.keys(this.state).forEach(key => this.state[key] = false);
    this.buttons.forEach(button => button.classList.remove("pressed"));
  }
}

export class InputController {
  constructor() {
    this.state = {left:false, right:false, gas:false, brake:false, boost:false};
    this.activePointers = new Map();
    this.bindTouch();
    this.bindKeyboard();
  }

  bindTouch() {
    document.querySelectorAll("[data-control]").forEach(button => {
      const key = button.dataset.control;
      button.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (e.pointerId !== undefined) this.activePointers.set(e.pointerId, key);
        this.state[key] = true;
        button.classList.add("pressed");
      }, {passive:false});

      const release = e => {
        const pointerKey = this.activePointers.get(e.pointerId);
        if (pointerKey) {
          this.activePointers.delete(e.pointerId);
          this.state[pointerKey] = [...this.activePointers.values()].includes(pointerKey);
        } else {
          this.state[key] = [...this.activePointers.values()].includes(key);
        }
        button.classList.remove("pressed");
      };
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("contextmenu", e => e.preventDefault());
    });
  }

  bindKeyboard() {
    const map = {
      ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right",
      ArrowUp:"gas", KeyW:"gas", ArrowDown:"brake", KeyS:"brake",
      ShiftLeft:"boost", ShiftRight:"boost"
    };
    addEventListener("keydown", e => {
      if (map[e.code]) { this.state[map[e.code]] = true; e.preventDefault(); }
    });
    addEventListener("keyup", e => {
      if (map[e.code]) { this.state[map[e.code]] = false; e.preventDefault(); }
    });
    addEventListener("blur", () => this.reset());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.reset();
    });
  }

  reset() {
    this.activePointers.clear();
    Object.keys(this.state).forEach(key => this.state[key] = false);
    document.querySelectorAll("[data-control].pressed").forEach(button => button.classList.remove("pressed"));
  }
}

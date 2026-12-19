export class InputController {
  constructor(){
    this.state={left:false,right:false,gas:false,brake:false,boost:false};
    this.bindTouch();this.bindKeyboard();
  }
  bindTouch(){
    document.querySelectorAll("[data-control]").forEach(button=>{
      const key=button.dataset.control;
      const down=e=>{e.preventDefault();this.state[key]=true;};
      const up=e=>{e.preventDefault();this.state[key]=false;};
      button.addEventListener("pointerdown",down,{passive:false});
      ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,up));
      window.addEventListener("pointerup",up);
      window.addEventListener("pointercancel",up);
      button.addEventListener("contextmenu",e=>e.preventDefault());
    });
  }
  bindKeyboard(){
    const map={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"gas",KeyW:"gas",ArrowDown:"brake",KeyS:"brake",ShiftLeft:"boost",ShiftRight:"boost"};
    addEventListener("keydown",e=>{if(map[e.code]){this.state[map[e.code]]=true;e.preventDefault()}});
    addEventListener("keyup",e=>{if(map[e.code]){this.state[map[e.code]]=false;e.preventDefault()}});
    addEventListener("blur",()=>this.reset());
    document.addEventListener("visibilitychange",()=>{if(document.hidden)this.reset()});
  }
  reset(){Object.keys(this.state).forEach(k=>this.state[k]=false)}
}
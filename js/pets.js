"use strict";

const petLabels = {cat:"Gatito", dog:"Perrito", both:"Ambos"};
const kindsFor = mode => mode === "both" ? ["cat","dog"] : [mode];
const sceneDescriptions = {
  cat:"Un gatito de ojos verdes despierta, juega con una esfera y maúlla.",
  dog:"Un perrito tricolor con un cascabel despierta, empuja una esfera con la nariz y ladra.",
  both:"Un gatito y un perrito tricolor se pasan una esfera, se miran y comparten un corazón."
};

function heartStamp() {
  return AsciiMatrix.fromText(" ** ** \n*@@*@@*\n*@@@@@*\n *@@@* \n  *@*  \n   *   ",
    {"*":"#ff77ab","@":"#ffb1c9"}).render(6,6,2,900);
}

// Se comparten las piezas prerenderizadas entre las miniaturas visibles y
// la postal. Al cerrar el selector se descarta la mascota que no participa.
class PetSelector {
  constructor() {
    this.group = $("companions");
    this.modal = $("chooser");
    this.radios = [...this.group.querySelectorAll("input")];
    this.art = new AsciiRenderer();
    this.actors = {};
    this.heart = heartStamp();
    this.last = -1;
    const saved = preference("pet", "cat");
    this.mode = Object.hasOwn(petLabels,saved) ? saved : "cat";
    this.check(this.mode);
    this.group.addEventListener("change", () => {
      $("confirm").disabled = this.value === this.mode;
    });
    $("change").addEventListener("click", () => {
      $("replace-pet").prepend(this.group);
      this.check(this.mode);
      $("confirm").disabled = true;
      this.modal.showModal();
      this.radios.find(r => r.checked).focus({preventScroll:true});
      this.last = -1;
      refresh();
    });
    $("cancel").addEventListener("click", () => this.modal.close());
    $("replace-pet").addEventListener("submit", event => {
      event.preventDefault();
      const next = this.value;
      this.modal.close();
      if (next !== this.mode) changePet(next);
    });
    this.modal.addEventListener("close", () => {
      $("open-card").before(this.group);
      this.check(this.mode);
      this.keepActive();
      if (!finished) $("skip").focus({preventScroll:true});
    });
  }

  get value() { return this.radios.find(r => r.checked).value; }
  check(mode) { for (const radio of this.radios) radio.checked = radio.value === mode; }
  getActor(kind) {
    return this.actors[kind] ??= kind === "dog" ? new DogAnimator(this.art) : new CatAnimator(this.art);
  }
  keepActive() {
    if (this.mode !== "both") delete this.actors[this.mode === "dog" ? "cat" : "dog"];
  }
  choose(mode) {
    this.mode = mode;
    remember("pet",mode);
    this.keepActive();
    $("scene").setAttribute("aria-label", sceneDescriptions[mode] +
      " Nieva tras la ventana y se ilumina el árbol mientras se escribe ¡Feliz Navidad!");
  }

  preview(time) {
    if (this.group.closest("[hidden]") || time >= this.last && time-this.last < .1) return;
    this.last = time;
    const cat = this.getActor("cat"), dog = this.getActor("dog");
    for (const mode of Object.keys(petLabels)) {
      const c = $("mini-"+mode).getContext("2d");
      const paired = mode === "both";
      c.clearRect(0,0,c.canvas.width,154);
      for (const kind of kindsFor(mode)) {
        const puppy = kind === "dog";
        const scale = paired ? .179 : .195;
        const x = paired ? puppy ? 200 : 80 : 98;
        const pose = {x:x-418*scale, y:149-944*scale, scale};
        place(c,pose,target => {
          (puppy ? dog : cat).draw(target,14+time+(paired ? .87 : 0),{paired});
        });
      }
      if (paired) {
        const side = 21+1.6*Math.sin(3*time);
        glow(c,140,41,26,"#ff6597",.5);
        c.drawImage(this.heart,140-side/2,41-side*.43,side,side*.86);
      }
    }
  }
}

// Orígenes locales de cada animal. Las patas comparten la línea del suelo.
// En vertical se reserva también espacio exterior para las dos colas.
function petPoses(layout,mode) {
  const {cat,w,feet,portrait,message}=layout;
  if (mode==="cat") return {cat};
  const roomAbove = feet-message.y-message.scale*212-18;
  const dogScale = Math.min(cat.scale,roomAbove/769);
  const seat = (center,scale) => ({x:center-418*scale,y:feet-944*scale,scale});
  if (mode==="dog") return {dog:seat(layout.center,dogScale)};
  const scale = Math.min(w/1250,cat.scale*.91,dogScale);
  const middle = w*(portrait || w<1450 ? .5 : .474);
  return {cat:seat(middle-275*scale,scale), dog:seat(middle+275*scale,scale)};
}

class PetInteractionManager {
  constructor() {
    this.canvas = $("scene");
    this.reset();
    this.canvas.addEventListener("pointermove",event=>{
      if(event.pointerType!=="touch") this.canvas.style.cursor=this.pick(event) ? "pointer" : "";
    });
    this.canvas.addEventListener("pointerdown",event=>{
      this.down = event.isPrimary && event.button===0 ? this.pick(event) : null;
    });
    this.canvas.addEventListener("pointercancel",()=>{ this.down=null; });
    this.canvas.addEventListener("pointerup",event=>{
      if (this.down && this.down===this.pick(event)) this.trigger(this.down);
      this.down=null;
    });
    for(const kind of ["cat","dog"]) {
      const button=$("pet-"+kind);
      button.addEventListener("click",()=>this.trigger(kind));
      button.addEventListener("keydown",event=>{
        if(event.key!=="Enter" && event.key!==" ") return;
        event.preventDefault();
        if(!event.repeat) this.trigger(kind);
      });
    }
  }
  reset() {
    this.start={cat:-Infinity,dog:-Infinity};
    this.down=null;
    this.canvas.style.cursor="";
    $("interactions").hidden=true;
    this.hideHint();
  }
  hideHint() {
    clearTimeout(this.timer);
    $("hint").hidden=true;
  }
  arrange(layout,poses) {
    this.layout=layout;
    this.poses=poses;
    for(const kind of ["cat","dog"]) {
      const button=$("pet-"+kind), pose=poses[kind];
      button.hidden=!pose;
      if(!pose) continue;
      const {x,y,scale}=pose;
      Object.assign(button.style,{
        left:100*(x+170*scale)/layout.w+"%",top:(y+195*scale)/10+"%",
        width:100*496*scale/layout.w+"%",height:75.6*scale+"%"
      });
    }
  }
  enable() {
    $("interactions").hidden=false;
    const touch=matchMedia("(pointer: coarse)").matches;
    const label=(touch ? "Toca a " : "Haz clic sobre ")+(this.poses.cat&&this.poses.dog ? "tus mascotas" : "tu mascota");
    this.showHint(label,4300);
    $("status").textContent=$("recipient").textContent+" "+label+". También puedes usar Tab y Enter.";
  }
  showHint(label,duration,selectable=false) {
    clearTimeout(this.timer);
    const hint=$("hint");
    hint.textContent=label;
    hint.classList.toggle("selectable",selectable);
    hint.style.top=($("sound").getBoundingClientRect().bottom-this.canvas.getBoundingClientRect().top+6)+"px";
    hint.style.left=this.layout.portrait || selectable ? "50%" : "18%";
    hint.hidden=false;
    this.timer=setTimeout(()=>this.hideHint(),duration);
  }
  pick(event) {
    if($("interactions").hidden) return;
    const rect=this.canvas.getBoundingClientRect();
    // Usar la caja CSS evita aplicar el DPR dos veces.
    const px=(event.clientX-rect.left)*this.layout.w/rect.width;
    const py=(event.clientY-rect.top)*SIZE/rect.height;
    for(const [kind,pose] of Object.entries(this.poses)) {
      const x=(px-pose.x)/pose.scale, y=(py-pose.y)/pose.scale;
      const face=(x-418)**2/245**2+(y-458)**2/213**2<1;
      const ears=y>=194&&y<375&&x>192&&x<644;
      const body=y>570&&y<950&&x>204&&x<630;
      const tail=kind==="cat"&&this.poses.dog ? x>98&&x<280 : x>566&&x<(this.poses.cat&&this.poses.dog ? 740 : 834);
      if(face||ears||body||(tail&&y>705&&y<946)) return kind;
    }
  }
  trigger(kind) {
    if($("interactions").hidden || !this.poses[kind] || $("chooser").open) return;
    const now=performance.now();
    if(now-this.start[kind]<1500) return;
    this.start[kind]=now;
    this.hideHint();
    audioManager.speak(kind);
    $("status").textContent=kind==="cat" ? "¡Mew!" : "¡Woof!";
    refresh();
  }
  age(kind,now) { return (now-this.start[kind])/1000; }
  active(now) { return now-Math.max(this.start.cat,this.start.dog)<1600; }
  resume(delta) {
    for(const k of ["cat","dog"]) this.start[k]+=delta;
  }
}

// Tiempo de cada gesto en segundos. Los hitos visuales y de sonido comparten
// las mismas marcas. En pareja se dejan 1,8 segundos entre las dos voces.
class PetSequence {
  constructor(mode) {
    this.mode=mode;
    this.paired=mode==="both";
    this.duration=this.paired ? 18 : 14;
    this.cues=this.paired ? {cat:10.18,dog:11.98} : mode==="cat" ? {cat:8.47} : {dog:8.68};
    this.parts=kindsFor(mode).map(kind=>({kind,actor:selector.getActor(kind)}));
  }
  sounds(previous,time) {
    for(const {kind} of this.parts) {
      const cue=this.cues[kind];
      if(previous<cue && time>=cue && time<cue+1) audioManager.speak(kind);
    }
  }
  personalTime(kind,t) {
    if(!this.paired) return t;
    if(kind==="cat") return t;
    // El cachorro abre los ojos antes que el gato. Luego espera la esfera.
    if(t<6.7) return t;
    if(t<9.55) return 6.7+(t-6.7)*1.4/2.85;
    if(t<11.93) return 8.1+(t-9.55)*.53/2.38;
    if(t<13.2) return 8.63+t-11.93;
    return t<18 ? 9.9+(t-13.2)*4.1/4.8 : t-4;
  }
  // La esfera conserva la trayectoria original en la postal del gato.
  ball(ctx,room,t) {
    const pose=this.poses.cat || this.poses.dog;
    if(this.mode==="cat") {
      place(ctx,pose,c=>room.pendulum(c,t));
      return;
    }
    const hit=this.paired ? 9.55 : 8.1;
    const elapsed=Math.max(0,t-hit);
    const after=Math.sin(elapsed*5.4)*Math.exp(-elapsed*1.75);
    const swing=span(t,6.45,7.5)*Math.sin(t*3.1)*9;
    const reach=this.paired ? pulse(t,8.48,9.53,9.55,10.57) : pulse(t,7.14,8.05,8.1,8.96);
    const x=this.paired ? 665+110*reach-68*after : 664-50*reach+78*after;
    const y=786-224*reach-18*Math.abs(after);
    place(ctx,pose,c=>{
      c.save();
      const hook=this.paired ? 692 : 663;
      const bx=x+swing*(1-reach);
      // El hilo se acorta cuando la esfera sube hacia el hocico.
      glimmer(c,hook,438,6,"#ffcb62",.9);
      c.fillStyle="#ffc575";
      c.font="10px "+mono;
      const length=y-50-438;
      for(let i=0;i<length;i+=9) c.fillText("|",hook+(bx-hook)*i/length,438+i);
      c.translate(bx,y);
      glow(c,0,0,95,"#ff9329",.3+.41*reach);
      room.ball(c);
      glimmer(c,-19,-25,6,"#ffedb5",.8);
      c.restore();
    });
  }
  draw(ctx,t,room,now,writer,roomReady) {
    const paired=this.paired;
    const idle=Math.max(0,t-this.duration);
    const exchange=pulse(idle%15,4.1,4.9,6.4,7.33);
    const jointClose=paired ? pulse(t,12.84,13.07,13.37,13.8) : 0;
    if(roomReady && this.mode==="cat") this.ball(ctx,room,t);
    for(const part of this.parts) {
      const {kind,actor}=part;
      const cat=kind==="cat";
      const pose=this.poses[kind];
      const age=interactions.age(kind,now);
      const other=interactions.age(cat ? "dog" : "cat",now);
      const voiceAge=t-this.cues[kind];
      const react=motion.matches ? 0 : pulse(age,0,.15,.6,1.23);
      const watch=paired ? Math.max(pulse(t,6.46,7.09,7.85,8.3),exchange,pulse(other,0,.2,.8,1.4)) : 0;
      const close=paired&&cat ? Math.max(jointClose,1-span(t,5.98,6.55)) : jointClose;
      const voice=paired&&cat ? pulse(voiceAge,-.06,.27,.73,1.06) : undefined;
      place(ctx,pose,c=>{
        if(t<3.5) {
          const boot=paired&&!cat ? Math.max(0,(t-.28)*3.5/3.22) : t;
          if(!part.tracer) {
            // La cola exterior se recoge para que la chispa permanezca
            // dentro del encuadre incluso con dos mascotas en un teléfono.
            const path=cat ? outline : dogOutline;
            part.tracer=new ContourTracer(path,paired ? kind : null);
          }
          if(boot>2.5) {
            part.coat??=new Reveal(target=>actor.draw(target,3.5,{paired}));
            part.coat.draw(c,boot-2.5);
          }
          if(paired&&cat) withPivot(c,418,0,0,()=>part.tracer.draw(c,boot),-1);
          else part.tracer.draw(c,boot);
          return;
        }
        part.tracer=part.coat=null;
        actor.draw(c,this.personalTime(kind,t),{paired,react,watch,close,voice});
        if(roomReady) {
          c.save();
          c.globalCompositeOperation="lighter";
          glow(c,216,519,108,"#a4caff",.066);
          glow(c,605,523,128,"#ffb04f",.077+.015*Math.sin(t*2));
          glow(c,593,774,120,"#ff8422",.11);
          glow(c,419,355,135,"#ffdf80",.059*span(t,this.duration-4.2,this.duration-2.5));
          c.restore();
        }
      });
    }
    if(roomReady && this.mode!=="cat") this.ball(ctx,room,t);
    if(t<5) return;
    for(const {kind} of this.parts) {
      const age=interactions.age(kind,now);
      const spoken=Math.min(age,t-this.cues[kind]);
      place(ctx,this.poses[kind],c=>{
        const intensity=motion.matches ? Number(age<1.15) : pulse(spoken,0,.23,.79,1.13);
        if(intensity>0) {
          c.save();
          c.globalAlpha=intensity;
          c.font="bold "+(paired ? 46 : 38)+"px "+mono;
          c.textAlign="center";
          c.fillStyle="#fffafa";
          c.shadowBlur=10;
          c.shadowColor="#ff8baf";
          const x=paired ? 418 : 713;
          const y=paired ? 223 : 362;
          c.fillText(kind==="cat" ? "Mew!" : "Woof!",x,y-(motion.matches ? 0 : 32*spoken));
          c.restore();
        }
        if(!paired) writer.hearts(c,t);
        if(age<1.5) writer.hearts(c,motion.matches ? 10.6 : 9.5+age*2.87);
      });
    }
    if(paired) place(ctx,this.poses.cat,c=>{
      const cycle=t<18 ? t-13 : (idle+5)%12.9;
      const power=pulse(cycle,0,.3,1.7,2.4);
      if(power) {
        const size=power*(80+5*Math.sin(cycle*6));
        glow(c,693,357,109,"#ff5c97",.52*power);
        c.drawImage(writer.heart,693-size/2,357-size*.43,size,size*.86);
      }
      c.translate(291,75);
      writer.hearts(c,t-4);
    });
  }
}

// Al cambiar, solo se congela la capa de mascotas. Se vacía por celdas
// transparentes mientras sus caracteres dorados ascienden sobre la habitación.
class PetDissolve {
  constructor(sequence,time) {
    this.mode=sequence.mode;
    const random=randomSource(77);
    this.layers=sequence.parts.map(({kind,actor})=>{
      const image=surface(1000,1000,.66);
      actor.draw(image,sequence.personalTime(kind,time),{paired:sequence.paired});
      const cells=matrixSurface(50,50);
      cells.drawImage(image.canvas,0,0,50,50);
      const alpha=cells.getImageData(0,0,50,50).data;
      const flecks=[];
      for(let i=0;i<2500;i++) {
        const x=i%50*20, y=Math.floor(i/50)*20;
        if(alpha[i*4+3]) flecks.push({x,y,born:.00046*(965-y)+random()*.43,dx:random()*146-73});
      }
      image.font="bold 19px "+mono;
      image.fillStyle="#ffd878";
      return {kind,image,flecks};
    });
  }
  draw(ctx,layout,progress) {
    const poses=petPoses(layout,this.mode);
    for(const {kind,image,flecks} of this.layers) {
      place(ctx,poses[kind],c=>{
        c.font="bold 18px "+mono;
        c.fillStyle="#ffe093";
        for(let i=0;i<flecks.length;i++) {
          const f=flecks[i], dt=progress-f.born;
          if(dt<0) continue;
          if(!f.gone) {
            image.clearRect(f.x-1,f.y-1,22,22);
            f.gone=true;
          }
          if(dt>.54 || i%3) continue;
          c.globalAlpha=1-span(dt,.06,.54);
          const x=f.x+f.dx*dt*2,y=f.y-370*dt;
          c.fillText("*+#.:"[i%5],x,y);
          if(i%12===0) glow(c,x,y,28,"#ffb03e",.7);
        }
        c.globalAlpha=1-span(progress,.35,.94);
        c.drawImage(image.canvas,0,0,1000,1000);
      });
    }
    const light=pulse(progress,.65,1.03,1.13,1.4);
    glimmer(ctx,layout.w/2,layout.feet-213,25,"#ffd572",light);
    glow(ctx,layout.w/2,layout.feet-213,126,"#ffb630",light*.65);
  }
}

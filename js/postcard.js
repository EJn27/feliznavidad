"use strict";

// La partícula recorre una línea continua, con pequeñas salidas y vueltas
// para dibujar los bigotes. La cola termina en el lado derecho de la postal.
const outline = [
  "M388 933 Q336 952 295 921 Q214 912 224 814 Q228 766 262 725 L298 639",
  "Q243 609 220 562 L155 615 L264 563 L116 563 L262 551 L138 516 L217 526",
  "L195 532 L208 510 L198 513 L220 479 Q224 446 240 424",
  "C222 381 208 270 227 259 Q247 247 342 337 Q379 324 414 331 Q465 326 501 339",
  "Q583 260 610 258 C635 266 611 392 599 427 Q619 454 622 478 L642 510 L632 512 L643 537",
  "L617 526 L699 518 L589 546 L716 563 L577 566 L682 614 L616 565 Q596 616 549 639",
  "Q574 686 592 739 Q666 701 708 759 Q737 815 683 835 Q624 853 604 789",
  "Q623 820 603 858 Q703 897 741 846 Q691 752 773 748 C851 742 869 890 761 929",
  "Q719 961 555 925 Q513 961 447 936 Q427 924 434 854 L412 871 Q418 928 388 933"
].join(" ");

class ContourTracer {
  constructor(path,pairedKind) {
    this.trace = surface(SIZE,SIZE);
    this.points = samplePath(path,3.4);
    if (pairedKind) {
      const pivot=pairedKind==="cat" ? 588 : 600;
      for(const point of this.points) {
        if(point[1]>712 && point[0]>pivot) point[0]=pivot+(point[0]-pivot)*.54;
      }
    }
    this.count = 0;
  }
  draw(ctx,t) {
    const p = clamp((t-.07)/2.43);
    if (!p) return;
    const pos = (this.points.length-1) * p;
    if (this.count > Math.floor(pos)+1) {
      this.trace.clearRect(0,0,SIZE,SIZE);
      this.count=0;
    }
    const c = this.trace;
    c.font = "bold 10px " + mono;
    c.textAlign="center";
    for (;this.count<=pos;this.count++) {
      const [x,y]=this.points[this.count];
      c.fillStyle=["#ffe5a7","#eadfdb","#ffba73","#fff","#ffc4a5"][this.count%5];
      c.fillText(".*+#:o@"[this.count%7],Math.round(x/4)*4,Math.round(y/6)*6);
    }
    ctx.globalAlpha=.81*(1-span(t,2.52,3.18));
    ctx.drawImage(c.canvas,0,0);
    ctx.globalAlpha=1;
    if (p===1) return;
    const [x,y]=this.points[Math.floor(pos)];
    for (let i=0;i<42&&i<pos;i+=2) {
      const [u,v]=this.points[Math.floor(pos)-i];
      glimmer(ctx,u+Math.sin(i*7)*i*.21,v+Math.cos(i*3.9)*i*.23,4,"#ffc25a",1-i/42);
    }
    glow(ctx,x,y,91,"#ffdf9c",.72);
    glimmer(ctx,x,y,14,"#fff2bb");
  }
}

// Transformada de distancia en dos pasadas. Los huecos transparentes son
// semillas de coste cero. Los pasos diagonales cuestan más que los axiales.
function distances(pixels,w,h) {
  const d=new Float32Array(w*h);
  for(let i=0;i<d.length;i++) d[i]=pixels[4*i+3]>20?1000:0;
  for(const direction of [1,-1]) {
    for(let j=0;j<d.length;j++) {
      const i=direction===1?j:d.length-1-j;
      if(!d[i]) continue;
      const k=i-direction*w;
      d[i]=Math.min(d[i],(d[i-direction]??0)+1,(d[k]??0)+1.5,
        (d[k-1]??0)+1.8,(d[k+1]??0)+1.8);
    }
  }
  return d;
}

// Se preparan los grupos de celdas una vez. Al avanzar se incorporan al
// lienzo acumulativo únicamente los grupos nuevos, también al saltar cuadros.
class Reveal {
  constructor(draw) {
    const picture=surface(SIZE,SIZE);
    draw(picture);
    this.source=picture.canvas;
    this.buffer=surface(SIZE,SIZE);
    this.cursor=0;
    const w=250,h=160;
    const small=surface(w,h);
    small.drawImage(this.source,0,0,w,h);
    const data=small.getImageData(0,0,w,h).data;
    const d=distances(data,w,h);
    const max=Math.max(...d);
    const random=randomSource(41);
    this.buckets=Array.from({length:90},()=>new Path2D());
    this.sparks=Array.from({length:90},()=>[]);
    for(let i=0;i<w*h;i++){
      if(data[i*4+3]===0) continue;
      const x=i%w*4,y=Math.floor(i/w)*6.25;
      const r=d[i]/max;
      const depth=.92*r+.08*random()+.018*Math.sin(x*.07+y*.093);
      const bucket=Math.floor(clamp(depth)*89);
      this.buckets[bucket].rect(x,Math.round(y),4,Math.round(y+6.25)-Math.round(y));
      if(data[i*4+3]>205 && random()<.026) this.sparks[bucket].push([x,y]);
    }
  }
  draw(ctx,amount) {
    const next=Math.ceil(clamp(amount)*90);
    if(next<this.cursor) {
      this.buffer.clearRect(0,0,SIZE,SIZE);
      this.cursor=0;
    }
    if(next>this.cursor) {
      const area=new Path2D();
      for(;this.cursor<next;this.cursor++) area.addPath(this.buckets[this.cursor]);
      this.buffer.save();
      this.buffer.clip(area);
      this.buffer.drawImage(this.source,0,0);
      this.buffer.restore();
    }
    ctx.drawImage(this.buffer.canvas,0,0);
    for(let i=Math.max(next-4,0);i<next;i++) {
      const power=(i-next+5)/5;
      for(const [x,y] of this.sparks[i]) glimmer(ctx,x,y,5,"#ffdc8a",power);
    }
  }
}

// Los dos renglones están escritos a mano en una cuadrícula de 500 unidades.
// El orden de los trazos respeta el ductus de cada letra y sus puntos.
const greeting = [
  // ¡Feliz
  "M344 55 L345 56 M343 73 Q331 110 336 114",
  "M370 61 C343 38 407 26 471 29 Q488 29 491 20 M419 30 Q410 56 398 88 C391 119 355 114 368 97 M386 72 Q404 61 447 63",
  "M430 91 C474 82 475 52 450 69 C413 95 447 131 482 88",
  "C511 62 531 15 508 24 C492 30 468 106 494 105 Q501 105 518 86",
  "M532 66 C524 80 506 130 550 91 M542 44 L544 44",
  "M548 78 Q555 62 589 66 L550 103 Q582 98 591 108 Q602 114 619 95",
  // Navidad!
  "M249 153 C250 130 296 115 303 128 Q275 214 255 206 C243 195 279 164 304 126 L321 203 Q344 129 370 119",
  "M392 166 C381 142 339 184 354 200 Q369 212 395 157 Q372 235 418 182",
  "M424 157 C400 241 454 191 454 158 Q440 170 470 173",
  "M481 158 Q450 233 503 182 M491 137 L493 137",
  "M543 165 C525 141 487 198 510 203 Q531 202 562 119 C551 153 513 245 568 181",
  "M608 166 C594 142 554 190 571 202 Q586 209 611 157 C589 221 624 205 637 179",
  "M678 166 C667 141 621 187 642 203 Q665 207 700 119 C679 157 650 236 706 184",
  "M748 126 L723 181 M715 202 L717 201"
].join(" ");

class TextWriter {
  constructor() {
    this.points=samplePath(greeting,2.45);
    this.ink=surface(SIZE,229,1.5);
    this.count=0;
    // La escritura reutiliza tres sellos con su propio halo. El trazo no
    // necesita recalcular dos sombras por cada uno de sus puntos.
    this.stamps=["#fff2a8","#fffcdc","#ffdf77"].map((color,i)=>{
      const c=surface(36,36,1.5);
      c.font="bold 12px "+mono;
      c.textAlign="center";
      c.textBaseline="middle";
      c.shadowBlur=7;
      c.shadowColor="#ffa518";
      c.fillStyle="#ffb72d";
      c.fillText("+",15,21);
      c.fillStyle=color;
      c.fillText("#@%"[i],18,18);
      return c.canvas;
    });
    const shadow=surface(700,250);
    const shade=shadow.createRadialGradient(354,129,70,354,129,295);
    shade.addColorStop(0,"#000a");
    shade.addColorStop(1,"#0000");
    shadow.fillStyle=shade;
    shadow.fillRect(0,0,700,250);
    this.shadow=shadow.canvas;
    this.heart=heartStamp();
  }
  draw(ctx,t) {
    if(t<9.5) return;
    const count=Math.ceil(clamp((t-9.53)/2.18)*this.points.length);
    if(count<this.count) {
      this.ink.clearRect(0,0,SIZE,229);
      this.count=0;
    }
    const c=this.ink;
    for(;this.count<count;this.count++){
      const [x,y]=this.points[this.count];
      const px=Math.round(x/4)*4, py=Math.round(y/5)*5;
      c.drawImage(this.stamps[this.count%3],px-18,py-18,36,36);
    }
    ctx.save();
    ctx.globalAlpha=span(t,9.5,10.1);
    ctx.drawImage(this.shadow,108,0);
    ctx.restore();
    ctx.drawImage(c.canvas,0,0,SIZE,229);
    if(count>0&&count<this.points.length) {
      const [x,y]=this.points[count-1];
      glimmer(ctx,x,y,12,"#ffe87f");
    }
  }

  hearts(ctx,t) {
    if(t<9.5) return;
    const cycle=t<14?t-9.5:(t-14+4)%10.7;
    for(let i=0;i<6;i++){
      const age=(cycle-i*.38)/2.15;
      if(age<0||age>=1) continue;
      const x=264+i*54+20*Math.sin(age*4+i),y=307-age*132;
      ctx.globalAlpha=span(age,0,.13)*(1-span(age,.65,1));
      glow(ctx,x,y,41,"#ff6190",.42);
      const w=31+(i%3)*6;
      ctx.drawImage(this.heart,x-w/2,y-w/2,w,w*.86);
    }
    ctx.globalAlpha=1;
  }
}


// El alto de la habitación es de 1000 unidades. El ancho sigue al viewport.
// Cada objeto conserva su proporción, incluso en un cambio de orientación.
function calculateSceneLayout(width, height) {
  const ratio = width / height, unit = SIZE / height;
  const w = width * unit, h = SIZE;
  const portrait = ratio <= 1;
  const narrow = ratio < .68;
  const hearth = width >= 1100 && height >= 540 && ratio >= 1.5 &&
    !matchMedia("(pointer: coarse)").matches;
  const top = ($("sound").getBoundingClientRect().bottom - $("scene").getBoundingClientRect().top) * unit;
  const controls = $("ending").offsetHeight * unit;
  const nameHeight = $("dedication").offsetHeight * unit;
  const feet = h - controls - nameHeight - 11;
  const center = w * (portrait ? .425 : hearth ? .466 : .465);
  const garlandY = top + (portrait ? 16 : 28);
  const titleY = portrait ? garlandY + (narrow ? 50 : 60) : 16;
  const size = Math.min(w * .00127, (feet - titleY - (portrait ? 168 : 186)) / 694);
  const cat = { x:center - 418*size, y:feet - 944*size, scale:size };
  const earTop = cat.y + 254*size;
  const titleScale = Math.min(.895, w * (portrait ? .00138 : .00070), (earTop-titleY-32)/210);
  const titleX = w * (portrait ? .49 : .48);
  const message = {x:titleX-498*titleScale, y:titleY, scale:titleScale};
  const titleBottom = titleY + 212*titleScale;
  const treeX = w*(narrow ? .807 : portrait ? .83 : hearth ? .693 : .801);
  const starY = portrait ? titleBottom + Math.min(64,w*.115) : Math.max(166,garlandY+61);
  const sill = feet - (portrait ? w*.15 : 151);
  const windowTop = portrait ? Math.min(titleBottom+14,earTop-27) : garlandY+63;
  const windowBox = {
    x:w*(portrait ? .026 : .045), y:windowTop,
    w:w*(portrait ? .605 : hearth ? .29 : .335), h:sill-windowTop
  };
  const tree = {x:treeX, y:starY, h:feet-starY-24,
    radius:Math.min(w*(portrait ? .225 : hearth ? .145 : .19), 326)};
  const fireplace = hearth ? {x:w*.801, y:feet-412, w:w*.185, h:382} : null;
  const rug = {x:center+size*49, y:feet-27, rx:Math.min(w*.48,Math.max(size*553,w*.235)), ry:portrait?52:74};
  const garlands = portrait
    ? [[0,garlandY,w,garlandY,25]]
    : [[0,garlandY,w*.347,3,72],[w*.609,3,w,garlandY,43]];
  const gifts = portrait
    ? [[.06,13,.17,0],[.18,0,.14,1],[.035,39,.115,2],[.817,-90,.157,3],[.865,-39,.12,0]]
    : [[.06,-11,.083,0],[.134,4,.068,3],[.032,22,.054,2],
       [.216,-20,.083,1],[.267,9,.066,0],[.168,33,.049,2],
       [hearth ? .662 : .728,8,.082,2],[hearth ? .728 : .803,29,.063,0],
       [hearth ? .764 : .851,-3,.068,1],[.932,27,.052,3]];
  return {w,h,portrait,narrow,cat,center,feet,earTop,message,tree,windowBox,
    rug,garlands,fireplace,gifts,controls,nameHeight,cell:Math.min(5.2,Math.max(2.65,w/170))};
}

function place(ctx, box, draw) {
  ctx.save();
  ctx.translate(box.x,box.y);
  ctx.scale(box.scale,box.scale);
  draw(ctx);
  ctx.restore();
}

// La onda se calcula una vez por encuadre en píxeles de destino. Cada
// fotograma añade las celdas recorridas desde la posición de la estrella.
class RoomWave {
  constructor(room,ratio,sequence) {
    const {w,h,tree}=room.layout;
    const image=surface(w,h,ratio);
    room.draw(image,5);
    sequence.ball(image,room,5);
    this.image=image.canvas;
    this.buffer=surface(image.canvas.width,image.canvas.height);
    this.index=0;
    this.groups=Array.from({length:80},()=>new Path2D());
    const random=randomSource(231);
    this.distance=Math.hypot(tree.x,h-tree.y);
    const unit=Math.max(4,Math.round(image.canvas.width/240));
    const step=Math.max(6,Math.round(image.canvas.height/155));
    for(let y=0;y<image.canvas.height;y+=step) {
      for(let x=0;x<image.canvas.width;x+=unit) {
        const distance=Math.hypot(x/ratio-tree.x,y/ratio-tree.y);
        const fraction=distance/this.distance*.914+random()*.084;
        this.groups[Math.floor(clamp(fraction)*79)].rect(x,y,unit,step);
      }
    }
  }
  draw(ctx,layout,t) {
    const {w,h,tree}=layout;
    const wave=clamp((t-3.5)/1.5);
    const next=Math.ceil(wave*80);
    if(next>this.index) {
      const region=new Path2D();
      while(this.index<next) region.addPath(this.groups[this.index++]);
      this.buffer.save();
      this.buffer.clip(region);
      this.buffer.drawImage(this.image,0,0);
      this.buffer.restore();
    }
    ctx.drawImage(this.buffer.canvas,0,0,w,h);
    const flash=1-span(t,3.52,4.14);
    glow(ctx,tree.x,tree.y,152,"#ffdc69",flash);
    glimmer(ctx,tree.x,tree.y,22,"#fff0b7",flash);
    for(let i=0;i<150;i++) {
      const angle=i*2.39996;
      const r=wave*this.distance*(.92+i*.00113);
      const x=tree.x+r*Math.cos(angle),y=tree.y+r*Math.sin(angle);
      if(x>0&&x<w&&y>0&&y<h) glimmer(ctx,x,y,3+i%5,"#ffdb79",1-wave*.73);
    }
  }
}

function buildScene() {
  const canvas=$("scene");
  const ctx=canvas.getContext("2d",{alpha:false});
  const art=selector.art;
  let sequence=new PetSequence(selector.mode);
  let dissolve=null, keepRoom=false, roomOffset=0;
  const writer=new TextWriter();
  let wave, layout, room, ratio, lastSize, ambient;
  let lastRoomTime=-1;
  let detail=1, average=24, lastTime=0;

  function resize() {
    const {clientWidth:width,clientHeight:height}=canvas;
    const key=[width,height,devicePixelRatio,$("ending").offsetHeight,$("dedication").offsetHeight].join("/");
    if (!width || !height || key===lastSize) return false;
    lastSize=key;
    layout=calculateSceneLayout(width,height);
    sequence.poses=petPoses(layout,sequence.mode);
    interactions.arrange(layout,sequence.poses);
    // La alta densidad de una pantalla de teléfono no implica triplicar
    // el área dibujada. El límite afecta al destino, nunca al atlas del gato.
    const dpr=Math.min(Math.max(1,devicePixelRatio),2.1,Math.sqrt(1890000/(width*height)));
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ratio=canvas.height/SIZE;
    ctx.scale(canvas.width/layout.w,ratio);
    wave=null;
    room=new RoomBackground(art,layout,ratio);
    lastRoomTime=-1;
    // Fondo opaco al tamaño físico del destino. Copiarlo no requiere
    // interpolar ni mezclar cada píxel con el fotograma anterior.
    const buffer=document.createElement("canvas");
    buffer.width=canvas.width;
    buffer.height=canvas.height;
    ambient=buffer.getContext("2d",{alpha:false});
    ambient.scale(canvas.width/layout.w,ratio);
    return true;
  }
  resize();

  function paint(t,delta,now) {
    if(t>=5 && lastTime>=5 && delta>8 && delta<180) {
      average+=.045*(delta-average);
      // Se reducen primero copos, motas y chispas. La animación de la cara
      // y la trayectoria de la pata se conservan con cualquier frecuencia.
      detail=1-.54*span(average,34,53);
    }
    lastTime=t;
    const {w,h,message,feet}=layout;
    const story=t-(sequence.duration-14);
    const roomTime=t+roomOffset;
    if(!keepRoom && t<5) ctx.clearRect(0,0,w,h);
    if(keepRoom || t>=5) {
      wave=null;
      // Las variaciones ambientales son lentas. Componerlas por separado
      // deja libre el reloj principal para la cara, la pata y la escritura.
      if(roomTime-lastRoomTime >= .045+(1-detail)*.105 || roomTime<lastRoomTime) {
        room.draw(ambient,roomTime,detail);
        lastRoomTime=roomTime;
      }
      ctx.save();
      ctx.resetTransform();
      ctx.drawImage(ambient.canvas,0,0);
      ctx.restore();
    } else if(t>=3.5) {
      wave??=new RoomWave(room,ratio,sequence);
      wave.draw(ctx,layout,t);
    }
    if(t<0 && dissolve) {
      dissolve.draw(ctx,layout,t+1.4);
      $("dedication").style.opacity=String(1-span(t,-1.4,-.88));
      ctx.save();
      ctx.globalAlpha=1-span(t,-1.4,-.8);
      place(ctx,message,c=>c.drawImage(writer.ink.canvas,0,0,SIZE,229));
      ctx.restore();
      return;
    }
    dissolve=null;
    sequence.draw(ctx,t,room,now,writer,t>=5);
    if(t>=5) room.motes(ctx,roomTime,detail);
    if(story>=9.5) place(ctx,message,c=>writer.draw(c,story));
    if(story<13.2 || $("dedication").style.opacity!=="1") {
      $("dedication").style.opacity=String(span(story,11.68,13.12));
    }
    if(story>11.68&&story<14) {
      const range=Math.min(w*.38,368);
      const x=w/2+range*(2*span(story,11.68,13.75)-1);
      glimmer(ctx,x,feet+17,11,"#ffdb82",pulse(story,11.68,12,13.24,13.9));
    }
  }
  paint.duration=sequence.duration;
  paint.sounds=(from,to)=>sequence.sounds(from,to);
  paint.change=(mode,elapsed)=>{
    dissolve=motion.matches ? null : new PetDissolve(sequence,elapsed);
    roomOffset+=elapsed+1.4;
    keepRoom=true;
    selector.choose(mode);
    sequence=new PetSequence(mode);
    sequence.poses=petPoses(layout,mode);
    interactions.arrange(layout,sequence.poses);
    paint.duration=sequence.duration;
  };
  paint.resize=resize;
  paint.dispose=()=>{
    room=wave=dissolve=sequence=ambient=null;
    canvas.width=canvas.height=0;
    $("letters").width=$("letters").height=0;
    glints.clear();
    sparks.clear();
  };
  return paint;
}

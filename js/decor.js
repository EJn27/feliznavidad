"use strict";

// Se usan las mismas luces en el marco, en el pino y sobre la repisa.
function candle(b, x, y, h) {
  const r = h*.18;
  b.rect(b.linear(x-r,0,x+r,0,"#8b4224","#ffc56d","#fff3cb","#dc9751"),x-r,y-h,r*2,h);
  b.oval("#fff4cd",x,y-h,r,r*.33);
  b.oval("#b16824",x,y,r*1.5,r*.21);
  b.rect("#7c3612",x-1.7,y-h-8,3.4,9);
}

function candlelight(ctx,x,y,h,t) {
  const phase = t*3.1+x;
  const k = .87 + .07*Math.sin(phase*2.2)+.06*Math.sin(phase*3.6);
  y -= h + h*.23;
  const d = Math.sin(phase)*h*.046;
  glow(ctx,x,y,h*1.52,"#ff9f37",.39*k);
  glimmer(ctx,x,y,h*.142,"#ff9b20",k);
  glimmer(ctx,x+d,y-h*.09*k,h*.086,"#ffe782",k);
}

function ribbon(b,x,y,r) {
  const c=b.c;
  c.save();
  c.translate(x,y);
  c.scale(r/35,r/35);
  b.mirror(0,()=>{
    b.shape(b.linear(0,2,23,39,"#ff5142","#980b24","#dc2632"),
      "M0 0 Q11 18 32 31 L20 31 L21 44 Q7 29 0 5Z");
    b.shape(b.radial(21,-10,32,"#ff5942","#c51222","#650719"),
      "M0 0 Q33 -32 36 -12 Q45 21 18 11 L0 4Z");
    b.line("#ff9e54",2.7,"M5 -1 Q30 -25 35 -12");
    b.line("#87061b",4,"M8 3 Q17 -3 26 -4");
  });
  b.oval("#e43628",0,1,10,10);
  c.restore();
}

// Ramitas individuales. El eje sigue el peso de la guirnalda y las agujas
// varían de dirección con una semilla estable durante toda la escena.
function pine(b,x,y,angle,r,random) {
  const c=b.c;
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  b.line("#466028",3,"M0 0 L"+r+" 0");
  for(let i=0;i<12;i++) {
    const p = random()*.84, end = (p+.27)*r;
    const dy = r*(.15+.29*random())*(i%2?1:-1);
    b.line(["#1b492c","#38753b","#589746","#10543a"][i%4],r*.105,
      "M"+(r*p)+" 0 L"+end+" "+dy);
  }
  c.restore();
}

function starCharm(b,x,y,r) {
  let path="";
  for(let i=0;i<10;i++) {
    const a = TAU*i/10-Math.PI/2;
    const s = i%2?r*.45:r;
    path+=(i?" L":"M")+(x+Math.cos(a)*s)+" "+(y+Math.sin(a)*s);
  }
  b.shape(b.linear(x,y-r,x,y+r,"#fff5b2","#ffca4a","#ce7022"),path+"Z");
}

class Festoon {
  constructor(art,base,layout) {
    this.lights=[];
    this.hangers=[];
    const {w,portrait,garlands,cell}=layout;
    const r=Math.min(36, w*.045);
    const random=randomSource(1553);
    const low=Math.max(...garlands.map(g=>Math.max(g[1],g[3])+g[4]+r*2.8));
    art.layer(0,0,w,low,b=>{
      for(const [x0,y0,x1,y1,sag] of garlands) {
        const curve = p => y0+(y1-y0)*p+4*sag*p*(1-p);
        const span=x1-x0;
        for(let x=x0;x<x1;x+=r*.28) {
          const p=(x-x0)/span;
          const y=curve(p);
          pine(b,x,y,random()*1.75-.82,r*(.72+random()*.46),random);
          pine(b,x,y,Math.PI+random()*1.56-.78,r*(.8+random()*.39),random);
          if(random()<.44) b.oval("#d01e2e",x,y+(random()-.5)*r,r*.133);
        }
        const count=Math.floor(span/(r*.94));
        for(let i=0;i<=count;i++) {
          const p=(i+.22)/(count+.5);
          this.lights.push([x0+p*span,curve(p)+r*(random()-.23)*.7,i,random()*TAU]);
        }
        const ornaments=portrait?[.08,.24,.78,.94]:[.12,.32,.55,.76,.94];
        ornaments.forEach((p,i)=>{
          const x=x0+p*span, y=curve(p)+r*.3;
          if(i===1 || i===3) ribbon(b,x,y,r*.74);
          else this.hangers.push({x,y,phase:random()*TAU});
        });
      }
    },cell*.86,.19)(base);
    this.size=r;
    this.charms=[0,1,2].map(i=>art.layer(-22,-9,44,89,b=>{
      b.rect("#e4b55f",-1.5,0,3,43);
      if(i===1) starCharm(b,0,53,19);
      else bauble(b,0,54,14,i===2);
    },2.4,.3));
  }
  draw(ctx,t) {
    for(const [x,y,i,phase] of this.lights) {
      const tint=i%9===5?"#ff503d":i%9===2?"#66e7a9":i%3?"#ffce60":"#ffefb4";
      glimmer(ctx,x,y,this.size*.175,tint,.74+.24*Math.sin(phase+t*(1.3+phase*.16)));
    }
    this.hangers.forEach(({x,y,phase},i)=>{
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(this.size/37,this.size/37);
      ctx.rotate(.078*Math.sin(t*(.75+phase*.12)+phase));
      this.charms[i%3](ctx);
      ctx.restore();
    });
  }
}

function stocking(b,x,y,red) {
  const c=b.c;
  c.save();
  c.translate(x,y);
  b.shape(b.linear(-5,0,40,60,...(red?["#750a21","#f52d36","#851425"]:["#14391e","#38a55f","#114932"])),
    "M0 3 L33 0 L37 58 Q29 79 0 79 C-38 81 -40 54 -14 49 L2 48Z");
  b.rect("#fff1ce",-5,1,43,17);
  b.oval("#fff3d1",-19,64,11,13);
  starCharm(b,17,36,9);
  c.restore();
}

// Solo se instancia si el ancho libre a la derecha permite mostrar el hogar.
class Fireplace {
  constructor(art,base,box) {
    this.box=box;
    const random=randomSource(376);
    const {x,y,w,h}=box;
    this.scale=Math.min(w/420,h/371);
    this.cx=x+w*.5;
    this.cy=y+h;
    this.candles=[[-166,-366,53],[-135,-366,37],[154,-366,59],[179,-366,32]];
    this.embers=Array.from({length:30},()=>[random()*175-88,random(),random()*TAU]);
    this.flames=Array.from({length:190},()=>[random()*164-82,random(),random()*TAU,random()]);
    this.heat=["#ff4423","#ff7323","#ffb02f","#ffdc67","#ffefa0"];
    this.glyphs=this.heat.map((color,i)=>AsciiMatrix.fromText(["^","*","X","#","@"][i],{["^*X#@"[i]]:color}).render(8,12,2,900));
    base.save();
    base.translate(this.cx,this.cy);
    base.scale(this.scale,this.scale);
    art.layer(-228,-668,456,692,b=>{
      // Guirnalda circular sobre la repisa.
      for(let i=0;i<102;i++) {
        const a=i*TAU/102;
        const x=85*Math.cos(a), y=85*Math.sin(a)-533;
        pine(b,x,y,a+1.2+random()*1.7,40,random);
        if(i%8===0) bauble(b,x,y,8,i%16===0);
      }
      ribbon(b,0,-452,41);
      b.rect("#281815",-186,-343,372,331);
      for(let row=0;row<11;row++) {
        for(let j=-1;j<6;j++) {
          const left=-185+j*64+(row%2?32:0), x=Math.max(-186,left);
          const w=Math.min(185,left+59)-x;
          if(w<=0) continue;
          const y=-339+row*29;
          const red=["#a94633","#863524","#6e2a1f","#a55230"][Math.floor(4*random())];
          b.rect(b.linear(0,y,0,y+25,red,"#60291e","#431a18"),x,y,w,24);
          b.rect("#c76b44",x,y,w,2);
        }
      }
      const arch="M-122 -24 L-122 -151 Q-119 -263 0 -261 Q119 -263 122 -151 L122 -24Z";
      b.line("#341a15",34,arch);
      b.line("#bc7441",17,arch);
      b.shape(b.radial(0,-46,190,"#be3e15","#3e140b","#0e0707","#060405"),arch);
      b.rect(b.linear(0,-33,0,4,"#965532","#391a16","#1a0c0c"),-207,-33,414,38);
      b.rect(b.linear(0,-367,0,-331,"#d99449","#74371e","#2d1510"),-212,-367,424,39);
      for(let x=-201;x<203;x+=9) pine(b,x,-351+19*Math.cos(x*.033),random()*2,26,random);
      stocking(b,-116,-343,true);
      stocking(b,-11,-330,false);
      stocking(b,91,-346,true);
      for(const [x,y,h] of this.candles) candle(b,x,y,h);
      for(let i=0;i<5;i++) bauble(b,-68+i*32,-378,12,i%2);
      b.line("#552311",32,"M-80 -48 L80 -78 M-78 -81 L83 -44");
      b.line("#b75726",6,"M-76 -93 L82 -55 M-60 -48 L51 -71");
      b.oval("#d1854d",82,-47,14,15);
      b.oval("#864020",82,-47,9,10);
    },4,.23)(base);
    base.restore();
  }
  draw(ctx,t,quality) {
    const heat=.82+.075*Math.sin(t*3.7)+.057*Math.sin(t*5.3+1.8)+.04*Math.sin(t*8.8);
    ctx.save();
    ctx.translate(this.cx,this.cy);
    ctx.scale(this.scale,this.scale);
    for(const [x,y,h] of this.candles) candlelight(ctx,x,y,h,t);
    for(let i=0;i<14;i++) {
      const a=TAU*i/14;
      glimmer(ctx,90*Math.cos(a),-533+90*Math.sin(a),5,"#ffbf4a",.68+.27*Math.sin(t*2+i*3));
      glimmer(ctx,-184+i*28,-345+17*Math.cos(i*.85),4,"#ffb741",.83);
    }
    glow(ctx,0,-108,203,"#ff5d16",.42*heat);
    for(let i=0;i<this.flames.length;i++) {
      const [x,seed,phase,speed]=this.flames[i];
      const age=(seed+t*(.78+speed*.86))%1;
      const lift=(1-Math.abs(x)/171)*(110+43*Math.sin(t*3+x*.09)+21*Math.cos(phase));
      const px=x*(1-.18*age)+Math.sin(t*4+phase+age*5)*10*age;
      const py=-72-age*lift*heat;
      const k=Math.min(4,Math.floor((1-age)*4.35+speed*.5));
      ctx.globalAlpha=1-span(age,.74,1);
      ctx.drawImage(this.glyphs[k],px-5,py-7,10,16);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<this.embers.length;i++) {
      const [x,seed,phase]=this.embers[i];
      glimmer(ctx,x,-46-16*seed,5,"#ff5913",.61+.32*Math.sin(t*4+phase));
      if(i>10*quality) continue;
      const age=(t*(.39+.18*seed)+phase)%1;
      glimmer(ctx,x*.77+Math.sin(t*3+phase)*9,-77-155*age,3.4,"#ffb740",Math.sin(age*Math.PI));
    }
    ctx.restore();
    return heat;
  }
}

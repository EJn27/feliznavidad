"use strict";

// Una ventana con perspectiva en tres planos. La nieve se dibuja dentro de
// los cuatro vidrios antes de superponer los pliegues de las cortinas.
class WinterWindow {
  constructor(art,base,layout) {
    const {windowBox,portrait,narrow,cell}=layout;
    const {x,y,w,h}=windowBox;
    this.box=windowBox;
    this.portrait=portrait;
    const random=randomSource(4811);
    const frame=Math.min(w*.052,23), cross=h*.48;
    const shortSky = portrait && layout.earTop-y < w*.32;
    const mx=w*(shortSky ? .135 : portrait ? .276 : .336);
    const my=h*(portrait ? .16 : .218);
    const moon=Math.min(w*(shortSky ? .062 : .087),h*.094);
    this.moon={x:mx,y:my,r:moon};
    this.stars=[];
    this.windows=[];
    this.snow=Array.from({length:portrait?60:107},()=>[random()*w,random()*h,random()]);
    this.mask=new Path2D();
    for(const left of [frame,w/2+frame*.35]) {
      this.mask.rect(left,frame,w*.5-1.35*frame,cross-frame*1.32);
      this.mask.rect(left,cross+frame*.32,w*.5-1.35*frame,h-cross-1.44*frame);
    }
    const candleHeight=Math.min(76,w*.143);
    this.candles=[[w*.22,h-frame,candleHeight]];
    if(!narrow) this.candles.push([w*.29,h-frame,candleHeight*.59],[w*.8,h-frame,candleHeight*.86]);
    base.save();
    base.translate(x,y);
    art.layer(0,0,w,h,b=>{
      b.rect(b.linear(0,0,0,h,"#0d102b","#132858","#2e4b83","#865455"),0,0,w,h);
      for(let i=0;i<160;i++) {
        const sx=random()*w, sy=random()*h*.7;
        b.oval(i%12?"#829bc8":"#faf5d8",sx,sy,cell*(.25+.56*random()));
        if(i%6===0&&sy<h*.38) this.stars.push([sx,sy,random()*TAU]);
      }
      b.oval(b.radial(mx,my,moon*2.5,"#fff7c7","#9caef46b","#6a8bdd00"),mx,my,moon*2.5);
      b.oval(b.linear(mx,my-moon,mx,my+moon,"#fffef7","#fff1c8","#d2be9c"),mx,my,moon);
      b.oval("#ece5cd",mx-.41*moon,my-.12*moon,moon*.24,moon*.17);
      b.oval("#dfd6bd",mx+.31*moon,my+.39*moon,moon*.19,moon*.23);
      for(let row=0;row<3;row++) {
        for(let sx=0;sx<w;) {
          const bw=(.045+.093*random())*w;
          const roof=h*((portrait ? .342 : .465)+row*.109+.202*random());
          const color=["#34476d","#1a2941","#0b0f20"][row];
          b.rect(color,sx,roof,bw,h-roof);
          if(random()<.6) {
            b.rect(color,sx+bw*.21,roof-18,bw*.58,21);
            b.rect("#978a82",sx+bw*.51,roof-46,cell*.49,32);
            b.oval("#ff5c37",sx+bw*.51,roof-46,cell*.7);
          }
          b.rect("#8a9fbd",sx,roof,bw,4);
          const gap=cell*(2.6+row*.52);
          for(let lx=sx+gap*.46;lx<sx+bw-gap*.44;lx+=gap) {
            for(let ly=roof+gap;ly<h-frame;ly+=gap*1.34) {
              if(random()<.47) b.rect(["#ffb559","#ffe3a5","#91b5de"][Math.floor(random()*3)],lx,ly,cell*1.69,cell*2.13);
              else if(random()<.072) this.windows.push([lx,ly,random()*TAU]);
            }
          }
          sx+=bw+cell;
        }
      }
      b.shape("#aabff318","M0 "+h*.25+" L"+w*.18+" 0 L"+w*.34+" 0 L0 "+h*.46+"Z");
      b.shape("#c8e3ff14","M"+w*.63+" "+h*.63+" L"+w+" "+h*.12+" L"+w+" "+h*.26+"Z");
      const timber=["#381c16","#8d4724","#bd8050","#492012","#160c0a"];
      for(const [left,d] of [[0,frame],[w/2-frame*.35,frame*.7],[w-frame,frame]]) {
        b.rect(b.linear(left,0,left+d,0,...timber),left,0,d,h);
      }
      for(const [v,d] of [[0,frame],[cross-frame*.32,frame*.64],[h-frame,frame]]) {
        b.rect(b.linear(0,v,0,v+d,...timber),0,v,w,d);
        if(v>0) for(let lx=0;lx<w;lx+=cell*1.5) {
          b.oval("#c5d8ef",lx,v,cell*2,(1+Math.sin(lx*.071)*.42)*cell*.91);
        }
      }
    },cell*.88,.2)(base);
    art.layer(-frame,h-frame,w+2*frame,frame*3,b=>{
      b.rect(b.linear(0,h-frame,0,h+frame,"#f1bc80","#a4522d","#502213","#28100e"),-frame,h-frame,w+2*frame,frame*2);
      b.rect("#9d5a32",0,h+frame,w,5);
    },cell,.24)(base);
    base.restore();

    const cw=Math.min(w*(shortSky ? .09 : portrait ? .157 : .217),185);
    this.curtainWidth=cw;
    this.curtain=art.layer(-cw*.31,-18,cw*1.44,h+60,b=>{
      const edge="M"+cw+" -12 C"+cw*.89+" "+h*.26+" "+cw*.34+" "+h*.51+" "+cw*.22+" "+h*.62+
        " Q"+cw*.34+" "+h*.81+" "+cw*.61+" "+(h+13);
      const path=edge+" Q"+cw*.24+" "+(h+34)+" "+(-cw*.26)+" "+(h+20)+" L"+(-cw*.26)+" -12Z";
      b.shape(b.linear(-cw*.24,0,cw,0,"#430d1e","#af162d","#4c0d19","#9c172b","#450a16","#a81d2f","#5a111b"),path);
      b.clip(path,()=>{
        for(let i=0;i<8;i++) {
          const p=(i-1)/7;
          b.line(i%2?"#ef433b8f":"#230713b0",cw*.052,
            "M"+p*cw+" 0 Q"+p*cw*.82+" "+h*.39+" "+cw*p*.22+" "+h*.62+
            " Q"+cw*p*.31+" "+h*.87+" "+cw*p*.62+" "+(h+28));
        }
      });
      b.line("#e5a443",cell*1.05,edge);
      b.rect("#ffc15b",-cw*.26,h*.6,cw*.57,cell*2.5);
      b.line("#e2ac4d",cell,"M"+cw*.22+" "+h*.61+" Q"+cw*.5+" "+h*.59+" "+cw*.42+" "+h*.73);
      b.oval("#e5aa41",cw*.42,h*.73,cw*.06,cw*.131);
    },cell*.86,.22);
    this.wax=art.layer(0,h-frame-candleHeight-26,w,candleHeight+34,b=>{
      for(const [x,y,h] of this.candles) candle(b,x,y,h);
      for(let i=0;i<18;i++) pine(b,w*.38+i*w*.019,h-frame-6,random()*TAU,frame*1.2,random);
      bauble(b,w*.48,h-2*frame,frame*.87);
      bauble(b,w*.57,h-2*frame,frame*.7,true);
    },cell*.82,.27);
    this.lamps=[];
    const n=portrait?9:16;
    for(let i=0;i<n;i++) this.lamps.push([w*i/(n-1),frame+Math.sin(Math.PI*2*i/(n-1))**2*12]);
    if(!portrait) for(let i=0;i<7;i++) {
      this.lamps.push([frame,h*(.21+.1*i)],[w-frame,h*(.21+.1*i)]);
    }
  }

  draw(ctx,t,detail) {
    const {x,y,w,h}=this.box;
    const {x:mx,y:my,r}=this.moon;
    ctx.save();
    ctx.translate(x,y);
    ctx.save();
    ctx.clip(this.mask);
    glow(ctx,mx,my,r*2.5,"#fff1be",.24);
    for(const [x,y,k] of this.stars) glimmer(ctx,x,y,r*.073,"#d8edff",.56+.36*Math.sin(t*(.57+k*.21)+k));
    ctx.fillStyle="#ffd897";
    for(const [x,y,k] of this.windows) {
      ctx.globalAlpha=span(Math.sin(t*(.2+k*.046)+k*11),.48,.86);
      ctx.fillRect(x,y,4,6);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<this.snow.length*detail;i++) {
      const [x,y,k]=this.snow[i];
      const px=x+Math.sin(t*.66+k*18)*9, py=(y+t*(12+k*29))%h;
      if(k>.82) glimmer(ctx,px,py,3.3,"#e5f1ff",.71);
      else {
        ctx.fillStyle=k>.5?"#d8e9ff":"#91aacc";
        ctx.fillRect(px,py,2+k*2,2+k*2);
      }
    }
    ctx.restore();
    for(const side of [1,-1]) {
      ctx.save();
      if(side<0) ctx.translate(w,0);
      ctx.scale(side,1);
      ctx.rotate(.009*Math.sin(t*.69+side)*Math.sin(t*.36+1));
      this.curtain(ctx);
      ctx.restore();
    }
    this.lamps.forEach(([x,y],i)=>glimmer(ctx,x,y,this.portrait?3.9:5.2,"#ffd67b",.72+.24*Math.sin(t*1.7+i*1.4)));
    this.wax(ctx);
    for(const [x,y,h] of this.candles) candlelight(ctx,x,y,h,t);
    ctx.restore();
  }
}

// Papel, tapa, cinta y lazo se iluminan con el mismo foco cálido.
function gift(b,x,y,w,h,paper,ribbon) {
  const c = b.c;
  c.save();
  c.translate(x,y);
  c.scale(w/100,h/90);
  b.rect(b.linear(0,0,92,90,...paper),0,0,100,90);
  for(let i=0;i<5;i++) for(let j=0;j<4;j++) {
    const x=9+i*19, y=23+j*19;
    if((i+j)%2) starCharm(b,x,y,3.8);
    else b.oval("#fffdb577",x,y,2);
  }
  b.rect("#13071080",78,0,22,90);
  b.rect("#0f050680",0,13,100,5);
  b.rect(b.linear(0,0,103,15,...paper),-3,-3,106,17);
  b.rect(ribbon,34,-3,15,93);
  b.rect("#fff2aa66",36,0,3,88);
  b.line(ribbon,6,"M41 0 C-6 -21 33 -44 42 -1 C60 -48 93 -19 42 1 L63 28 M43 2 L24 23");
  b.line("#ffe590",2.5,"M42 0 Q19 -36 17 -17 M43 -1 Q73 -32 72 -12");
  c.restore();
}

function bauble(b,x,y,r,gold=false) {
  const colors = gold === "silver" ? ["#ffffff","#ceddee","#90a7c6","#57647c","#ffffff"] : gold ? ["#fffbc0","#ffcf58","#c97b1c","#673609","#ffcb46"]
    : ["#ffaca1","#f6282c","#ac0318","#520619","#f4321a"];
  b.oval(b.radial(x-r*.37,y-r*.39,r*1.55,...colors),x,y,r);
  b.rect("#ffca61",x-r*.28,y-r*1.14,r*.56,r*.28);
  b.oval("#fff7da",x-r*.37,y-r*.4,r*.18,r*.11,-.55);
}

// El tronco gana niveles en vertical. La amplitud de cada rama depende del
// espacio a su alrededor y todos los adornos conservan su diámetro circular.
class ChristmasTree {
  constructor(art,layout) {
    const {x,y,h,radius}=layout.tree;
    const r=radius, unit=Math.min(h/740,r/209);
    const rows=Math.round(h/(unit*46));
    const random=randomSource(2026);
    this.box=layout.tree;
    this.unit=unit;
    this.lights=[];
    this.balls=[];
    this.fir=art.layer(x-r-15,y,r*2+30,h+34,b=>{
      b.rect("#6d3d28",x-34*unit,y+h*.75,68*unit,h*.25);
      for(let row=rows;row>0;row--) {
        const u=row/rows;
        const reach=r*(.066+.858*u);
        const ty=y+h*(.064+u*.81);
        const branches=10+Math.round(24*u);
        for(let j=0;j<branches;j++) {
          const side=j%2?1:-1;
          const len=reach*(.36+.7*random())*side;
          const x0=x+(random()-.5)*28*unit;
          const y0=ty-random()*56*unit;
          const drop=(51+random()*46)*unit;
          b.line("#113820",unit*(18+row*.97),
            "M"+x0+" "+y0+" Q"+(x0+len*.55)+" "+(y0+drop*.26)+" "+(x0+len)+" "+(y0+drop));
          for(let k=0;k<28;k++) {
            const t=k/28;
            const px=x0+len*t, py=y0+drop*(.34*t+.66*t*t);
            const angle=Math.atan2(drop*(.34+1.32*t),len)+(random()-.5)*2.26;
            const needle=unit*(10+random()*29);
            const color=["#15422b","#236232","#397945","#265037","#61a34a"][Math.floor(random()*5)];
            // Cada rama tiene muchas agujas. Usar coordenadas numéricas
            // evita construir y analizar miles de cadenas de ruta.
            const c=b.c;
            c.strokeStyle=color;
            c.lineWidth=unit*(3+random()*4);
            c.beginPath();
            c.moveTo(px,py);
            c.lineTo(px+Math.cos(angle)*needle,py+Math.sin(angle)*needle);
            c.stroke();
          }
        }
      }
      const chains=layout.portrait?9:8;
      for(let i=0;i<chains;i++) {
        const p=(i+.45)/chains;
        const reach=r*(.13+p*.71);
        const base=y+h*(.083+.808*p);
        for(let j=-reach;j<=reach;j+=unit*7) {
          const v=base+unit*29*Math.cos(j*.013/unit+i*2.9)+j*.14;
          b.oval("#edb754",x+j,v,unit*3);
        }
        for(let j=0;j<6+2*i;j++) {
          const px=x+reach*(random()-.5)*1.85;
          this.lights.push([px,base+random()*h*.069,random()*TAU,unit*(4+random()*4)]);
        }
        for(let j=0;j<2+Math.floor(i*.74);j++) {
          const px=x+reach*((j+.38+random()*.3)/(2+Math.floor(i*.74))*1.86-.93);
          const py=base+h*(.01+random()*.066);
          const type=(i+2*j)%5;
          const size=unit*(14+random()*7+i*.72);
          b.line("#bc8538",unit*2.6,"M"+px+" "+(py-size-16*unit)+" L"+px+" "+(py-size));
          this.balls.push({x:px,y:py,size,phase:random()*TAU,type:type===3?2:type%2});
        }
      }
    },layout.cell*.88,.17);
    this.ornaments=[false,true,"silver"].map(c=>art.layer(-25,-29,50,54,b=>bauble(b,0,0,23,c),3,.36));
    this.star=art.layer(-72,-72,144,144,b=>{
      starCharm(b,0,0,69);
      b.shape("#ffed89","M0 -69 L0 0 L-18 -23 L-62 -20 L0 0 L-41 55 L-26 10 L0 0 L41 55 L26 10 L0 0 L62 -20 L18 -23Z");
      b.line("#fff3ac",3,"M-41 55 L-25 10 L-65 -21 L-17 -23 L0 -67");
    },3.7,.36);
  }

  draw(ctx,t,detail) {
    const {x,y}=this.box;
    const unit=this.unit;
    if(this.fir) this.fir(ctx);
    for(const ball of this.balls) {
      const {x,y,size,phase,type}=ball;
      const dx=size*.098*Math.sin(t*(1+phase*.15)+phase);
      ctx.save();
      ctx.translate(x+dx,y);
      ctx.scale(size/23,size/23);
      this.ornaments[type](ctx);
      ctx.restore();
    }
    for(const [px,py,phase,r] of this.lights) {
      const wave=Math.sin(t*(1.1+phase*.34)+phase*7);
      glimmer(ctx,px,py,r,phase>4.4?"#ffaf34":"#ffdf74",.68+.27*wave);
      if(wave>1-detail*.04) glow(ctx,px,py,46*unit,"#ffb02d",(wave-.96)*8);
    }
    ctx.save();
    ctx.translate(x,y);
    const k=unit*.91;
    ctx.scale(k,k);
    glow(ctx,0,0,143,"#ff9d19",.72+.13*Math.sin(t*2.91));
    this.star(ctx);
    glow(ctx,0,0,79,"#ffd65b",.5);
    glimmer(ctx,0,0,14,"#fff7b3",.9);
    ctx.restore();
  }
}

function floorAndRug(b,layout) {
  const {w,h,rug,feet,cell}=layout;
  const horizon=feet-147;
  const random=randomSource(829);
  b.rect(b.linear(0,horizon,0,h,"#100a0c","#512a20","#301813","#090608"),0,horizon,w,h-horizon);
  for(let i=0;i<w*1.6;i++) {
    const x=random()*w,y=horizon+random()*(h-horizon);
    b.rect(i%3?"#bc724428":"#ffc0744b",x,y,12+random()*94,cell*.57);
  }
  const plank=w/(layout.portrait?10:18);
  for(let x=0;x<=w;x+=plank) b.line("#16090a",cell*1.4,
    "M"+x+" "+horizon+" L"+(x*1.58-.29*w)+" "+h);
  for(let y=horizon;y<h;y+=(y-horizon)*.33+44) b.rect("#1e0f0c",0,y,w,cell);
  const {x,y,rx,ry}=rug;
  b.oval("#0b0607",x,y+10,rx+8,ry+3);
  b.oval("#b52735",x,y,rx,ry);
  b.oval("#f4ae48",x,y,rx*.972,ry*.949);
  b.oval("#b91e2d",x,y,rx*.954,ry*.904);
  b.oval("#ce8038",x,y,rx*.842,ry*.686);
  b.oval(b.linear(0,y-ry,0,y+ry,"#450915","#ad1632","#390a16"),x,y,rx*.819,ry*.65);
  for(let i=0;i<60;i++) {
    const a=TAU*i/60;
    const px=x+.896*rx*Math.cos(a), py=y+ry*.796*Math.sin(a);
    b.oval(i%2?"#ffde91":"#e7813f",px,py,cell*1.6,cell*.94);
  }
  b.oval("#080406c9",x,y-7,rx*.63,ry*.45);
}

function giftsLayer(art,layout) {
  const {w,h,feet,cell,portrait}=layout;
  const colors=[
    [["#ff514a","#b21728","#620e1e"],"#ffc655"],
    [["#20a263","#106841","#0d352a"],"#fe4353"],
    [["#ffe693","#bc762a","#764221"],"#db2036"],
    [["#51799a","#183665","#0d1b32"],"#f2ce85"]
  ];
  const random=randomSource(55);
  return art.layer(0,feet-278,w,h-feet+278,b=>{
    for(const [u,dy,fraction,type] of layout.gifts) {
      const width=Math.min(w*fraction,portrait?135:181);
      const height=width*(.66+.21*random());
      const x=u*w, y=feet+dy;
      b.oval("#10060cc2",x+width*.49,y,width*.63,12);
      gift(b,x,y-height,width,height,...colors[type]);
    }
  },cell*.86,.23);
}

function walls(b,{w,feet,center,portrait}) {
  const n=portrait?6:15;
  const spacing=w/n;
  b.rect(b.radial(center,feet*.65,feet,"#261315","#1a0c0d","#0d0607","#050304"),0,0,w,feet);
  for(let i=0;i<n;i++) {
    b.rect("#582719",spacing*i,0,3,feet);
    b.rect("#251510",spacing*i+9,0,2,feet);
    if(portrait) continue;
    for(let j=0;j<7;j++) {
      const x=spacing*(i+.5), y=28+j*104;
      b.oval("#502414",x,y,3.5,12);
      b.oval("#502414",x,y,11,3.5);
    }
  }
  b.rect(b.linear(0,feet-183,0,feet-144,"#814625","#492414","#2b1110"),0,feet-183,w,41);
}

class RoomBackground {
  constructor(art,layout,ratio) {
    this.layout=layout;
    const {w,h,cell,fireplace,portrait}=layout;
    const base=surface(w,h,ratio);
    // El papel de pared se muestrea más espaciado que las figuras cercanas.
    art.layer(0,0,w,layout.feet,b=>walls(b,layout),cell*1.85,.12)(base);
    art.layer(0,layout.feet-150,w,h-layout.feet+150,b=>floorAndRug(b,layout),cell,.18)(base);
    this.window=new WinterWindow(art,base,layout);
    this.hearth=fireplace ? new Fireplace(art,base,fireplace) : null;
    this.tree=new ChristmasTree(art,layout);
    // En horizontal no hay cristal detrás de las ramas. Se pueden incluir
    // en el fondo sin que la nieve cruce el árbol.
    if(!portrait) {
      this.tree.fir(base);
      this.tree.fir=null;
    }
    this.giftTop=layout.feet-278;
    const boxes=surface(w,h-this.giftTop,ratio);
    boxes.translate(0,-this.giftTop);
    giftsLayer(art,layout)(boxes);
    this.gifts=boxes.canvas;
    this.festoon=new Festoon(art,base,layout);
    this.background=base.canvas;
    const random=randomSource(142);
    this.dust=Array.from({length:portrait?28:67},()=>[random()*w,90+random()*765,random()*10]);
    this.ball=art.layer(-58,-64,116,126,b=>{
      bauble(b,0,0,51);
      b.line("#ffbe38",10,"M-50 -5 Q0 14 50 -5 M-48 16 Q0 33 48 16");
      b.line("#fff9ba",4,"M-50 -9 Q0 10 50 -9");
    },3.2,.4);
  }

  draw(ctx,t,detail=1) {
    const {w,h,tree,windowBox,feet}=this.layout;
    ctx.drawImage(this.background,0,0,w,h);
    this.window.draw(ctx,t,detail);
    this.festoon.draw(ctx,t);
    const heat=this.hearth?.draw(ctx,t,detail);
    this.tree.draw(ctx,t,detail);
    ctx.drawImage(this.gifts,0,this.giftTop,w,h-this.giftTop);
    // Atenuación radial y reflejos aditivos localizados, sin desenfocar la escena.
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    if(this.hearth) {
      const {cx,cy,scale}=this.hearth;
      glow(ctx,cx,cy-93*scale,265*scale,"#ff6020",heat*.22);
      glow(ctx,cx-201*scale,cy-104*scale,176*scale,"#ff6f27",heat*.132);
    }
    ctx.scale(1,.36);
    if(this.hearth) glow(ctx,this.hearth.cx,(feet+19)/.36,245,"#ff6b1b",heat*.26);
    glow(ctx,tree.x,(feet+30)/.36,tree.radius*.87,"#ff9c25",.105+.03*Math.sin(t*1.5));
    glow(ctx,windowBox.x+windowBox.w*.27,feet/.36,windowBox.w*.45,"#ff9945",.092+.021*Math.sin(t*2.31));
    ctx.restore();
  }

  motes(ctx,t,detail) {
    for(let i=0;i<this.dust.length*detail;i++) {
      const [x,y,k]=this.dust[i];
      const power=Math.sin(k*7+t*(k*.22+.5));
      if(power>.83) glimmer(ctx,x+Math.sin(t*.54+k)*9,y+9*Math.cos(k+t*.4),4,"#ffdfa2",(power-.83)*4);
    }
  }

  pendulum(ctx,t) {
    const sinceHit = Math.max(0,t-8.53);
    const angle = span(t,6.45,7.6)*(.055*Math.sin((t-6.72)*3.4)+.029*Math.sin(t*2.3))
      - .39*Math.sin(sinceHit*6.1)*Math.exp(-sinceHit*.81);
    withPivot(ctx,665,568,angle,()=>{
      ctx.fillStyle="#ffc575";
      ctx.font="10px "+mono;
      ctx.textAlign="center";
      for(let y=572;y<734;y+=8) ctx.fillText("|",665,y);
      ctx.translate(665,786);
      glow(ctx,0,0,89,"#ff9329",.32+.34*Math.exp(-sinceHit*2)*Number(t>8.53));
      this.ball(ctx);
      glimmer(ctx,-19,-25,6,"#ffedb5",.8);
    });
  }
}

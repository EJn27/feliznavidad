"use strict";

// Plantillas propias del perro tricolor. La base común en y=944 permite
// sentarlo sobre la misma alfombra sin alterar las proporciones de su cara.
const dogOutline = [
  "M408 932 Q362 957 294 933 Q188 939 213 821 Q216 772 247 746",
  "Q242 681 287 599 Q182 543 209 423 L233 372",
  "Q173 293 194 220 Q200 192 321 307 Q414 262 506 307",
  "Q618 184 639 216 Q660 282 603 374 Q672 503 555 597",
  "Q593 655 592 734 Q638 776 623 858 Q705 879 743 777",
  "Q775 696 813 758 Q839 842 745 900 Q672 937 550 926",
  "Q471 956 430 931 L422 831Z"
].join(" ");

function dogHead(b) {
  const face = "M418 283 C296 279 221 361 209 436 L197 464 L211 462 L194 498 L212 492 L206 517 L225 509 Q230 552 298 588 Q350 624 418 625 Q510 624 576 564 L616 519 L628 526 L622 500 L645 506 L632 468 L647 473 L627 431 Q602 292 418 283Z";
  b.shape(b.radial(398,429,249,"#ffce88","#eaa057","#c16d38","#773e27","#ffc886"),face);
  b.clip(face,()=>{
    b.mirror(418,()=>{
      // Las sienes negras bajan desde ambas orejas hacia el antifaz.
      b.shape(b.linear(213,340,315,418,"#17141d","#2c2224","#86462b"),
        "M202 279 L341 270 Q271 324 286 380 Q253 436 202 445Z");
      b.shape(b.radial(307,421,104,"#110f16","#3c2723","#63331b","#ad5f29"),
        "M198 380 L270 398 Q311 366 376 409 L382 445 Q339 502 279 476 L226 441Z");
      b.shape(b.linear(238,490,369,564,"#ae5627","#fbb565","#ffe1ac"),
        "M217 453 Q267 487 342 476 Q392 487 378 575 Q286 578 238 510 L248 527Z");
      b.shape("#f4b462","M270 375 Q294 337 351 365 L337 379 Q291 365 270 375");
      b.oval(b.radial(287,503,44,"#ff887697","#f8846400"),287,503,48,26);
    });
    b.shape(b.linear(410,284,418,500,"#7c4024","#ab5933","#d89058"),
      "M393 278 Q418 315 393 365 L362 402 L402 504 H440 L465 410 Q429 358 449 276Z");
    // La lista blanca es estrecha en la frente y se abre justo sobre la nariz.
    b.shape(b.linear(412,288,419,506,"#ceac8d","#ffeed7","#ffffff"),
      "M411 293 Q429 310 425 372 L438 443 Q446 481 483 501 L429 552 L344 511 Q399 473 407 418 L410 357 Q404 323 411 293Z");
  });
  fluffyFur(b,face,3250,93);
}

function dogEar(b) {
  const edge="M251 414 Q179 335 183 223 Q182 190 209 205 Q288 251 341 324 L314 379Z";
  b.shape(b.linear(186,263,304,332,"#ffbf6c","#975530","#291b21","#17161d","#ae5e31"),edge);
  b.shape(b.radial(233,295,94,"#693c36","#36202a","#100e1a"),
    "M258 387 Q203 322 198 221 Q265 254 317 327 L285 360Z");
  b.shape("#9f5537","M203 232 L233 258 L226 256 L255 289 Q216 264 229 315Z");
  b.shape("#291d23","M207 311 L225 322 L210 287 L254 334 L243 300 L279 330 L307 362 L258 393Z");
  b.line("#ee9856",4,"M190 249 Q182 181 226 218 L257 241");
}

function dogEyes(art) {
  const iris=art.layer(-60,-62,120,124,b=>{
    b.oval("#130e15",0,0,59,60);
    b.oval(b.linear(0,-54,0,54,"#1b0d10","#512311","#ac5017","#ffb748"),0,0,51,52);
    for(let i=0;i<40;i++) {
      const a=i*TAU/40;
      b.oval(i%2 ? "#f4ae543f" : "#441e1266",Math.cos(a)*45,Math.sin(a)*46,2,5,a);
    }
  },2.9,.52);
  const pupil=art.layer(-46,-48,92,96,b=>{
    b.oval("#080811",0,0,38,43);
    b.oval("#fffefa",-14,-20,13,14);
    b.oval("#fff1bb",6,-28,5);
    b.oval("#ffe6aa",21,19,6);
  },2.8,.72);
  const lid=art.layer(-62,-16,124,44,b=>{
    b.line("#170f17",13,"M-54 -5 Q1 25 54 -5");
    b.line("#bc703e",4,"M-45 6 Q0 28 46 6");
  },3,.62);
  const brow=art.layer(-49,-19,98,38,b=>{
    b.line("#6d351f",13,"M-37 8 Q-2 -18 34 0");
    b.line("#ffce82",7,"M-36 3 Q-7 -19 27 -4");
  },3.2,.45);
  return (c,open,dx,dy,lift)=>{
    for(const side of [-1,1]) {
      c.save();
      c.translate(418+side*98,433);
      withPivot(c,0,0,side*lift*.14,()=>{
        c.translate(0,-64-lift*11+side*dx*.39);
        c.scale(-side,1);
        brow(c);
      });
      if(open>.035){
        c.save();
        c.beginPath();
        c.moveTo(-61,0);
        c.quadraticCurveTo(0,27-165*open,61,0);
        c.quadraticCurveTo(0,27+104*open,-61,0);
        c.clip();
        iris(c);
        c.translate(dx,dy);
        pupil(c);
        c.restore();
      }
      if(open<.35) lid(c);
      if(open>.8) glow(c,dx-14,dy-20,22,"#fff8c2",.26);
      c.restore();
    }
  };
}

function dogBody(b) {
  const body="M304 551 Q234 658 240 744 Q211 838 277 895 Q405 938 568 893 Q629 756 531 555Z";
  b.shape(b.linear(245,659,585,667,"#171724","#68514a","#e8a765","#965833","#282231","#121222"),body);
  b.mirror(418,()=>{
    b.shape(b.linear(260,670,387,736,"#332525","#81462b","#ebb173","#ffebca"),
      "M329 581 Q247 636 276 797 L381 836 L419 653Z");
  });
  b.shape(b.radial(409,710,181,"#fffefa","#fff2d9","#d6bb9c","#634940"),
    "M301 587 Q416 630 540 581 L572 706 L550 691 L557 735 L529 714 Q522 816 419 894 L362 823 L295 706 L278 721 L289 666Z");
  fluffyFur(b,body,2550,81);
}

function dogHindLeg(b) {
  b.shape(b.radial(253,830,109,"#e39750","#b06432","#452e2a","#151520"),
    "M331 781 C266 680 199 748 207 846 Q211 929 304 918 L337 892Z");
  b.oval(b.linear(248,870,248,927,"#ab5b31","#d59b63","#fff2dd"),270,899,53,30);
  b.line("#865440",4,"M236 914 L241 905 M253 923 L255 910");
}

function dogForeleg(b) {
  b.shape(b.linear(280,782,402,782,"#613723","#ba642f","#f3af66","#e29a58","#85492e"),
    "M294 708 Q265 761 302 894 L393 909 Q387 761 367 732 Q316 707 294 708");
  b.shape(b.linear(286,866,400,866,"#b69273","#fffdf3","#eee0cf","#99816b"),
    "M289 836 L312 849 L339 837 L366 844 L383 828 L396 919 H300Z");
  b.oval(b.radial(338,903,65,"#ffffff","#fff0d7","#d2b59b","#896952"),350,911,61,33);
  b.line("#b79983",5,"M322 936 Q318 923 325 914 M355 942 Q351 925 358 916");
}

function dogTail(art) {
  const tail=art.layer(512,702,322,235,b=>{
    const p="M523 855 Q667 896 696 815 Q716 748 794 724 L784 741 L818 738 L802 759 L818 755 Q821 860 742 896 Q660 947 529 917Z";
    b.shape(b.linear(611,777,682,925,"#ffcd79","#df8440","#99502d","#562f25"),p);
    b.clip(p,()=>{
      b.shape(b.linear(771,732,817,809,"#fffdf0","#ffe6c2","#cba782"),
        "M715 722 H840 V856 L793 830 L799 842 L764 810 L774 838 L735 799 L744 827 L716 795Z");
      for(let i=0;i<46;i++) b.line(i%3 ? "#ffe5c944" : "#742b282a",3,
        "M"+(605+i*4)+" "+(910-i*2.6)+" l27 -23");
    });
  },3.9,.26);
  return (ctx,t,wag,paired,bark)=>{
    const angle=wag*((.24-.12*bark)*Math.sin(t*6.4)+.082*Math.sin(t*9.2)+.18*bark*Math.sin(t*14));
    withPivot(ctx,556,880,angle,()=>tail(ctx),paired ? .67 : 1,1);
  };
}

class DogAnimator {
  constructor(art) {
    this.head=art.layer(186,271,474,361,dogHead);
    this.ear=art.layer(175,191,176,232,dogEar);
    this.eyes=dogEyes(art);
    this.body=art.layer(212,542,426,382,dogBody);
    this.front=art.layer(267,701,151,248,dogForeleg);
    this.hind=art.layer(194,714,152,220,dogHindLeg);
    this.tail=dogTail(art);
    this.muzzle=art.layer(313,464,210,138,b=>{
      b.oval(b.radial(411,532,103,"#fffdfa","#fff8e7","#ddc9b0","#965536"),418,539,94,55);
      b.mirror(418,()=>{
        b.oval("#fff6e9",382,544,47,30);
        for(const [x,y] of [[358,536],[368,548],[377,533]]) b.oval("#836959",x,y,3.7);
      });
      b.line("#422831",7,"M418 532 L418 555 Q390 583 363 553 M418 555 Q449 584 474 552");
    },3.6,.31);
    this.nose=art.layer(365,481,106,70,b=>{
      b.shape(b.linear(412,488,412,541,"#474048","#151721","#040409"),
        "M372 510 C369 483 467 479 464 510 Q462 533 418 546 Q378 536 372 510");
      b.oval("#020309",391,517,12,7,.31);
      b.oval("#020309",445,517,12,7,-.31);
      b.oval("#b9c5d4",408,496,17,4,-.14);
    },2.7,.66);
    this.jaw=art.layer(358,550,120,76,b=>{
      b.oval("#dfb394",418,578,56,41);
      b.oval("#421623",418,576,51,36);
    },3.1,.5);
    this.tongue=art.layer(376,566,84,74,b=>{
      b.shape(b.linear(412,569,416,628,"#9d304d","#ff7290","#ffadb1"),
        "M382 581 Q401 564 418 575 Q436 565 454 581 Q456 632 418 632 Q383 632 382 581");
      b.line("#ba4056",4,"M418 576 V600");
    },3,.55);
    this.collar=art.layer(265,570,308,113,b=>{
      b.line("#640b1c",52,"M291 601 Q413 692 546 601");
      b.line("#e70e30",41,"M291 599 Q413 690 546 599");
      b.line("#ff7974",6,"M284 585 Q412 674 550 586");
      for(let i=-3;i<=3;i++) b.oval("#ffd578",418+34*i,644-3.3*i*i,6);
    },3.3,.44);
    this.bell=art.layer(377,630,82,92,b=>{
      b.line("#ffbe2b",8,"M418 632 V660");
      b.oval(b.radial(404,661,53,"#ffffd3","#ffc936","#c4680b","#7d310b"),418,678,34,35);
      b.line("#ffde68",5,"M383 674 Q416 689 453 674");
      b.oval("#361616",418,693,8);
      b.line("#461714",4,"M418 692 V714");
    },2.9,.45);
    this.lights=catGarland(art,"M263 696 Q426 814 574 695 M579 757 Q442 855 238 818 M238 819 Q277 915 594 856");
    const random=randomSource(221);
    this.blinks=[];
    for(let t=1.46;t<60;t+=2+3*random()) this.blinks.push(t);
  }

  draw(ctx,t,act={}) {
    const {paired=false,react=0,watch=0,close=0}=act;
    const idle=Math.max(0,t-14);
    const awake=span(t,5,6.3);
    const breath=.014*awake*Math.sin(t*2.83);
    const sniff=pulse(t,7.15,8.05,8.14,8.64);
    const bark=Math.max(react,pulse(t,8.63,8.84,9.25,9.58));
    const tilt=.144*pulse(t,6.52,7.02,7.3,8.07)-.153*pulse(t,9.32,10.03,10.5,11.21)
      +.105*Math.sin(idle*1.15)*Math.sin(idle*.64)-.15*react+.12*watch;
    const yawn=pulse(t,5.68,6.12,6.24,6.7);
    const cycle=idle%(this.blinks.at(-1)+3);
    const blink=this.blinks.reduce((p,at)=>Math.max(p,1-span(Math.abs(cycle-at),.03,.19)),0);
    const open=span(t,5.17,5.87)*(1-Math.max(blink,close,.83*yawn,.32*bark));
    const pant=pulse(idle%10.2,2.2,2.74,5.9,6.33);
    const tongue=Math.max(.91*react,pant,pulse(t,9.42,9.86,11.35,12.2));
    const jaw=Math.max(yawn,bark,tongue*.84);
    const side=paired ? -1 : 1;
    const look=pulse(t,6.55,7.17,8.39,8.9);
    this.tail(ctx,t,awake*(.51+.18*Math.sin(t*1.5)+.25*bark),paired,bark);
    for(const sign of [1,-1]) withPivot(ctx,418,0,0,()=>this.hind(ctx),sign);
    withPivot(ctx,418,876,0,()=>this.body(ctx),1+breath*.6,1+breath);
    for(const sign of [1,-1]) withPivot(ctx,418,0,0,()=>this.front(ctx),sign);
    withPivot(ctx,418,630,tilt*.18,()=>{
      this.collar(ctx);
      withPivot(ctx,418,643,-tilt+awake*.075*Math.sin(t*3.8)+.22*bark,()=>this.bell(ctx));
    });
    ctx.save();
    ctx.translate(side*sniff*(paired ? 50 : 69),18*sniff-13*bark-9*yawn-breath*231+Math.abs(tilt)*70);
    withPivot(ctx,418,585,side*tilt,()=>{
      for(const sign of [1,-1]){
        const up=span(t,sign===1 ? 4.9 : 5.22,sign===1 ? 5.26 : 5.62);
        const twitch=awake*(.04*Math.sin(t*3.4+sign)+.14*pulse((t+sign*1.7)%5,2.21,2.41,2.48,2.82));
        const turn=-.13*(1-up)+.12*bark+twitch;
        withPivot(ctx,418,0,0,()=>withPivot(ctx,281,356,turn,()=>this.ear(ctx)),sign);
      }
      this.head(ctx);
      this.eyes(ctx,open,side*11*Math.max(look,watch)+Math.sin(idle*1.22)*4,look*8+Math.sin(t*1.46)*3,look+.75*bark+watch);
      // El hocico avanza más que el cuello al devolver la esfera.
      ctx.translate(side*sniff*(paired ? 53 : 34),19*sniff);
      this.muzzle(ctx);
      if(jaw>.025) withPivot(ctx,418,555,0,()=>{
        this.jaw(ctx);
        if(tongue>.02) withPivot(ctx,418,572,0,()=>this.tongue(ctx),1,tongue*(1+.06*Math.sin(t*7)));
      },1,jaw);
      ctx.translate(0,2*awake*Math.sin(t*4.2)+3*sniff*Math.cos(t*15));
      this.nose(ctx);
    });
    ctx.restore();
    this.lights(ctx,t);
    glow(ctx,413,708,75,"#ffcc57",.14);
  }
}

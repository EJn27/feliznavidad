"use strict";

// Coordenadas comunes al trazo de presentación y a las piezas articuladas.
const faceOutline = "M418 272 C344 268 270 294 226 350 Q202 383 197 419 L179 450 L192 449 L171 475 L189 471 L175 500 L194 496 C208 552 306 595 376 600 Q416 615 461 601 C560 591 629 546 642 496 L661 501 L650 475 L667 479 L650 448 L660 448 L640 418 Q631 356 579 320 Q516 272 418 272Z";
const earOutline = "M217 380 C196 339 185 218 205 200 C220 187 308 239 336 295 L286 358Z";
const whiskers = [
  "M278 483 Q201 453 112 458", "M274 495 Q177 486 95 504", "M280 507 Q198 514 128 555"
];

function fluffyFur(b, path, count, seed) {
  const random = randomSource(seed);
  b.clip(path, () => {
    b.c.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const x = 165 + random() * 510, y = 265 + random() * 603;
      const dx = (x - 418) * .07 * (y > 600 ? .3 : 1);
      b.c.beginPath();
      b.c.moveTo(x, y);
      b.c.lineTo(x + dx, y + 6 + random() * 18);
      b.c.strokeStyle = random() < .55 ? "#fffff633" : "#4639421a";
      b.c.lineWidth = 1 + random() * 2;
      b.c.stroke();
    }
  });
}

function kittenFace(b) {
  const fur = b.radial(392, 430, 249, "#fffdeb", "#fffff7", "#eee7dd", "#c2b3aa", "#ffdb99");
  b.shape(fur, faceOutline);
  b.clip(faceOutline, () => {
    b.mirror(418, () => {
      b.shape(b.linear(202, 314, 365, 414, "#423c40", "#807b7c", "#b2a6a2", "#efded4"),
        "M164 478 Q219 462 254 420 Q257 389 297 366 L285 382 Q335 371 366 317 L400 263 L205 246Z");
      b.shape("#595259", "M156 361 Q235 348 273 383 Q220 364 172 413Z");
      b.shape("#60585b", "M167 415 Q204 391 240 417 L266 431 Q207 417 165 457Z");
      b.shape("#897a74", "M163 487 L241 464 Q207 496 173 507Z");
      b.shape(b.linear(360, 265, 380, 361, "#403b43", "#756b68", "#c1b8aa"),
        "M336 268 Q355 290 361 317 L377 349 Q378 296 359 262Z");
      b.shape("#61595c", "M280 293 Q310 299 331 336 L324 310 L298 278Z");
      b.oval(b.radial(270, 493, 60, "#ff857f", "#ffb0a197", "#ffb7a500"), 270, 494, 65, 34);
      b.oval(b.radial(319, 422, 85, "#70605c", "#b6a6a0", "#d5c7b400"), 319, 427, 88, 80);
    });
    b.shape(b.linear(408, 272, 430, 361, "#423942", "#69646a", "#948680"),
      "M395 252 Q418 271 441 257 Q435 293 423 326 L418 355 L408 318Z");
    b.shape("#fef9e9", "M380 444 Q412 407 418 349 Q422 400 464 453 L427 516 L383 475Z");
    b.mirror(418, () => {
      b.oval(b.radial(389, 492, 66, "#fffef4", "#fffaf1", "#d9c6b933"), 382, 511, 64, 44);
      for (const [x,y] of [[341,497],[365,490],[353,507]]) b.oval("#ab7868", x, y, 3.5);
    });
  });
  fluffyFur(b, faceOutline, 3150, 5611);
  b.shape("#807574", "M367 277 L353 257 L390 270 Q398 260 388 249 Q417 253 432 277Z");
  b.shape("#ac9e99", "M387 270 Q428 241 456 276 L425 270 L432 286Z");
  b.shape("#8c5554", "M397 480 Q418 474 439 480 Q439 491 418 503 Q395 490 397 480");
  b.shape(b.linear(0,476,0,501,"#ffcdba","#f48a82","#ac505f"),"M397 480 Q416 471 439 480 Q439 488 418 498 Q402 491 397 480");
  b.oval("#fff2d9", 412, 480, 6, 3);
}

function kittenEar(b) {
  b.shape(b.linear(193,201,306,348,"#ffdbad","#817779","#a29893","#ded5cc"),earOutline);
  b.shape(b.radial(237,256,89,"#ffb3ad","#dd777e","#753d47"),
    "M226 346 Q193 206 218 218 Q272 236 307 297 L272 329Z");
  b.shape("#944851","M220 311 Q197 214 228 225 Q219 226 220 311");
  b.shape("#ffdbbd","M217 335 L211 283 L231 307 L232 270 L263 326 L248 281 L284 307 L269 281 L316 304 L246 371Z");
  b.shape("#fdf0df","M215 332 L203 299 L235 321 L233 291 L259 332 L239 347Z");
}

function kittenBody(b) {
  const body = "M418 544 Q300 518 270 642 L251 672 L260 677 Q206 736 226 807 Q229 864 321 865 L513 867 Q637 855 605 731 L573 673 L580 666 Q554 562 418 544Z";
  b.shape(b.radial(413,706,212,"#fffcef","#e7dfd3","#a49189","#756975","#ffd886"),body);
  b.clip(body, () => {
    b.mirror(418, () => {
      b.oval(b.radial(289,733,97,"#ddd0bf","#958887","#6b6267"),264,779,74,101);
      b.shape("#61585a","M191 718 Q246 690 296 727 Q223 723 202 771Z");
      b.shape("#534d50","M202 772 Q255 730 283 768 Q235 761 194 811Z");
    });
    b.shape(b.linear(420,586,420,833,"#998789","#fff6e0","#e8d8ca"),
      "M285 588 L557 586 Q543 604 539 657 L554 643 Q527 723 476 751 L486 745 L422 802 L362 747 L367 764 L291 653 L310 662Z");
  });
  fluffyFur(b, body, 1500, 713);
}

function kittenPaw(b) {
  b.shape(b.linear(285,755,413,755,"#65565b","#d3c7c1","#fffdef","#fbeed8","#96857d"),
    "M304 675 Q275 742 295 829 L395 835 Q405 765 379 672 Q347 642 304 675Z");
  b.shape("#b8a9a4","M288 728 Q327 737 357 722 Q337 751 291 751Z");
  b.oval(b.radial(344,826,66,"#ffffef","#fff8e6","#c3aaa2","#756265"),345,843,63,42);
  b.line("#998380",5,"M323 878 Q314 862 323 849 M357 881 Q347 858 359 848");
}

function velvetBow(b) {
  b.mirror(418, () => {
    b.shape(b.linear(344,652,412,685,"#a80820","#ff3141","#c10421","#750e22"),
      "M402 607 Q371 658 338 689 L377 675 L385 709 Q402 692 419 635Z");
    b.shape(b.radial(354,596,68,"#ff9c73","#fa3b38","#c10b27","#771329"),
      "M419 605 Q380 564 323 572 C302 589 305 647 332 658 Q381 658 419 624Z");
    b.shape("#730e22","M400 611 Q360 582 324 596 Q367 596 392 615 Q343 610 340 638 Q357 624 400 624Z");
    b.line("#ff9570",5,"M318 593 Q321 557 391 593 M333 653 Q363 653 386 634");
  });
  b.oval(b.radial(410,600,36,"#ff9977","#ff2937","#930716"),418,612,29,31);
  b.line("#ffd7a4",4,"M403 594 Q411 586 426 588");
}

// Los ojos se recortan con dos curvas móviles. Iris y pupilas conservan
// su tamaño al parpadear y se desplazan juntos al cambiar la mirada.
function makeEyes(art) {
  const iris = art.layer(-62,-62,124,124,b => {
    b.oval("#211e20",0,0,60,59);
    b.oval(b.linear(0,-55,0,53,"#082222","#10604f","#47bb73","#b9f878"),0,0,53,52);
    const random = randomSource(48);
    for (let i = 0; i < 74; i++) {
      const a = i / 74 * TAU, x = Math.cos(a), y = Math.sin(a);
      b.line(random() < .5 ? "#053a374f" : "#e6ffb152",2,"M"+x*35+" "+y*35+" L"+x*50+" "+y*50);
    }
  }, 3, .46);
  const pupil = art.layer(-48,-48,96,96,b => {
    b.oval(b.linear(0,-42,0,42,"#181928","#050509","#06050c"),0,0,39,45);
    b.oval("#fffef7",-15,-21,13,14);
    b.oval("#e3fff8",4,-28,5,5);
    b.oval("#b4ffff",21,18,6,6);
  }, 2.8, .69);
  function lid(bend) {
    return art.layer(-66,-33,132,66,b => {
      b.shape("#171218","M-63 -7 Q0 "+(bend-9)+" 63 -7 Q0 "+(bend+23)+" -63 -7");
      b.line("#20191d",7,"M-56 -4 Q0 "+bend+" 56 -4");
      b.line("#784d49",3,"M-38 -6 Q0 "+(bend+23)+" 38 -6");
    }, 3, .63);
  }
  const lids = Array.from({length:18},(_,i)=>lid(29-i*4.8));
  return (ctx, open, dx, dy) => {
    for (const x of [315,521]) {
      ctx.save();
      ctx.translate(x,428);
      if (open > .035) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-62,0);
        ctx.quadraticCurveTo(0,29 - 169 * open,62,0);
        ctx.quadraticCurveTo(0,29 + 105 * open,-62,0);
        ctx.clip();
        iris(ctx);
        ctx.translate(dx,dy);
        pupil(ctx);
        ctx.restore();
      }
      if (open < .48) lids[Math.round(open*34)](ctx);
      if (open > .8) glow(ctx,dx-14,dy-21,22,"#fafbff",.29);
      ctx.restore();
    }
  };
}

function catGarland(art, path = "M247 656 C282 742 524 733 580 677 M593 729 C519 784 321 837 239 766 M238 774 Q191 878 389 869 Q539 875 683 857") {
  const points = samplePath(path,42);
  const cable = art.layer(25,646,680,256,b => {
    b.line("#282425",9,path);
    b.line("#8c7035",4,path);
  });
  const colors = ["#ffc238","#ff364c","#60ffae","#65c8ff","#ff7e30","#ff5d9b"];
  return (ctx,t) => {
    cable(ctx);
    points.forEach(([x,y],i) => {
      const phase = t * 1.9 + i * 1.37;
      const cycle = (t + i * .33)/4;
      const index = (i + Math.floor(cycle)) % colors.length;
      const blend = span(cycle%1,.83,1);
      const power = .8 + .19 * Math.sin(phase);
      glimmer(ctx,x,y+3,10,colors[index],power*(1-blend));
      glimmer(ctx,x,y+3,10,colors[(index+1)%colors.length],power*blend);
    });
  };
}

function makeTail(art) {
  const base = art.layer(493,753,290,150,b => {
    const path = "M540 808 Q635 868 731 834";
    b.line("#c5a992",80,path);
    b.line(b.linear(0,796,0,890,"#a49693","#6f6368","#3d3740"),75,path);
    b.line("#453d44",25,"M598 800 Q574 824 587 853 M660 813 Q633 842 647 882 M719 804 Q701 837 713 876");
  });
  const tip = art.layer(678,665,173,227,b => {
    const path = "M723 838 C803 818 810 724 767 725";
    b.line("#d6b9a7",74,path);
    b.line(b.linear(730,738,812,812,"#544d52","#b6a5a0","#655c65"),69,path);
    b.line("#493d44",22,"M733 801 Q758 810 768 840 M759 753 Q785 732 817 746");
    b.line("#ffeed7",49,"M777 733 L765 726");
  });
  return (ctx,t) => {
    const swing = Math.sin(t*2.32)*.075 + Math.sin(t*1.34)*.04 + .18*pulse(t,6.6,7.3,7.5,8.2);
    withPivot(ctx,552,814,swing*.29,() => {
      base(ctx);
      withPivot(ctx,724,835,swing + .04*Math.sin(t*3.2),()=>tip(ctx));
    });
  };
}

class CatAnimator {
  constructor(art) {
    this.head = art.layer(160,239,520,383,kittenFace,4.35,.24);
    this.ear = art.layer(180,185,175,210,kittenEar);
    this.body = art.layer(205,522,420,373,kittenBody);
    this.paw = art.layer(270,640,150,258,kittenPaw);
    this.tail = makeTail(art);
    this.eyes = makeEyes(art);
    this.bow = art.layer(294,550,248,170,velvetBow,3.8,.38);
    this.lights = catGarland(art);
    this.whiskers = art.layer(85,437,216,135,b => {
      whiskers.forEach(path => b.line("#f8e6d7",3.5,path));
    },2.8,.14);
    this.mouths = Array.from({length:18},(_,i) => art.layer(365,491,106,80,b => {
      if (i) {
        b.oval("#501c29",418,519+i*.86,10+i*.95,5+i*1.46);
        b.oval("#ff8e9c",418,521+i*1.65,6+i*.55,2+i*.46);
      }
      b.line("#502d34",5.6,"M418 496 L418 507 C410 523 392 519 386 509 M418 507 C426 523 444 519 450 509");
    },2.7,.65));
    const random = randomSource(281);
    this.blinks = [];
    for (let t = 2.6; t < 57; t += 2.3 + 2.4*random()) this.blinks.push(t);
  }

  draw(ctx, t, {paired=false, react=0, watch=0, close=0, voice}={}) {
    const awake = span(t,5,5.9);
    const idle = Math.max(0,t-14);
    const yawn = pulse(t,5.25,5.94,6.07,6.5) + pulse(idle%21.7,13.2,13.94,14,14.7);
    const mew = Math.max(react, voice ?? pulse(t,8.41,8.76,9.12,9.52));
    const tap = pulse(t,8,8.53,8.68,9.35);
    const period = this.blinks.at(-1) + 1.1;
    const blink = this.blinks.reduce((v,at)=>Math.max(v,1-span(Math.abs(idle%period-at),.028,.157)),0);
    const peek = .13*pulse(t,4.85,5.26,5.37,5.82) + span(t,6.42,6.99);
    const open = (1-close)*peek*(1-.97*blink)*(1-mew)*(1-.97*yawn)*(1-.87*pulse(t,12.7,12.91,13.04,13.28));
    const look = pulse(t,6.72,7.33,8.35,9.04);
    const tilt = -.14*react+.07*watch+.117*pulse(t,5.1,5.96,6,6.96) + .175*pulse(t,7,7.89,8.07,9.23)
      - .19*pulse(t,9.08,9.93,10.2,11.15) + .08*pulse(t,11.8,12.58,13,14)
      + .094*Math.sin(idle*.86)*Math.sin(idle*.46) + .03*Math.sin(idle*1.63);
    const breath = awake*(Math.sin((t-5)*2.17)*.014 + .009*Math.sin((t-5)*3.33));
    const gaze = Math.sin(idle*.91) + .56*Math.sin(idle*1.59);
    ctx.save();
    ctx.translate(0,59);
    // En pareja la cola descansa en el extremo exterior. La pata que
    // toca la esfera conserva su orientación.
    if (paired) withPivot(ctx,418,0,0,()=>this.tail(ctx,Math.max(5,t)),-.75,1);
    else this.tail(ctx,Math.max(5,t));
    withPivot(ctx,418,843,0,()=>this.body(ctx),1+breath*.35,1+breath);
    this.paw(ctx);
    withPivot(ctx,494,686,-.92*tap,()=>{
      withPivot(ctx,418,0,0,()=>this.paw(ctx),-1);
    });
    withPivot(ctx,418,595,paired ? Math.min(.124,tilt) : tilt,()=>{
      ctx.translate(0,-breath*213-yawn*14);
      for (const side of [-1,1]) {
        const twitch = .14*react + .12*pulse(t,5.1,5.55,5.6,6.14) + .18*pulse((idle+side*2.42+9)%9,4.7,4.86,4.88,5.25);
        withPivot(ctx,418,0,0,()=>{
          withPivot(ctx,271,327,twitch - .024*awake*Math.sin(t*2.65+side),()=>this.ear(ctx));
        },side);
      }
      this.head(ctx);
      this.eyes(ctx,open,10*Math.max(watch,look) + gaze*5.8,9*look - 4 + 2.8*Math.sin(idle*1.23));
      this.mouths[Math.round(17*Math.max(yawn,mew*.78))](ctx);
      for (const side of [-1,1]) {
        withPivot(ctx,418,0,0,()=>{
          withPivot(ctx,276,495,.04*Math.sin(t*2.3)*awake-.07*mew,()=>this.whiskers(ctx));
        },side);
      }
    },.91,1);
    withPivot(ctx,418,611,tilt*.34,()=>this.bow(ctx),.87,.87+breath);
    if (paired) withPivot(ctx,418,0,0,()=>this.lights(ctx,t),-1);
    else this.lights(ctx,t);
    ctx.restore();
  }
}

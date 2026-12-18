import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const height = x => .16*x - 2.3*Math.sin(x/16);
const angle = x => Math.atan(.16 - 2.3/16*Math.cos(x/16));

// Share one box template and batch colours by lighting model.
const unitBox=new T.BoxGeometry().toNonIndexed();
function assembly(build) {
  const batches = new Map();
  const tint=new T.Color();
  function part(color,x,y,z,w,h,d,rotation=0,radius=0) {
    const shape = radius ? new RoundedBoxGeometry(w,h,d,2,radius)
      : unitBox.clone().scale(w,h,d);
    shape.rotateZ(rotation).translate(x,y,z);
    const unlit=color.startsWith("!");
    tint.set(unlit?color.slice(1):color);
    const colors=new Float32Array(shape.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    shape.setAttribute("color",new T.BufferAttribute(colors,3));
    if (!batches.has(unlit)) batches.set(unlit,[]);
    batches.get(unlit).push(shape);
  }
  build(part);
  const group = new T.Group();
  for (const [unlit, pieces] of batches) {
    const material = unlit ? new T.MeshBasicMaterial({vertexColors:true})
      : new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.37});
    group.add(new T.Mesh(mergeGeometries(pieces),material));
    pieces.forEach(g=>g.dispose());
  }
  return group;
}

const silver="#ced1d6", dark="#25232a", glass="#141822", stripe="!#14589e";
function coach(front) {
  return assembly(box=>{
    box(silver,0,2.15,0,19.5,3.14,3.15,0,.32);
    box("#888990",0,.67,0,19,.28,3);
    box(dark,0,.39,0,11,.55,2.45);
    for(const side of [-1,1]){
      const z=side*1.59;
      box(glass,0,2.52,z,19.07,1.35,.04);
      box(stripe,0,3.46,z,18.95,.14,.04);
      box("#727680",0,1.09,z,19,.046,.04);
      for(const x of [-7.4,-2.6,2.2,7]){
        box("#59606a",x,2.02,z,1.76,2.57,.09);
        for(const dx of [-.421,.421]){
          box(silver,x+dx,2.02,z*1.02,.808,2.49,.06);
          box("!#39404a",x+dx,2.51,z*1.045,.63,1.16,.04,0,.02);
        }
        if(x<7) for(const dx of [1.7,3.1]){
          box("!#303844",x+dx,2.55,z*1.02,1.32,1.12,.04);
          box("!#fff4d6",x+dx,3,z*1.04,1.22,.105,.025);
          box("#292b34",x+dx,2.5,z*1.04,.055,1,.03);
        }
      }
      for(const y of [.87,.99,1.11,1.23]) box("#989da6",0,y,z,19,.032,.055);
      box("#f3f5fa",0,3.34,z,18.95,.075,.04);
      const axle=side*6.7;
      box(dark,axle,.4,0,3.6,.44,2.9);
      for(const dx of [-1.15,1.15]) box("#4b4950",axle+dx,.37,0,.76,.76,3,0,.37);
      box("#85868b",side*5.3,3.84,0,3.9,.34,2.25,0,.12);
      for(let i=-5;i<=5;i++) box(dark,side*5.3+i*.29,4.02,0,.13,.025,1.7);
    }
    if(!front){
      box(dark,-.7,4.32,0,1.96,.095,.11,.61);
      box(dark,-.53,5.27,0,2.24,.095,.11,-.41);
      box(silver,.51,5.72,0,.14,.11,2.4);
    }
    if(front){
      box(glass,9.14,2.49,0,1.24,1.4,3.23,.16,.12);
      box("!#ed9c42",10.09,3.09,0,.09,.18,1.65,.19);
      box(silver,9.65,2,0,1.23,2.86,3.12,.17,.38);
      box(glass,10.14,2.57,0,.19,1.55,2.91,.19,.09);
      box(stripe,10.31,1.7,0,.08,.16,2.77,.19);
      box(dark,10.25,1.14,0,.26,.69,2.83,0,.12);
      for(const z of [-1,1]) box("!#fff7dc",10.4,1.23,z,.05,.19,.55);
    }
  });

}

function viaduct(){
  return assembly(box=>{
    for(let x=-68;x<=152;x+=4){
      const a=angle(x), y=height(x);
      box("#655955",x,y-1.34,0,4.1,1.45,5.9,a);
      box("#92857d",x,y-.59,0,4.1,.34,6.4,a);
      for(const side of [-1,1]){
        box(silver,x,y-.14,side*.76,4.1,.28,.14,a);
        box("#a79080",x,y+.22,side*3,4.1,.067,.07,a);
        box("#897971",x,y-.1,side*3,.07,.7,.07);
      }
      if(x%24===0){
        box("#584e4d",x,y-37,0,2.7,70,3);
        box("#706360",x,y-2.42,0,6.6,.93,5.5);
        for(const s of [-1,1]) box("#645a57",x+s*1.63,y-3.26,0,3,1,4,s*.69);
      }
    }
  });
}

function delhi(){
  let seed=27;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  return assembly(box=>{
    // Low sandstone rooftops in front of a softer, distant business district.
    for(const far of [true,false]){
      for(let x=-60;x<176;){
        const width=far?5+random()*7:9+random()*10;
        const z=far?-88-random()*14:-52-random()*10;
        const top=height(x)-(far?5:13)-random()*(far?14:6);
        const wall=far?"#37343b":"#2b2325";
        box(wall,x,top-50,z,width,100,6);
        box(wall,x-width*.12,top+.55,z,width*.54,1.1,4);
        box("#49352e",x,top,z,width+.15,.16,6.2);
        for(let row=0;row<9;row++){
          const y=top-1.1-row*1.7;
          if(far) box("#232229",x,y,z+3,width-.42,.66,.06);
          for(let col=1;col<width-1;col+=1.5){
            if(random()<.16) box(random()<.35?"!#e2a364":"!#996342",
              x-width/2+col,y,z+3.06,.82,.48,.06);
          }
        }
        x+=width+.45;
      }
    }
  });

}

function overheadLines(spacing){
  // Trace the top of the pantograph shoe in the same inclined frame as the car.
  function contact(x){
    const a=angle(x);
    return [x+.51*Math.cos(a)-5.775*Math.sin(a),
      height(x)+.51*Math.sin(a)+5.775*Math.cos(a)];
  }
  return assembly(box=>{
    const steel="#756e6b", cable="!#a49181";
    function wire(color,[x,y],[u,v],size){
      box(color,(x+u)/2,(y+v)/2,0,Math.hypot(u-x,v-y)+.012,size,size,
        Math.atan2(v-y,u-x));
    }
    for(let start=-3.5*spacing;start<150;start+=spacing){
      const [x,y]=contact(start);
      // Place each cantilever in the gap between station roofs.
      const base=height(x)-.45;
      box(steel,x,(base+y+1.95)/2,-2.46,.16,y+1.95-base,.2);
      box("#4a4545",x,base+.38,-2.46,.42,.76,.46);
      box(steel,x,y+1.27,-1.05,.12,.11,3.1);
      box(steel,x,y+.34,-1.1,.075,.075,2.8);
      for(let i=0;i<4;i++)
        box("#b4a18d",x,y+.46+i*.12,-2.46,.3,.058,.32);
      let previous,upper;
      for(let i=0;i<=spacing;i++){
        const lower=contact(start+i), t=i/spacing;
        const top=[lower[0],lower[1]+1.27-2.72*t*(1-t)];
        if(i){
          wire(cable,previous,lower,.068);
          wire("!#817975",upper,top,.052);
        }
        if(i%4===0 && i<spacing) wire(steel,lower,top,.037);
        previous=lower;
        upper=top;
      }
    }
  });
}

const roofHeight=5.85, roofThickness=.44;
function stations(count,spacing){
  return assembly(box=>{
    for(let i=0;i<count;i++){
      const x=i*spacing, y=height(x), a=angle(x);
      const beam=(material,dy,z,w,h,d)=>box(material,x,y+dy,z,w*.37,h,d,a);
      beam("#796d67",.18,-5,44,1.1,6);
      beam("!#ffae54",.78,-2.1,44,.11,.22);
      beam("#444049",roofHeight,-5,46,roofThickness,8);
      beam("!#ed6e28",5.92,-.95,46,.2,.15);
      beam("!#fff0c3",5.58,-1.2,45,.09,.17);
      beam("#292428",3,-7.6,43,5,.3);
      for(let dx=-6;dx<=6;dx+=4){
        const base=y+dx*Math.tan(a);
        box(silver,x+dx,base+3.14,-4,.32,5,.35);
        box("!#ffe1ab",x+dx,base+5.48,-4,3.6,.14,.5);
        for(const side of [-1,1])
          box("#77665d",x+dx+side*.65,base+4.8,-4,2,.17,.3,side*.78);
      }
    }
  });
}

// One shared, unlit print across the visible side of each coach.
function agencyStrip(logo){
  const print=document.createElement("canvas");
  print.width=1920;
  print.height=120;
  const ctx=print.getContext("2d");
  ctx.fillStyle="#0A0118";
  ctx.fillRect(0,0,1920,120);
  ctx.fillStyle="#FF0AB6";
  ctx.fillRect(0,0,1920,5);
  for(const x of [0,866,1762]){
    for(let i=0;i<3;i++){
      const left=x+i*38;
      ctx.beginPath();
      ctx.moveTo(left,120);
      ctx.lineTo(left+55,5);
      ctx.lineTo(left+82,5);
      ctx.lineTo(left+27,120);
      ctx.fill();
    }
  }
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(logo,101,37,531,87,193,10,635,104);
  ctx.fillStyle="#fffaf0";
  ctx.font="bold 122px Arial, sans-serif";
  ctx.textAlign="center";
  ctx.fillText("erivize.com",1393,104,688);
  const map=new T.CanvasTexture(print);
  map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(18.72,1.17),
    new T.MeshBasicMaterial({map,toneMapped:false}));
}

export function createMetro(stage,onLoss,count,logo){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  const canvas=renderer.domElement;
  canvas.setAttribute("aria-hidden","true");
  canvas.addEventListener("webglcontextlost",onLoss);
  stage.append(canvas);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.5,340);
  const lead=coach(true), car=coach(false), cars=[lead,car,car.clone()];
  const joint=assembly(box=>{
    box("#77777c",0,0,0,1.15,3.02,3.02,0,.08);
    box(dark,0,0,0,.12,3.04,3.05);
  });
  const joints=[joint,joint.clone()];
  const front=new T.Vector3(),rear=new T.Vector3();
  function bodyCenter(out,x){
    const a=angle(x);
    return out.set(x-2.15*Math.sin(a),height(x)+2.15*Math.cos(a),0);
  }
  const badge=new T.Group();
  const red=new T.MeshBasicMaterial({color:0xd21f32});
  badge.add(new T.Mesh(new T.RingGeometry(.242,.31,48),red));
  for(const offset of [-.045,.045]){
    const bar=new T.Mesh(new T.PlaneGeometry(.56,.052),red);
    bar.position.y=offset;
    badge.add(bar);
  }
  const strip=logo && agencyStrip(logo);
  for(const coach of cars){
    if(strip){
      const panel=strip.clone();
      panel.position.set(-.08,1.27,1.7);
      coach.add(panel);
      continue;
    }
    for(const x of [-5,4.6]){
      const mark=badge.clone();
      mark.position.set(x,1.26,1.64);
      coach.add(mark);
    }
  }
  const key=new T.DirectionalLight(0xfff4ea,3.3);
  key.position.set(4,9,6);
  const rim=new T.DirectionalLight(0xff7631,4);
  rim.position.set(-4,3,-5);
  const headlight=new T.PointLight(0xffda99,32,12);
  headlight.position.set(11,1.3,0);
  lead.add(headlight);
  const platforms=new T.Group();
  scene.add(...cars,...joints,viaduct(),platforms,delhi(),key,rim,new T.HemisphereLight(0xfff7ed,0x976553,1.6));
  scene.fog=new T.Fog(0x130f11,108,223);
  // A soft strip light reflected along the stainless steel and dark glazing.
  const pixels=new Uint8Array(256*128*4);
  for(let row=0;row<128;row++){
    const light=35+160*Math.exp(-(((row-74)/8)**2))+72*Math.exp(-(((row-43)/4)**2));
    const rgba=[light*.94,light*.97,light,255];
    for(let col=0;col<256;col++) pixels.set(rgba,(row*256+col)*4);
  }
  const studio=new T.DataTexture(pixels,256,128);
  studio.mapping=T.EquirectangularReflectionMapping;
  studio.needsUpdate=true;
  scene.environment=studio;
  scene.environmentIntensity=.48;
  const anchors=Array.from({length:count},()=>[0,0,0]);
  const roof=new T.Vector3(), edge=new T.Vector3();
  const windowTarget=new T.Vector3();
  let width, heightPx, vertical, lastFocus, spacing, lastZoom, topInset;
  return {
    render(p,mobile=false,w=stage.clientWidth,h=stage.clientHeight,zoom=0,inset=0){
      if(!w || !h)return {index:0,anchors:[]};
      const stationGap=mobile ? 24 : 20;
      if(spacing!==stationGap){
        spacing=stationGap;
        platforms.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()});
        platforms.clear();
        platforms.add(stations(count,spacing),overheadLines(spacing));
        width=undefined;
      }
      if(width!==w || heightPx!==h || topInset!==inset){
        topInset=inset;
        width=w; heightPx=h; lastFocus=undefined;
        const span=mobile ? 42 : 48;
        vertical=Math.max(34,span*h/w);
        camera.fov=T.MathUtils.radToDeg(2*Math.atan(vertical/(2*96)));
        camera.aspect=span/vertical;
        // Keep fine lettering at screen resolution while bounding GPU work on large displays.
        renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?3:2,Math.sqrt(2400000/(w*(h+inset)))));
        renderer.setSize(w,h+inset,false);
      }
      // Leave room for the whole platform beyond the right edge on phones.
      const approach=mobile ? 1.8 : 1.5;
      const position=p*(count-1+approach)-approach;
      const leg=Math.floor(position);
      // Continuous velocity at station boundaries avoids the old stop/start jerk.
      const fraction=position-leg;
      // Short mobile scrolls need less acceleration between stops.
      const ease=mobile ? .32 : .72;
      const t=fraction-ease*Math.sin(2*Math.PI*fraction)/(2*Math.PI);
      let center=spacing*(leg+t);
      if(position<0){
        // Ease into motion and match the outgoing speed at the first stop.
        const u=1+position/approach;
        center=mobile
          ? spacing*approach*(u*u*(2+ease-(1+ease)*u)-1)
          : spacing*(position-ease*approach/Math.PI*Math.sin(Math.PI*position/approach));
      }
      const index=position < -.25 ? -1 : Math.round(position);
      let x=center;
      cars.forEach((car,i)=>{
        if(i){
          // Measure spacing along the incline at the height of the coach body.
          const previous=x;
          bodyCenter(front,previous);
          x-=19.58;
          for(let step=0;step<4;step++){
            x+=front.distanceTo(bodyCenter(rear,x))-19.58;
          }
          bodyCenter(rear,x);
          const connector=joints[i-1];
          connector.position.lerpVectors(front,rear,.5);
          connector.rotation.z=(angle(previous)+angle(x))/2;
        }
        car.position.set(x,height(x),0);
        car.rotation.z=angle(x);
      });
      const lower=-approach*spacing;
      const upper=spacing*(count-1)-(mobile ? 0 : 16.5);
      const roundClamp=(x)=>{
        if(x<=0)return 0;
        if(x>=8)return x-4;
        return x*x/16;
      };
      const focus=lower+roundClamp(center-lower+4)-roundClamp(center-upper+4);
      if(focus!==lastFocus || zoom!==lastZoom){
        lastFocus=focus;
        lastZoom=zoom;
        const y=height(focus)+vertical*.135;
        // Extend the frustum behind the heading, keeping the rails at the
        // same height. Move the optical centre to mid-screen during arrival.
        const aspect=camera.aspect;
        camera.setViewOffset(w,h,0,-inset*(1-.5*zoom),w,h+inset);
        camera.aspect=aspect;
        camera.updateProjectionMatrix();
        // Pick the pane already nearest the centre, so zooming doesn't sweep
        // sideways across the doors. Ease the camera onto the coach's normal.
        const coach=mobile ? lead : car;
        windowTarget.set(mobile ? -1.22 : 3.58,2.52,1.66).applyQuaternion(coach.quaternion).add(coach.position);
        const distance=95*Math.pow(.22,zoom);
        const pan=1-(1-zoom)*distance/95;
        const tx=T.MathUtils.lerp(focus,windowTarget.x,pan);
        const ty=T.MathUtils.lerp(y,windowTarget.y,pan);
        const tz=windowTarget.z*pan;
        camera.position.set(tx+12*(1-pan),ty+9*(1-pan),tz+distance);
        const roll=coach.rotation.z*zoom;
        camera.up.set(-Math.sin(roll),Math.cos(roll),0);
        camera.lookAt(tx,ty,tz);
        camera.updateMatrixWorld();
        for(let i=0;i<count;i++){
          // Project the roof's front lip so the posts follow its on-screen slope.
          const x=i*spacing, a=angle(x), c=Math.cos(a), s=Math.sin(a);
          roof.set(x-s*roofThickness/2,height(x)+roofHeight+c*roofThickness/2,-1);
          edge.set(roof.x+6*c,roof.y+6*s,roof.z).project(camera);
          roof.project(camera);
          anchors[i][0]=(1+roof.x)*50;
          anchors[i][1]=(1+roof.y)*50*(h+inset)/h;
          anchors[i][2]=Math.atan2((roof.y-edge.y)*(h+inset),(edge.x-roof.x)*w);
        }
      }
      renderer.render(scene,camera);
      return {index,anchors};
    },
    dispose(){
      canvas.removeEventListener("webglcontextlost",onLoss);
      canvas.remove();
      strip?.material.map.dispose();
      scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()});
      studio.dispose();
      renderer.dispose();
    }
  };
}

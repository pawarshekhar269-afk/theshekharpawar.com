import { useEffect, useRef } from "react";
import * as THREE from "three";

function makeBust(scene) {
  const group = (parent, x=0,y=0,z=0) => {
    const g = new THREE.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  };
  const body = group(scene);
  const head = group(body,0,.38,0);
  const sphere = new THREE.SphereGeometry(1,40,32);
  const material = (color,roughness=.6,metalness=0) =>
    new THREE.MeshStandardMaterial({color,roughness,metalness});
  const skin = material(0xc98560), hair = material(0x20191c,.42);
  const shadow = material(0x914832), black = material(0x121116,.25);
  const coat = material(0x222430), trim = material(0x353542);
  const gold = material(0xffbb72,.28,.6), white = material(0xfff9ef);
  const iris = material(0x673923,.22), shine = new THREE.MeshBasicMaterial({color:0xffffff});
  function mesh(parent, geo, mat, x=0,y=0,z=0) {
    const m = new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  function oval(parent,mat,x,y,z,w,h,d) {
    const m=mesh(parent,sphere,mat,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  function stroke(parent,mat,r,points,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
    return mesh(parent,new THREE.TubeGeometry(curve,40,r,10,closed),mat);
  }

  oval(body,coat,0,-1.65,0,1.37,1.12,.66);
  oval(body,black,0,-1.26,.26,.54,.83,.42);
  oval(body,skin,0,-.47,0,.32,.56,.34);
  oval(body,black,0,-.81,.04,.47,.27,.45);
  for(const s of [-1,1]) {
    oval(body,trim,s*.45,-1.32,.54,.16,.78,.095).rotation.z=-s*.43;
    oval(head,skin,s*.85,-.07,0,.19,.265,.15);
    oval(head,shadow,s*.91,-.07,.112,.077,.146,.047);
  }
  oval(body,gold,.66,-1.12,.565,.045,.045,.025);
  oval(head,hair,0,.26,-.15,.956,1.045,.83);
  oval(head,skin,0,0,0,.903,1.035,.84);
  oval(head,skin,0,-.23,.12,.825,.796,.735);
  // Swept fringe and tapered side locks.
  for(const s of [-1,1]) {
    oval(head,hair,s*.825,.4,.14,.127,.47,.28).rotation.z=s*.15;
  }
  for(let i=0;i<8;i++) {
    const lock=oval(head,hair,-.61+i*.16,.79+.18*Math.sin(i*.48),.48-i*.013,.255,.43,.3);
    lock.rotation.z=-.88+i*.08;
  }
  oval(head,hair,.68,.69,.39,.22,.4,.29).rotation.z=.73;
  const eyes=[];
  for(const s of [-1,1]) {
    const eye=group(head,s*.36,.035,.794);
    oval(eye,white,0,0,0,.201,.15,.092);
    const pupil=group(eye,0,0,.084);
    oval(pupil,iris,0,0,0,.102,.111,.035);
    oval(pupil,black,0,0,.025,.066,.076,.02);
    oval(pupil,shine,-.026,.04,.044,.025,.025,.01);
    eyes.push({eye,pupil});
    stroke(head,hair,.044,[[s*.15,.335,.81],[s*.36,.381,.78],[s*.58,.33,.666]]);
    const frame=[[.056,.154],[.16,.227],[.59,.231],[.694,.15],[.633,-.126],[.51,-.201],[.207,-.19],[.105,-.115]];
    stroke(head,black,.025,frame.map(([x,y])=>[s*x,y,.99-.12*x]),true);
    stroke(head,gold,.018,[[s*.68,.12,.91],[s*.86,.13,.6],[s*.93,.09,0]]);
    oval(head,gold,s*.657,.155,.937,.038,.018,.015);
  }
  stroke(head,gold,.021,[[-.07,.105,.98],[0,.124,1],[.07,.105,.98]]);
  oval(head,skin,0,-.126,.849,.116,.131,.132);
  stroke(head,shadow,.022,[[-.27,-.378,.759],[-.12,-.423,.808],[.09,-.431,.81],[.275,-.352,.77]]);
  for(const s of [-1,1]) {
    stroke(head,hair,.017,[[s*.025,-.31,.855],[s*.138,-.306,.836],[s*.237,-.337,.795]]);
    for(let j=0;j<18;j++) {
      const x=s*(.018+j*.032), y=-.865+.85*x*x+.026*(j%3);
      const z=.12+.735*Math.sqrt(1-(x/.825)**2-((y+.23)/.796)**2);
      oval(head,hair,x,y,z,.009,.016,.009);
    }
  }
  return {body,head,eyes};
}

export default function Avatar() {
  const canvas=useRef(null);
  useEffect(()=>{
    const el=canvas.current;
    const context=el.getContext("webgl2",{alpha:true,antialias:true});
    if(!context) return;
    const renderer=new THREE.WebGLRenderer({canvas:el,context,alpha:true,antialias:true});
    const scene=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,20);
    camera.position.z=6;
    scene.add(new THREE.HemisphereLight(0xfff4ea,0xb6a6b5,1.65));
    function light(color,intensity,x,y,z) {
      const l=new THREE.DirectionalLight(color,intensity);
      l.position.set(x,y,z);
      scene.add(l);
    }
    light(0xffeddc,2.1,-4,5,5);
    light(0xff762d,5,3,2,-3);
    light(0x93bfff,1.2,-4,1,-2);
    const {head,body,eyes}=makeBust(scene);
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const target=new THREE.Vector2(), gaze=new THREE.Vector2();
    const resize=new ResizeObserver(()=>{
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      const half=Math.max(2.04,1.4*h/w);
      Object.assign(camera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.setSize(w,h,false);
    });
    resize.observe(el);
    function aim(e) {
      const r=el.getBoundingClientRect();
      target.set((e.clientX-r.left-r.width*.5)/(r.width*.48),
        (r.top+r.height*.4-e.clientY)/(r.height*.48)).clampLength(0,1);
    }
    const reset=()=>target.set(0,0);
    let previous=0;
    function frame(ms) {
      const t=ms/1000;
      gaze.lerp(target,1-Math.exp(-12*(t-previous)));
      previous=t;
      const {x,y}=gaze;
      const still=motion.matches;
      head.rotation.set(still?0:-y*.16,still?0:x*.29,still?0:-x*.045);
      body.position.y=still?0:.019*Math.sin(t*1.8);
      const blink=still?1:Math.min(1,.05+Math.abs(t%4.3-3.9)*11);
      for(const {eye,pupil} of eyes) {
        eye.scale.y=blink;
        pupil.position.set(x*.081,y*.047,.084-.014*gaze.lengthSq());
      }
      renderer.render(scene,camera);
      el.dataset.ready="true";
    }
    const visibility=new IntersectionObserver(([entry])=>{
      renderer.setAnimationLoop(entry.isIntersecting?frame:null);
      if(entry.isIntersecting)window.addEventListener("pointermove",aim);
      else window.removeEventListener("pointermove",aim);
    });
    visibility.observe(el);
    document.addEventListener("pointerleave",reset);
    window.addEventListener("pointerdown",aim);
    return ()=>{
      renderer.setAnimationLoop(null);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove",aim);
      window.removeEventListener("pointerdown",aim);
      document.removeEventListener("pointerleave",reset);
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
      renderer.dispose();
      delete el.dataset.ready;
    };
  },[]);
  return <>
    <canvas ref={canvas} role="img" aria-label="Interactive 3D avatar of Shekhar Pawar"/>
    <span className="avatar-placeholder" aria-hidden="true">SP</span>
  </>;
}

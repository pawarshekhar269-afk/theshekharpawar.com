// Seconds, screen x/y, width relative to the stage, yaw, roll and depth.
// The two edge-on turns join the distant arcs to the near leftward pass.
const ribbon = [
  [0, .09, 1.19, .13, 68,-24,-4],
  [.35,.17,.91,.14,55,-23,-4],
  [.67,.29,.76,.13,31,-15,-4],
  [1.12,.49,.69,.13,0,-5,-4],
  [1.6,.71,.69,.14,-23,4,-4],
  [1.96,.86,.74,.19,-55,10,-2],
  [2.16,.91,.72,.23,-86,13,0],
  [2.33,.84,.65,.29,-57,14,2],
  [2.57,.62,.54,.365,-18,14,5],
  [2.88,.30,.39,.335,27,13,4],
  [3.14,.125,.34,.235,66,10,1],
  [3.29,.105,.35,.20,87,6,0],
  [3.54,.17,.36,.15,46,1,-3],
  [3.96,.34,.35,.135,12,-4,-4],
  [4.4,.54,.30,.13,-10,-10,-4],
  [4.88,.74,.18,.15,-36,-19,-4],
  [5.35,.92,-.19,.19,-64,-32,-4]
];

function sample(time){
  const i=ribbon.findIndex(row=>row[0]>=time);
  if(i<=0)return ribbon[i===0?0:ribbon.length-1].slice(1);
  const a=ribbon[Math.max(0,i-2)],b=ribbon[i-1],c=ribbon[i],d=ribbon[Math.min(i+1,ribbon.length-1)];
  const dt=c[0]-b[0],u=(time-b[0])/dt;
  return b.slice(1).map((v,k)=>{
    const j=k+1;
    const m=dt*(c[j]-a[j])/(c[0]-a[0]);
    const n=dt*(d[j]-b[j])/(d[0]-b[0]);
    return v+u*(m+u*(3*(c[j]-v)-2*m-n+u*(2*(v-c[j])+m+n)));
  });
}

export function workFrames(stage,cards){
  const w=stage.clientWidth,h=stage.clientHeight;
  const narrow=w<h*1.5;
  const path=Array.from({length:162},(_,i)=>sample(i*5.35/161));
  return cards.map((card,i)=>{
    const cw=card.offsetWidth,ch=card.offsetHeight;
    const cx=card.offsetLeft+cw/2,cy=card.offsetTop+ch/2;
    const delay=i*.30;
    const landing=5.6+i*.31;
    const duration=landing+1.12;
    function frame(time,x,y,size,yaw,roll,z,opacity=1){
      return {offset:time/duration,opacity,transform:
        `translate3d(${x-cx}px,${y-cy}px,${z}px) perspective(${cw*2.6}px) rotateZ(${roll}deg) rotateY(${yaw}deg) scale(${size/cw})`};
    }
    const frames=path.map(([x,y,width,yaw,roll,z],j)=>{
      const t=j/161;
      const near=Math.max(0,z/5);
      const size=width*w*(narrow?1.28+.38*near:1);
      return frame(delay+t*5.35,x*w,y*h,size,yaw,roll,z,Math.min(1,t*16,(1-t)*20));
    });
    if(delay)frames.unshift({...frames[0],offset:0});
    const direction=cy<h/2?-1:1;
    const entry=direction<0?-ch:h+ch;
    frames.push(frame(landing,cx,entry,cw*.88,22*direction,6*direction,0,0));
    for(let j=1;j<=36;j++){
      const t=j/36,remaining=(1-t)**3;
      frames.push(frame(landing+t*1.12,cx,cy+(entry-cy)*remaining,cw*(1-.12*remaining),
        22*direction*remaining,6*direction*remaining,0,Math.min(1,t*4)));
    }
    return {frames,duration:duration*1000};
  });
}

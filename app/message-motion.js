// Positions are relative to the stage width. The cards are 40% of that width.
export function pose(scene, i, count, active) {
  const n = Math.max(count, 1);
  const angle = i * 2 * Math.PI / n;
  const col = i % 3 - 1;
  const row = Math.floor(i / 3) - 1;
  const delta = (i - active + n) % n;
  const d = delta > n / 2 ? delta - n : delta;
  const distance = Math.abs(d);
  // x, y, rotation, scale, opacity, turn around the vertical axis
  switch (scene) {
    case 0: return [col*.36 + row*.14,row*.34 - col*.09,-14,.75,1,18];
    case 1: {
      const a = angle - active*2*Math.PI/n;
      return [.4*Math.sin(a),.075*Math.cos(a),0,.64+.22*Math.cos(a),.72+.28*Math.cos(a),-55*Math.sin(a)];
    }
    case 2: return [.35*Math.sin(angle),-.35*Math.cos(angle),i*360/n,.39,1,0];
    case 3: return [col*.32,row*.405,0,.76,i<9?1:0,0];
    case 4: return [0,d*.78,0,1.48,Number(distance<=1),0];
    case 5: return d===0 ? [0,0,0,1,1,0] : [.36*Math.sin(angle*3),.38*Math.cos(angle*3),0,.17+.22*(i%3)/2,.62,0];
    case 6: return [d*.034,-distance*.025,d*3,d===0?1.45:1.24,Number(distance<4),0];
    case 7: return [d*.166,-d*.10+.09*Math.cos(d),d*2,1-distance*.09,Number(distance<4),0];
    case 8: return [.36*Math.sin(angle),-.31*Math.cos(angle),Math.sin(angle)*16,.58+.18*Math.cos(angle),1,0];
    default: return [d*.048,Math.abs(d)*.018,d*6,1.06-distance*.045,Number(distance<5),0];
  }
}

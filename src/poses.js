import { rigFromSpec } from './fighter.js';
import standing from './poses/standing.js';
import guards from './poses/guards.js';
import halfguard from './poses/halfguard.js';
import top from './poses/top.js';
import subs from './poses/subs.js';
import headlock from './poses/headlock.js';
import legs from './poses/legs.js';
import more from './poses/more.js';

// Poses are authored in world space (metres, Y up) for both fighters at once,
// so grips and hooks line up. On the ground the bottom fighter lies along Z
// with the head toward -Z. Each fighter's spec is:
//   p            pelvis position
//   pu/pf        pelvis up (toward the chest) and forward (belly) directions
//   cu/cf        chest up / forward,  hu/hf head up / forward
//   lh/rh        hand (wrist) targets,  le/re elbow bend directions
//   lf/rf        ankle targets,         lk/rk knee bend directions
// Left/right are the fighter's own. Slots are `top` and `bottom`; for back
// control and submissions `top` is whoever sits in the pose's top slot.
//
// Poses marked `via: true` are in-between key poses that a technique passes
// through. Standing ones are authored with the attacker in the `top` slot
// (the +Z side); ground ones use the slots of the position they start from.
//
// The comment above each pose says what it should look like.
export const POSES = { ...standing, ...guards, ...halfguard, ...top, ...subs, ...headlock, ...legs, ...more };

export const POSITION_IDS = Object.keys(POSES).filter((id) => !POSES[id].via);
export const VIA_IDS = Object.keys(POSES).filter((id) => POSES[id].via);
export const POSE_IDS = Object.keys(POSES);

const cache = new Map();
export function rigFor(poseId, slot, sign = 1) {
  const key = `${poseId}|${slot}|${sign}`;
  let r = cache.get(key);
  if (!r) {
    r = rigFromSpec(POSES[poseId][slot], sign);
    cache.set(key, r);
  }
  return r;
}

export function clearPoseCache() {
  cache.clear();
}

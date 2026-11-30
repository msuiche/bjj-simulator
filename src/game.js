import { Rig, BELTS } from './fighter.js';
import { rigFor, POSES } from './poses.js';
import { TECHS, SUBS, GUARDS, DOMINANT, PASSED, BOTTOM_HELD, NO_SCORE, REST } from './techniques.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// A hold that is neither finished nor escaped in this long burns out the
// attacker's grip and the defender slips free.
export const SUB_LIMIT = 12;
const PLAYER = 0;
const OPP = 1;

// How dominant each position is for whoever holds it, and which submissions
// are attacked from the bottom slot of their pose.
const VALUE = {
  standing: 0, openGuard: 0.3, deLaRiva: 0.3, butterflyGuard: 0.3, closedGuard: 0.4, octopusGuard: 0.6, kneeShield: 0.6, kimuraGrip: 0.9, ashiGarami: 0.9,
  halfGuard: 1, turtle: 1.5, frontHeadlock: 1.7, sideControl: 2, kesaGatame: 2.1, northSouth: 2.2, kneeOnBelly: 2.5, mount: 3, crucifix: 3.5, backControl: 4,
  armbar: 5, americana: 5, kimura: 5, rnc: 5, triangle: 5, guillotine: 5,
  armTriangle: 5, bowAndArrow: 5, collarChoke: 5, ankleLock: 5, omoplata: 5, nsChoke: 5, kimuraGuard: 5,
  darce: 5, crucifixChoke: 5, heelHook: 5, armbarGuard: 5,
};
const BOTTOM_ATTACK = ['triangle', 'guillotine', 'omoplata', 'kimuraGuard', 'heelHook', 'armbarGuard', ...BOTTOM_HELD];

// How the opponent likes to fight: a multiplier on how much they value each kind of technique.
export const STYLES = {
  balanced: { name: 'Balanced', bias: {} },
  wrestler: { name: 'Wrestler', bias: { takedown: 1.9, pass: 1.6, advance: 1.4, sub: 0.6 } },
  guard: { name: 'Guard player', bias: { sweep: 1.9, neutral: 1.6, sub: 1.2, takedown: 0.5 } },
  hunter: { name: 'Submission hunter', bias: { sub: 2.2, advance: 1.1, pass: 0.8 } },
};

// Everything the HUD and the match tree need to say about a position.
export function posInfo(pos) {
  const label = POSES[pos.id].label;
  if (pos.id === 'standing') return { label, detail: 'Neutral', who: 'even', sub: false, adv: 0 };
  const sub = VALUE[pos.id] === 5;
  const holder = BOTTOM_ATTACK.includes(pos.id) ? 1 - pos.topId : pos.topId;
  const you = holder === PLAYER;
  let detail;
  if (sub) detail = you ? 'You are attacking' : 'You are caught';
  else if (BOTTOM_HELD.includes(pos.id)) detail = you ? 'You are attacking from guard' : 'Opponent is attacking from guard';
  else if (pos.id === 'backControl') detail = you ? 'You have the back' : 'Opponent has your back';
  else if (GUARDS.includes(pos.id)) detail = you ? 'You are on top' : 'You are playing guard';
  else detail = you ? 'You are on top' : 'You are underneath';
  return { label, detail, who: you ? 'you' : 'opp', sub, adv: you ? VALUE[pos.id] : -VALUE[pos.id] };
}

export class Game {
  constructor(fighters) {
    this.f = fighters;
    this.phase = 'menu';
    this.mode = 'spar';
    this.events = [];
    this.eventSeq = 0;
    this.flash = null;
    this.flashSeq = 0;
    this.rng = Math.random;
    this.fx = [];
    this.demoTurn = 0;
    this.action = null;
    this.seq = null;
    this.history = [];
    this.entry = null;
    this.note = null;
    this.paused = false;
    this.side = [this.newSide('You', 'blue'), this.newSide('Opponent', 'white')];
    this.pos = { id: 'standing', topId: PLAYER, sign: 1 };
    this.snapPose();
  }

  newSide(name, belt) {
    return { name, belt, skill: BELTS[belt].skill, stamina: 100, points: 0, adv: 0, braced: false, flags: {} };
  }

  start({ mode = 'spar', belt = 'white', duration = 300, style = 'balanced', turns = 30 } = {}) {
    this.mode = mode;
    this.turn = PLAYER;
    this.turnNo = 1;
    this.turnsTotal = turns;
    this.acting = null;
    this.style = STYLES[style] ? style : 'balanced';
    this.duration = duration;
    this.time = duration;
    this.side = [this.newSide('You', 'blue'), this.newSide(`${BELTS[belt].name} belt`, belt)];
    this.side[PLAYER].skill = 0.5;
    this.f[PLAYER].setBelt('blue');
    this.f[OPP].setBelt(belt);
    this.pos = { id: 'standing', topId: PLAYER, sign: 1 };
    this.events = [];
    this.flash = null;
    this.w = null;
    this.sub = null;
    this.seq = null;
    this.action = null;
    this.history = [];
    this.entry = null;
    this.note = null;
    this.paused = false;
    this.after = null;
    this.counter = null;
    this.result = null;
    this.idleT = 0;
    this.aiT = 4;
    this.queued = null;
    for (const f of this.f) {
      f.tapping = false;
      f.struggle = 0;
    }
    this.snapPose();
    this.phase = 'idle';
    this.landFx = null;
    this.fx.length = 0;
    this.log(mode === 'drill' ? 'Drill mode: every technique lands. Explore the positions.' : mode === 'turns' ? 'Turn by turn. Take your time: you move first.' : 'Combate!', 'sys');
  }

  // Attract mode behind the menu: the two fighters flow-roll on their own.
  startDemo() {
    this.start({ mode: 'demo', belt: this.side[1].belt, duration: 0 });
  }

  emit(type, data = {}) {
    if (this.fx.length < 32) this.fx.push({ type, ...data });
  }

  // ----- pose plumbing -----

  snapPose() {
    for (let i = 0; i < 2; i++) {
      this.f[i].snapTo(rigFor(this.pos.id, i === this.pos.topId ? 'top' : 'bottom', this.pos.sign));
    }
  }

  applyPose(poseId, topId, sign, dur, liftId = -1, lift = 0) {
    for (let i = 0; i < 2; i++) {
      this.f[i].setTarget(rigFor(poseId, i === topId ? 'top' : 'bottom', sign), dur, i === liftId ? lift : 0);
    }
  }

  // Choose the pose orientation that needs the least travel and turning.
  pickSign(poseId, topId) {
    let best = this.pos.sign;
    let bestCost = Infinity;
    for (const sign of [this.pos.sign, -this.pos.sign]) {
      let cost = sign === this.pos.sign ? 0 : 0.03;
      for (let i = 0; i < 2; i++) {
        const r = rigFor(poseId, i === topId ? 'top' : 'bottom', sign);
        cost += this.f[i].cur.p.distanceTo(r.p) + 0.35 * this.f[i].cur.pq.angleTo(r.pq);
      }
      if (cost < bestCost) {
        bestCost = cost;
        best = sign;
      }
    }
    return best;
  }

  // ----- queries -----

  roleOf(fid) {
    if (this.pos.id === 'standing') return 'any';
    return fid === this.pos.topId ? 'top' : 'bottom';
  }

  available(fid) {
    const role = this.roleOf(fid);
    return TECHS.filter((t) => t.from === this.pos.id && (t.role === 'any' || t.role === role));
  }

  pointsFor(fid, tech) {
    const out = [];
    if (tech.kind === 'sub' || tech.ends !== 'top') return out;
    const from = this.pos.id;
    const role = this.roleOf(fid);
    const to = tech.to;
    const fl = this.side[fid].flags;
    if (from === 'standing' && !NO_SCORE.includes(to)) out.push(['Takedown', 2]);
    if (role === 'bottom' && GUARDS.includes(from) && !NO_SCORE.includes(to)) out.push(['Sweep', 2]);
    if (role === 'top' && GUARDS.includes(from) && PASSED.includes(to)) out.push(['Guard pass', 3]);
    if (to === 'mount' && !fl.mount) out.push(['Mount', 4]);
    if (to === 'backControl' && !fl.back) out.push(['Back control', 4]);
    if (to === 'kneeOnBelly' && !fl.kob) out.push(['Knee on belly', 2]);
    return out;
  }

  // Real matches (timed or turn by turn) have odds, stamina and a score; drills and demos do not.
  get live() {
    return this.mode === 'spar' || this.mode === 'turns';
  }

  chance(fid, tech) {
    if (!this.live) return 1;
    const A = this.side[fid];
    const D = this.side[1 - fid];
    let p = tech.base + (0.22 * (A.stamina - D.stamina)) / 100 + 0.3 * (A.skill - D.skill);
    if (D.braced) p -= 0.15;
    if (this.counter && this.counter.fid === fid) p += 0.1;
    return clamp(p, 0.04, 0.95);
  }

  canAct(fid) {
    if (this.phase !== 'idle') return false;
    if (this.mode === 'turns') return this.turn === fid && this.idleT > 0.05;
    return fid !== PLAYER || this.idleT > 0.05;
  }

  positionText() {
    return posInfo(this.pos);
  }

  // ----- match history -----

  // Add a step to the history. Used to draw the decision tree and to replay
  // the match afterwards.
  record(e) {
    if (!this.live && this.mode !== 'drill') return null;
    const entry = {
      n: this.history.length + 1,
      clock: this.mode === 'spar' ? this.time : null,
      turn: this.mode === 'turns' ? this.turnNo : null,
      from: { ...this.pos },
      to: null,
      adv: posInfo(this.pos).adv,
      score: [this.side[0].points, this.side[1].points],
      ...e,
    };
    this.history.push(entry);
    return entry;
  }

  optionsFor(fid) {
    const spar = this.live;
    return this.available(fid).map((t) => ({
      id: t.id,
      name: t.name,
      kind: t.kind,
      chance: spar ? this.chance(fid, t) : null,
      pts: this.pointsFor(fid, t).reduce((n, [, v]) => n + v, 0),
    }));
  }

  // ----- log / flash -----

  log(text, cls = '') {
    if (this.mode === 'demo' || this.mode === 'review') return;
    this.events.push({ id: ++this.eventSeq, text, cls });
    if (this.events.length > 40) this.events.shift();
  }

  setFlash(text, cls = '') {
    if (this.mode === 'demo' || this.mode === 'review') return;
    this.flash = { id: ++this.flashSeq, text, cls };
  }

  // ----- actions -----

  attempt(fid, techId) {
    if (!this.canAct(fid)) return false;
    if (techId === 'rest') return this.rest(fid);
    const tech = this.available(fid).find((t) => t.id === techId);
    if (!tech) return false;
    const S = this.side[fid];
    if (this.live && S.stamina < tech.cost) return false;
    const p = this.chance(fid, tech);
    this.entry = this.record({
      type: 'tech', fid, techId: tech.id, name: tech.name, kind: tech.kind, pending: true,
      chance: this.live ? p : null, options: this.optionsFor(fid),
    });
    if (this.live) S.stamina -= tech.cost;
    this.acting = fid;
    const newTop = tech.ends === 'top' ? fid : 1 - fid;
    // most techniques end facing whichever way needs least turning; a few are authored to keep facing
    const sign = tech.keepFacing ? this.pos.sign : this.pickSign(tech.to, newTop);
    const aiAttack = fid === OPP && this.mode === 'spar';
    const dur = aiAttack ? 1.05 - 0.3 * S.skill : 0.5;
    const keys = this.buildKeys(fid, tech, newTop, sign);
    // Set-up: lean into the first key pose without committing to it
    const lean = keys.length > 1 ? 0.42 : 0.28;
    for (let i = 0; i < 2; i++) this.f[i].setTarget(Rig.lerp(this.f[i].cur, keys[0].rigs[i], lean, new Rig()), dur);
    // turn by turn: the opponent's attack waits for you to decide whether to defend it
    const react = this.mode === 'turns' && fid === OPP;
    this.w = { fid, tech, newTop, sign, t: 0, dur: react ? 0.9 : dur, defended: false, p, keys, react };
    this.action = { fid, name: tech.name, kind: tech.kind, steps: tech.say, step: 0, state: 'go' };
    this.phase = 'windup';
    this.emit('attempt', { fid });
    this.log(`${fid === PLAYER ? 'You go' : 'Opponent goes'} for ${tech.name}.`, fid === PLAYER ? 'you' : 'opp');
    return true;
  }

  // The key poses a technique passes through, ending on its destination.
  buildKeys(fid, tech, newTop, sign) {
    const keys = [];
    const from = this.pos;
    tech.via.forEach((v, k) => {
      let topId = from.topId;
      let s = from.sign;
      if (v.frame === 'to') {
        topId = newTop;
        s = sign;
      } else if (from.id === 'standing') {
        // standing key poses are authored with the attacker in the top slot
        topId = fid;
        s = fid === from.topId ? from.sign : -from.sign;
      }
      keys.push({
        rigs: [0, 1].map((i) => rigFor(v.id, i === topId ? 'top' : 'bottom', s)),
        dur: v.dur || 0.55,
        say: v.say !== undefined ? v.say : tech.via.length > 1 && k === 0 ? 0 : 1,
      });
    });
    keys.push({ rigs: [0, 1].map((i) => rigFor(tech.to, i === newTop ? 'top' : 'bottom', sign)), dur: 0.8, say: 2 });
    return keys;
  }

  // Start the next key pose of the running technique.
  playKey() {
    const q = this.seq;
    const key = q.keys[q.i];
    const last = q.i === q.keys.length - 1;
    // one key: the usual ease. Several: flow in, through and out.
    const flow = q.keys.length === 1 ? null : q.i === 0 ? 'in' : last ? 'out' : 'mid';
    for (let i = 0; i < 2; i++) this.f[i].setTarget(key.rigs[i], last ? q.finish : key.dur, last && i === q.liftId ? q.lift : 0, flow);
    if (this.action) this.action.step = q.keys.length === 1 ? 1 : key.say;
  }

  rest(fid) {
    this.action = { fid, name: 'Breathe and Base', kind: 'rest', steps: ['Recovering stamina'], step: 0, state: 'go' };
    this.entry = null;
    this.record({ type: 'rest', fid, name: 'Breathe and Base', kind: 'rest', success: true, options: this.optionsFor(fid) });
    this.w = { fid, t: 0, dur: 0.9 };
    this.acting = fid;
    this.phase = 'rest';
    this.log(`${fid === PLAYER ? 'You settle' : 'Opponent settles'} and recover.`, fid === PLAYER ? 'you' : 'opp');
    return true;
  }

  // Space bar / tap: defend an incoming attack, or fight in a submission.
  // Turn by turn: answer the opponent's attack, defending it or not.
  react(defend) {
    if (this.phase !== 'windup' || !this.w.react) return false;
    this.w.react = false;
    if (defend) {
      this.w.defended = true;
      this.side[PLAYER].stamina = Math.max(0, this.side[PLAYER].stamina - 3);
    }
    this.emit('press');
    return true;
  }

  // Turn by turn: one round of a submission fight. Both fighters pick how hard to go.
  subChoose(effort) {
    const s = this.sub;
    if (this.phase !== 'sub' || this.mode !== 'turns' || !s) return false;
    const EFFORT = { explode: [26, 10], steady: [15, 4] };
    const P = this.side[PLAYER];
    const O = this.side[OPP];
    const mine = EFFORT[effort] ? effort : 'steady';
    const theirs = O.stamina > 30 && this.rng() < 0.4 + 0.3 * O.skill ? 'explode' : 'steady';
    const power = (S, e) => EFFORT[e][0] * (0.55 + (0.45 * S.stamina) / 100) * (0.8 + 0.4 * S.skill);
    const mineP = power(P, mine);
    const theirP = power(O, theirs);
    P.stamina = Math.max(0, P.stamina - EFFORT[mine][1]);
    O.stamina = Math.max(0, O.stamina - EFFORT[theirs][1]);
    // the fighter holding the lock has a small edge every round
    const swing = (s.fid === PLAYER ? mineP - theirP : theirP - mineP) + 6 + (this.rng() - 0.5) * 10;
    s.meter = clamp(s.meter + swing, -1, 101);
    s.last = { mine, theirs, swing };
    s.round++;
    s.pulse = 1;
    this.emit('press');
    if (s.meter >= 100) this.tap();
    else if (s.meter <= 0) this.escapeSub();
    else if (s.round > s.rounds) {
      s.t = SUB_LIMIT;
      this.escapeSub();
    }
    return true;
  }

  press() {
    if (this.phase === 'windup' && this.w.react) return this.react(true);
    if (this.phase === 'windup' && this.w.fid === OPP && !this.w.defended && this.mode === 'spar') {
      this.w.defended = true;
      this.emit('press');
      this.side[PLAYER].stamina = Math.max(0, this.side[PLAYER].stamina - 3);
      return true;
    }
    if (this.phase === 'sub' && this.mode === 'spar') {
      const S = this.side[PLAYER];
      const power = 0.6 + 0.4 * (S.stamina / 100);
      if (this.sub.fid === PLAYER) this.sub.meter += 3.6 * power;
      else this.sub.meter -= 3.4 * power;
      S.stamina = Math.max(0, S.stamina - 0.6);
      this.sub.pulse = 1;
      this.emit('press');
      return true;
    }
    return false;
  }

  resolve() {
    const { fid, tech, newTop, sign } = this.w;
    const def = 1 - fid;
    let p = this.w.p;
    if (this.w.defended) p -= 0.22;
    const ok = this.mode === 'review' ? this.w.forced : !this.live || this.rng() < clamp(p, 0.03, 0.97);
    const entry = this.entry;
    if (entry) {
      entry.pending = false;
      entry.success = ok;
      entry.defended = this.w.defended;
    }
    this.side[def].braced = false;
    if (this.counter && this.counter.fid === fid) this.counter = null;
    const who = fid === PLAYER ? 'you' : 'opp';

    if (!ok) {
      this.applyPose(this.pos.id, this.pos.topId, this.pos.sign, 0.4);
      this.side[fid].stamina = Math.max(0, this.side[fid].stamina - tech.cost * 0.3);
      this.counter = { fid: def, t: 2.5 };
      this.phase = 'recover';
      if (this.action) {
        this.action.state = 'fail';
        this.action.result = fid === PLAYER ? 'Shut down' : this.w.defended ? 'You read it and defended' : 'Defended';
      }
      this.emit('fail', { fid });
      this.log(
        fid === PLAYER
          ? `${tech.name} is shut down.`
          : `You ${this.w.defended ? 'read it and defend' : 'defend'} the ${tech.name}.`,
        fid === PLAYER ? 'bad' : 'good',
      );
      if (fid === OPP) this.setFlash('DEFENDED', 'good');
      return;
    }

    const pts = this.pointsFor(fid, tech);
    const prev = { ...this.pos };
    const swapped = prev.id !== 'standing' && newTop !== prev.topId;
    const big = swapped || prev.id === 'standing' || tech.to === 'standing';
    this.pos = { id: tech.to, topId: newTop, sign };
    this.seq = { keys: this.w.keys, i: 0, liftId: newTop, lift: swapped ? 0.2 : 0, finish: big ? 1.0 : 0.75 };
    this.playKey();
    this.landFx = { big, bottom: 1 - newTop, standing: tech.to === 'standing' };
    if (entry) {
      entry.to = { ...this.pos };
      entry.adv = posInfo(this.pos).adv;
    }

    if (tech.kind === 'sub') {
      this.phase = 'move';
      this.after = () => this.startSub(fid, tech, prev);
      this.log(`${fid === PLAYER ? 'You lock' : 'Opponent locks'} in the ${tech.name}!`, who);
      return;
    }

    let total = 0;
    for (const [, n] of pts) total += n;
    if (total && this.live) {
      this.side[fid].points += total;
      this.emit('points', { fid, total });
    }
    if (entry) {
      entry.points = this.live ? total : 0;
      entry.score = [this.side[0].points, this.side[1].points];
    }
    if (this.action) this.action.result = total && this.mode !== 'drill' ? `${pts.map(([l]) => l).join(' + ')} +${total}` : `Landed: ${POSES[tech.to].label}`;
    this.updateFlags(fid, tech.to);
    const ptsText = pts.length ? ` ${pts.map(([l, n]) => `${l} +${n}`).join(', ')}.` : '';
    this.log(`${fid === PLAYER ? 'You hit' : 'Opponent hits'} the ${tech.name}.${ptsText}`, who);
    if (total) this.setFlash(`${pts.map(([l]) => l).join(' + ').toUpperCase()}  +${total}`, who);
    else this.setFlash(POSES[tech.to].label.toUpperCase(), who);
    this.phase = 'move';
    this.after = null;
  }

  updateFlags(fid, to) {
    const id = this.pos.id;
    for (let i = 0; i < 2; i++) {
      if (id === 'standing' || GUARDS.includes(id) || i !== this.pos.topId) this.side[i].flags = {};
    }
    if (fid === this.pos.topId) {
      const fl = this.side[fid].flags;
      if (to === 'mount') fl.mount = true;
      if (to === 'backControl') fl.back = true;
      if (to === 'kneeOnBelly') fl.kob = true;
    }
  }

  startSub(fid, tech, prev) {
    this.action = null;
    if (this.mode === 'review') {
      this.toIdle();
      return;
    }
    this.sub = { fid, tech, prev, meter: 40, t: 0, pulse: 0, round: 1, rounds: 5, last: null };
    this.phase = 'sub';
  }

  subUpdate(dt) {
    const s = this.sub;
    const A = this.side[s.fid];
    const D = this.side[1 - s.fid];
    s.t += dt;
    s.pulse = Math.max(0, s.pulse - dt * 5);
    if (this.mode === 'turns') return; // decided round by round in subChoose()
    if (this.mode !== 'spar') {
      s.meter += 26 * dt;
    } else if (s.fid === PLAYER) {
      s.meter -= (7 + 15 * D.skill) * (0.5 + 0.5 * (D.stamina / 100)) * dt;
      D.stamina = Math.max(0, D.stamina - 5 * dt);
    } else {
      s.meter += (10 + 16 * A.skill) * (0.5 + 0.5 * (A.stamina / 100)) * dt;
      A.stamina = Math.max(0, A.stamina - 3.5 * dt);
    }
    if (s.meter >= 100) this.tap();
    else if (s.meter <= 0 || (this.mode === 'spar' && s.t >= SUB_LIMIT)) this.escapeSub();
  }

  tap() {
    const s = this.sub;
    const def = 1 - s.fid;
    s.meter = 100;
    this.f[def].tapping = true;
    this.record({ type: 'subEnd', fid: s.fid, name: s.tech.name, result: 'tap', adv: s.fid === PLAYER ? 6 : -6 });
    this.emit('tap', { fid: s.fid, spar: this.live });
    if (!this.live) {
      this.log(`Tap. ${s.tech.name} finished.`, 'sys');
      this.setFlash('TAP', 'you');
      this.phase = 'hold';
      this.w = { t: 0, dur: 1.6 };
      return;
    }
    this.result = {
      winner: s.fid,
      method: 'Submission',
      detail: POSES[s.tech.to].label,
    };
    this.log(`${s.fid === PLAYER ? 'Opponent taps' : 'You tap'} to the ${POSES[s.tech.to].label}.`, s.fid === PLAYER ? 'good' : 'bad');
    this.setFlash('TAP', s.fid === PLAYER ? 'you' : 'opp');
    this.phase = 'over';
  }

  leaveSub(to) {
    const s = this.sub;
    this.sub = null;
    for (const f of this.f) f.tapping = false;
    const sign = this.pickSign(to.id, to.topId);
    const swapped = to.topId !== this.pos.topId;
    this.pos = { id: to.id, topId: to.topId, sign };
    this.seq = null;
    this.applyPose(to.id, to.topId, sign, 0.9, to.topId, swapped ? 0.2 : 0);
    this.landFx = { big: swapped, bottom: 1 - to.topId, standing: false };
    this.updateFlags(-1, to.id);
    this.phase = 'move';
    this.after = null;
    return s;
  }

  escapeSub() {
    const s = this.sub;
    const def = 1 - s.fid;
    const e = SUBS[s.tech.to].escape;
    const to = e === 'prev' ? s.prev : { id: e.to, topId: e.top === 'defender' ? def : s.fid };
    this.side[s.fid].adv += 1;
    this.side[s.fid].stamina = Math.max(0, this.side[s.fid].stamina - 8);
    this.log(
      s.fid === PLAYER
        ? `Opponent escapes the ${POSES[s.tech.to].label}. Advantage to you.`
        : `You escape the ${POSES[s.tech.to].label}!`,
      s.fid === PLAYER ? 'bad' : 'good',
    );
    this.setFlash('ESCAPED', s.fid === PLAYER ? 'opp' : 'good');
    this.counter = { fid: def, t: 2.5 };
    const entry = this.record({ type: 'subEnd', fid: s.fid, name: s.tech.name, result: s.t >= SUB_LIMIT ? 'timeout' : 'escape' });
    this.leaveSub(to);
    if (entry) {
      entry.to = { ...this.pos };
      entry.adv = posInfo(this.pos).adv;
    }
  }

  finishOnTime() {
    const [a, b] = this.side;
    let winner = null;
    let detail = `${a.points} - ${b.points}`;
    if (a.points !== b.points) winner = a.points > b.points ? PLAYER : OPP;
    else if (a.adv !== b.adv) {
      winner = a.adv > b.adv ? PLAYER : OPP;
      detail += ` (advantages ${a.adv} - ${b.adv})`;
    }
    if (this.entry && this.entry.pending) {
      // the clock ran out mid-attempt
      this.entry.pending = false;
      this.entry.success = false;
      this.entry.timeout = true;
    }
    this.action = null;
    this.result = { winner, method: winner === null ? 'Draw' : 'Points', detail };
    this.record({ type: 'end', fid: winner, name: 'Time', result: winner === null ? 'draw' : 'points' });
    this.sub = null;
    this.phase = 'over';
    this.emit('end');
    this.log('Time!', 'sys');
  }

  // ----- review -----

  // Put the fighters back where a recorded step began and, optionally, play
  // it again with the outcome it actually had.
  reviewShow(e, animate = true) {
    this.mode = 'review';
    this.paused = false;
    this.sub = null;
    this.seq = null;
    this.action = null;
    this.after = null;
    this.landFx = null;
    this.note = null;
    this.w = null;
    this.entry = null;
    this.counter = null;
    for (const f of this.f) {
      f.tapping = false;
      f.struggle = 0;
    }
    this.pos = { ...e.from };
    this.snapPose();
    this.phase = 'idle';
    this.idleT = 0;
    if (!animate) return;
    if (e.type === 'tech') {
      const tech = TECHS.find((t) => t.id === e.techId);
      const newTop = e.to ? e.to.topId : tech.ends === 'top' ? e.fid : 1 - e.fid;
      const sign = e.to ? e.to.sign : this.pickSign(tech.to, newTop);
      const keys = this.buildKeys(e.fid, tech, newTop, sign);
      const lean = keys.length > 1 ? 0.42 : 0.28;
      for (let i = 0; i < 2; i++) this.f[i].setTarget(Rig.lerp(this.f[i].cur, keys[0].rigs[i], lean, new Rig()), 0.6);
      // the set-up lean is held for a beat before the outcome plays
      this.w = { fid: e.fid, tech, newTop, sign, t: -0.3, dur: 0.7, defended: !!e.defended, p: 1, keys, forced: !!e.success };
      this.action = { fid: e.fid, name: tech.name, kind: tech.kind, steps: tech.say, step: 0, state: 'go' };
      this.phase = 'windup';
    } else if (e.type === 'subEnd') {
      if (e.result === 'tap') this.f[1 - e.fid].tapping = true;
      else if (e.to) {
        this.pos = { ...e.to };
        this.applyPose(e.to.id, e.to.topId, e.to.sign, 1.0);
        this.phase = 'move';
      }
    }
  }

  // ----- drill helpers -----

  switchRoles() {
    if (this.phase !== 'idle' || this.pos.id === 'standing') return;
    const topId = 1 - this.pos.topId;
    const sign = this.pickSign(this.pos.id, topId);
    this.pos = { id: this.pos.id, topId, sign };
    this.seq = null;
    this.applyPose(this.pos.id, topId, sign, 1.0, topId, 0.2);
    this.phase = 'move';
    this.after = null;
  }

  // Drill: put the fighters straight into any position.
  jumpTo(posId, playerOnTop) {
    if (this.mode !== 'drill' || this.phase !== 'idle' || !POSES[posId]) return;
    const topId = playerOnTop ? PLAYER : OPP;
    const sign = this.pickSign(posId, topId);
    this.pos = { id: posId, topId, sign };
    this.seq = null;
    this.applyPose(posId, topId, sign, 1.0, topId, 0.15);
    this.phase = 'move';
    this.after = null;
  }

  // Drill mode: set up the position a technique starts from, then perform it.
  showTech(id) {
    const t = TECHS.find((x) => x.id === id);
    if (!t || this.mode !== 'drill' || this.phase !== 'idle') return false;
    const there = this.pos.id === t.from && (t.role === 'any' || this.roleOf(PLAYER) === t.role);
    if (!there) {
      if (t.from === 'standing') this.resetStanding();
      else this.jumpTo(t.from, t.role !== 'bottom');
    }
    this.queued = id;
    return true;
  }

  resetStanding() {
    if (this.phase !== 'idle') return;
    const sign = this.pickSign('standing', this.pos.topId);
    this.pos = { id: 'standing', topId: this.pos.topId, sign };
    this.seq = null;
    this.applyPose('standing', this.pos.topId, sign, 1.0);
    this.phase = 'move';
    this.after = null;
  }

  // ----- AI -----

  aiAct() {
    const S = this.side[OPP];
    const role = this.roleOf(OPP);
    const bad = role === 'bottom' && DOMINANT.includes(this.pos.id);
    const opts = this.available(OPP).filter((t) => S.stamina >= t.cost);
    const choices = [];
    for (const t of opts) {
      const p = this.chance(OPP, t);
      let v = 1;
      if (t.kind === 'sub') v = 7;
      else if (t.kind === 'escape') v = bad ? 4.5 : 2;
      else if (t.kind === 'neutral') v = t.id === 'pull_guard' ? 0.6 : 0.35;
      else v = 1.5 + this.pointsFor(OPP, t).reduce((a, [, n]) => a + n, 0);
      v *= STYLES[this.style].bias[t.kind] || 1;
      choices.push([t.id, p * v + 0.04]);
    }
    choices.push(['rest', S.stamina < 30 ? 3 : S.stamina < 55 ? 0.6 : 0.05]);
    let sum = 0;
    for (const c of choices) sum += c[1];
    let r = this.rng() * sum;
    let pick = choices[choices.length - 1][0];
    for (const [id, wgt] of choices) {
      r -= wgt;
      if (r <= 0) {
        pick = id;
        break;
      }
    }
    this.aiT = 3.6 - 1.3 * S.skill + this.rng() * 2;
    this.attempt(OPP, pick);
  }

  demoAct() {
    this.demoTurn++;
    let fid = this.demoTurn % 2;
    let opts = this.available(fid);
    if (!opts.length) {
      fid = 1 - fid;
      opts = this.available(fid);
    }
    // Keep the roll on the mat and moving between positions
    const pool = opts.filter((t) => t.to !== 'standing' && t.id !== 'kob_side' && t.id !== 'ns_side');
    const pick = (pool.length ? pool : opts)[Math.floor(this.rng() * (pool.length ? pool.length : opts.length))];
    if (pick) this.attempt(fid, pick.id);
  }

  // ----- main loop -----

  regen(fid) {
    const role = this.roleOf(fid);
    let r = 3.2;
    if (DOMINANT.includes(this.pos.id)) r = role === 'top' ? 3.8 : 1.7;
    if (this.phase !== 'idle') r *= 0.5;
    return r;
  }

  update(dt) {
    if (this.phase === 'menu') return;
    const spar = this.mode === 'spar';
    if (this.phase === 'over') {
      for (const f of this.f) f.struggle = Math.max(0, f.struggle - dt * 2);
      return;
    }

    if (spar) {
      this.time -= dt;
      if (this.time <= 0) {
        this.time = 0;
        this.finishOnTime();
        return;
      }
      if (this.phase !== 'sub') {
        this.aiT -= dt;
        for (let i = 0; i < 2; i++) this.side[i].stamina = Math.min(100, this.side[i].stamina + this.regen(i) * dt);
      }
    }
    for (let i = 0; i < 2; i++) this.f[i].fatigue = this.live ? 1 - this.side[i].stamina / 100 : 0.12;
    for (let i = 0; i < 2; i++) {
      const f = this.f[i];
      if (f.tapping || (this.phase === 'sub' && this.sub && this.sub.fid !== i)) f.mood = 'strain';
      else f.mood = this.phase === 'idle' || this.phase === 'rest' ? 'calm' : 'focus';
    }
    if (this.note) {
      this.note.t -= dt;
      if (this.note.t <= 0) this.note = null;
    }
    if (this.counter) {
      this.counter.t -= dt;
      if (this.counter.t <= 0) this.counter = null;
    }

    let struggle = 0;
    switch (this.phase) {
      case 'idle':
        this.idleT += dt;
        if (this.queued && this.idleT > 0.7) {
          const id = this.queued;
          this.queued = null;
          this.attempt(PLAYER, id);
        } else if (spar && this.aiT <= 0 && this.idleT > 0.35) this.aiAct();
        else if (this.mode === 'turns' && this.turn === OPP && this.idleT > 1.0) this.aiAct();
        else if (this.mode === 'demo' && this.idleT > 1.3) this.demoAct();
        break;
      case 'windup':
        struggle = 0.8;
        if (this.w.react) {
          // hold the set-up until the player answers
          this.w.t = Math.min(this.w.t + dt, this.w.dur * 0.7);
          break;
        }
        this.w.t += dt;
        if (this.w.t >= this.w.dur) this.resolve();
        break;
      case 'rest':
        this.w.t += dt;
        if (this.w.t >= this.w.dur) {
          const S = this.side[this.w.fid];
          S.stamina = Math.min(100, S.stamina + 14);
          S.braced = true;
          this.toIdle();
        }
        break;
      case 'recover':
        struggle = 0.5;
        if (!this.f[0].moving && !this.f[1].moving) this.toIdle();
        break;
      case 'move':
        struggle = 0.3;
        if (this.seq && this.seq.keys.length === 1 && this.action && this.f[0].t > 0.45) this.action.step = 2;
        if (!this.f[0].moving && !this.f[1].moving) {
          if (this.seq && this.seq.i < this.seq.keys.length - 1) {
            this.seq.i++;
            this.playKey();
            break;
          }
          this.seq = null;
          if (this.landFx) {
            this.emit('land', this.landFx);
            this.landFx = null;
          }
          const fn = this.after;
          this.after = null;
          if (fn) fn();
          else this.toIdle();
        }
        break;
      case 'sub':
        struggle = 1;
        this.subUpdate(dt);
        break;
      case 'hold':
        this.w.t += dt;
        if (this.w.t >= this.w.dur) this.leaveSub(this.sub.prev);
        break;
      default:
        break;
    }
    for (const f of this.f) f.struggle += (struggle - f.struggle) * Math.min(1, dt * 8);
  }

  toIdle() {
    const a = this.action;
    if (a && a.kind !== 'rest' && a.result && this.mode !== 'demo') this.note = { fid: a.fid, name: a.name, ok: a.state !== 'fail', text: a.result, t: this.mode === 'review' ? 1e9 : 2.2 };
    this.action = null;
    this.seq = null;
    this.phase = 'idle';
    this.idleT = 0;
    this.w = null;
    if (this.mode === 'turns' && this.acting !== null) this.endTurn();
    this.acting = null;
  }

  // Turn by turn: hand over to the other fighter, recover a little, count down the match.
  endTurn() {
    this.turn = 1 - this.acting;
    this.turnNo++;
    for (let i = 0; i < 2; i++) {
      const pinned = DOMINANT.includes(this.pos.id) && this.roleOf(i) === 'bottom';
      this.side[i].stamina = Math.min(100, this.side[i].stamina + (pinned ? 4 : 8));
    }
    if (this.turnNo > this.turnsTotal) this.finishOnTime();
  }
}

export { PLAYER, OPP, REST };

import { BELTS } from './fighter.js';
import { PLAYER, OPP, REST, SUB_LIMIT } from './game.js';
import { treeHtml, graphSvg } from './tree.js';

const $ = (id) => document.getElementById(id);
const KIND_LABEL = {
  takedown: 'Takedown', pass: 'Guard pass', sweep: 'Sweep', advance: 'Advance',
  escape: 'Escape', sub: 'Submission', neutral: 'Reposition', rest: 'Recover stamina, harder to attack',
};

// Positional hierarchy, most dominant first, and where each submission sits on it.
const LADDER = [
  ['backControl', 'Back control'],
  ['mount', 'Mount'],
  ['kneeOnBelly', 'Knee on belly'],
  ['northSouth', 'North-south'],
  ['sideControl', 'Side control'],
  ['turtle', 'Turtle'],
  ['halfGuard', 'Half guard'],
  ['butterflyGuard', 'Butterfly guard'],
  ['openGuard', 'Open guard'],
  ['closedGuard', 'Closed guard'],
  ['standing', 'Standing'],
];
const SUB_BASE = {
  rnc: 'backControl', bowAndArrow: 'backControl', armbar: 'mount', americana: 'mount', collarChoke: 'mount',
  kimura: 'sideControl', armTriangle: 'sideControl', nsChoke: 'northSouth', ankleLock: 'openGuard',
  triangle: 'closedGuard', guillotine: 'closedGuard', omoplata: 'closedGuard',
};

export class UI {
  constructor(game) {
    this.game = game;
    this.opts = { mode: 'spar', belt: 'white', duration: 300, style: 'balanced' };
    this.sig = '';
    this.ladderSig = '';
    this.lastEvent = 0;
    this.lastFlash = 0;
    this.resultShown = false;
    this.techButtons = [];
    this.shownPts = [0, 0];
    this.sfx = null;
    this.actSig = '';
    this.threatSig = '';

    // View options (remembered between visits)
    this.view = { tags: true, rings: true, steps: true, threats: true, slow: false, trails: true };
    try {
      Object.assign(this.view, JSON.parse(localStorage.getItem('bjj-view') || '{}'));
    } catch {
      /* storage unavailable */
    }
    for (const box of document.querySelectorAll('#viewMenu input')) {
      box.checked = !!this.view[box.dataset.opt];
      box.onchange = () => {
        this.view[box.dataset.opt] = box.checked;
        try {
          localStorage.setItem('bjj-view', JSON.stringify(this.view));
        } catch {
          /* storage unavailable */
        }
      };
    }
    $('btnView').onclick = () => $('viewMenu').classList.toggle('hidden');
    this.tags = [$('tag0'), $('tag1')];

    this.bindSeg('optMode', 'mode');
    this.bindSeg('optBelt', 'belt');
    this.bindSeg('optTime', 'duration', Number);
    this.bindSeg('optStyle', 'style');
    // Drill: jump straight to any position
    const jump = $('jumpPos');
    for (const [id, label] of LADDER) {
      if (id === 'standing') continue;
      for (const top of [1, 0]) {
        const o = document.createElement('option');
        o.value = `${id}|${top}`;
        o.textContent = `${label}: ${id === 'backControl' ? (top ? 'you have it' : 'they have it') : top ? 'you on top' : 'you underneath'}`;
        jump.appendChild(o);
      }
    }
    jump.onchange = () => {
      if (!jump.value) return;
      const [id, top] = jump.value.split('|');
      game.jumpTo(id, top === '1');
      jump.value = '';
      jump.blur();
    };
    for (const b of document.querySelectorAll('#camRow button')) {
      b.onclick = () => this.onCamera && this.onCamera(b.dataset.cam);
    }
    $('btnStart').onclick = () => this.startMatch();
    $('btnRematch').onclick = () => this.startMatch();
    $('btnReview').onclick = () => this.enterReview();
    $('btnTree').onclick = () => this.toggleTree();
    $('btnPause').onclick = () => this.setPaused(!game.paused);
    $('revPrev').onclick = () => this.reviewSelect(this.sel - 1);
    $('revNext').onclick = () => this.reviewSelect(this.sel + 1);
    $('revPlay').onclick = () => this.reviewSelect(this.sel);
    $('revDone').onclick = () => this.exitReview();
    const pickStep = (e) => {
      const el = e.target.closest('[data-i]');
      if (el) this.reviewSelect(Number(el.dataset.i));
    };
    $('revTree').addEventListener('click', pickStep);
    $('revGraph').addEventListener('click', pickStep);
    this.treeOpen = false;
    this.treeSig = '';
    this.reviewing = false;
    this.sel = -1;
    this.final = null;
    $('btnResMenu').onclick = () => this.showMenu();
    $('btnMenu').onclick = () => this.showMenu();
    $('btnSwitch').onclick = () => game.switchRoles();
    $('btnStand').onclick = () => game.resetStanding();
    $('btnSound').onclick = () => {
      if (!this.sfx) return;
      this.sfx.unlock();
      this.sfx.setMuted(!this.sfx.muted);
      this.syncSound();
    };
    $('prompt').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      game.press();
    });

    const ladder = $('ladder');
    this.rungs = {};
    for (const [id, label] of LADDER) {
      const d = document.createElement('div');
      d.className = 'rung';
      d.innerHTML = `<i></i><span>${label}</span><em></em>`;
      ladder.insertBefore(d, $('threats'));
      this.rungs[id] = d;
    }

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (this.reviewing) {
        if (e.code === 'ArrowLeft') this.reviewSelect(this.sel - 1);
        else if (e.code === 'ArrowRight') this.reviewSelect(this.sel + 1);
        else if (e.code === 'Space' || e.code === 'Enter') this.reviewSelect(this.sel);
        else if (e.code === 'Escape') this.exitReview();
        else return;
        e.preventDefault();
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) game.press();
        return;
      }
      if (!e.repeat && game.mode !== 'demo' && $('menu').classList.contains('hidden')) {
        if (e.key === 't' || e.key === 'T') return this.toggleTree();
        if (e.key === 'p' || e.key === 'P' || e.code === 'Escape') return this.setPaused(!game.paused);
      }
      if (e.code === 'Enter' && !$('menu').classList.contains('hidden')) {
        this.startMatch();
        return;
      }
      if (e.repeat || game.mode === 'demo') return;
      if (e.key >= '1' && e.key <= '9') {
        const b = this.techButtons[Number(e.key) - 1];
        if (b) game.attempt(PLAYER, b.tech.id);
      } else if (e.key === 'r' || e.key === 'R') {
        game.attempt(PLAYER, 'rest');
      }
    });
  }

  bindSeg(id, key, cast = (v) => v) {
    const el = $(id);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      for (const x of el.children) x.classList.toggle('on', x === b);
      this.opts[key] = cast(b.dataset.v);
      if (key === 'mode') {
        $('optTime').style.opacity = this.opts.mode === 'drill' ? 0.35 : 1;
        $('optStyle').style.opacity = this.opts.mode === 'drill' ? 0.35 : 1;
      }
    });
  }

  syncSound() {
    $('btnSound').textContent = this.sfx && this.sfx.muted ? 'Sound off' : 'Sound on';
  }

  // Called by the renderer each frame with the screen position above a fighter's head.
  setTag(i, x, y, visible) {
    const el = this.tags[i];
    if (!visible) {
      el.style.transform = 'translate(-999px, -999px)';
      return;
    }
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  }

  // What each fighter is doing right now, in a word.
  statusOf(i) {
    const g = this.game;
    if (g.phase === 'over') return g.result && g.result.winner === i ? 'winner' : '';
    if (g.sub) return g.sub.fid === i ? 'finishing' : 'caught';
    const a = g.action;
    if (!a) return '';
    if (a.kind === 'rest') return a.fid === i ? 'recovering' : '';
    if (a.state === 'fail') return a.fid === i ? 'stopped' : 'defended';
    return a.fid === i ? a.name : 'defending';
  }

  // ----- pause and the live match tree -----

  setPaused(on) {
    const g = this.game;
    if (g.mode !== 'spar' || g.phase === 'over') on = false;
    g.paused = on;
    $('paused').classList.toggle('hidden', !on);
    $('btnPause').textContent = on ? 'Resume' : 'Pause';
    if (!on && this.treeOpen) this.toggleTree(false);
  }

  toggleTree(open = !this.treeOpen) {
    const g = this.game;
    this.treeOpen = open;
    $('treeDrawer').classList.toggle('hidden', !open);
    document.body.classList.toggle('tree-open', open);
    $('btnTree').textContent = open ? 'Close tree' : 'Tree';
    this.treeSig = '';
    if (g.mode === 'spar') {
      // reading the tree should not cost you the match
      g.paused = open && g.phase !== 'over';
      $('paused').classList.toggle('hidden', !g.paused);
      $('btnPause').textContent = g.paused ? 'Resume' : 'Pause';
      $('treeNote').textContent = 'The match is paused while the tree is open.';
    } else {
      $('treeNote').textContent = 'Every decision so far, with the options that were on the table.';
    }
    if (open) this.refreshTree();
  }

  refreshTree() {
    if (!this.treeOpen) return;
    const h = this.game.history;
    const last = h[h.length - 1];
    const sig = `${h.length}|${last ? `${last.pending}|${last.success}|${last.to ? last.to.id : ''}` : ''}`;
    if (sig === this.treeSig) return;
    this.treeSig = sig;
    const list = $('treeList');
    list.innerHTML = treeHtml(h);
    $('treeGraph').innerHTML = graphSvg(h, $('treeGraph').clientWidth - 24);
    list.scrollTop = list.scrollHeight;
  }

  // ----- end-of-match review -----

  enterReview() {
    const g = this.game;
    if (!g.history.length) return;
    this.reviewing = true;
    this.toggleTree(false);
    document.body.classList.add('review');
    $('result').classList.add('hidden');
    $('review').classList.remove('hidden');
    $('reviewBar').classList.remove('hidden');
    $('tags').classList.toggle('hidden', !this.view.tags);
    const f = this.final;
    $('revSummary').textContent = f ? `${f.title}. ${f.detail} Click any step, or use the arrow keys.` : 'Click any step, or use the arrow keys.';
    this.actSig = 'x';
    this.reviewSelect(0);
  }

  reviewSelect(i) {
    const h = this.game.history;
    if (!this.reviewing || !h.length) return;
    this.sel = Math.max(0, Math.min(h.length - 1, i));
    const tree = $('revTree');
    tree.innerHTML = treeHtml(h, this.sel);
    $('revGraph').innerHTML = graphSvg(h, $('revGraph').clientWidth - 24, this.sel);
    const el = tree.querySelector('.sel');
    if (el) el.scrollIntoView({ block: 'center' });
    $('revStep').textContent = `Step ${this.sel + 1} of ${h.length}`;
    this.game.reviewShow(h[this.sel], true);
    if (this.onReview) this.onReview();
  }

  exitReview() {
    this.reviewing = false;
    document.body.classList.remove('review');
    $('review').classList.add('hidden');
    $('reviewBar').classList.add('hidden');
    $('tags').classList.add('hidden');
    $('action').classList.add('hidden');
    this.actSig = '';
    $('result').classList.remove('hidden');
  }

  refreshAction() {
    const g = this.game;
    const a = g.action;
    const note = !a && g.note ? g.note : null;
    const el = $('action');
    let sig = '';
    if (this.view.steps || this.reviewing) {
      if (a) sig = `${a.fid}|${a.name}|${a.step}|${a.state}`;
      else if (note) sig = `note|${note.fid}|${note.name}|${note.text}`;
    }
    if (sig === this.actSig) return;
    this.actSig = sig;
    if (!sig) {
      el.classList.add('hidden');
      return;
    }
    const cur = a || note;
    const who = cur.fid === PLAYER ? 'you' : 'opp';
    $('actWho').textContent = cur.fid === PLAYER ? 'YOU' : 'OPPONENT';
    $('actName').textContent = cur.name;
    if (note) {
      el.className = `glass ${who} note ${note.ok ? 'done' : 'fail'}`;
      $('actState').textContent = `${note.ok ? '✓' : '✗'} ${note.text}`;
      $('actSteps').innerHTML = '';
      return;
    }
    el.className = `glass ${who}${a.state === 'fail' ? ' fail' : ''}`;
    $('actState').textContent = a.state === 'fail' ? `✗ ${a.result || 'defended'}` : '';
    $('actSteps').innerHTML = a.steps
      .map((st, i) => `<li class="${i < a.step ? 'done' : i === a.step ? 'on' : ''}">${a.steps.length > 1 ? `${i + 1}. ` : ''}${st}</li>`)
      .join('');
  }

  refreshThreats() {
    const g = this.game;
    const show = this.view.threats && g.mode === 'spar';
    const sig = show ? `${g.pos.id}|${g.pos.topId}|${g.sub ? 1 : 0}` : '';
    if (sig === this.threatSig) return;
    this.threatSig = sig;
    $('threats').classList.toggle('hidden', !show);
    if (!show) return;
    const list = g.sub ? [] : g.available(OPP);
    $('threatList').innerHTML = list.length
      ? list.map((t) => `<div class="${t.kind === 'sub' ? 'sub' : ''}">${t.name}</div>`).join('')
      : `<div>${g.sub ? (g.sub.fid === OPP ? 'Finish the submission' : 'Escape the submission') : 'Nothing'}</div>`;
  }

  showMenu() {
    if (this.reviewing) this.exitReview();
    this.toggleTree(false);
    $('paused').classList.add('hidden');
    $('tags').classList.add('hidden');
    $('viewMenu').classList.add('hidden');
    this.game.startDemo();
    $('menu').classList.remove('hidden');
    $('result').classList.add('hidden');
    $('hud').classList.add('hidden');
  }

  startMatch() {
    $('menu').classList.add('hidden');
    $('result').classList.add('hidden');
    $('hud').classList.remove('hidden');
    $('log').innerHTML = '';
    this.sig = '';
    this.ladderSig = '';
    this.actSig = 'x';
    this.threatSig = 'x';
    if (this.reviewing) this.exitReview();
    this.toggleTree(false);
    this.final = null;
    this.resultShown = false;
    this.shownPts = [0, 0];
    this.game.start(this.opts);
    if (this.onStart) this.onStart();
    this.lastEvent = 0;
    this.lastFlash = this.game.flashSeq;
    const drill = this.opts.mode === 'drill';
    $('btnSwitch').classList.toggle('hidden', !drill);
    $('btnStand').classList.toggle('hidden', !drill);
    $('jumpPos').classList.toggle('hidden', !drill);
    $('clock').classList.toggle('drill', drill);
    $('n1').textContent = 'Opponent';
    $('b1').textContent = `Blue gi · ${BELTS[this.opts.belt].name.toLowerCase()} belt`;
    this.syncSound();
  }

  buildActions() {
    const g = this.game;
    const box = $('actions');
    const techs = g.available(PLAYER);
    box.innerHTML = '';
    this.techButtons = [];
    const h = document.createElement('h3');
    h.innerHTML = `Your techniques <em id="counterTag"></em>`;
    box.appendChild(h);
    const add = (tech, key) => {
      const el = document.createElement('button');
      el.className = 'tech';
      const pts = tech.kind === 'rest' ? [] : g.pointsFor(PLAYER, tech);
      const total = pts.reduce((a, [, n]) => a + n, 0);
      const tag = tech.kind === 'sub' ? '<span class="tp sub">SUB</span>' : total ? `<span class="tp">+${total}</span>` : '<span class="tp"></span>';
      el.innerHTML = `<kbd>${key}</kbd><span class="tn">${tech.name}<small>${KIND_LABEL[tech.kind]}${tech.cost ? ` · ${tech.cost} stamina` : ''}</small></span>${tag}<span class="tc"></span>`;
      el.onclick = () => g.attempt(PLAYER, tech.id);
      box.appendChild(el);
      return { el, tech, pct: el.querySelector('.tc') };
    };
    techs.forEach((t, i) => this.techButtons.push(add(t, i + 1)));
    this.restButton = g.mode === 'spar' ? add(REST, 'R') : null;
    this.refreshActions();
  }

  refreshActions() {
    const g = this.game;
    const can = g.canAct(PLAYER);
    const S = g.side[PLAYER];
    for (const b of this.techButtons) {
      b.el.disabled = !can || (g.mode === 'spar' && S.stamina < b.tech.cost);
      if (g.mode === 'spar') {
        const p = Math.round(g.chance(PLAYER, b.tech) * 100);
        if (b.shown !== p) {
          b.shown = p;
          b.pct.textContent = `${p}%`;
          b.el.style.setProperty('--p', `${p}%`);
        }
      }
    }
    if (this.restButton) this.restButton.el.disabled = !can;
    const tag = $('counterTag');
    if (tag) tag.textContent = g.counter && g.counter.fid === PLAYER ? 'Counter window +10%' : S.braced ? 'Based' : '';
  }

  refreshLadder() {
    const g = this.game;
    const base = SUB_BASE[g.pos.id] || g.pos.id;
    const who = g.pos.id === 'standing' ? 'even' : g.pos.topId === PLAYER ? 'you' : 'opp';
    const sig = `${base}|${who}|${g.sub ? g.sub.fid : '-'}`;
    if (sig === this.ladderSig) return;
    this.ladderSig = sig;
    for (const [id] of LADDER) {
      const el = this.rungs[id];
      el.className = id === base ? `rung on ${who}` : 'rung';
      el.lastChild.textContent = id !== base ? '' : who === 'even' ? '' : who === 'you' ? 'you' : 'opponent';
    }
    const subEl = $('ladderSub');
    subEl.className = g.sub ? (g.sub.fid === PLAYER ? 'on you' : 'on opp') : '';
    subEl.textContent = g.sub ? g.sub.tech.name : 'Submission';
  }

  render(dt) {
    const g = this.game;
    if (g.phase === 'menu' || g.mode === 'demo') return;
    if (this.reviewing) {
      // only the action banner and name tags are live while reviewing
      this.refreshAction();
      for (let i = 0; i < 2; i++) {
        const st = this.statusOf(i);
        const span = this.tags[i].children[1];
        if (span.textContent !== st) span.textContent = st;
      }
      return;
    }
    this.refreshTree();

    // Scoreboard
    for (let i = 0; i < 2; i++) {
      const S = g.side[i];
      const pts = $(`p${i}`);
      if (this.shownPts[i] !== S.points || pts.textContent === '') {
        if (S.points > this.shownPts[i]) {
          pts.classList.remove('pop');
          void pts.offsetWidth;
          pts.classList.add('pop');
        }
        this.shownPts[i] = S.points;
        pts.textContent = S.points;
      }
      $(`a${i}`).textContent = S.adv;
      const bar = $(`s${i}`);
      bar.style.width = `${S.stamina}%`;
      bar.classList.toggle('low', S.stamina < 25);
    }
    if (g.mode === 'spar') {
      const t = Math.ceil(g.time);
      $('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      $('clock').classList.toggle('late', t <= 15);
    } else {
      $('clock').textContent = 'DRILL';
    }
    const pt = g.positionText();
    $('posLabel').textContent = pt.label;
    $('posDetail').textContent = pt.detail;
    this.refreshLadder();
    this.refreshAction();
    this.refreshThreats();
    const showTags = this.view.tags;
    $('tags').classList.toggle('hidden', !showTags);
    if (showTags) {
      for (let i = 0; i < 2; i++) {
        const st = this.statusOf(i);
        const span = this.tags[i].children[1];
        if (span.textContent !== st) span.textContent = st;
      }
    }

    // Technique list
    const sig = `${g.pos.id}|${g.pos.topId}|${g.mode}|${JSON.stringify(g.side[PLAYER].flags)}`;
    if (sig !== this.sig) {
      this.sig = sig;
      this.buildActions();
    }
    this.refreshActions();
    $('actions').classList.toggle('hidden', g.phase === 'sub' || g.phase === 'hold' || g.phase === 'over');

    // Prompt: defend window or submission fight
    const prompt = $('prompt');
    if (g.phase === 'windup' && g.w.fid === OPP && g.mode === 'spar') {
      prompt.className = g.w.defended ? 'glass defend safe' : 'glass defend';
      $('promptTitle').textContent = g.w.defended ? 'Defending' : `Incoming: ${g.w.tech.name}`;
      $('promptText').innerHTML = g.w.defended ? 'You saw it coming' : 'Press <kbd>Space</kbd> to defend';
      $('promptBar').style.width = `${Math.max(0, 1 - g.w.t / g.w.dur) * 100}%`;
    } else if ((g.phase === 'sub' || g.phase === 'hold') && g.sub) {
      const atk = g.sub.fid === PLAYER;
      prompt.className = `glass ${atk ? 'attack' : 'danger'}${g.sub.pulse > 0.5 ? ' pulse' : ''}`;
      $('promptTitle').textContent = g.sub.tech.name;
      $('promptText').innerHTML =
        g.mode === 'drill'
          ? 'Applying the finish'
          : `Mash <kbd>Space</kbd> to ${atk ? 'finish it' : 'escape'} &nbsp;·&nbsp; ${Math.max(0, Math.ceil(SUB_LIMIT - g.sub.t))}s`;
      $('promptBar').style.width = `${Math.max(0, Math.min(100, g.sub.meter))}%`;
    } else {
      prompt.className = 'glass hidden';
    }

    // Log
    const logEl = $('log');
    for (const ev of g.events) {
      if (ev.id <= this.lastEvent) continue;
      this.lastEvent = ev.id;
      const d = document.createElement('div');
      d.className = ev.cls;
      d.textContent = ev.text;
      logEl.appendChild(d);
      while (logEl.children.length > 5) logEl.removeChild(logEl.firstChild);
    }

    // Flash
    if (g.flash && g.flash.id !== this.lastFlash) {
      this.lastFlash = g.flash.id;
      const f = $('flash');
      f.textContent = g.flash.text;
      f.className = '';
      void f.offsetWidth;
      f.className = `show ${g.flash.cls}`;
    }

    // Result
    if (g.phase === 'over' && !this.resultShown && g.result) {
      this.resultShown = true;
      const r = g.result;
      this.final = {
        title: r.winner === null ? 'Draw' : r.winner === PLAYER ? 'You win' : 'You lose',
        detail:
          r.method === 'Submission'
            ? `By submission: ${r.detail}, with ${this.clock(g.time)} left on the clock.`
            : r.method === 'Points'
              ? `On points after ${this.clock(g.duration)}.`
              : 'Level on points and advantages.',
        score: [g.side[0].points, g.side[1].points],
      };
      const final = this.final;
      setTimeout(() => {
        if (this.final === final && !this.reviewing) this.showResult();
      }, 2200);
    }
  }

  showResult() {
    const f = this.final;
    if (!f) return;
    this.toggleTree(false);
    $('paused').classList.add('hidden');
    $('resTitle').textContent = f.title;
    $('resDetail').textContent = f.detail;
    $('resYou').textContent = f.score[0];
    $('resOpp').textContent = f.score[1];
    $('result').classList.remove('hidden');
  }

  clock(s) {
    const t = Math.ceil(s);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  }
}

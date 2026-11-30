import { BELTS } from './fighter.js';
import { PLAYER, OPP, REST, SUB_LIMIT } from './game.js';
import { treeHtml, graphSvg } from './tree.js';
import { POSES } from './poses.js';
import { VIDEOS, searchUrl } from './videos.js';
import { SYSTEMS, SYSTEMS_OF, techById } from './systems.js';

const $ = (id) => document.getElementById(id);
const KIND_LABEL = {
  takedown: 'Takedown', pass: 'Guard pass', sweep: 'Sweep', advance: 'Advance',
  escape: 'Escape', sub: 'Submission', neutral: 'Reposition', rest: 'Recover stamina, harder to attack',
};

// Positional hierarchy, most dominant first, and where each submission sits on it.
const LADDER = [
  ['backControl', 'Back control'],
  ['crucifix', 'Crucifix'],
  ['mount', 'Mount'],
  ['kneeOnBelly', 'Knee on belly'],
  ['northSouth', 'North-south'],
  ['kesaGatame', 'Scarf hold'],
  ['sideControl', 'Side control'],
  ['frontHeadlock', 'Front headlock'],
  ['turtle', 'Turtle'],
  ['halfGuard', 'Half guard'],
  ['kneeShield', 'Knee shield'],
  ['ashiGarami', 'Ashi garami'],
  ['kimuraGrip', 'Kimura grip'],
  ['octopusGuard', 'Octopus guard'],
  ['butterflyGuard', 'Butterfly guard'],
  ['deLaRiva', 'De la Riva'],
  ['openGuard', 'Open guard'],
  ['closedGuard', 'Closed guard'],
  ['standing', 'Standing'],
];
const SUB_BASE = {
  rnc: 'backControl', bowAndArrow: 'backControl', armbar: 'mount', americana: 'mount', collarChoke: 'mount',
  kimura: 'sideControl', armTriangle: 'sideControl', nsChoke: 'northSouth', ankleLock: 'openGuard',
  triangle: 'closedGuard', guillotine: 'closedGuard', omoplata: 'closedGuard', kimuraGuard: 'kimuraGrip',
  darce: 'frontHeadlock', crucifixChoke: 'crucifix', heelHook: 'ashiGarami', armbarGuard: 'closedGuard',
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
    this.panel = null;
    this.manualPause = false;
    this.watchingDemo = false;
    $('btnView').onclick = () => this.setPanel(this.panel === 'view' ? null : 'view');
    this.tags = [$('tag0'), $('tag1')];

    // Drill: jump straight to any position
    const jump = $('jumpPos');
    for (const [id, label] of LADDER) {
      if (id === 'standing') continue;
      for (const top of [1, 0]) {
        const o = document.createElement('option');
        o.value = `${id}|${top}`;
        const held = ['backControl', 'crucifix', 'frontHeadlock'].includes(id);
        const fromGuard = ['kimuraGrip', 'octopusGuard', 'ashiGarami'].includes(id);
        o.textContent = `${label}: ${held ? (top ? 'you have it' : 'they have it') : fromGuard ? (top ? 'they are attacking' : 'you are attacking') : top ? 'you on top' : 'you underneath'}`;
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
    $('btnRematch').onclick = () => this.startMatch();
    $('btnReview').onclick = () => this.enterReview();
    $('btnTree').onclick = () => this.toggleTree();
    $('btnLearn').onclick = () => this.toggleLearn();
    $('closeLearn').onclick = () => this.toggleLearn(false);
    this.learnTab = 'pos';
    this.openSys = null;
    for (const b of document.querySelectorAll('#learnTabs button')) b.onclick = () => this.setLearnTab(b.dataset.tab);
    $('learnBody').addEventListener('click', (e) => {
      const el = e.target.closest('[data-sys],[data-show]');
      if (!el) return;
      if (el.dataset.show) {
        // drill: close the panel so play resumes, then set up and perform the technique
        this.setPanel(null);
        game.showTech(el.dataset.show);
      } else {
        const id = el.dataset.sys;
        this.openSys = this.learnTab === 'sys' && this.openSys === id ? null : id;
        this.setLearnTab('sys', id);
      }
    });
    $('closeTree').onclick = () => this.toggleTree(false);
    $('leaveDemo').onclick = () => this.showMenu();
    this.learnSig = '';
    this.hi = 0;
    this.infoSig = '';
    this.promptSig = '';
    $('promptBtns').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || game.paused) return;
      e.stopPropagation();
      e.preventDefault();
      if (b.dataset.react) game.react(b.dataset.react === 'defend');
      if (b.dataset.effort) game.subChoose(b.dataset.effort);
    });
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
    this.treeSig = '';
    this.reviewing = false;
    this.sel = -1;
    this.final = null;
    $('btnResMenu').onclick = () => this.showMenu();
    $('btnMenu').onclick = () => this.showMenu();
    $('btnSwitch').onclick = () => game.switchRoles();
    $('btnStand').onclick = () => game.resetStanding();
    $('prompt').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || game.paused) return;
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
      if (!$('menu').classList.contains('hidden') || !$('result').classList.contains('hidden')) return;
      if (this.watchingDemo) {
        if (e.code === 'Escape') this.showMenu();
        return;
      }
      const interactive = e.target.closest?.('button, input, select, a, summary');
      if (interactive && (e.code === 'Space' || e.code === 'Enter')) return;
      if (interactive?.matches('select, input') && e.code !== 'Escape') return;
      if (this.reviewing) {
        if (e.code === 'ArrowLeft') this.reviewSelect(this.sel - 1);
        else if (e.code === 'ArrowRight') this.reviewSelect(this.sel + 1);
        else if (e.code === 'Space' || e.code === 'Enter') this.reviewSelect(this.sel);
        else if (e.code === 'Escape') this.exitReview();
        else return;
        e.preventDefault();
        return;
      }
      if (game.mode === 'demo') return;
      if (!e.repeat) {
        if (e.key.toLowerCase() === 'l') return this.toggleLearn();
        if (e.key.toLowerCase() === 't') return this.toggleTree();
        if (e.code === 'Escape' && this.panel) return this.setPanel(null);
        if (e.key.toLowerCase() === 'p' || e.code === 'Escape') return this.setPaused(!game.paused);
      }
      if (game.paused || this.panel || game.phase === 'over') return;
      if (game.mode === 'turns' && !e.repeat) {
        // turn by turn: answer an attack, or pick an effort in a submission
        if (game.phase === 'windup' && game.w && game.w.react) {
          if (e.code === 'Space') game.react(true);
          else if (e.code === 'Enter') game.react(false);
          else return;
          e.preventDefault();
          return;
        }
        if (game.phase === 'sub' && (e.key === '1' || e.key === '2')) {
          game.subChoose(e.key === '1' ? 'explode' : 'steady');
          return;
        }
      }
      if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        const n = this.techButtons.length + (this.restButton ? 1 : 0);
        if (n && game.canAct(PLAYER)) {
          this.hi = (this.hi + (e.code === 'ArrowDown' ? 1 : n - 1)) % n;
          const next = this.techButtons[this.hi] || this.restButton;
          if (next) {
            next.el.focus({ preventScroll: true });
            next.el.scrollIntoView({ block: 'nearest' });
          }
          e.preventDefault();
        }
        return;
      }
      if (e.code === 'Enter' && !e.repeat) {
        const b = this.techButtons[this.hi] || this.restButton;
        if (b) game.attempt(PLAYER, b.tech.id);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) game.press();
        return;
      }
      if (e.repeat) return;
      if (e.key >= '0' && e.key <= '9') {
        // 0 is the tenth technique
        const b = this.techButtons[(Number(e.key) + 9) % 10];
        if (b) game.attempt(PLAYER, b.tech.id);
      } else if (e.key === 'r' || e.key === 'R') {
        game.attempt(PLAYER, 'rest');
      }
    });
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

  get treeOpen() { return this.panel === 'tree'; }
  get learnOpen() { return this.panel === 'learn'; }

  syncPause() {
    const g = this.game;
    g.paused = (this.manualPause || Boolean(this.panel)) && g.phase !== 'over' && g.mode !== 'demo';
    $('paused').classList.toggle('hidden', !g.paused || Boolean(this.panel));
    $('btnPause').textContent = g.paused ? 'Resume' : 'Pause';
  }

  setPaused(on) {
    this.manualPause = on;
    if (!on && this.panel) this.setPanel(null);
    this.syncPause();
  }

  setPanel(name) {
    const previous = this.panel;
    this.panel = name;
    const panels = [
      ['view', 'viewMenu', 'btnView'], ['tree', 'treeDrawer', 'btnTree'], ['learn', 'learn', 'btnLearn'],
    ];
    for (const [key, id, trigger] of panels) {
      const open = key === name;
      $(id).classList.toggle('hidden', !open);
      $(trigger).setAttribute('aria-expanded', String(open));
      if (key === previous && !name) $(trigger).focus({ preventScroll: true });
    }
    document.body.classList.toggle('tree-open', this.treeOpen);
    this.syncPause();
    if (this.treeOpen) {
      this.treeSig = '';
      $('treeNote').textContent = 'Decisions and available options. Play is paused.';
      this.refreshTree();
      $('closeTree').focus();
    }
    if (this.learnOpen) {
      this.learnSig = '';
      this.refreshLearn();
      $('closeLearn').focus();
    }
    if (name === 'view') $('viewMenu').querySelector('input').focus();
  }

  toggleTree(open = !this.treeOpen) {
    if (open || this.treeOpen) this.setPanel(open ? 'tree' : null);
  }

  toggleLearn(open = !this.learnOpen) {
    if (open || this.learnOpen) this.setPanel(open ? 'learn' : null);
  }

  setLearnTab(tab, scrollTo) {
    this.learnTab = tab;
    for (const b of document.querySelectorAll('#learnTabs button')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    this.learnSig = '';
    this.refreshLearn();
    const el = scrollTo && $('learnBody').querySelector(`section[data-id="${scrollTo}"]`);
    if (el) $('learnBody').scrollTop = el.offsetTop - $('learnBody').offsetTop - 6;
  }

  // The Systems tab: every system, and the open one laid out stage by stage.
  systemsHtml() {
    const g = this.game;
    const drill = g.mode === 'drill';
    const now = new Set(g.available(PLAYER).map((t) => t.id));
    const row = (id) => {
      const t = techById(id);
      const role = t.role === 'any' ? '' : t.role === 'top' ? ', top' : ', bottom';
      const act = drill ? `<button data-show="${id}" title="Set up the position and perform it">Show</button>` : now.has(id) ? '<em>available now</em>' : '';
      return `<div class="srow${now.has(id) ? ' now' : ''}"><span><b>${t.name}</b><small>${POSES[t.from].label}${role} &rarr; ${POSES[t.to].label}</small></span>${act}</div>`;
    };
    const list = SYSTEMS.map((s) => {
      const open = s.id === this.openSys;
      const n = s.stages.reduce((a, st) => a + st.techs.length, 0);
      const live = s.stages.some((st) => st.techs.some((id) => now.has(id)));
      const body = !open
        ? ''
        : `<p class="about">${s.idea}</p>${s.stages.map((st, i) => `<h6>${i + 1}. ${st.name}</h6>${st.techs.map(row).join('')}`).join('')}
          <a class="study" href="${s.study}" target="_blank" rel="noopener"><b>Go deeper:</b> courses on this topic<small>BJJ Fanatics</small></a>`;
      return `<section class="sys${open ? ' open' : ''}" data-id="${s.id}"><button class="syshead" data-sys="${s.id}" aria-expanded="${open}"><b>${s.name}</b><small>${n} techniques${live ? ' · <i>in reach</i>' : ''}</small></button>${body}</section>`;
    }).join('');
    const hint = drill ? 'Press Show on any technique to see it performed.' : 'Techniques you can use right now are marked. In Drill mode you can play any of them.';
    return `<p class="about">How the techniques fit together: each system is a goal and the stages that lead to it. ${hint}</p>${list}`;
  }

  refreshLearn() {
    if (!this.learnOpen) return;
    const g = this.game;
    const sig = `${g.pos.id}|${g.pos.topId}|${this.learnTab}|${this.openSys}|${g.mode}`;
    if (sig === this.learnSig) return;
    this.learnSig = sig;
    if (this.learnTab === 'sys') {
      $('learnBody').innerHTML = this.systemsHtml();
      return;
    }
    const P = POSES[g.pos.id];
    const info = g.positionText();
    const link = (v, fallback) =>
      v
        ? `<a href="${v.url}" target="_blank" rel="noopener"><b>Watch:</b> ${v.title}<small>${v.channel} on YouTube</small></a>`
        : `<a href="${searchUrl(fallback)}" target="_blank" rel="noopener"><b>Find videos:</b> ${fallback}<small>YouTube search</small></a>`;
    const techs = g.available(PLAYER);
    const here = SYSTEMS.filter((s) => techs.some((t) => (SYSTEMS_OF[t.id] || []).includes(s)));
    const chips = here.length ? `<div class="chips"><span>Systems in reach</span>${here.map((s) => `<button data-sys="${s.id}">${s.name}</button>`).join('')}</div>` : '';
    const rows = techs
      .map(
        (t) => `<div class="ltech"><h5>${t.name}<span>${KIND_LABEL[t.kind]}</span></h5>
        <ol>${t.say.map((x) => `<li>${x}</li>`).join('')}</ol>
        <p>Leads to <b>${POSES[t.to].label}</b>${t.kind === 'sub' ? '' : t.ends === 'top' ? ', with you on top' : ', with you underneath'}.${(SYSTEMS_OF[t.id] || []).length ? ` Part of ${SYSTEMS_OF[t.id].map((s) => s.name).join(', ')}.` : ''}
        ${t.kind === 'sub' && VIDEOS[t.to] ? `<a href="${VIDEOS[t.to].url}" target="_blank" rel="noopener">Watch: ${VIDEOS[t.to].channel}</a>` : `<a href="${searchUrl(t.name)}" target="_blank" rel="noopener">Find videos</a>`}</p></div>`,
      )
      .join('');
    $('learnBody').innerHTML = `<h4>${P.label}<span>${info.detail}</span></h4>
      <p class="about">${P.about}</p>
      ${link(VIDEOS[g.pos.id], P.label)}
      ${chips}
      <h6>What you can do from here</h6>${rows || '<p class="about">Nothing: it is the opponent who has the options here.</p>'}`;
    $('learnBody').scrollTop = 0;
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
    $('hud').inert = false;
    this.toggleTree(false);
    this.toggleLearn(false);
    document.body.classList.add('review');
    $('result').classList.add('hidden');
    $('review').classList.remove('hidden');
    $('reviewBar').classList.remove('hidden');
    $('tags').classList.toggle('hidden', !this.view.tags);
    const f = this.final;
    $('revSummary').textContent = f ? `${f.title}. ${f.detail} Click any step, or use the arrow keys.` : 'Click any step, or use the arrow keys.';
    this.actSig = 'x';
    this.reviewSelect(0);
    $('revPlay').focus();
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
    $('revPrev').disabled = this.sel === 0;
    $('revNext').disabled = this.sel === h.length - 1;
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
    $('hud').inert = true;
    $('result').classList.remove('hidden');
    $('btnReview').focus();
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
    const show = this.view.threats && g.live;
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

  watchDemo() {
    this.game.startDemo();
    this.watchingDemo = true;
    $('menu').classList.add('hidden');
    $('leaveDemo').classList.remove('hidden');
    $('leaveDemo').focus();
  }

  showMenu() {
    const wasDemo = this.watchingDemo;
    this.watchingDemo = false;
    this.final = null;
    this.manualPause = false;
    this.setPanel(null);
    $('leaveDemo').classList.add('hidden');
    if (this.reviewing) this.exitReview();
    $('turn').classList.add('hidden');
    $('paused').classList.add('hidden');
    $('tags').classList.add('hidden');
    this.game.startDemo();
    $('menu').classList.remove('hidden');
    $('result').classList.add('hidden');
    $('hud').classList.add('hidden');
    $(wasDemo ? 'watchDemo' : 'btnStart').focus({ preventScroll: true });
  }

  startMatch() {
    if (this.reviewing) this.exitReview();
    this.watchingDemo = false;
    this.manualPause = false;
    this.setPanel(null);
    $('hud').inert = false;
    $('menu').classList.add('hidden');
    $('result').classList.add('hidden');
    $('hud').classList.remove('hidden');
    $('log').innerHTML = '';
    this.sig = '';
    this.ladderSig = '';
    this.actSig = 'x';
    this.threatSig = 'x';
    this.final = null;
    this.resultShown = false;
    this.shownPts = [0, 0];
    for (const id of ['p0', 'p1']) {
      $(id).textContent = '0';
      $(id).classList.remove('pop');
    }
    this.game.start({ ...this.opts, turns: this.opts.duration === 120 ? 16 : 30 });
    if (this.onStart) this.onStart();
    this.lastEvent = 0;
    this.lastFlash = this.game.flashSeq;
    const drill = this.opts.mode === 'drill';
    $('drillTools').classList.toggle('hidden', !drill);
    document.body.classList.toggle('drilling', drill);
    $('clock').classList.toggle('drill', drill);
    $('clock').classList.remove('late');
    this.syncPause();
    $('n1').textContent = 'Opponent';
    $('b1').textContent = `Blue gi · ${BELTS[this.opts.belt].name.toLowerCase()} belt`;
  }

  buildActions() {
    const g = this.game;
    const box = $('actions');
    const techs = g.available(PLAYER);
    box.innerHTML = '';
    this.techButtons = [];
    const h = document.createElement('h3');
    h.innerHTML = `<span id="actHead">Your techniques</span> <em id="counterTag"></em>`;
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
      const b = { el, tech, pct: el.querySelector('.tc') };
      el.onfocus = el.onpointerenter = () => {
        const all = this.restButton ? [...this.techButtons, this.restButton] : this.techButtons;
        const i = all.indexOf(b);
        if (i >= 0) this.hi = i;
      };
      return b;
    };
    techs.forEach((t, i) => this.techButtons.push(add(t, i < 9 ? i + 1 : i === 9 ? 0 : '')));
    this.restButton = g.live ? add(REST, 'R') : null;
    this.hi = 0;
    this.infoSig = '';
    box.scrollTop = 0;
    this.refreshActions();
  }

  refreshActions() {
    const g = this.game;
    const can = !g.paused && g.canAct(PLAYER);
    const S = g.side[PLAYER];
    for (const b of this.techButtons) {
      b.el.disabled = !can || (g.live && S.stamina < b.tech.cost);
      if (g.live) {
        const p = Math.round(g.chance(PLAYER, b.tech) * 100);
        if (b.shown !== p) {
          b.shown = p;
          b.pct.textContent = `${p}%`;
          b.el.style.setProperty('--p', `${p}%`);
        }
      }
    }
    if (this.restButton) this.restButton.el.disabled = !can;
    const all = this.restButton ? [...this.techButtons, this.restButton] : this.techButtons;
    all.forEach((b, i) => b.el.classList.toggle('hi', i === this.hi));
    const head = $('actHead');
    if (head) head.textContent = g.mode !== 'turns' ? 'Your techniques' : g.turn === PLAYER ? 'Your turn: choose a technique' : "Opponent's turn";
    this.refreshInfo(all[this.hi]);
    const tag = $('counterTag');
    if (tag) tag.textContent = g.counter && g.counter.fid === PLAYER ? 'Counter window +10%' : S.braced ? 'Based' : '';
  }

  // What the highlighted technique is, step by step, and where it leads.
  refreshInfo(b) {
    const g = this.game;
    const el = $('techInfo');
    // only while you are choosing, so it never sits under the prompts
    const show = b && g.canAct(PLAYER) && !g.paused;
    const sig = show ? `${b.tech.id}|${g.pos.id}|${g.pos.topId}` : '';
    if (sig === this.infoSig) return;
    this.infoSig = sig;
    el.classList.toggle('hidden', !show);
    if (!show) return;
    const t = b.tech;
    if (t.kind === 'rest') {
      el.innerHTML = `<h5>${t.name}</h5><p>Take a breath and set your base. You recover 14 stamina, and the opponent's next attack on you is 15% less likely to work.</p>`;
      return;
    }
    const pts = g.pointsFor(PLAYER, t);
    const where = t.kind === 'sub' ? 'A submission: win the fight for the finish and the match is over.' : `Leads to <b>${POSES[t.to].label}</b>, with you ${t.ends === 'top' ? 'on top' : 'underneath'}.`;
    el.innerHTML = `<h5>${t.name}<span>${KIND_LABEL[t.kind]}</span></h5>
      <ol>${t.say.map((x) => `<li>${x}</li>`).join('')}</ol>
      <p>${where}${pts.length ? ` Scores ${pts.map(([l, n]) => `${l.toLowerCase()} +${n}`).join(', ')}.` : ''}</p>`;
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
      // the ladder scrolls on short screens: keep the current rung in view
      if (id === base && el.offsetParent) el.scrollIntoView({ block: 'nearest' });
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
    } else if (g.mode === 'turns') {
      $('clock').innerHTML = `<small>TURN</small>${Math.min(g.turnNo, g.turnsTotal)}<small>of ${g.turnsTotal}</small>`;
      $('clock').classList.toggle('late', g.turnsTotal - g.turnNo < 3);
    } else {
      $('clock').textContent = 'DRILL';
    }
    const turnEl = $('turn');
    const showTurn = g.mode === 'turns' && g.phase === 'idle';
    turnEl.classList.toggle('hidden', !showTurn);
    if (showTurn) {
      turnEl.className = g.turn === PLAYER ? 'you' : 'opp';
      turnEl.textContent = g.turn === PLAYER ? 'Your turn' : "Opponent's turn";
    }
    if (g.mode === 'drill') {
      const idle = g.phase === 'idle' && !g.paused;
      $('jumpPos').disabled = !idle;
      $('btnSwitch').disabled = $('btnStand').disabled = !idle || g.pos.id === 'standing';
    }
    this.refreshLearn();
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
    const btns = $('promptBtns');
    let psig = '';
    if (g.phase === 'windup' && g.w.react) {
      // turn by turn: no clock, just a decision
      prompt.className = 'glass defend';
      $('promptTitle').textContent = `Incoming: ${g.w.tech.name}`;
      $('promptText').innerHTML = `${Math.round(g.w.p * 100)}% to land as it stands. Defending takes 22% off and costs 3 stamina.`;
      $('promptBar').style.width = '100%';
      psig = 'react';
      if (this.promptSig !== psig) btns.innerHTML = '<button data-react="defend"><kbd>Space</kbd> Defend</button><button data-react="let"><kbd>Enter</kbd> Save your energy</button>';
    } else if (g.phase === 'windup' && g.w.fid === OPP && g.live) {
      prompt.className = g.w.defended ? 'glass defend safe' : 'glass defend';
      $('promptTitle').textContent = g.w.defended ? 'Defending' : `Incoming: ${g.w.tech.name}`;
      $('promptText').innerHTML = g.w.defended ? 'You saw it coming' : g.mode === 'turns' ? 'Here it comes' : 'Tap here or press <kbd>Space</kbd> to defend';
      $('promptBar').style.width = `${Math.max(0, 1 - g.w.t / g.w.dur) * 100}%`;
    } else if ((g.phase === 'sub' || g.phase === 'hold') && g.sub) {
      const atk = g.sub.fid === PLAYER;
      prompt.className = `glass ${atk ? 'attack' : 'danger'}${g.sub.pulse > 0.5 ? ' pulse' : ''}`;
      $('promptTitle').textContent = g.sub.tech.name;
      if (g.mode === 'turns') {
        const last = g.sub.last;
        const said = last ? `You went ${last.mine}, they went ${last.theirs}. ` : '';
        $('promptText').innerHTML = `${said}Round ${Math.min(g.sub.round, g.sub.rounds)} of ${g.sub.rounds}: ${atk ? 'fill the bar to finish' : 'empty the bar to escape'}.`;
        psig = 'effort';
        if (this.promptSig !== psig) btns.innerHTML = '<button data-effort="explode"><kbd>1</kbd> Explode <small>10 stamina</small></button><button data-effort="steady"><kbd>2</kbd> Steady <small>4 stamina</small></button>';
      } else {
        $('promptText').innerHTML =
          g.mode === 'drill'
            ? 'Applying the finish'
            : `Tap here or press <kbd>Space</kbd> repeatedly to ${atk ? 'finish it' : 'escape'} &nbsp;·&nbsp; ${Math.max(0, Math.ceil(SUB_LIMIT - g.sub.t))}s`;
      }
      $('promptBar').style.width = `${Math.max(0, Math.min(100, g.sub.meter))}%`;
    } else {
      prompt.className = 'glass hidden';
    }
    if (!psig && this.promptSig) btns.innerHTML = '';
    this.promptSig = psig;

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
            ? `By submission: ${r.detail}, ${g.mode === 'turns' ? `on turn ${g.turnNo} of ${g.turnsTotal}` : `with ${this.clock(g.time)} left on the clock`}.`
            : r.method === 'Points'
              ? `On points after ${g.mode === 'turns' ? `${g.turnsTotal} turns` : this.clock(g.duration)}.`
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
    this.setPanel(null);
    $('hud').inert = true;
    $('result').classList.remove('hidden');
    $('btnReview').focus();
  }

  clock(s) {
    const t = Math.ceil(s);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  }
}

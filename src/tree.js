import { posInfo, PLAYER } from './game.js';

// The match drawn as a decision tree: a trunk of positions, and at every
// decision the options that were on the table, with the one taken and how it
// turned out. Plus an advantage graph across the whole match.

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const clock = (s) => {
  if (s === null || s === undefined) return '';
  const t = Math.ceil(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function nodeHtml(pos) {
  const p = posInfo(pos);
  return `<div class="tnode ${p.who}${p.sub ? ' sub' : ''}"><i></i><b>${esc(p.label)}</b><span>${esc(p.detail)}</span></div>`;
}

function outcome(e) {
  if (e.pending) return ['wait', 'in progress'];
  if (e.timeout) return ['fail', 'time ran out'];
  if (e.type === 'rest') return ['ok', 'recovered stamina'];
  if (e.success) return ['ok', e.points ? `landed · +${e.points}` : 'landed'];
  if (e.fid === PLAYER) return ['fail', 'shut down'];
  return ['fail', e.defended ? 'you read it and defended' : 'defended'];
}

function stepHtml(e, i, selected) {
  const who = e.fid === PLAYER ? 'you' : 'opp';
  const name = e.fid === PLAYER ? 'You' : 'Opponent';
  if (e.type === 'end') {
    const text = e.result === 'draw' ? 'Draw' : `${e.fid === PLAYER ? 'You win' : 'Opponent wins'} on points`;
    return `<div class="tstep end${selected ? ' sel' : ''}" data-i="${i}"><div class="thead"><b>Time</b><time>0:00</time></div><ul><li class="pick ok"><span>${text}</span><strong>${e.score[0]} – ${e.score[1]}</strong></li></ul></div>`;
  }
  if (e.type === 'subEnd') {
    const tap = e.result === 'tap';
    const tapText = e.fid === PLAYER ? 'Opponent taps: you win' : 'You tap';
    const outText = e.result === 'timeout' ? 'Grip burns out, they slip free' : e.fid === PLAYER ? 'Opponent escapes' : 'You escape';
    return `<div class="tstep ${who} sub${selected ? ' sel' : ''}" data-i="${i}">
      <div class="thead"><b>${esc(e.name)}</b><em>the finish</em><time>${e.turn ? `turn ${e.turn}` : clock(e.clock)}</time></div>
      <ul><li class="${tap ? `pick ${e.fid === PLAYER ? 'ok' : 'fail'}` : ''}"><span>Tap</span>${tap ? `<strong>${tapText}</strong>` : ''}</li>
      <li class="${tap ? '' : `pick ${e.fid === PLAYER ? 'fail' : 'ok'}`}"><span>Escape</span>${tap ? '' : `<strong>${outText}</strong>`}</li></ul></div>`;
  }
  if (e.type === 'rest') {
    // resting is not much of a fork in the road: one line is enough
    return `<div class="tstep ${who} rest${selected ? ' sel' : ''}" data-i="${i}"><div class="thead"><b>${name}</b><em>${e.fid === PLAYER ? 'breathe and base' : 'breathes and bases'}</em><time>${e.turn ? `turn ${e.turn}` : clock(e.clock)}</time></div></div>`;
  }
  const [cls, text] = outcome(e);
  const rows = [];
  const chosen = e.techId;
  for (const o of e.options) {
    const pick = o.id === chosen;
    const pct = o.chance === null ? '' : `<em>${Math.round(o.chance * 100)}%</em>`;
    const tag = o.kind === 'sub' ? '<u class="sub">sub</u>' : o.pts ? `<u>+${o.pts}</u>` : '';
    rows.push(`<li class="${pick ? `pick ${cls}` : ''}"><span>${esc(o.name)}</span>${tag}${pct}${pick ? `<strong>${cls === 'ok' ? '✓' : cls === 'fail' ? '✗' : '…'} ${text}</strong>` : ''}</li>`);
  }
  return `<div class="tstep ${who}${selected ? ' sel' : ''}" data-i="${i}">
    <div class="thead"><b>${name}</b><em>${e.fid === PLAYER ? 'choose' : 'chooses'}</em><time>${e.turn ? `turn ${e.turn}` : clock(e.clock)}</time></div>
    <ul>${rows.join('')}</ul></div>`;
}

export function treeHtml(history, selected = -1) {
  if (!history.length) return '<p class="tempty">Nothing has happened yet. Every decision will be mapped here.</p>';
  let html = '';
  let key = '';
  history.forEach((e, i) => {
    const k = `${e.from.id}|${e.from.topId}`;
    if (k !== key) {
      html += nodeHtml(e.from);
      key = k;
    }
    html += stepHtml(e, i, i === selected);
    if (e.to) {
      const k2 = `${e.to.id}|${e.to.topId}`;
      if (k2 !== key && i === history.length - 1) html += nodeHtml(e.to);
    }
  });
  return html;
}

// Advantage over the match from the player's side: above the line you hold
// the better position, below it the opponent does.
export function graphSvg(history, width, selected = -1) {
  const h = 86;
  const n = history.length;
  if (!n) return '';
  const pad = 10;
  const x = (i) => pad + ((width - pad * 2) * i) / Math.max(1, n);
  // scale to the match: a scrappy even match still shows its swings
  const top = Math.max(3, ...history.map((e) => Math.abs(e.adv)));
  const y = (a) => h / 2 - (a / top) * (h / 2 - 14);
  let path = `M ${x(0)} ${y(0)}`;
  let prev = 0;
  const dots = [];
  history.forEach((e, i) => {
    path += ` L ${x(i + 1)} ${y(prev)} L ${x(i + 1)} ${y(e.adv)}`;
    const who = e.fid === PLAYER ? 'you' : 'opp';
    const ok = e.type === 'subEnd' ? e.result === 'tap' : e.success;
    dots.push(`<circle class="${who}${ok ? ' ok' : ''}${i === selected ? ' sel' : ''}" data-i="${i}" cx="${x(i + 1)}" cy="${y(e.adv)}" r="${i === selected ? 5.5 : 3.6}"><title>${e.n}. ${esc(e.name)}</title></circle>`);
    prev = e.adv;
  });
  const area = `${path} L ${x(n)} ${h / 2} L ${x(0)} ${h / 2} Z`;
  return `<svg viewBox="0 0 ${width} ${h}" width="${width}" height="${h}">
    <defs><clipPath id="gTop"><rect x="0" y="0" width="${width}" height="${h / 2}"/></clipPath><clipPath id="gBot"><rect x="0" y="${h / 2}" width="${width}" height="${h / 2}"/></clipPath></defs>
    <path d="${area}" class="fill you" clip-path="url(#gTop)"/><path d="${area}" class="fill opp" clip-path="url(#gBot)"/>
    <line x1="${pad}" x2="${width - pad}" y1="${h / 2}" y2="${h / 2}" class="axis"/>
    <path d="${path}" class="line"/>${dots.join('')}
    <text x="${pad}" y="11" class="lab you">you ahead</text><text x="${pad}" y="${h - 4}" class="lab opp">opponent ahead</text></svg>`;
}

import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const form = $('setupForm');
const controls = $('controlsDialog');
const modeInfo = {
  spar: ['Roll in real time. Win by points or submission.', 'Start sparring'],
  turns: ['Take turns choosing techniques at your own pace.', 'Start turn by turn'],
  drill: ['Explore positions freely. Every technique lands.', 'Start drilling'],
};

function updateSetup() {
  const mode = form.elements.mode.value;
  const [description, action] = modeInfo[mode];
  $('modeHelp').textContent = description;
  $('btnStart').firstElementChild.textContent = action;
  $('styleField').hidden = mode === 'drill';
  $('lengthField').hidden = mode === 'drill';
  $('lengthLabel').textContent = mode === 'turns' ? 'Turn limit' : 'Match length';
  const lengths = mode === 'turns' ? ['16 turns', '30 turns'] : ['2 min', '5 min'];
  document.querySelectorAll('[data-length]').forEach((label, i) => { label.textContent = lengths[i]; });
}

function updateSound() {
  const button = $('setupSound');
  button.querySelector('use').setAttribute('href', sound.muted ? '#i-mute' : '#i-sound');
  button.querySelector('span').textContent = sound.muted ? 'Sound off' : 'Sound on';
  button.setAttribute('aria-pressed', String(!sound.muted));
  $('btnSound').textContent = sound.muted ? 'Sound off' : 'Sound on';
  $('btnSound').setAttribute('aria-pressed', String(!sound.muted));
}

let loading = false;
let loadFailed = false;
async function enterDojo(demo) {
  if (loading) return;
  if (loadFailed) { location.reload(); return; }
  loading = true;
  const button = demo ? $('watchDemo') : $('btnStart');
  const values = new FormData(form);
  $('menu').inert = true;
  form.setAttribute('aria-busy', 'true');
  $('btnStart').disabled = $('watchDemo').disabled = true;
  $('setupStatus').textContent = 'Opening the 3D dojo…';
  try {
    sound.unlock();
    const { ui } = await import('./main.js');
    if (demo) {
      ui.watchDemo();
    } else {
      ui.opts = { mode: values.get('mode'), belt: values.get('belt'), style: values.get('style'), duration: Number(values.get('duration')) };
      ui.startMatch();
    }
    $('setupStatus').textContent = '';
  } catch (error) {
    console.error('Unable to open the dojo', error);
    loadFailed = true;
    $('setupStatus').textContent = 'The 3D dojo could not load. Check that WebGL is enabled, then reload to try again.';
    $('btnStart').firstElementChild.textContent = 'Reload simulator';
  } finally {
    loading = false;
    $('menu').inert = false;
    form.removeAttribute('aria-busy');
    $('btnStart').disabled = $('watchDemo').disabled = false;
    if (loadFailed) button.focus();
  }
}

form.addEventListener('change', (event) => {
  if (!loadFailed && event.target.name === 'mode') updateSetup();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  enterDojo(false);
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.target === document.body && !event.repeat && !controls.open && !$('menu').classList.contains('hidden')) {
    event.preventDefault();
    form.requestSubmit();
  }
});
$('watchDemo').onclick = () => enterDojo(true);
$('openControls').onclick = () => controls.showModal();
$('closeControls').onclick = () => controls.close();
controls.addEventListener('click', (event) => {
  if (event.target !== controls) return;
  const rect = controls.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) controls.close();
});
$('setupSound').onclick = $('btnSound').onclick = () => {
  sound.setMuted(!sound.muted);
  updateSound();
};
updateSetup();
updateSound();

const params = new URLSearchParams(location.search);
if (params.has('sheet') || params.has('story')) {
  $('menu').classList.add('hidden');
  import('./main.js');
}

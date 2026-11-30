// State and flow for the call-link prototype. Screens live in screens.js.
const STEPS = [
  { id: 'call', host: 'call', guest: 'idle', label: 'Sasha is in a Keet call',
    say: 'Sasha, in Russia, is on a Keet call with Grandma. Mia, a cousin abroad who has never installed Keet, should join.' },
  { id: 'share', host: 'share', guest: 'idle', label: 'Sasha makes a call link',
    say: 'Sasha makes a link for this call only. Anyone with it can join from a browser, and she can revoke it.' },
  { id: 'sharesheet', host: 'sharesheet', guest: 'idle', label: 'Sasha sends it by text',
    say: 'Mia has no Keet, so Sasha sends the link through an app Mia already has: here, a text message.' },
  { id: 'message', host: 'waiting', guest: 'message', label: 'Mia gets the link',
    say: 'Mia gets the link in an ordinary text message.' },
  { id: 'landing', host: 'waiting', guest: 'landing', label: 'Mia opens it in her browser',
    say: 'The page names the call and who is in it. Mia types a name. No app, no account.' },
  { id: 'permission', host: 'waiting', guest: 'permission', label: 'Mia allows camera and mic',
    say: 'Her browser asks for camera and microphone, as any web call does.' },
  { id: 'connecting', host: 'waiting', guest: 'connecting', label: 'The call connects',
    say: 'The browser connects to Sasha and Grandma device to device. An introducer only passes addresses and drops out.' },
  { id: 'incall', host: 'incall', guest: 'incall', label: 'Mia is in the call',
    say: 'Mia is in the call. Try the network panel: block direct connections, or make the signal poor.' },
  { id: 'after', host: 'after', guest: 'after', label: 'Mia leaves, Keet is offered',
    say: 'Only after the call is Mia offered the app, with the call and the group carried over.' },
  { id: 'store', host: 'after', guest: 'store', label: 'Mia installs Keet',
    say: 'Mia installs Keet.' },
  { id: 'welcome', host: 'welcome', guest: 'welcome', label: 'Mia is a Keet user',
    say: 'Her name, the group and the call are already there. One call turned a guest into a user.' },
];

const state = { step: 0, net: 'good', direct: true, guestName: 'Mia' };
const $ = (id) => document.getElementById(id);

function go(id) {
  const i = STEPS.findIndex((s) => s.id === id);
  if (i < 0) return;
  const name = $('gname');
  if (name && name.value.trim()) state.guestName = name.value.trim();
  if (id === 'call') state.net = 'good';
  state.step = i;
  render();
  if (id === 'connecting') setTimeout(() => state.step === i && go('incall'), state.direct ? 1400 : 2600);
  if (id === 'store') {
    requestAnimationFrame(() => requestAnimationFrame(() => { const p = $('prog'); if (p) p.style.width = '100%'; }));
    setTimeout(() => state.step === i && go('welcome'), 1800);
  }
}

function render() {
  const s = STEPS[state.step];
  $('host').innerHTML = Host[s.host](state);
  $('guest').innerHTML = Guest[s.guest](state);
  $('narration').textContent = s.say;
  const live = s.id === 'incall';
  $('path').textContent = live ? pathLine(state)
    : s.id === 'connecting' || s.id === 'landing' || s.id === 'permission'
      ? (state.direct ? 'Mia’s network allows direct connections.' : 'Mia’s carrier blocks direct connections.')
      : '';
  document.querySelectorAll('.seg button').forEach((b) => {
    b.classList.toggle('on', b.dataset.net === state.net);
    b.disabled = !live;
    b.style.opacity = live ? 1 : 0.5;
  });
  $('steps').innerHTML = STEPS.map((x, i) =>
    `<div class="${i < state.step ? 'done' : i === state.step ? 'now' : ''}">${i === state.step ? '▶ ' : ''}${x.label}</div>`).join('');
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-go]');
  if (t) { e.preventDefault(); go(t.dataset.go); return; }
  const n = e.target.closest('[data-net]');
  if (n && !n.disabled) { state.net = n.dataset.net; render(); }
});
$('direct').addEventListener('change', (e) => { state.direct = e.target.checked; render(); });
$('reset').addEventListener('click', () => { state.direct = true; $('direct').checked = true; go('call'); });
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight' && state.step < STEPS.length - 1) go(STEPS[state.step + 1].id);
  if (e.key === 'ArrowLeft' && state.step > 0) go(STEPS[state.step - 1].id);
});
render();

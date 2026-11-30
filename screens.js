// Screen templates for the two phones. Each takes the state and returns HTML.
const C = { sasha: '#3a6ea5', gran: '#8a5a9e', mia: '#b5673b' };
const LINK = 'keet.io/c/family-7f3k';

function tile(name, color, cls = 'live', label = name) {
  return `<div class="tile ${cls}" style="background:${color}">
    <div class="face">${name[0]}</div><span>${label}</span></div>`;
}
function wave() { return `<div class="wave">${'<i></i>'.repeat(5).replace(/<i>/g, (m, i) => m)}</div>`; }
function bar(left, right = '9:41') { return `<div class="bar"><span>${right}</span><span>${left}</span></div>`; }

function videoClass(s) { return s.net === 'bad' ? 'off' : s.net === 'poor' ? 'live blur' : 'live'; }
function callBanner(s, other) {
  if (s.net === 'bad') return other
    ? `<div class="banner">Mia's connection is weak, so her video is paused. You can still hear her. ${wave()}</div>`
    : `<div class="banner">Video paused to keep your call going. Sound continues. ${wave()}</div>`;
  if (s.net === 'poor') return `<div class="banner">${other ? 'Mia’s connection is weak: lower video quality' : 'Weak connection: lower video quality'}</div>`;
  return '';
}
function pathLine(s) {
  return s.direct ? 'Connected directly, device to device'
    : 'Connected through a blind relay. It carries encrypted data and cannot see or hear the call.';
}

const Host = {
  call: (s) => `${bar('Keet')}<div class="title">Family · call</div>
    <div class="body"><div class="tiles">${tile('Sasha', C.sasha, 'live', 'You')}${tile('Grandma', C.gran)}</div>
    <p class="note">Mia doesn't have Keet. Invite her anyway.</p></div>
    <div class="foot"><button class="primary" data-go="share">Invite to this call</button></div>`,
  share: () => `${bar('Keet')}<div class="title">Invite to this call</div>
    <div class="body"><div class="sheet">
      <p><b>Call link</b></p><div class="link">${LINK}</div>
      <p class="note">Anyone with this link can join this call only, from a browser, without installing Keet or making an account. You can revoke it at any time.</p>
    </div></div>
    <div class="foot"><button class="secondary" data-go="call">Cancel</button><button class="primary" data-go="sharesheet">Share link</button></div>`,
  sharesheet: () => `${bar('Keet')}<div class="title">Invite to this call</div>
    <div class="body"><div class="sheet"><div class="link">${LINK}</div></div>
    <div class="sheet"><p><b>Share with</b></p>
      <p class="note">Mia isn't on Keet, so the link goes through an app she already has.</p>
      <div class="foot" style="padding:8px 0 0;flex-direction:column;gap:8px">
        <button class="primary" data-go="message">Messages · Mia</button>
        <button class="secondary">Mail</button>
        <button class="secondary">Copy link</button>
      </div></div></div>`,
  waiting: () => `${bar('Keet')}<div class="title">Family · call</div>
    <div class="body"><div class="tiles">${tile('Sasha', C.sasha, 'live', 'You')}${tile('Grandma', C.gran)}</div>
    <div class="toast">Link sent to Mia by text message. She can open it in her browser.</div></div>`,
  incall: (s) => `${bar('Keet')}<div class="title">Family · call</div>
    <div class="body">${callBanner(s, true)}<div class="tiles">${tile('Sasha', C.sasha, 'live', 'You')}${tile('Grandma', C.gran)}
    ${tile('Mia', C.mia, videoClass(s), 'Mia · guest')}</div>
    <p class="note">Mia joined from a browser.</p></div>
    <div class="foot"><button class="danger" disabled style="opacity:.5">Leave</button></div>`,
  after: () => `${bar('Keet')}<div class="title">Family · call</div>
    <div class="body"><div class="tiles">${tile('Sasha', C.sasha, 'live', 'You')}${tile('Grandma', C.gran)}</div>
    <div class="toast">Mia left the call.</div></div>`,
  welcome: () => `${bar('Keet')}<div class="title">Family</div>
    <div class="body"><div class="toast">Mia is now on Keet. Your call with her is in the chat.</div>
    <div class="sheet"><p><b>Mia</b> joined Family</p><p class="note">Call · 4 min · you, Grandma and Mia</p></div></div>`,
};

const Guest = {
  idle: () => `<div class="screen web" style="border-radius:0">${bar('')}
    <div class="body" style="justify-content:center;align-items:center"><p class="note">Mia's phone. No Keet installed.</p></div></div>`,
  message: () => `<div class="screen web" style="border-radius:0">${bar('Messages')}<div class="title">Sasha</div>
    <div class="body"><div class="bubble">Grandma and I are on a call, join us!</div>
    <div class="bubble"><a data-go="landing">${LINK}</a></div></div></div>`,
  landing: (s) => `<div class="screen web" style="border-radius:0">${bar('Browser')}<div class="url">${LINK}</div>
    <div class="body"><div class="card"><p class="note">Sasha invited you to a call</p>
      <p style="font-size:20px;font-weight:700">Family</p>
      <p class="note">Sasha and Grandma are in the call</p></div>
    <label class="note" for="gname">Your name</label>
    <input type="text" id="gname" value="${s.guestName}" placeholder="What should they call you?">
    <p class="note">No app and no account. Your call is encrypted between the devices in it, so nobody, including Keet, can listen in.</p></div>
    <div class="foot"><button class="primary" data-go="permission">Join call</button></div></div>`,
  permission: (s) => Guest.landing(s).replace(/<\/div>$/, '') + `<div class="prompt"><div class="card">
      <p><b>keet.io wants to use your camera and microphone</b></p>
      <div class="foot" style="padding:8px 0 0"><button class="secondary" style="color:#fff">Block</button><button class="primary" data-go="connecting">Allow</button></div>
    </div></div></div>`,
  connecting: (s) => `<div class="screen web" style="border-radius:0">${bar('Browser')}<div class="url">${LINK}</div>
    <div class="body" style="justify-content:center;text-align:center"><p style="font-weight:600">Connecting to Sasha and Grandma…</p>
    <p class="note">${s.direct ? 'Trying a direct connection' : 'Direct connection blocked by your network. Trying a blind relay.'}</p></div></div>`,
  incall: (s) => `<div class="screen" style="border-radius:0">${bar('Browser · call')}<div class="title">Family</div>
    <div class="body">${callBanner(s)}<div class="tiles">${tile('Mia', C.mia, videoClass(s), 'You')}${tile('Sasha', C.sasha)}${tile('Grandma', C.gran)}</div>
    <p class="note">${pathLine(s)}</p></div>
    <div class="foot"><button class="danger" data-go="after">Leave call</button></div></div>`,
  after: (s) => `<div class="screen web" style="border-radius:0">${bar('Browser')}<div class="url">${LINK}</div>
    <div class="body"><div class="card"><p style="font-size:18px;font-weight:700">Keep talking with Sasha and Grandma</p>
      <p class="note">Get Keet and this call, your name and the group come with you. Still no account and no phone number.</p></div></div>
    <div class="foot"><button class="secondary" data-go="landing">Not now</button><button class="primary" data-go="store">Get Keet</button></div></div>`,
  store: () => `<div class="screen web" style="border-radius:0">${bar('App store')}<div class="title">Keet</div>
    <div class="body"><p class="note">Installing…</p><div class="bar-progress"><i id="prog"></i></div></div></div>`,
  welcome: (s) => `${bar('Keet')}<div class="title">Welcome, ${s.guestName || 'Mia'}</div>
    <div class="body"><div class="toast">You're in. Nothing to sign up for.</div>
    <div class="sheet"><p><b>Family</b></p><p class="note">Call · 4 min · Sasha, Grandma and you</p><p class="note">Sasha and Grandma are in your contacts.</p></div></div>
    <div class="foot"><button class="primary">Open chat</button></div>`,
};

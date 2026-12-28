'use strict';
const get = selector => document.querySelector(selector);
const frame = get('iframe');
const home = 'https://discord.com/channels/@me';
let manual = Number(localStorage.scale) || 0;
let timer;

function resize(delta = 0) {
  const width = get('main').clientWidth;
  const auto = Math.min(100, Math.max(50, Math.floor(width / 7.6)));
  if (delta) manual = Math.min(120, Math.max(40, (manual || auto) + delta));
  const percent = manual || auto;
  localStorage.scale = manual;
  get('#reset').textContent = percent + '%';
  get('#less').disabled = percent <= 40;
  get('#more').disabled = percent >= 120;
  const factor = percent / 100;
  frame.style.transform = 'scale(' + factor + ')';
  frame.style.width = Math.max(720, Math.floor(width / factor)) + 'px';
  frame.style.height = Math.floor(get('main').clientHeight / factor) + 'px';
}

function showError(key) {
  failure = key;
  renderStatus();
}

function openChats() {
  clearTimeout(timer);
  frame.hidden = true;
  get('section').hidden = false;
  failure = null;
  renderStatus();
  timer = setTimeout(() => showError('network'), 15000);
  frame.src = home;
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id !== chrome.runtime.id || sender.origin !== 'https://discord.com' ||
      message.type !== 'panel-document-ready') return;
  clearTimeout(timer);
  get('section').hidden = true;
  frame.hidden = false;
  resize();
});
new ResizeObserver(() => resize()).observe(get('main'));
get('#less').onclick = () => resize(-5);
get('#more').onclick = () => resize(5);
get('#reset').onclick = () => { manual = 0; resize(); };
get('#home').onclick = openChats;
get('#reload').onclick = () => location.reload();
get('#popup').onclick = () => chrome.windows.create({url:home,type:'popup',width:960,height:800});

// Scope the framing exception to this extension and Discord's web app routes.
async function start() {
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds:[1],
    addRules:[{
      id:1,
      action:{type:'modifyHeaders',responseHeaders:[{header:'x-frame-options',operation:'remove'}]},
      condition:{
        initiatorDomains:[chrome.runtime.id],
        regexFilter:'^https://discord[.]com/(channels/|login([/?#]|$)|app([/?#]|$))',
        resourceTypes:['sub_frame']
      }
    }]
  });
  openChats();
}
start().catch(() => showError('permissions'));

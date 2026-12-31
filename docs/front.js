'use strict';
const byId = id => document.getElementById(id);
const menu = document.querySelector('.menu');
const links = byId('links');
function toggleMenu(show) {
  links.classList.toggle('visible', show);
  menu.setAttribute('aria-expanded', String(show));
}
document.documentElement.classList.add('js');
menu.hidden = false;
menu.addEventListener('click', () => toggleMenu(!links.classList.contains('visible')));
links.addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('visible')) {
    toggleMenu(false);
    menu.focus();
  }
});

const gallery = {
  campaign: [byId('shot').alt, byId('caption').textContent],
  squads: ['Raven mechanized infantry squad and its BTR-80 in the Squad Designer',
    'Choose soldiers, assign a vehicle and give the squad its own name and insignia. Equipment depends on your research.'],
  research: ['Ukrainian tank research tree with the T-64A selected',
    'Trace the equipment you need back through the tree. Choose three ground projects and two air projects to research at once.'],
  air: ['A MiG-29 selected for patrol over friendly territory',
    'Choose a flight, check its loadout and plot a route. A patrol can intercept incoming aircraft before they reach a target.'],
  brigades: ['Composition limits for an armored brigade and a deployment preview at Kyiv',
    'Compare the limits of each brigade type, choose a role for your force and fill the available slots from national reserves.']
};
const controls = [...document.querySelectorAll('[data-view]')];
const viewer = byId('viewer');
function selectShot(button) {
  const name = button.dataset.view;
  controls.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
  byId('shot').src = 'assets/' + name + '.webp';
  byId('open-shot').href = byId('shot').src;
  byId('shot').alt = gallery[name][0];
  byId('caption').textContent = gallery[name][1];
  byId('open-shot').setAttribute('aria-label','Enlarge ' + button.lastChild.textContent + ' screenshot');
}
controls.forEach((b,index) => {
  b.addEventListener('click', () => selectShot(b));
  b.addEventListener('keydown', event => {
    const n = { ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1 }[event.key];
    if (!n) return;
    event.preventDefault();
    const next = controls[(index + n + controls.length) % controls.length];
    next.focus();
    selectShot(next);
  });
});
byId('open-shot').addEventListener('click', e => {
  if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  byId('big-shot').src = byId('shot').src;
  byId('big-shot').alt = byId('shot').alt;
  viewer.showModal();
});
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

const form = byId('report');
const email = 'EasternFront2022@gmail.com';
const buildVersion = document.querySelector('.version').textContent.trim().replace(/^v/, '');
const statusLine = byId('status');
function prepare() {
  for (const id of ['subject', 'message']) {
    const field = byId(id);
    field.setCustomValidity(field.value.trim() ? '' : 'Please fill out this field.');
  }
  if (!form.reportValidity()) return;
  const title = '[Eastern Front ' + buildVersion + '] ' + byId('topic').value + ' — ' + byId('subject').value.trim();
  const body = ['Build ' + buildVersion + ' · Windows x64', 'Mode: ' + byId('mode').value, '', byId('message').value.trim()].join('\n').replace(/\r?\n/g, '\r\n');
  const encode = value => encodeURIComponent(value.toWellFormed ? value.toWellFormed() : value);
  return {
    text: title+'\n\n'+body,
    link: 'mailto:'+email+'?subject='+encode(title)+'&body='+encode(body)
  };
}
function manual(text) {
  byId('manual').hidden = false;
  byId('plain').value = text;
  byId('plain').focus();
  byId('plain').select();
}
form.addEventListener('input', e => {
  e.target.setCustomValidity('');
  byId('manual').hidden = true;
  statusLine.textContent = 'No email app? Copy the report into your webmail.';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const draft = prepare();
  if (!draft) return;
  if (draft.link.length > 1900) {
    statusLine.textContent = 'This draft may be too long for an email link. Copy the full text below and send it to '+email+'.';
    return manual(draft.text);
  }
  statusLine.textContent = 'Review and send the draft in your email app. If nothing opens, use Copy report.';
  window.location.href = draft.link;
});
byId('copy').addEventListener('click', async () => {
  const draft = prepare();
  if (!draft) return;
  try {
    await navigator.clipboard.writeText(draft.text);
    statusLine.textContent = 'Report copied. Paste it into an email to '+email+'.';
  } catch {
    statusLine.textContent = 'Select and copy the report below, then email it to '+email+'.';
    manual(draft.text);
  }
});
form.hidden = false;

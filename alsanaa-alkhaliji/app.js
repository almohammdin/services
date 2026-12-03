import { strings } from './strings.js';
const byId = id => document.getElementById(id);
const langs = ['ar', 'en', 'hi'];
let language = 'ar';
try { const saved = localStorage.getItem('alsanaa-language'); if (langs.includes(saved)) language = saved; } catch {}
const localized = value => Array.isArray(value) ? value[langs.indexOf(language)] ?? value[0] : value;
const t = key => localized(strings[key]);
const statuses = {};
const report = (id, key) => {
  statuses[id] = key;
  byId(id).textContent = key ? t(key) : '';
};
const categories = ['register', 'articles', 'identities', 'residencies'];
const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const maxSize = 15 * 1024 * 1024;
const ownerEmail = 'almohammdin@gmail.com';
let board, files = [], activeUser, stopBoard, session = 0;
let firebase;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function dateText(value) {
  if (!value) return t('missing');
  const date = new Date(value + 'T00:00:00Z');
  return Number.isNaN(+date) ? value : new Intl.DateTimeFormat(language, {dateStyle:'medium', timeZone:'UTC'}).format(date);
}
function daysUntil(value) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
  const values = Object.fromEntries(today.map(part => [part.type, part.value]));
  return Math.round((Date.parse(value) - Date.parse([values.year, values.month, values.day].join('-'))) / 86400000);
}
function renderBoard() {
  for (const id of ['company','alerts','tasks','dates']) byId(id).replaceChildren();
  if (!board) {
    byId('company').append(element('div', t('empty')));
    return;
  }
  const data = board.company;
  for (const [key, value] of [
    ['legalType', localized(data.legalType)], ['status',localized(data.status)], ['registered',dateText(data.registered)],
    ['city',localized(data.city)], ['capital',new Intl.NumberFormat(language,{style:'currency',currency:'SAR',maximumFractionDigits:0}).format(data.capital)],
    ['activities',localized(data.activities)]
  ]) {
    const row = element('div');
    row.append(element('dt', t(key)), element('dd', value));
    byId('company').append(row);
  }
  for (const alert of board.alerts) {
    const box = element('article', null, alert.level === 'high' ? 'alert high' : 'alert');
    box.append(element('strong', localized(alert.title)), element('p', localized(alert.detail)));
    if (typeof alert.source === 'string' && /^https:\/\/balady\.gov\.sa\//.test(alert.source)) {
      const link = element('a',t('source')); link.href = alert.source; box.append(link);
    }
    byId('alerts').append(box);
  }
  for (const task of board.tasks) {
    const row = element('tr');
    for (const key of ['task','owner','status','priority']) row.append(element('td', localized(task[key]) || t('missing')));
    byId('tasks').append(row);
  }
  for (const date of board.dates) {
    const row = element('li');
    row.append(element('strong',localized(date.title)), element('div',dateText(date.date)));
    if (date.countdown && date.date) {
      const remaining = daysUntil(date.date);
      if (Number.isFinite(remaining)) row.append(element('span', remaining === 0 ? t('dueToday') : Math.abs(remaining) + ' ' + t(remaining > 0 ? 'left' : 'late')));
    }
    byId('dates').append(row);
  }
}
function renderFiles() {
  byId('documents').replaceChildren();
  for (const category of categories) {
    const group = element('article');
    group.append(element('h3', t(category)));
    const items = element('ul');
    for (const file of files.filter(item => item.category === category)) {
      const row = element('li');
      const name = element('span', file.name); name.dir = 'auto';
      const button = element('button', t('download')); button.type = 'button';
      button.addEventListener('click', () => download(file, button));
      row.append(name, button); items.append(row);
    }
    group.append(items.childElementCount ? items : element('p',t('none')));
    byId('documents').append(group);
  }
}
function translate() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = t('brand');
  document.querySelectorAll('[data-t]').forEach(node => { node.textContent = t(node.dataset.t); });
  for (const [id, key] of Object.entries(statuses)) report(id, key);
  const select = byId('category'), selected = select.value;
  select.replaceChildren(...categories.map(category => { const option = element('option',t(category)); option.value = category; return option; }));
  if (categories.includes(selected)) select.value = selected;
  renderBoard(); renderFiles();
}
byId('language').value = language;
byId('language').addEventListener('change', event => {
  language = event.target.value;
  try { localStorage.setItem('alsanaa-language',language); } catch {}
  translate();
});
translate();
report('gate-state','loading');
function clearSession() {
  session++;
  stopBoard?.(); stopBoard = null;
  activeUser = null; board = null; files = [];
  byId('workspace').hidden = true; byId('logout').hidden = true;
  byId('admin').hidden = true; byId('gate').hidden = false;
  byId('account').textContent = '';
  byId('upload').reset(); byId('import').reset();
  report('docs-status',null); report('data-status',null);
  renderBoard(); renderFiles();
}
async function refreshFiles() {
  const current = session;
  const {storage, ref, list, getMetadata} = firebase;
  report('docs-status','loading');
  try {
    const groups = await Promise.all(categories.map(async category => {
      const results = [];
      let pageToken;
      do {
        const page = await list(ref(storage,'documents/' + category), {maxResults:100, pageToken});
        results.push(...await Promise.all(page.items.map(async item => {
          const info = await getMetadata(item);
          return { category, ref:item, name:info.customMetadata?.originalName || item.name, created:info.timeCreated };
        })));
        pageToken = page.nextPageToken;
      } while (pageToken && session === current);
      return results;
    }));
    if (session !== current) return;
    files = groups.flat().sort((a,b) => b.created.localeCompare(a.created));
    renderFiles();
    report('docs-status',null);
  } catch { if (session === current) report('docs-status','failed'); }
}
async function download(file, button) {
  if (!activeUser) return;
  const current = session;
  button.disabled = true;
  try {
    const blob = await firebase.getBlob(file.ref,maxSize);
    if (current !== session) return;
    const url = URL.createObjectURL(blob);
    const link = element('a');
    link.href = url; link.download = file.name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  } catch { if (current === session) report('docs-status','failed'); }
  finally { button.disabled = false; }
}
byId('upload').addEventListener('submit', async event => {
  event.preventDefault();
  if (!activeUser) return;
  const current = session;
  const selected = byId('file').files[0], category = byId('category').value;
  if (!selected || !categories.includes(category) || !allowedTypes.includes(selected.type) || !selected.size || selected.size > maxSize || selected.name.length > 180) {
    report('docs-status','badFile'); return;
  }
  const button = event.currentTarget.querySelector('button');
  button.disabled = true; report('docs-status','saving');
  try {
    const path = 'documents/' + category + '/' + crypto.randomUUID();
    await firebase.uploadBytes(firebase.ref(firebase.storage,path), selected, {
      contentType:selected.type, cacheControl:'private, no-store', contentDisposition:'attachment',
      customMetadata:{ originalName:selected.name }
    });
    if (current !== session) return;
    byId('file').value = '';
    await refreshFiles();
  } catch { if (current === session) report('docs-status','failed'); }
  finally { button.disabled = false; }
});
const triple = value => Array.isArray(value) && value.length === 3 && value.every(v => typeof v === 'string');
function validBoard(value) {
  const c = value?.company;
  return c && ['legalType','status','city','activities'].every(k=>triple(c[k]))
    && Number.isFinite(c.capital) && /^\d{4}-\d{2}-\d{2}$/.test(c.registered)
    && Array.isArray(value.alerts) && value.alerts.every(a=>a && ['high','medium'].includes(a.level) && triple(a.title) && triple(a.detail))
    && Array.isArray(value.tasks) && value.tasks.every(row=>row && ['task','owner','status','priority'].every(k=>triple(row[k])))
    && Array.isArray(value.dates) && value.dates.every(d=>d && triple(d.title) && (d.date === null || /^\d{4}-\d{2}-\d{2}$/.test(d.date)));
}
byId('import').addEventListener('submit', async event => {
  event.preventDefault();
  if (activeUser?.email?.toLowerCase() !== ownerEmail) return;
  const seed = byId('seed').files[0];
  let data;
  try { if (seed?.size <= 256000) data = JSON.parse(await seed.text()); } catch {}
  if (!validBoard(data)) { report('data-status','badJson'); return; }
  const current = session, button = event.currentTarget.querySelector('button');
  button.disabled = true; report('data-status','saving');
  try {
    await firebase.setDoc(firebase.boardRef,data);
    if (current === session) { byId('seed').value = ''; report('data-status','saved'); }
  } catch { if (current === session) report('data-status','failed'); }
  finally { button.disabled = false; }
});
async function init() {
  let config;
  try {
    const response = await fetch('./firebase-config.json',{cache:'no-store'});
    if (response.ok) config = await response.json();
  } catch {}
  if (!['apiKey','authDomain','projectId','appId','storageBucket'].every(key => typeof config?.[key] === 'string' && config[key])) {
    report('gate-state','unconfigured'); return;
  }
  const sdk = 'https://www.gstatic.com/firebasejs/12.7.0/';
  const [{initializeApp}, authSdk, db, storageSdk] = await Promise.all(['app','auth','firestore','storage'].map(part=>import(sdk+'firebase-'+part+'.js')));
  const app = initializeApp(config);
  const auth = authSdk.initializeAuth(app,{persistence:authSdk.inMemoryPersistence,popupRedirectResolver:authSdk.browserPopupRedirectResolver});
  const firestore = db.getFirestore(app);
  firebase = { ...storageSdk, storage:storageSdk.getStorage(app), setDoc:db.setDoc, boardRef:db.doc(firestore,'company','dashboard') };
  const provider = new authSdk.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  let rejected = false;
  byId('login').addEventListener('click',async () => {
    rejected = false;
    byId('login').disabled = true;
    try { await authSdk.signInWithPopup(auth,provider); }
    catch { report('gate-state','failed'); byId('login').disabled = false; }
  });
  byId('logout').addEventListener('click',async () => { rejected = false; clearSession(); try { await authSdk.signOut(auth); } catch { report('gate-state','failed'); } });
  authSdk.onAuthStateChanged(auth,async user => {
    clearSession();
    const current = session;
    byId('login').disabled = !!user;
    if (!user) { report('gate-state',rejected ? 'denied' : 'signIn'); return; }
    report('gate-state','loading');
    try {
      const initial = await db.getDocFromServer(firebase.boardRef);
      if (current !== session) return;
      activeUser = user;
      board = initial.exists() ? initial.data() : null;
      byId('workspace').hidden = false; byId('gate').hidden = true;
      byId('logout').hidden = false; byId('account').textContent = user.email;
      byId('admin').hidden = user.email?.toLowerCase() !== ownerEmail;
      renderBoard(); refreshFiles();
      stopBoard = db.onSnapshot(firebase.boardRef,snapshot => {
        if (current !== session) return;
        board = snapshot.exists() ? snapshot.data() : null;
        renderBoard();
      }, () => {
        if (current !== session) return;
        rejected = true; clearSession(); report('gate-state','denied'); void authSdk.signOut(auth);
      });
    } catch (error) {
      if (current !== session) return;
      rejected = error.code === 'permission-denied';
      await authSdk.signOut(auth);
      if (!rejected) report('gate-state','failed');
    }
  });
}
init().catch(() => report('gate-state','failed'));

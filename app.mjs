// Yaş Köprüsü: ekran ve düğmeler
import {
  SAMPLE, cleanPeople, pairFacts, personInfo, sumAgeYears, sumAgeDate, trDate, parseDate, toDay,
  exportBackup, importBackup
} from './core.mjs';

const $ = id => document.getElementById(id);
const STORE = 'yas-koprusu-v1';
const COLORS = ['#ffcf3a', '#5fd7ff', '#ff8a3d', '#5fcf7a', '#c89bff', '#ff6b8a', '#f2c79b', '#8fd3c8'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayIso = () => new Date().toISOString().slice(0, 10);

let people = [];
let today = todayIso();
let pick = { a: 0, b: 2 };

function save() { try { localStorage.setItem(STORE, JSON.stringify({ people, pick })); } catch { /* gizli sekme */ } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE));
    if (!d) return false;
    people = cleanPeople(d.people); if (d.pick) pick = d.pick;
    return people.length > 0;
  } catch { return false; }
}

function renderPeople() {
  $('people').innerHTML = people.map((p, i) => {
    const info = toDay(parseDate(p.dogum)) <= toDay(parseDate(today)) ? personInfo(p, today) : null;
    return `<li><span class="dot" style="background:${COLORS[i % COLORS.length]}"></span>
      <div><b>${esc(p.ad)}</b><small>${trDate(parseDate(p.dogum))} · ${info ? `${info.yas} yaşında · ${info.dogumGunu} doğmuş` : 'henüz doğmamış'}</small>
      ${info ? `<small>${info.gun.toLocaleString('tr-TR')} gündür dünyada · ${info.yuvarlak.yas}. yaş gününe ${info.yuvarlak.kalanGun.toLocaleString('tr-TR')} gün</small>` : ''}</div>
      <button type="button" class="del" data-i="${i}" aria-label="${esc(p.ad)} sil">✕</button></li>`;
  }).join('');
}

function renderPick() {
  const opts = people.map((p, i) => `<option value="${i}">${esc(p.ad)}</option>`).join('');
  $('sA').innerHTML = opts; $('sB').innerHTML = opts;
  if (pick.a >= people.length) pick.a = 0;
  if (pick.b >= people.length || pick.b === pick.a) pick.b = people.length > 1 ? (pick.a + 1) % people.length : 0;
  $('sA').value = pick.a; $('sB').value = pick.b;
}

function renderFacts() {
  if (people.length < 2 || pick.a === pick.b) { $('facts').innerHTML = '<li class="past">İki farklı kişi seçmeliyim.</li>'; return; }
  try {
    const facts = pairFacts(people[pick.a], people[pick.b], today);
    $('facts').innerHTML = facts.map(f => {
      const cls = f.tarih ? (toDay(parseDate(f.tarih)) <= toDay(parseDate(today)) ? 'past' : 'future') : '';
      return `<li class="${cls}">${esc(f.metin)}</li>`;
    }).join('');
  } catch (e) { $('facts').innerHTML = `<li class="past">${esc(e.message)}</li>`; }
}

function renderTimeline() {
  if (!people.length) { $('timeline').innerHTML = ''; return; }
  const t = toDay(parseDate(today));
  const births = people.map(p => toDay(parseDate(p.dogum)));
  const y0 = Math.floor(new Date(Math.min(...births) * 86400000).getUTCFullYear() / 10) * 10;
  const y1 = Math.ceil((new Date(t * 86400000).getUTCFullYear() + 1) / 10) * 10;
  const d0 = toDay({ y: y0, m: 1, d: 1 }), d1 = toDay({ y: y1, m: 1, d: 1 });
  const x = d => ((d - d0) / (d1 - d0) * 100).toFixed(2);
  const rows = people.map((p, i) => {
    const b = births[i];
    const end = Math.max(b, t);
    return `<div class="row"><div class="bar" style="left:${x(b)}%;width:${(x(end) - x(b)).toFixed(2)}%;background:${COLORS[i % COLORS.length]}"></div>
      <span class="lbl${x(b) > 55 ? ' out' : ''}" style="left:${x(b)}%">${esc(p.ad)}</span></div>`;
  }).join('');
  const ticks = [];
  const step = y1 - y0 > 60 ? 20 : 10;
  for (let y = y0; y <= y1; y += step) ticks.push(`<span style="left:${x(toDay({ y, m: 1, d: 1 }))}%">${y}</span>`);
  $('timeline').innerHTML = rows + `<div class="axis">${ticks.join('')}</div>`
    + `<div class="nowline" style="left:calc(10px + (100% - 20px) * ${x(t) / 100})" title="bugün"></div>`;
}

function renderSum() {
  const s = sumAgeYears(people, today);
  $('sumNow').textContent = s.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const next = Math.floor(s / 50) * 50 + 50;
  const items = [next, next + 50].map(h => {
    const d = sumAgeDate(people, h);
    return d ? `<li class="future">Yaşlarımızın toplamı ${trDate(d)} günü ${h} olacak.</li>` : '';
  });
  $('sumFacts').innerHTML = items.join('');
}

function renderAll() { renderPeople(); renderPick(); renderFacts(); renderTimeline(); renderSum(); save(); }

/* ---------- olaylar ---------- */
$('fAdd').addEventListener('submit', e => {
  e.preventDefault();
  const ad = $('iAd').value.trim(), dogum = $('iDogum').value;
  if (!ad || !parseDate(dogum)) return;
  people.push({ ad, dogum }); people = cleanPeople(people);
  $('iAd').value = ''; $('iDogum').value = '';
  renderAll(); toast(`${ad} eklendi`);
});
$('people').addEventListener('click', e => {
  const b = e.target.closest('.del'); if (!b) return;
  const p = people[+b.dataset.i];
  if (!confirm(`${p.ad} silinsin mi?`)) return;
  people.splice(+b.dataset.i, 1); renderAll();
});
$('sA').onchange = e => { pick.a = +e.target.value; renderFacts(); save(); };
$('sB').onchange = e => { pick.b = +e.target.value; renderFacts(); save(); };
$('iToday').addEventListener('change', e => { if (parseDate(e.target.value)) { today = e.target.value; renderAll(); } });
$('bSample').onclick = () => {
  if (people.length && !confirm('Örnek, şu anki listemin yerine geçsin mi?')) return;
  people = cleanPeople(SAMPLE); pick = { a: 0, b: 2 }; renderAll(); toast('Örnek aile kondu (uydurma)');
};
$('bExport').onclick = () => {
  const blob = new Blob([exportBackup(people)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'yas-koprusu-yedek.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('iImport').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = importBackup(await f.text());
    if (people.length && !confirm('Yedek, şu anki listemin yerine geçsin mi?')) return;
    people = d; renderAll(); toast('Yedek yüklendi');
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 1800);
}

$('iToday').value = today;
if (!load()) people = cleanPeople(SAMPLE);
renderAll();

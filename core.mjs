// Yaş Köprüsü: ekrana dokunmayan tarih hesapları (test.mjs bunları sınar)
// Bütün tarihleri UTC gün sayısıyla hesaplıyorum; saat dilimi sonucu değiştirmesin.

const DAY = 86400000;
export const YEAR_DAYS = 365.2425;
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

export const toDay = p => Math.round(Date.UTC(p.y, p.m - 1, p.d) / DAY);
export function fromDay(n) {
  const t = new Date(n * DAY);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export const iso = p => `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
export const trDate = p => `${p.d} ${AYLAR[p.m - 1]} ${p.y}`;
export const weekday = p => GUNLER[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()];

// Türkçe ekler: isme ünlü uyumuna göre -in / -den ekler (Ali'nin, Ece'den, Ben'den)
const UNLU = 'aıoueiöüAIOUEİÖÜ';
function sonUnlu(ad) {
  for (let i = ad.length - 1; i >= 0; i--) if (UNLU.includes(ad[i])) return ad[i].toLocaleLowerCase('tr-TR');
  return 'e';
}
export function ilgi(ad) {          // tamlayan eki: -ın/-in/-un/-ün (ünlüyle bitiyorsa n kaynaştırması)
  const v = sonUnlu(ad);
  const ek = 'aı'.includes(v) ? 'ın' : 'ei'.includes(v) ? 'in' : 'ou'.includes(v) ? 'un' : 'ün';
  const sonHarf = ad.at(-1).toLocaleLowerCase('tr-TR');
  return `${ad}'${UNLU.toLowerCase().includes(sonHarf) ? 'n' : ''}${ek}`;
}
export function ayrilma(ad) {       // ayrılma eki: -dan/-den/-tan/-ten
  const v = sonUnlu(ad);
  const sert = 'fstkçşhp'.includes(ad.at(-1).toLocaleLowerCase('tr-TR'));
  return `${ad}'${sert ? 't' : 'd'}${'aıou'.includes(v) ? 'an' : 'en'}`;
}

const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// Doğum gününe n yıl ekler; 29 Şubat'ta doğanlar artık olmayan yıllarda 28 Şubat sayılır
export function addYears(p, n) {
  const y = p.y + n;
  if (p.m === 2 && p.d === 29 && !isLeap(y)) return { y, m: 2, d: 28 };
  return { y, m: p.m, d: p.d };
}

// Tam yaş (o gün doğum günüyse yaş artmış sayılır)
export function ageOn(birth, date) {
  let a = date.y - birth.y;
  const bd = addYears(birth, a);
  if (toDay(date) < toDay(bd)) a--;
  return a;
}

export const daysBetween = (a, b) => toDay(b) - toDay(a);

export function cleanPeople(list) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const ad = String(raw.ad || '').trim().slice(0, 24);
    const dogum = parseDate(raw.dogum);
    if (!ad || !dogum) continue;
    out.push({ ad, dogum: iso(dogum) });
  }
  return out;
}

// İki kişi arasındaki ilginç tarihler
export function pairFacts(a, b, todayIso) {
  const today = parseDate(todayIso);
  const ba = parseDate(a.dogum), bb = parseDate(b.dogum);
  if (!today || !ba || !bb) throw new Error('Tarihler okunamadı.');
  const [old, young, bo, by] = toDay(ba) <= toDay(bb) ? [a, b, ba, bb] : [b, a, bb, ba];
  const facts = [];
  const gap = daysBetween(bo, by);
  const yasO = ageOn(bo, today), yasY = ageOn(by, today);
  facts.push({ id: 'fark', metin: `${old.ad}, ${ayrilma(young.ad)} ${Math.floor(gap / YEAR_DAYS)} yıl ${Math.round(gap % YEAR_DAYS)} gün büyük.`, deger: gap });

  if (toDay(by) <= toDay(today)) {
    // Küçük, büyüğün bugünkü yaşına ne zaman gelir?
    const d1 = addYears(by, yasO);
    facts.push({ id: 'yakalama', metin: `${young.ad}, ${ilgi(old.ad)} bugünkü yaşına (${yasO}) ${trDate(d1)} günü gelecek.`, tarih: iso(d1), yil: d1.y });
    // Büyük, küçüğün bugünkü yaşındayken hangi yıldı?
    const d2 = addYears(bo, yasY);
    facts.push({ id: 'gecmis', metin: `${old.ad}, ${ilgi(young.ad)} bugünkü yaşındayken (${yasY}) yıl ${d2.y} idi.`, tarih: iso(d2), yil: d2.y });
    // Büyüğün yaşı küçüğünkinin tam iki katı: küçük, aradaki fark kadar yaşındayken
    if (gap > 0) {
      const dd = fromDay(toDay(by) + gap);
      const gecti = toDay(dd) <= toDay(today);
      facts.push({ id: 'ikikat', metin: `${ilgi(old.ad)} yaşı ${ilgi(young.ad)} yaşının tam iki katı ${gecti ? 'idi' : 'olacak'}: ${trDate(dd)}.`, tarih: iso(dd), gecti });
    }
    const birlikte = daysBetween(by, today);
    facts.push({ id: 'birlikte', metin: `İkisi aynı dünyada ${birlikte.toLocaleString('tr-TR')} gündür birlikte.`, deger: birlikte });
  }
  return facts;
}

// Ailenin yaşları toplamı hedefe ne zaman ulaşır (yaşları gün olarak, yıla bölerek topluyorum)
export function sumAgeDate(people, target) {
  const births = cleanPeople(people).map(p => toDay(parseDate(p.dogum)));
  if (!births.length) return null;
  const n = births.length;
  const t = Math.ceil((target * YEAR_DAYS + births.reduce((s, b) => s + b, 0)) / n);
  // herkes doğmuş olmalı; değilse en genç doğduğunda toplam zaten hedefi geçmiş olur
  const latest = Math.max(...births);
  return t >= latest ? fromDay(t) : null;
}

export function sumAgeYears(people, todayIso) {
  const today = toDay(parseDate(todayIso));
  return cleanPeople(people).reduce((s, p) => s + Math.max(0, today - toDay(parseDate(p.dogum))), 0) / YEAR_DAYS;
}

// Sıradaki "yuvarlak" doğum günü (10, 20, 30…)
export function nextRound(person, todayIso) {
  const today = parseDate(todayIso), b = parseDate(person.dogum);
  const yas = ageOn(b, today);
  const hedef = Math.floor(yas / 10) * 10 + 10;
  const d = addYears(b, hedef);
  return { yas: hedef, tarih: iso(d), kalanGun: daysBetween(today, d) };
}

export function personInfo(person, todayIso) {
  const today = parseDate(todayIso), b = parseDate(person.dogum);
  return {
    yas: ageOn(b, today),
    gun: daysBetween(b, today),
    dogumGunu: weekday(b),
    yuvarlak: nextRound(person, todayIso)
  };
}

export function exportBackup(people) { return JSON.stringify({ surum: 1, kisiler: cleanPeople(people) }, null, 2); }
export function importBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('Bu dosya JSON değil.'); }
  if (!d || !Array.isArray(d.kisiler)) throw new Error('Yedekte kişi listesi yok.');
  return cleanPeople(d.kisiler);
}

// Örnek aile uydurmadır
export const SAMPLE = [
  { ad: 'Dedem', dogum: '1952-03-14' },
  { ad: 'Annem', dogum: '1980-07-02' },
  { ad: 'Ben', dogum: '2011-11-20' },
  { ad: 'Kardeşim', dogum: '2016-02-29' }
];

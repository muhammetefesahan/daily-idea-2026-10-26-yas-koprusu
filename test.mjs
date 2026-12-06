import assert from 'node:assert/strict';
import {
  parseDate, iso, trDate, weekday, addYears, ageOn, daysBetween, toDay, fromDay, ilgi, ayrilma,
  cleanPeople, pairFacts, sumAgeDate, sumAgeYears, nextRound, personInfo, exportBackup, importBackup, SAMPLE
} from './core.mjs';

let checks = 0;
const ok = fn => { fn(); checks++; };
const T = '2026-10-26';
const P = s => parseDate(s);

// 1. Tarih okuma
ok(() => assert.deepEqual(P('2024-02-29'), { y: 2024, m: 2, d: 29 }));
ok(() => assert.equal(P('2023-02-29'), null));
ok(() => assert.equal(P('2026-13-01'), null));
ok(() => assert.equal(P('dün'), null));
ok(() => assert.equal(iso(fromDay(toDay(P('2000-01-01')))), '2000-01-01'));
ok(() => assert.equal(trDate(P('2026-10-26')), '26 Ekim 2026'));
ok(() => assert.equal(weekday(P('2026-10-26')), 'Pazartesi'));

// 2. Yaş ve 29 Şubat
ok(() => assert.equal(ageOn(P('2010-10-26'), P(T)), 16));       // tam doğum günü
ok(() => assert.equal(ageOn(P('2010-10-27'), P(T)), 15));       // bir gün sonra
ok(() => assert.deepEqual(addYears(P('2016-02-29'), 1), { y: 2017, m: 2, d: 28 }));
ok(() => assert.deepEqual(addYears(P('2016-02-29'), 4), { y: 2020, m: 2, d: 29 }));
ok(() => assert.equal(daysBetween(P('2024-01-01'), P('2025-01-01')), 366));

// 3. Türkçe ekler
ok(() => assert.equal(ilgi('De Niro'), "De Niro'nun"));
ok(() => assert.equal(ilgi('Ben'), "Ben'in"));
ok(() => assert.equal(ilgi('Kızı'), "Kızı'nın"));
ok(() => assert.equal(ilgi('Umut'), "Umut'un"));
ok(() => assert.equal(ilgi('Göktürk'), "Göktürk'ün"));
ok(() => assert.equal(ayrilma('Ece'), "Ece'den"));
ok(() => assert.equal(ayrilma('Kurt'), "Kurt'tan"));
ok(() => assert.equal(ayrilma('Zeynep'), "Zeynep'ten"));

// 4. De Niro örneği: 83 yaşındaki babanın 2023'te doğan kızı 83'e 2106'da girer (2103'te değil)
const dn = pairFacts({ ad: 'De Niro', dogum: '1943-08-17' }, { ad: 'Kızı', dogum: '2023-06-01' }, T);
ok(() => assert.equal(dn.find(f => f.id === 'yakalama').yil, 2106));
ok(() => assert.match(dn.find(f => f.id === 'yakalama').metin, /bugünkü yaşına \(83\)/));
ok(() => assert.equal(ageOn(P('2023-06-01'), P('2103-06-01')), 80));

// 5. İki katı: küçük, aradaki fark kadar yaşındayken
const df = pairFacts(SAMPLE[1], SAMPLE[2], T); // Annem 1980-07-02, Ben 2011-11-20
const ik = df.find(f => f.id === 'ikikat');
const gun = toDay(P(ik.tarih));
ok(() => assert.equal(gun - toDay(P('1980-07-02')), 2 * (gun - toDay(P('2011-11-20')))));
ok(() => assert.equal(ik.gecti, false));
// sıra fark etmiyor
ok(() => assert.deepEqual(pairFacts(SAMPLE[2], SAMPLE[1], T).map(f => f.metin), df.map(f => f.metin)));
ok(() => assert.match(df[0].metin, /^Annem, Ben'den 31 yıl/));

// 6. Henüz doğmamış biri için sadece yaş farkı
ok(() => assert.equal(pairFacts(SAMPLE[0], { ad: 'Bebek', dogum: '2027-05-01' }, T).length, 1));

// 7. Yaşlar toplamı
const s = sumAgeYears(SAMPLE, T);
ok(() => assert.ok(s > 146 && s < 147));
const d200 = sumAgeDate(SAMPLE, 200);
ok(() => assert.ok(Math.abs(sumAgeYears(SAMPLE, iso(d200)) - 200) < 0.01));
ok(() => assert.equal(sumAgeDate([], 100), null));

// 8. Yuvarlak doğum günü ve kişi bilgisi
ok(() => assert.deepEqual(nextRound({ ad: 'K', dogum: '2016-02-29' }, T), { yas: 20, tarih: '2036-02-29', kalanGun: 3413 }));
ok(() => assert.equal(personInfo(SAMPLE[3], T).yas, 10));

// 9. Temizleme ve yedek
ok(() => assert.equal(cleanPeople([{ ad: '', dogum: '2000-01-01' }, { ad: 'A', dogum: 'yok' }, { ad: 'B', dogum: '2000-01-01' }]).length, 1));
ok(() => assert.deepEqual(importBackup(exportBackup(SAMPLE)), cleanPeople(SAMPLE)));
ok(() => assert.throws(() => importBackup('x'), /JSON değil/));
ok(() => assert.throws(() => importBackup('{}'), /kişi listesi yok/));

console.log(`${checks} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== await uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}

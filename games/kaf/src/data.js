// Masal kişileri, güçler, silahlar, kalıcı gelişim, düşman tablosu
import { PI } from './core.js';
export const GIV = {
  sah: { n: ['Şahmeran', 'Şahmeran'], c: '#7fd13b', c2: '#1f6f4a', st: ['zehir', 'poison'], l: [['Yılanın sözü kısadır: sabret, ağu işini görür.', 'A serpent’s word is short: be patient, the venom does its work.'], ['Beni kuyuya inen değil, ağzını tutamayan ele verdi.', 'It wasn’t the one who climbed down who betrayed me, but the one who couldn’t keep quiet.'], ['Tahtımda oturan vezire selamımı söyle. Dişinle.', 'Give my regards to the vizier on my throne. With your teeth.']] },
  anka: { n: ['Zümrüdüanka', 'Zümrüdüanka'], c: '#ff8a2c', c2: '#a8321e', st: ['kor', 'ember'], l: [['Üç kez yandım, üç kez doğdum. Korkma ateşten.', 'I have burned three times and been born three times. Don’t fear fire.'], ['Tüyümü yak, kanadım gelir.', 'Burn my feather and my wing will come.'], ['Yuvam zirvede. Yokmuş orayı da siliyor, çabuk ol.', 'My nest is on the summit. There-Wasn’t is erasing it too, so hurry.']] },
  ay: { n: ['Ay Hatun', 'Lady Moon'], c: '#8fd0ff', c2: '#33559c', st: ['ayaz', 'frost'], l: [['Gece uzundur çocuk. Uzun olan her şey gibi, soğuktur.', 'The night is long, child. Like all long things, it is cold.'], ['Kuyudaki aksime bakma, başını kaldır.', 'Don’t look at my reflection in the well. Look up.'], ['Sırça Sultan ışığımı aynaya hapsetti. Kır da geleyim.', 'The Glass Sultan locked my light in a mirror. Break it and I’ll come.']] },
  dev: { n: ['Dev Anası', 'Mother of Giants'], c: '#d99a55', c2: '#6b3f26', st: ['sersem', 'stagger'], l: [['Gel bakayım, lokma kadarmışsın. Ye de büyü.', 'Come here, you’re no bigger than a morsel. Eat and grow.'], ['Kazanlı oğlum söz dinlemez. Bir tokat da benden olsun.', 'My boy with the cauldron never listens. Give him a slap from me.'], ['Demir çarığın delinmemiş daha. Yolun var demek.', 'Your iron shoes aren’t worn through yet. You have a way to go.']] },
  gul: { n: ['Gülperi', 'The Rose Fairy'], c: '#ff6fa5', c2: '#8a1f4f', st: ['kritik', 'critical'], l: [['Gülü seven dikenine katlanır. Dikeni seven ise kazanır.', 'Love the rose and you bear the thorn. Love the thorn and you win.'], ['Tam yerine dokun, koca dev bile yıkılır.', 'Touch the right spot and even a giant falls.'], ['Güldükçe gül açar derler. Ben ağlatmayı bilirim.', 'They say roses bloom when I laugh. I also know how to make them weep.']] },
  poy: { n: ['Poyraz', 'Poyraz the North Wind'], c: '#ffe05a', c2: '#3f6a8a', st: ['şimşek', 'lightning'], l: [['Durma! Duran rüzgâr, rüzgâr değildir.', 'Don’t stop! A wind that stands still is no wind.'], ['Kırk kapı mı? Kırkını da ben çarptım.', 'Forty gates? I slammed every one of them.'], ['Sen koş, gök arkandan gürlesin.', 'You run. Let the sky thunder behind you.']] },
};
export const RMUL = [1, 1.4, 1.85, 1, 1];
// v: sade değer, p: seviye başına artış. {v} metne yazılır
const B = (g, slot, id, n, d, v, p = v * .35, o = {}) => ({ g, slot, id: g + '_' + id, n, d, v, p, ...o });
export const BOONS = [
  B('sah', 'atk', 'atk', ['Yılan Dişi', 'Serpent Tooth'], ['Vuruşun zehir bulaştırır. Her doz saniyede {v} hasar verir, 5 doza kadar birikir.', 'Strikes poison. Each dose deals {v} per second, up to 5 doses.'], 4),
  B('sah', 'spc', 'spc', ['Ağulu El', 'Venom Hand'], ['Hünerin 2 doz zehir bırakır. Doz başına saniyede {v}.', 'Your trick leaves 2 doses of poison. {v} per second each.'], 5),
  B('sah', 'dash', 'dash', ['Deri Değiştir', 'Shed Skin'], ['Atıldığın yerde ağu birikintisi kalır: saniyede {v}.', 'Dashing leaves a pool of venom: {v} per second.'], 14),
  B('sah', 'call', 'call', ['Yılan Fısıltısı', 'Whisper of Snakes'], ['Bütün düşmanlar 5 doz zehir yer. Doz başına {v}.', 'Every enemy takes 5 doses of poison. {v} each.'], 7),
  B('sah', null, 'kivrak', ['Kıvrak', 'Slippery'], ['Gelen vuruşların %{v} kadarı seni ıskalar.', '{v}% of incoming blows miss you.'], 8, 3, { cap: 35 }),
  B('sah', null, 'agir', ['Ağır Kan', 'Heavy Blood'], ['Zehirli düşman %{v} daha az can yakar.', 'Poisoned enemies deal {v}% less damage.'], 14, 5, { cap: 50 }),
  B('sah', null, 'sifa', ['Panzehir', 'Antidote'], ['Zehirli düşman ölünce {v} can gelir.', 'When a poisoned enemy dies you heal {v}.'], 2, 1),
  B('sah', null, 'sir', ['Şahmeran’ın Sırrı', 'Şahmeran’s Secret'], ['5 doza varan düşmanın zehri patlar: çevresine {v} hasar.', 'At 5 doses the poison bursts for {v} damage around the enemy.'], 70, 20, { leg: 1 }),
  B('anka', 'atk', 'atk', ['Kor Parmak', 'Ember Touch'], ['Vuruşun tutuşturur: 3 saniyede {v} hasar.', 'Strikes ignite for {v} damage over 3 seconds.'], 14),
  B('anka', 'spc', 'spc', ['Alev Tüyü', 'Flame Feather'], ['Hünerin tutuşturur: 3 saniyede {v} hasar.', 'Your trick ignites for {v} damage over 3 seconds.'], 24),
  B('anka', 'dash', 'dash', ['Kanat Çırp', 'Wingbeat'], ['Atıldığın nokta alev alır: {v} hasar.', 'The spot you dash from bursts into flame: {v} damage.'], 22),
  B('anka', 'call', 'call', ['Küllerinden', 'From the Ashes'], ['Ateşten kanatlar açılır: üç dalga, her biri {v}. 15 can gelir.', 'Wings of fire open: three waves of {v} each. You heal 15.'], 45),
  B('anka', null, 'kul', ['Sıcak Kül', 'Hot Ash'], ['Yanan düşmana %{v} fazla hasar.', '{v}% more damage to burning enemies.'], 15),
  B('anka', null, 'yangin', ['Yangın', 'Wildfire'], ['Yanan düşman ölünce ateşi sıçrar: {v} hasar.', 'When a burning enemy dies the fire leaps for {v} damage.'], 24),
  B('anka', null, 'yurek', ['Köz Yürek', 'Ember Heart'], ['Canın üçte birin altındayken %{v} fazla hasar.', '{v}% more damage while below a third of your health.'], 30),
  B('anka', null, 'dogus', ['Yeniden Doğuş', 'Rebirth'], ['Bir elma kazanırsın. Elmayla kalkınca çevrene {v} hasar saçarsın.', 'Gain an apple. Getting up with an apple scatters {v} damage around you.'], 150, 50, { leg: 1 }),
  B('ay', 'atk', 'atk', ['Ayaz Vuruş', 'Frost Strike'], ['Vuruşun %{v} sertleşir ve üşütür. 5 kat ayaz dondurur.', 'Strikes deal {v}% more and chill. 5 layers of frost freeze.'], 15),
  B('ay', 'spc', 'spc', ['Kırağı', 'Hoarfrost'], ['Hünerin %{v} sertleşir, 2 kat ayaz bırakır.', 'Your trick deals {v}% more and leaves 2 layers of frost.'], 25),
  B('ay', 'dash', 'dash', ['Buz İzi', 'Ice Trail'], ['Atılınca yakındakiler {v} hasar ve 2 kat ayaz alır.', 'Dashing deals {v} damage and 2 layers of frost to those nearby.'], 12),
  B('ay', 'call', 'call', ['Uzun Gece', 'The Long Night'], ['Herkes {v} saniye donar.', 'Everyone freezes for {v} seconds.'], 2.4, .5, { dec: 1 }),
  B('ay', null, 'kirilgan', ['Kırılgan', 'Brittle'], ['Üşüyen ya da donmuş düşmana %{v} fazla hasar.', '{v}% more damage to chilled or frozen enemies.'], 16),
  B('ay', null, 'kalkan', ['Ay Kalkanı', 'Moon Shield'], ['{v} saniyede bir, gelen ilk darbeyi yutar.', 'Every {v} seconds, absorbs the next blow.'], 16, -2.5, { inv: 1, flo: 6 }),
  B('ay', null, 'dolunay', ['Dolunay', 'Full Moon'], ['Çevrende iki ay döner, değdiğine {v} hasar.', 'Two moons circle you, dealing {v} on touch.'], 12),
  B('ay', null, 'kis', ['Kara Kış', 'Black Winter'], ['Donmuş düşman ölünce kırılır: çevresine {v} hasar ve ayaz.', 'Frozen enemies shatter on death: {v} damage and frost around.'], 60, 18, { leg: 1 }),
  B('dev', 'atk', 'atk', ['Koca El', 'Big Hand'], ['Vuruşun %{v} sertleşir, daha çok savurur.', 'Strikes deal {v}% more and push harder.'], 35),
  B('dev', 'spc', 'spc', ['Yer Sarsan', 'Earthshaker'], ['Hünerin vurduğu yerde halka patlar: {v} hasar.', 'Your trick sends out a shock ring: {v} damage.'], 26),
  B('dev', 'dash', 'dash', ['Omuz', 'Shoulder'], ['Atılırken çarptığına {v} hasar, savurur.', 'Dash into enemies for {v} damage and a shove.'], 26),
  B('dev', 'call', 'call', ['Dev Adımı', 'Giant’s Step'], ['Gökten koca bir ayak iner: {v} hasar.', 'A giant foot comes down from the sky: {v} damage.'], 220),
  B('dev', null, 'deri', ['Taş Deri', 'Stone Skin'], ['%{v} daha az can kaybedersin.', 'You take {v}% less damage.'], 10, 3, { cap: 40 }),
  B('dev', null, 'kazan', ['Koca Kazan', 'The Great Pot'], ['En fazla canın {v} artar, o kadar da iyileşirsin.', 'Your max health rises by {v} and you heal as much.'], 25, 10),
  B('dev', null, 'ezici', ['Duvara Duvara', 'Wall to Wall'], ['Duvara çarpan düşman {v} hasar daha yer.', 'Enemies slammed into walls take {v} more damage.'], 32),
  B('dev', null, 'dag', ['Dağ Gibi', 'Like a Mountain'], ['Her 6. vuruşun yeri titretir: {v} hasar.', 'Every 6th strike shakes the ground: {v} damage.'], 70, 20, { leg: 1 }),
  B('gul', 'atk', 'atk', ['Diken', 'Thorn'], ['Vuruşunun %{v} ihtimali kritik olur (iki kat).', 'Strikes have a {v}% chance to be critical (double damage).'], 16, 5),
  B('gul', 'spc', 'spc', ['Gül Yağmuru', 'Rain of Roses'], ['Hünerinin %{v} ihtimali kritik olur.', 'Your trick has a {v}% chance to be critical.'], 25, 7),
  B('gul', 'dash', 'dash', ['Gül Kokusu', 'Scent of Roses'], ['Atıldıktan sonraki ilk vuruşun kesin kritik, %{v} fazla hasar.', 'Your first strike after a dash is always critical and deals {v}% more.'], 15),
  B('gul', 'call', 'call', ['Bin Bir Gül', 'A Thousand and One Roses'], ['{v} saniye boyunca her vuruşun kritik.', 'For {v} seconds every blow is critical.'], 5, 1, { dec: 1 }),
  B('gul', null, 'keskin', ['Keskin', 'Keen'], ['Kritik hasar %{v} artar.', 'Critical damage rises by {v}%.'], 30),
  B('gul', null, 'kan', ['Kan Gülü', 'Blood Rose'], ['Kritik vuruş {v} can getirir.', 'Critical blows heal {v}.'], 1, .5, { dec: 1 }),
  B('gul', null, 'beden', ['Dikenli Beden', 'Body of Thorns'], ['Sana vuran {v} hasar yer.', 'Whoever hits you takes {v} damage.'], 45),
  B('gul', null, 'solmaz', ['Solmayan Gül', 'The Unfading Rose'], ['Her darbende %{v} kritik ihtimali daha.', 'All your blows gain {v}% critical chance.'], 18, 5, { leg: 1 }),
  B('poy', 'atk', 'atk', ['Şimşek', 'Lightning'], ['Vuruşun yakındaki iki düşmana sıçrar: {v} hasar.', 'Strikes leap to two nearby enemies for {v} damage.'], 9),
  B('poy', 'spc', 'spc', ['Gök Yarığı', 'Split Sky'], ['Hünerin vurduğuna yıldırım iner: {v} hasar.', 'Lightning falls on whoever your trick hits: {v} damage.'], 22),
  B('poy', 'dash', 'dash', ['Poyraz Ayağı', 'North Wind’s Foot'], ['Bir atılma hakkı daha. Atılırken yakındaki üç düşmana {v} hasarlık şimşek düşer.', 'One more dash. Dashing strikes up to three nearby enemies for {v} damage.'], 14),
  B('poy', 'call', 'call', ['Kasırga', 'Whirlwind'], ['7 saniye düşman kovalayan kasırga: saniyede {v}.', 'For 7 seconds a whirlwind hunts your foes: {v} per second.'], 60),
  B('poy', null, 'yel', ['Yel Gibi', 'Like the Wind'], ['%{v} daha hızlı koşarsın.', 'You run {v}% faster.'], 10, 3, { cap: 35 }),
  B('poy', null, 'tez', ['Tez El', 'Quick Hand'], ['%{v} daha hızlı vurursun.', 'You strike {v}% faster.'], 11, 4, { cap: 50 }),
  B('poy', null, 'ard', ['Ardından Gök', 'The Sky Behind You'], ['Atıldıktan sonra 2 saniye %{v} fazla hasar.', '{v}% more damage for 2 seconds after a dash.'], 16),
  B('poy', null, 'gurler', ['Gök Gürler', 'Rolling Thunder'], ['3 saniyede bir, üç düşmana yıldırım iner: {v} hasar.', 'Every 3 seconds lightning strikes three enemies for {v}.'], 40, 12, { leg: 1 }),
  { id: 'duo_agu', g: 'sah', g2: 'anka', duo: 1, n: ['Yanan Ağu', 'Burning Venom'], d: ['Yanan düşmanda zehir iki kat hızlı işler.', 'Poison works twice as fast on burning enemies.'], v: 2, p: 0 },
  { id: 'duo_buz', g: 'ay', g2: 'gul', duo: 1, n: ['Buzdan Diken', 'Thorn of Ice'], d: ['Donmuş düşmana her darben kritik.', 'Every blow on a frozen enemy is critical.'], v: 1, p: 0 },
  { id: 'duo_tas', g: 'dev', g2: 'poy', duo: 1, n: ['Taş ve Şimşek', 'Stone and Lightning'], d: ['Duvara çarpan düşmana {v} hasarlık yıldırım iner.', 'Lightning strikes enemies slammed into walls for {v}.'], v: 50, p: 15 },
  { id: 'duo_kar', g: 'anka', g2: 'ay', duo: 1, n: ['Kızıl Kar', 'Red Snow'], d: ['Yanan düşman donunca patlar: {v} hasar.', 'A burning enemy that freezes explodes for {v}.'], v: 80, p: 25 },
  { id: 'duo_gul', g: 'sah', g2: 'gul', duo: 1, n: ['Zehirli Gül', 'Poison Rose'], d: ['Kritik vuruş bir doz zehir bırakır: saniyede {v}.', 'Critical blows leave a dose of poison: {v} per second.'], v: 6, p: 2 },
  { id: 'duo_koz', g: 'anka', g2: 'dev', duo: 1, n: ['Kor Taşı', 'Ember Stone'], d: ['Hüner vurduğu yerde lav bırakır: saniyede {v}.', 'Your trick leaves lava where it lands: {v} per second.'], v: 30, p: 10 },
];
export const BMAP = Object.fromEntries(BOONS.map(b => [b.id, b]));
export const val = (b, r, l) => { let v = b.inv ? b.v + b.p * (r + l - 1) : b.v * RMUL[r] + b.p * (l - 1); if (b.cap) v = Math.min(b.cap, v); if (b.flo) v = Math.max(b.flo, v); return b.dec ? Math.round(v * 10) / 10 : Math.round(v); };
// ---------- silahlar ----------
export const WEAP = {
  asa: { n: ['Demir Asa', 'Iron Staff'], d: ['Yolun başından beri elinde. Üç vuruşluk seri, sonuncusu döner. Hüner: asayı fırlatırsın, geri gelir.', 'In your hand since the road began. Three-hit string, the last one spins. Trick: throw the staff and it comes back.'], cost: 0 },
  yay: { n: ['Poyraz Yayı', 'Northwind Bow'], d: ['Basılı tut, parladığı an bırak: ok deler geçer. Hüner: beş ok birden.', 'Hold, and release the moment it flashes for a piercing shot. Trick: five arrows at once.'], cost: 30 },
  gurz: { n: ['Dev Gürzü', 'Giant’s Mace'], d: ['Ağır ama acımasız. İkinci vuruş yeri çatlatır. Hüner: sıçrayıp üstüne inersin.', 'Slow and merciless. The second blow cracks the ground. Trick: leap and come down on top of them.'], cost: 60 },
};
export const WUP = [
  { id: 'ors', n: ['Örs Dövmesi', 'Anvil Work'], d: ['Bütün silah hasarı %20 artar.', 'All weapon damage +20%.'] }, { id: 'bile', n: ['Bileyli', 'Honed'], d: ['%12 kritik ihtimali.', '12% critical chance.'] }, { id: 'hafif', n: ['Hafif Dövme', 'Light Forging'], d: ['%15 daha hızlı vurursun.', 'You strike 15% faster.'] }, { id: 'huner', n: ['Usta Hüneri', 'Master’s Trick'], d: ['Hüner %35 daha sert vurur, %25 daha çabuk dolar.', 'Trick deals 35% more and recovers 25% faster.'] },
  { id: 'a1', w: 'asa', n: ['Çember Savruluş', 'Ring Sweep'], d: ['Serinin son vuruşu iki kez döner.', 'The last hit of the string spins twice.'] }, { id: 'a2', w: 'asa', n: ['Dönüp Duran', 'The Lingerer'], d: ['Fırlattığın asa en uçta bir süre döner.', 'The thrown staff keeps spinning at its far end for a while.'] }, { id: 'a3', w: 'asa', n: ['Uzun Asa', 'Long Staff'], d: ['Vuruş menzili %30 uzar.', 'Strike range +30%.'] },
  { id: 'b1', w: 'yay', n: ['Çatal Ok', 'Forked Arrow'], d: ['Tam zamanlı atış üçe bölünür.', 'A perfectly timed shot splits in three.'] }, { id: 'b2', w: 'yay', n: ['Çabuk Kiriş', 'Swift String'], d: ['Yay %40 daha çabuk gerilir.', 'The bow draws 40% faster.'] }, { id: 'b3', w: 'yay', n: ['Kokuyu Alan', 'The Seeker'], d: ['Hüner okları düşmanı kovalar.', 'Trick arrows chase your enemies.'] },
  { id: 'c1', w: 'gurz', n: ['Çatlayan Yer', 'Cracking Earth'], d: ['İkinci vuruş öne doğru üç kez daha patlar.', 'The second blow erupts three more times in a line.'] }, { id: 'c2', w: 'gurz', n: ['Koca Sıçrayış', 'Great Leap'], d: ['Sıçrayışın alanı %40 büyür.', 'Leap area +40%.'] }, { id: 'c3', w: 'gurz', n: ['Sarsılmaz', 'Unshaken'], d: ['Vururken %40 daha az hasar alırsın.', 'You take 40% less damage while striking.'] },
];
// ---------- kalıcı ----------
export const META = [
  { id: 'can', n: ['Yürek', 'Heart'], d: ['En fazla canın 10 artar', 'Max health +10'], c: [8, 14, 22, 32, 45] },
  { id: 'guc', n: ['Bilek', 'Arm'], d: ['Hasarın %5 artar', 'Damage +5%'], c: [10, 18, 28, 40, 55] },
  { id: 'elma', n: ['Üç Elma', 'Three Apples'], d: ['Düşünce seni ayağa kaldıran bir elma', 'An apple that gets you up when you fall'], c: [15, 40, 90] },
  { id: 'carik', n: ['Demir Çarık', 'Iron Shoes'], d: ['Bir atılma hakkı daha', 'One more dash'], c: [35] },
  { id: 'soz', n: ['Söz Kuvveti', 'Strength of Words'], d: ['Söz %15 çabuk dolar', 'Word fills 15% faster'], c: [10, 20, 35] },
  { id: 'talih', n: ['Talih Kuşu', 'Bird of Fortune'], d: ['Nadir güçler sıklaşır', 'Rarer powers appear more often'], c: [12, 24, 40, 60] },
  { id: 'merhem', n: ['Merhem', 'Salve'], d: ['Her yeni odada 2 can', '2 health in every new room'], c: [12, 26, 44] },
  { id: 'kese', n: ['Dolu Kese', 'Full Purse'], d: ['Masala 40 akçeyle başla', 'Start the tale with 40 akçe'], c: [8, 16, 28] },
  { id: 'kulak', n: ['Keskin Kulak', 'Sharp Ear'], d: ['Güçleri bir kez yeniden fısıldat', 'Hear the whispers again, once'], c: [14, 30, 50] },
  { id: 'ayak', n: ['Tez Ayak', 'Swift Foot'], d: ['%3 daha hızlı koşarsın', 'Run speed +3%'], c: [10, 20, 32] },
];
// ---------- düşmanlar ----------
// atk.k: lunge slam cone lob fan ring beam spin tele drop
export const FOE = {
  cali: { hp: 46, r: .5, s: 3.5, mv: 'chase', cost: 1, atk: { k: 'lunge', rng: 3.4, w: .55, len: 3.8, wd: .9, sp: 13, d: 9, cd: [1.3, 2.2] }, c: ['#7fb34a', '#e6e07a'] },
  mantarci: { hp: 54, r: .5, s: 2, mv: 'keep', kd: 7.5, cost: 1.6, atk: { k: 'lob', rng: 11, w: .6, rad: 1.5, n: 1, d: 11, fly: .95, cd: [2.2, 3.2] }, c: ['#ee6a4a', '#fff3da'] },
  kutukdev: { hp: 165, r: .85, s: 2.2, mv: 'chase', heavy: 1, cost: 3.4, atk: { k: 'slam', rng: 2.6, w: .95, rad: 2.5, off: 1.3, d: 18, cd: [1.5, 2.3] }, c: ['#8f6243', '#a5c46a'] },
  karga: { hp: 40, r: .45, s: 4.4, mv: 'orbit', kd: 5.5, fly: 1, cost: 1.5, atk: { k: 'lunge', rng: 7, w: .7, len: 7.5, wd: .8, sp: 17, d: 10, cd: [2.2, 3.4] }, c: ['#4a4f7c', '#1d2138'] },
  engerek: { hp: 92, r: .5, s: 4, mv: 'chase', cost: 1.5, atk: { k: 'lunge', rng: 5, w: .5, len: 5.2, wd: .8, sp: 19, d: 13, n: 2, cd: [1.6, 2.6] }, c: ['#7fdc9a', '#e0b04a'] },
  yavru: { hp: 26, r: .32, s: 5, mv: 'chase', cost: .5, atk: { k: 'lunge', rng: 1.9, w: .4, len: 2, wd: .55, sp: 11, d: 6, cd: [1, 1.8] }, c: ['#ffb06a', '#d4583f'] },
  tukuren: { hp: 104, r: .6, s: 2.4, mv: 'keep', kd: 7, cost: 1.9, atk: { k: 'fan', rng: 11, w: .6, n: 5, sp: 7, arc: .8, d: 10, col: '#9be84a', cd: [2, 3] }, c: ['#8fe0c0', '#e0b04a'] },
  kabuk: { hp: 190, r: .8, s: 2, mv: 'chase', heavy: 1, shell: 1, cost: 3, atk: { k: 'spin', rng: 8, w: .8, dur: 2.2, sp: 8.5, bounce: 1, rad: .95, d: 15, cd: [2.2, 3.4] }, c: ['#d98c4a', '#fff1d0'] },
  nobetci: { hp: 190, r: .55, s: 3.1, mv: 'chase', cost: 2, atk: { k: 'cone', rng: 3, w: .65, rad: 3.7, arc: 1.05, d: 17, cd: [1.3, 2.2] }, c: ['#4f82d8', '#e2b64c'] },
  aynaci: { hp: 130, r: .6, s: 1.5, mv: 'keep', kd: 8.5, fly: 1, cost: 2.3, atk: { k: 'beam', rng: 14, w: 1, len: 17, wd: .55, dur: .55, d: 16, cd: [2.4, 3.5] }, c: ['#bfe6ff', '#e2b64c'] },
  kukla: { hp: 160, r: .6, s: 3.3, mv: 'orbit', kd: 4.5, cost: 2.4, atk: { k: 'spin', rng: 6, w: .6, dur: 2, sp: 5.6, rad: 1.35, d: 13, cd: [2, 3] }, c: ['#f27ab0', '#ffe08a'] },
  samdan: { hp: 120, r: .5, s: 2.7, mv: 'keep', kd: 6, cost: 2, atk: { k: 'lob', rng: 10, w: .55, rad: 1.3, n: 3, d: 12, fly: .9, pud: 'ates', cd: [2.6, 3.6] }, c: ['#ffe9a0', '#ff8a2c'] },
  silik: { hp: 190, r: .5, s: 3.6, mv: 'chase', cost: 2.3, atk: { k: 'tele', rng: 9, w: .5, rad: 3.1, arc: 1.1, d: 18, cd: [1.9, 2.9] }, c: ['#efe6d2', '#7b6a8a'] },
  damla: { hp: 210, r: .65, s: 2.6, mv: 'chase', cost: 2.2, split: 1, atk: { k: 'hop', rng: 6.5, w: .55, rad: 2, d: 15, fly: .55, pud: 'murekkep', cd: [1.7, 2.7] }, c: ['#5a3f7a', '#150d1e'] },
  damlacik: { hp: 70, r: .4, s: 3.6, mv: 'chase', cost: .7, rig: 'damla', sc: .6, atk: { k: 'hop', rng: 4.5, w: .45, rad: 1.3, d: 10, fly: .45, cd: [1.3, 2.2] }, c: ['#5a3f7a', '#150d1e'] },
  kalem: { hp: 140, r: .45, s: 4, mv: 'orbit', kd: 6.5, fly: 1, cost: 2, atk: { k: 'drop', rng: 12, w: .95, rad: 1.7, n: 3, d: 15, cd: [2.3, 3.3] }, c: ['#f0c8ff', '#7b3f9a'] },
  zumrutdev: { hp: 420, r: .95, s: 2.3, mv: 'chase', heavy: 1, cost: 4, atk: { k: 'slam', rng: 3.2, w: .95, rad: 2.9, off: 1.5, d: 24, spikes: 1, cd: [1.6, 2.6] }, c: ['#7dffc0', '#dcefe2'] },
};
export const POOL = [['cali', 'cali', 'mantarci', 'karga', 'kutukdev'], ['engerek', 'engerek', 'yavru', 'tukuren', 'kabuk'], ['nobetci', 'nobetci', 'aynaci', 'kukla', 'samdan'], ['silik', 'damla', 'kalem', 'zumrutdev', 'silik']];
export const ROOMS = [8, 8, 8, 6];
// ---------- karşılaşmalar ----------
export const EVENTS = [
  { id: 'kuyu', n: ['Dilek Kuyusu', 'The Wishing Well'], d: ['Kuyunun dibinden bir ses gelir: “At bakalım, neyin varsa.”', 'A voice rises from the bottom of the well: “Throw in what you have.”'], o: [{ n: ['60 akçe at', 'Throw in 60 akçe'], need: 60, r: 'kuyu' }, { n: ['Kanından bir damla ver (−20 can)', 'Give a drop of blood (−20 health)'], r: 'kan' }, { n: ['Yoluna git', 'Walk on'], r: 'yok' }] },
  { id: 'katir', n: ['Kırk Katır mı, Kırk Satır mı?', 'Forty Mules or Forty Cleavers?'], d: ['Padişahın tellalı önünü keser. Masallarda bu sorudan kaçış yoktur.', 'The sultan’s crier blocks your way. In tales, nobody escapes this question.'], o: [{ n: ['Kırk katır: en fazla can −15, 120 akçe', 'Forty mules: max health −15, 120 akçe'], r: 'katir' }, { n: ['Kırk satır: −35 can, destansı bir güç', 'Forty cleavers: −35 health, an epic power'], r: 'satir' }] },
  { id: 'uyku', n: ['Uyuyan Dev', 'The Sleeping Giant'], d: ['Kirpiğinin altında bir kese parlar. Gözü açıksa uyuyordur, kapalıysa uyanık.', 'A purse glints beneath its lashes. If its eyes are open it sleeps; if they are shut it is awake.'], o: [{ n: ['Keseyi çek al', 'Pull the purse free'], r: 'kese' }, { n: ['Başucunda bir ninni söyle', 'Sing a lullaby at its bedside'], r: 'ninni' }] },
  { id: 'kel', n: ['Yol Ayrımı', 'The Fork in the Road'], d: ['Taşta yazar: “Giden gelmez, giden gelir, giden ya gelir ya gelmez.”', 'The stone reads: “Who goes does not return, who goes returns, who goes may or may not.”'], o: [{ n: ['Giden gelir: 25 can', 'Returns: 25 health'], r: 'gelir' }, { n: ['Giden gelmez: bir gücün iki seviye büyür, 25 can gider', 'Does not return: one power grows two levels, lose 25 health'], r: 'gelmez' }, { n: ['Ya gelir ya gelmez: talihine kalmış', 'May or may not: leave it to luck'], r: 'talih' }] },
];
// Nine ocak başında
export const NINE = {
  first: [['Gel otur ocağın başına. Köyde çocuklar uyumuyor; masalların sonu çalınmış.', 'Come, sit by the hearth. The children can’t sleep; someone has stolen the endings of the tales.'], ['Kaf Dağı’nın ardında bir şey var. Adı “Yokmuş”. Her masalın ilk cümlesinden beri bekliyor.', 'There is something beyond Mount Kaf. Its name is “There-Wasn’t”. It has been waiting since the first line of every tale.'], ['Al şu demir asayı, giy demir çarığı. Düşersen korkma, ben baştan anlatırım.', 'Take this iron staff, put on these iron shoes. If you fall, don’t worry. I’ll tell it again from the start.']],
  die: [[['Kazana mı düştün? Tuzun eksikmiş demek.', 'Fell in the cauldron, did you? You must have needed salt.'], ['Dev dediğin sıçrayınca yere iz düşer. O izden kaç.', 'When a giant leaps, its shadow lands first. Run from that shadow.']], [['Yılan toprağa girdiyse ayağının altına bak.', 'If the serpent goes into the ground, look beneath your feet.'], ['Vezir olmuş ama adam olamamış.', 'He became a vizier but never became decent.']], [['Aynadakine vurma evladım, aslına vur.', 'Don’t strike the one in the mirror, child. Strike the real one.'], ['Cam kesiği acıtır. Gel, sarayım.', 'Glass cuts sting. Come, let me bandage that.']], [['Gördün demek Yokmuş’u. Ben onu çocukken gördüm, bir daha masal anlatmayı bırakmadım.', 'So you have seen There-Wasn’t. I saw it as a child and never stopped telling tales since.'], ['Beyazın içinde renk kalan yere bas. Orası hâlâ masal.', 'Step where colour is left in the white. That part is still a tale.']]],
  any: [['Az gittin uz gittin, bir arpa boyu yol gittin. Olsun, arpa da yoldur.', 'You went a little, you went a lot, you went the length of a barleycorn. A barleycorn is still a road.'], ['Sandığı karıştır bakalım, işine yarar bir şey çıkar.', 'Rummage in the chest, something useful will turn up.'], ['Kırmızıyı gördün mü atıl. Masal da hayat da böyle.', 'When you see red, dash. Tales and life are both like that.'], ['Çorbanı iç, sonra gidersin.', 'Finish your soup, then go.'], ['Her anlatışta masal biraz değişir. Sen de değişiyorsun.', 'The tale changes a little with every telling. So do you.'], ['Şahmeran’ı gördün mü? Selam söyle, eski dostumdur.', 'Did you meet Şahmeran? Give her my regards, she’s an old friend.'], ['Deden de bu çarıkla gitmişti. Çarık geldi, deden gelmedi. Sen gel.', 'Your grandfather left in these shoes. The shoes came back, he didn’t. You come back.']],
  win: [['Bitirdin demek. Bak, çocuklar uyudu. Ama masal bu, yarın gece yine isterler.', 'So you finished it. Look, the children are asleep. But it’s a tale; tomorrow night they’ll want it again.'], ['Yokmuş gitmez, sadece susar. Biz de bu yüzden her gece anlatırız.', 'There-Wasn’t never leaves, it only falls silent. That is why we tell tales every night.']],
};

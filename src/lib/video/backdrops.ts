/*
 * A painted backdrop for each kind of function in the video invite: Haldi
 * drapes and umbrellas, Mehndi lanterns, a Sangeet stage, a puja with kalash
 * and diyas, the wedding mandap, reception lights, and a floral arch for
 * everything else. Each is painted once, in code, a little bigger than the
 * frame (so it can drift and zoom), and reused for every frame.
 *
 * To swap in illustrated or AI-made pictures later, return an image for a
 * kind from `backdrop()` instead of the painting: everything else stays.
 */
import type { Tradition } from '@/lib/templates/languages';
import { ANNIVERSARY, BIRTHDAY, ENGAGEMENT, GODH_BHARAI, GRIHA_PRAVESH, NAAMKARAN, SHRADHANJALI } from '@/lib/occasions';

export type FnKind = 'haldi' | 'mehndi' | 'sangeet' | 'puja' | 'wedding' | 'reception' | 'engagement' | 'home' | 'party' | 'shower' | 'baby' | 'love' | 'prayer' | 'general';

// ---------------------------------------------------------------- which kind

/** Words that name each kind of function, in the 14 invite languages. Checked in this order. */
const WORDS: [FnKind, string[]][] = [
  ['general', ['nikah', 'nikaah', 'anand karaj', 'anand kaaraj', 'lavan', 'laavan', 'church', 'white wedding', 'निकाह', 'ਅਨੰਦ ਕਾਰਜ', 'ਲਾਵਾਂ', 'نکاح', 'নিকাহ']],
  // Engagements: the names families use in every language (Roka, Sagai, साखरपुडा, நிச்சயதார்த்தம்…).
  ['engagement', [...new Set(['engagement', 'ring ceremony', 'roka', 'sagai', 'mangni', 'kurmai', 'chhenka', 'sakharpuda', 'nischitartham', 'nichayathartham',
    ...Object.values(ENGAGEMENT).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 2)],
  // A prayer meeting in memory: श्रद्धांजलि, Chautha, Antim Ardas, நினைவஞ்சலி… (checked first, so a 'puja' here stays calm).
  ['prayer', [...new Set(['shradhanjali', 'shraddhanjali', 'prayer meeting', 'chautha', 'uthamna', 'uthavna', 'terahvin', 'tehravin', 'barsi', 'antim ardas', 'memorial', 'besnu', 'maghfirat', 'qul khwani', 'chehlum', 'ninaivanjali',
    ...Object.values(SHRADHANJALI).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  // A griha pravesh (the new home): गृह प्रवेश, புதுமனை புகுவிழா, housewarming… Its katha or puja stays a puja.
  ['home', [...new Set(['griha pravesh', 'grih pravesh', 'gruhapravesh', 'gruh pravesh', 'gruhapravesam', 'grahapravesam', 'grihapravesham', 'housewarming', 'house warming', 'vastu', 'paalukaachal', 'paal kaaichal',
    ...Object.values(GRIHA_PRAVESH).flatMap((e) => e.names.filter((x) => !/katha|puja|puje|vrat|path/i.test(x.label)).flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  // A birthday: जन्मदिन, பிறந்தநாள், Shashtipoorthi, Amrit Mahotsav…
  ['party', [...new Set(['birthday', 'b\'day', 'bday', 'shashtipoorthi', 'shashtiabdapoorthi', 'amrit mahotsav', 'sathabhishekam', 'manivizha', 'janamdin', 'saalgirah',
    ...Object.values(BIRTHDAY).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  // A godh bharai: गोद भराई, வளைகாப்பு, సీమంతం, डोहाळे जेवण, baby shower…
  ['shower', [...new Set(['godh bharai', 'godbharai', 'baby shower', 'seemantham', 'seemantha', 'simant', 'valaikaapu', 'valaikappu', 'valakaapu', 'dohale', 'sadh',
    ...Object.values(GODH_BHARAI).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  // A baby's ceremonies: नामकरण, अन्नप्राशन, बारसे, బారసాల, நூலுகெட்டு, Aqiqah…
  ['baby', [...new Set(['naamkaran', 'namkaran', 'naming', 'annaprashan', 'annaprasana', 'mundan', 'barsa', 'barasala', 'barse', 'cradle', 'aqiqah', 'aqeeqah', 'noolukettu', 'choroonu', 'mukhe bhaat',
    ...Object.values(NAAMKARAN).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  // An anniversary: सालगिरह, वर्षगांठ, திருமண நாள், పెళ్లి రోజు, silver/golden jubilee…
  ['love', [...new Set(['anniversary', 'jubilee', 'varshganth', 'saalgirah', 'salgirah', 'thirumana naal', 'pelli roju',
    ...Object.values(ANNIVERSARY).flatMap((e) => e.names.flatMap((x) => [x.native.toLowerCase(), x.event.toLowerCase()]))])].filter((w) => w.length > 3)],
  ['haldi', ['haldi', 'haldhi', 'halad', 'pithi', 'peethi', 'mayian', 'maiyan', 'manjal', 'nalugu', 'holud', 'halud', 'ubtan', 'हल्दी', 'हलदी', 'हळद', 'पीठी', 'उबटन', 'ਹਲਦੀ', 'ਮਾਈਆਂ', 'হলুদ', 'হলদি', 'હલદી', 'પીઠી', 'ହଳଦୀ', 'மஞ்சள்', 'పసుపు', 'ಅರಿಶಿನ', 'ಹಳದಿ', 'മഞ്ഞൾ', 'ہلدی', 'مایوں']],
  ['mehndi', ['mehndi', 'mehendi', 'mehandi', 'mehedi', 'henna', 'मेहंदी', 'मेहँदी', 'मेंहदी', 'मेहेंदी', 'ਮਹਿੰਦੀ', 'ਮਹਿੰਦੀ', 'মেহেন্দি', 'মেহেদি', 'મહેંદી', 'ମେହେନ୍ଦି', 'மெஹந்தி', 'மருதாணி', 'మెహందీ', 'గోరింటాకు', 'ಮೆಹಂದಿ', 'മെഹന്തി', 'മൈലാഞ്ചി', 'مہندی']],
  ['sangeet', ['sangeet', 'sangeeth', 'sangit', 'garba', 'dandiya', 'raas', 'jaggo', 'jago', 'music', 'dance', 'dj night', 'संगीत', 'गरबा', 'डांडिया', 'ਸੰਗੀਤ', 'ਜਾਗੋ', 'সঙ্গীত', 'সংগীত', 'સંગીત', 'ગરબા', 'દાંડિયા', 'ସଙ୍ଗୀତ', 'சங்கீத்', 'సంగీత్', 'ಸಂಗೀತ', 'സംഗീത്', 'سنگیت']],
  ['puja', ['puja', 'pooja', 'poojan', 'pujan', 'path', 'havan', 'hawan', 'ganesh', 'ganpati', 'vinayak', 'tilak', 'tika', 'chowki', 'jagran', 'satyanarayan', 'katha', 'mandap muhurat', 'akhand', 'पूजा', 'पूजन', 'गणेश', 'गणपति', 'तिलक', 'हवन', 'पाठ', 'कथा', 'चौकी', 'जागरण', 'ਪਾਠ', 'ਅਖੰਡ', 'পূজা', 'গণেশ', 'પૂજા', 'ગણેશ', 'ପୂଜା', 'பூஜை', 'பூஜா', 'పూజ', 'ಪೂಜೆ', 'പൂജ']],
  ['reception', ['reception', 'cocktail', 'party', 'dinner', 'walima', 'valima', 'रिसेप्शन', 'स्वागत', 'प्रीतिभोज', 'ਰਿਸੈਪਸ਼ਨ', 'ਰੋਕਾ', 'ਸ਼ਗਨ', 'রিসেপশন', 'বৌভাত', 'আশীর্বাদ', 'રિસેપ્શન', 'સગાઈ', 'ରିସେପସନ', 'வரவேற்பு', 'நிச்சயதார்த்தம்', 'రిసెప్షన్', 'నిశ్చితార్థం', 'ಆರತಕ್ಷತೆ', 'ನಿಶ್ಚಿತಾರ್ಥ', 'റിസപ്ഷൻ', 'വിവാഹനിശ്ചയം', 'ولیمہ', 'منگنی']],
  ['wedding', ['wedding', 'vivah', 'vivaah', 'viwah', 'shaadi', 'shadi', 'phere', 'pheras', 'saat phere', 'lagan', 'lagna', 'kalyanam', 'muhurtham', 'muhurat', 'baraat', 'barat', 'jaimala', 'varmala', 'kanyadaan', 'विवाह', 'शादी', 'फेरे', 'लग्न', 'लगन', 'बारात', 'पाणिग्रहण', 'जयमाला', 'वरमाला', 'कन्यादान', 'ਵਿਆਹ', 'ਬਰਾਤ', 'বিয়ে', 'বিবাহ', 'লগ্ন', 'લગ્ન', 'જાન', 'ବିବାହ', 'ବାହାଘର', 'கல்யாணம்', 'திருமணம்', 'முகூர்த்தம்', 'పెళ్లి', 'వివాహం', 'ముహూర్తం', 'ಮದುವೆ', 'ವಿವಾಹ', 'ಮುಹೂರ್ತ', 'കല്യാണം', 'വിവാഹം', 'താലികെട്ട്', 'شادی', 'بارات']],
];

/** The kind of function a name describes ("Haldi Ceremony", "मेहंदी", "Shaadi & Pheras"). */
export function fnKind(name: string, tradition: Tradition): FnKind {
  const s = name.toLowerCase();
  // The kind whose word comes first in the name: "Mehndi & Sangeet" is a Mehndi.
  let best: FnKind = 'general', at = Infinity;
  for (const [kind, words] of WORDS) for (const w of words) {
    const i = s.indexOf(w);
    if (i >= 0 && i < at) { best = kind; at = i; }
  }
  // The mandap and havan are for Hindu, Jain and Buddhist weddings; others get the floral arch.
  if (best === 'wedding' && !['hindu', 'jain', 'buddhist'].includes(tradition)) return 'general';
  if (best === 'puja' && !['hindu', 'jain', 'buddhist', 'sikh'].includes(tradition)) return 'general';
  return best;
}

// ---------------------------------------------------------------- painting

export const BACK_W = 800, BACK_H = 1422;
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
type R = () => number;

function glow(c: C, x: number, y: number, r: number, col: string, a = 1) {
  const gr = c.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = a; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
}
/** A round marigold (or rose) from layered dots. */
function flower(c: C, x: number, y: number, r: number, cols: string[], R: R) {
  for (let k = 0; k < 3; k++) {
    c.fillStyle = cols[k % cols.length];
    const rr = r * (1 - k * 0.28);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + k + R() * 0.4;
      c.beginPath(); c.arc(x + Math.cos(a) * rr * 0.45, y + Math.sin(a) * rr * 0.45, rr * 0.55, 0, TAU); c.fill();
    }
  }
  c.fillStyle = 'rgba(120,40,0,0.35)'; c.beginPath(); c.arc(x, y, r * 0.18, 0, TAU); c.fill();
}
function vignette(c: C, a = 0.55) {
  const gr = c.createRadialGradient(BACK_W / 2, BACK_H * 0.45, BACK_H * 0.25, BACK_W / 2, BACK_H * 0.5, BACK_H * 0.8);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`);
  c.fillStyle = gr; c.fillRect(0, 0, BACK_W, BACK_H);
}
function drapes(c: C, x0: number, x1: number, y0: number, y1: number, light: string, dark: string, folds: number) {
  const gr = c.createLinearGradient(x0, 0, x1, 0);
  for (let i = 0; i <= folds * 2; i++) gr.addColorStop(i / (folds * 2), i % 2 ? dark : light);
  c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const sh = c.createLinearGradient(0, y0, 0, y1);
  sh.addColorStop(0, 'rgba(0,0,0,0.25)'); sh.addColorStop(0.25, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.2)');
  c.fillStyle = sh; c.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function swag(c: C, x0: number, x1: number, y: number, depth: number, col: string, edge: string) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x0, y - 10); c.lineTo(x1, y - 10); c.lineTo(x1, y);
  c.quadraticCurveTo((x0 + x1) / 2, y + depth * 2, x0, y); c.closePath(); c.fill();
  c.strokeStyle = edge; c.lineWidth = 6; c.beginPath(); c.moveTo(x1, y); c.quadraticCurveTo((x0 + x1) / 2, y + depth * 2, x0, y); c.stroke();
}
function garlandRow(c: C, x0: number, x1: number, y: number, r: number, cols: string[], R: R) {
  for (let x = x0; x <= x1; x += r * 1.3) flower(c, x + R() * 4, y + R() * 6, r, cols, R);
}
function hangString(c: C, x: number, y0: number, y1: number, r: number, cols: string[], R: R, tassel?: string) {
  c.strokeStyle = 'rgba(80,50,10,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
  for (let y = y0; y < y1; y += r * 1.5) flower(c, x, y, r, cols, R);
  if (tassel) { c.fillStyle = tassel; c.beginPath(); c.moveTo(x - 8, y1); c.lineTo(x + 8, y1); c.lineTo(x + 5, y1 + 34); c.lineTo(x - 5, y1 + 34); c.fill(); }
}
function umbrella(c: C, x: number, y: number, r: number) {
  const cols = ['#d62d4a', '#1f8f8a', '#f2b705', '#7b2a8c', '#e8642c', '#2a5fb0'];
  c.strokeStyle = '#6b4a12'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.15, y + r * 1.1); c.stroke();
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI + (i / n) * Math.PI, a1 = Math.PI + ((i + 1) / n) * Math.PI;
    c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a0, a1); c.closePath(); c.fill();
    for (let k = 1; k < 4; k++) {
      const am = (a0 + a1) / 2, rr = (r * k) / 4;
      c.fillStyle = k % 2 ? '#fff2b3' : '#ffd23f';
      c.beginPath(); c.arc(x + Math.cos(am) * rr, y + Math.sin(am) * rr, r * 0.035, 0, TAU); c.fill();
    }
  }
  c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke();
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; c.fillStyle = cols[i % 6]; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r + 8, 5, 0, TAU); c.fill(); }
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y - r - 6, 8, 0, TAU); c.fill();
}
function kite(c: C, x: number, y: number, s: number) {
  const cols = ['#2e9e48', '#f2b705', '#d62d4a', '#e8642c'];
  for (let k = 0; k < 4; k++) {
    const ss = s * (1 - k * 0.22); c.fillStyle = cols[k];
    c.beginPath(); c.moveTo(x, y - ss); c.lineTo(x + ss, y); c.lineTo(x, y + ss); c.lineTo(x - ss, y); c.closePath(); c.fill();
  }
}
function leaves(c: C, x0: number, x1: number, y0: number, y1: number, R: R, n: number) {
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), l = 40 + R() * 40;
    c.fillStyle = `hsl(${105 + R() * 30},${35 + R() * 25}%,${14 + R() * 22}%)`;
    c.save(); c.translate(x, y); c.rotate(R() * TAU); c.beginPath(); c.ellipse(0, 0, l * 0.5, l * 0.2, 0, 0, TAU); c.fill(); c.restore();
  }
}
function vase(c: C, x: number, y: number, R: R, cols: string[]) {
  c.fillStyle = '#f3efe6'; c.beginPath(); c.moveTo(x - 42, y); c.quadraticCurveTo(x - 30, y + 70, x - 14, y + 90);
  c.lineTo(x - 20, y + 140); c.lineTo(x + 20, y + 140); c.lineTo(x + 14, y + 90); c.quadraticCurveTo(x + 30, y + 70, x + 42, y); c.fill();
  for (let i = 0; i < 26; i++) { const a = Math.PI + R() * Math.PI, d = R() * 75; flower(c, x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d * 0.9, 13 + R() * 6, [cols[i % cols.length], '#fff'], R); }
}
function mandalaLines(c: C, x: number, y: number, r: number, col: string, a: number) {
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.translate(x, y);
  for (let ring = 1; ring <= 6; ring++) {
    const rr = (r * ring) / 6, n = 8 + ring * 4; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.stroke();
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate((i / n) * TAU); c.beginPath();
      c.moveTo(0, -rr); c.quadraticCurveTo(rr * 0.12, -rr - r / 12, 0, -rr - r / 6.5); c.quadraticCurveTo(-rr * 0.12, -rr - r / 12, 0, -rr); c.stroke(); c.restore();
    }
  }
  c.restore();
}
function lantern(c: C, x: number, y: number, s: number, col: string) {
  c.strokeStyle = '#c9a14a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - s); c.stroke();
  glow(c, x, y, s * 3.2, col, 0.55);
  c.fillStyle = '#c9a14a'; c.beginPath(); c.moveTo(x - s * 0.4, y - s); c.lineTo(x + s * 0.4, y - s); c.lineTo(x + s * 0.7, y - s * 0.55); c.lineTo(x - s * 0.7, y - s * 0.55); c.fill();
  const gr = c.createLinearGradient(x - s, 0, x + s, 0); gr.addColorStop(0, '#7a3d00'); gr.addColorStop(0.5, col); gr.addColorStop(1, '#7a3d00');
  c.fillStyle = gr; c.beginPath(); c.moveTo(x - s * 0.7, y - s * 0.55); c.quadraticCurveTo(x - s * 1.05, y + s * 0.2, x - s * 0.4, y + s * 0.85);
  c.lineTo(x + s * 0.4, y + s * 0.85); c.quadraticCurveTo(x + s * 1.05, y + s * 0.2, x + s * 0.7, y - s * 0.55); c.fill();
  c.strokeStyle = 'rgba(90,40,0,0.6)'; c.lineWidth = 2;
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * s * 0.35, y - s * 0.55); c.lineTo(x + i * s * 0.25, y + s * 0.85); c.stroke(); }
  c.fillStyle = '#c9a14a'; c.fillRect(x - s * 0.45, y + s * 0.85, s * 0.9, s * 0.18);
  c.beginPath(); c.moveTo(x - 6, y + s * 1.03); c.lineTo(x + 6, y + s * 1.03); c.lineTo(x, y + s * 1.5); c.fill();
}
function paisley(c: C, x: number, y: number, s: number, rot: number, col: string) {
  c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * 1.1, -s * 0.6, s * 0.9, s * 0.9, 0, s * 0.8); c.bezierCurveTo(-s * 0.9, s * 0.7, -s * 0.7, -s * 0.1, 0, -s); c.stroke();
  c.beginPath(); c.arc(s * 0.1, s * 0.2, s * 0.3, 0, TAU); c.stroke(); c.restore();
}
function diya(c: C, x: number, y: number) {
  c.fillStyle = '#b5651d'; c.beginPath(); c.ellipse(x, y, 18, 8, 0, 0, TAU); c.fill();
  glow(c, x, y - 16, 40, 'rgba(255,190,80,1)', 0.9);
  c.fillStyle = '#fff3c0'; c.beginPath(); c.ellipse(x, y - 14, 4, 9, 0, 0, TAU); c.fill();
}
function stringLights(c: C, y0: number, sag: number, n: number) {
  for (let i = 0; i <= n; i++) {
    const tt = i / n, x = tt * BACK_W, y = y0 + Math.sin(tt * Math.PI) * sag;
    glow(c, x, y, 26, 'rgba(255,210,120,1)', 0.8); c.fillStyle = '#fff4cc'; c.beginPath(); c.arc(x, y, 3.5, 0, TAU); c.fill();
  }
}

function paintHaldi(c: C) {
  const R = rng(11);
  c.fillStyle = '#16260f'; c.fillRect(0, 0, BACK_W, BACK_H);
  leaves(c, 0, BACK_W, 0, BACK_H * 0.82, R, 2400);
  drapes(c, 110, 690, 170, 1100, '#ffd400', '#e9a800', 9);
  swag(c, 110, 400, 190, 120, '#ffcf00', '#f6a800'); swag(c, 400, 690, 190, 120, '#ffcf00', '#f6a800');
  const cp = c.createLinearGradient(0, 1060, 0, BACK_H); cp.addColorStop(0, '#a0101b'); cp.addColorStop(1, '#5c0610');
  c.fillStyle = cp; c.fillRect(0, 1060, BACK_W, BACK_H - 1060);
  garlandRow(c, 140, 660, 165, 22, ['#ffd400', '#ffe873', '#f7b500'], R);
  for (let i = 0; i < 7; i++) hangString(c, 160 + i * 80, 200, 470 + (i % 2) * 120, 11, ['#ffe873', '#ffbf00'], R, i % 2 ? '#1a8f4a' : '#d62d4a');
  umbrella(c, 150, 330, 120); umbrella(c, 655, 250, 140);
  kite(c, 175, 820, 56); kite(c, 400, 660, 46); kite(c, 630, 820, 56);
  // A gold lotus platform with a low chowki on it.
  c.save(); c.translate(400, 1220); c.scale(1, 0.32);
  for (let ring = 0; ring < 2; ring++) {
    const rr = 320 - ring * 70;
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; c.fillStyle = ring ? '#f6cb2e' : '#d9a400'; c.beginPath(); c.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 46, 60, a, 0, TAU); c.fill(); }
  }
  c.fillStyle = '#e8b800'; c.beginPath(); c.ellipse(0, 0, 230, 230, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#f2c81c'; c.fillRect(300, 1150, 200, 40); c.fillStyle = '#c99a00'; c.fillRect(310, 1190, 180, 22);
  vase(c, 90, 990, R, ['#ffd400', '#d62d4a', '#9b6bd3']); vase(c, 715, 1010, R, ['#e8642c', '#ffd400', '#fff']);
  for (let i = 0; i < 5; i++) glow(c, 120 + i * 140, 40, 160, 'rgba(255,240,190,0.85)', 0.6);
  vignette(c, 0.5);
}
function paintMehndi(c: C) {
  const R = rng(23);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#0b3b36'); bg.addColorStop(1, '#06201d');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  mandalaLines(c, 400, 560, 380, '#e6c070', 0.35);
  for (let i = 0; i < 26; i++) paisley(c, R() * BACK_W, R() * BACK_H, 18 + R() * 16, R() * 6, 'rgba(230,192,112,0.22)');
  for (let k = 0; k < 9; k++) for (let i = 0; i < 14; i++) { const tt = i / 13; flower(c, k * 100 + tt * 120, 30 + Math.sin(tt * Math.PI) * 90, 12, k % 2 ? ['#ff8a00', '#ffb000'] : ['#d6157a', '#ff5fa2'], R); }
  const cols = ['#ffb347', '#ff6f91', '#ffd86b', '#7ef0c8'];
  ([[120, 330, 44], [290, 250, 36], [520, 300, 48], [680, 230, 34], [400, 420, 30], [210, 470, 26], [600, 480, 28]] as const).forEach(([x, y, s], i) => lantern(c, x, y, s, cols[i % 4]));
  const fl = c.createLinearGradient(0, 1050, 0, BACK_H); fl.addColorStop(0, '#5a1240'); fl.addColorStop(1, '#2a0820');
  c.fillStyle = fl; c.fillRect(0, 1060, BACK_W, BACK_H - 1060);
  ['#ff4f8b', '#ffb000', '#21b3a3', '#9b4dd8', '#ff7a2f', '#ffd400', '#21b3a3', '#ff4f8b'].forEach((col, i) => {
    const x = 50 + i * 100, y = 1040 + (i % 2) * 18;
    c.fillStyle = col; c.beginPath(); c.roundRect(x - 44, y - 34, 88, 68, 22); c.fill();
    c.strokeStyle = '#f5d27a'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 36, y - 26, 72, 52, 16); c.stroke();
  });
  for (let i = 0; i < 40; i++) glow(c, R() * BACK_W, 600 + R() * 500, 6 + R() * 18, 'rgba(255,220,140,0.9)', 0.5);
  vignette(c, 0.55);
}
function paintSangeet(c: C) {
  const R = rng(31);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#1b0630'); bg.addColorStop(0.6, '#3d0b45'); bg.addColorStop(1, '#14041c');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  // Stage backdrop: magenta drapes behind a marigold frame.
  drapes(c, 90, 710, 260, 1040, '#b0186e', '#6d0b45', 8);
  garlandRow(c, 90, 710, 262, 20, ['#ff8a00', '#ffc400'], R);
  for (let i = 0; i < 9; i++) hangString(c, 110 + i * 73, 280, 420 + (i % 3) * 60, 10, ['#ffc400', '#ff8a00'], R, i % 2 ? '#ffd23f' : '#ff3d7f');
  // Spotlight beams from the top.
  c.save(); c.globalCompositeOperation = 'lighter';
  ([[80, '#ff5fd2'], [400, '#ffe08a'], [720, '#7fd8ff']] as const).forEach(([x, col], i) => {
    const gr = c.createLinearGradient(x, 0, 400 + (i - 1) * 140, 1150); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = 0.28; c.fillStyle = gr; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0);
    c.lineTo(400 + (i - 1) * 140 + 170, 1150); c.lineTo(400 + (i - 1) * 140 - 170, 1150); c.fill();
  });
  c.restore(); c.globalAlpha = 1;
  // Dhol and stage floor.
  const fl = c.createLinearGradient(0, 1040, 0, BACK_H); fl.addColorStop(0, '#2a0a33'); fl.addColorStop(1, '#0c020f');
  c.fillStyle = fl; c.fillRect(0, 1040, BACK_W, BACK_H - 1040);
  for (const [x, s] of [[150, 1], [650, 1.1]] as const) {
    c.save(); c.translate(x, 1120); c.scale(s, s);
    const dg = c.createLinearGradient(-80, 0, 80, 0); dg.addColorStop(0, '#7a2a00'); dg.addColorStop(0.5, '#e0761a'); dg.addColorStop(1, '#7a2a00');
    c.fillStyle = dg; c.fillRect(-80, -50, 160, 100);
    c.fillStyle = '#f3e2c0'; c.beginPath(); c.ellipse(-80, 0, 16, 50, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(80, 0, 16, 50, 0, 0, TAU); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-80 + i * 32, -50); c.lineTo(-64 + i * 32, 50); c.stroke(); }
    c.restore();
  }
  for (let i = 0; i < 70; i++) glow(c, R() * BACK_W, R() * BACK_H * 0.7, 4 + R() * 12, R() > 0.5 ? 'rgba(255,120,220,1)' : 'rgba(255,220,140,1)', 0.6);
  vignette(c, 0.5);
}
function paintPuja(c: C) {
  const R = rng(41);
  const bg = c.createRadialGradient(400, 640, 60, 400, 640, 900); bg.addColorStop(0, '#ff9b2f'); bg.addColorStop(0.5, '#c2410c'); bg.addColorStop(1, '#5a1104');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  mandalaLines(c, 400, 640, 360, '#ffe0a0', 0.3);
  // Toran of mango leaves and marigolds across the top, temple bells below it.
  for (let i = 0; i < 16; i++) {
    const x = 25 + i * 50;
    c.fillStyle = i % 2 ? '#2f7d32' : '#3f9a3a'; c.beginPath(); c.moveTo(x - 14, 60); c.quadraticCurveTo(x, 150, x, 160); c.quadraticCurveTo(x, 150, x + 14, 60); c.fill();
  }
  garlandRow(c, 0, BACK_W, 56, 20, ['#ff8a00', '#ffc400'], R);
  for (const x of [130, 670]) {
    c.strokeStyle = '#c9a14a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 300); c.stroke();
    const bg2 = c.createLinearGradient(x - 40, 0, x + 40, 0); bg2.addColorStop(0, '#8a5a12'); bg2.addColorStop(0.5, '#ffe08a'); bg2.addColorStop(1, '#8a5a12');
    c.fillStyle = bg2; c.beginPath(); c.moveTo(x - 14, 300); c.quadraticCurveTo(x - 18, 340, x - 44, 380); c.lineTo(x + 44, 380); c.quadraticCurveTo(x + 18, 340, x + 14, 300); c.fill();
    c.fillStyle = '#8a5a12'; c.beginPath(); c.arc(x, 392, 9, 0, TAU); c.fill();
  }
  // Kalash with mango leaves and a coconut, glowing.
  glow(c, 400, 540, 320, 'rgba(255,230,150,1)', 0.55);
  c.save(); c.translate(400, 560);
  for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * 0.28); c.fillStyle = i % 2 ? '#2f7d32' : '#43a047'; c.beginPath(); c.ellipse(0, -120, 18, 70, 0, 0, TAU); c.fill(); c.restore(); }
  c.fillStyle = '#8d5a2b'; c.beginPath(); c.ellipse(0, -110, 46, 54, 0, 0, TAU); c.fill();
  c.fillStyle = '#e53935'; c.beginPath(); c.ellipse(0, -150, 30, 12, 0, 0, TAU); c.fill();
  const kg = c.createLinearGradient(-110, 0, 110, 0); kg.addColorStop(0, '#9a5a10'); kg.addColorStop(0.45, '#ffd76a'); kg.addColorStop(1, '#9a5a10');
  c.fillStyle = kg; c.beginPath(); c.moveTo(-60, -60); c.lineTo(60, -60); c.quadraticCurveTo(70, -40, 40, -30);
  c.quadraticCurveTo(140, 30, 90, 130); c.lineTo(-90, 130); c.quadraticCurveTo(-140, 30, -40, -30); c.quadraticCurveTo(-70, -40, -60, -60); c.fill();
  c.fillStyle = '#c62828'; c.fillRect(-100, 20, 200, 12);
  c.font = '700 64px serif'; c.textAlign = 'center'; c.fillStyle = '#c62828'; c.fillText('ॐ', 0, 100);
  c.restore();
  // A row of diyas on a rangoli floor.
  const fl = c.createLinearGradient(0, 1000, 0, BACK_H); fl.addColorStop(0, '#7a1c06'); fl.addColorStop(1, '#2e0802');
  c.fillStyle = fl; c.fillRect(0, 1000, BACK_W, BACK_H - 1000);
  c.save(); c.translate(400, 1230); c.scale(1, 0.36);
  ['#ffd23f', '#e53935', '#43a047', '#ff8a00', '#8e24aa', '#ffffff'].forEach((col, ring) => {
    const rr = 300 - ring * 48;
    c.fillStyle = col; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + ring * 0.13; c.beginPath(); c.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 34, 22, a, 0, TAU); c.fill(); }
  });
  c.restore();
  for (let i = 0; i < 9; i++) diya(c, 60 + i * 85, 1060 + (i % 2) * 12);
  vignette(c, 0.5);
}
function paintWedding(c: C) {
  const R = rng(37);
  drapes(c, 0, BACK_W, 0, BACK_H, '#8a0f1f', '#5c0814', 7);
  glow(c, 400, 760, 520, 'rgba(255,170,60,0.55)', 0.8);
  const pillar = (x: number) => {
    const gr = c.createLinearGradient(x - 26, 0, x + 26, 0); gr.addColorStop(0, '#8a5a12'); gr.addColorStop(0.5, '#ffe08a'); gr.addColorStop(1, '#8a5a12');
    c.fillStyle = gr; c.fillRect(x - 22, 330, 44, 780);
    for (let y = 360; y < 1100; y += 70) { c.fillStyle = '#ffeaa8'; c.fillRect(x - 28, y, 56, 10); }
    for (let y = 340; y < 1100; y += 26) flower(c, x + 30, y, 9, ['#fff', '#ffe9ef'], R);
  };
  pillar(120); pillar(680);
  c.fillStyle = '#d8a63a'; c.beginPath(); c.moveTo(80, 340); c.quadraticCurveTo(400, 40, 720, 340); c.lineTo(720, 370); c.lineTo(80, 370); c.fill();
  const dm = c.createLinearGradient(0, 120, 0, 370); dm.addColorStop(0, '#ffeaa0'); dm.addColorStop(1, '#b8801e');
  c.fillStyle = dm; c.beginPath(); c.moveTo(100, 345); c.quadraticCurveTo(400, 70, 700, 345); c.closePath(); c.fill();
  c.fillStyle = '#ffeaa0'; c.beginPath(); c.arc(400, 130, 18, 0, TAU); c.fill(); c.fillRect(396, 80, 8, 40);
  garlandRow(c, 90, 710, 370, 15, ['#e0102a', '#ff4d5e'], R);
  for (let i = 0; i < 12; i++) {
    const x = 160 + i * 44, y1 = 580 - Math.sin((i / 11) * Math.PI) * 110;
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 380); c.lineTo(x, y1); c.stroke();
    for (let y = 385; y < y1; y += 15) { c.fillStyle = Math.round(y / 15) % 6 === 0 ? '#e0102a' : '#fffaf0'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
  }
  c.fillStyle = '#9a6a20'; c.beginPath(); c.moveTo(330, 1010); c.lineTo(470, 1010); c.lineTo(440, 1070); c.lineTo(360, 1070); c.fill();
  glow(c, 400, 960, 150, 'rgba(255,150,40,0.9)', 0.9);
  const fl = c.createLinearGradient(0, 1080, 0, BACK_H); fl.addColorStop(0, '#6e0a16'); fl.addColorStop(1, '#2e0309');
  c.fillStyle = fl; c.fillRect(0, 1080, BACK_W, BACK_H - 1080);
  for (let i = 0; i < 160; i++) { c.fillStyle = R() > 0.5 ? '#d3122c' : '#ff8a00'; c.beginPath(); c.ellipse(R() * BACK_W, 1100 + R() * 320, 7, 4, R() * 3, 0, TAU); c.fill(); }
  for (let i = 0; i < 9; i++) diya(c, 60 + i * 85, 1150 + (i % 2) * 10);
  vignette(c, 0.5);
}
function paintReception(c: C) {
  const R = rng(53);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#0a0d24'); bg.addColorStop(0.6, '#2a1430'); bg.addColorStop(1, '#120a12');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.6})`; c.fillRect(R() * BACK_W, R() * 420, 2, 2); }
  for (let i = 0; i < 4; i++) { const x = 40 + i * 240; drapes(c, x, x + 90, 300, 1000, '#e0b25a', '#9a6a28', 3); }
  for (let k = 0; k < 4; k++) stringLights(c, 220 + k * 70, 80, 26);
  const chand = (x: number, y: number, s: number) => {
    glow(c, x, y, s * 3, 'rgba(255,230,170,1)', 0.7);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.fillStyle = '#fff6da'; c.beginPath(); c.arc(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.35, 4, 0, TAU); c.fill(); c.fillRect(x + Math.cos(a) * s - 1, y + Math.sin(a) * s * 0.35, 2, s * 0.5); }
  };
  chand(260, 520, 60); chand(560, 470, 70);
  glow(c, 400, 880, 300, 'rgba(255,200,120,0.8)', 0.5);
  const ln = c.createLinearGradient(0, 960, 0, BACK_H); ln.addColorStop(0, '#1d3a1c'); ln.addColorStop(1, '#0b170b'); c.fillStyle = ln; c.fillRect(0, 960, BACK_W, BACK_H - 960);
  const table = (x: number, y: number, s: number) => {
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x, y + s * 0.9, s * 1.3, s * 0.3, 0, 0, TAU); c.fill();
    const tc = c.createLinearGradient(0, y - s * 0.2, 0, y + s); tc.addColorStop(0, '#f6d27a'); tc.addColorStop(1, '#a8781e');
    c.fillStyle = tc; c.beginPath(); c.moveTo(x - s * 1.1, y); c.lineTo(x - s * 1.2, y + s * 0.85); c.quadraticCurveTo(x, y + s * 1.05, x + s * 1.2, y + s * 0.85); c.lineTo(x + s * 1.1, y); c.fill();
    c.fillStyle = '#fff3d6'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * 0.3, 0, 0, TAU); c.fill();
    for (let i = 0; i < 7; i++) flower(c, x - 20 + R() * 40, y - 22 - R() * 20, 10, ['#fff', '#f7c6d0'], R);
    glow(c, x, y - 10, s * 0.7, 'rgba(255,200,110,1)', 0.5);
  };
  table(150, 1060, 70); table(420, 1040, 60); table(650, 1070, 72); table(280, 1230, 90); table(580, 1250, 92);
  vignette(c, 0.55);
}
function paintGeneral(c: C) {
  const R = rng(61);
  drapes(c, 0, BACK_W, 0, BACK_H, '#f6d6d8', '#e7b3b9', 8);
  glow(c, 400, 600, 520, 'rgba(255,245,230,1)', 0.6);
  for (let k = 0; k < 3; k++) stringLights(c, 120 + k * 60, 60, 22);
  // A floral arch of roses and white blooms with greenery.
  c.save(); c.translate(400, 1080);
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI + (i / 60) * Math.PI, rx = 300, ry = 760;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry * (i > 2 && i < 58 ? 1 : 1);
    leaves(c, x - 30, x + 30, y - 30, y + 30, R, 5);
    flower(c, x + (R() - 0.5) * 26, y + (R() - 0.5) * 26, 22 + R() * 10, R() > 0.45 ? ['#c2185b', '#e91e63', '#f48fb1'] : ['#ffffff', '#fdeef2', '#f8d7df'], R);
  }
  c.restore();
  const fl = c.createLinearGradient(0, 1080, 0, BACK_H); fl.addColorStop(0, '#d9a5ae'); fl.addColorStop(1, '#8c4f5c');
  c.fillStyle = fl; c.fillRect(0, 1080, BACK_W, BACK_H - 1080);
  for (let i = 0; i < 140; i++) { c.fillStyle = R() > 0.5 ? '#e91e63' : '#ffffff'; c.beginPath(); c.ellipse(R() * BACK_W, 1100 + R() * 320, 7, 4, R() * 3, 0, TAU); c.fill(); }
  vase(c, 90, 960, R, ['#e91e63', '#ffffff', '#f48fb1']); vase(c, 710, 960, R, ['#ffffff', '#e91e63', '#f8bbd0']);
  vignette(c, 0.4);
}

/** An engagement: the floral arch, with a pair of golden rings glowing in it. */
function paintEngagement(c: C) {
  paintGeneral(c);
  glow(c, 400, 520, 300, 'rgba(255,236,180,1)', 0.55);
  c.save(); c.globalAlpha = 0.35; c.lineWidth = 18;
  for (const [x, col] of [[340, '#c9962e'], [460, '#e0b54a']] as const) { c.strokeStyle = col; c.beginPath(); c.ellipse(x, 520, 120, 120, 0, 0, TAU); c.stroke(); }
  c.restore();
}

/** The new home: an open doorway glowing from inside, a toran above, kalash, diyas and a rangoli at the threshold. */
function paintHome(c: C) {
  const R = rng(73);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#3a1a08'); bg.addColorStop(0.6, '#7a3a12'); bg.addColorStop(1, '#2a1006');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  const L = 210, Rt = 590, T = 300, B = 1040;
  const arch = () => { c.beginPath(); c.moveTo(L, B); c.lineTo(L, T + 120); c.quadraticCurveTo(L, T, 400, T - 30); c.quadraticCurveTo(Rt, T, Rt, T + 120); c.lineTo(Rt, B); c.closePath(); };
  // Carved wooden frame, then the lit room inside.
  c.save(); c.translate(400, (T + B) / 2); c.scale(1.16, 1.07); c.translate(-400, -(T + B) / 2); arch(); c.fillStyle = '#5a3218'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#e8b64a'; c.stroke(); c.restore();
  arch(); const room = c.createRadialGradient(400, 780, 40, 400, 700, 520); room.addColorStop(0, '#ffe2a0'); room.addColorStop(0.4, '#d9862e'); room.addColorStop(1, '#3a1606'); c.fillStyle = room; c.fill();
  // Doors swung open.
  for (const [x, d] of [[L, 1], [Rt, -1]] as const) {
    c.fillStyle = '#6a3a1c'; c.beginPath(); c.moveTo(x, B); c.lineTo(x, T + 120); c.lineTo(x + d * 46, T + 160); c.lineTo(x + d * 46, B - 24); c.closePath(); c.fill();
    c.fillStyle = '#e8b64a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + d * 23, T + 210 + k * 140, 5, 0, TAU); c.fill(); }
  }
  // Toran of mango leaves and marigolds over the door.
  for (let i = 0; i < 13; i++) {
    const x = L - 30 + i * ((Rt - L + 60) / 12);
    c.fillStyle = i % 2 ? '#2f7d32' : '#3f9a3a'; c.beginPath(); c.moveTo(x - 13, T - 40); c.quadraticCurveTo(x, T + 40, x, T + 50); c.quadraticCurveTo(x, T + 40, x + 13, T - 40); c.fill();
  }
  garlandRow(c, L - 50, Rt + 50, T - 44, 17, ['#ff8a00', '#ffc400'], R);
  // Floor, rangoli and diyas at the threshold; a brass kalash on each side.
  c.fillStyle = '#2a1006'; c.fillRect(0, B, BACK_W, BACK_H - B);
  c.save(); c.translate(400, B + 120); c.scale(1, 0.34);
  ['#ffd23f', '#e53935', '#ffffff', '#ff8a00', '#43a047'].forEach((col, ring) => {
    const rr = 260 - ring * 46;
    c.fillStyle = col; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU + ring * 0.14; c.beginPath(); c.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 30, 20, a, 0, TAU); c.fill(); }
  });
  c.restore();
  for (const x of [110, 690]) {
    c.save(); c.translate(x, B + 10);
    for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.32); c.fillStyle = i % 2 ? '#2f7d32' : '#43a047'; c.beginPath(); c.ellipse(0, -150, 12, 44, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#8d5a2b'; c.beginPath(); c.ellipse(0, -140, 28, 33, 0, 0, TAU); c.fill();
    const kg = c.createLinearGradient(-70, 0, 70, 0); kg.addColorStop(0, '#9a5a10'); kg.addColorStop(0.45, '#ffd76a'); kg.addColorStop(1, '#9a5a10');
    c.fillStyle = kg; c.beginPath(); c.moveTo(-34, -108); c.lineTo(34, -108); c.quadraticCurveTo(90, -50, 56, 0); c.lineTo(-56, 0); c.quadraticCurveTo(-90, -50, -34, -108); c.fill();
    c.restore();
  }
  for (let i = 0; i < 7; i++) diya(c, 160 + i * 80, B + 250 + (i % 2) * 14);
  vignette(c, 0.5);
}

/** A birthday party: bunting, balloons, fairy lights and a cake on a table. */
function paintParty(c: C) {
  const R = rng(91);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#2a1250'); bg.addColorStop(0.55, '#6a2a7a'); bg.addColorStop(1, '#2a0f30');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  const cols = ['#ff5a8a', '#ffc400', '#3ad6ff', '#7a5aff', '#2ec4a0', '#ff8a3d'];
  // Confetti specks across the wall.
  for (let i = 0; i < 160; i++) { c.fillStyle = cols[i % 6]; c.globalAlpha = 0.5; c.fillRect(R() * BACK_W, 200 + R() * 900, 8, 4); }
  c.globalAlpha = 1;
  // Two rows of bunting.
  for (const [y, sag] of [[60, 60], [170, 40]] as const) {
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(400, y + sag * 2, 800, y); c.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14, x = t * 800, yy = y + Math.sin(t * Math.PI) * sag;
      c.fillStyle = cols[(i + (y > 100 ? 3 : 0)) % 6]; c.beginPath(); c.moveTo(x - 24, yy); c.lineTo(x + 24, yy); c.lineTo(x, yy + 52); c.closePath(); c.fill();
    }
  }
  stringLights(c, 260, 50, 22);
  // Balloon bunches at the sides.
  for (const [x, y, r, k] of [[90, 470, 62, 0], [170, 380, 54, 1], [70, 620, 50, 2], [710, 460, 62, 3], [630, 370, 54, 4], [730, 610, 50, 5]] as const) {
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r * 1.15); c.quadraticCurveTo(x + 20, y + 260, x, y + 420); c.stroke();
    c.fillStyle = cols[k]; c.beginPath(); c.ellipse(x, y, r, r * 1.16, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.2, r * 0.32, -0.4, 0, TAU); c.fill();
  }
  // A table with a two-tier cake.
  c.fillStyle = '#1e0a22'; c.fillRect(0, 1080, BACK_W, BACK_H - 1080);
  c.fillStyle = '#fff3f8'; c.fillRect(180, 1060, 440, 30);
  for (const [w, h, y, col] of [[300, 120, 940, '#ff5a8a'], [200, 90, 850, '#ffc400']] as const) {
    c.fillStyle = col; c.fillRect(400 - w / 2, y, w, h);
    c.fillStyle = '#fff8ee'; c.fillRect(400 - w / 2, y, w, 20);
    for (let i = 0; i < w / 30; i++) { c.beginPath(); c.arc(400 - w / 2 + 15 + i * 30, y + 20, 13, 0, Math.PI); c.fill(); }
  }
  for (let i = 0; i < 4; i++) { const x = 340 + i * 40; c.fillStyle = '#fff'; c.fillRect(x - 5, 800, 10, 50); glow(c, x, 790, 30, 'rgba(255,214,120,1)', 0.8); c.fillStyle = '#ffd36a'; c.beginPath(); c.ellipse(x, 790, 7, 13, 0, 0, TAU); c.fill(); }
  vignette(c, 0.45);
}

/** A godh bharai: a pastel room with a flower swing, bangles and soft petals. */
function paintShower(c: C) {
  const R = rng(57);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#ffe8f0'); bg.addColorStop(0.6, '#ffd6e2'); bg.addColorStop(1, '#f2b8cc');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  glow(c, 400, 560, 420, 'rgba(255,255,255,1)', 0.6);
  // A garlanded beam and the flower swing.
  c.fillStyle = '#8a5a2a'; c.fillRect(80, 120, 640, 26);
  garlandRow(c, 80, 720, 150, 15, ['#ff8a00', '#ffc400'], R);
  for (const x of [230, 570]) {
    for (let y = 160; y < 700; y += 22) { c.fillStyle = (y / 22) % 2 ? '#ffb02a' : '#fffdf2'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
  }
  c.fillStyle = '#8a5a2a'; c.fillRect(200, 700, 400, 34);
  c.fillStyle = '#e8467a'; c.beginPath(); c.moveTo(210, 702); c.quadraticCurveTo(400, 640, 590, 702); c.closePath(); c.fill();
  for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#ffb02a' : '#fffdf2'; c.beginPath(); c.arc(210 + i * 20.5, 742, 9, 0, TAU); c.fill(); }
  // Bangle stacks on a tray below.
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(400, 1150, 260, 60, 0, 0, TAU); c.fill();
  const cols = ['#e8467a', '#2e8a3a', '#2a5ad6', '#e8a51a', '#c9962e', '#9a1a6a'];
  for (let k = 0; k < 5; k++) for (let j = 0; j < 6; j++) { c.strokeStyle = cols[(k + j) % 6]; c.lineWidth = 9; c.beginPath(); c.ellipse(250 + k * 75, 1150 - j * 13, 34, 12, 0, 0, TAU); c.stroke(); }
  for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? '#ffb02a' : '#ff7aa2'; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(R() * BACK_W, R() * BACK_H, 6, 11, R() * 3, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  vignette(c, 0.3);
}

/** A baby's ceremony: a pastel nursery with a cradle under a moon and stars. */
function paintBaby(c: C) {
  const R = rng(33);
  const bg = c.createLinearGradient(0, 0, 0, BACK_H); bg.addColorStop(0, '#dcecff'); bg.addColorStop(0.6, '#eef5ff'); bg.addColorStop(1, '#ffe6ef');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  for (let i = 0; i < 40; i++) { const x = R() * BACK_W, y = R() * 700; c.fillStyle = i % 2 ? '#ffd76a' : '#ffffff'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, r = k % 2 ? 5 : 12; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
  // A crescent moon.
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(400, 300, 110, 0, TAU); c.fill();
  c.fillStyle = '#dcecff'; c.beginPath(); c.arc(450, 270, 100, 0, TAU); c.fill();
  // The cradle on its stand.
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(180, 1140); c.lineTo(400, 560); c.lineTo(620, 1140); c.stroke();
  const wood = c.createLinearGradient(0, 760, 0, 980); wood.addColorStop(0, '#c08a4a'); wood.addColorStop(1, '#7a4a1a');
  c.fillStyle = wood; c.beginPath(); c.moveTo(200, 800); c.quadraticCurveTo(400, 1060, 600, 800); c.closePath(); c.fill();
  c.fillStyle = '#ffb6cc'; c.beginPath(); c.moveTo(214, 800); c.quadraticCurveTo(400, 740, 586, 800); c.closePath(); c.fill();
  for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? '#ffc400' : '#fffdf2'; c.beginPath(); c.arc(208 + i * 22.5, 812 + Math.sin((i / 17) * Math.PI) * 90, 9, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(400, 1200, 300, 50, 0, 0, TAU); c.fill();
  vignette(c, 0.25);
}

/** An anniversary: a candlelit evening with roses and floating hearts. */
function paintLove(c: C) {
  const R = rng(19);
  const bg = c.createRadialGradient(400, 700, 80, 400, 700, 900); bg.addColorStop(0, '#7a2a3a'); bg.addColorStop(0.55, '#4a1224'); bg.addColorStop(1, '#1e0610');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  stringLights(c, 120, 60, 20);
  // Floating hearts.
  for (let i = 0; i < 26; i++) {
    const x = R() * BACK_W, y = 200 + R() * 800, s = 10 + R() * 22;
    c.fillStyle = i % 3 ? 'rgba(255,140,170,.35)' : 'rgba(255,214,140,.4)';
    c.beginPath(); c.moveTo(x, y + s * 0.3); c.bezierCurveTo(x - s, y - s * 0.6, x - s * 0.2, y - s * 1.2, x, y - s * 0.5); c.bezierCurveTo(x + s * 0.2, y - s * 1.2, x + s, y - s * 0.6, x, y + s * 0.3); c.fill();
  }
  // A table with two candles and roses.
  c.fillStyle = '#12040a'; c.fillRect(0, 1080, BACK_W, BACK_H - 1080);
  c.fillStyle = '#f7e6d8'; c.fillRect(160, 1060, 480, 28);
  for (const x of [320, 480]) {
    c.fillStyle = '#fff6e6'; c.fillRect(x - 14, 900, 28, 160);
    glow(c, x, 880, 90, 'rgba(255,200,110,1)', 0.8);
    c.fillStyle = '#ffd36a'; c.beginPath(); c.ellipse(x, 880, 9, 20, 0, 0, TAU); c.fill();
  }
  for (const [x, y] of [[230, 1040], [570, 1040], [400, 1046]] as const) { c.fillStyle = '#c8102e'; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.strokeStyle = '#8a0a1e'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 9, 0, 5); c.stroke(); }
  vignette(c, 0.5);
}

/** A prayer meeting: a still, dim room with white flowers and a single diya. */
function paintPrayer(c: C) {
  const bg = c.createRadialGradient(400, 700, 60, 400, 700, 900); bg.addColorStop(0, '#2e2a26'); bg.addColorStop(0.6, '#1a1816'); bg.addColorStop(1, '#0c0b0a');
  c.fillStyle = bg; c.fillRect(0, 0, BACK_W, BACK_H);
  glow(c, 400, 900, 260, 'rgba(255,214,150,1)', 0.35);
  // White flowers along a low table.
  c.fillStyle = '#16130f'; c.fillRect(0, 1040, BACK_W, BACK_H - 1040);
  for (let i = 0; i < 26; i++) {
    const x = 120 + i * 22, y = 1030 + (i % 3) * 6;
    for (let k = 0; k < 5; k++) { c.fillStyle = '#f6f4ec'; c.beginPath(); c.ellipse(x + Math.cos((k / 5) * TAU) * 6, y + Math.sin((k / 5) * TAU) * 6, 5, 8, (k / 5) * TAU, 0, TAU); c.fill(); }
  }
  diya(c, 400, 1000);
  vignette(c, 0.55);
}

const PAINT: Record<FnKind, (c: C) => void> = {
  haldi: paintHaldi, mehndi: paintMehndi, sangeet: paintSangeet, puja: paintPuja,
  wedding: paintWedding, reception: paintReception, engagement: paintEngagement, home: paintHome, party: paintParty, shower: paintShower, baby: paintBaby, love: paintLove, prayer: paintPrayer, general: paintGeneral,
};
const painted = new Map<FnKind, HTMLCanvasElement>();

/** The backdrop for a kind of function, BACK_W × BACK_H, painted on first use. */
export function backdrop(kind: FnKind): HTMLCanvasElement {
  let b = painted.get(kind);
  if (!b) {
    b = document.createElement('canvas'); b.width = BACK_W; b.height = BACK_H;
    PAINT[kind](b.getContext('2d')!);
    painted.set(kind, b);
  }
  return b;
}

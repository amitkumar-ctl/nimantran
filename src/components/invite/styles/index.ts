import type { Layout } from '@/lib/themes';
import type { StyleView } from './common';
import { rajwada } from './Rajwada';
import { bagh } from './Bagh';
import { patrika } from './Patrika';
import { mehfil } from './Mehfil';
import { filmy } from './Filmy';
import { lifafa } from './Lifafa';
import { kovil } from './Kovil';
import { jaali } from './Jaali';
import { warli } from './Warli';
import { madhubani } from './Madhubani';
import { phulkari } from './Phulkari';
import { chikan } from './Chikan';
import { mandap } from './Mandap';
import { haveli } from './Haveli';
import { pichwai } from './Pichwai';
import { monogram } from './Monogram';
import { sheesh } from './Sheesh';
import { chinar } from './Chinar';
import { banarasi } from './Banarasi';
import { dwaar } from './Dwaar';
import { mangal } from './Mangal';
import { aangan } from './Aangan';
import { gubbare } from './Gubbare';
import { mithaas } from './Mithaas';
import { swarna } from './Swarna';
import { ank } from './Ank';
import { dino } from './Dino';
import { jungle } from './Jungle';
import { akshar } from './Akshar';
import { shaam } from './Shaam';
import { polaroid } from './Polaroid';
import { dost } from './Dost';
import { khilone } from './Khilone';
import { pari } from './Pari';
import { phere } from './Phere';
import { darshan, saath, ishq, savedate, wisteria, sweethome, genda, vandana, katha, seemant, mamta, hamsafar, tiranga } from './Illustrated';
import { dulaar, roop, hariyali, chandni, komal, neelam, kanchi, jodi, ghanti, gulaab, utsav, kaanch, sahil, saanjh, mehrab, noor, mallige, jashan, sitara, kutumb, parivaar, lantern, picado, hanok, habesha, bosphorus, andes, kebaya, santorini, majlis, orchard, steppe, kente, midsummer, aodai, korowai, yuino, gele, tartan, riad, qandeel, angoothi, gulshan, shirini, mubarak, minar, izhaar, aarsi, baori, rangmahal, kinara, saptapadi, sindoor, darbar, dhol, chadar, chapel, confetti, altar, bower, aisle, dehleez, roshni, deepmala, nivas, selfie, tortai, pehla, mombatti } from './Painted';
import { kangan, chanda, kumbh, rangoli, jhulna, paalna, mor, kamal, thali, kolam, mehndi, gubbara, padchinh, ghantika, jharokha, phoolmala, peepal, sonera, chhatri, gulabi } from './Framed';
import { choodi } from './Choodi';
import { jhoola } from './Jhoola';
import { lori } from './Lori';
import { palna } from './Palna';
import { kadam } from './Kadam';
import { katori } from './Katori';
import { totaMaina } from './TotaMaina';
import { jubilee } from './Jubilee';
import { yaadein } from './Yaadein';
import { jyoti } from './Jyoti';
import { pushpanjali } from './Pushpanjali';
import { smriti } from './Smriti';

/** Every styled look; 'classic' is rendered by InviteView/ThemeSwatch themselves. */
export const STYLE_VIEWS: Record<Exclude<Layout, 'classic'>, StyleView> = {
  rajwada, bagh, patrika, mehfil, filmy, lifafa, kovil, jaali,
  warli, madhubani, phulkari, chikan, mandap, haveli, pichwai, monogram,
  sheesh, chinar, banarasi, phere, darshan, saath, ishq,
  savedate, wisteria, sweethome, genda, vandana, katha, seemant, mamta, hamsafar, tiranga,
  dulaar, roop, hariyali, chandni, komal, neelam, kanchi, jodi, ghanti, gulaab, utsav, kaanch, sahil, saanjh, mehrab, noor, mallige, jashan, sitara, kutumb, parivaar,
  lantern, picado, hanok, habesha, bosphorus, andes, kebaya, santorini, majlis, orchard, steppe, kente, midsummer, aodai, korowai, yuino, gele, tartan, riad,
  qandeel, angoothi, gulshan, shirini, mubarak, minar, izhaar, aarsi, baori, rangmahal, kinara, saptapadi, sindoor, darbar, dhol, chadar,
  chapel, confetti, altar, bower, aisle, dehleez, roshni, deepmala, nivas,
  selfie, tortai, pehla, mombatti,
  kangan, chanda, kumbh, rangoli, jhulna, paalna, mor, kamal, thali, kolam, mehndi, gubbara, padchinh, ghantika, jharokha, phoolmala, peepal, sonera, chhatri, gulabi,
  dwaar, mangal, aangan,
  gubbare, mithaas, swarna, ank, dino, jungle, akshar, shaam, polaroid, dost, khilone, pari,
  choodi, jhoola, lori,
  palna, kadam, katori,
  tota: totaMaina, jubilee, yaadein,
  jyoti, pushpanjali, smriti,
};

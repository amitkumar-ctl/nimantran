import { paintingOf, type Painting } from '@/lib/templates/paintings';
import type { Layout } from '@/lib/templates/types';
import { ArtHero, colorsOf, fit, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';
import { PaintedClip } from './PaintedClip';
import { PartyEvents } from './party';
import { CardText } from './scenery';

/*
 * Painted designs for the godh bharai: an illustrated scene that moves (the
 * family blink and smile, garlands sway, diyas flicker, petals fall), on a
 * loop at the top of the invite, and the family's own words on a panel of
 * colour below it, in any language. The video invite plays the same scene.
 *   Dulaar (the couple on a swing, the grandmother feeding them); Roop, Hariyali,
 *   Chandni and Komal (one garden scene, four outfits); Neelam, Kanchi, Jodi,
 *   Ghanti, Gulaab, Utsav; Kaanch, Sahil and Saanjh (the parents-to-be together
 *   in a glasshouse, by the sea, and on the beach at sunset); Mehrab (in a
 *   courtyard of terracotta arches and olive trees); Noor, Mallige and Jashan
 *   (a Muslim, a South Indian and a Sikh couple under the same arch of roses);
 *   Sitara (a couple in a glasshouse), Kutumb and Parivaar (the whole family).
 */

/** How much of the phone screen the picture takes, top down (the panel starts a little above its foot). */
const PIC = { portrait: 61.6, landscape: 56 };

function painted(layout: Layout): StyleView {
  const p = paintingOf(layout) as Painting;
  const wide = p.w > p.h, pic = wide ? PIC.landscape : PIC.portrait;
  function Hero({ invite, design, framed, H1, t }: StyleProps) {
    const c = colorsOf(design);
    return (
      <ArtHero framed={framed}>
        <div className="absolute inset-0" style={{ background: c.heroTo }} />
        <PaintedClip src={p.clip} poster={p.poster} className="absolute inset-x-0 top-0 w-full object-cover"
          style={{ height: `${pic}%`, objectPosition: `${p.focus[0] * 100}% 40%` }} />
        {/* The picture's foot melts into the panel. */}
        <div className="absolute inset-x-0" style={{ top: `${pic - 12}%`, height: '12.5%', background: `linear-gradient(to bottom, transparent, ${c.heroTo})` }} />
        <CardText invite={invite} t={t} H1={H1} box={wide ? 'inset-x-[6%] top-[53%] bottom-[4%] justify-center' : 'inset-x-[6%] top-[58.6%] bottom-[4%] justify-center'} ink={c.heroText} accent={c.accent} names="inline" title titleFirst
          namesClass="font-script text-[8.6cqw]" titleClass="font-script text-[11cqw]" blessingClass="text-[3.6cqw]" kickerClass="text-[3.3cqw] opacity-90" date="line" />
      </ArtHero>
    );
  }
  function Events(props: StyleProps) {
    const c = colorsOf(props.design);
    return <PartyEvents {...props} c={c} title="font-script text-[48px] font-normal" />;
  }
  function Swatch({ design, names: [a, b], size }: SwatchProps) {
    const c = colorsOf(design), s = b ? `${a} & ${b}` : a;
    const ph = wide ? 300 : 400 * (p.h / p.w);
    return (
      <SwatchSvg size={size} band={60}>
        <rect width="400" height="500" fill={c.heroTo} />
        <image href={p.thumb} x="0" y="0" width="400" height={ph} preserveAspectRatio="xMidYMid slice" />
        <defs><linearGradient id={`pp-${layout}-${design.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroTo} stopOpacity="0" /><stop offset="1" stopColor={c.heroTo} /></linearGradient></defs>
        <rect y={ph - 90} width="400" height="91" fill={`url(#pp-${layout}-${design.id})`} />
        <rect y={ph} width="400" height={500 - ph + 1} fill={c.heroTo} />
        <SvgScript text={s} y={Math.min(470, ph + 34)} size={fit(s, 34, 330, 0.5)} fill={c.accent} latinFont={SVG_FONT.vibes} width={330} />
      </SwatchSvg>
    );
  }
  return { Hero, Events, Swatch, rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] font-normal text-inv-heading', subClass: 'text-muted' } };
}

export const dulaar = painted('dulaar');
export const roop = painted('roop');
export const hariyali = painted('hariyali');
export const chandni = painted('chandni');
export const komal = painted('komal');
export const neelam = painted('neelam');
export const kanchi = painted('kanchi');
export const jodi = painted('jodi');
export const ghanti = painted('ghanti');
export const gulaab = painted('gulaab');
export const utsav = painted('utsav');
export const kaanch = painted('kaanch');
export const sahil = painted('sahil');
export const saanjh = painted('saanjh');
export const mehrab = painted('mehrab');
export const noor = painted('noor');
export const mallige = painted('mallige');
export const jashan = painted('jashan');
export const sitara = painted('sitara');
export const kutumb = painted('kutumb');
export const parivaar = painted('parivaar');

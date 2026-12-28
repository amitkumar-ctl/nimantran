import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Butterfly, Elephant, Giraffe, Lion, Tiger } from './critters';
import { Crown, DateRow, Grass, Hearts, Leaves, MID, PartyDefs, PartyEvents, Pennants, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Jungle Safari (a child's birthday, with a photo): the photo in a soft wavy
 * frame with a glowing edge and a glitter crown, while a giraffe peeks in from
 * the top, a lion from behind a tree, and a tiger cub and an elephant sit by
 * the trees below. Butterflies, hearts and bunting. With no photo, a lion cub
 * smiles from the frame.
 */
const BLOB = (() => {
  const n = 9, cx = MID, cy = 250, r = 118, pts: string[] = [];
  for (let i = 0; i <= 72; i++) { const a = (i / 72) * Math.PI * 2, rr = r + Math.sin(a * n) * 9; pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr * 1.02).toFixed(1)}`); }
  return `M${pts.join('L')}Z`;
})();

function Tree({ x, flip = false }: { x: number; flip?: boolean }) {
  return <path d={flip ? `M${x} 844V560C${x - 6} 520 ${x - 30} 500 ${x - 40} 470L${x - 30} 466C${x - 10} 490 ${x + 8} 500 ${x + 20} 520V844Z` : `M${x} 844V560C${x + 6} 520 ${x + 30} 500 ${x + 40} 470L${x + 30} 466C${x + 10} 490 ${x - 8} 500 ${x - 20} 520V844Z`} fill="#8a5a36" />;
}

function Art({ c, id, pic, placeholder }: { c: FullColors; id: string; pic: Pic | null; placeholder: boolean }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs><clipPath id={`${id}-blob`}><path d={BLOB} /></clipPath></defs>
      <rect width={W} height={H} fill={c.surface} />
      <Pennants x1={250} y1={-6} x2={400} y2={60} sag={14} n={5} fills={['#f6d33c', '#8cc63f']} size={1.4} str="#9ab848" />
      <Leaves x={392} y={330} a={190} s={0.6} />
      {/* the glow ring and the photo */}
      <path d={BLOB} fill="none" stroke={c.heroVia} strokeWidth="26" opacity=".8" filter={`url(#${id}-soft)`} />
      <path d={BLOB} fill="#fff" stroke="#fff8e6" strokeWidth="12" />
      <g clipPath={`url(#${id}-blob)`}>
        {pic ? <SvgPic pic={pic} x={MID - 130} y={120} w={260} h={260} fill={0.62} faceY={0.45} />
          : placeholder ? <SvgPicPlaceholder id={id} x={MID - 130} y={120} w={260} h={260} label="" />
          : <><rect x={MID - 130} y={120} width="260" height="260" fill={c.heroVia} /><Lion x={MID} y={250} s={1.25} body={false} /></>}
      </g>
      <Crown x={MID} y={112} s={0.62} id={id} />
      <Giraffe x={-6} y={140} s={0.95} />
      <Tree x={384} flip /><Lion x={372} y={540} s={0.6} />
      <Tree x={10} /><Tiger x={52} y={770} s={0.6} />
      <Elephant x={340} y={772} s={0.56} />
      <Grass x={52} y={836} w={130} h={20} /><Grass x={340} y={836} w={130} h={20} />
      <Butterfly x={60} y={420} s={0.9} c1="#f4a259" /><Butterfly x={340} y={220} s={0.7} c1="#f6b6c8" a={20} />
      <Hearts pts={[[110, 330, 1.2], [300, 400, 1], [250, 560, 0.9], [60, 520, 0.8]]} col={['#f6b6c8', '#f6c94a', '#9bd27a']} />
      <g filter={`url(#${id}-wash)`} opacity=".5"><ellipse cx="200" cy="830" rx="120" ry="30" fill="#e8d36a" /></g>
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `jg-${design.id}`;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} /></svg>
      <div className="absolute inset-x-[20%] top-[50%] bottom-[4%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 font-lora text-[3.4cqw] leading-snug tracking-[.06em] text-ink uppercase" latinClass="" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-script')} mt-[2cqw] text-[11cqw] leading-none text-ink`}>{invite.partner1}{t.lang === 'en' ? '’s' : ''}</H1>
        {invite.blessing && <ScriptText text={invite.blessing} className="mt-[1cqw] text-[8cqw] font-extrabold text-inv-heading" latinClass="font-baloo text-[10.5cqw] tracking-[.12em] uppercase" />}
        <DateRow invite={invite} t={t} className="mt-[2.5cqw]" dayClass="font-bodoni text-[13cqw] font-bold text-inv-heading" sideClass="text-[3.3cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[2.5cqw] font-lora text-[3.4cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2cqw] max-w-[46cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design);
  return <PartyEvents {...props} c={c} title="font-baloo font-extrabold"
    emblem={(i) => <svg viewBox="-60 -50 120 100" className="h-full w-full">{[<Lion key="l" x={0} y={4} s={0.9} body={false} />, <Tiger key="t" x={0} y={4} s={0.85} />, <Elephant key="e" x={0} y={0} s={0.8} />][i % 3]}</svg>} />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `jgs-${design.id}`;
  return (
    <SwatchSvg size={size} band={110}>
      <g transform="translate(5 -10) scale(1 .78)"><Art c={c} id={id} pic={null} placeholder /></g>
      <text x="200" y="380" textAnchor="middle" fontSize={fit(a, 44, 220, 0.5)} style={{ fontFamily: SVG_FONT.vibes }} fill="#2a1a14">{a}</text>
    </SwatchSvg>
  );
}

export const jungle: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[32px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};

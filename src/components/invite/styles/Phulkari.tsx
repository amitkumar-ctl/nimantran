import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Phulkari: a Punjabi bagh dupatta. Khaddar cloth covered edge to edge in
 * satin-stitched geometric flowers (eight rhombus petals whose stitches run
 * along their length), with the names on a plain panel of cloth framed by a
 * running stitch and a row of stitched triangles.
 *
 * The embroidery is one SVG pattern tile, so it costs the same however much
 * cloth it covers.
 */

/** One rhombus petal (base at the origin, tip at -len) filled with parallel satin stitches. */
function Petal({ len, w, thread, shade }: { len: number; w: number; thread: string; shade: string }) {
  const lines = [-0.7, -0.35, 0, 0.35, 0.7].map((t) => {
    const x = (t * w) / 2;
    const dy = (Math.abs(x) * len) / w;
    return `M${r2(x)} ${r2(-dy)}L${r2(x)} ${r2(-len + dy)}`;
  });
  return (
    <g>
      <path d={`M0 0L${r2(w / 2)} ${r2(-len / 2)}L0 ${-len}L${r2(-w / 2)} ${r2(-len / 2)}Z`} fill={thread} />
      <path d={lines.join('')} stroke={shade} strokeOpacity=".35" strokeWidth=".55" />
    </g>
  );
}

function Flower({ r, a, b, shade }: { r: number; a: string; b: string; shade: string }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}><Petal len={r} w={r * 0.36} thread={i % 2 ? b : a} shade={shade} /></g>
      ))}
      <rect x={-r * 0.14} y={-r * 0.14} width={r * 0.28} height={r * 0.28} transform="rotate(45)" fill={b} />
    </g>
  );
}

/** The embroidery tile: a big flower in the middle, quarter diamonds at the corners. */
function Embroidery({ id, c, tile = 78 }: { id: string; c: FullColors; tile?: number }) {
  const h = tile / 2;
  const diamond = (x: number, y: number) => <path key={`${x}${y}`} d={`M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}Z`} fill={c.alt} />;
  return (
    <defs>
      <pattern id={`${id}-weave`} width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0H4M0 2H4" stroke={c.deep} strokeOpacity=".18" strokeWidth=".6" />
        <path d="M0 0V4M2 0V4" stroke="#fff" strokeOpacity=".05" strokeWidth=".6" />
      </pattern>
      <pattern id={`${id}-bagh`} width={tile} height={tile} patternUnits="userSpaceOnUse">
        <rect width={tile} height={tile} fill={`url(#${id}-weave)`} />
        <g transform={`translate(${h} ${h})`}><Flower r={h * 0.82} a={c.accent} b={c.alt} shade={c.deep} /></g>
        {[[0, 0], [tile, 0], [0, tile], [tile, tile]].map(([x, y]) => diamond(x, y))}
        <path d={`M${h} 2L${h + 3} 5L${h} 8L${h - 3} 5Z M${h} ${tile - 2}L${h + 3} ${tile - 5}L${h} ${tile - 8}L${h - 3} ${tile - 5}Z M2 ${h}L5 ${h + 3}L8 ${h}L5 ${h - 3}Z M${tile - 2} ${h}L${tile - 5} ${h + 3}L${tile - 8} ${h}L${tile - 5} ${h - 3}Z`} fill={c.accent} />
      </pattern>
    </defs>
  );
}

/** A plain panel of cloth framed by running stitch and stitched triangles. */
function Panel({ x, y, w, h, c, id }: { x: number; y: number; w: number; h: number; c: FullColors; id: string }) {
  const tri = (x0: number, y0: number, n: number, step: number, horiz: boolean, flip: number) =>
    Array.from({ length: n }, (_, i) => {
      const px = horiz ? x0 + i * step : x0, py = horiz ? y0 : y0 + i * step;
      return horiz
        ? `M${r2(px)} ${py}l${r2(step / 2)} ${flip * 7}l${r2(step / 2)} ${-flip * 7}Z`
        : `M${px} ${r2(py)}l${flip * 7} ${r2(step / 2)}l${-flip * 7} ${r2(step / 2)}Z`;
    }).join('');
  const nx = Math.floor((w - 16) / 14), ny = Math.floor((h - 16) / 14);
  const sx = (w - 16) / nx, sy = (h - 16) / ny;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={c.heroVia} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-weave)`} />
      <path d={tri(x + 8, y + 8, nx, sx, true, 1) + tri(x + 8, y + h - 8, nx, sx, true, -1) + tri(x + 8, y + 8, ny, sy, false, 1) + tri(x + w - 8, y + 8, ny, sy, false, -1)} fill={c.alt} />
      <rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} fill="none" stroke={c.accent} strokeWidth="1.6" strokeDasharray="5 4" />
    </g>
  );
}

function Cloth({ c, id }: { c: FullColors; id: string }) {
  const W = 390, H = 844;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <Embroidery id={id} c={c} />
      <rect width={W} height={H} fill={c.heroVia} />
      <rect width={W} height={H} fill={`url(#${id}-bagh)`} />
      <Panel x={40} y={150} w={W - 80} h={520} c={c} id={id} />
    </svg>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Cloth c={c} id={`pk-${framed ? 'p' : 'm'}`} />
      <div className="absolute inset-x-[17%] top-[21%] bottom-[24%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5cqw] leading-tight text-inv-accent" latinClass="font-josefin uppercase tracking-[0.2em] text-[3.8cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[4cqw] font-josefin font-semibold tracking-[0.04em] uppercase text-inv-accent" amp="font-normal normal-case"
          sizes={['text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]', 'text-[6cqw]']} />
        <span className="my-[3.5cqw] block h-[1.4cqw] w-[30cqw]" style={{ background: `repeating-linear-gradient(90deg, ${c.alt} 0 3cqw, transparent 3cqw 4.2cqw)` }} aria-hidden="true" />
        {invite.message && <p className="mb-[2cqw] line-clamp-2 font-josefin text-[3.7cqw] leading-snug opacity-85">{invite.message}</p>}
        <p className="font-josefin text-[4.6cqw] font-semibold tracking-wide"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] max-w-full truncate font-josefin text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-hero-via text-inv-hero-text">
      <svg viewBox="0 0 390 60" preserveAspectRatio="xMidYMid slice" className="block h-[60px] w-full" aria-hidden="true">
        <Embroidery id="pk-e" c={c} tile={60} />
        <rect width="390" height="60" fill={`url(#pk-e-bagh)`} />
      </svg>
      <div className="mx-auto max-w-md px-6 py-14 sm:py-16">
        <H2 className="text-center font-josefin text-[30px] leading-tight font-semibold tracking-wide text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl opacity-85" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="p-2 text-center" style={{ background: on ? c.accent : c.heroTo, color: on ? c.heroVia : undefined }}>
                <div className="px-4 py-5" style={{ border: `2px dashed ${on ? c.heroVia : c.accent}` }}>
                  <H3 className="font-josefin text-[24px] leading-tight font-semibold tracking-wide uppercase">{ev.name}</H3>
                  <p className="mt-1 font-josefin text-[15px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-josefin text-[15px] opacity-85">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-85">{ev.note}</p>}
                  <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <svg viewBox="0 0 390 60" preserveAspectRatio="xMidYMid slice" className="block h-[60px] w-full" aria-hidden="true">
        <rect width="390" height="60" fill={`url(#pk-e-bagh)`} />
      </svg>
    </section>
  );
}

function Swatch({ design, names: [a, b], blessing, size }: SwatchProps) {
  const c = colorsOf(design);
  const id = `pk-s-${design.id}`;
  return (
    <SwatchSvg size={size} band={130}>
      <Embroidery id={id} c={c} tile={64} />
      <rect width="400" height="500" fill={c.heroVia} />
      <rect width="400" height="500" fill={`url(#${id}-bagh)`} />
      <Panel x={46} y={110} w={308} h={280} c={c} id={id} />
      <SvgScript text={blessing} y={170} size={16} fill={c.accent} latinFont={SVG_FONT.josefin} lang={design.lang} width={220} />
      <g style={{ fontFamily: SVG_FONT.josefin, fontWeight: 600, textTransform: 'uppercase' }} fill={c.accent} textAnchor="middle">
        <text x="200" y="232" fontSize={fit(a.toUpperCase(), 36, 220, 0.66)}>{a.toUpperCase()}</text>
        <text x="200" y="258" fontSize="16" style={{ fontWeight: 400 }}>&amp;</text>
        <text x="200" y="294" fontSize={fit(b.toUpperCase(), 36, 220, 0.66)}>{b.toUpperCase()}</text>
      </g>
      <rect x="160" y="316" width="80" height="5" fill={c.alt} />
    </SwatchSvg>
  );
}

export const phulkari: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-josefin text-[28px] font-semibold tracking-wide text-inv-heading', subClass: 'font-josefin text-muted' },
};

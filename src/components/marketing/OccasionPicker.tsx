'use client';

/*
 * "What are you inviting for?" on the home page: a row of seals, one emblem
 * per occasion. Shradhanjali (a prayer meeting) stands apart from the
 * celebrations, in stone grey rather than maroon: after a divider on wide
 * screens, as a quiet line under the row on phones (where the row swipes).
 * Arrow keys move between occasions, as in any radio group.
 */
import { useRef, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { OccasionEmblem } from '@/components/ui/OccasionEmblem';
import { calmOccasion, type Occasion } from '@/lib/occasions';

type Choice = { id: Occasion; label: string; note: string };

export function OccasionPicker({ choices, value, onChange }: { choices: Choice[]; value: Occasion; onChange: (o: Occasion) => void }) {
  const festive = choices.filter((c) => !calmOccasion(c.id));
  const calm = choices.filter((c) => calmOccasion(c.id));
  const box = useRef<HTMLDivElement>(null);
  const order = [...festive, ...calm].map((c) => c.id);

  // Arrows choose the next or previous occasion and move focus to its (visible) seal.
  function onKey(e: KeyboardEvent) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = order[(order.indexOf(value) + step + order.length) % order.length];
    onChange(next);
    requestAnimationFrame(() => {
      const el = [...(box.current?.querySelectorAll<HTMLElement>(`[data-occ="${next}"]`) ?? [])].find((b) => b.offsetParent !== null);
      el?.focus(); el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    });
  }

  const seal = (c: Choice, size: 'sm' | 'md') => {
    const on = value === c.id;
    const isCalm = calmOccasion(c.id);
    const ring = isCalm
      ? (on ? 'bg-[#45403a] text-[#f3efe6] ring-2 ring-[#9b948a] ring-offset-2 ring-offset-cream' : 'border border-[#cfc9bf] bg-[#f3f1ec] text-[#6f6a63] group-hover:border-[#9b948a]')
      : (on ? 'bg-maroon text-gold-200 shadow-md ring-2 ring-gold ring-offset-2 ring-offset-cream' : 'border border-gold/60 bg-white text-maroon group-hover:border-gold group-hover:bg-cream-2');
    return (
      <button key={c.id} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-occ={c.id} onClick={() => onChange(c.id)}
        className={`group flex flex-none snap-start flex-col items-center rounded-xl pt-1 pb-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-maroon ${size === 'sm' ? 'w-[78px]' : 'w-full'}`}>
        <span className={`grid place-items-center rounded-full transition ${size === 'sm' ? 'h-14 w-14' : 'h-16 w-16'} ${ring}`}>
          <OccasionEmblem occasion={c.id} className={size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'} />
        </span>
        <span className={`mt-2 font-display leading-tight ${size === 'sm' ? 'text-[15px]' : 'text-lg'} ${on ? (isCalm ? 'font-semibold text-[#3a3632]' : 'font-semibold text-maroon-900') : 'text-ink'}`}>{c.label}</span>
        <span className="mt-0.5 text-[11px] leading-tight text-muted">{c.note}</span>
      </button>
    );
  };

  return (
    <div ref={box} onKeyDown={onKey}>
      <p id="maker-occasion" className="text-sm font-semibold text-muted">What are you inviting for?</p>

      {/* Wide screens: every occasion in one row, the prayer meeting after a divider. */}
      <div role="radiogroup" aria-labelledby="maker-occasion" className="mt-4 hidden items-start gap-x-3 md:grid"
        style={{ gridTemplateColumns: `repeat(${festive.length}, minmax(0, 1fr))${calm.length ? ` 1px repeat(${calm.length}, minmax(0, 1fr))` : ''}` }}>
        {festive.map((c) => seal(c, 'md'))}
        {calm.length > 0 && <span aria-hidden="true" className="mt-1 h-20 w-px bg-line" />}
        {calm.map((c) => seal(c, 'md'))}
      </div>

      {/* Phones: the celebrations in a row that swipes (faded at the edge to say so); the prayer meeting as a quiet line under it. */}
      <div role="radiogroup" aria-labelledby="maker-occasion" className="md:hidden">
        <div className="-mx-4 mt-2 flex snap-x scroll-px-4 gap-1 overflow-x-auto px-4 pt-1.5 pb-1 [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_85%,transparent)] [&::-webkit-scrollbar]:hidden">
          {festive.map((c) => seal(c, 'sm'))}
          <span className="w-6 flex-none" aria-hidden="true" />
        </div>
        {calm.map((c) => {
          const on = value === c.id;
          return (
            <button key={c.id} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-occ={c.id} onClick={() => onChange(c.id)}
              className={`mt-3 flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-maroon ${on ? 'bg-[#45403a] text-[#f3efe6]' : 'text-muted'}`}>
              <span className={`grid h-7 w-7 flex-none place-items-center rounded-full p-1.5 ${on ? 'text-[#f3efe6]' : 'border border-[#cfc9bf] bg-[#f3f1ec] text-[#6f6a63]'}`}><OccasionEmblem occasion={c.id} /></span>
              {on ? <><span className="font-semibold">{c.label}</span> · {c.note}<Check className="h-4 w-4" /></> : <>For a prayer meeting: <span className="text-[#3a3632] underline underline-offset-2">{c.label} invite</span></>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

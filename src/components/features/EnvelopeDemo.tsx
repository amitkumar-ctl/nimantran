'use client';

/*
 * The envelope opening as guests see it, in a phone: tap the seal and it
 * opens onto the invite. The same markup and CSS as the real opening.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { InviteView } from '@/components/invite/InviteView';
import { sampleEngagementInvite, sampleInvite } from '@/lib/sample';
import { SealMark } from '@/components/invite/InviteIntro';
import { calmOccasion, DEMO_NAMES, OCCASION_SEAL, type Occasion } from '@/lib/occasions';
import { themeVars } from '@/lib/themes';

const OPEN_MS = 3900;

export function EnvelopeDemo({ theme = 's-sheesh-rajasthani-teal', occasion = 'wedding' }: { theme?: string; occasion?: Occasion }) {
  // An occasion look's sample is already that occasion's (see sampleInvite); an engagement uses a wedding look.
  const inv = useMemo(() => (occasion === 'engagement' ? sampleEngagementInvite(theme) : { ...sampleInvite(theme), partner1: DEMO_NAMES[occasion][0], partner2: DEMO_NAMES[occasion][1] }), [theme, occasion]);
  const seal = OCCASION_SEAL[occasion];
  // A Shradhanjali has no envelope: it opens straight on the invite.
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>(calmOccasion(occasion) ? 'open' : 'closed');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const open = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase('open'); return; }
    setPhase('opening');
    timer.current = window.setTimeout(() => setPhase('open'), OPEN_MS);
  };
  return (
    <figure className="mx-auto w-[260px] sm:w-[300px]">
      <div className="relative h-[520px] overflow-hidden rounded-[2rem] border-[9px] border-ink bg-ink shadow-2xl sm:h-[600px]" style={themeVars(theme)}>
        <div className="absolute inset-0 isolate overflow-hidden rounded-[1.4rem] bg-white" inert aria-hidden="true"><InviteView framed invite={inv} /></div>
        {phase !== 'open' && (
          <div className={`absolute inset-0 flex flex-col items-center justify-center rounded-[1.4rem] bg-gradient-to-b from-inv-hero-from via-inv-hero-via to-inv-hero-to px-5 text-center text-inv-hero-text ${phase === 'opening' ? 'is-opening' : ''}`}>
            <p className="nm-env-label mb-6 text-xs opacity-85">With love, for<span className="mt-1 block font-script text-3xl text-inv-accent">Sharma Parivar</span></p>
            <div className="nm-env relative w-full" aria-hidden="true">
              <div className="nm-env-back" />
              <div className="nm-env-card">
                <div className="nm-env-card-in">
                  <p className="font-script text-4xl leading-tight text-inv-heading">
                    <span className="nm-write block">{inv.partner1}</span>
                    {inv.partner2 && <><span className="nm-write nm-write-2 block text-2xl text-inv-accent">&amp;</span>
                    <span className="nm-write nm-write-3 block">{inv.partner2}</span></>}
                  </p>
                </div>
              </div>
              <div className="nm-env-front" />
              <div className="nm-env-flap" />
              <button type="button" onClick={open} aria-label="Open the sample invitation" className="nm-seal" disabled={phase === 'opening'}>
                {(['l', 'r'] as const).map((side) => (
                  <span key={side} className={`nm-seal-half nm-seal-${side}`} aria-hidden="true">
                    <span className="nm-seal-wax" /><span className="nm-seal-ring" />
                    <SealMark seal={seal} a={inv.partner1[0]} b={inv.partner2[0] ?? ''} />
                  </span>
                ))}
              </button>
            </div>
            <p className="nm-env-hint mt-8 font-display text-base italic">Tap the seal to open</p>
          </div>
        )}
      </div>
      <figcaption className="mt-3 flex items-center justify-center gap-3 text-sm text-muted">
        A sample invite
        {phase === 'open' && <button type="button" onClick={() => setPhase('closed')} className="inline-flex items-center gap-1 font-semibold text-maroon underline underline-offset-2"><RotateCcw className="h-3.5 w-3.5" /> See it again</button>}
      </figcaption>
    </figure>
  );
}

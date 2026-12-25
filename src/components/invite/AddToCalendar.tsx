import { CalendarPlus } from 'lucide-react';
import { googleCalendarUrl } from '@/lib/calendar';
import type { InviteData } from '@/lib/types';
import type { InviteEvent } from '@/lib/validation';
import { guestText, type GuestText } from '@/lib/i18n/guest';
import { Say } from './Say';

/*
 * "Add to calendar" menu: Google Calendar link + .ics download (Apple,
 * Outlook, most Android calendars). Built on <details>, so it works without
 * JavaScript. In the editor's preview (`disabled`) it's shown but inert,
 * because a draft's calendar file isn't public yet.
 */
export function AddToCalendar({ invite, event, link, disabled = false, t = guestText(), label = t.calendar, className = '' }: {
  invite: Pick<InviteData, 'slug' | 'partner1' | 'partner2' | 'venue' | 'city'>;
  /** One function, or omit for "all functions". */
  event?: InviteEvent;
  link: string;
  disabled?: boolean;
  t?: GuestText;
  label?: string;
  className?: string;
}) {
  const ics = `/i/${invite.slug}/calendar${event ? `?event=${encodeURIComponent(event.id)}` : ''}`;
  const button = (
    <>
      <CalendarPlus className="h-3.5 w-3.5" /> <Say text={label} lang={t.lang} />
    </>
  );
  if (disabled) {
    return <span data-tour={event ? undefined : 'ed-calendar'} className={`btn btn-outline btn-sm rounded-full text-inv-primary ${className}`} aria-hidden="true" data-video-skip>{button}</span>;
  }
  return (
    <details className={`group relative ${className}`} data-video-skip>
      <summary className="btn btn-outline btn-sm list-none rounded-full text-inv-primary [&::-webkit-details-marker]:hidden" aria-label={event ? t.addToCalendar(event.name) : t.addAllToCalendar}>
        {button}
      </summary>
      <div lang={t.lang} dir={t.dir} className="absolute right-0 z-20 mt-2 w-56 animate-pop overflow-hidden rounded-xl border border-line bg-white text-left text-sm shadow-xl">
        {event && (
          <a className="block px-4 py-3 hover:bg-cream" href={googleCalendarUrl(event, invite, link)} target="_blank" rel="noopener noreferrer">
            <b className="block">{t.googleCalendar}</b>
            <span className="text-xs text-muted">{t.androidWeb}</span>
          </a>
        )}
        <a className="block border-t border-line px-4 py-3 first:border-t-0 hover:bg-cream" href={ics} download>
          <b className="block">{event ? t.appleOutlook : t.allFunctionsIcs}</b>
          <span className="text-xs text-muted">{event ? t.appleOutlookSub : t.allFunctionsIcsSub}</span>
        </a>
      </div>
    </details>
  );
}

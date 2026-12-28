'use client';

/*
 * The photo on the invite (a birthday child, the parents-to-be, a couple, the
 * new home…), for every occasion but a wedding (whose photos are the couple's,
 * for the video). Choosing one opens the cropper to centre the face; designs
 * with a photo frame it around that spot. Guests see it once the invite is
 * published, and the field says so.
 *
 * Two ways to use it: on an invite that exists (`invite`: saved at once), or
 * while starting one (`draft` / `onDraft`: kept here until the invite is made).
 */
import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Crop, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { shrinkPhoto } from '@/lib/video/photo';
import { cropStyle, PhotoCropper } from '@/components/video/PhotoCropper';
import type { InviteData, PhotoCrop } from '@/lib/types';

export type DraftPhoto = { src: string; file: Blob; crop: PhotoCrop };

type Props =
  | { invite: InviteData; onSaved: (inv: InviteData) => void; draft?: never; onDraft?: never; label?: string; note?: string }
  | { invite?: never; onSaved?: never; draft: DraftPhoto | null; onDraft: (d: DraftPhoto | null) => void; label?: string; note?: string };

export function InvitePhotoField(props: Props) {
  const { label = 'Photo on the invite', note = 'Optional. Designs with a photo show it in their frame; guests who open your invite will see it.' } = props;
  const input = useRef<HTMLInputElement>(null);
  const [cropping, setCropping] = useState<{ src: string; file?: Blob; initial?: PhotoCrop } | null>(null);
  const [prepErr, setPrepErr] = useState('');
  const saved = props.invite?.photos.cover ?? null;
  const shown = props.invite ? (saved ? { url: saved.url, crop: saved.crop } : null) : props.draft ? { url: props.draft.src, crop: props.draft.crop } : null;

  const close = () => { if (cropping?.file && cropping.src !== props.draft?.src) URL.revokeObjectURL(cropping.src); setCropping(null); };
  const save = useMutation({
    mutationFn: (crop: PhotoCrop) => api.uploadPhoto(props.invite!.id, 'cover', crop, cropping?.file),
    onSuccess: (inv) => { props.onSaved!(inv); close(); },
  });
  const remove = useMutation({ mutationFn: () => api.deletePhoto(props.invite!.id, 'cover'), onSuccess: (inv) => props.onSaved!(inv) });
  const busy = save.isPending || remove.isPending;

  const choose = async (file: File) => {
    setPrepErr('');
    try {
      const blob = await shrinkPhoto(file, 1600);
      setCropping({ src: URL.createObjectURL(blob), file: blob });
    } catch (e) {
      setPrepErr((e as Error).message);
    }
  };
  const adjust = () => { if (shown) setCropping({ src: shown.url, initial: shown.crop, file: props.draft?.file }); };
  const done = (crop: PhotoCrop) => {
    if (props.invite) return save.mutate(crop);
    const file = cropping?.file ?? props.draft?.file;
    if (!file || !cropping) return;
    if (props.draft && props.draft.src !== cropping.src) URL.revokeObjectURL(props.draft.src);
    props.onDraft({ src: cropping.src, file, crop });
    setCropping(null);
  };
  const clear = () => {
    if (props.invite) return remove.mutate();
    if (props.draft) URL.revokeObjectURL(props.draft.src);
    props.onDraft(null);
  };

  return (
    <div className="flex items-center gap-4">
      <button type="button" onClick={() => (shown ? adjust() : input.current?.click())} disabled={busy}
        aria-label={shown ? 'Adjust the photo' : 'Add a photo'}
        className="relative grid h-24 w-24 flex-none place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-gold bg-cream bg-no-repeat text-maroon transition hover:border-maroon"
        style={shown ? cropStyle(shown.url, shown.crop) : undefined}>
        {!shown && <ImagePlus className="h-7 w-7" />}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin" /></span>}
      </button>
      <div className="min-w-0">
        <p className="font-semibold text-ink">{label}</p>
        <p className="text-sm text-muted">{note}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {shown ? (
            <>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={adjust}><Crop className="h-3.5 w-3.5" /> Adjust</button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => input.current?.click()}>Change</button>
              <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" disabled={busy} onClick={clear} aria-label="Remove the photo"><Trash2 className="h-4 w-4" /></button>
            </>
          ) : (
            <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}><ImagePlus className="h-4 w-4" /> Add photo</button>
          )}
        </div>
        {(prepErr || remove.isError) && <p className="mt-1 text-xs text-red-700" role="alert">{prepErr || remove.error?.message}</p>}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) choose(f); e.target.value = ''; }} />
      {cropping && (
        <PhotoCropper src={cropping.src} name="the invite" title="Centre the photo" square initial={cropping.initial} busy={save.isPending} error={save.isError ? save.error.message : undefined}
          onCancel={() => { if (!save.isPending) close(); }} onDone={done} />
      )}
    </div>
  );
}

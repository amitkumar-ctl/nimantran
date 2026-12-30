import type { TemplateInfo } from './types';
import { getStyle } from './styles';
import { PALETTES } from './parts';

/*
 * Many designs differ only in colour (the same look and tradition in five
 * colourways). Their ids spell this out, so dropping the colour part gives a
 * "look": pickers show each look once, with its colourways as dots.
 *   s-kovil-tamil-leaf          → s-kovil-tamil         (styled: look + tradition)
 *   g-maroon-lotus-toran-serif  → g-lotus-toran-serif   (generated: crest + border + lettering)
 *   royal                       → royal                 (hand-made designs stand alone)
 */
export function lookKey(id: string): string {
  if (id.startsWith('s-')) return id.slice(0, id.lastIndexOf('-'));
  const g = /^g-[a-z]+-(.+)$/.exec(id);
  return g ? `g-${g[1]}` : id;
}

/** The colourway's own name ("Temple Green", "Maroon"), for dots and labels. */
export function colourName(t: TemplateInfo): string {
  if (t.id.startsWith('s-')) return getStyle(t.layout)?.palettes.find((p) => p.id === t.id.slice(t.id.lastIndexOf('-') + 1))?.name ?? t.name;
  const g = /^g-([a-z]+)-/.exec(t.id);
  return (g && PALETTES.find((p) => p.id === g[1])?.name) || t.name;
}

/** The look's name without the colour ("Kovil · Tamil", "Lotus crest, toran border"). */
export function lookName(t: TemplateInfo): string {
  if (t.id.startsWith('s-')) return t.name.replace(` ${colourName(t)} `, ' ');
  return t.name.replace(new RegExp(`^${colourName(t)}\\s*`), '') || t.name;
}

export type Look = { key: string; designs: TemplateInfo[] };

/** Group designs into looks, keeping the order in which each look first appears. */
export function groupLooks(designs: TemplateInfo[]): Look[] {
  const by = new Map<string, Look>();
  for (const t of designs) {
    const key = lookKey(t.id);
    const look = by.get(key);
    if (look) look.designs.push(t); else by.set(key, { key, designs: [t] });
  }
  return [...by.values()];
}

/** What a gallery card shows; pages pass only this, so each card doesn't carry the whole design's data to the browser. */
export type CardInfo = Pick<TemplateInfo, 'id' | 'name' | 'tagline' | 'category' | 'featured' | 'layout'>;
export const cardInfo = (t: TemplateInfo): CardInfo => ({ id: t.id, name: t.name, tagline: t.tagline, category: t.category, featured: t.featured, layout: t.layout });

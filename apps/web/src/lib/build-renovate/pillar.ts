import { SERVICES, type RenovationService } from './services';

/** The Build & Renovate pillar, the same tiles and sections as the app (apps/mobile/src/lib/pillars.ts). */

const img = (key: string) => `/build-renovate/${key}.png`;

/** Where a card leads: a package page, or the free-quote request for a custom job. */
export type Card = {
  label: string;
  image: string;
  href: string;
  tag?: string;
  service?: RenovationService;
  /** Which of the package's options this card prices (default: the lowest). */
  option?: number;
};
export type Section = { id: string; title: string; sub: string; cards: Card[] };
export type Tile = { label: string; image: string; href: string };

export const requestHref = (job: string) =>
  `/build-renovate/request?job=${encodeURIComponent(job)}`;

const pkg = (slug: string, image: string, tag?: string, label?: string, option?: number): Card => {
  const service = SERVICES[slug]!;
  return {
    label: label ?? service.title,
    image: img(image),
    href: `/build-renovate/${slug}`,
    tag,
    service,
    option,
  };
};
const custom = (label: string, image: string): Card => ({
  label,
  image: img(image),
  href: requestHref(label),
});

export const SECTIONS: Section[] = [
  {
    id: 'renovation',
    title: 'Renovation',
    sub: 'Itemised quotes in 24 hours',
    cards: [
      pkg('bathroom-renovation', 'full-bathroom-renovation', 'Package'),
      pkg('bathroom-retiling', 'bathroom-retiling'),
      custom('Sanitary & fittings upgrade', 'sanitary-and-fittings-upgrade'),
    ],
  },
  {
    id: 'construction',
    title: 'Construction',
    sub: 'Pay stage by stage',
    cards: [
      pkg('house-construction', 'house-construction', '5 milestones', undefined, 0),
      pkg('house-construction', 'grey-structure-only', undefined, 'Grey structure only', 1),
      custom('Extra floor', 'extra-floor'),
    ],
  },
  {
    id: 'painting',
    title: 'Painting',
    sub: 'Interior and exterior',
    cards: [
      pkg('home-repaint', 'full-home-repaint', 'Package'),
      pkg('room-paint', 'single-room-wall'),
      pkg('exterior-paint', 'exterior-building'),
    ],
  },
  {
    id: 'waterproofing',
    title: 'Waterproofing',
    sub: 'Stop leaks before the monsoon',
    cards: [
      pkg('terrace-waterproofing', 'terrace-waterproofing'),
      pkg(
        'terrace-waterproofing',
        'terrace-tile-waterproofing',
        undefined,
        'Terrace tile + waterproofing',
      ),
      pkg('bathroom-waterproofing', 'bathroom-waterproofing'),
    ],
  },
  {
    id: 'flooring',
    title: 'Flooring & Tiling',
    sub: 'Free measurement visit',
    cards: [
      pkg('floor-tiles', 'floor-tile-fitting', 'Free measurement'),
      pkg('tile-relay', 'old-tile-removal-and-relay'),
      pkg('wall-tiles', 'wall-tile-fitting'),
    ],
  },
  {
    id: 'carpentry',
    title: 'Carpentry & Interiors',
    sub: 'Made to measure',
    cards: [
      pkg('modular-kitchen', 'modular-kitchen'),
      pkg('wardrobe', 'modular-wardrobe'),
      custom('Loft & storage', 'loft-and-storage'),
    ],
  },
];

export const TILES: Tile[] = [
  { label: 'Renovation', image: img('renovation'), href: '#renovation' },
  { label: 'Construction', image: img('construction'), href: '#construction' },
  { label: 'Painting', image: img('full-home-repaint'), href: '#painting' },
  { label: 'Waterproofing', image: img('waterproofing'), href: '#waterproofing' },
  { label: 'Flooring & Tiling', image: img('flooring-and-tiling'), href: '#flooring' },
  { label: 'Carpentry & Interiors', image: img('carpentry-and-interiors'), href: '#carpentry' },
  {
    label: 'Plumbing & Electrical works',
    image: img('plumbing-and-electrical-works'),
    href: requestHref('Plumbing & Electrical works'),
  },
  {
    label: 'Masonry & Civil',
    image: img('masonry-and-civil'),
    href: requestHref('Masonry & Civil'),
  },
  { label: 'Fabrication', image: img('fabrication'), href: requestHref('Fabrication') },
];

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** "From ₹89,000" or "From ₹14 / sq ft", from the lowest priced option; else free quotes. */
export function priceLabel(s: RenovationService, option?: number): string {
  const picked = option === undefined ? s.options : [s.options[option]!];
  const rates = picked.map((o) => o.rate).filter((r): r is number => r !== null);
  if (!rates.length) return 'Free quotes';
  return `From ${inr(Math.min(...rates))}${s.unit === 'sqft' ? ' / sq ft' : ''}`;
}
export const optionPrice = (s: RenovationService, rate: number | null) =>
  rate === null ? 'Quote after site visit' : `${inr(rate)}${s.unit === 'sqft' ? ' / sq ft' : ''}`;

/** Every package page the site builds. */
export const SERVICE_SLUGS = Object.keys(SERVICES);

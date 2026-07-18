/**
 * Single source of truth for site-wide values.
 *
 * Everything that mentions the site name, URL, contact details, taglines,
 * or theme colors derives from this file. Nothing in src/, scripts/, or
 * index.html may hardcode the repo slug or the full URL.
 */
export const site = {
  name: 'Savr',
  legalName: 'SOLUTION CORE LLC',
  // domain swap: change url here only
  url: 'https://javvad.dev/savr',
  title: 'Savr | AI menu assistant for restaurants',
  description:
    "Savr turns any menu into a conversation. Guests scan a QR code and ask questions by text or voice. Restaurants learn what guests wanted but couldn't find.",
  tagline: 'Your Menu, Brilliantly Alive.',
  footerTagline: 'AI-powered menus. Smarter dining.',
  ogTagline: 'Your menu, brilliantly alive.',
  email: 'solutioncorellc@gmail.com',
  copyrightYear: 2026,
  footerCredit: {
    text: 'Built with care by JJ Site Design',
    href: 'https://jjsites.com',
  },
  theme: {
    cream: '#faf5ee',
    creamDeep: '#f3eae0',
    cocoa: '#1f150e',
    cocoaDeep: '#140d07',
    // Bright orange: decorative fills, tints, and large/dark-bg accent text only.
    brand: '#e78013',
    // Deep terracotta for any surface carrying white text (buttons, badges,
    // filled bands) and for orange text on light backgrounds: white on this is
    // 5.84:1 and it is 4.9-5.8:1 as text on cream/white (WCAG AA >= 4.5:1).
    brandDeep: '#a8480a',
    // Deepest terracotta for hover/pressed states of the deep brand surfaces
    // (white text 7.40:1); keeps a visible darken on hover while staying AA.
    brandDeeper: '#8f3d07',
    // Bright emerald for accents, dots, and text/icons on DARK backgrounds
    // (e.g. dashboard trend chips: 7.18:1 on cocoa).
    leaf: '#00bb7f',
    // Deep emerald for green diet-tag text on LIGHT tint backgrounds: bright
    // leaf is only 2.23:1 on the leaf/12 tint (#e0f7f0), this is 4.92:1 (AA).
    leafDeep: '#07784f',
    berry: '#ff2357',
    honey: '#edb200',
    // Muted amber for small mono uppercase labels and inline accent text on
    // light backgrounds (e.g. chat bubble price highlights); decorative use
    // only, not for body copy (3.5:1 on cream, below AA for small text).
    amberText: '#c96a08',
    // Near-black warm brown for dark section backgrounds (e.g. the
    // for-restaurants band) and dark glassmorphic panel surfaces.
    warmDark: '#17110b',
  },
} as const

export type SiteConfig = typeof site

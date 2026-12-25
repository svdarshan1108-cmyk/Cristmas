import {
  AnimationEffectId,
  CardThemeConfig,
  CardThemeId,
  FriendEntry,
  WishTone,
} from '../types/greeting';

export const CARD_THEMES: Record<CardThemeId, CardThemeConfig> = {
  evergreen: {
    id: 'evergreen',
    name: 'Evergreen Atelier',
    subtitle: 'Alpine pine & warm fairy lights',
    imageUrl: '/src/assets/images/theme_evergreen_pine_1798166755016.jpg',
    isLight: false,
    baseColor: '#052b22',
    surfaceTint: 'radial-gradient(ellipse at center, rgba(4, 30, 24, 0.72) 0%, rgba(4, 28, 22, 0.34) 62%, rgba(4, 24, 19, 0.14) 100%)',
    accentColor: '#eed08b',
    accentSoft: 'rgba(238, 208, 139, 0.36)',
    headingColor: '#fffaf0',
    bodyColor: '#f3ece0',
    mutedColor: 'rgba(243, 236, 224, 0.76)',
    borderColor: 'rgba(238, 208, 139, 0.38)',
    sealColor: '#961e2c',
    sealEdge: '#c84b58',
    envelopeBody: '#113329',
    envelopeFlap: '#163f33',
    envelopeAccent: '#e6c67d',
    canvasMode: 'cover',
    safePaddingClass: 'px-8 sm:px-14 py-10 sm:py-14',
    swatchHex: '#0b4436',
  },
  cranberry: {
    id: 'cranberry',
    name: 'Cranberry Velvet',
    subtitle: 'Winter holly, spice & brass ribbon',
    imageUrl: '/src/assets/images/theme_cranberry_velvet_1798166753876.jpg',
    isLight: false,
    baseColor: '#3a0612',
    surfaceTint: 'radial-gradient(ellipse at center, rgba(50, 7, 17, 0.76) 0%, rgba(44, 6, 15, 0.36) 64%, rgba(36, 5, 12, 0.16) 100%)',
    accentColor: '#f0d08a',
    accentSoft: 'rgba(240, 208, 138, 0.36)',
    headingColor: '#fffaf0',
    bodyColor: '#f7ece5',
    mutedColor: 'rgba(247, 236, 229, 0.78)',
    borderColor: 'rgba(240, 208, 138, 0.38)',
    sealColor: '#c49a3f',
    sealEdge: '#ebd08a',
    envelopeBody: '#4a0c1b',
    envelopeFlap: '#5b1122',
    envelopeAccent: '#e8c77f',
    canvasMode: 'cover',
    safePaddingClass: 'px-10 sm:px-16 py-10 sm:py-14',
    swatchHex: '#5e1121',
  },
  solstice: {
    id: 'solstice',
    name: 'Winter Solstice',
    subtitle: 'Midnight starlight & frosted pines',
    imageUrl: '/src/assets/images/theme_winter_solstice_1798166757159.jpg',
    isLight: false,
    baseColor: '#0e2238',
    surfaceTint: 'radial-gradient(ellipse at center, rgba(12, 28, 48, 0.56) 0%, rgba(10, 24, 42, 0.25) 68%, transparent 100%)',
    accentColor: '#f2d594',
    accentSoft: 'rgba(242, 213, 148, 0.38)',
    headingColor: '#f8fbff',
    bodyColor: '#e4edf7',
    mutedColor: 'rgba(220, 233, 248, 0.76)',
    borderColor: 'rgba(242, 213, 148, 0.34)',
    sealColor: '#1f3e63',
    sealEdge: '#e6c67d',
    envelopeBody: '#11253d',
    envelopeFlap: '#17314f',
    envelopeAccent: '#e8ca86',
    canvasMode: 'solstice-blend',
    safePaddingClass: 'px-8 sm:px-14 py-10 sm:py-14',
    swatchHex: '#173354',
  },
  ivory: {
    id: 'ivory',
    name: 'Snowfall Ivory',
    subtitle: 'Cotton rag & botanical watercolor',
    imageUrl: '/src/assets/images/theme_snowfall_ivory_1798166757615.jpg',
    isLight: true,
    baseColor: '#f5f1e8',
    surfaceTint: 'radial-gradient(ellipse at center, rgba(249, 245, 238, 0.76) 0%, rgba(249, 245, 238, 0.32) 68%, transparent 100%)',
    accentColor: '#9b1d2c',
    accentSoft: 'rgba(155, 29, 44, 0.28)',
    headingColor: '#142e25',
    bodyColor: '#2a3d35',
    mutedColor: 'rgba(42, 61, 53, 0.7)',
    borderColor: 'rgba(139, 105, 20, 0.28)',
    sealColor: '#9b1d2c',
    sealEdge: '#c84b58',
    envelopeBody: '#eae2d3',
    envelopeFlap: '#f2ece0',
    envelopeAccent: '#8e6b20',
    canvasMode: 'cover',
    safePaddingClass: 'px-10 sm:px-16 py-10 sm:py-14',
    swatchHex: '#ece5d6',
  },
};

export const THEME_LIST: CardThemeConfig[] = [
  CARD_THEMES.evergreen,
  CARD_THEMES.cranberry,
  CARD_THEMES.solstice,
  CARD_THEMES.ivory,
];

export const ANIMATION_EFFECTS: {
  id: AnimationEffectId;
  label: string;
  description: string;
}[] = [
  { id: 'snowfall', label: 'Snowfall', description: 'Soft drifting flakes' },
  { id: 'sparkles', label: 'Gold Dust', description: 'Twinkling warm shimmer' },
  { id: 'lights', label: 'Fairy Lights', description: 'Glowing garland bulbs' },
  { id: 'holly', label: 'Petals & Stars', description: 'Festive winter confetti' },
];

export const TONE_LABELS: Record<WishTone, string> = {
  friend: 'Close Friend',
  family: 'Family',
  colleague: 'Colleague',
  partner: 'Partner',
};

export const KICKER_PRESETS = [
  "Season's Greetings",
  'Warm Holiday Wishes',
  'Joy & Peace · 2026',
  'With Holiday Cheer',
];

export const MESSAGE_PRESETS: Record<WishTone, string[]> = {
  friend: [
    'Wishing you a cozy Christmas filled with laughter, good food, and moments you will want to replay all winter. So grateful for our friendship this year.',
    'May your holidays glow with warmth, easy mornings, and every small joy you deserve. Here is to another unforgettable year of memories together.',
    'Sending the warmest Christmas wishes your way! Thank you for being the kind of friend who makes every ordinary day feel brighter.',
  ],
  family: [
    'No matter the miles between us, home always feels closest at Christmas. Wishing you comfort, peace, and a table full of love this season.',
    'May our favorite traditions bring fresh laughter this year, and may the new year bless your home with steady health and quiet joy.',
    'Thank you for being my constant through every season. Wishing you a deeply restful, bright, and joyful Christmas.',
  ],
  colleague: [
    'Wishing you a restful holiday season and a bright start to the new year. It has been a genuine pleasure working alongside you throughout 2026.',
    'May your holidays be peaceful and unhurried, and may the coming year bring inspiring projects and well-earned celebrations.',
    'Thank you for your thoughtful collaboration and steady warmth this year. Wishing you and yours a very Merry Christmas.',
  ],
  partner: [
    'Every winter feels gentler with you beside me. Thank you for filling this year with kindness, adventure, and quiet everyday magic.',
    'You are my favorite part of this season and every one after it. Wishing us slow mornings, warm lights, and a bright new year together.',
    'Merry Christmas to my favorite person. May tonight feel calm and glowing, and may everything we dream up next year come to life.',
  ],
};

export const DEFAULT_SENDER_NAME = 'Alex';

export const INITIAL_FRIENDS: FriendEntry[] = [
  {
    id: 'seed-elena',
    recipientName: 'Elena',
    senderName: DEFAULT_SENDER_NAME,
    message: MESSAGE_PRESETS.friend[0],
    kicker: "Season's Greetings",
    themeId: 'evergreen',
    effectId: 'lights',
    tone: 'friend',
    sent: false,
    createdAt: Date.now() - 300000,
  },
  {
    id: 'seed-marcus',
    recipientName: 'Marcus',
    senderName: DEFAULT_SENDER_NAME,
    message: MESSAGE_PRESETS.friend[1],
    kicker: 'Warm Holiday Wishes',
    themeId: 'cranberry',
    effectId: 'sparkles',
    tone: 'friend',
    sent: true,
    createdAt: Date.now() - 200000,
  },
  {
    id: 'seed-priya',
    recipientName: 'Priya',
    senderName: DEFAULT_SENDER_NAME,
    message: MESSAGE_PRESETS.colleague[0],
    kicker: 'Joy & Peace · 2026',
    themeId: 'ivory',
    effectId: 'snowfall',
    tone: 'colleague',
    sent: false,
    createdAt: Date.now() - 100000,
  },
];

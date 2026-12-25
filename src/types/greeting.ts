export type CardThemeId = 'evergreen' | 'cranberry' | 'solstice' | 'ivory';

export type AnimationEffectId = 'snowfall' | 'sparkles' | 'lights' | 'holly';

export type WishTone = 'friend' | 'family' | 'colleague' | 'partner';

export type NavSection = 'studio' | 'friends' | 'templates';

export interface CardThemeConfig {
  id: CardThemeId;
  name: string;
  subtitle: string;
  imageUrl: string;
  isLight: boolean;
  baseColor: string;
  surfaceTint: string;
  accentColor: string;
  accentSoft: string;
  headingColor: string;
  bodyColor: string;
  mutedColor: string;
  borderColor: string;
  sealColor: string;
  sealEdge: string;
  envelopeBody: string;
  envelopeFlap: string;
  envelopeAccent: string;
  canvasMode: 'cover' | 'solstice-blend';
  safePaddingClass: string;
  swatchHex: string;
}

export interface GreetingCardData {
  recipientName: string;
  senderName: string;
  message: string;
  kicker: string;
  themeId: CardThemeId;
  effectId: AnimationEffectId;
  tone: WishTone;
}

export interface FriendEntry extends GreetingCardData {
  id: string;
  sent: boolean;
  createdAt: number;
}

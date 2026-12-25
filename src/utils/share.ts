import {
  AnimationEffectId,
  CardThemeId,
  FriendEntry,
  GreetingCardData,
  WishTone,
} from '../types/greeting';
import { CARD_THEMES, INITIAL_FRIENDS, MESSAGE_PRESETS } from '../data/themes';

const FRIENDS_STORAGE_KEY = 'yuletide_friends_v1';
const SENDER_STORAGE_KEY = 'yuletide_sender_v1';

const VALID_THEMES: CardThemeId[] = ['evergreen', 'cranberry', 'solstice', 'ivory'];
const VALID_EFFECTS: AnimationEffectId[] = ['snowfall', 'sparkles', 'lights', 'holly'];
const VALID_TONES: WishTone[] = ['friend', 'family', 'colleague', 'partner'];

export function buildShareUrl(card: GreetingCardData): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('to', card.recipientName.trim() || 'Friend');
  if (card.senderName.trim()) {
    url.searchParams.set('from', card.senderName.trim());
  }
  url.searchParams.set('msg', card.message.trim());
  url.searchParams.set('k', card.kicker.trim() || "Season's Greetings");
  url.searchParams.set('t', card.themeId);
  url.searchParams.set('fx', card.effectId);
  return url.toString();
}

export function parseSharedCardFromUrl(): GreetingCardData | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    if (!to || !to.trim()) return null;

    const rawTheme = params.get('t') as CardThemeId | null;
    const rawFx = params.get('fx') as AnimationEffectId | null;
    const rawTone = params.get('tone') as WishTone | null;

    const themeId: CardThemeId =
      rawTheme && VALID_THEMES.includes(rawTheme) ? rawTheme : 'evergreen';
    const effectId: AnimationEffectId =
      rawFx && VALID_EFFECTS.includes(rawFx) ? rawFx : 'snowfall';
    const tone: WishTone =
      rawTone && VALID_TONES.includes(rawTone) ? rawTone : 'friend';

    return {
      recipientName: to.trim().slice(0, 60),
      senderName: (params.get('from') || '').trim().slice(0, 50),
      message: (params.get('msg') || MESSAGE_PRESETS.friend[0]).trim().slice(0, 420),
      kicker: (params.get('k') || "Season's Greetings").trim().slice(0, 48),
      themeId,
      effectId,
      tone,
    };
  } catch {
    return null;
  }
}

export function buildPlainMessageText(card: GreetingCardData): string {
  const name = card.recipientName.trim() || 'Friend';
  const sender = card.senderName.trim();
  const shareUrl = buildShareUrl(card);
  const signOff = sender ? `\n\nWith warmth,\n${sender}` : '';
  return `Merry Christmas, ${name}!\n\n${card.message.trim()}${signOff}\n\nOpen your animated card: ${shareUrl}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function loadFriends(): FriendEntry[] {
  try {
    const raw = window.localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (!raw) return INITIAL_FRIENDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_FRIENDS;
    return parsed.filter(
      (item): item is FriendEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.recipientName === 'string' &&
        item.themeId in CARD_THEMES
    );
  } catch {
    return INITIAL_FRIENDS;
  }
}

export function saveFriends(friends: FriendEntry[]): void {
  try {
    window.localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friends));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSenderName(): string {
  try {
    return window.localStorage.getItem(SENDER_STORAGE_KEY) || 'Alex';
  } catch {
    return 'Alex';
  }
}

export function saveSenderName(name: string): void {
  try {
    window.localStorage.setItem(SENDER_STORAGE_KEY, name);
  } catch {
    // Ignore storage errors
  }
}

// Gentle Web Audio API music box melody ("We Wish You a Merry Christmas")
let activeAudioCtx: AudioContext | null = null;
let stopTimerIds: number[] = [];

export function stopHolidayChime(): void {
  stopTimerIds.forEach((id) => window.clearTimeout(id));
  stopTimerIds = [];
  if (activeAudioCtx) {
    activeAudioCtx.close().catch(() => {});
    activeAudioCtx = null;
  }
}

export function playHolidayChime(): void {
  stopHolidayChime();
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    activeAudioCtx = ctx;

    // Frequencies (Hz) for the opening phrase of "We Wish You a Merry Christmas"
    const notes: [number, number][] = [
      [392.0, 0.34], // G4
      [523.25, 0.34], // C5
      [523.25, 0.17], // C5
      [587.33, 0.17], // D5
      [523.25, 0.17], // C5
      [493.88, 0.17], // B4
      [440.0, 0.34], // A4
      [440.0, 0.34], // A4
      [440.0, 0.34], // A4
      [587.33, 0.34], // D5
      [587.33, 0.17], // D5
      [659.25, 0.17], // E5
      [587.33, 0.17], // D5
      [523.25, 0.17], // C5
      [493.88, 0.34], // B4
      [392.0, 0.34], // G4
      [659.25, 0.34], // E5
      [659.25, 0.17], // E5
      [698.46, 0.17], // F5
      [659.25, 0.17], // E5
      [587.33, 0.17], // D5
      [523.25, 0.34], // C5
      [440.0, 0.34], // A4
      [392.0, 0.17], // G4
      [392.0, 0.17], // G4
      [440.0, 0.34], // A4
      [587.33, 0.34], // D5
      [493.88, 0.34], // B4
      [523.25, 0.9], // C5
    ];

    let offset = 0.08;
    const tempoScale = 1.05;

    notes.forEach(([freq, dur]) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + offset);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, ctx.currentTime + offset);

      const start = ctx.currentTime + offset;
      const len = dur * tempoScale;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.065, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + len * 1.65);

      overtoneGain.gain.setValueAtTime(0.0001, start);
      overtoneGain.gain.exponentialRampToValueAtTime(0.015, start + 0.015);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + len * 0.95);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + len * 1.8);
      overtone.stop(start + len * 1.1);

      offset += len;
    });

    const timerId = window.setTimeout(() => {
      stopHolidayChime();
    }, (offset + 1.2) * 1000);
    stopTimerIds.push(timerId);
  } catch {
    // Audio playback unavailable — ignore gracefully
  }
}

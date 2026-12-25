import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { FestiveCanvas } from './components/FestiveCanvas';
import { CARD_THEMES } from './data/themes';
import { playHolidayChime, stopHolidayChime } from './utils/share';

const WISH_LINES = [
  (name: string) =>
    `May your home glow with warmth, laughter, and quiet winter magic, ${name}. Wishing you peace and joy all through the season and a bright new year ahead.`,
  (name: string) =>
    `Here is to cozy evenings, favorite memories, and every good thing waiting for you in 2027, ${name}. So grateful to have you in my life.`,
  (name: string) =>
    `Sending the warmest holiday cheer straight to you, ${name}. May your days be light, your heart be full, and every small wish find its way home.`,
  (name: string) =>
    `Wishing you restful mornings, sparkling nights, and a table surrounded by love this Christmas, ${name}. Cheers to everything beautiful ahead.`,
];

const SURPRISE_NOTES = [
  (name: string) => ({
    title: `You are a true gift, ${name}`,
    body: 'Thank you for every laugh, every kindness, and every bright moment you brought into this year. May 2027 wrap you in double the happiness you give to everyone around you.',
    blessing: 'A year of bright mornings & warm memories',
  }),
  (name: string) => ({
    title: `A secret holiday blessing for ${name}`,
    body: 'May every quiet dream you are carrying gently come true this coming year. Keep shining the exact way you do—the world feels warmer with you in it.',
    blessing: 'Good health, gentle peace & joyful surprises',
  }),
  (name: string) => ({
    title: `Just for you, ${name}`,
    body: 'Sending you a giant hug, a cup of something warm, and a reminder that you are deeply appreciated. Here is to unforgettable adventures waiting right around the corner.',
    blessing: 'Laughter, love & golden days ahead',
  }),
  (name: string) => ({
    title: `Cheers to you, ${name}`,
    body: 'No wrapping paper could ever hold how grateful I am for you. May your heart stay light this Christmas and may every door you knock on open to something wonderful.',
    blessing: 'Magic in every little moment',
  }),
];

const GARLAND_BULBS = [
  { left: '4%', top: '12px', delay: '0s', color: '#ffe69a' },
  { left: '12%', top: '28px', delay: '0.7s', color: '#ffc973' },
  { left: '21%', top: '38px', delay: '1.3s', color: '#fff2c2' },
  { left: '31%', top: '42px', delay: '0.4s', color: '#ffcf80' },
  { left: '41%', top: '34px', delay: '1.1s', color: '#ffe9aa' },
  { left: '50%', top: '20px', delay: '0.2s', color: '#fff6d6' },
  { left: '59%', top: '34px', delay: '0.9s', color: '#ffd37c' },
  { left: '69%', top: '42px', delay: '1.5s', color: '#ffe7a0' },
  { left: '79%', top: '38px', delay: '0.6s', color: '#ffcf76' },
  { left: '88%', top: '28px', delay: '1.2s', color: '#fff1bf' },
  { left: '96%', top: '12px', delay: '0.3s', color: '#ffd884' },
];

function getInitialNameFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('name') || params.get('to');
    return name && name.trim() ? name.trim().slice(0, 50) : null;
  } catch {
    return null;
  }
}

function playSurprisePop() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const sparkleNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    sparkleNotes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = ctx.currentTime + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.7);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 1400);
  } catch {
    // Audio unavailable
  }
}

export default function App() {
  const initialSharedName = useMemo(() => getInitialNameFromUrl(), []);
  const [nameInput, setNameInput] = useState('');
  const [wishedName, setWishedName] = useState<string | null>(initialSharedName);
  const [wishIndex, setWishIndex] = useState(0);
  const [surpriseStage, setSurpriseStage] = useState<'closed' | 'opening' | 'opened'>('closed');
  const [burstKey, setBurstKey] = useState(initialSharedName ? 1 : 0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [bgError, setBgError] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lidTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    return () => {
      stopHolidayChime();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (lidTimerRef.current) window.clearTimeout(lidTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!wishedName) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [wishedName]);

  const triggerWish = (rawName: string, playSound = soundEnabled) => {
    const clean = rawName.trim().slice(0, 50);
    if (!clean) {
      inputRef.current?.focus();
      showToast('Please enter your sweet name');
      return;
    }

    const seed = Array.from(clean).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    setWishIndex(seed % WISH_LINES.length);
    setSurpriseStage('closed');
    setWishedName(clean);
    setBurstKey((prev) => prev + 1);

    if (playSound) {
      playHolidayChime();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerWish(nameInput);
  };

  const handleOpenSurprise = () => {
    if (surpriseStage !== 'closed') return;
    setSurpriseStage('opening');
    setBurstKey((prev) => prev + 1);
    if (soundEnabled) {
      playSurprisePop();
    }
    if (lidTimerRef.current) window.clearTimeout(lidTimerRef.current);
    lidTimerRef.current = window.setTimeout(() => {
      setSurpriseStage('opened');
    }, 520);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopHolidayChime();
      } else if (wishedName && surpriseStage === 'closed') {
        playHolidayChime();
      }
      return next;
    });
  };

  const handleStartOver = () => {
    stopHolidayChime();
    if (lidTimerRef.current) window.clearTimeout(lidTimerRef.current);
    setSurpriseStage('closed');
    setWishedName(null);
    setNameInput('');
    if (window.location.search) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.search = '';
      window.history.replaceState({}, '', cleanUrl.toString());
    }
  };

  const activeMessage = wishedName ? WISH_LINES[wishIndex](wishedName) : '';
  const activeSurprise = wishedName ? SURPRISE_NOTES[wishIndex](wishedName) : null;
  const nameLength = wishedName?.length ?? 0;
  const headingSizeClass =
    nameLength > 18
      ? 'text-[48px] sm:text-[68px] lg:text-[82px]'
      : nameLength > 11
        ? 'text-[58px] sm:text-[82px] lg:text-[98px]'
        : 'text-[68px] sm:text-[96px] lg:text-[116px]';

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#061511] text-[#fcfaf6]">
      {/* Full-bleed Festive Pine & Fairy Lights Background */}
      {!bgError && (
        <img
          src={CARD_THEMES.evergreen.imageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-55"
        />
      )}

      {/* Rich dark emerald atmospheric vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 62% at 50% 48%, rgba(6, 30, 24, 0.72) 0%, rgba(5, 22, 18, 0.84) 60%, rgba(3, 12, 10, 0.94) 100%)',
        }}
      />

      {/* Twinkling Top Fairy-Light Garland */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-20 h-20">
        <svg
          viewBox="0 0 1200 72"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M 0 6 Q 300 74 600 18 Q 900 74 1200 6"
            fill="none"
            stroke="rgba(230, 198, 125, 0.32)"
            strokeWidth="1.5"
          />
        </svg>
        {GARLAND_BULBS.map((bulb, i) => (
          <span
            key={i}
            className="bulb-twinkle absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-3 sm:w-3"
            style={{
              left: bulb.left,
              top: bulb.top,
              backgroundColor: bulb.color,
              animationDelay: bulb.delay,
              boxShadow: `0 0 16px 4px ${bulb.color}`,
            }}
          />
        ))}
      </div>

      {/* Live Animated Snowfall + Gold Confetti Burst Canvas */}
      <FestiveCanvas
        effect={wishedName ? 'sparkles' : 'snowfall'}
        density={wishedName ? 56 : 44}
        burstKey={burstKey}
        className="pointer-events-none fixed inset-0 z-10"
      />
      {wishedName && (
        <FestiveCanvas
          effect="snowfall"
          density={38}
          className="pointer-events-none fixed inset-0 z-10 opacity-75"
        />
      )}

      {/* Subtle Sound Control */}
      <div className="fixed top-6 right-6 z-30">
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundEnabled ? 'Mute Christmas chime' : 'Play Christmas chime'}
          title={soundEnabled ? 'Mute chime' : 'Enable chime'}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e6c67d]/30 bg-[#0b211b]/75 text-[#f3ddb0] backdrop-blur-md transition-colors hover:border-[#e6c67d]/65 hover:bg-[#13332a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c67d]"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Centered Festive Stage */}
      <main className="relative z-20 flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        {!wishedName ? (
          /* STATE 1: INVITING NAME ENTRY */
          <div className="animate-fade-up flex w-full max-w-[540px] flex-col items-center">
            <div className="animate-ornament-sway mb-6 flex flex-col items-center" aria-hidden="true">
              <div className="h-8 w-px bg-[#e6c67d]/45" />
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                className="drop-shadow-[0_0_14px_rgba(230,198,125,0.65)]"
              >
                <path
                  d="M18 2L21.5 14.5L34 18L21.5 21.5L18 34L14.5 21.5L2 18L14.5 14.5L18 2Z"
                  fill="#f3ddb0"
                />
              </svg>
            </div>

            <p className="text-xs font-medium tracking-[0.18em] text-[#e6c67d]">
              Christmas 2026
            </p>

            <h1 className="font-display mt-3 text-[52px] leading-[1.06] font-semibold tracking-tight text-[#fcfaf6] text-balance sm:text-[68px]">
              Surprise
            </h1>

            <form
              onSubmit={handleSubmit}
              className="mt-9 flex w-full flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="friend-name-input" className="sr-only">
                Enter your sweet name
              </label>
              <input
                ref={inputRef}
                id="friend-name-input"
                type="text"
                maxLength={50}
                autoComplete="off"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your sweet name..."
                className="flex-1 rounded-xl border border-[#e6c67d]/35 bg-[#091c17]/80 px-5 py-3.5 text-center text-base text-[#fcfaf6] placeholder:text-[#e3daca]/45 backdrop-blur-md transition-colors focus:border-[#f3ddb0] focus:outline-none focus:ring-2 focus:ring-[#e6c67d]/35 sm:text-left"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#e6c67d] px-7 py-3.5 text-base font-semibold text-[#0b1e19] shadow-[0_12px_30px_-8px_rgba(230,198,125,0.45)] transition-all duration-150 hover:bg-[#f3ddb0] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3ddb0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061511]"
              >
                <Sparkles className="h-4 w-4" />
                Open
              </button>
            </form>
          </div>
        ) : (
          /* STATE 2: FULL-SCREEN WISH + ONE SURPRISE BOX (NO EXTRA TOOLBAR OPTIONS) */
          <div
            key={`${wishedName}-${wishIndex}`}
            className="animate-wish-reveal relative flex w-full max-w-[860px] flex-col items-center"
          >
            {/* Warm Golden Halo behind their name */}
            <div
              aria-hidden="true"
              className="animate-halo-breath pointer-events-none absolute top-[34%] left-1/2 -z-10 h-[320px] w-[520px] max-w-[95vw] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(230, 198, 125, 0.28) 0%, rgba(155, 29, 44, 0.14) 55%, transparent 75%)',
              }}
            />

            <p className="font-display text-[30px] leading-tight font-medium italic text-[#f7eedc] sm:text-[42px]">
              Merry Christmas,
            </p>

            {/* Grand Shimmering Heading of Their Name */}
            <h1
              className={`font-display name-shimmer-light mt-1 font-bold leading-[1.02] tracking-tight text-balance ${headingSizeClass}`}
              style={{ overflowWrap: 'anywhere' }}
            >
              {wishedName}
            </h1>

            <div
              aria-hidden="true"
              className="my-5 h-px w-24 bg-gradient-to-r from-transparent via-[#e6c67d]/70 to-transparent sm:my-6"
            />

            <p className="max-w-[52ch] text-[15px] leading-[1.7] text-[#f3ece0]/92 sm:text-[18px]">
              {activeMessage}
            </p>

            {/* Single Magical Surprise Gift Box */}
            <div className="mt-10 flex w-full flex-col items-center">
              {surpriseStage !== 'opened' ? (
                <button
                  type="button"
                  onClick={handleOpenSurprise}
                  aria-label={`Open Christmas surprise box for ${wishedName}`}
                  className="group flex flex-col items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3ddb0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#061511] rounded-2xl p-2"
                >
                  <div
                    className={`relative flex h-[168px] w-[168px] items-end justify-center transition-transform duration-200 ${
                      surpriseStage === 'closed' ? 'gift-box-closed' : ''
                    }`}
                  >
                    {/* Soft glow behind gift box */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-4 rounded-full blur-2xl transition-all duration-500 ${
                        surpriseStage === 'opening'
                          ? 'scale-150 bg-[#fae7b7]/65'
                          : 'bg-[#e6c67d]/25 group-hover:bg-[#f3ddb0]/40'
                      }`}
                    />

                    {/* Handcrafted Velvet Crimson & Gold Gift Box SVG */}
                    <svg
                      width="156"
                      height="156"
                      viewBox="0 0 160 160"
                      fill="none"
                      aria-hidden="true"
                      className="relative overflow-visible drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
                    >
                      <defs>
                        <linearGradient id="boxBody" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#9e2030" />
                          <stop offset="100%" stopColor="#580c17" />
                        </linearGradient>
                        <linearGradient id="boxLid" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#b5283a" />
                          <stop offset="100%" stopColor="#6e121f" />
                        </linearGradient>
                        <linearGradient id="goldRibbon" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#fae7b7" />
                          <stop offset="50%" stopColor="#e6c67d" />
                          <stop offset="100%" stopColor="#bd913d" />
                        </linearGradient>
                      </defs>

                      {/* Inner Light Beam when opening */}
                      {surpriseStage === 'opening' && (
                        <polygon
                          points="34,64 126,64 148,-18 12,-18"
                          fill="#fae7b7"
                          fillOpacity="0.34"
                        />
                      )}

                      {/* Box Base */}
                      <rect
                        x="24"
                        y="64"
                        width="112"
                        height="80"
                        rx="6"
                        fill="url(#boxBody)"
                        stroke="rgba(243,221,176,0.2)"
                      />
                      {/* Base shadow under lid */}
                      <rect x="24" y="64" width="112" height="10" fill="rgba(0,0,0,0.28)" />
                      {/* Vertical Gold Ribbon on Body */}
                      <rect x="69" y="64" width="22" height="80" fill="url(#goldRibbon)" />
                      {/* Horizontal Gold Ribbon on Body */}
                      <rect x="24" y="96" width="112" height="14" fill="url(#goldRibbon)" />

                      {/* Lid + Bow Group */}
                      <g
                        className={`gift-lid ${
                          surpriseStage === 'opening' ? 'gift-lid-open' : ''
                        }`}
                      >
                        {/* Left & Right Sculpted Bow Loops */}
                        <path
                          d="M80 42 C58 14, 34 26, 46 44 C52 52, 68 48, 80 46 Z"
                          fill="url(#goldRibbon)"
                          stroke="#fff4d6"
                          strokeOpacity="0.4"
                          strokeWidth="1"
                        />
                        <path
                          d="M80 42 C102 14, 126 26, 114 44 C108 52, 92 48, 80 46 Z"
                          fill="url(#goldRibbon)"
                          stroke="#fff4d6"
                          strokeOpacity="0.4"
                          strokeWidth="1"
                        />
                        {/* Bow center knot */}
                        <rect
                          x="71"
                          y="37"
                          width="18"
                          height="15"
                          rx="4"
                          fill="#f6dfa4"
                          stroke="#a67c2c"
                          strokeWidth="0.8"
                        />

                        {/* Box Lid */}
                        <rect
                          x="16"
                          y="46"
                          width="128"
                          height="24"
                          rx="5"
                          fill="url(#boxLid)"
                          stroke="rgba(243,221,176,0.28)"
                        />
                        {/* Lid Ribbon */}
                        <rect x="69" y="46" width="22" height="24" fill="url(#goldRibbon)" />
                      </g>
                    </svg>
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[#f3ddb0] transition-colors group-hover:text-[#fff6db]">
                    <Sparkles className="h-4 w-4" />
                    {surpriseStage === 'opening'
                      ? 'Opening...'
                      : 'Tap to open your surprise box'}
                  </span>
                </button>
              ) : (
                /* REVEALED SURPRISE BOX + PERSONALIZED SECRET NOTE */
                <div className="animate-surprise-rise flex w-full max-w-[540px] flex-col items-center">
                  {/* Small Golden Glow Star Crest */}
                  <div className="mb-3 flex items-center justify-center">
                    <svg
                      width="34"
                      height="34"
                      viewBox="0 0 36 36"
                      fill="none"
                      aria-hidden="true"
                      className="drop-shadow-[0_0_16px_rgba(243,221,176,0.85)]"
                    >
                      <path
                        d="M18 2L21.5 14.5L34 18L21.5 21.5L18 34L14.5 21.5L2 18L14.5 14.5L18 2Z"
                        fill="#f3ddb0"
                      />
                    </svg>
                  </div>

                  <div className="w-full rounded-2xl border border-[#e6c67d]/40 bg-[#0d241e]/88 px-7 py-8 shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72),0_0_48px_-14px_rgba(230,198,125,0.28)] backdrop-blur-md sm:px-9 sm:py-9">
                    <p className="text-xs font-medium tracking-[0.16em] text-[#e6c67d]">
                      Your Christmas Surprise
                    </p>
                    <h2 className="font-display mt-2 text-3xl font-semibold text-[#fcfaf6] text-balance sm:text-[36px]">
                      {activeSurprise?.title}
                    </h2>
                    <p className="mt-4 text-[15px] leading-[1.7] text-[#f3ece0]/90 sm:text-base">
                      {activeSurprise?.body}
                    </p>
                    <div
                      aria-hidden="true"
                      className="mx-auto my-5 h-px w-16 bg-[#e6c67d]/45"
                    />
                    <p className="font-display text-lg italic text-[#f3ddb0]">
                      {activeSurprise?.blessing}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="mt-7 text-xs font-medium tracking-wide text-[#e3daca]/68 underline-offset-4 transition-colors hover:text-[#f3ddb0] hover:underline"
                  >
                    Enter another name
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#e6c67d]/35 bg-[#0b211b]/95 px-4 py-2.5 text-sm font-medium text-[#fcfaf6] shadow-xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

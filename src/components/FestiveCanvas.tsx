import { useEffect, useRef } from 'react';
import { AnimationEffectId } from '../types/greeting';

interface FestiveCanvasProps {
  effect: AnimationEffectId;
  density?: number;
  burstKey?: number;
  isLightSurface?: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  rotation: number;
  rotSpeed: number;
  color: string;
  shape: 'circle' | 'star' | 'petal';
}

interface BurstPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  rotSpeed: number;
  shape: 'rect' | 'star' | 'dot';
}

const DARK_GOLD_PALETTE = ['#f6dfa4', '#e6c67d', '#fff8e7', '#d8a64d'];
const HOLLY_PALETTE = ['#b5283a', '#e6c67d', '#3e7c5a', '#fff6e4'];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerRadius : outerRadius * 0.34;
    const angle = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function FestiveCanvas({
  effect,
  density = 36,
  burstKey = 0,
  isLightSurface = false,
  className = '',
}: FestiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstPiecesRef = useRef<BurstPiece[]>([]);
  const lastBurstRef = useRef<number>(burstKey);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedParticles = () => {
      particles = Array.from({ length: density }, () => {
        const rand = Math.random();
        if (effect === 'sparkles') {
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.14,
            vy: -0.08 - Math.random() * 0.22,
            size: 2.2 + Math.random() * 4.5,
            alpha: 0.25 + Math.random() * 0.65,
            phase: Math.random() * Math.PI * 2,
            speed: 0.018 + Math.random() * 0.032,
            rotation: Math.random() * Math.PI,
            rotSpeed: (Math.random() - 0.5) * 0.012,
            color: isLightSurface
              ? '#b48723'
              : DARK_GOLD_PALETTE[Math.floor(Math.random() * DARK_GOLD_PALETTE.length)],
            shape: rand > 0.35 ? 'star' : 'circle',
          };
        }

        if (effect === 'holly') {
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.32 + Math.random() * 0.58,
            size: 3 + Math.random() * 4.8,
            alpha: 0.45 + Math.random() * 0.45,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.02,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.04,
            color: HOLLY_PALETTE[Math.floor(Math.random() * HOLLY_PALETTE.length)],
            shape: rand > 0.6 ? 'star' : 'petal',
          };
        }

        if (effect === 'lights') {
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.12,
            vy: 0.12 + Math.random() * 0.22,
            size: 1.5 + Math.random() * 2.5,
            alpha: 0.25 + Math.random() * 0.45,
            phase: Math.random() * Math.PI * 2,
            speed: 0.02 + Math.random() * 0.025,
            rotation: 0,
            rotSpeed: 0,
            color: isLightSurface ? '#b78926' : '#f7dfa0',
            shape: 'circle',
          };
        }

        // Default: gentle Snowfall
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.28 + Math.random() * 0.65,
          size: 1.3 + Math.random() * 3.1,
          alpha: isLightSurface
            ? 0.22 + Math.random() * 0.36
            : 0.32 + Math.random() * 0.58,
          phase: Math.random() * Math.PI * 2,
          speed: 0.01 + Math.random() * 0.018,
          rotation: 0,
          rotSpeed: 0,
          color: isLightSurface ? '#98a9a1' : '#ffffff',
          shape: 'circle',
        };
      });
    };

    const spawnBurst = () => {
      const originX = width / 2;
      const originY = height * 0.42;
      const colors = ['#f3ddb0', '#e6c67d', '#c53244', '#ffffff', '#3d8b65'];
      const pieces: BurstPiece[] = [];
      for (let i = 0; i < 64; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.4 + Math.random() * 6.5;
        pieces.push({
          x: originX + (Math.random() - 0.5) * 28,
          y: originY + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          size: 3 + Math.random() * 5.2,
          color: colors[i % colors.length],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.22,
          shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'rect' : 'dot',
        });
      }
      burstPiecesRef.current = [...burstPiecesRef.current, ...pieces];
    };

    resize();
    seedParticles();

    if (burstKey !== lastBurstRef.current) {
      lastBurstRef.current = burstKey;
      spawnBurst();
    }

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReduced) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.26;
          p.y += p.vy;
          p.rotation += p.rotSpeed;

          if (p.y > height + 12) {
            p.y = -10;
            p.x = Math.random() * width;
          } else if (p.y < -12) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 12) p.x = -10;
          if (p.x < -12) p.x = width + 10;
        }

        const twinkle =
          effect === 'sparkles' || effect === 'lights'
            ? 0.45 + 0.55 * Math.sin(p.phase * 1.4)
            : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0.08, p.alpha * twinkle);
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size, p.rotation);
        } else if (p.shape === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (effect === 'lights' || effect === 'sparkles') {
            ctx.globalAlpha = Math.max(0.04, p.alpha * twinkle * 0.28);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Celebratory burst pieces
      if (burstPiecesRef.current.length > 0) {
        const remaining: BurstPiece[] = [];
        for (const b of burstPiecesRef.current) {
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.14;
          b.vx *= 0.985;
          b.rotation += b.rotSpeed;
          b.alpha -= 0.014;
          if (b.alpha > 0.02) {
            remaining.push(b);
            ctx.save();
            ctx.globalAlpha = b.alpha;
            ctx.fillStyle = b.color;
            if (b.shape === 'star') {
              drawFourPointStar(ctx, b.x, b.y, b.size * 1.15, b.rotation);
            } else if (b.shape === 'rect') {
              ctx.translate(b.x, b.y);
              ctx.rotate(b.rotation);
              ctx.fillRect(-b.size, -b.size * 0.45, b.size * 2, b.size * 0.9);
            } else {
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.size * 0.72, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
        burstPiecesRef.current = remaining;
      }

      if (!prefersReduced || burstPiecesRef.current.length > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(canvas);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [effect, density, burstKey, isLightSurface]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}

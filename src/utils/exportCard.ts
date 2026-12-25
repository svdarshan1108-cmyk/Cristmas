import { CARD_THEMES } from '../data/themes';
import { GreetingCardData } from '../types/greeting';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function exportGreetingCardPng(card: GreetingCardData): Promise<boolean> {
  const theme = CARD_THEMES[card.themeId];
  const width = 1600;
  const height = 1200;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Base background
  ctx.fillStyle = theme.baseColor;
  ctx.fillRect(0, 0, width, height);

  // Draw artwork background
  try {
    const img = await loadImage(theme.imageUrl);
    if (theme.canvasMode === 'solstice-blend') {
      // Crop the inner midnight watercolor painting cleanly from the paper margin
      const sx = img.width * 0.258;
      const sy = img.height * 0.052;
      const sw = img.width * 0.484;
      const sh = img.height * 0.896;

      // Ambient gradient fill
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#071426');
      bgGrad.addColorStop(0.55, '#0e2440');
      bgGrad.addColorStop(1, '#09182b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw centered artwork preserving its natural aspect ratio with soft side fade
      const drawH = height;
      const drawW = drawH * (sw / sh);
      const dx = (width - drawW) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, dx, 0, drawW, drawH);

      // Smooth side feather masks so the sky blends seamlessly edge-to-edge
      const leftMask = ctx.createLinearGradient(dx - 10, 0, dx + 190, 0);
      leftMask.addColorStop(0, '#0b1c32');
      leftMask.addColorStop(1, 'rgba(11, 28, 50, 0)');
      ctx.fillStyle = leftMask;
      ctx.fillRect(0, 0, dx + 190, height);

      const rightMask = ctx.createLinearGradient(dx + drawW - 190, 0, dx + drawW + 10, 0);
      rightMask.addColorStop(0, 'rgba(11, 28, 50, 0)');
      rightMask.addColorStop(1, '#0b1c32');
      ctx.fillStyle = rightMask;
      ctx.fillRect(dx + drawW - 190, 0, width - (dx + drawW - 190), height);
    } else {
      // Standard object-cover crop
      const scale = Math.max(width / img.width, height / img.height);
      const sw = img.width * scale;
      const sh = img.height * scale;
      const dx = (width - sw) / 2;
      const dy = (height - sh) / 2;
      ctx.drawImage(img, dx, dy, sw, sh);
    }
  } catch {
    // Graceful gradient fallback if image fails to load
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      100,
      width / 2,
      height / 2,
      900
    );
    grad.addColorStop(0, theme.baseColor);
    grad.addColorStop(1, '#050c0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle center radial contrast scrim
  const scrim = ctx.createRadialGradient(
    width / 2,
    height / 2,
    60,
    width / 2,
    height / 2,
    590
  );
  if (theme.isLight) {
    scrim.addColorStop(0, 'rgba(249, 245, 238, 0.86)');
    scrim.addColorStop(0.7, 'rgba(249, 245, 238, 0.45)');
    scrim.addColorStop(1, 'rgba(249, 245, 238, 0)');
  } else {
    scrim.addColorStop(0, 'rgba(8, 14, 18, 0.66)');
    scrim.addColorStop(0.72, 'rgba(8, 14, 18, 0.28)');
    scrim.addColorStop(1, 'rgba(8, 14, 18, 0)');
  }
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Subtle hairline inner frame
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 86, width - 172, height - 172);

  // Subtle gold/berry star dust accents
  const seedPoints = [
    [320, 210, 3],
    [1260, 225, 3.5],
    [255, 580, 2.2],
    [1345, 620, 2.8],
    [340, 960, 3],
    [1255, 955, 2.4],
    [800, 185, 3.2],
  ];
  seedPoints.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = theme.accentColor;
    ctx.globalAlpha = 0.62;
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Typography setup
  await document.fonts?.ready?.catch(() => {});
  const cx = width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Kicker
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.accentColor;
  ctx.fillText(card.kicker.trim() || "Season's Greetings", cx, 330);

  // Delicate divider line
  ctx.strokeStyle = theme.accentSoft;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 56, 376);
  ctx.lineTo(cx + 56, 376);
  ctx.stroke();

  // Headline: Merry Christmas,
  ctx.font = 'italic 500 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = theme.headingColor;
  ctx.fillText('Merry Christmas,', cx, 468);

  // Friend's Name prominently headed
  const displayName = card.recipientName.trim() || 'Dear Friend';
  let nameFontSize = 112;
  ctx.font = `700 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(displayName).width > 980 && nameFontSize > 62) {
    nameFontSize -= 6;
    ctx.font = `700 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillStyle = theme.accentColor;
  ctx.fillText(displayName, cx, 578);

  // Personalized message body
  ctx.font = '400 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.bodyColor;
  const lines = wrapText(ctx, card.message.trim(), 860).slice(0, 6);
  const lineHeight = 52;
  const startY = 708 - ((lines.length - 1) * lineHeight) / 2 + 26;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, startY + idx * lineHeight);
  });

  // Signature
  if (card.senderName.trim()) {
    ctx.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = theme.headingColor;
    ctx.fillText(`With warmth, ${card.senderName.trim()}`, cx, 946);
  }

  // Subtle footer mark
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.mutedColor;
  ctx.fillText('Yuletide · December 2026', cx, 1044);

  // Trigger download
  const safeName = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'friend';
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `merry-christmas-${safeName}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

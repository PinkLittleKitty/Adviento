function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r * 0.25, cy - r * 0.25);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + r * 0.25, cy + r * 0.25);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r * 0.25, cy + r * 0.25);
  ctx.lineTo(cx - r, cy);
  ctx.lineTo(cx - r * 0.25, cy - r * 0.25);
  ctx.closePath();
  ctx.fill();
}

function drawGiftParcel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = (size / 100) * 1.08;
  ctx.scale(s, s);
  ctx.translate(-50, -50);

  ctx.fillStyle = 'rgba(61, 28, 11, 0.34)';
  ctx.beginPath();
  ctx.ellipse(50, 86, 27, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const boxGrad = ctx.createLinearGradient(26, 47, 26, 82);
  boxGrad.addColorStop(0, '#cf2639');
  boxGrad.addColorStop(0.6, '#a31625');
  boxGrad.addColorStop(1, '#750c18');

  const lidGrad = ctx.createLinearGradient(23, 38, 23, 50);
  lidGrad.addColorStop(0, '#e33348');
  lidGrad.addColorStop(1, '#ad1728');

  const goldRibbon = ctx.createLinearGradient(26, 38, 74, 82);
  goldRibbon.addColorStop(0, '#fff5c7');
  goldRibbon.addColorStop(0.5, '#f5cd62');
  goldRibbon.addColorStop(1, '#bd8928');

  ctx.fillStyle = boxGrad;
  ctx.strokeStyle = '#42080f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(26, 47, 48, 35, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = goldRibbon;
  ctx.strokeStyle = '#704408';
  ctx.lineWidth = 1.2;
  ctx.fillRect(44, 47, 12, 35);
  ctx.strokeRect(44, 47, 12, 35);

  ctx.fillRect(26, 62, 48, 9);
  ctx.strokeRect(26, 62, 48, 9);

  ctx.fillStyle = lidGrad;
  ctx.strokeStyle = '#42080f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(23, 38, 54, 12, 3.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = goldRibbon;
  ctx.strokeStyle = '#704408';
  ctx.lineWidth = 1.2;
  ctx.fillRect(44, 38, 12, 12);
  ctx.strokeRect(44, 38, 12, 12);

  ctx.fillStyle = goldRibbon;
  ctx.strokeStyle = '#704408';
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  ctx.moveTo(45, 42);
  ctx.quadraticCurveTo(36, 53, 31, 63);
  ctx.quadraticCurveTo(37, 61, 42, 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(55, 42);
  ctx.quadraticCurveTo(64, 53, 69, 63);
  ctx.quadraticCurveTo(63, 61, 58, 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(48, 39);
  ctx.bezierCurveTo(39, 24, 23, 27, 31, 39);
  ctx.bezierCurveTo(37, 43, 45, 40, 48, 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(44, 38);
  ctx.bezierCurveTo(39, 31, 31, 32, 35, 38);
  ctx.strokeStyle = '#91590f';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = goldRibbon;
  ctx.strokeStyle = '#704408';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(52, 39);
  ctx.bezierCurveTo(61, 24, 77, 27, 69, 39);
  ctx.bezierCurveTo(63, 43, 55, 40, 52, 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(56, 38);
  ctx.bezierCurveTo(61, 31, 69, 32, 65, 38);
  ctx.strokeStyle = '#91590f';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = goldRibbon;
  ctx.strokeStyle = '#704408';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(50, 39, 5.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fffbe6';
  drawSparkle(ctx, 20, 28, 6);
  drawSparkle(ctx, 78, 25, 5);

  ctx.restore();
}

export const downloadCouponImage = (
  couponText: string,
  recipientName: string,
  dayNumber: number,
  couponCount: string = '1+'
) => {
  const scale = 2;
  const baseW = 480;
  const baseH = 320;

  const canvas = document.createElement('canvas');
  canvas.width = baseW * scale;
  canvas.height = baseH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  const cardR = 16;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, baseW, baseH, cardR);
  ctx.clip();

  ctx.fillStyle = '#f8f2e4';
  ctx.fillRect(0, 0, baseW, baseH);

  ctx.save();
  ctx.translate(baseW / 2, 105);
  const numRays = 36;
  const rayAngle = (Math.PI * 2) / numRays;
  for (let i = 0; i < numRays; i++) {
    if (i % 2 === 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 450, i * rayAngle, (i + 1) * rayAngle);
      ctx.closePath();
      ctx.fillStyle = 'rgba(235, 222, 198, 0.45)';
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.strokeStyle = '#dfcca9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(1, 1, baseW - 2, baseH - 2, cardR);
  ctx.stroke();
  ctx.restore();

  const ticketW = 280;
  const ticketH = 150;
  const ticketX = (baseW - ticketW) / 2;
  const ticketY = 32;

  const outerPath = new Path2D(`
    M 10 0
    L 270 0
    A 10 10 0 0 0 280 10
    L 280 61
    A 14 14 0 0 0 280 89
    L 280 140
    A 10 10 0 0 0 270 150
    L 10 150
    A 10 10 0 0 0 0 140
    L 0 89
    A 14 14 0 0 0 0 61
    L 0 10
    A 10 10 0 0 0 10 0
    Z
  `);

  ctx.save();
  ctx.translate(ticketX, ticketY);

  ctx.shadowColor = 'rgba(61, 33, 10, 0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  const ticketGrad = ctx.createLinearGradient(0, 0, 0, ticketH);
  ticketGrad.addColorStop(0, '#eed282');
  ticketGrad.addColorStop(0.25, '#e2b85c');
  ticketGrad.addColorStop(0.65, '#caa042');
  ticketGrad.addColorStop(1, '#ab7b22');
  ctx.fillStyle = ticketGrad;
  ctx.fill(outerPath);

  ctx.strokeStyle = '#4f3010';
  ctx.lineWidth = 2.5;
  ctx.stroke(outerPath);

  ctx.shadowColor = 'transparent';

  const centerGlow = ctx.createRadialGradient(140, 75, 0, 140, 75, 120);
  centerGlow.addColorStop(0, 'rgba(255, 246, 200, 0.45)');
  centerGlow.addColorStop(0.7, 'rgba(245, 207, 109, 0.1)');
  centerGlow.addColorStop(1, 'rgba(179, 129, 40, 0)');
  ctx.fillStyle = centerGlow;
  ctx.beginPath();
  ctx.ellipse(140, 75, 120, 60, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8d2218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 10, 252, 130, 4);
  ctx.stroke();

  ctx.save();
  ctx.fillStyle = '#2a1506';
  ctx.textAlign = 'center';
  const countStr = couponCount.trim() || '1+';
  ctx.font = '900 68px "Impact", "Arial Black", system-ui, sans-serif';
  ctx.fillText(countStr, 78, 102);
  ctx.restore();

  drawGiftParcel(ctx, 186, 75, 86);

  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1714';
  ctx.font = '900 27px "Impact", "Arial Black", system-ui, sans-serif';

  const words = couponText.trim().toUpperCase().split(' ');
  let line = '';
  const lines: string[] = [];
  const maxW = baseW - 50;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxW && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());

  const titleStartY = lines.length === 1 ? 228 : 214;
  lines.forEach((l, idx) => {
    ctx.fillText(l, baseW / 2, titleStartY + idx * 34);
  });
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a5a3a';
  ctx.font = 'italic 13.5px Georgia, serif';
  const subtitleY = lines.length === 1 ? 270 : 288;
  ctx.fillText(
    `Válido para ${recipientName} • Día ${dayNumber} de diciembre`,
    baseW / 2,
    subtitleY
  );
  ctx.restore();

  const link = document.createElement('a');
  link.download = `Cupon-${couponText.replace(/\s+/g, '-').slice(0, 20)}-Dia-${dayNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

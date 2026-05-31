import { Particle } from '../physics/HullingModel';
import { ParticleType } from '../physics/constants';
import { COLORS, GRADIENTS, SIZES, STYLES } from './styles';

export function drawWoodTexture(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, COLORS.woodBase);
  gradient.addColorStop(0.5, COLORS.woodGrainLight);
  gradient.addColorStop(1, COLORS.woodGrain);

  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);

  ctx.save();
  for (let i = 0; i < height; i += 8) {
    const grainY = y + i + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(x, grainY);
    for (let j = 0; j < width; j += 20) {
      const offset = Math.sin(j * 0.1 + i * 0.05) * 2;
      ctx.lineTo(x + j, grainY + offset);
    }
    ctx.strokeStyle = `rgba(139, 115, 85, ${0.1 + Math.random() * 0.1})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (let i = 0; i < 15; i++) {
    const knotX = x + Math.random() * width;
    const knotY = y + Math.random() * height;
    const knotRadius = 5 + Math.random() * 10;
    const knotGradient = ctx.createRadialGradient(
      knotX, knotY, 0,
      knotX, knotY, knotRadius
    );
    knotGradient.addColorStop(0, `rgba(107, 68, 35, ${0.2 + Math.random() * 0.1})`);
    knotGradient.addColorStop(1, 'rgba(107, 68, 35, 0)');
    ctx.fillStyle = knotGradient;
    ctx.beginPath();
    ctx.arc(knotX, knotY, knotRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = COLORS.woodBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);
}

export function drawRiceParticle(
  ctx: CanvasRenderingContext2D,
  particle: Particle
): void {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.angle);

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, particle.radius);
  gradient.addColorStop(0, '#FFEC8B');
  gradient.addColorStop(0.7, COLORS.rice);
  gradient.addColorStop(1, '#DAA520');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, particle.radius, particle.radius * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = STYLES.particleStroke;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(139, 115, 85, 0.6)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-particle.radius * 0.8, 0);
  ctx.lineTo(particle.radius * 0.8, 0);
  ctx.stroke();

  ctx.restore();
}

export function drawHullParticle(
  ctx: CanvasRenderingContext2D,
  particle: Particle
): void {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.angle);

  const gradient = ctx.createLinearGradient(
    -particle.radius, 0,
    particle.radius, 0
  );
  gradient.addColorStop(0, COLORS.hull);
  gradient.addColorStop(0.5, '#7CCD7C');
  gradient.addColorStop(1, '#6B8E23');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-particle.radius, 0);
  ctx.quadraticCurveTo(0, -particle.radius * 0.6, particle.radius, 0);
  ctx.quadraticCurveTo(0, particle.radius * 0.6, -particle.radius, 0);
  ctx.fill();

  ctx.strokeStyle = STYLES.particleStroke;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(90, 120, 30, 0.5)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-particle.radius * 0.7, particle.radius * 0.2);
  ctx.quadraticCurveTo(0, -particle.radius * 0.3, particle.radius * 0.7, particle.radius * 0.2);
  ctx.stroke();

  ctx.restore();
}

export function drawBrownRiceParticle(
  ctx: CanvasRenderingContext2D,
  particle: Particle
): void {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.angle);

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, particle.radius);
  gradient.addColorStop(0, '#FFFFF0');
  gradient.addColorStop(0.6, COLORS.brownRice);
  gradient.addColorStop(1, '#F5DEB3');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, particle.radius, particle.radius * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = STYLES.particleStroke;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = 'rgba(139, 115, 85, 0.4)';
  ctx.beginPath();
  ctx.arc(particle.radius * 0.3, -particle.radius * 0.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBrokenRiceParticle(
  ctx: CanvasRenderingContext2D,
  particle: Particle
): void {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.angle);

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, particle.radius);
  gradient.addColorStop(0, '#FAEBD7');
  gradient.addColorStop(0.6, COLORS.brokenRice);
  gradient.addColorStop(1, '#CD853F');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, particle.radius, particle.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = STYLES.particleStroke;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(139, 115, 85, 0.6)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-particle.radius * 0.5, -particle.radius * 0.3);
  ctx.lineTo(particle.radius * 0.3, particle.radius * 0.4);
  ctx.stroke();

  ctx.restore();
}

export function drawMillstone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  isTop: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const gradientConfig = isTop ? GRADIENTS.millstoneTop : GRADIENTS.millstoneBottom;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, gradientConfig.inner);
  gradient.addColorStop(0.7, gradientConfig.outer);
  gradient.addColorStop(1, '#3D2817');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isTop ? 'rgba(50, 25, 10, 0.8)' : '#3D2817';
  ctx.lineWidth = 4;
  ctx.stroke();

  const toothCount = SIZES.toothCount;
  const toothWidth = SIZES.toothWidth;
  const toothHeight = SIZES.toothHeight;

  for (let i = 0; i < toothCount; i++) {
    const angle = (i / toothCount) * Math.PI * 2;
    const innerRadius = radius * 0.25;
    const outerRadius = radius * 0.9;

    ctx.save();
    ctx.rotate(angle);

    const toothGradient = ctx.createLinearGradient(
      innerRadius, 0,
      outerRadius, 0
    );
    toothGradient.addColorStop(0, COLORS.millstoneTooth);
    toothGradient.addColorStop(1, '#4A2C14');

    ctx.fillStyle = toothGradient;
    ctx.beginPath();
    ctx.moveTo(innerRadius, -toothWidth / 2);
    ctx.lineTo(outerRadius - toothHeight, -toothWidth / 2);
    ctx.lineTo(outerRadius, 0);
    ctx.lineTo(outerRadius - toothHeight, toothWidth / 2);
    ctx.lineTo(innerRadius, toothWidth / 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  const centerGradient = ctx.createRadialGradient(
    0, 0, 0,
    0, 0, SIZES.millstoneInnerRadius
  );
  centerGradient.addColorStop(0, '#2D1810');
  centerGradient.addColorStop(1, '#4A2C14');

  ctx.fillStyle = centerGradient;
  ctx.beginPath();
  ctx.arc(0, 0, SIZES.millstoneInnerRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1A0F08';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (isTop) {
    ctx.fillStyle = '#1A0F08';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawParticle(
  ctx: CanvasRenderingContext2D,
  particle: Particle
): void {
  switch (particle.type) {
    case ParticleType.RICE:
      drawRiceParticle(ctx, particle);
      break;
    case ParticleType.HUSK:
      drawHullParticle(ctx, particle);
      break;
    case ParticleType.BROWN_RICE:
      drawBrownRiceParticle(ctx, particle);
      break;
    case ParticleType.BROKEN_RICE:
      drawBrokenRiceParticle(ctx, particle);
      break;
  }
}

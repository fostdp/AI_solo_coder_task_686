import { ParticleSystem } from '../physics/ParticleSystem';
import { SimulationState } from '../../shared/types';
import {
  HULLER_CENTER_X,
  HULLER_CENTER_Y,
  HULLER_RADIUS,
} from '../physics/constants';
import { COLORS, SIZES, STYLES } from './styles';
import {
  drawWoodTexture,
  drawMillstone,
  drawParticle,
} from './utils';

export interface RendererConfig {
  centerX?: number;
  centerY?: number;
  millstoneRadius?: number;
  backgroundColor?: string;
}

export class RiceMillRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: Required<RendererConfig>;
  private particleSystem: ParticleSystem | null;
  private simulationState: SimulationState | null;
  private animationFrameId: number | null;
  private lastTime: number;
  private rotation: number;
  private isRunning: boolean;

  constructor(
    canvas: HTMLCanvasElement,
    config: RendererConfig = {}
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D rendering context');
    }
    this.ctx = ctx;

    this.config = {
      centerX: config.centerX ?? HULLER_CENTER_X,
      centerY: config.centerY ?? HULLER_CENTER_Y,
      millstoneRadius: config.millstoneRadius ?? HULLER_RADIUS,
      backgroundColor: config.backgroundColor ?? '#F5DEB3',
    };

    this.particleSystem = null;
    this.simulationState = null;
    this.animationFrameId = null;
    this.lastTime = 0;
    this.rotation = 0;
    this.isRunning = false;
  }

  public setParticleSystem(particleSystem: ParticleSystem): void {
    this.particleSystem = particleSystem;
  }

  public setSimulationState(state: SimulationState): void {
    this.simulationState = state;
  }

  public render(): void {
    const { centerX, centerY, millstoneRadius } = this.config;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawBackground();
    this.drawOutlet();
    this.drawHopper();
    this.drawHullOutlet();
    this.drawBottomMillstone();
    this.drawGapIndicator();
    this.drawParticles();
    this.drawTopMillstone();
    this.drawSpeedIndicator();
  }

  private drawBackground(): void {
    drawWoodTexture(
      this.ctx,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
  }

  private drawBottomMillstone(): void {
    const { centerX, centerY, millstoneRadius } = this.config;
    drawMillstone(
      this.ctx,
      centerX,
      centerY,
      millstoneRadius,
      0,
      false
    );
  }

  private drawTopMillstone(): void {
    const { centerX, centerY, millstoneRadius } = this.config;
    drawMillstone(
      this.ctx,
      centerX,
      centerY,
      millstoneRadius,
      this.rotation,
      true
    );
  }

  private drawHopper(): void {
    const { centerX, centerY, millstoneRadius } = this.config;
    const hopperX = centerX;
    const hopperTopY = centerY - millstoneRadius - SIZES.hopperHeight - 20;
    const hopperBottomY = centerY - millstoneRadius - 10;

    const gradient = this.ctx.createLinearGradient(
      hopperX - SIZES.hopperWidth / 2,
      hopperTopY,
      hopperX + SIZES.hopperWidth / 2,
      hopperTopY
    );
    gradient.addColorStop(0, COLORS.hopper);
    gradient.addColorStop(0.5, '#A0522D');
    gradient.addColorStop(1, COLORS.hopper);

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.moveTo(hopperX - SIZES.hopperWidth / 2, hopperTopY);
    this.ctx.lineTo(hopperX + SIZES.hopperWidth / 2, hopperTopY);
    this.ctx.lineTo(hopperX + 25, hopperBottomY);
    this.ctx.lineTo(hopperX - 25, hopperBottomY);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.strokeStyle = COLORS.hopperBorder;
    this.ctx.lineWidth = STYLES.strokeWidth;
    this.ctx.stroke();

    this.ctx.fillStyle = COLORS.hopper;
    this.ctx.fillRect(
      hopperX - SIZES.hopperWidth / 2 - 5,
      hopperTopY - 8,
      SIZES.hopperWidth + 10,
      10
    );
    this.ctx.strokeRect(
      hopperX - SIZES.hopperWidth / 2 - 5,
      hopperTopY - 8,
      SIZES.hopperWidth + 10,
      10
    );
  }

  private drawOutlet(): void {
    const { centerX, centerY, millstoneRadius } = this.config;
    const outletX = centerX;
    const outletY = centerY + millstoneRadius + 20;

    const gradient = this.ctx.createLinearGradient(
      outletX - SIZES.outletWidth / 2,
      outletY,
      outletX + SIZES.outletWidth / 2,
      outletY + SIZES.outletHeight
    );
    gradient.addColorStop(0, COLORS.outlet);
    gradient.addColorStop(0.5, '#A0522D');
    gradient.addColorStop(1, COLORS.outlet);

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.moveTo(outletX - 30, outletY);
    this.ctx.lineTo(outletX + 30, outletY);
    this.ctx.lineTo(outletX + SIZES.outletWidth / 2, outletY + SIZES.outletHeight);
    this.ctx.lineTo(outletX - SIZES.outletWidth / 2,
      outletY + SIZES.outletHeight);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.strokeStyle = COLORS.outletBorder;
    this.ctx.lineWidth = STYLES.strokeWidth;
    this.ctx.stroke();
  }

  private drawHullOutlet(): void {
    const { centerX, centerY, millstoneRadius } = this.config;
    const outletX = centerX + millstoneRadius + 20;
    const outletY = centerY;

    const gradient = this.ctx.createLinearGradient(
      outletX,
      outletY - SIZES.hullOutletHeight / 2,
      outletX + SIZES.hullOutletWidth,
      outletY + SIZES.hullOutletHeight / 2
    );
    gradient.addColorStop(0, COLORS.hullOutlet);
    gradient.addColorStop(0.5, '#A0522D');
    gradient.addColorStop(1, COLORS.hullOutlet);

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.moveTo(outletX, outletY - 25);
    this.ctx.lineTo(outletX, outletY + 25);
    this.ctx.lineTo(outletX + SIZES.hullOutletWidth, outletY + SIZES.hullOutletHeight / 2);
    this.ctx.lineTo(outletX + SIZES.hullOutletWidth, outletY - SIZES.hullOutletHeight / 2);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.strokeStyle = COLORS.hullOutletBorder;
    this.ctx.lineWidth = STYLES.strokeWidth;
    this.ctx.stroke();
  }

  private drawGapIndicator(): void {
    if (!this.simulationState) return;

    const { centerX, centerY, millstoneRadius } = this.config;
    const gapPixels = this.simulationState.gap * 20;
    const innerRadius = millstoneRadius - gapPixels;
    const outerRadius = millstoneRadius + gapPixels;

    this.ctx.save();
    this.ctx.strokeStyle = COLORS.gapIndicator;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.setLineDash([]);
    this.ctx.restore();

    const angle = -Math.PI / 4;
    const labelX1 = centerX + Math.cos(angle) * innerRadius;
    const labelY1 = centerY + Math.sin(angle) * innerRadius;
    const labelX2 = centerX + Math.cos(angle) * outerRadius;
    const labelY2 = centerY + Math.sin(angle) * outerRadius;

    this.ctx.save();
    this.ctx.strokeStyle = COLORS.gapIndicator;
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.moveTo(labelX1, labelY1);
    this.ctx.lineTo(labelX2, labelY2);
    this.ctx.stroke();

    this.ctx.fillStyle = COLORS.gapIndicator;
    this.ctx.font = 'bold 12px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    const labelX = (labelX1 + labelX2) / 2 + Math.cos(angle - Math.PI / 2) * 15;
    const labelY = (labelY1 + labelY2) / 2 + Math.sin(angle - Math.PI / 2) * 15;
    this.ctx.fillText(`${this.simulationState.gap.toFixed(1)}mm`, labelX, labelY);

    this.ctx.restore();
  }

  private drawSpeedIndicator(): void {
    if (!this.simulationState) return;

    const { centerX, centerY, millstoneRadius } = this.config;
    const arrowLength = millstoneRadius * 0.7;
    const arrowAngle = this.rotation;

    this.ctx.save();
    this.ctx.translate(centerX, centerY);
    this.ctx.rotate(arrowAngle);

    this.ctx.shadowColor = COLORS.speedArrowGlow;
    this.ctx.shadowBlur = 10;

    this.ctx.strokeStyle = COLORS.speedArrow;
    this.ctx.fillStyle = COLORS.speedArrow;
    this.ctx.lineWidth = 3;

    this.ctx.beginPath();
    this.ctx.arc(0, 0, arrowLength + 20, -0.3, 0.3);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(arrowLength + 10, 0);
    this.ctx.lineTo(arrowLength + 30, -10);
    this.ctx.lineTo(arrowLength + 30, 10);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.restore();

    this.ctx.save();
    this.ctx.fillStyle = COLORS.speedArrow;
    this.ctx.font = 'bold 14px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(
      `${this.simulationState.rotationSpeed} rpm`,
      centerX,
      centerY - arrowLength - 40
    );
    this.ctx.restore();
  }

  private drawParticles(): void {
    if (!this.particleSystem) return;

    const particles = this.particleSystem.getParticles();
    for (const particle of particles) {
      drawParticle(this.ctx, particle);
    }
  }

  public startAnimationLoop(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.lastTime = performance.now();

    const animate = (currentTime: number) => {
      if (!this.isRunning) return;

      const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
      this.lastTime = currentTime;

      if (this.simulationState?.isRunning && this.simulationState?.rotationSpeed) {
        const omega = (this.simulationState.rotationSpeed * 2 * Math.PI) / 60;
        this.rotation += omega * deltaTime;
        if (this.rotation > Math.PI * 2) {
          this.rotation -= Math.PI * 2;
        }
      }

      this.render();

      this.animationFrameId = requestAnimationFrame(animate);
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  public stopAnimationLoop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  public getScreenshot(): string {
    return this.canvas.toDataURL('image/png');
  }
}

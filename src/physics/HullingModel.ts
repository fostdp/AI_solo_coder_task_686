import { GRAVITY, ParticleType } from './constants';
import { AncientMillingFramework } from './AncientMillingFramework';
import type { GapEfficiencyPoint, MillingSnapshot } from './AncientMillingFramework';

export interface Particle {
  id: number;
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  lifetime: number;
  contactTime: number;
  inGap: boolean;
  angle: number;
}

export interface HullingModelConfig {
  gap: number;
  rotationSpeed: number;
}

export { AncientMillingFramework };
export type { GapEfficiencyPoint, MillingSnapshot };

export class HullingModel {
  public framework: AncientMillingFramework;

  constructor() {
    this.framework = new AncientMillingFramework();
  }

  get frictionCoefficient(): number { return this.framework.friction.getParams().frictionCoefficient; }
  get pressureCoefficient(): number { return this.framework.friction.getParams().pressureCoefficient; }
  get hullingCoefficient(): number { return this.framework.stripping.getParams().hullingCoefficient; }
  get brokenCoefficient(): number { return this.framework.stripping.getParams().brokenCoefficient; }
  get brokenForceThreshold(): number { return this.framework.stripping.getParams().brokenForceThreshold; }

  get wearFactor(): number { return this.framework.wear.wearFactor; }
  get totalOperationTime(): number { return this.framework.wear.totalOperationTime; }
  get wearPercent(): number { return this.framework.wear.wearPercent; }

  calculateFrictionForce(gap: number, rotationSpeed: number): number {
    return this.framework.calculateEffectiveForce(gap, rotationSpeed);
  }

  calculateEffectiveForce(gap: number, rotationSpeed: number): number {
    return this.framework.calculateEffectiveForce(gap, rotationSpeed);
  }

  calculateHullingProbability(gap: number, rotationSpeed: number, contactTime: number): number {
    return this.framework.calculateHullingProbability(gap, rotationSpeed, contactTime);
  }

  calculateBrokenProbability(gap: number, rotationSpeed: number): number {
    return this.framework.calculateBrokenProbability(gap, rotationSpeed);
  }

  updateWear(deltaTime: number): void {
    this.framework.updateWear(deltaTime);
  }

  repairMillstone(): void {
    this.framework.repairMillstone();
  }

  isInHullerGap(
    particle: Particle,
    centerX: number,
    centerY: number,
    hullerRadius: number,
    gap: number
  ): boolean {
    const dx = particle.x - centerX;
    const dy = particle.y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const gapPixels = gap * 20;
    return distance > hullerRadius - gapPixels && distance < hullerRadius + gapPixels;
  }

  updateParticle(
    particle: Particle,
    deltaTime: number,
    config: HullingModelConfig,
    centerX: number = 400,
    centerY: number = 300,
    hullerRadius: number = 200
  ): { particle: Particle; newParticles: Particle[] } {
    const newParticles: Particle[] = [];

    const inGap = this.isInHullerGap(particle, centerX, centerY, hullerRadius, config.gap);
    particle.inGap = inGap;

    if (inGap) {
      particle.contactTime += deltaTime;

      const dx = particle.x - centerX;
      const dy = particle.y - centerY;
      particle.angle = Math.atan2(dy, dx);

      const omega = (config.rotationSpeed * 2 * Math.PI) / 60;
      particle.angle += omega * deltaTime * 0.8;

      const distance = Math.sqrt(dx * dx + dy * dy);
      particle.x = centerX + Math.cos(particle.angle) * distance;
      particle.y = centerY + Math.sin(particle.angle) * distance;

      particle.vx *= 0.95;
      particle.vy *= 0.95;

      if (particle.type === ParticleType.RICE) {
        const hullingProb = this.calculateHullingProbability(
          config.gap,
          config.rotationSpeed,
          particle.contactTime
        );

        if (Math.random() < hullingProb * deltaTime) {
          const brokenProb = this.calculateBrokenProbability(
            config.gap,
            config.rotationSpeed
          );

          if (Math.random() < brokenProb) {
            particle.type = ParticleType.BROKEN_RICE;
            particle.radius = 4;
          } else {
            particle.type = ParticleType.BROWN_RICE;
            particle.radius = 5;
          }

          const huskParticle: Particle = {
            id: Date.now() + Math.random(),
            type: ParticleType.HUSK,
            x: particle.x + (Math.random() - 0.5) * 10,
            y: particle.y + (Math.random() - 0.5) * 10,
            vx: particle.vx + (Math.random() - 0.5) * 50,
            vy: particle.vy + (Math.random() - 0.5) * 50,
            radius: 5,
            lifetime: 8.0,
            contactTime: 0,
            inGap: false,
            angle: particle.angle
          };
          newParticles.push(huskParticle);

          particle.contactTime = 0;
        }
      }
    } else {
      particle.vy += GRAVITY * 50 * deltaTime;

      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;

      particle.contactTime = Math.max(0, particle.contactTime - deltaTime * 0.5);
    }

    particle.lifetime -= deltaTime;

    return { particle, newParticles };
  }

  resetToDefaults(): void {
    this.framework.reset();
  }

  getParameters(): {
    frictionCoefficient: number;
    pressureCoefficient: number;
    hullingCoefficient: number;
    brokenCoefficient: number;
    brokenForceThreshold: number;
    wearFactor: number;
    totalOperationTime: number;
  } {
    return {
      frictionCoefficient: this.frictionCoefficient,
      pressureCoefficient: this.pressureCoefficient,
      hullingCoefficient: this.hullingCoefficient,
      brokenCoefficient: this.brokenCoefficient,
      brokenForceThreshold: this.brokenForceThreshold,
      wearFactor: this.wearFactor,
      totalOperationTime: this.totalOperationTime,
    };
  }
}

import { FrictionModel } from './models/FrictionModel';
import { StrippingModel } from './models/StrippingModel';
import { WearModel } from './models/WearModel';

export interface GapEfficiencyPoint {
  gap: number;
  theoreticalHullingRate: number;
  theoreticalBrokenRate: number;
  effectiveForce: number;
}

export interface MillingSnapshot {
  gap: number;
  rotationSpeed: number;
  wearPercent: number;
  operationTime: number;
  effectiveForce: number;
  theoreticalHullingRate: number;
  theoreticalBrokenRate: number;
}

export class AncientMillingFramework {
  readonly friction: FrictionModel;
  readonly stripping: StrippingModel;
  readonly wear: WearModel;

  constructor() {
    this.friction = new FrictionModel();
    this.stripping = new StrippingModel();
    this.wear = new WearModel();
  }

  calculateEffectiveForce(gap: number, rotationSpeed: number): number {
    return this.friction.calculateEffectiveForce(gap, rotationSpeed, this.wear.wearFactor);
  }

  calculateHullingProbability(gap: number, rotationSpeed: number, contactTime: number): number {
    const force = this.calculateEffectiveForce(gap, rotationSpeed);
    return this.stripping.calculateHullingProbability(force, contactTime);
  }

  calculateBrokenProbability(gap: number, rotationSpeed: number): number {
    const force = this.calculateEffectiveForce(gap, rotationSpeed);
    return this.stripping.calculateBrokenProbability(force);
  }

  computeGapProfile(rotationSpeed: number, gapSteps: number = 10): GapEfficiencyPoint[] {
    const points: GapEfficiencyPoint[] = [];
    const minGap = 0.2;
    const maxGap = 2.0;
    const step = (maxGap - minGap) / (gapSteps - 1);

    for (let i = 0; i < gapSteps; i++) {
      const gap = minGap + step * i;
      const force = this.calculateEffectiveForce(gap, rotationSpeed);
      const hullingRate = this.stripping.calculateTheoreticalHullingRate(gap, rotationSpeed, force);
      const brokenRate = this.stripping.calculateTheoreticalBrokenRate(force);

      points.push({
        gap: Math.round(gap * 10) / 10,
        theoreticalHullingRate: Math.round(hullingRate * 1000) / 10,
        theoreticalBrokenRate: Math.round(brokenRate * 1000) / 10,
        effectiveForce: Math.round(force * 1000) / 1000,
      });
    }

    return points;
  }

  getSnapshot(gap: number, rotationSpeed: number): MillingSnapshot {
    const force = this.calculateEffectiveForce(gap, rotationSpeed);
    return {
      gap,
      rotationSpeed,
      wearPercent: this.wear.wearPercent,
      operationTime: this.wear.totalOperationTime,
      effectiveForce: Math.round(force * 1000) / 1000,
      theoreticalHullingRate: Math.round(
        this.stripping.calculateTheoreticalHullingRate(gap, rotationSpeed, force) * 1000
      ) / 10,
      theoreticalBrokenRate: Math.round(
        this.stripping.calculateTheoreticalBrokenRate(force) * 1000
      ) / 10,
    };
  }

  updateWear(deltaTime: number): void {
    this.wear.update(deltaTime);
  }

  repairMillstone(): void {
    this.wear.repair();
  }

  reset(): void {
    this.friction.reset();
    this.stripping.reset();
    this.wear.reset();
  }
}

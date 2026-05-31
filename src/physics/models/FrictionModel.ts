import { GRAVITY } from '../constants';

export interface FrictionModelParams {
  frictionCoefficient: number;
  pressureCoefficient: number;
  referenceGap: number;
  gapExponent: number;
}

export const DEFAULT_FRICTION_PARAMS: FrictionModelParams = {
  frictionCoefficient: 0.6,
  pressureCoefficient: 0.001,
  referenceGap: 0.8,
  gapExponent: 1.5,
};

export class FrictionModel {
  private params: FrictionModelParams;

  constructor(params: Partial<FrictionModelParams> = {}) {
    this.params = { ...DEFAULT_FRICTION_PARAMS, ...params };
  }

  calculateNormalForce(gap: number, rotationSpeed: number, wearFactor: number): number {
    const omega = (rotationSpeed * 2 * Math.PI) / 60;
    const centrifugalForce = this.params.pressureCoefficient * (omega * omega) / GRAVITY;
    const gapRatio = this.params.referenceGap / Math.max(gap, 0.1);
    const gapPressure = Math.pow(gapRatio, this.params.gapExponent);
    return centrifugalForce * gapPressure * wearFactor;
  }

  calculateFrictionForce(gap: number, rotationSpeed: number, wearFactor: number): number {
    return this.params.frictionCoefficient * this.calculateNormalForce(gap, rotationSpeed, wearFactor);
  }

  calculateEffectiveForce(gap: number, rotationSpeed: number, wearFactor: number): number {
    return this.calculateFrictionForce(gap, rotationSpeed, wearFactor);
  }

  getParams(): FrictionModelParams {
    return { ...this.params };
  }

  reset(): void {
    this.params = { ...DEFAULT_FRICTION_PARAMS };
  }
}

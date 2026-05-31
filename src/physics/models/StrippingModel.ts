export interface StrippingModelParams {
  hullingCoefficient: number;
  brokenCoefficient: number;
  brokenForceThreshold: number;
}

export const DEFAULT_STRIPPING_PARAMS: StrippingModelParams = {
  hullingCoefficient: 0.15,
  brokenCoefficient: 0.02,
  brokenForceThreshold: 5.0,
};

export class StrippingModel {
  private params: StrippingModelParams;

  constructor(params: Partial<StrippingModelParams> = {}) {
    this.params = { ...DEFAULT_STRIPPING_PARAMS, ...params };
  }

  calculateHullingProbability(effectiveForce: number, contactTime: number): number {
    const exponent = -this.params.hullingCoefficient * effectiveForce * contactTime;
    return 1 - Math.exp(exponent);
  }

  calculateBrokenProbability(effectiveForce: number): number {
    const forceRatio = effectiveForce / this.params.brokenForceThreshold;
    return this.params.brokenCoefficient * forceRatio * forceRatio;
  }

  calculateTheoreticalHullingRate(gap: number, rotationSpeed: number, effectiveForce: number): number {
    const standardContactTime = 1.0;
    return this.calculateHullingProbability(effectiveForce, standardContactTime);
  }

  calculateTheoreticalBrokenRate(effectiveForce: number): number {
    return Math.min(1, this.calculateBrokenProbability(effectiveForce) * 5);
  }

  getParams(): StrippingModelParams {
    return { ...this.params };
  }

  reset(): void {
    this.params = { ...DEFAULT_STRIPPING_PARAMS };
  }
}

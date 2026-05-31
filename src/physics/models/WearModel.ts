export interface WearModelParams {
  wearRate: number;
  maxWear: number;
}

export const DEFAULT_WEAR_PARAMS: WearModelParams = {
  wearRate: 0.0001,
  maxWear: 0.5,
};

export class WearModel {
  private params: WearModelParams;
  private _wearFactor: number;
  private _totalOperationTime: number;

  constructor(params: Partial<WearModelParams> = {}) {
    this.params = { ...DEFAULT_WEAR_PARAMS, ...params };
    this._wearFactor = 1.0;
    this._totalOperationTime = 0;
  }

  get wearFactor(): number {
    return this._wearFactor;
  }

  get totalOperationTime(): number {
    return this._totalOperationTime;
  }

  get wearPercent(): number {
    return Math.round((1 - this._wearFactor) / this.params.maxWear * 100);
  }

  get isWornOut(): boolean {
    return this.wearPercent >= 80;
  }

  get wearLevel(): 'none' | 'light' | 'medium' | 'severe' {
    const pct = this.wearPercent;
    if (pct < 10) return 'none';
    if (pct < 30) return 'light';
    if (pct < 60) return 'medium';
    return 'severe';
  }

  update(deltaTime: number): void {
    this._totalOperationTime += deltaTime;
    const wearIncrement = this.params.wearRate * deltaTime;
    this._wearFactor = Math.max(
      1.0 - this.params.maxWear,
      this._wearFactor - wearIncrement
    );
  }

  repair(): void {
    this._wearFactor = 1.0;
  }

  getParams(): WearModelParams {
    return { ...this.params };
  }

  reset(): void {
    this._wearFactor = 1.0;
    this._totalOperationTime = 0;
  }
}

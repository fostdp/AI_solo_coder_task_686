/**
 * 工艺参数接口
 */
export interface ProcessParameter {
  id: string;
  gap: number;
  rotationSpeed: number;
  hullingRate: number;
  brokenRate: number;
  throughput: number;
  createdAt: Date;
  name?: string;
  gapHullingRate: number;
  gapBrokenRate: number;
}

/**
 * 米样快照接口
 */
export interface RiceSnapshot {
  /** 唯一标识 */
  id: string;
  /** 图像数据 (base64 或 URL) */
  imageData: string;
  /** 关联的工艺参数ID */
  parameterId: string;
  /** 脱壳率 (%) */
  hullingRate: number;
  /** 碎米率 (%) */
  brokenRate: number;
  /** 创建时间 */
  createdAt: Date;
  /** 备注 (可选) */
  note?: string;
  /** 总稻谷数 */
  totalRice: number;
  /** 脱壳数 */
  totalHulled: number;
  /** 碎米数 */
  totalBroken: number;
  /** 产量 (kg/h) */
  throughput: number;
  /** 砻盘磨损百分比 */
  wearPercent: number;
  /** 运行时长 (秒) */
  operationTime: number;
}

/**
 * 实时模拟状态接口
 */
export interface SimulationState {
  /** 模拟是否正在运行 */
  isRunning: boolean;
  /** 辊间距 (mm) */
  gap: number;
  /** 辊速 (r/min) */
  rotationSpeed: number;
  /** 脱壳率 (%) */
  hullingRate: number;
  /** 碎米率 (%) */
  brokenRate: number;
  /** 总稻谷数 */
  totalRice: number;
  /** 已脱壳数 */
  totalHulled: number;
  /** 碎米数 */
  totalBroken: number;
  /** 产量 (kg/h) */
  throughput: number;
}

/**
 * 粒子类型
 */
export type ParticleType = 'rice' | 'hull' | 'brownRice' | 'brokenRice';

/**
 * 粒子接口
 */
export interface Particle {
  /** 唯一标识 */
  id: string;
  /** x 坐标 */
  x: number;
  /** y 坐标 */
  y: number;
  /** x 方向速度 */
  vx: number;
  /** y 方向速度 */
  vy: number;
  /** 粒子类型 */
  type: ParticleType;
  /** 粒子半径 */
  radius: number;
  /** 旋转角度 */
  rotation: number;
  /** 是否已脱壳 */
  isHulled: boolean;
  /** 是否破碎 */
  isBroken: boolean;
  /** 生命周期 */
  life: number;
}

/**
 * 模拟配置接口
 */
export interface SimulationConfig {
  /** 摩擦系数 */
  MU_FRICTION: number;
  /** 压力系数 */
  K_PRESSURE: number;
  /** 剥离系数 */
  ALPHA_STRIP: number;
  /** 破碎系数 */
  BETA_BREAK: number;
  /** 力阈值 */
  F_THRESHOLD: number;
}

/**
 * 古代粮食加工方法接口
 */
export interface GrainProcessingMethod {
  id: string;
  name: string;
  dynasty?: string;
  description?: string;
  origin?: string;
  typicalGap?: number;
  typicalRotationSpeed?: number;
  typicalHullingRate?: number;
  typicalBrokenRate?: number;
  material?: string;
  efficiencyScore?: number;
  createdAt: Date;
}

/**
 * 效率分析接口
 */
export interface EfficiencyAnalysis {
  id: string;
  parameterId?: string;
  gap: number;
  rotationSpeed: number;
  hullingRate: number;
  brokenRate: number;
  throughput: number;
  efficiencyScore: number;
  wearPercent?: number;
  analyzedAt: Date;
}

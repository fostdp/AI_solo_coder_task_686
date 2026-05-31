/**
 * 物理常量和默认配置
 * 包含砻谷机物理模拟所需的所有常量参数和预设配置
 */

// ==================== 砻盘参数 ====================
/** 砻盘半径 (像素) */
export const HULLER_RADIUS = 200;

/** 砻盘中心X坐标 (像素) */
export const HULLER_CENTER_X = 400;

/** 砻盘中心Y坐标 (像素) */
export const HULLER_CENTER_Y = 300;

// ==================== 间隙参数 ====================
/** 最小砻盘间隙 (mm) */
export const MIN_GAP = 0.2;

/** 最大砻盘间隙 (mm) */
export const MAX_GAP = 2.0;

/** 默认砻盘间隙 (mm) */
export const DEFAULT_GAP = 0.8;

// ==================== 转速参数 ====================
/** 最小转速 (rpm) */
export const MIN_ROTATION_SPEED = 100;

/** 最大转速 (rpm) */
export const MAX_ROTATION_SPEED = 800;

/** 默认转速 (rpm) */
export const DEFAULT_ROTATION_SPEED = 400;

// ==================== 粒子参数 ====================
/** 稻谷粒子半径 (像素) */
export const RICE_RADIUS = 6;

/** 谷壳粒子半径 (像素) */
export const HUSK_RADIUS = 5;

/** 糙米粒子半径 (像素) */
export const BROWN_RICE_RADIUS = 5;

/** 碎米粒子半径 (像素) */
export const BROKEN_RICE_RADIUS = 4;

/** 粒子默认生命周期 (秒) */
export const PARTICLE_LIFETIME = 8.0;

// ==================== 物理常量 ====================
/** 重力加速度 (m/s²) */
export const GRAVITY = 9.8;

/** π */
export const PI = Math.PI;

// ==================== 粒子类型 ====================
/**
 * 粒子类型枚举
 */
export enum ParticleType {
  /** 稻谷 (带壳) */
  RICE = 'rice',
  /** 谷壳 */
  HUSK = 'husk',
  /** 糙米 */
  BROWN_RICE = 'brown_rice',
  /** 碎米 */
  BROKEN_RICE = 'broken_rice'
}

// ==================== 预设工艺参数 ====================
/**
 * 工艺预设配置接口
 */
export interface ProcessPreset {
  /** 预设名称 */
  name: string;
  /** 砻盘间隙 (mm) */
  gap: number;
  /** 转速 (rpm) */
  rotationSpeed: number;
  /** 描述 */
  description: string;
}

/** 糙米工艺预设 - 适中的脱壳率，较低的碎米率 */
export const PRESET_BROWN_RICE: ProcessPreset = {
  name: '糙米',
  gap: 0.8,
  rotationSpeed: 400,
  description: '适中的脱壳率，较低的碎米率，适合生产糙米'
};

/** 精米工艺预设 - 高脱壳率，中等碎米率 */
export const PRESET_POLISHED_RICE: ProcessPreset = {
  name: '精米',
  gap: 0.6,
  rotationSpeed: 500,
  description: '高脱壳率，中等碎米率，适合生产精米'
};

/** 快速脱壳工艺预设 - 极高脱壳率，较高碎米率 */
export const PRESET_FAST_HULLING: ProcessPreset = {
  name: '快速脱壳',
  gap: 0.4,
  rotationSpeed: 650,
  description: '极高脱壳率，较高碎米率，适合快速加工'
};

/** 所有工艺预设数组 */
export const PROCESS_PRESETS: ProcessPreset[] = [
  PRESET_BROWN_RICE,
  PRESET_POLISHED_RICE,
  PRESET_FAST_HULLING
];

// ==================== 默认模拟配置 ====================
/**
 * 默认模拟配置
 */
export const DEFAULT_SIMULATION_CONFIG = {
  /** 砻盘间隙 (mm) */
  gap: DEFAULT_GAP,
  /** 转速 (rpm) */
  rotationSpeed: DEFAULT_ROTATION_SPEED,
  /** 每批生成稻谷数量 */
  spawnCount: 20,
  /** 生成间隔 (秒) */
  spawnInterval: 0.5
};

// ==================== 颜色配置 ====================
/**
 * 粒子颜色配置
 */
export const PARTICLE_COLORS = {
  [ParticleType.RICE]: '#F5DEB3',      // 小麦色 - 稻谷
  [ParticleType.HUSK]: '#DAA520',      // 金色 - 谷壳
  [ParticleType.BROWN_RICE]: '#DEB887', // 棕褐色 - 糙米
  [ParticleType.BROKEN_RICE]: '#EED9C4' // 浅米色 - 碎米
};

/**
 * 粒子系统类
 * 管理所有粒子的生命周期、状态更新和统计信息
 * 支持四种粒子类型：稻谷、谷壳、糙米、碎米
 */

import {
  Particle,
  HullingModel,
  HullingModelConfig
} from './HullingModel';
import {
  ParticleType,
  RICE_RADIUS,
  PARTICLE_LIFETIME,
  HULLER_CENTER_X,
  HULLER_CENTER_Y,
  HULLER_RADIUS
} from './constants';

/**
 * 粒子系统统计信息接口
 */
export interface ParticleStats {
  /** 累计生成的稻谷总数 */
  totalRice: number;
  /** 累计脱壳成功的数量 */
  totalHulled: number;
  /** 累计碎米数量 */
  totalBroken: number;
  /** 当前活跃粒子总数 */
  activeParticles: number;
  /** 当前稻谷粒子数 */
  riceCount: number;
  /** 当前谷壳粒子数 */
  huskCount: number;
  /** 当前糙米粒子数 */
  brownRiceCount: number;
  /** 当前碎米粒子数 */
  brokenRiceCount: number;
}

/**
 * 粒子系统类
 * 负责管理所有粒子的生成、更新和销毁
 */
export class ParticleSystem {
  /** 所有活跃粒子数组 */
  private particles: Particle[];

  /** 粒子ID计数器 */
  private nextParticleId: number;

  /** 累计生成的稻谷总数 */
  public totalRice: number;

  /** 累计脱壳成功的数量（糙米+碎米） */
  public totalHulled: number;

  /** 累计碎米数量 */
  public totalBroken: number;

  /** 砻盘中心X坐标 */
  public centerX: number;

  /** 砻盘中心Y坐标 */
  public centerY: number;

  /** 砻盘半径 */
  public hullerRadius: number;

  /**
   * 构造函数
   * @param centerX 砻盘中心X坐标，默认400
   * @param centerY 砻盘中心Y坐标，默认300
   * @param hullerRadius 砻盘半径，默认200
   */
  constructor(
    centerX: number = HULLER_CENTER_X,
    centerY: number = HULLER_CENTER_Y,
    hullerRadius: number = HULLER_RADIUS
  ) {
    this.particles = [];
    this.nextParticleId = 0;
    this.totalRice = 0;
    this.totalHulled = 0;
    this.totalBroken = 0;
    this.centerX = centerX;
    this.centerY = centerY;
    this.hullerRadius = hullerRadius;
  }

  /**
   * 生成稻谷粒子
   * 在指定中心位置附近生成指定数量的稻谷粒子
   * @param centerX 生成中心X坐标
   * @param centerY 生成中心Y坐标
   * @param count 生成数量
   */
  public spawnRice(centerX: number, centerY: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 30;

      const particle: Particle = {
        id: this.nextParticleId++,
        type: ParticleType.RICE,
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
        vx: (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 80 + 50,
        radius: RICE_RADIUS,
        lifetime: PARTICLE_LIFETIME,
        contactTime: 0,
        inGap: false,
        angle: angle
      };

      this.particles.push(particle);
      this.totalRice++;
    }
  }

  /**
   * 更新所有粒子状态
   * @param deltaTime 时间步长 (秒)
   * @param config 物理模型配置
   * @param hullingModel 砻谷机物理模型实例
   */
  public update(
    deltaTime: number,
    config: HullingModelConfig,
    hullingModel: HullingModel
  ): void {
    const newParticles: Particle[] = [];

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      const previousType = particle.type;

      const result = hullingModel.updateParticle(
        particle,
        deltaTime,
        config,
        this.centerX,
        this.centerY,
        this.hullerRadius
      );

      this.particles[i] = result.particle;

      if (previousType === ParticleType.RICE &&
          (result.particle.type === ParticleType.BROWN_RICE ||
           result.particle.type === ParticleType.BROKEN_RICE)) {
        this.totalHulled++;

        if (result.particle.type === ParticleType.BROKEN_RICE) {
          this.totalBroken++;
        }
      }

      if (result.newParticles.length > 0) {
        newParticles.push(...result.newParticles);
      }
    }

    this.particles.push(...newParticles);
  }

  /**
   * 移除生命周期结束的粒子
   * @returns 被移除的粒子数量
   */
  public removeDeadParticles(): number {
    const initialCount = this.particles.length;
    this.particles = this.particles.filter(p => p.lifetime > 0);
    return initialCount - this.particles.length;
  }

  /**
   * 获取所有活跃粒子
   * @returns 粒子数组的只读副本
   */
  public getParticles(): readonly Particle[] {
    return this.particles;
  }

  /**
   * 获取当前活跃粒子总数
   */
  public get activeParticles(): number {
    return this.particles.length;
  }

  /**
   * 计算脱壳率
   * 公式：脱壳率 = 脱壳数 / 总稻谷数
   * @returns 脱壳率 (0-1)，如果没有稻谷则返回0
   */
  public get hullingRate(): number {
    if (this.totalRice === 0) return 0;
    return this.totalHulled / this.totalRice;
  }

  /**
   * 计算碎米率
   * 公式：碎米率 = 碎米数 / 脱壳数
   * @returns 碎米率 (0-1)，如果没有脱壳则返回0
   */
  public get brokenRate(): number {
    if (this.totalHulled === 0) return 0;
    return this.totalBroken / this.totalHulled;
  }

  /**
   * 获取按类型统计的粒子数量
   * @returns 各类型粒子数量对象
   */
  public getParticleCountsByType(): Record<ParticleType, number> {
    const counts: Record<ParticleType, number> = {
      [ParticleType.RICE]: 0,
      [ParticleType.HUSK]: 0,
      [ParticleType.BROWN_RICE]: 0,
      [ParticleType.BROKEN_RICE]: 0
    };

    for (const particle of this.particles) {
      counts[particle.type]++;
    }

    return counts;
  }

  /**
   * 获取完整的统计信息
   * @returns 统计信息对象
   */
  public getStats(): ParticleStats {
    const counts = this.getParticleCountsByType();
    return {
      totalRice: this.totalRice,
      totalHulled: this.totalHulled,
      totalBroken: this.totalBroken,
      activeParticles: this.particles.length,
      riceCount: counts[ParticleType.RICE],
      huskCount: counts[ParticleType.HUSK],
      brownRiceCount: counts[ParticleType.BROWN_RICE],
      brokenRiceCount: counts[ParticleType.BROKEN_RICE]
    };
  }

  /**
   * 清空所有粒子和统计数据
   */
  public clear(): void {
    this.particles = [];
    this.nextParticleId = 0;
    this.totalRice = 0;
    this.totalHulled = 0;
    this.totalBroken = 0;
  }

  /**
   * 重置统计数据但保留粒子
   */
  public resetStats(): void {
    this.totalRice = 0;
    this.totalHulled = 0;
    this.totalBroken = 0;
  }

  /**
   * 设置砻盘参数
   * @param centerX 砻盘中心X坐标
   * @param centerY 砻盘中心Y坐标
   * @param hullerRadius 砻盘半径
   */
  public setHullerParams(centerX: number, centerY: number, hullerRadius: number): void {
    this.centerX = centerX;
    this.centerY = centerY;
    this.hullerRadius = hullerRadius;
  }

  /**
   * 根据类型获取粒子
   * @param type 粒子类型
   * @returns 指定类型的粒子数组
   */
  public getParticlesByType(type: ParticleType): Particle[] {
    return this.particles.filter(p => p.type === type);
  }
}

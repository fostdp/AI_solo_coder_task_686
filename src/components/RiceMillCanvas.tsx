import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle, ForwardedRef } from 'react';
import { RiceMillRenderer } from '@/canvas/RiceMillRenderer';
import { ParticleSystem } from '@/physics/ParticleSystem';
import { HullingModel, HullingModelConfig } from '@/physics/HullingModel';
import { useSimulationStore } from '@/store/useSimulationStore';
import { HULLER_CENTER_X, HULLER_CENTER_Y, HULLER_RADIUS } from '@/physics/constants';
import type { SimulationState } from '@shared/types';

export interface RiceMillCanvasHandle {
  getScreenshot(): string;
  getWearInfo(): { wearFactor: number; wearPercent: number; operationTime: number };
  getFrameworkSnapshot(): { gapHullingRate: number; gapBrokenRate: number };
  repairMillstone(): void;
}

const RiceMillCanvas = forwardRef(function RiceMillCanvas(_props: object, ref: ForwardedRef<RiceMillCanvasHandle>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<RiceMillRenderer | null>(null);
  const particleSystemRef = useRef<ParticleSystem | null>(null);
  const hullingModelRef = useRef<HullingModel | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastSpawnTimeRef = useRef<number>(0);
  const lastUpdateTimeRef = useRef<number>(0);

  useImperativeHandle(ref, () => ({
    getScreenshot: () => rendererRef.current?.getScreenshot() ?? '',
    getWearInfo: () => {
      const model = hullingModelRef.current;
      if (!model) return { wearFactor: 1, wearPercent: 0, operationTime: 0 };
      return {
        wearFactor: model.wearFactor,
        wearPercent: model.wearPercent,
        operationTime: model.totalOperationTime,
      };
    },
    getFrameworkSnapshot: () => {
      const model = hullingModelRef.current;
      if (!model) return { gapHullingRate: 0, gapBrokenRate: 0 };
      const snapshot = model.framework.getSnapshot(
        useSimulationStore.getState().gap,
        useSimulationStore.getState().rotationSpeed
      );
      return {
        gapHullingRate: snapshot.theoreticalHullingRate,
        gapBrokenRate: snapshot.theoreticalBrokenRate,
      };
    },
    repairMillstone: () => {
      hullingModelRef.current?.repairMillstone();
    },
  }));

  const {
    isRunning,
    gap,
    rotationSpeed,
    updateStats,
    updateWear,
    updateGapProfile,
    updateGapRates,
    hullingRate,
    brokenRate,
    totalRice,
    totalHulled,
    totalBroken,
    throughput,
  } = useSimulationStore();

  const initSystems = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;

    canvas.width = 800;
    canvas.height = 600;

    const renderer = new RiceMillRenderer(canvas, {
      centerX: HULLER_CENTER_X,
      centerY: HULLER_CENTER_Y,
      millstoneRadius: HULLER_RADIUS,
    });

    const particleSystem = new ParticleSystem(
      HULLER_CENTER_X,
      HULLER_CENTER_Y,
      HULLER_RADIUS
    );

    const hullingModel = new HullingModel();

    renderer.setParticleSystem(particleSystem);

    const simState: SimulationState = {
      isRunning: false,
      gap: gap,
      rotationSpeed: rotationSpeed,
      hullingRate: 0,
      brokenRate: 0,
      totalRice: 0,
      totalHulled: 0,
      totalBroken: 0,
      throughput: 0,
    };

    renderer.setSimulationState(simState);

    rendererRef.current = renderer;
    particleSystemRef.current = particleSystem;
    hullingModelRef.current = hullingModel;

    renderer.startAnimationLoop();
  }, [gap, rotationSpeed]);

  useEffect(() => {
    initSystems();

    return () => {
      if (rendererRef.current) {
        rendererRef.current.stopAnimationLoop();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initSystems]);

  useEffect(() => {
    if (rendererRef.current) {
      const simState: SimulationState = {
        isRunning,
        gap,
        rotationSpeed,
        hullingRate,
        brokenRate,
        totalRice,
        totalHulled,
        totalBroken,
        throughput,
      };
      rendererRef.current.setSimulationState(simState);
    }
  }, [isRunning, gap, rotationSpeed, hullingRate, brokenRate, totalRice, totalHulled, totalBroken, throughput]);

  useEffect(() => {
    const model = hullingModelRef.current;
    if (!model) return;
    const profile = model.framework.computeGapProfile(rotationSpeed);
    updateGapProfile(profile);

    const snapshot = model.framework.getSnapshot(gap, rotationSpeed);
    updateGapRates(snapshot.theoreticalHullingRate, snapshot.theoreticalBrokenRate);
  }, [gap, rotationSpeed, updateGapProfile, updateGapRates]);

  useEffect(() => {
    if (!isRunning) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const animate = (currentTime: number) => {
      const deltaTime = Math.min((currentTime - lastUpdateTimeRef.current) / 1000, 0.1);
      lastUpdateTimeRef.current = currentTime;

      if (particleSystemRef.current && hullingModelRef.current) {
        const config: HullingModelConfig = {
          gap,
          rotationSpeed,
        };

        hullingModelRef.current.updateWear(deltaTime);

        if (currentTime - lastSpawnTimeRef.current > 500) {
          particleSystemRef.current.spawnRice(
            HULLER_CENTER_X,
            HULLER_CENTER_Y - HULLER_RADIUS - 100,
            3
          );
          lastSpawnTimeRef.current = currentTime;
        }

        const prevHulled = particleSystemRef.current.totalHulled;
        const prevBroken = particleSystemRef.current.totalBroken;
        const prevTotal = particleSystemRef.current.totalRice;

        particleSystemRef.current.update(deltaTime, config, hullingModelRef.current);
        particleSystemRef.current.removeDeadParticles();

        const newHulled = particleSystemRef.current.totalHulled - prevHulled;
        const newBroken = particleSystemRef.current.totalBroken - prevBroken;
        const newTotal = particleSystemRef.current.totalRice - prevTotal;

        if (newHulled > 0 || newBroken > 0 || newTotal > 0) {
          updateStats(newHulled, newBroken, newTotal);
        }

        updateWear(hullingModelRef.current.wearPercent, hullingModelRef.current.totalOperationTime);

        if (Math.floor(currentTime / 3000) !== Math.floor((currentTime - deltaTime * 1000) / 3000)) {
          const profile = hullingModelRef.current.framework.computeGapProfile(rotationSpeed);
          updateGapProfile(profile);
        }
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    lastUpdateTimeRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, gap, rotationSpeed, updateStats, updateWear, updateGapProfile]);

  return (
    <div className="relative bg-amber-100 rounded-xl overflow-hidden border-4 border-amber-900 shadow-2xl">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ minHeight: '600px' }}
      />
      {!isRunning && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="text-center">
            <div className="text-4xl mb-2">🌾</div>
            <p className="text-amber-900 font-bold text-xl" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              点击启动按钮开始模拟
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default RiceMillCanvas;

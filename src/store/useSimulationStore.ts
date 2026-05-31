import { create } from 'zustand';
import type { GapEfficiencyPoint } from '@/physics/AncientMillingFramework';

interface SimulationState {
  isRunning: boolean;
  gap: number;
  rotationSpeed: number;
  hullingRate: number;
  brokenRate: number;
  totalRice: number;
  totalHulled: number;
  totalBroken: number;
  throughput: number;
  wearPercent: number;
  operationTime: number;
  gapProfile: GapEfficiencyPoint[];
  gapHullingRate: number;
  gapBrokenRate: number;

  start: () => void;
  stop: () => void;
  setGap: (value: number) => void;
  setRotationSpeed: (value: number) => void;
  updateStats: (hulled: number, broken: number, total: number) => void;
  updateWear: (wearPercent: number, operationTime: number) => void;
  updateGapProfile: (profile: GapEfficiencyPoint[]) => void;
  updateGapRates: (gapHullingRate: number, gapBrokenRate: number) => void;
  repairMillstone: () => void;
  reset: () => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isRunning: false,
  gap: 0.8,
  rotationSpeed: 450,
  hullingRate: 0,
  brokenRate: 0,
  totalRice: 0,
  totalHulled: 0,
  totalBroken: 0,
  throughput: 0,
  wearPercent: 0,
  operationTime: 0,
  gapProfile: [],
  gapHullingRate: 0,
  gapBrokenRate: 0,

  start: () => set({ isRunning: true }),

  stop: () => set({ isRunning: false }),

  setGap: (value: number) => set({ gap: Math.max(0.2, Math.min(2.0, value)) }),

  setRotationSpeed: (value: number) => set({ rotationSpeed: Math.max(100, Math.min(800, value)) }),

  updateStats: (hulled: number, broken: number, total: number) => {
    const state = get();
    const newTotalRice = state.totalRice + total;
    const newTotalHulled = state.totalHulled + hulled;
    const newTotalBroken = state.totalBroken + broken;

    const newHullingRate = newTotalRice > 0 ? newTotalHulled / newTotalRice : 0;
    const newBrokenRate = newTotalHulled > 0 ? newTotalBroken / newTotalHulled : 0;

    set({
      totalRice: newTotalRice,
      totalHulled: newTotalHulled,
      totalBroken: newTotalBroken,
      hullingRate: newHullingRate,
      brokenRate: newBrokenRate,
      throughput: newHullingRate * state.rotationSpeed * 0.1,
    });
  },

  updateWear: (wearPercent: number, operationTime: number) => {
    set({ wearPercent, operationTime });
  },

  updateGapProfile: (profile: GapEfficiencyPoint[]) => {
    const state = get();
    const currentGapPoint = profile.find(p => Math.abs(p.gap - state.gap) < 0.05);
    set({
      gapProfile: profile,
      gapHullingRate: currentGapPoint?.theoreticalHullingRate ?? 0,
      gapBrokenRate: currentGapPoint?.theoreticalBrokenRate ?? 0,
    });
  },

  updateGapRates: (gapHullingRate: number, gapBrokenRate: number) => {
    set({ gapHullingRate, gapBrokenRate });
  },

  repairMillstone: () => set({ wearPercent: 0 }),

  reset: () => set({
    isRunning: false,
    gap: 0.8,
    rotationSpeed: 450,
    hullingRate: 0,
    brokenRate: 0,
    totalRice: 0,
    totalHulled: 0,
    totalBroken: 0,
    throughput: 0,
    wearPercent: 0,
    operationTime: 0,
    gapProfile: [],
    gapHullingRate: 0,
    gapBrokenRate: 0,
  }),
}));

export const selectHullingRatePercent = (state: SimulationState) => 
  Math.round(state.hullingRate * 100);

export const selectBrokenRatePercent = (state: SimulationState) => 
  Math.round(state.brokenRate * 100);

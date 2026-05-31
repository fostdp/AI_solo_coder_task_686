export interface DBProcessParameter {
  id: number;
  gap: number;
  rotation_speed: number;
  hulling_rate: number;
  broken_rate: number;
  throughput: number;
  name: string | null;
  created_at: string;
  gap_hulling_rate: number;
  gap_broken_rate: number;
}

export interface DBRiceSnapshot {
  id: number;
  image_data: string;
  parameter_id: number | null;
  hulling_rate: number;
  broken_rate: number;
  note: string | null;
  created_at: string;
  total_rice: number;
  total_hulled: number;
  total_broken: number;
  throughput: number;
  wear_percent: number;
  operation_time: number;
}

export interface DBGrainProcessingMethod {
  id: number;
  name: string;
  dynasty: string | null;
  description: string | null;
  origin: string | null;
  typical_gap: number | null;
  typical_rotation_speed: number | null;
  typical_hulling_rate: number | null;
  typical_broken_rate: number | null;
  material: string | null;
  efficiency_score: number | null;
  created_at: string;
}

export interface DBEfficiencyAnalysis {
  id: number;
  parameter_id: number | null;
  gap: number;
  rotation_speed: number;
  hulling_rate: number;
  broken_rate: number;
  throughput: number;
  efficiency_score: number;
  wear_percent: number | null;
  analyzed_at: string;
}

export type { ProcessParameter, RiceSnapshot } from '../../shared/types';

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

import type { ProcessParameter, RiceSnapshot, GrainProcessingMethod, EfficiencyAnalysis } from '@shared/types';

const BASE_URL = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  }
  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || '请求失败');
  }
  return result.data;
}

function convertDBParameterToFrontend(dbParam: any): ProcessParameter {
  return {
    id: String(dbParam.id),
    gap: dbParam.gap,
    rotationSpeed: dbParam.rotation_speed ?? dbParam.rotationSpeed,
    hullingRate: dbParam.hulling_rate ?? dbParam.hullingRate,
    brokenRate: dbParam.broken_rate ?? dbParam.brokenRate,
    throughput: dbParam.throughput,
    name: dbParam.name ?? undefined,
    createdAt: new Date(dbParam.created_at ?? dbParam.createdAt),
    gapHullingRate: dbParam.gap_hulling_rate ?? dbParam.gapHullingRate ?? 0,
    gapBrokenRate: dbParam.gap_broken_rate ?? dbParam.gapBrokenRate ?? 0,
  };
}

function convertFrontendParameterToDB(param: Omit<ProcessParameter, 'id' | 'createdAt'>): any {
  return {
    gap: param.gap,
    rotation_speed: param.rotationSpeed,
    hulling_rate: param.hullingRate,
    broken_rate: param.brokenRate,
    throughput: param.throughput,
    name: param.name ?? null,
    gap_hulling_rate: param.gapHullingRate ?? 0,
    gap_broken_rate: param.gapBrokenRate ?? 0,
  };
}

function convertDBSnapshotToFrontend(dbSnapshot: any): RiceSnapshot {
  return {
    id: String(dbSnapshot.id),
    imageData: dbSnapshot.image_data ?? dbSnapshot.imageData,
    parameterId: dbSnapshot.parameter_id !== null && dbSnapshot.parameter_id !== undefined 
      ? String(dbSnapshot.parameter_id) 
      : dbSnapshot.parameterId,
    hullingRate: dbSnapshot.hulling_rate ?? dbSnapshot.hullingRate,
    brokenRate: dbSnapshot.broken_rate ?? dbSnapshot.brokenRate,
    note: dbSnapshot.note ?? undefined,
    createdAt: new Date(dbSnapshot.created_at ?? dbSnapshot.createdAt),
    totalRice: dbSnapshot.total_rice ?? dbSnapshot.totalRice ?? 0,
    totalHulled: dbSnapshot.total_hulled ?? dbSnapshot.totalHulled ?? 0,
    totalBroken: dbSnapshot.total_broken ?? dbSnapshot.totalBroken ?? 0,
    throughput: dbSnapshot.throughput ?? 0,
    wearPercent: dbSnapshot.wear_percent ?? dbSnapshot.wearPercent ?? 0,
    operationTime: dbSnapshot.operation_time ?? dbSnapshot.operationTime ?? 0,
  };
}

function convertFrontendSnapshotToDB(snapshot: Omit<RiceSnapshot, 'id' | 'createdAt'>): any {
  return {
    image_data: snapshot.imageData,
    parameter_id: snapshot.parameterId ? Number(snapshot.parameterId) : null,
    hulling_rate: snapshot.hullingRate,
    broken_rate: snapshot.brokenRate,
    note: snapshot.note ?? null,
    total_rice: snapshot.totalRice ?? 0,
    total_hulled: snapshot.totalHulled ?? 0,
    total_broken: snapshot.totalBroken ?? 0,
    throughput: snapshot.throughput ?? 0,
    wear_percent: snapshot.wearPercent ?? 0,
    operation_time: snapshot.operationTime ?? 0,
  };
}

export async function getParameters(): Promise<ProcessParameter[]> {
  const response = await fetch(`${BASE_URL}/parameters`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBParameterToFrontend);
}

export async function getParameterById(id: number): Promise<ProcessParameter> {
  const response = await fetch(`${BASE_URL}/parameters/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any>(response);
  return convertDBParameterToFrontend(data);
}

export async function createParameter(
  param: Omit<ProcessParameter, 'id' | 'createdAt'>
): Promise<ProcessParameter> {
  const response = await fetch(`${BASE_URL}/parameters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(convertFrontendParameterToDB(param)),
  });
  const data = await handleResponse<any>(response);
  return convertDBParameterToFrontend(data);
}

export async function deleteParameter(id: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/parameters/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: '删除失败' }));
    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  }
}

export async function getSnapshots(): Promise<RiceSnapshot[]> {
  const response = await fetch(`${BASE_URL}/snapshots`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBSnapshotToFrontend);
}

export async function getSnapshotById(id: number): Promise<RiceSnapshot> {
  const response = await fetch(`${BASE_URL}/snapshots/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any>(response);
  return convertDBSnapshotToFrontend(data);
}

export async function createSnapshot(
  snapshot: Omit<RiceSnapshot, 'id' | 'createdAt'>
): Promise<RiceSnapshot> {
  const response = await fetch(`${BASE_URL}/snapshots`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(convertFrontendSnapshotToDB(snapshot)),
  });
  const data = await handleResponse<any>(response);
  return convertDBSnapshotToFrontend(data);
}

export async function deleteSnapshot(id: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/snapshots/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: '删除失败' }));
    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  }
}

function convertDBGrainMethodToFrontend(dbMethod: any): GrainProcessingMethod {
  return {
    id: String(dbMethod.id),
    name: dbMethod.name,
    dynasty: dbMethod.dynasty ?? undefined,
    description: dbMethod.description ?? undefined,
    origin: dbMethod.origin ?? undefined,
    typicalGap: dbMethod.typical_gap ?? dbMethod.typicalGap,
    typicalRotationSpeed: dbMethod.typical_rotation_speed ?? dbMethod.typicalRotationSpeed,
    typicalHullingRate: dbMethod.typical_hulling_rate ?? dbMethod.typicalHullingRate,
    typicalBrokenRate: dbMethod.typical_broken_rate ?? dbMethod.typicalBrokenRate,
    material: dbMethod.material ?? undefined,
    efficiencyScore: dbMethod.efficiency_score ?? dbMethod.efficiencyScore,
    createdAt: new Date(dbMethod.created_at ?? dbMethod.createdAt),
  };
}

function convertDBEfficiencyToFrontend(dbAnalysis: any): EfficiencyAnalysis {
  return {
    id: String(dbAnalysis.id),
    parameterId: dbAnalysis.parameter_id !== null && dbAnalysis.parameter_id !== undefined
      ? String(dbAnalysis.parameter_id)
      : dbAnalysis.parameterId,
    gap: dbAnalysis.gap,
    rotationSpeed: dbAnalysis.rotation_speed ?? dbAnalysis.rotationSpeed,
    hullingRate: dbAnalysis.hulling_rate ?? dbAnalysis.hullingRate,
    brokenRate: dbAnalysis.broken_rate ?? dbAnalysis.brokenRate,
    throughput: dbAnalysis.throughput,
    efficiencyScore: dbAnalysis.efficiency_score ?? dbAnalysis.efficiencyScore,
    wearPercent: dbAnalysis.wear_percent ?? dbAnalysis.wearPercent,
    analyzedAt: new Date(dbAnalysis.analyzed_at ?? dbAnalysis.analyzedAt),
  };
}

export async function getGrainMethods(dynasty?: string): Promise<GrainProcessingMethod[]> {
  const url = dynasty 
    ? `${BASE_URL}/grain-methods?dynasty=${encodeURIComponent(dynasty)}`
    : `${BASE_URL}/grain-methods`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBGrainMethodToFrontend);
}

export async function getGrainMethodById(id: number): Promise<GrainProcessingMethod> {
  const response = await fetch(`${BASE_URL}/grain-methods/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any>(response);
  return convertDBGrainMethodToFrontend(data);
}

export async function compareGrainMethods(ids: number[]): Promise<GrainProcessingMethod[]> {
  const response = await fetch(`${BASE_URL}/grain-methods/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBGrainMethodToFrontend);
}

export async function getEfficiencyAnalyses(gap?: number, rotationSpeed?: number): Promise<EfficiencyAnalysis[]> {
  let url = `${BASE_URL}/efficiency`;
  const params: string[] = [];
  if (gap !== undefined) params.push(`gap=${gap}`);
  if (rotationSpeed !== undefined) params.push(`rotationSpeed=${rotationSpeed}`);
  if (params.length > 0) url += `?${params.join('&')}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBEfficiencyToFrontend);
}

export async function getEfficiencyAnalysisById(id: number): Promise<EfficiencyAnalysis> {
  const response = await fetch(`${BASE_URL}/efficiency/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any>(response);
  return convertDBEfficiencyToFrontend(data);
}

export async function getBestEfficiencyParams(): Promise<EfficiencyAnalysis | null> {
  const response = await fetch(`${BASE_URL}/efficiency/best`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any>(response);
  return data ? convertDBEfficiencyToFrontend(data) : null;
}

export async function getEfficiencyTrend(): Promise<EfficiencyAnalysis[]> {
  const response = await fetch(`${BASE_URL}/efficiency/trend`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handleResponse<any[]>(response);
  return data.map(convertDBEfficiencyToFrontend);
}

export async function createEfficiencyAnalysis(
  analysis: Omit<EfficiencyAnalysis, 'id' | 'analyzedAt'>
): Promise<EfficiencyAnalysis> {
  const response = await fetch(`${BASE_URL}/efficiency`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      parameter_id: analysis.parameterId ? Number(analysis.parameterId) : null,
      gap: analysis.gap,
      rotation_speed: analysis.rotationSpeed,
      hulling_rate: analysis.hullingRate,
      broken_rate: analysis.brokenRate,
      throughput: analysis.throughput,
      efficiency_score: analysis.efficiencyScore,
      wear_percent: analysis.wearPercent,
    }),
  });
  const data = await handleResponse<any>(response);
  return convertDBEfficiencyToFrontend(data);
}

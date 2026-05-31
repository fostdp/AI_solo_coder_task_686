import { getDb, saveDb } from './init';
import type { ProcessParameter, RiceSnapshot, GrainProcessingMethod, EfficiencyAnalysis } from './schema';
import type { DBProcessParameter, DBRiceSnapshot, DBGrainProcessingMethod, DBEfficiencyAnalysis } from './schema';

function mapToProcessParameter(dbRow: DBProcessParameter): ProcessParameter {
  return {
    id: dbRow.id.toString(),
    gap: dbRow.gap,
    rotationSpeed: dbRow.rotation_speed,
    hullingRate: dbRow.hulling_rate,
    brokenRate: dbRow.broken_rate,
    throughput: dbRow.throughput,
    name: dbRow.name ?? undefined,
    createdAt: new Date(dbRow.created_at),
    gapHullingRate: dbRow.gap_hulling_rate ?? 0,
    gapBrokenRate: dbRow.gap_broken_rate ?? 0,
  };
}

function mapToRiceSnapshot(dbRow: DBRiceSnapshot): RiceSnapshot {
  return {
    id: dbRow.id.toString(),
    imageData: dbRow.image_data,
    parameterId: dbRow.parameter_id?.toString() ?? '',
    hullingRate: dbRow.hulling_rate,
    brokenRate: dbRow.broken_rate,
    note: dbRow.note ?? undefined,
    createdAt: new Date(dbRow.created_at),
    totalRice: dbRow.total_rice ?? 0,
    totalHulled: dbRow.total_hulled ?? 0,
    totalBroken: dbRow.total_broken ?? 0,
    throughput: dbRow.throughput ?? 0,
    wearPercent: dbRow.wear_percent ?? 0,
    operationTime: dbRow.operation_time ?? 0,
  };
}

function mapToGrainProcessingMethod(dbRow: DBGrainProcessingMethod): GrainProcessingMethod {
  return {
    id: dbRow.id.toString(),
    name: dbRow.name,
    dynasty: dbRow.dynasty ?? undefined,
    description: dbRow.description ?? undefined,
    origin: dbRow.origin ?? undefined,
    typicalGap: dbRow.typical_gap ?? undefined,
    typicalRotationSpeed: dbRow.typical_rotation_speed ?? undefined,
    typicalHullingRate: dbRow.typical_hulling_rate ?? undefined,
    typicalBrokenRate: dbRow.typical_broken_rate ?? undefined,
    material: dbRow.material ?? undefined,
    efficiencyScore: dbRow.efficiency_score ?? undefined,
    createdAt: new Date(dbRow.created_at),
  };
}

function mapToEfficiencyAnalysis(dbRow: DBEfficiencyAnalysis): EfficiencyAnalysis {
  return {
    id: dbRow.id.toString(),
    parameterId: dbRow.parameter_id?.toString() ?? undefined,
    gap: dbRow.gap,
    rotationSpeed: dbRow.rotation_speed,
    hullingRate: dbRow.hulling_rate,
    brokenRate: dbRow.broken_rate,
    throughput: dbRow.throughput,
    efficiencyScore: dbRow.efficiency_score,
    wearPercent: dbRow.wear_percent ?? undefined,
    analyzedAt: new Date(dbRow.analyzed_at),
  };
}

function getLastInsertId(db: any): number {
  const result = db.exec('SELECT last_insert_rowid() as id');
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0] as number;
  }
  return 0;
}

export function getAllParameters(): Promise<ProcessParameter[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM process_parameters ORDER BY created_at DESC');
    const rows: DBProcessParameter[] = [];

    if (results.length > 0) {
      const { columns, values } = results[0];
      for (const rowValues of values) {
        const row: Partial<DBProcessParameter> = {};
        columns.forEach((col, idx) => {
          (row as Record<string, unknown>)[col] = rowValues[idx];
        });
        rows.push(row as DBProcessParameter);
      }
    }

    resolve(rows.map(mapToProcessParameter));
  });
}

export function getParameterById(id: number): Promise<ProcessParameter | null> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM process_parameters WHERE id = ?');
    stmt.bind([id]);

    let result: ProcessParameter | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBProcessParameter;
      result = mapToProcessParameter(row);
    }
    stmt.free();

    resolve(result);
  });
}

export function createParameter(
  param: Omit<ProcessParameter, 'id' | 'createdAt'>
): Promise<ProcessParameter> {
  return new Promise((resolve, reject) => {
    try {
      const db = getDb();
      const stmt = db.prepare(
        'INSERT INTO process_parameters (gap, rotation_speed, hulling_rate, broken_rate, throughput, name, gap_hulling_rate, gap_broken_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      );
      stmt.bind([
        param.gap,
        param.rotationSpeed,
        param.hullingRate,
        param.brokenRate,
        param.throughput,
        param.name ?? null,
        param.gapHullingRate ?? 0,
        param.gapBrokenRate ?? 0
      ]);
      stmt.step();
      stmt.free();

      const newId = getLastInsertId(db);
      saveDb();

      getParameterById(newId).then((newParam) => {
        if (newParam) {
          resolve(newParam);
        } else {
          reject(new Error('Failed to retrieve created parameter'));
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

export function deleteParameter(id: number): Promise<boolean> {
  return new Promise(async (resolve) => {
    const db = getDb();
    
    const exists = await getParameterById(id);
    if (!exists) {
      resolve(false);
      return;
    }

    const stmt = db.prepare('DELETE FROM process_parameters WHERE id = ?');
    stmt.bind([id]);
    stmt.step();
    stmt.free();

    saveDb();

    const stillExists = await getParameterById(id);
    resolve(!stillExists);
  });
}

export function getAllSnapshots(): Promise<RiceSnapshot[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM rice_snapshots ORDER BY created_at DESC');
    const rows: DBRiceSnapshot[] = [];

    if (results.length > 0) {
      const { columns, values } = results[0];
      for (const rowValues of values) {
        const row: Partial<DBRiceSnapshot> = {};
        columns.forEach((col, idx) => {
          (row as Record<string, unknown>)[col] = rowValues[idx];
        });
        rows.push(row as DBRiceSnapshot);
      }
    }

    resolve(rows.map(mapToRiceSnapshot));
  });
}

export function getSnapshotById(id: number): Promise<RiceSnapshot | null> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM rice_snapshots WHERE id = ?');
    stmt.bind([id]);

    let result: RiceSnapshot | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBRiceSnapshot;
      result = mapToRiceSnapshot(row);
    }
    stmt.free();

    resolve(result);
  });
}

export function createSnapshot(
  snapshot: Omit<RiceSnapshot, 'id' | 'createdAt'>
): Promise<RiceSnapshot> {
  return new Promise((resolve, reject) => {
    try {
      const db = getDb();
      const stmt = db.prepare(
        'INSERT INTO rice_snapshots (image_data, parameter_id, hulling_rate, broken_rate, note, total_rice, total_hulled, total_broken, throughput, wear_percent, operation_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      );

      const paramId = snapshot.parameterId ? parseInt(snapshot.parameterId, 10) : null;

      stmt.bind([
        snapshot.imageData,
        paramId,
        snapshot.hullingRate,
        snapshot.brokenRate,
        snapshot.note ?? null,
        snapshot.totalRice ?? 0,
        snapshot.totalHulled ?? 0,
        snapshot.totalBroken ?? 0,
        snapshot.throughput ?? 0,
        snapshot.wearPercent ?? 0,
        snapshot.operationTime ?? 0,
      ]);
      stmt.step();
      stmt.free();

      const newId = getLastInsertId(db);
      saveDb();

      getSnapshotById(newId).then((newSnapshot) => {
        if (newSnapshot) {
          resolve(newSnapshot);
        } else {
          reject(new Error('Failed to retrieve created snapshot'));
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

export function deleteSnapshot(id: number): Promise<boolean> {
  return new Promise(async (resolve) => {
    const db = getDb();
    
    const exists = await getSnapshotById(id);
    if (!exists) {
      resolve(false);
      return;
    }

    const stmt = db.prepare('DELETE FROM rice_snapshots WHERE id = ?');
    stmt.bind([id]);
    stmt.step();
    stmt.free();

    saveDb();

    const stillExists = await getSnapshotById(id);
    resolve(!stillExists);
  });
}

export function getAllGrainMethods(): Promise<GrainProcessingMethod[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM grain_processing_methods ORDER BY efficiency_score DESC');
    const rows: DBGrainProcessingMethod[] = [];

    if (results.length > 0) {
      const { columns, values } = results[0];
      for (const rowValues of values) {
        const row: Partial<DBGrainProcessingMethod> = {};
        columns.forEach((col, idx) => {
          (row as Record<string, unknown>)[col] = rowValues[idx];
        });
        rows.push(row as DBGrainProcessingMethod);
      }
    }

    resolve(rows.map(mapToGrainProcessingMethod));
  });
}

export function getGrainMethodById(id: number): Promise<GrainProcessingMethod | null> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM grain_processing_methods WHERE id = ?');
    stmt.bind([id]);

    let result: GrainProcessingMethod | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBGrainProcessingMethod;
      result = mapToGrainProcessingMethod(row);
    }
    stmt.free();

    resolve(result);
  });
}

export function getGrainMethodsByDynasty(dynasty: string): Promise<GrainProcessingMethod[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM grain_processing_methods WHERE dynasty = ? ORDER BY efficiency_score DESC');
    stmt.bind([dynasty]);

    const rows: DBGrainProcessingMethod[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBGrainProcessingMethod;
      rows.push(row);
    }
    stmt.free();

    resolve(rows.map(mapToGrainProcessingMethod));
  });
}

export function getAllEfficiencyAnalysis(): Promise<EfficiencyAnalysis[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM efficiency_analysis ORDER BY efficiency_score DESC');
    const rows: DBEfficiencyAnalysis[] = [];

    if (results.length > 0) {
      const { columns, values } = results[0];
      for (const rowValues of values) {
        const row: Partial<DBEfficiencyAnalysis> = {};
        columns.forEach((col, idx) => {
          (row as Record<string, unknown>)[col] = rowValues[idx];
        });
        rows.push(row as DBEfficiencyAnalysis);
      }
    }

    resolve(rows.map(mapToEfficiencyAnalysis));
  });
}

export function getEfficiencyAnalysisByGap(gap: number): Promise<EfficiencyAnalysis[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM efficiency_analysis WHERE ABS(gap - ?) < 0.1 ORDER BY gap ASC');
    stmt.bind([gap]);

    const rows: DBEfficiencyAnalysis[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBEfficiencyAnalysis;
      rows.push(row);
    }
    stmt.free();

    resolve(rows.map(mapToEfficiencyAnalysis));
  });
}

export function getEfficiencyAnalysisByRotation(rotationSpeed: number): Promise<EfficiencyAnalysis[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM efficiency_analysis WHERE ABS(rotation_speed - ?) < 50 ORDER BY rotation_speed ASC');
    stmt.bind([rotationSpeed]);

    const rows: DBEfficiencyAnalysis[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBEfficiencyAnalysis;
      rows.push(row);
    }
    stmt.free();

    resolve(rows.map(mapToEfficiencyAnalysis));
  });
}

export function createEfficiencyAnalysis(
  analysis: Omit<EfficiencyAnalysis, 'id' | 'analyzedAt'>
): Promise<EfficiencyAnalysis> {
  return new Promise((resolve, reject) => {
    try {
      const db = getDb();
      const stmt = db.prepare(
        'INSERT INTO efficiency_analysis (parameter_id, gap, rotation_speed, hulling_rate, broken_rate, throughput, efficiency_score, wear_percent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      );

      const paramId = analysis.parameterId ? parseInt(analysis.parameterId, 10) : null;

      stmt.bind([
        paramId,
        analysis.gap,
        analysis.rotationSpeed,
        analysis.hullingRate,
        analysis.brokenRate,
        analysis.throughput,
        analysis.efficiencyScore,
        analysis.wearPercent ?? null
      ]);
      stmt.step();
      stmt.free();

      const newId = getLastInsertId(db);
      saveDb();

      const getById = async (id: number) => {
        const result = await getEfficiencyAnalysisById(id);
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Failed to retrieve created efficiency analysis'));
        }
      };
      getById(newId);
    } catch (error) {
      reject(error);
    }
  });
}

export function getEfficiencyAnalysisById(id: number): Promise<EfficiencyAnalysis | null> {
  return new Promise((resolve) => {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM efficiency_analysis WHERE id = ?');
    stmt.bind([id]);

    let result: EfficiencyAnalysis | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject() as unknown as DBEfficiencyAnalysis;
      result = mapToEfficiencyAnalysis(row);
    }
    stmt.free();

    resolve(result);
  });
}

export function getBestEfficiencyParams(): Promise<EfficiencyAnalysis | null> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM efficiency_analysis ORDER BY efficiency_score DESC LIMIT 1');
    
    if (results.length > 0 && results[0].values.length > 0) {
      const { columns, values } = results[0];
      const row: Partial<DBEfficiencyAnalysis> = {};
      columns.forEach((col, idx) => {
        (row as Record<string, unknown>)[col] = values[0][idx];
      });
      resolve(mapToEfficiencyAnalysis(row as DBEfficiencyAnalysis));
    } else {
      resolve(null);
    }
  });
}

export function getEfficiencyTrend(): Promise<EfficiencyAnalysis[]> {
  return new Promise((resolve) => {
    const db = getDb();
    const results = db.exec('SELECT * FROM efficiency_analysis ORDER BY gap ASC');
    const rows: DBEfficiencyAnalysis[] = [];

    if (results.length > 0) {
      const { columns, values } = results[0];
      for (const rowValues of values) {
        const row: Partial<DBEfficiencyAnalysis> = {};
        columns.forEach((col, idx) => {
          (row as Record<string, unknown>)[col] = rowValues[idx];
        });
        rows.push(row as DBEfficiencyAnalysis);
      }
    }

    resolve(rows.map(mapToEfficiencyAnalysis));
  });
}

export function compareGrainMethods(methodIds: number[]): Promise<GrainProcessingMethod[]> {
  return new Promise(async (resolve) => {
    const methods: GrainProcessingMethod[] = [];
    for (const id of methodIds) {
      const method = await getGrainMethodById(id);
      if (method) {
        methods.push(method);
      }
    }
    resolve(methods);
  });
}

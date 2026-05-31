import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let SQL: SqlJsStatic | null = null;
let db: Database | null = null;

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'rice_mill.db');

const DDL_SQL = `
CREATE TABLE IF NOT EXISTS process_parameters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gap REAL NOT NULL,
    rotation_speed REAL NOT NULL,
    hulling_rate REAL NOT NULL,
    broken_rate REAL NOT NULL,
    throughput REAL NOT NULL,
    name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    gap_hulling_rate REAL DEFAULT 0,
    gap_broken_rate REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rice_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_data TEXT NOT NULL,
    parameter_id INTEGER,
    hulling_rate REAL NOT NULL,
    broken_rate REAL NOT NULL,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_rice INTEGER DEFAULT 0,
    total_hulled INTEGER DEFAULT 0,
    total_broken INTEGER DEFAULT 0,
    throughput REAL DEFAULT 0,
    wear_percent REAL DEFAULT 0,
    operation_time REAL DEFAULT 0,
    FOREIGN KEY (parameter_id) REFERENCES process_parameters(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS grain_processing_methods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dynasty TEXT,
    description TEXT,
    origin TEXT,
    typical_gap REAL,
    typical_rotation_speed REAL,
    typical_hulling_rate REAL,
    typical_broken_rate REAL,
    material TEXT,
    efficiency_score REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS efficiency_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parameter_id INTEGER,
    gap REAL NOT NULL,
    rotation_speed REAL NOT NULL,
    hulling_rate REAL NOT NULL,
    broken_rate REAL NOT NULL,
    throughput REAL NOT NULL,
    efficiency_score REAL NOT NULL,
    wear_percent REAL DEFAULT 0,
    analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parameter_id) REFERENCES process_parameters(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_parameters_created_at ON process_parameters(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_snapshots_created_at ON rice_snapshots(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_snapshots_parameter_id ON rice_snapshots(parameter_id);
CREATE INDEX IF NOT EXISTS idx_efficiency_gap ON efficiency_analysis(gap);
CREATE INDEX IF NOT EXISTS idx_efficiency_rotation ON efficiency_analysis(rotation_speed);
CREATE INDEX IF NOT EXISTS idx_methods_dynasty ON grain_processing_methods(dynasty);
`;

const INIT_DATA_SQL = `
INSERT INTO process_parameters (gap, rotation_speed, hulling_rate, broken_rate, throughput, name, gap_hulling_rate, gap_broken_rate) VALUES
(0.5, 300, 75.0, 1.5, 80.0, '糙米模式', 78.0, 2.0),
(0.8, 450, 92.0, 3.0, 120.0, '精米模式', 88.0, 3.5),
(1.0, 600, 96.0, 5.5, 180.0, '快速脱壳', 72.0, 1.8);

INSERT INTO grain_processing_methods (name, dynasty, description, origin, typical_gap, typical_rotation_speed, typical_hulling_rate, typical_broken_rate, material, efficiency_score) VALUES
('石磨砻谷', '汉代', '利用上下两扇石磨盘的相对运动进行稻谷脱壳，是中国最古老的粮食加工方法之一', '中原地区', 1.2, 60, 65.0, 3.0, '砂岩', 60.0),
('水碓砻谷', '晋代', '利用水力驱动碓头进行粮食加工，节省人力，效率较高', '江南地区', 0.9, 120, 75.0, 4.5, '硬木/石', 72.0),
('脚踏砻', '唐代', '用脚踏方式驱动砻盘，适合家庭使用，操作简便', '全国普及', 0.8, 80, 70.0, 3.5, '竹篾/土', 68.0),
('牛拉砻', '宋代', '以牛为动力，连续作业能力强，加工量大', '北方平原', 1.0, 40, 68.0, 2.5, '砂岩', 65.0),
('滚筒砻谷', '清代', '利用木质滚筒的摩擦进行脱壳，碎米率较低', '江浙地区', 0.6, 150, 78.0, 2.0, '硬木', 78.0),
('现代胶辊', '现代', '橡胶滚筒砻谷机，效率最高，脱壳率高但碎米率控制重要', '工业生产', 0.5, 600, 95.0, 4.0, '橡胶', 92.0);

INSERT INTO efficiency_analysis (gap, rotation_speed, hulling_rate, broken_rate, throughput, efficiency_score) VALUES
(0.4, 500, 96.0, 6.5, 150.0, 88.0),
(0.5, 450, 92.0, 4.5, 140.0, 90.0),
(0.6, 400, 88.0, 3.0, 130.0, 91.0),
(0.7, 350, 82.0, 2.0, 110.0, 89.0),
(0.8, 400, 75.0, 1.5, 120.0, 85.0),
(0.9, 450, 68.0, 1.0, 135.0, 78.0),
(1.0, 500, 60.0, 0.8, 150.0, 70.0);
`;

const CHECK_DATA_SQL = `SELECT COUNT(*) as count FROM process_parameters;`;

async function initSql(): Promise<SqlJsStatic> {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file: string) => path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', file)
    });
  }
  return SQL;
}

function ensureDbDir(): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function loadExistingDb(sql: SqlJsStatic): Database | null {
  if (fs.existsSync(DB_PATH)) {
    try {
      const data = fs.readFileSync(DB_PATH);
      return new sql.Database(data);
    } catch (err) {
      console.error('Failed to load existing database, creating new one:', err);
    }
  }
  return null;
}

function isDatabaseEmpty(database: Database): boolean {
  const result = database.exec(CHECK_DATA_SQL);
  if (result.length > 0 && result[0].values.length > 0) {
    const count = result[0].values[0][0] as number;
    return count === 0;
  }
  return true;
}

export async function initDb(): Promise<void> {
  if (db) return;

  const sql = await initSql();
  ensureDbDir();

  db = loadExistingDb(sql) || new sql.Database();

  db.run(DDL_SQL);

  if (isDatabaseEmpty(db)) {
    db.run(INIT_DATA_SQL);
    saveDb();
  }
}

export function getDb(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return db;
}

export function saveDb(): void {
  if (!db) return;

  ensureDbDir();
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function closeDb(): void {
  if (db) {
    saveDb();
    db.close();
    db = null;
  }
}

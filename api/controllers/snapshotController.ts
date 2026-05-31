import type { Request, Response } from 'express';
import type { RiceSnapshot } from '../../shared/types.js';
import {
  getAllSnapshots,
  getSnapshotById,
  createSnapshot as createSnapshotDao,
  deleteSnapshot as deleteSnapshotDao,
} from '../db/dao.js';

const BASE64_REGEX = /^data:image\/(png|jpeg|jpg|gif|webp);base64,/;

function isValidBase64Image(data: string): boolean {
  if (typeof data !== 'string') return false;
  if (!BASE64_REGEX.test(data)) return false;
  const base64Part = data.replace(BASE64_REGEX, '');
  try {
    return Buffer.from(base64Part, 'base64').toString('base64') === base64Part;
  } catch {
    return false;
  }
}

export async function getSnapshots(req: Request, res: Response): Promise<void> {
  try {
    const snapshots = await getAllSnapshots();
    res.status(200).json({
      success: true,
      data: snapshots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取快照列表失败',
    });
  }
}

export async function getSnapshot(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的快照ID',
      });
      return;
    }

    const snapshot = await getSnapshotById(id);
    if (!snapshot) {
      res.status(404).json({
        success: false,
        error: '快照不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: snapshot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取快照失败',
    });
  }
}

export async function createSnapshot(req: Request, res: Response): Promise<void> {
  try {
    const { imageData, parameterId, hullingRate, brokenRate, note,
            totalRice, totalHulled, totalBroken, throughput,
            wearPercent, operationTime } = req.body;

    if (!imageData || hullingRate === undefined || brokenRate === undefined) {
      res.status(400).json({
        success: false,
        error: '缺少必要字段: imageData, hullingRate, brokenRate',
      });
      return;
    }

    if (!isValidBase64Image(imageData)) {
      res.status(400).json({
        success: false,
        error: 'imageData 必须是有效的 Base64 图片数据 (data:image/...;base64,...)',
      });
      return;
    }

    const snapshotData: Omit<RiceSnapshot, 'id' | 'createdAt'> = {
      imageData,
      parameterId: parameterId ?? '',
      hullingRate: Number(hullingRate),
      brokenRate: Number(brokenRate),
      note: note ?? undefined,
      totalRice: totalRice !== undefined ? Number(totalRice) : 0,
      totalHulled: totalHulled !== undefined ? Number(totalHulled) : 0,
      totalBroken: totalBroken !== undefined ? Number(totalBroken) : 0,
      throughput: throughput !== undefined ? Number(throughput) : 0,
      wearPercent: wearPercent !== undefined ? Number(wearPercent) : 0,
      operationTime: operationTime !== undefined ? Number(operationTime) : 0,
    };

    const newSnapshot = await createSnapshotDao(snapshotData);
    res.status(201).json({
      success: true,
      data: newSnapshot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '创建快照失败',
    });
  }
}

export async function deleteSnapshot(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的快照ID',
      });
      return;
    }

    const deleted = await deleteSnapshotDao(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '快照不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { message: '删除成功' },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '删除快照失败',
    });
  }
}

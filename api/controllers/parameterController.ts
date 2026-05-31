import type { Request, Response } from 'express';
import type { ProcessParameter } from '../../shared/types.js';
import {
  getAllParameters,
  getParameterById,
  createParameter as createParamDao,
  deleteParameter as deleteParamDao,
} from '../db/dao.js';

export async function getParameters(req: Request, res: Response): Promise<void> {
  try {
    const parameters = await getAllParameters();
    res.status(200).json({
      success: true,
      data: parameters,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取参数列表失败',
    });
  }
}

export async function getParameter(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的参数ID',
      });
      return;
    }

    const parameter = await getParameterById(id);
    if (!parameter) {
      res.status(404).json({
        success: false,
        error: '参数不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: parameter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取参数失败',
    });
  }
}

export async function createParameter(req: Request, res: Response): Promise<void> {
  try {
    const { gap, rotationSpeed, hullingRate, brokenRate, throughput, name,
            gapHullingRate, gapBrokenRate } = req.body;

    if (gap === undefined || rotationSpeed === undefined || hullingRate === undefined ||
        brokenRate === undefined || throughput === undefined) {
      res.status(400).json({
        success: false,
        error: '缺少必要字段: gap, rotationSpeed, hullingRate, brokenRate, throughput',
      });
      return;
    }

    const paramData: Omit<ProcessParameter, 'id' | 'createdAt'> = {
      gap: Number(gap),
      rotationSpeed: Number(rotationSpeed),
      hullingRate: Number(hullingRate),
      brokenRate: Number(brokenRate),
      throughput: Number(throughput),
      name: name ?? undefined,
      gapHullingRate: gapHullingRate !== undefined ? Number(gapHullingRate) : 0,
      gapBrokenRate: gapBrokenRate !== undefined ? Number(gapBrokenRate) : 0,
    };

    const newParameter = await createParamDao(paramData);
    res.status(201).json({
      success: true,
      data: newParameter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '创建参数失败',
    });
  }
}

export async function deleteParameter(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的参数ID',
      });
      return;
    }

    const deleted = await deleteParamDao(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '参数不存在',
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
      error: error instanceof Error ? error.message : '删除参数失败',
    });
  }
}

import type { Request, Response } from 'express';
import {
  getAllGrainMethods,
  getGrainMethodById,
  getGrainMethodsByDynasty,
  compareGrainMethods,
} from '../db/dao.js';

export async function getGrainMethods(req: Request, res: Response): Promise<void> {
  try {
    const { dynasty } = req.query;
    
    let methods;
    if (dynasty && typeof dynasty === 'string') {
      methods = await getGrainMethodsByDynasty(dynasty);
    } else {
      methods = await getAllGrainMethods();
    }
    
    res.status(200).json({
      success: true,
      data: methods,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取古代加工方法失败',
    });
  }
}

export async function getGrainMethod(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的ID',
      });
      return;
    }

    const method = await getGrainMethodById(id);
    if (!method) {
      res.status(404).json({
        success: false,
        error: '加工方法不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: method,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取加工方法失败',
    });
  }
}

export async function compareMethods(req: Request, res: Response): Promise<void> {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({
        success: false,
        error: '请提供要对比的方法ID数组',
      });
      return;
    }

    const methods = await compareGrainMethods(ids.map((id: string | number) => Number(id)));
    res.status(200).json({
      success: true,
      data: methods,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '对比加工方法失败',
    });
  }
}

import type { Request, Response } from 'express';
import type { EfficiencyAnalysis } from '../db/schema.js';
import {
  getAllEfficiencyAnalysis,
  getEfficiencyAnalysisById,
  getEfficiencyAnalysisByGap,
  getEfficiencyAnalysisByRotation,
  getBestEfficiencyParams,
  getEfficiencyTrend,
  createEfficiencyAnalysis,
} from '../db/dao.js';

export async function getEfficiencyAnalyses(req: Request, res: Response): Promise<void> {
  try {
    const { gap, rotationSpeed } = req.query;
    
    let analyses;
    if (gap && !isNaN(Number(gap))) {
      analyses = await getEfficiencyAnalysisByGap(Number(gap));
    } else if (rotationSpeed && !isNaN(Number(rotationSpeed))) {
      analyses = await getEfficiencyAnalysisByRotation(Number(rotationSpeed));
    } else {
      analyses = await getAllEfficiencyAnalysis();
    }
    
    res.status(200).json({
      success: true,
      data: analyses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取效率分析失败',
    });
  }
}

export async function getEfficiencyAnalysis(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: '无效的ID',
      });
      return;
    }

    const analysis = await getEfficiencyAnalysisById(id);
    if (!analysis) {
      res.status(404).json({
        success: false,
        error: '效率分析不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取效率分析失败',
    });
  }
}

export async function getBestParams(req: Request, res: Response): Promise<void> {
  try {
    const bestParams = await getBestEfficiencyParams();
    res.status(200).json({
      success: true,
      data: bestParams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取最佳参数失败',
    });
  }
}

export async function getTrend(req: Request, res: Response): Promise<void> {
  try {
    const trend = await getEfficiencyTrend();
    res.status(200).json({
      success: true,
      data: trend,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取效率趋势失败',
    });
  }
}

export async function createAnalysis(req: Request, res: Response): Promise<void> {
  try {
    const { parameterId, gap, rotationSpeed, hullingRate, brokenRate, throughput, efficiencyScore, wearPercent } = req.body;

    if (gap === undefined || rotationSpeed === undefined || hullingRate === undefined || 
        brokenRate === undefined || throughput === undefined || efficiencyScore === undefined) {
      res.status(400).json({
        success: false,
        error: '缺少必要字段: gap, rotationSpeed, hullingRate, brokenRate, throughput, efficiencyScore',
      });
      return;
    }

    const analysisData: Omit<EfficiencyAnalysis, 'id' | 'analyzedAt'> = {
      parameterId: parameterId ? String(parameterId) : undefined,
      gap: Number(gap),
      rotationSpeed: Number(rotationSpeed),
      hullingRate: Number(hullingRate),
      brokenRate: Number(brokenRate),
      throughput: Number(throughput),
      efficiencyScore: Number(efficiencyScore),
      wearPercent: wearPercent !== undefined ? Number(wearPercent) : undefined,
    };

    const newAnalysis = await createEfficiencyAnalysis(analysisData);
    res.status(201).json({
      success: true,
      data: newAnalysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '创建效率分析失败',
    });
  }
}

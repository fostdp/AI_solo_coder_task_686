import { useState, useEffect } from 'react';
import type { GrainProcessingMethod, EfficiencyAnalysis } from '@shared/types';
import {
  getGrainMethods,
  getEfficiencyTrend,
  getBestEfficiencyParams,
  compareGrainMethods,
} from '../services/api';
import Header from '../components/Header';
import HullingRateCurve from '../components/HullingRateCurve';

export default function EfficiencyDashboard() {
  const [grainMethods, setGrainMethods] = useState<GrainProcessingMethod[]>([]);
  const [efficiencyTrend, setEfficiencyTrend] = useState<EfficiencyAnalysis[]>([]);
  const [bestParams, setBestParams] = useState<EfficiencyAnalysis | null>(null);
  const [selectedMethods, setSelectedMethods] = useState<number[]>([1, 4, 6]);
  const [comparedMethods, setComparedMethods] = useState<GrainProcessingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedMethods.length > 0) {
      loadComparison();
    }
  }, [selectedMethods]);

  async function loadData() {
    try {
      setLoading(true);
      const [methods, trend, best] = await Promise.all([
        getGrainMethods(),
        getEfficiencyTrend(),
        getBestEfficiencyParams(),
      ]);
      setGrainMethods(methods);
      setEfficiencyTrend(trend);
      setBestParams(best);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载数据失败');
    } finally {
      setLoading(false);
    }
  }

  async function loadComparison() {
    try {
      const methods = await compareGrainMethods(selectedMethods);
      setComparedMethods(methods);
    } catch (err) {
      console.error('对比数据加载失败:', err);
    }
  }

  const toggleMethodSelection = (id: number) => {
    setSelectedMethods(prev => {
      if (prev.includes(id)) {
        return prev.filter(m => m !== id);
      }
      return [...prev, id];
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="text-amber-800 text-xl">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="text-red-600 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-amber-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="古代工艺总数"
            value={grainMethods.length}
            unit="种"
            icon="🏺"
          />
          <StatCard
            title="最佳脱壳率"
            value={bestParams ? (bestParams.hullingRate * 100).toFixed(1) : '0'}
            unit="%"
            icon="🌾"
          />
          <StatCard
            title="最低碎米率"
            value={bestParams ? (bestParams.brokenRate * 100).toFixed(1) : '0'}
            unit="%"
            icon="🍚"
          />
          <StatCard
            title="综合效率评分"
            value={bestParams ? bestParams.efficiencyScore.toFixed(1) : '0'}
            unit="分"
            icon="⭐"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-amber-200">
            <h2 className="text-xl font-bold text-amber-800 mb-4">脱壳率/碎米率曲线</h2>
            <div className="flex justify-center">
              <HullingRateCurve
                efficiencyData={efficiencyTrend}
                currentGap={bestParams?.gap || 0.8}
                currentHullingRate={bestParams?.hullingRate || 0}
                currentBrokenRate={bestParams?.brokenRate || 0}
                width={480}
                height={300}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-amber-200">
            <h2 className="text-xl font-bold text-amber-800 mb-4">最佳参数推荐</h2>
            {bestParams && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-amber-50 p-4 rounded-lg">
                    <div className="text-amber-600 text-sm">砻盘间隙</div>
                    <div className="text-2xl font-bold text-amber-800">{bestParams.gap.toFixed(2)} mm</div>
                  </div>
                  <div className="bg-amber-50 p-4 rounded-lg">
                    <div className="text-amber-600 text-sm">辊转速</div>
                    <div className="text-2xl font-bold text-amber-800">{bestParams.rotationSpeed} r/min</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-green-600 text-sm">脱壳率</div>
                    <div className="text-2xl font-bold text-green-700">{(bestParams.hullingRate * 100).toFixed(1)}%</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="text-orange-600 text-sm">碎米率</div>
                    <div className="text-2xl font-bold text-orange-700">{(bestParams.brokenRate * 100).toFixed(1)}%</div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-amber-100 to-yellow-100 p-4 rounded-lg">
                  <div className="text-amber-700 text-sm">综合效率评分</div>
                  <div className="text-3xl font-bold text-amber-800">{bestParams.efficiencyScore.toFixed(1)} 分</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-amber-200 mb-8">
          <h2 className="text-xl font-bold text-amber-800 mb-4">古代粮食加工工艺对比</h2>
          <div className="mb-4 flex flex-wrap gap-2">
            {grainMethods.map(method => (
              <button
                key={method.id}
                onClick={() => toggleMethodSelection(Number(method.id))}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  selectedMethods.includes(Number(method.id))
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                }`}
              >
                {method.name}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-amber-100">
                  <th className="px-4 py-3 text-left text-amber-800">工艺名称</th>
                  <th className="px-4 py-3 text-left text-amber-800">朝代</th>
                  <th className="px-4 py-3 text-center text-amber-800">典型间隙</th>
                  <th className="px-4 py-3 text-center text-amber-800">典型转速</th>
                  <th className="px-4 py-3 text-center text-amber-800">脱壳率</th>
                  <th className="px-4 py-3 text-center text-amber-800">碎米率</th>
                  <th className="px-4 py-3 text-center text-amber-800">材料</th>
                  <th className="px-4 py-3 text-center text-amber-800">效率评分</th>
                </tr>
              </thead>
              <tbody>
                {comparedMethods.map((method, index) => (
                  <tr
                    key={method.id}
                    className={`border-b border-amber-100 ${index % 2 === 0 ? 'bg-amber-50' : 'bg-white'}`}
                  >
                    <td className="px-4 py-3 font-medium text-amber-900">{method.name}</td>
                    <td className="px-4 py-3 text-amber-700">{method.dynasty || '-'}</td>
                    <td className="px-4 py-3 text-center text-amber-700">{method.typicalGap?.toFixed(2) || '-'} mm</td>
                    <td className="px-4 py-3 text-center text-amber-700">{method.typicalRotationSpeed || '-'} r/min</td>
                    <td className="px-4 py-3 text-center text-green-600 font-medium">
                      {method.typicalHullingRate ? (method.typicalHullingRate * 100).toFixed(1) + '%' : '-'}
                    </td>
                    <td className="px-4 py-3 text-center text-orange-600 font-medium">
                      {method.typicalBrokenRate ? (method.typicalBrokenRate * 100).toFixed(1) + '%' : '-'}
                    </td>
                    <td className="px-4 py-3 text-center text-amber-700">{method.material || '-'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        (method.efficiencyScore || 0) >= 80 ? 'bg-green-100 text-green-700' :
                        (method.efficiencyScore || 0) >= 60 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {method.efficiencyScore?.toFixed(1) || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-amber-200">
          <h2 className="text-xl font-bold text-amber-800 mb-4">古代粮食加工工艺时间线</h2>
          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-1 bg-amber-300"></div>
            <div className="space-y-6">
              {grainMethods
                .sort((a, b) => {
                  const dynastyOrder: Record<string, number> = {
                    '汉代': 1, '晋代': 2, '唐代': 3, '宋代': 4, '清代': 5, '现代': 6
                  };
                  return (dynastyOrder[a.dynasty || ''] || 0) - (dynastyOrder[b.dynasty || ''] || 0);
                })
                .map((method, index) => (
                  <div key={method.id} className="relative pl-20">
                    <div className="absolute left-5 w-7 h-7 bg-amber-600 rounded-full border-4 border-amber-200 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{index + 1}</span>
                    </div>
                    <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-amber-800">{method.name}</h3>
                        <span className="px-3 py-1 bg-amber-200 text-amber-800 rounded-full text-sm">
                          {method.dynasty}
                        </span>
                      </div>
                      <p className="text-amber-700 text-sm mb-3">{method.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="text-amber-600">📍 {method.origin}</span>
                        <span className="text-amber-600">🔧 {method.material}</span>
                        <span className="text-green-600">脱壳率: {method.typicalHullingRate ? (method.typicalHullingRate * 100).toFixed(0) : 0}%</span>
                        <span className="text-orange-600">碎米率: {method.typicalBrokenRate ? (method.typicalBrokenRate * 100).toFixed(0) : 0}%</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, unit, icon }: { title: string; value: string | number; unit: string; icon: string }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-amber-200">
      <div className="flex items-center justify-between mb-4">
        <span className="text-3xl">{icon}</span>
        <span className="text-amber-500 text-sm font-medium">{title}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold text-amber-800">{value}</span>
        <span className="text-amber-600">{unit}</span>
      </div>
    </div>
  );
}

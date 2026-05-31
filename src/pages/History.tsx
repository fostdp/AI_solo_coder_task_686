import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Play, Calendar, Ruler, Gauge, Target, TrendingUp, Package, Image, Settings, Loader2 } from 'lucide-react';
import Header from '@/components/Header';
import SnapshotModal from '@/components/SnapshotModal';
import Empty from '@/components/Empty';
import { useSimulationStore } from '@/store/useSimulationStore';
import { getParameters, deleteParameter, getSnapshots, deleteSnapshot, getParameterById } from '@/services/api';
import type { ProcessParameter, RiceSnapshot } from '@shared/types';
import { cn } from '@/lib/utils';

type TabType = 'parameters' | 'snapshots';

export default function History() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('parameters');
  const [parameters, setParameters] = useState<ProcessParameter[]>([]);
  const [snapshots, setSnapshots] = useState<RiceSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSnapshot, setSelectedSnapshot] = useState<RiceSnapshot | null>(null);
  const [selectedParameter, setSelectedParameter] = useState<ProcessParameter | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const { setGap, setRotationSpeed } = useSimulationStore();

  useEffect(() => {
    loadData();
  }, [activeTab]);

  async function loadData() {
    setLoading(true);
    try {
      if (activeTab === 'parameters') {
        const data = await getParameters();
        setParameters(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      } else {
        const data = await getSnapshots();
        setSnapshots(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteParameter(id: string) {
    if (!confirm('确定要删除这条工艺参数吗？')) return;
    try {
      await deleteParameter(Number(id));
      setParameters(parameters.filter(p => p.id !== id));
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请重试');
    }
  }

  async function handleDeleteSnapshot(id: string) {
    if (!confirm('确定要删除这张快照吗？')) return;
    try {
      await deleteSnapshot(Number(id));
      setSnapshots(snapshots.filter(s => s.id !== id));
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请重试');
    }
  }

  function handleLoadToSimulation(param: ProcessParameter) {
    setGap(param.gap);
    setRotationSpeed(param.rotationSpeed);
    navigate('/');
  }

  async function handleViewSnapshot(snapshot: RiceSnapshot) {
    setSelectedSnapshot(snapshot);
    setModalLoading(true);
    setSelectedParameter(null);
    try {
      if (snapshot.parameterId) {
        const param = await getParameterById(Number(snapshot.parameterId));
        setSelectedParameter(param);
      }
    } catch (error) {
      console.error('加载关联参数失败:', error);
    } finally {
      setModalLoading(false);
    }
  }

  function formatDate(date: Date) {
    return new Date(date).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const tabs = [
    { id: 'parameters' as TabType, label: '工艺参数列表', icon: Settings },
    { id: 'snapshots' as TabType, label: '米样快照画廊', icon: Image },
  ];

  return (
    <div className="min-h-screen bg-rice-paper">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="bg-gradient-to-b from-amber-700 to-amber-800 rounded-xl border-4 border-amber-950 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-amber-800 via-amber-700 to-amber-800 px-6 py-4 border-b-4 border-amber-950">
            <h1 className="text-3xl font-bold text-amber-100 text-center" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              📜 历史记录馆
            </h1>
          </div>

          <div className="flex border-b-4 border-amber-900">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-4 px-6 transition-all duration-300 border-b-4",
                    isActive
                      ? "bg-amber-600 text-white border-amber-400"
                      : "bg-amber-800/50 text-amber-200 border-transparent hover:bg-amber-700/50"
                  )}
                  style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-bold text-lg">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-12 h-12 text-amber-400 animate-spin mb-4" />
                <p className="text-amber-200" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  加载中...
                </p>
              </div>
            ) : activeTab === 'parameters' ? (
              parameters.length === 0 ? (
                <div className="py-20">
                  <Empty />
                  <p className="text-center text-amber-300 mt-4" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                    暂无工艺参数记录
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-amber-900/50">
                        <th className="px-4 py-3 text-left text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          名称
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <Ruler className="w-4 h-4 inline mr-1" />
                          间隙
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <Gauge className="w-4 h-4 inline mr-1" />
                          转速
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <Target className="w-4 h-4 inline mr-1" />
                          脱壳率
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <TrendingUp className="w-4 h-4 inline mr-1" />
                          碎米率
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <Package className="w-4 h-4 inline mr-1" />
                          产量
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          <Calendar className="w-4 h-4 inline mr-1" />
                          创建时间
                        </th>
                        <th className="px-4 py-3 text-center text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {parameters.map((param, index) => (
                        <tr
                          key={param.id}
                          className={cn(
                            "border-b border-amber-800/50 transition-colors",
                            index % 2 === 0 ? "bg-amber-800/20" : "bg-amber-800/10",
                            "hover:bg-amber-700/30"
                          )}
                        >
                          <td className="px-4 py-3">
                            <span className="text-amber-100 font-bold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                              {param.name || `参数 #${param.id}`}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center text-amber-200">
                            {param.gap.toFixed(1)} mm
                          </td>
                          <td className="px-4 py-3 text-center text-amber-200">
                            {param.rotationSpeed} rpm
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-green-400 font-bold">
                              {Math.round(param.hullingRate * 100)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-red-400 font-bold">
                              {Math.round(param.brokenRate * 100)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center text-amber-200">
                            {param.throughput.toFixed(1)} kg/h
                          </td>
                          <td className="px-4 py-3 text-center text-amber-300 text-sm">
                            {formatDate(param.createdAt)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleLoadToSimulation(param)}
                                className="p-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors"
                                title="加载到模拟"
                              >
                                <Play className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteParameter(param.id)}
                                className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors"
                                title="删除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              snapshots.length === 0 ? (
                <div className="py-20">
                  <Empty />
                  <p className="text-center text-amber-300 mt-4" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                    暂无米样快照
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {snapshots.map((snapshot) => (
                    <div
                      key={snapshot.id}
                      className="group relative bg-gradient-to-b from-amber-100 to-amber-200 rounded-xl border-4 border-amber-700 shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105 cursor-pointer"
                    >
                      <div
                        onClick={() => handleViewSnapshot(snapshot)}
                        className="aspect-square bg-amber-50 p-2"
                      >
                        <img
                          src={snapshot.imageData}
                          alt="米样快照"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>
                      <div className="p-3 bg-gradient-to-r from-amber-700 to-amber-800">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-green-300 font-bold text-sm">
                            脱壳: {Math.round(snapshot.hullingRate * 100)}%
                          </span>
                          <span className="text-red-300 font-bold text-sm">
                            碎米: {Math.round(snapshot.brokenRate * 100)}%
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 mb-1 text-center">
                          <div className="bg-amber-900/40 rounded px-1 py-0.5">
                            <div className="text-amber-400 text-[10px]">稻谷</div>
                            <div className="text-amber-200 text-xs font-bold">{snapshot.totalRice}</div>
                          </div>
                          <div className="bg-amber-900/40 rounded px-1 py-0.5">
                            <div className="text-green-400 text-[10px]">脱壳</div>
                            <div className="text-amber-200 text-xs font-bold">{snapshot.totalHulled}</div>
                          </div>
                          <div className="bg-amber-900/40 rounded px-1 py-0.5">
                            <div className="text-red-400 text-[10px]">碎米</div>
                            <div className="text-amber-200 text-xs font-bold">{snapshot.totalBroken}</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-amber-200 text-xs" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                            {formatDate(snapshot.createdAt)}
                          </p>
                          {snapshot.wearPercent > 0 && (
                            <span className="text-orange-300 text-[10px]">
                              磨损{snapshot.wearPercent}%
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSnapshot(snapshot.id);
                        }}
                        className="absolute top-2 right-2 p-2 rounded-full bg-red-600/90 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {snapshot.note && (
                        <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-yellow-500/90 text-white text-xs font-bold">
                          📝
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </main>

      {selectedSnapshot && !modalLoading && (
        <SnapshotModal
          isOpen={!!selectedSnapshot}
          onClose={() => {
            setSelectedSnapshot(null);
            setSelectedParameter(null);
          }}
          snapshot={selectedSnapshot}
          parameter={selectedParameter}
        />
      )}

      {modalLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-gradient-to-b from-amber-100 to-amber-200 rounded-2xl p-8 shadow-2xl border-4 border-amber-800">
            <Loader2 className="w-12 h-12 text-amber-600 animate-spin mx-auto mb-4" />
            <p className="text-amber-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
              加载详情中...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

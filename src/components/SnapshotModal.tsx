import { X, Calendar, Ruler, Gauge, Target, TrendingUp, StickyNote, Wrench, Clock, Package } from 'lucide-react';
import type { RiceSnapshot, ProcessParameter } from '@shared/types';

interface SnapshotModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: RiceSnapshot | null;
  parameter?: ProcessParameter | null;
}

export default function SnapshotModal({ isOpen, onClose, snapshot, parameter }: SnapshotModalProps) {
  if (!isOpen || !snapshot) return null;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-amber-100 to-amber-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto shadow-2xl border-4 border-amber-800">
        <div className="sticky top-0 bg-gradient-to-r from-amber-700 to-amber-800 px-6 py-4 flex items-center justify-between border-b-4 border-amber-900">
          <h2 className="text-2xl font-bold text-amber-100" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
            📷 米样快照详情
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-amber-900/50 hover:bg-amber-900 text-amber-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-white rounded-xl p-4 border-2 border-amber-600 shadow-lg">
            <img
              src={snapshot.imageData}
              alt="米样快照"
              className="w-full h-64 object-contain rounded-lg bg-amber-50"
            />
          </div>

          {snapshot.note && (
            <div className="bg-yellow-100 border-2 border-yellow-500 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <StickyNote className="w-5 h-5 text-yellow-700" />
                <span className="font-bold text-yellow-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  备注
                </span>
              </div>
              <p className="text-yellow-900" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                {snapshot.note}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-4 border-2 border-amber-600 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-amber-700" />
                <span className="font-bold text-amber-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  创建时间
                </span>
              </div>
              <p className="text-amber-900" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                {formatDate(snapshot.createdAt)}
              </p>
            </div>

            <div className="bg-green-50 rounded-xl p-4 border-2 border-green-600 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-green-700" />
                <span className="font-bold text-green-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  脱壳率
                </span>
              </div>
              <p className="text-3xl font-bold text-green-700">
                {Math.round(snapshot.hullingRate * 100)}%
              </p>
            </div>

            <div className="bg-red-50 rounded-xl p-4 border-2 border-red-500 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-red-600" />
                <span className="font-bold text-red-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  碎米率
                </span>
              </div>
              <p className="text-3xl font-bold text-red-600">
                {Math.round(snapshot.brokenRate * 100)}%
              </p>
            </div>

            <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-500 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <Wrench className="w-5 h-5 text-orange-600" />
                <span className="font-bold text-orange-800" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  砻盘磨损
                </span>
              </div>
              <p className="text-2xl font-bold text-orange-600">
                {snapshot.wearPercent}%
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border-2 border-amber-600 shadow-lg">
            <h3 className="text-lg font-bold text-amber-800 mb-3 flex items-center gap-2" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              📊 品质评估数据
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-amber-50 rounded-lg p-3 border border-amber-400 text-center">
                <div className="text-xs text-amber-600 mb-1" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>总稻谷数</div>
                <div className="text-2xl font-bold text-amber-800">{snapshot.totalRice}</div>
              </div>
              <div className="bg-green-50 rounded-lg p-3 border border-green-400 text-center">
                <div className="text-xs text-green-600 mb-1" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>脱壳数</div>
                <div className="text-2xl font-bold text-green-800">{snapshot.totalHulled}</div>
              </div>
              <div className="bg-red-50 rounded-lg p-3 border border-red-400 text-center">
                <div className="text-xs text-red-600 mb-1" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>碎米数</div>
                <div className="text-2xl font-bold text-red-800">{snapshot.totalBroken}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="bg-amber-50 rounded-lg p-3 border border-amber-400">
                <div className="flex items-center gap-2 mb-1">
                  <Package className="w-4 h-4 text-amber-700" />
                  <span className="text-xs text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>产量</span>
                </div>
                <p className="text-xl font-bold text-amber-800">{snapshot.throughput.toFixed(1)} kg/h</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-3 border border-amber-400">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span className="text-xs text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>运行时长</span>
                </div>
                <p className="text-xl font-bold text-amber-800">{Math.floor(snapshot.operationTime)}s</p>
              </div>
            </div>
          </div>

          {parameter && (
            <div className="bg-amber-50 rounded-xl p-5 border-2 border-amber-600 shadow-lg">
              <h3 className="text-xl font-bold text-amber-800 mb-4 flex items-center gap-2" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                ⚙️ 工艺参数
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-3 border border-amber-400">
                  <div className="flex items-center gap-2 mb-1">
                    <Ruler className="w-4 h-4 text-amber-700" />
                    <span className="text-sm text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                      砻盘间隙
                    </span>
                  </div>
                  <p className="text-xl font-bold text-amber-800">
                    {parameter.gap.toFixed(1)} mm
                  </p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-amber-400">
                  <div className="flex items-center gap-2 mb-1">
                    <Gauge className="w-4 h-4 text-amber-700" />
                    <span className="text-sm text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                      转速
                    </span>
                  </div>
                  <p className="text-xl font-bold text-amber-800">
                    {parameter.rotationSpeed} rpm
                  </p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-amber-400">
                  <span className="text-sm text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                    处理量
                  </span>
                  <p className="text-xl font-bold text-amber-800">
                    {parameter.throughput.toFixed(1)} kg/h
                  </p>
                </div>

                {parameter.name && (
                  <div className="bg-white rounded-lg p-3 border border-amber-400">
                    <span className="text-sm text-amber-600" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                      参数名称
                    </span>
                    <p className="text-xl font-bold text-amber-800">
                      {parameter.name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold rounded-xl border-2 border-amber-800 transition-all duration-200 shadow-lg"
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

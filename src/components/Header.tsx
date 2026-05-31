import { Link, useLocation } from 'react-router-dom';
import { Home, History, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Header() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: '主模拟', icon: Home },
    { path: '/efficiency', label: '效率分析', icon: BarChart3 },
    { path: '/history', label: '历史记录', icon: History },
    { path: '/settings', label: '设置', icon: Settings },
  ];

  return (
    <header className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-amber-50 shadow-lg border-b-4 border-amber-950">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-950 rounded-full flex items-center justify-center shadow-inner border-2 border-amber-700">
              <span className="text-2xl">🌾</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wide" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                古代砻谷机模拟
              </h1>
              <p className="text-amber-200 text-xs" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                传承古法工艺 · 体验稻谷脱壳之美
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 border-2",
                    isActive
                      ? "bg-amber-600 border-amber-500 text-white shadow-lg transform scale-105"
                      : "bg-amber-800/50 border-amber-700 hover:bg-amber-700 hover:border-amber-600 text-amber-100"
                  )}
                  style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}

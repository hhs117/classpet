import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, Star, Trophy, Heart, LogOut } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';

const NAV_ITEMS = [
  { to: '/student', icon: <Home size={20} />, label: '主页', end: true },
  { to: '/student/pet', icon: <Heart size={20} />, label: '我的宠物' },
  { to: '/student/points', icon: <Star size={20} />, label: '积分记录' },
  { to: '/student/rankings', icon: <Trophy size={20} />, label: '排行榜' },
];

export default function StudentLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌟</span>
          <span className="font-display font-bold text-gray-900">星宠课堂</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user?.name}</span>
          <button onClick={handleLogout} className="text-gray-400 hover:text-red-400 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 pb-24 overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 safe-area-inset-bottom z-40">
        <div className="flex">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                  isActive ? 'text-brand-500' : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

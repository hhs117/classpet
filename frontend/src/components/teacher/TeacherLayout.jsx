import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, Star, BarChart2, Trophy, LogOut, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';

const NAV_ITEMS = [
  { to: '/teacher', icon: <LayoutDashboard size={18} />, label: '控制台', end: true },
  { to: '/teacher/classes', icon: <BookOpen size={18} />, label: '班级管理' },
  { to: '/teacher/students', icon: <Users size={18} />, label: '学生管理' },
  { to: '/teacher/points', icon: <Star size={18} />, label: '积分管理' },
  { to: '/teacher/rankings', icon: <Trophy size={18} />, label: '排行榜' },
  { to: '/teacher/stats', icon: <BarChart2 size={18} />, label: '数据统计' },
];

export default function TeacherLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col shadow-soft">
        {/* Brand */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-500 rounded-xl flex items-center justify-center text-white text-sm">
              🌟
            </div>
            <div>
              <div className="font-display font-bold text-gray-900 text-sm">星宠课堂</div>
              <div className="text-xs text-gray-400">教师控制台</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-brand-100 rounded-full flex items-center justify-center">
              <GraduationCap size={16} className="text-brand-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">{user?.name}</div>
              <div className="text-xs text-gray-400">教师</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-500 hover:text-red-500 text-sm px-2 py-1.5 rounded-lg hover:bg-red-50 w-full transition-colors"
          >
            <LogOut size={15} />
            退出登录
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

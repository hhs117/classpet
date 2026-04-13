import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, BookOpen, Star, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';
import { api } from '../../utils/api';
import { StatCard, Skeleton, PageHeader } from '../../components/ui';
import { getPetConfig } from '../../utils/petConfig';

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getClasses()
      .then(setClasses)
      .finally(() => setLoading(false));
  }, []);

  const totalStudents = classes.reduce((s, c) => s + (c.student_count || 0), 0);
  const totalPoints = classes.reduce((s, c) => s + (c.total_points || 0), 0);

  return (
    <div className="page-container">
      <PageHeader
        title={`你好，${user?.name} 👋`}
        sub="欢迎回到星宠课堂教师控制台"
        action={
          <Link to="/teacher/classes" className="btn-primary flex items-center gap-2">
            <Plus size={16} />管理班级
          </Link>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)
        ) : (
          <>
            <StatCard label="班级总数" value={classes.length} icon={<BookOpen size={18} />} color="bg-blue-50 text-blue-500" />
            <StatCard label="学生总数" value={totalStudents} icon={<Users size={18} />} color="bg-green-50 text-green-500" />
            <StatCard label="总积分" value={totalPoints.toLocaleString()} icon={<Star size={18} />} color="bg-yellow-50 text-yellow-500" />
            <StatCard label="平均积分" value={totalStudents > 0 ? Math.round(totalPoints / totalStudents) : 0} icon={<TrendingUp size={18} />} color="bg-purple-50 text-purple-500" />
          </>
        )}
      </div>

      {/* Classes list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-gray-900">我的班级</h2>
          <Link to="/teacher/classes" className="text-brand-500 text-sm flex items-center gap-1 hover:text-brand-600">
            全部班级 <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />)}
          </div>
        ) : classes.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-4xl mb-4">🏫</div>
            <h3 className="font-semibold text-gray-700 mb-2">还没有班级</h3>
            <p className="text-gray-500 text-sm mb-6">创建第一个班级，开始你的星宠课堂之旅</p>
            <Link to="/teacher/classes" className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} />创建班级
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-4 md:grid-cols-2"
          >
            {classes.map((cls, i) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/teacher/classes/${cls.id}`} className="card-hover p-6 block">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display font-bold text-gray-900 text-lg">{cls.name}</h3>
                      <div className="badge-blue mt-1">邀请码: {cls.invite_code}</div>
                    </div>
                    <ArrowRight size={18} className="text-gray-400 mt-1" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <div className="font-bold text-gray-900">{cls.student_count}</div>
                      <div className="text-xs text-gray-400">学生</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-gray-900">{Math.round(cls.avg_points || 0)}</div>
                      <div className="text-xs text-gray-400">平均积分</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-gray-900">{cls.total_points || 0}</div>
                      <div className="text-xs text-gray-400">总积分</div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

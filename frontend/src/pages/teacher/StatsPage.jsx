import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Users, Star, TrendingUp, Award } from 'lucide-react';
import { api } from '../../utils/api';
import { PageHeader, StatCard, RankBadge, Skeleton } from '../../components/ui';
import { getPetConfig } from '../../utils/petConfig';

export default function StatsPage() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getClasses().then(c => {
      setClasses(c);
      if (c.length) setSelectedClass(String(c[0].id));
    });
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    setLoading(true);
    setStats(null);
    api.getClassStats(selectedClass)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [selectedClass]);

  const fillWeekTrend = (trend) => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const found = trend?.find(t => t.date === dateStr);
      days.push({
        date: `${d.getMonth() + 1}/${d.getDate()}`,
        gained: found?.gained || 0,
        lost: found?.lost || 0,
      });
    }
    return days;
  };

  return (
    <div className="page-container">
      <PageHeader title="数据统计" sub="班级整体表现与趋势分析" />

      <div className="mb-6">
        <select
          className="input-field w-52"
          value={selectedClass}
          onChange={e => setSelectedClass(e.target.value)}
        >
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {!selectedClass ? (
        <div className="card p-12 text-center text-gray-400">请先选择班级</div>
      ) : loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : stats ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="学生总数"
              value={stats.stats.total_students}
              icon={<Users size={18} />}
              color="bg-blue-50 text-blue-500"
            />
            <StatCard
              label="平均积分"
              value={Math.round(stats.stats.avg_points)}
              icon={<Star size={18} />}
              color="bg-yellow-50 text-yellow-500"
            />
            <StatCard
              label="总积分"
              value={stats.stats.total_points?.toLocaleString()}
              icon={<TrendingUp size={18} />}
              color="bg-green-50 text-green-500"
            />
            <StatCard
              label="宠物平均等级"
              value={Math.round(stats.stats.avg_pet_level * 10) / 10}
              icon={<Award size={18} />}
              color="bg-purple-50 text-purple-500"
            />
          </div>

          {/* Weekly trend chart */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-lg text-gray-900 mb-6">本周积分趋势</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={fillWeekTrend(stats.weeklyTrend)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}
                />
                <Line type="monotone" dataKey="gained" stroke="#0ea5e9" strokeWidth={2.5} dot={{ fill: '#0ea5e9', r: 4 }} name="获得积分" />
                <Line type="monotone" dataKey="lost" stroke="#f87171" strokeWidth={2} dot={{ fill: '#f87171', r: 3 }} name="扣除积分" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top 5 */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-lg text-gray-900 mb-5">积分前五名</h3>
            {stats.top5.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">暂无数据</p>
            ) : (
              <div className="space-y-3">
                {stats.top5.map((student, i) => {
                  const pet = getPetConfig(student.pet_type);
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-4 p-3.5 bg-gray-50 rounded-2xl"
                    >
                      <RankBadge rank={i + 1} />
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: pet.bg }}>
                        {pet.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">{student.display_name}</div>
                        <div className="text-xs text-gray-400">{student.pet_name} · Lv.{student.pet_level || 1}</div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-bold text-gray-900">{student.points}</div>
                        <div className="text-xs text-gray-400">积分</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Points distribution bar chart */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-lg text-gray-900 mb-2">积分分布</h3>
            <p className="text-sm text-gray-400 mb-6">前五名学生积分对比</p>
            {stats.top5.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={stats.top5.map(s => ({ name: s.display_name, points: s.points }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="points" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="积分" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">暂无数据</p>
            )}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
